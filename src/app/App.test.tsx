import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { THEME_STORAGE_KEY } from '../lib/theme';

describe('App shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    window.history.pushState({}, '', '/');
  });

  it('renders bottom navigation tabs and defaults to Today in light mode', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    for (const label of ['Today', 'Plan', 'Resources', 'Review', 'Stats']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('navigates between placeholder tabs and settings', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: 'Resources' }));
    expect(screen.getByRole('heading', { name: 'Resources' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });

  it('toggles dark mode and persists it in localStorage', () => {
    render(<App />);

    const toggle = screen.getByRole('button', { name: 'Switch to dark theme' });
    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
