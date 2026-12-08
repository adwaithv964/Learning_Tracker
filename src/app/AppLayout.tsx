import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarPlus,
  CheckSquare,
  Info,
  Moon,
  RotateCw,
  Settings,
  Sun,
} from 'lucide-react';
import { AppBar, BottomNav, IconButton, Sidebar, type NavItem } from '../components/ui';
import { useAuth } from '../features/auth/authContext';
import { PwaStatusBar } from '../features/pwa/PwaStatusBar';
import { useUpdateUserSettings, useUserSettings } from '../lib/db';
import {
  applyTheme,
  getStoredTheme,
  resolveEffectiveTheme,
  saveTheme,
  toggleThemeValue,
  type ThemePreference,
} from '../lib/theme';

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/today', label: 'Today', icon: CheckSquare },
  { to: '/plan', label: 'Plan', icon: CalendarPlus },
  { to: '/resources', label: 'Resources', icon: BookOpen },
  { to: '/review', label: 'Review', icon: RotateCw },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
];

export function AppLayout({ children }: { children?: ReactNode } = {}) {
  const { pathname, hash } = useLocation();
  const { user } = useAuth();
  const settingsQuery = useUserSettings(user?.id);
  const updateSettings = useUpdateUserSettings(user?.id ?? '');
  const [theme, setTheme] = useState<ThemePreference>(() => getStoredTheme());
  const localTogglePendingRef = useRef(false);

  useEffect(() => {
    if (import.meta.env.MODE !== 'test' && !hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  useEffect(() => {
    const dbTheme = settingsQuery.data?.theme;
    if (dbTheme && !localTogglePendingRef.current) {
      setTheme(dbTheme);
      saveTheme(dbTheme);
    }
  }, [settingsQuery.data?.theme]);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [theme]);

  const handleToggleTheme = () => {
    const next = toggleThemeValue(theme);
    setTheme(next);
    saveTheme(next);
    if (!user?.id) return;
    localTogglePendingRef.current = true;
    void updateSettings
      .mutateAsync({ theme: next })
      .catch(() => {
        // Keep the user's chosen theme in localStorage if offline or DB write fails
      })
      .finally(() => {
        localTogglePendingRef.current = false;
      });
  };

  const effective = resolveEffectiveTheme(theme);
  const themeLabel = effective === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
  const ThemeIcon = effective === 'light' ? Moon : Sun;

  return (
    <div className="min-h-screen bg-bg text-text flex">
      <Sidebar
        brand="LearnFlow"
        items={NAV_ITEMS}
        footer={
          <>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `min-h-[44px] px-3 rounded-input flex items-center gap-3 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-bg text-accent border border-border'
                    : 'text-text-muted border border-transparent hover:text-text hover:bg-bg'
                }`
              }
            >
              <Info size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>About &amp; guide</span>
            </NavLink>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `min-h-[44px] px-3 rounded-input flex items-center gap-3 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-bg text-accent border border-border'
                    : 'text-text-muted border border-transparent hover:text-text hover:bg-bg'
                }`
              }
            >
              <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>Settings</span>
            </NavLink>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={themeLabel}
              className="w-full min-h-[44px] px-3 rounded-input flex items-center gap-3 text-sm font-medium text-text-muted hover:text-text hover:bg-bg transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ThemeIcon size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{effective === 'light' ? 'Dark mode' : 'Light mode'}</span>
            </button>
          </>
        }
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AppBar
          title="LearnFlow"
          className="lg:hidden"
          actions={
            <>
              <IconButton label={themeLabel} onClick={handleToggleTheme}>
                <ThemeIcon size={20} strokeWidth={1.75} aria-hidden="true" />
              </IconButton>
              <NavLink
                to="/settings"
                aria-label="Settings"
                className={({ isActive }) =>
                  `min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-input transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isActive ? 'text-accent bg-bg' : 'text-text-muted hover:text-text hover:bg-bg'
                  }`
                }
              >
                <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
              </NavLink>
            </>
          }
        />

        <main className="flex-1 w-full max-w-[960px] mx-auto px-4 pt-4 pb-24 lg:py-6">
          <PwaStatusBar />
          {children ?? <Outlet />}
        </main>

        <BottomNav items={NAV_ITEMS} />
      </div>
    </div>
  );
}
