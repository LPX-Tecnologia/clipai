import { useState, useRef } from 'react';
import { useConfig } from '../hooks/useConfig';
import { usePlatforms } from '../hooks/usePlatforms';
import { useHistory } from '../hooks/useHistory';
import { downloadYouTubeVideo } from '../services/youtubeDownloader';
import { processVideo, extractAudio, getFFmpeg } from '../services/ffmpegService';
import { fetchFile } from '@ffmpeg/util';
import { generateSubtitles, buildSubtitleFilter } from '../services/subtitleGenerator';
import { isValidYouTubeUrl, formatTime, formatBytes } from '../utils/helpers';
import { toast } from './Toast';

import ProcessingStatus from './ProcessingStatus';
import ConfigPanel from './ConfigPanel';
import PlatformManager from './PlatformManager';
import ResultsArea from './ResultsArea';
import HistoryPanel from './HistoryPanel';
import { IconPlay, IconSparkles, IconWand, IconLink } from './Icons';
import './Dashboard.css';

export default function Dashboard({ user }) {
  const { config } = useConfig();
  const { platforms, post } = usePlatforms();
  const { history, add: addHistory, remove: removeHistory, clear: clearHistory } = useHistory(user.id);

  const [url, setUrl] = useState('');
  const [activeView, setActiveView] = useState('create'); // 'create' | 'config' | 'platforms' | 'history'
  const [status, setStatus] = useState({ stage: 'idle', progress: 0, message: '' });
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const abortRef = useRef(null);

  const handleStart = async () => {
    setError(null);
    setResult(null);
    if (!isValidYouTubeUrl(url)) {
      toast.error('Cole uma URL válida do YouTube.');
      return;
    }
    if (config.clipDuration < 5 || config.clipDuration > 60) {
      toast.error('Duração do clipe deve estar entre 5 e 60 segundos.');
      return;
    }
    const activePlatforms = Object.entries(config.platforms).filter(([_, on]) => on).map(([p]) => p);
    if (activePlatforms.length === 0) {
      toast.info('Nenhuma plataforma selecionada. O clipe será gerado sem postar.');
    } else {
      const notConnected = activePlatforms.filter(p => !platforms[p]?.connected);
      if (notConnected.length > 0) {
        toast.error(`Conecte antes: ${notConnected.join(', ')}`);
        return;
      }
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const updateStatus = (s) => setStatus(prev => ({ ...prev, ...s }));

    try {
      // 1) Download
      updateStatus({ stage: 'download', progress: 0, message: 'Baixando vídeo do YouTube…' });
      const dl = await downloadYouTubeVideo({
        url,
        apiEndpoint: config.youtubeApi,
        signal: controller.signal,
        onProgress: (p) => updateStatus({ progress: p })
      });
      if (controller.signal.aborted) return;
      toast.info(dl.source === 'sample' ? 'Usando vídeo de exemplo (configure uma API em Configurações).' : 'Vídeo baixado!');

      // 2) Cortar e verticalizar
      updateStatus({ stage: 'cut', progress: 0, message: 'Cortando trecho e convertendo para 1080×1920…' });
      const videoBlob = await processVideo({
        sourceFile: new File([dl.blob], 'source.mp4', { type: dl.blob.type }),
        startTime: config.startTime,
        duration: config.clipDuration,
        onProgress: (p) => updateStatus({ progress: p }),
        onLog: () => {}
      });
      if (controller.signal.aborted) return;
      toast.success('Clipe cortado e verticalizado!');

      // 3) Áudio + legendas
      updateStatus({ stage: 'subtitle', progress: 0.3, message: 'Extraindo áudio…' });
      let audioBlob = null;
      try {
        audioBlob = await extractAudio({
          sourceFile: new File([videoBlob], 'clip.mp4', { type: 'video/mp4' }),
          startTime: 0,
          duration: config.clipDuration
        });
      } catch (err) {
        console.warn('Falha ao extrair áudio (não crítico):', err);
      }

      updateStatus({ progress: 0.6, message: 'Gerando legendas com IA…' });
      const subtitles = await generateSubtitles({
        audioBlob,
        durationSec: config.clipDuration
      });

      // Renderizar legendas no vídeo (segunda passada do ffmpeg)
      updateStatus({ progress: 0.85, message: 'Aplicando legendas ao vídeo…' });
      const filterSpecs = buildSubtitleFilter({
        segments: subtitles.segments,
        style: config.subtitleStyle,
        color: config.subtitleColor,
        size: config.subtitleSize
      });

      let finalBlob = videoBlob;
      if (filterSpecs) {
        try {
          finalBlob = await burnSubtitles({
            sourceFile: new File([videoBlob], 'clip.mp4', { type: 'video/mp4' }),
            filterSpecs,
            onProgress: (p) => updateStatus({ progress: 0.85 + p * 0.15 })
          });
        } catch (err) {
          console.warn('Falha ao queimar legendas, usando vídeo sem legendas:', err);
          toast.info('Legendas não foram renderizadas no vídeo (mantidas como overlay no resultado).');
        }
      }

      // 4) Publicar (se houver plataformas)
      const posts = [];
      const targets = activePlatforms.filter(p => platforms[p]?.connected);
      for (let i = 0; i < targets.length; i++) {
        const p = targets[i];
        updateStatus({
          stage: 'upload',
          progress: i / targets.length,
          message: `Postando em ${p === 'tiktok' ? 'TikTok' : 'YouTube'}…`
        });
        const res = await post(p, {
          videoBlob: finalBlob,
          title: dl.videoInfo?.title || 'Novo clipe',
          description: config.description,
          hashtags: config.hashtags
        });
        posts.push({ platform: p, ...res });
      }

      updateStatus({ stage: 'done', progress: 1, message: 'Concluído!' });
      const duration = config.clipDuration;
      const r = {
        videoBlob: finalBlob,
        videoInfo: dl.videoInfo,
        subtitles,
        posts,
        duration
      };
      setResult(r);

      // Adiciona ao histórico
      const videoFile = new File([finalBlob], `clip-${Date.now()}.mp4`, { type: 'video/mp4' });
      const videoUrl = URL.createObjectURL(finalBlob);
      addHistory({
        title: dl.videoInfo?.title || 'Clipe',
        duration,
        size: finalBlob.size,
        subtitleStyle: config.subtitleStyle,
        videoUrl,
        videoFile,
        thumbUrl: null,
        posts
      });

      toast.success('Clipe criado e publicado com sucesso!');
    } catch (err) {
      console.error(err);
      if (err.name === 'AbortError') return;
      setError(err.message);
      setStatus({ stage: 'error', progress: 0, message: err.message });
      toast.error('Erro: ' + err.message);
    }
  };

  const handleDownload = () => {
    if (!result?.videoBlob) return;
    const url = URL.createObjectURL(result.videoBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clipai-${Date.now()}.mp4`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const isWorking = status.stage !== 'idle' && status.stage !== 'done' && status.stage !== 'error';

  return (
    <div className="dashboard">
      <div className="dashboard-grid">
        <main className="dashboard-main">
          <div className="card hero-card">
            <div className="hero-content">
              <div className="hero-text">
                <h1>
                  <span className="hero-greeting">Olá, {user.name.split(' ')[0]} 👋</span>
                  Crie clipes virais com legendas animadas
                </h1>
                <p>Cole uma URL do YouTube, escolha o trecho, e a gente corta, legenda e posta pra você.</p>
              </div>
              <div className="hero-spark">
                <IconSparkles width={32} height={32} />
              </div>
            </div>
            <div className="hero-input-row">
              <div className="hero-input-wrap">
                <IconLink width={16} height={16} />
                <input
                  type="url"
                  className="hero-input"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  disabled={isWorking}
                />
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleStart}
                disabled={isWorking || !url}
              >
                {isWorking
                  ? <><span className="spinner" /> Processando…</>
                  : <><IconWand width={16} height={16} /> Criar Clipe</>
                }
              </button>
            </div>
            {url && !isValidYouTubeUrl(url) && (
              <div className="hero-input-warn">URL inválida. Use um link do youtube.com ou youtu.be.</div>
            )}
          </div>

          {isWorking || status.stage === 'done' || status.stage === 'error' ? (
            <ProcessingStatus status={status} error={error} />
          ) : null}

          {result && <ResultsArea result={result} onDownloadVideo={handleDownload} />}

          {activeView === 'history' && (
            <HistoryPanel
              history={history}
              onRemove={(id) => { removeHistory(id); toast.info('Clipe removido do histórico.'); }}
              onClear={() => { clearHistory(); toast.info('Histórico limpo.'); }}
            />
          )}

          {(activeView === 'create' || activeView === 'history') && history.length > 0 && !result && (
            <HistoryPanel
              history={history}
              onRemove={(id) => { removeHistory(id); toast.info('Clipe removido do histórico.'); }}
              onClear={() => { clearHistory(); toast.info('Histórico limpo.'); }}
            />
          )}
        </main>

        <aside className="dashboard-side">
          <ViewSwitcher active={activeView} onChange={setActiveView} historyCount={history.length} />
          {activeView === 'config' && <ConfigPanel />}
          {activeView === 'platforms' && <PlatformManager />}
          {activeView === 'create' && (
            <>
              <QuickSummary />
              <PlatformManager />
              <ConfigPanel compact />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function ViewSwitcher({ active, onChange, historyCount }) {
  return (
    <div className="view-switcher">
      <button className={`vs-btn ${active === 'create' ? 'active' : ''}`} onClick={() => onChange('create')}>
        <IconPlay width={14} height={14} /> Criar
      </button>
      <button className={`vs-btn ${active === 'config' ? 'active' : ''}`} onClick={() => onChange('config')}>
        ⚙ Configurações
      </button>
      <button className={`vs-btn ${active === 'platforms' ? 'active' : ''}`} onClick={() => onChange('platforms')}>
        🔗 Plataformas
      </button>
      <button className={`vs-btn ${active === 'history' ? 'active' : ''}`} onClick={() => onChange('history')}>
        Histórico {historyCount > 0 && <span className="vs-count">{historyCount}</span>}
      </button>
    </div>
  );
}

function QuickSummary() {
  const { config } = useConfig();
  return (
    <div className="card">
      <div className="card-title">
        <span className="accent-bar" />
        Resumo rápido
      </div>
      <div className="summary-list">
        <SummaryRow label="Duração" value={`${config.clipDuration}s`} />
        <SummaryRow label="Início" value={formatTime(config.startTime)} />
        <SummaryRow label="Estilo" value={config.subtitleStyle} />
        <SummaryRow label="Cor" value={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 3, background: config.subtitleColor }} />
            {config.subtitleColor}
          </span>
        } />
        <SummaryRow label="Plataformas" value={
          Object.entries(config.platforms).filter(([_, on]) => on).map(([p]) => p === 'tiktok' ? 'TikTok' : 'YouTube').join(', ') || '—'
        } />
        <SummaryRow label="Hashtags" value={config.hashtags.length} />
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="summary-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

// Helper: queima legendas no vídeo com segunda passada do ffmpeg
async function burnSubtitles({ sourceFile, filterSpecs, onProgress }) {
  const ff = await getFFmpeg();

  const inputName = 'src.mp4';
  const outputName = 'out.mp4';
  const data = await fetchFile(sourceFile);
  await ff.writeFile(inputName, data);

  // Concatena os drawtext
  const vf = filterSpecs.map(s => s.drawtext).join(',');
  const progHandler = ({ progress }) => {
    if (onProgress && Number.isFinite(progress)) onProgress(progress);
  };
  ff.on('progress', progHandler);

  try {
    await ff.exec([
      '-i', inputName,
      '-vf', vf,
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-crf', '23',
      '-c:a', 'copy',
      '-y',
      outputName
    ]);
    const out = await ff.readFile(outputName);
    return new Blob([out.buffer], { type: 'video/mp4' });
  } finally {
    try { await ff.deleteFile(inputName); } catch {}
    try { await ff.deleteFile(outputName); } catch {}
    ff.off('progress', progHandler);
  }
}
