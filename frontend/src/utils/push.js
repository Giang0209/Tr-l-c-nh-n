import * as pushApi from '../api/push.api';

function urlBase64ToUint8Array(base64) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function registerSw() {
  if (!('serviceWorker' in navigator)) return null;
  return navigator.serviceWorker.register('/sw.js');
}

export async function subscribeDevicePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Trình duyệt chưa hỗ trợ thông báo đẩy (hãy thêm vào Màn hình chính trước nếu dùng iPhone)');
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Bạn chưa cho phép thông báo');

  const reg = await navigator.serviceWorker.ready;
  const { publicKey, enabled } = await pushApi.getPublicKey();
  if (!enabled || !publicKey) throw new Error('Server chưa cấu hình khóa thông báo');

  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }
  await pushApi.subscribePush(sub.toJSON());
  return true;
}

export async function syncPushIfGranted() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try {
    await registerSw();
    await subscribeDevicePush();
    return true;
  } catch {
    return false;
  }
}
