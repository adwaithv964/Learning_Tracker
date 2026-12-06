import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { THEME_STORAGE_KEY } from '../lib/theme';

describe('App shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    window.history.pushState({}, '', '/');
  });

  it('renders mobile and desktop navigation landmarks and defaults to Today in light mode', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    const sidebarNav = screen.getByRole('navigation', { name: 'Sidebar navigation' });

    for (const label of ['Today', 'Plan', 'Resources', 'Review', 'Stats']) {
      expect(within(mobileNav).getByRole('link', { name: label })).toBeInTheDocument();
      expect(within(sidebarNav).getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('navigates between tabs and settings', () => {
    render(<App />);

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    fireEvent.click(within(mobileNav).getByRole('link', { name: 'Resources' }));
    expect(screen.getByRole('heading', { name: 'Resources' })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: 'Settings' })[0]);
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });

  it('toggles dark mode and persists it in localStorage', () => {
    render(<App />);

    const toggle = screen.getAllByRole('button', { name: 'Switch to dark theme' })[0];
    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getAllByRole('button', { name: 'Switch to light theme' }).length).toBeGreaterThan(
      0,
    );
  });

  it('renders the dev UI showcase at /dev/ui in dev mode', () => {
    window.history.pushState({}, '', '/dev/ui');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'UI Kit Showcase' })).toBeInTheDocument();
    expect(screen.getByText('light theme')).toBeInTheDocument();
    expect(screen.getByText('dark theme')).toBeInTheDocument();
  });
});
