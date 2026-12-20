import type { User } from 'firebase/auth';
import { local } from './firebase';

export async function syncAccount(user: User, signal: AbortSignal) {
  const base = process.env.EXPO_PUBLIC_API_URL || (local ? 'http://127.0.0.1:8000' : '');
  if (!base || (!local && !base.startsWith('https://'))) {
    throw new Error('Configure EXPO_PUBLIC_API_URL with an HTTPS API endpoint');
  }
  const token = await user.getIdToken();
  const response = await fetch(base + '/api/me', {
    method: 'PUT',
    headers: { Authorization: 'Bearer ' + token },
    signal,
  });
  if (!response.ok) throw new Error('Account sync failed with HTTP ' + response.status);
  const profile = await response.json();
  if (!profile.id || profile.firebase_uid !== user.uid) {
    throw new Error('Unexpected account response');
  }
}
