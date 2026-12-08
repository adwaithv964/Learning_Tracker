import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getBrowserPushEndpoint,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
  urlBase64ToUint8Array,
} from './push';

describe('Web Push client helpers', () => {
  const originalSw = navigator.serviceWorker;
  const originalPush = window.PushManager;
  const originalNotification = window.Notification;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: originalSw });
    Object.defineProperty(window, 'PushManager', { configurable: true, value: originalPush });
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      value: originalNotification,
    });
  });

  it('decodes URL-safe base64 VAPID public keys into Uint8Array', () => {
    const bytes = urlBase64ToUint8Array('SGVsbG8td29ybGQ_');
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.byteLength).toBe(12);
  });

  it('subscribes Android/desktop browser push and replaces stale-key subscriptions', async () => {
    const keyBytes = urlBase64ToUint8Array('AQIDBAUGBwgJCgsMDQ4PEA');
    const staleUnsubscribe = vi.fn().mockResolvedValue(true);
    const staleSub = {
      endpoint: 'https://fcm.googleapis.com/fcm/send/old',
      options: { applicationServerKey: new Uint8Array([9, 9, 9]).buffer },
      unsubscribe: staleUnsubscribe,
      toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/old', keys: {} }),
    };
    const newSub = {
      endpoint: 'https://fcm.googleapis.com/fcm/send/android-new',
      options: { applicationServerKey: keyBytes.buffer },
      unsubscribe: vi.fn().mockResolvedValue(true),
      toJSON: () => ({
        endpoint: 'https://fcm.googleapis.com/fcm/send/android-new',
        keys: { p256dh: 'p1', auth: 'a1' },
      }),
    };
    const pushManager = {
      getSubscription: vi.fn().mockResolvedValue(staleSub),
      subscribe: vi.fn().mockResolvedValue(newSub),
    };
    const reg = { active: {}, pushManager } as unknown as ServiceWorkerRegistration;

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistration: vi.fn().mockResolvedValue(reg),
        ready: Promise.resolve(reg),
      },
    });
    Object.defineProperty(window, 'PushManager', { configurable: true, value: function () {} });
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      value: {
        permission: 'default',
        requestPermission: vi.fn().mockResolvedValue('granted'),
      },
    });

    const result = await subscribeBrowserPush('AQIDBAUGBwgJCgsMDQ4PEA');
    expect(staleUnsubscribe).toHaveBeenCalledTimes(1);
    expect(pushManager.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: expect.any(Uint8Array),
    });
    expect(result).toEqual({
      permission: 'granted',
      subscription: {
        endpoint: 'https://fcm.googleapis.com/fcm/send/android-new',
        keys: { p256dh: 'p1', auth: 'a1' },
      },
    });

    await expect(getBrowserPushEndpoint()).resolves.toBe(
      'https://fcm.googleapis.com/fcm/send/old',
    );
    await expect(unsubscribeBrowserPush()).resolves.toBe(
      'https://fcm.googleapis.com/fcm/send/old',
    );
    expect(staleUnsubscribe).toHaveBeenCalledTimes(2);
  });
});
