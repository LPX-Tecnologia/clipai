import { useAuth } from '../hooks/useAuth';
import { IconLogo, IconUser, IconLogout, IconSettings } from './Icons';
import { useState } from 'react';
import './Header.css';

export default function Header() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map(s => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="app-brand">
          <IconLogo />
          <span>ClipAI</span>
        </div>
        <div className="app-header-right">
          <button className="user-menu-trigger" onClick={() => setMenuOpen(o => !o)}>
            <div className="avatar">{initials}</div>
            <span className="user-name">{user.name}</span>
          </button>
          {menuOpen && (
            <>
              <div className="menu-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="user-menu">
                <div className="user-menu-head">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <div className="user-menu-divider" />
                <button className="user-menu-item" onClick={() => setMenuOpen(false)}>
                  <IconUser width={14} height={14} /> Perfil
                </button>
                <button className="user-menu-item" onClick={() => setMenuOpen(false)}>
                  <IconSettings width={14} height={14} /> Configurações
                </button>
                <div className="user-menu-divider" />
                <button className="user-menu-item danger" onClick={() => { setMenuOpen(false); logout(); }}>
                  <IconLogout width={14} height={14} /> Sair
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
