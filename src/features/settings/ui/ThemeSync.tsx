import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectSettings } from '../model/settingsSlice';

export function ThemeSync() {
  const { theme } = useSelector(selectSettings);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  return null;
}
