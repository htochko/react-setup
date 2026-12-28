// src/components/ThemeToggle.tsx
import type { JSX } from 'react';
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle(): JSX.Element {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button type="button" aria-pressed={isDark} onClick={toggleTheme}>
      {isDark ? 'Light mode' : 'Dark mode'}
    </button>
  );
}
