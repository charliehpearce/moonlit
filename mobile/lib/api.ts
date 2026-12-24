import { auth, local } from './firebase';
import type { Listener } from './types';
const base = process.env.EXPO_PUBLIC_API_URL || (local ? 'http://127.0.0.1:8000' : '');
export async function request<T>(path: string, uid: string, state?: Listener): Promise<T> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid || !base || (!local && !base.startsWith('https://')))
    throw new Error('Account or API not configured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const token = await user.getIdToken();
    const res = await fetch(base + '/api/' + path, {
      signal: controller.signal,
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      method: state ? 'PUT' : 'GET',
      body: state ? JSON.stringify(state) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
export async function mediaUrl(key: string) {
  const { url } = await request<{ url: string }>(
    'media?key=' + encodeURIComponent(key),
    auth.currentUser?.uid ?? ''
  );
  if (!local && !url.startsWith('https://')) throw new Error('Insecure media URL');
  return url;
}
