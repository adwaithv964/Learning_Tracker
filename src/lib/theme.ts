export type ThemePreference = 'light' | 'dark' | 'system';
export type Theme = ThemePreference;

export const THEME_STORAGE_KEY = 'learnflow-theme';

export function resolveEffectiveTheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function getStoredTheme(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'dark' || value === 'system' || value === 'light') return value;
    return 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme: ThemePreference): void {
  const effective = resolveEffectiveTheme(theme);
  const root = document.documentElement;
  if (effective === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function saveTheme(theme: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors when localStorage is restricted
  }
  applyTheme(theme);
}

export function toggleThemeValue(current: ThemePreference): 'light' | 'dark' {
  return resolveEffectiveTheme(current) === 'light' ? 'dark' : 'light';
}
