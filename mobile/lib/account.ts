import { apiUrl } from './apiOrigin';
import type { User } from '@react-native-firebase/auth';

export async function syncAccount(user: User, signal: AbortSignal) {
  const token = await user.getIdToken();
  const response = await fetch(apiUrl('me'), {
    method: 'PUT',
    headers: { Authorization: 'Bearer ' + token },
    signal,
  });
  if (!response.ok) throw new Error('Account sync failed with HTTP ' + response.status);
  const profile = await response.json();
  if (!profile.id || profile.firebaseUid !== user.uid) {
    throw new Error('Unexpected account response');
  }
}
