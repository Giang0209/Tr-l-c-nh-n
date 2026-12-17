import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { NotifProvider } from './context/NotifContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import SettingsPage from './pages/SettingsPage';
import Header from './components/Header';
import ReminderToasts from './components/ReminderToasts';

const getPath = () => window.location.hash.replace(/^#/, '') || '/';
const go = (p) => { window.location.hash = p; };

export default function App() {
  const { user, loading } = useAuth();
  const [isReg, setIsReg] = useState(false);
  const [path, setPath] = useState(getPath());

  useEffect(() => {
    const on = () => setPath(getPath());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  if (loading) return null;
  if (!user) {
    return isReg
      ? <RegisterPage onSwitch={() => setIsReg(false)} />
      : <LoginPage onSwitch={() => setIsReg(true)} />;
  }
  return (
    <NotifProvider>
      <Header go={go} />
      {path === '/settings' ? <SettingsPage /> : <HomePage />}
      <ReminderToasts />
    </NotifProvider>
  );
}
