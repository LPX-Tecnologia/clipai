import { usePlatforms } from '../hooks/usePlatforms';
import { IconTikTok, IconYouTube, IconCheck, IconLink } from './Icons';
import './PlatformManager.css';

const PLATFORMS = [
  { id: 'tiktok', name: 'TikTok', color: '#ff0050', description: 'Posts no TikTok com hashtags automáticas', icon: IconTikTok },
  { id: 'youtube', name: 'YouTube', color: '#ff0000', description: 'Shorts no YouTube com título e descrição', icon: IconYouTube }
];

export default function PlatformManager() {
  const { platforms, connect, disconnect } = usePlatforms();

  const handleConnect = async (id) => {
    try {
      await connect(id);
    } catch (err) {
      alert('Falha ao conectar: ' + err.message);
    }
  };

  return (
    <div className="platform-manager">
      <div className="card">
        <div className="card-title">
          <span className="accent-bar" />
          Plataformas conectadas
        </div>
        <p className="platform-help">
          Conecte suas contas para postar clipes automaticamente após o processamento.
        </p>
        <div className="platform-list">
          {PLATFORMS.map(p => {
            const Icon = p.icon;
            const state = platforms[p.id];
            return (
              <div key={p.id} className={`platform-card ${state.connected ? 'connected' : ''}`}>
                <div className="platform-icon" style={{ background: p.color + '20', color: p.color }}>
                  <Icon width={22} height={22} />
                </div>
                <div className="platform-info">
                  <strong>{p.name}</strong>
                  <span>{p.description}</span>
                  {state.connected && state.account && (
                    <span className="platform-account">
                      <IconCheck width={12} height={12} /> {state.account.username} · {state.account.displayName}
                    </span>
                  )}
                </div>
                <div className="platform-action">
                  {state.connected ? (
                    <>
                      <span className="badge badge-success"><IconCheck width={11} height={11} /> Conectado</span>
                      <button className="btn btn-ghost btn-sm" onClick={() => disconnect(p.id)}>
                        Desconectar
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-secondary" onClick={() => handleConnect(p.id)}>
                      <IconLink width={14} height={14} /> Conectar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
