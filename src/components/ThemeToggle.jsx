import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { glass } from './glass.js';

function currentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);
  const next = theme === 'dark' ? 'light' : 'dark';

  const toggle = () => {
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Sem armazenamento (aba privada): o tema vale só para esta visita.
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={next === 'dark' ? 'Ativar modo escuro' : 'Ativar modo claro'}
      className={`${glass} inline-flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition-all hover:scale-105 active:scale-95 dark:text-zinc-300 motion-reduce:transition-none`}
    >
      {theme === 'dark' ? (
        <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}
