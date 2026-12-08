import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PwaStatusBar, SW_UPDATE_INTERVAL_MS } from './PwaStatusBar';

describe('PwaStatusBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: true,
    });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
  });

  afterEach(() => {
    vi.useRealTimers();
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

  it('shows update prompt when needRefresh is true and activates new SW on Reload', () => {
    const updateServiceWorker = vi.fn();
    vi.mocked(useRegisterSW).mockReturnValueOnce({
      offlineReady: [false, vi.fn()],
      needRefresh: [true, vi.fn()],
      updateServiceWorker,
    });

    render(<PwaStatusBar />);
    expect(screen.getByText('A new version is available')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(updateServiceWorker).toHaveBeenCalledWith(true);
  });

  it('checks for SW updates on start, when visible again, and every 60 minutes', async () => {
    vi.useFakeTimers();
    const update = vi.fn().mockResolvedValue(undefined);
    const registration = { update } as unknown as ServiceWorkerRegistration;
    let triggered = false;

    vi.mocked(useRegisterSW).mockImplementation((options) => {
      if (!triggered) {
        triggered = true;
        queueMicrotask(() => {
          options?.onRegisteredSW?.('/sw.js', registration);
        });
      }
      return {
        offlineReady: [false, vi.fn()],
        needRefresh: [false, vi.fn()],
        updateServiceWorker: vi.fn(),
      };
    });

    const { unmount } = render(<PwaStatusBar />);

    await act(async () => {
      await Promise.resolve();
    });

    // Called on start
    expect(update).toHaveBeenCalledTimes(1);

    // Hidden tab does not trigger update
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    fireEvent(document, new Event('visibilitychange'));
    expect(update).toHaveBeenCalledTimes(1);

    // Visible again triggers update
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    fireEvent(document, new Event('visibilitychange'));
    expect(update).toHaveBeenCalledTimes(2);

    // 60 minutes triggers update
    vi.advanceTimersByTime(SW_UPDATE_INTERVAL_MS);
    expect(update).toHaveBeenCalledTimes(3);

    // Unmount cleans up listeners and interval
    unmount();
    fireEvent(document, new Event('visibilitychange'));
    vi.advanceTimersByTime(SW_UPDATE_INTERVAL_MS);
    expect(update).toHaveBeenCalledTimes(3);
  });
});
