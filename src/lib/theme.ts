export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'learnflow-theme';

export function getStoredTheme(): Theme {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors when localStorage is restricted
  }
  applyTheme(theme);
}

export function toggleThemeValue(current: Theme): Theme {
  return current === 'light' ? 'dark' : 'light';
}
