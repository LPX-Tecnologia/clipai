import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { IconLogo, IconSparkles, IconUser } from './Icons';
import './AuthScreen.css';

export default function AuthScreen() {
  const { login, register, loading, error } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [localError, setLocalError] = useState(null);

  const onChange = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        if (!form.name.trim()) throw new Error('Informe seu nome');
        if (form.password.length < 4) throw new Error('Senha deve ter ao menos 4 caracteres');
        await register({ name: form.name, email: form.email, password: form.password });
      }
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const switchMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login');
    setLocalError(null);
  };

  const displayError = localError || error;

  return (
    <div className="auth-screen">
      <div className="auth-card fade-in">
        <div className="auth-brand">
          <IconLogo />
          <span>ClipAI</span>
        </div>

        <h1 className="auth-title">
          {mode === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}
        </h1>
        <p className="auth-sub">
          {mode === 'login'
            ? 'Entre para acessar seus clipes e configurações.'
            : 'Comece a criar clipes verticais com legendas animadas em segundos.'}
        </p>

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && (
            <div className="field">
              <label className="label">Nome</label>
              <input className="input" type="text" placeholder="Seu nome"
                value={form.name} onChange={onChange('name')} required autoComplete="name" />
            </div>
          )}
          <div className="field">
            <label className="label">E-mail</label>
            <input className="input" type="email" placeholder="voce@email.com"
              value={form.email} onChange={onChange('email')} required autoComplete="email" />
          </div>
          <div className="field">
            <label className="label">Senha</label>
            <input className="input" type="password" placeholder="••••••••"
              value={form.password} onChange={onChange('password')} required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </div>

          {displayError && (
            <div className="auth-error fade-in">⚠ {displayError}</div>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : <IconSparkles width={18} height={18} />}
            {mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}
          <button onClick={switchMode} className="auth-switch-btn">
            {mode === 'login' ? 'Cadastre-se' : 'Entrar'}
          </button>
        </div>

        <div className="auth-features">
          <Feature icon={<IconUser width={14} height={14} />} text="Configurações salvas" />
          <Feature icon={<IconSparkles width={14} height={14} />} text="Legendas animadas" />
          <Feature icon={<IconSparkles width={14} height={14} />} text="Postagem automática" />
        </div>
      </div>
    </div>
  );
}

function Feature({ icon, text }) {
  return (
    <div className="auth-feature">
      {icon}
      <span>{text}</span>
    </div>
  );
}
