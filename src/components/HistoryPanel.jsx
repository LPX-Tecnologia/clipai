import { IconHistory, IconTrash, IconFilm, IconClock } from './Icons';
import { formatBytes, formatTime } from '../utils/helpers';
import './HistoryPanel.css';

export default function HistoryPanel({ history, onRemove, onClear, onReuse }) {
  if (!history || history.length === 0) {
    return (
      <div className="card">
        <div className="card-title">
          <span className="accent-bar" />
          Histórico de clipes
        </div>
        <div className="history-empty">
          <IconHistory width={36} height={36} />
          <p>Nenhum clipe criado ainda. Cole uma URL do YouTube acima e clique em <strong>Criar Clipe</strong> para começar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-title history-head">
        <span className="accent-bar" />
        Histórico de clipes
        <span className="history-count">{history.length}</span>
        <button className="btn btn-ghost btn-sm" onClick={onClear} style={{ marginLeft: 'auto' }}>
          <IconTrash width={13} height={13} /> Limpar tudo
        </button>
      </div>

      <div className="history-list">
        {history.map(h => (
          <div key={h.id} className="history-item">
            <div className="history-thumb">
              {h.thumbUrl
                ? <img src={h.thumbUrl} alt="" />
                : <IconFilm width={20} height={20} />
              }
            </div>
            <div className="history-info">
              <strong>{h.title || 'Clipe'}</strong>
              <span className="history-meta">
                <span><IconClock width={11} height={11} /> {formatTime(h.duration || 0)}</span>
                <span>{formatBytes(h.size || 0)}</span>
                <span>{new Date(h.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </span>
              <div className="history-tags">
                <span className="badge badge-muted">{h.subtitleStyle}</span>
                {(h.posts || []).filter(p => p.success).map((p, i) => (
                  <span key={i} className="badge badge-success">{p.platform}</span>
                ))}
              </div>
            </div>
            <div className="history-actions">
              {h.videoUrl && (
                <a href={h.videoUrl} download={`clip-${h.id}.mp4`} className="btn btn-secondary btn-sm">
                  Baixar
                </a>
              )}
              <button className="btn btn-ghost btn-icon" onClick={() => onRemove(h.id)} title="Remover">
                <IconTrash width={14} height={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
