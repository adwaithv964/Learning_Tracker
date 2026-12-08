import type { UpsertPushSubscriptionInput } from './db';
import { getSupabaseClient } from './supabase';

export type PushPermissionState = 'unsupported' | 'default' | 'granted' | 'denied';

export function getVapidPublicKey(): string {
  return ((import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined) ?? '').trim();
}

export function isIosBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMq = window.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
  const safariStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standaloneMq || safariStandalone;
}

export function isPushSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function getNotificationPermissionState(): PushPermissionState {
  if (!isPushSupported()) return 'unsupported';
  return Notification.permission;
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

function serializeSubscription(sub: PushSubscription): UpsertPushSubscriptionInput {
  const json = sub.toJSON();
  return {
    endpoint: sub.endpoint,
    keys: (json.keys ?? {}) as Record<string, unknown>,
  };
}

export async function getBrowserPushEndpoint(): Promise<string | null> {
  if (!isPushSupported()) return null;
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  return existing?.endpoint ?? null;
}

export async function subscribeBrowserPush(vapidPublicKey: string): Promise<{
  permission: NotificationPermission;
  subscription: UpsertPushSubscriptionInput | null;
}> {
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported in this browser.');
  }
  const permission =
    Notification.permission === 'default'
      ? await Notification.requestPermission()
      : Notification.permission;

  if (permission !== 'granted') {
    return { permission, subscription: null };
  }

  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing) {
    return { permission, subscription: serializeSubscription(existing) };
  }

  const created = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
  });
  return { permission, subscription: serializeSubscription(created) };
}

export async function unsubscribeBrowserPush(): Promise<string | null> {
  if (!isPushSupported()) return null;
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (!existing) return null;
  const endpoint = existing.endpoint;
  await existing.unsubscribe();
  return endpoint;
}

export async function sendTestPushNotification(): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.functions.invoke('send-reminders', {
    body: { test: true },
  });
  if (error) {
    throw new Error(error.message || 'Could not send test notification.');
  }
}
