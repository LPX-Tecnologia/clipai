import { IconCheck, IconClock, IconAlert, IconDownload, IconScissors, IconCaptions, IconUpload } from './Icons';
import './ProcessingStatus.css';

const STAGE_ICONS = {
  download: IconDownload,
  cut: IconScissors,
  subtitle: IconCaptions,
  upload: IconUpload
};

const STAGE_LABELS = {
  download: 'Baixando vídeo',
  cut: 'Cortando e convertendo',
  subtitle: 'Gerando legendas',
  upload: 'Postando nas plataformas',
  done: 'Concluído'
};

const STAGE_ORDER = ['download', 'cut', 'subtitle', 'upload'];

export default function ProcessingStatus({ status, error }) {
  if (!status || status.stage === 'idle') return null;

  const isError = status.stage === 'error';
  const isDone = status.stage === 'done';
  const currentIdx = isError ? -1 : (isDone ? STAGE_ORDER.length : STAGE_ORDER.indexOf(status.stage));

  return (
    <div className={`processing-status ${isError ? 'error' : ''} ${isDone ? 'done' : ''}`}>
      <div className="processing-header">
        <div className="processing-icon-wrap">
          {isError ? <IconAlert /> : isDone ? <IconCheck /> : <span className="spinner large" />}
        </div>
        <div className="processing-text">
          <strong>
            {isError ? 'Erro no processamento' : isDone ? 'Concluído!' : STAGE_LABELS[status.stage] || 'Processando…'}
          </strong>
          <span>
            {isError
              ? (error || 'Algo deu errado')
              : isDone
                ? 'Tudo pronto. Confira os resultados abaixo.'
                : status.message || 'Aguarde, isso pode levar alguns segundos…'}
          </span>
        </div>
        {!isDone && !isError && (
          <div className="processing-percent">
            {Math.round((status.progress || 0) * 100)}%
          </div>
        )}
      </div>

      {!isError && !isDone && (
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${(status.progress || 0) * 100}%` }} />
        </div>
      )}

      <div className="stages">
        {STAGE_ORDER.map((stage, idx) => {
          const Icon = STAGE_ICONS[stage];
          const isCompleted = idx < currentIdx || isDone;
          const isCurrent = idx === currentIdx && !isDone;
          return (
            <div key={stage} className={`stage ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
              <div className="stage-icon">
                {isCompleted ? <IconCheck width={14} height={14} /> : <Icon width={14} height={14} />}
              </div>
              <span>{STAGE_LABELS[stage]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
