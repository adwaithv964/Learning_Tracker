import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AboutPage } from './AboutPage';

describe('AboutPage', () => {
  it('explains LearnFlow and documents every app page with links', () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'About LearnFlow' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What is LearnFlow?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'How to use every page' })).toBeInTheDocument();

    for (const pageTitle of [
      'Today',
      'Plan',
      'Nightly review',
      'Resources',
      'Review',
      'Stats',
      'Settings',
      'Print views (Daily & Monthly)',
      'Sign in & Sync',
    ]) {
      expect(screen.getByRole('heading', { name: pageTitle })).toBeInTheDocument();
    }

    expect(screen.getByRole('link', { name: 'Open Today' })).toHaveAttribute('href', '/today');
    expect(screen.getByRole('link', { name: 'Open Plan' })).toHaveAttribute('href', '/plan');
    expect(screen.getByRole('link', { name: 'Open Nightly review' })).toHaveAttribute(
      'href',
      '/nightly-review',
    );
    expect(screen.getByRole('link', { name: 'Open Resources' })).toHaveAttribute(
      'href',
      '/resources',
    );
    expect(screen.getByRole('link', { name: 'Open Review' })).toHaveAttribute('href', '/review');
    expect(screen.getByRole('link', { name: 'Open Stats' })).toHaveAttribute('href', '/stats');
    expect(screen.getByRole('link', { name: 'Open Settings' })).toHaveAttribute(
      'href',
      '/settings',
    );
    expect(screen.getByRole('link', { name: 'Daily print view' })).toHaveAttribute(
      'href',
      '/print/daily',
    );
    expect(screen.getByRole('link', { name: 'Monthly print' })).toHaveAttribute(
      'href',
      '/print/monthly',
    );
  });
});
