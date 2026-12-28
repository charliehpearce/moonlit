import { allowedUrl, apiUrl } from './apiOrigin';
import { auth } from './firebase';
import type { Listener } from './types';
export async function request<T>(path: string, uid: string, state?: Listener): Promise<T> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid) throw new Error('Account changed');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const token = await user.getIdToken();
    const res = await fetch(apiUrl(path), {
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
  if (!allowedUrl(url)) throw new Error('Insecure media URL');
  return url;
}
