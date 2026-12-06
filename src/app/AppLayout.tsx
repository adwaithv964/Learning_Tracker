import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarPlus,
  CheckSquare,
  Moon,
  RotateCw,
  Settings,
  Sun,
} from 'lucide-react';
import { applyTheme, getStoredTheme, saveTheme, toggleThemeValue, type Theme } from '../lib/theme';

const NAV_ITEMS = [
  { to: '/today', label: 'Today', icon: CheckSquare },
  { to: '/plan', label: 'Plan', icon: CalendarPlus },
  { to: '/resources', label: 'Resources', icon: BookOpen },
  { to: '/review', label: 'Review', icon: RotateCw },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
] as const;

export function AppLayout() {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    const next = toggleThemeValue(theme);
    setTheme(next);
    saveTheme(next);
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <header className="sticky top-0 z-20 bg-surface border-b border-border">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-base font-semibold tracking-tight">LearnFlow</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[10px] text-text-muted hover:text-text hover:bg-bg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {theme === 'light' ? (
                <Moon size={20} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Sun size={20} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
            <NavLink
              to="/settings"
              aria-label="Settings"
              className={({ isActive }) =>
                `min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[10px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive ? 'text-accent bg-bg' : 'text-text-muted hover:text-text hover:bg-bg'
                }`
              }
            >
              <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
            </NavLink>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-4 pb-24">
        <Outlet />
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 inset-x-0 z-20 bg-surface border-t border-border pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `min-h-[52px] py-1.5 flex flex-col items-center justify-center gap-1 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  isActive ? 'text-accent' : 'text-text-muted hover:text-text'
                }`
              }
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate max-w-full px-1">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
