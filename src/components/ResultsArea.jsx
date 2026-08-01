import { useEffect, useRef, useState } from 'react';
import { IconPlay, IconDownload, IconCheck, IconAlert, IconLink, IconTikTok, IconYouTube } from './Icons';
import { formatBytes, formatTime } from '../utils/helpers';
import './ResultsArea.css';

export default function ResultsArea({ result, onPublish, onDownloadVideo }) {
  if (!result) return null;

  const { videoBlob, videoInfo, subtitles, posts } = result;
  const videoUrl = videoBlob ? URL.createObjectURL(videoBlob) : null;

  useEffect(() => {
    return () => { if (videoUrl) URL.revokeObjectURL(videoUrl); };
  }, [videoUrl]);

  return (
    <div className="results-area fade-in">
      <div className="card">
        <div className="card-title">
          <span className="accent-bar" />
          Resultado
        </div>
        <div className="result-grid">
          <div className="result-video">
            {videoUrl ? (
              <video src={videoUrl} controls poster="" className="result-video-el" />
            ) : (
              <div className="result-video-placeholder">
                <IconPlay width={32} height={32} />
              </div>
            )}
            <div className="result-video-actions">
              <button className="btn btn-secondary" onClick={() => onDownloadVideo?.()}>
                <IconDownload width={14} height={14} /> Baixar MP4
              </button>
            </div>
          </div>

          <div className="result-meta">
            <h4>{videoInfo?.title || 'Clipe gerado'}</h4>
            <p className="result-channel">{videoInfo?.channel || ''}</p>
            {videoInfo?.note && <div className="result-note">ℹ {videoInfo.note}</div>}

            <div className="result-stats">
              <Stat label="Tamanho" value={formatBytes(videoBlob?.size || 0)} />
              <Stat label="Duração" value={formatTime(result.duration || 0)} />
              <Stat label="Resolução" value="1080×1920" />
            </div>

            <div className="result-subtitles">
              <strong>Legendas geradas</strong>
              <div className="subtitle-text-preview">
                {subtitles?.segments?.slice(0, 3).map((s, i) => (
                  <div key={i} className="subtitle-line">
                    <span className="subtitle-time">{formatTime(s.start)}</span>
                    <span className="subtitle-text">{s.text}</span>
                  </div>
                ))}
                {subtitles?.segments?.length > 3 && (
                  <div className="subtitle-more">+{subtitles.segments.length - 3} linhas…</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span className="accent-bar" />
          Postagens
        </div>
        <div className="post-list">
          {posts && posts.length > 0 ? (
            posts.map((p, i) => <PostResult key={i} post={p} />)
          ) : (
            <div className="post-empty">
              Nenhuma postagem ainda. Ative plataformas em <strong>Configurações</strong> e conecte-as no painel <strong>Plataformas</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="result-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PostResult({ post }) {
  const [showCaption, setShowCaption] = useState(false);
  const Icon = post.platform === 'tiktok' ? IconTikTok : IconYouTube;
  const color = post.platform === 'tiktok' ? '#ff0050' : '#ff0000';

  return (
    <div className={`post-result ${post.success ? 'success' : 'failed'}`}>
      <div className="post-icon" style={{ color }}>
        <Icon width={20} height={20} />
      </div>
      <div className="post-info">
        <div className="post-platform">
          {post.platform === 'tiktok' ? 'TikTok' : 'YouTube'}
          {post.success
            ? <span className="badge badge-success"><IconCheck width={11} height={11} /> Publicado</span>
            : <span className="badge badge-danger"><IconAlert width={11} height={11} /> Falhou</span>
          }
        </div>
        {post.success && post.url && (
          <a href={post.url} target="_blank" rel="noopener noreferrer" className="post-url">
            <IconLink width={12} height={12} /> {post.url}
          </a>
        )}
        {!post.success && post.error && (
          <div className="post-error">{post.error}</div>
        )}
        {post.success && (post.caption || post.description) && (
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowCaption(s => !s)}>
              {showCaption ? 'Ocultar' : 'Ver'} descrição
            </button>
            {showCaption && (
              <pre className="post-caption">{post.caption || post.description}</pre>
            )}
          </>
        )}
      </div>
    </div>
  );
}
