import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Habit } from '../../lib/db';
import { MonthlyHabitGrid } from './MonthlyHabitGrid';

const HABITS: Habit[] = [
  {
    id: 'h1',
    user_id: '11111111-1111-4111-8111-111111111111',
    name: 'Study 25 min',
    sort: 0,
    archived: false,
    updated_at: '2026-12-01T00:00:00Z',
  },
];

describe('MonthlyHabitGrid', () => {
  it('auto-scrolls horizontally so today sits right next to the sticky Habit column on narrow viewports', () => {
    const origClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    const origOffsetLeft = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetLeft');
    const origOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');

    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get() {
        return this.classList.contains('overflow-x-auto') ? 320 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get() {
        if (this.tagName === 'TH' && this.textContent === 'Habit') return 140;
        if (this.tagName === 'TH') return 44;
        return 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'offsetLeft', {
      configurable: true,
      get() {
        if (this.tagName === 'TH' && this.textContent === '16') return 800;
        return 0;
      },
    });

    try {
      const { container } = render(
        <MonthlyHabitGrid
          monthAnchor="2026-12-01"
          today="2026-12-16"
          habits={HABITS}
          logs={[]}
          busy={false}
          savingHabit={false}
          onShiftMonth={vi.fn()}
          onToggle={vi.fn()}
          onAddHabit={vi.fn()}
          onLoadCommonHabits={vi.fn()}
        />,
      );

      const scroller = container.querySelector('.overflow-x-auto') as HTMLDivElement;
      expect(scroller.scrollLeft).toBe(660);
      expect(screen.getByRole('columnheader', { name: '16' })).toHaveClass('text-accent');
    } finally {
      if (origClientWidth) Object.defineProperty(HTMLElement.prototype, 'clientWidth', origClientWidth);
      if (origOffsetLeft) Object.defineProperty(HTMLElement.prototype, 'offsetLeft', origOffsetLeft);
      if (origOffsetWidth) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', origOffsetWidth);
    }
  });
});
