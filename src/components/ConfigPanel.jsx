import { useConfig } from '../hooks/useConfig';
import { IconSettings, IconCaptions, IconFilm, IconWand, IconClock } from './Icons';
import { formatTime } from '../utils/helpers';
import './ConfigPanel.css';

const SUBTITLE_STYLES = [
  { id: 'modern', name: 'Moderno', desc: 'Caixa suave com tipografia bold' },
  { id: 'classic', name: 'Clássico', desc: 'Barra preta sólida estilo broadcast' },
  { id: 'animated', name: 'Animado', desc: 'Word-by-word com efeito karaokê' },
  { id: 'minimal', name: 'Minimalista', desc: 'Sem fundo, com contorno' }
];

const ANIMATIONS = [
  { id: 'fade', name: 'Fade' },
  { id: 'pop', name: 'Pop' },
  { id: 'slide', name: 'Slide' },
  { id: 'typewriter', name: 'Datilografia' }
];

export default function ConfigPanel() {
  const { config, update, updateNested, reset } = useConfig();

  return (
    <div className="config-panel">
      <Section icon={<IconFilm />} title="Vídeo" subtitle="Defina o trecho que será cortado">
        <div className="field-row">
          <div className="field">
            <label className="label">
              <IconClock width={11} height={11} style={{ display: 'inline', marginRight: 4 }} />
              Duração do clipe
            </label>
            <div className="slider-row">
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={config.clipDuration}
                onChange={e => update({ clipDuration: parseInt(e.target.value) })}
                className="slider"
              />
              <span className="slider-value">{config.clipDuration}s</span>
            </div>
          </div>
          <div className="field">
            <label className="label">Ponto de início</label>
            <div className="slider-row">
              <input
                type="range"
                min="0"
                max="600"
                step="1"
                value={config.startTime}
                onChange={e => update({ startTime: parseInt(e.target.value) })}
                className="slider"
              />
              <span className="slider-value">{formatTime(config.startTime)}</span>
            </div>
          </div>
        </div>
        <div className="field">
          <label className="label">Formato de saída</label>
          <div className="format-display">
            <span className="badge badge-primary">1080 × 1920</span>
            <span className="format-note">Vertical para TikTok / Reels / Shorts</span>
          </div>
        </div>
      </Section>

      <Section icon={<IconCaptions />} title="Legendas animadas" subtitle="Estilo, cor e animação">
        <div className="field">
          <label className="label">Estilo</label>
          <div className="style-grid">
            {SUBTITLE_STYLES.map(s => (
              <button
                key={s.id}
                type="button"
                className={`style-card ${config.subtitleStyle === s.id ? 'active' : ''}`}
                onClick={() => update({ subtitleStyle: s.id })}
              >
                <div className={`style-preview style-preview-${s.id}`}>
                  <span style={{ color: s.id === 'minimal' ? config.subtitleColor : 'white' }}>
                    {s.id === 'animated' ? 'Clip' : s.id === 'classic' ? 'CLIP' : 'Clip'}
                  </span>
                </div>
                <div className="style-info">
                  <strong>{s.name}</strong>
                  <span>{s.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label className="label">Cor da legenda</label>
            <div className="color-row">
              <input
                type="color"
                value={config.subtitleColor}
                onChange={e => update({ subtitleColor: e.target.value })}
                className="color-input"
              />
              <input
                type="text"
                value={config.subtitleColor}
                onChange={e => update({ subtitleColor: e.target.value })}
                className="input"
                style={{ flex: 1, fontFamily: 'monospace' }}
              />
            </div>
          </div>
          <div className="field">
            <label className="label">Tamanho da fonte</label>
            <div className="slider-row">
              <input
                type="range"
                min="24"
                max="96"
                step="2"
                value={config.subtitleSize}
                onChange={e => update({ subtitleSize: parseInt(e.target.value) })}
                className="slider"
              />
              <span className="slider-value">{config.subtitleSize}px</span>
            </div>
          </div>
        </div>

        <div className="field">
          <label className="label">Animação</label>
          <div className="anim-row">
            {ANIMATIONS.map(a => (
              <button
                key={a.id}
                type="button"
                className={`chip ${config.subtitleAnimation === a.id ? 'active' : ''}`}
                onClick={() => update({ subtitleAnimation: a.id })}
              >
                {a.name}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section icon={<IconWand />} title="Publicação" subtitle="Legendas, hashtags e plataformas">
        <div className="field">
          <label className="label">Descrição do vídeo</label>
          <textarea
            className="textarea"
            rows="3"
            value={config.description}
            onChange={e => update({ description: e.target.value })}
            placeholder="Escreva uma descrição envolvente para o clipe…"
          />
        </div>
        <div className="field">
          <label className="label">Hashtags (separadas por vírgula)</label>
          <input
            type="text"
            className="input"
            value={config.hashtags.join(', ')}
            onChange={e => update({
              hashtags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
            })}
            placeholder="fyp, viral, trending"
          />
          <div className="hashtag-preview">
            {config.hashtags.map(t => '#' + t.replace(/^#/, '')).join(' ')}
          </div>
        </div>
        <div className="field">
          <label className="label">Plataformas de destino</label>
          <div className="platform-toggle-row">
            <PlatformToggle
              name="TikTok"
              active={config.platforms.tiktok}
              onChange={v => updateNested('platforms.tiktok', v)}
            />
            <PlatformToggle
              name="YouTube"
              active={config.platforms.youtube}
              onChange={v => updateNested('platforms.youtube', v)}
            />
          </div>
        </div>
      </Section>

      <Section icon={<IconSettings />} title="Avançado" subtitle="Integração com API de download">
        <div className="field">
          <label className="label">Endpoint de download do YouTube (opcional)</label>
          <input
            type="url"
            className="input"
            value={config.youtubeApi}
            onChange={e => update({ youtubeApi: e.target.value })}
            placeholder="https://sua-api.com/youtube?url="
          />
          <div className="hint">
            Sem endpoint configurado, o app usa um vídeo público de exemplo para demonstrar o fluxo.
          </div>
        </div>
        <button className="btn btn-secondary" onClick={reset}>
          Restaurar padrões
        </button>
      </Section>
    </div>
  );
}

function Section({ icon, title, subtitle, children }) {
  return (
    <div className="card config-section">
      <div className="config-section-head">
        <div className="config-section-icon">{icon}</div>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function PlatformToggle({ name, active, onChange }) {
  return (
    <button
      type="button"
      className={`platform-toggle ${active ? 'active' : ''}`}
      onClick={() => onChange(!active)}
    >
      <span className="dot" />
      {name}
      <span className="state">{active ? 'Ativo' : 'Inativo'}</span>
    </button>
  );
}
