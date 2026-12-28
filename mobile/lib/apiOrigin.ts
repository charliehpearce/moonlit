const loopback = 'http://127.0.0.1:8000';

export function allowedUrl(url: string) {
  return url.startsWith('https://') || (__DEV__ && url.startsWith(loopback + '/'));
}

export function apiUrl(path: string) {
  const origin = process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? loopback : '');
  const url = origin + '/api/' + path;
  if (!allowedUrl(url)) throw new Error('Configure EXPO_PUBLIC_API_URL with an HTTPS API endpoint');
  return url;
}
