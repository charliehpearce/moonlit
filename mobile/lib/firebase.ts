import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getReactNativePersistence,
  initializeAuth,
  getAuth,
} from 'firebase/auth';

const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
const appId = process.env.EXPO_PUBLIC_FIREBASE_APP_ID;
export const local = __DEV__ && !projectId && !apiKey && !appId;

if (!local && !(projectId && apiKey && appId)) {
  throw new Error('Set all three Firebase values in mobile/.env');
}

const app = initializeApp(
  local
    ? { apiKey: 'demo-key', projectId: 'demo-storybook', appId: 'demo-storybook' }
    : { apiKey, projectId, appId }
);

function createAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'auth/already-initialized')
      return getAuth(app);
    throw error;
  }
}
export const auth = createAuth();
if (local && !auth.emulatorConfig) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099');
}
