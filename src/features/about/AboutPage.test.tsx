import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AboutPage } from './AboutPage';

describe('AboutPage', () => {
  it('renders header, daily loop, quick start, all page guides, how it works, install, FAQ, and footer', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'What is LearnFlow?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The daily loop' })).toBeInTheDocument();
    expect(screen.getByText('Plan tonight')).toBeInTheDocument();
    expect(screen.getByText('Study in 25-minute blocks')).toBeInTheDocument();
    expect(screen.getByText('Review tonight')).toBeInTheDocument();
    expect(screen.getByText('Pending items move to tomorrow')).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Guide sections' });
    for (const label of ['Quick start', 'Today', 'Plan', 'Resources', 'Review', 'Stats', 'Settings', 'FAQ']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }

    for (const id of ['quick-start', 'today', 'plan', 'resources', 'review', 'stats', 'settings', 'faq']) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }

    // First section (Quick start) starts open by default on mobile; others start collapsed
    const quickStartBtn = screen.getByRole('button', { name: 'Quick start (5 steps)' });
    expect(quickStartBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('1. Sign in')).toBeInTheDocument();

    const reviewBtn = screen.getByRole('button', { name: 'Review (Nightly review & Flashcards)' });
    expect(reviewBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(reviewBtn);
    expect(reviewBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByText(/1, 3, 7, 21, and 60 days/).length).toBeGreaterThanOrEqual(1);

    for (const title of ['Today', 'Plan', 'Resources', 'Stats', 'Settings', 'Login & Sign-up']) {
      expect(screen.getByRole('button', { name: title })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('button', { name: 'How it works' }));
    expect(screen.getByText('Why at most 2 Active resources?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Install on your phone' }));
    expect(screen.getByText('Android (Chrome)')).toBeInTheDocument();
    expect(screen.getByText('iPhone (Safari)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Frequently asked questions' }));
    expect(screen.getByText('I missed a day, what now?')).toBeInTheDocument();
    expect(screen.getByText('How do I switch theme?')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Coming later' })).toBeInTheDocument();
    expect(screen.queryByText('Scheduled push reminders:')).not.toBeInTheDocument();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText(/LearnFlow v\d+\.\d+\.\d+ built \d{4}-\d{2}-\d{2}/)).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Open Settings' })).toHaveAttribute(
      'href',
      '/settings',
    );
  });

  it('opens the matching accordion when navigated with a hash and hides in-app links when signed out', () => {
    render(
      <MemoryRouter initialEntries={['/about#faq']}>
        <AboutPage showPageLinks={false} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Frequently asked questions' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.queryByRole('link', { name: 'Open Settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });
});
