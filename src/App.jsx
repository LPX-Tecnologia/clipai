import { useAuth } from './hooks/useAuth';
import { useEffect } from 'react';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import ToastHost, { toast } from './components/Toast';

export default function App() {
  const { user } = useAuth();

  useEffect(() => {
    // Notificação de boas-vindas (apenas uma vez por sessão)
    if (user) {
      const greeted = sessionStorage.getItem('clipai:greeted:' + user.id);
      if (!greeted) {
        setTimeout(() => toast.info(`Bem-vindo de volta, ${user.name.split(' ')[0]}!`, { duration: 2500 }), 400);
        sessionStorage.setItem('clipai:greeted:' + user.id, '1');
      }
    }
  }, [user]);

  if (!user) {
    return (
      <>
        <AuthScreen />
        <ToastHost />
      </>
    );
  }

  return (
    <>
      <Header />
      <Dashboard user={user} />
      <ToastHost />
    </>
  );
}
