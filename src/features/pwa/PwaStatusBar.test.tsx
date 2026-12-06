import { fireEvent, render, screen } from '@testing-library/react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PwaStatusBar } from './PwaStatusBar';

describe('PwaStatusBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: true,
    });
  });

  it('renders nothing when online and no update is waiting', () => {
    const { container } = render(<PwaStatusBar />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows offline banner when browser goes offline and hides on online', () => {
    render(<PwaStatusBar />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    fireEvent(window, new Event('offline'));
    expect(screen.getByRole('status')).toHaveTextContent('You are offline');

    fireEvent(window, new Event('online'));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows update prompt when needRefresh is true and calls updateServiceWorker', () => {
    const updateServiceWorker = vi.fn();
    vi.mocked(useRegisterSW).mockReturnValueOnce({
      offlineReady: [false, vi.fn()],
      needRefresh: [true, vi.fn()],
      updateServiceWorker,
    });

    render(<PwaStatusBar />);
    expect(screen.getByText('A new version of LearnFlow is ready.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(updateServiceWorker).toHaveBeenCalledWith(true);
  });
});
