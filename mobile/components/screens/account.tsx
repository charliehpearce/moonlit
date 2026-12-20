import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { Action, Field } from '@storybook-app/shared-ui';
import { syncAccount } from '../../lib/account';
import { auth, local } from '../../lib/firebase';

const messages: Record<string, string> = {
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/email-already-in-use': 'This email is already registered.',
  'auth/weak-password': 'Use at least six characters.',
  'auth/network-request-failed': 'Cannot connect. Check your connection and the auth server.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
};

function AccountStatus({ user }: { user: User }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let active = true;
    setStatus('loading');
    syncAccount(user, controller.signal)
      .then(() => {
        if (active) setStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        console.warn('Account sync failed', error);
        setStatus('failed');
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [user, attempt]);

  if (status === 'loading') return <ActivityIndicator />;
  if (status === 'failed') {
    return (
      <>
        <Text className="text-danger">Could not sync your account.</Text>
        <Action label="Retry" secondary onPress={() => setAttempt(attempt + 1)} />
      </>
    );
  }
  return <Text testID="synced-account" className="text-base text-ink">{user.email}</Text>;
}

export default function Account() {
  const [user, setUser] = useState<User | null>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function submit(reset = false) {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (user) {
        await signOut(auth);
        setEmail('');
      } else if (!email.trim()) {
        setError('Enter your email address.');
      } else if (reset) {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice('If the account exists, a reset link is on its way.');
      } else if (!password) {
        setError('Enter your password.');
      } else {
        const authenticate = register ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
        await authenticate(auth, email.trim(), password);
        setPassword('');
        setRegister(false);
      }
    } catch (cause) {
      const code = cause instanceof FirebaseError ? cause.code : 'unknown';
      console.warn('Authentication failed', code);
      setError(messages[code] ?? 'Unable to continue. Check your email and password.');
    } finally {
      setBusy(false);
    }
  }

  if (user === undefined) return <ActivityIndicator />;

  return (
    <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
      contentContainerClassName="grow justify-center px-7 py-10">
      <View className="w-full max-w-md self-center gap-4">
        <Text className="text-sm font-bold uppercase tracking-widest text-accent">Storybook</Text>
        <Text className="mb-3 text-4xl font-bold text-ink">
          {user ? 'Your account' : register ? 'Create an account' : 'Welcome back'}
        </Text>
        {user ? (
          <AccountStatus key={user.uid} user={user} />
        ) : (
          <>
            <Field testID="email" label="Email" keyboardType="email-address" autoComplete={local ? "off" : "email"}
              value={email} onChangeText={setEmail} editable={!busy} />
            <Field testID="password" label="Password" secureTextEntry autoComplete={local ? "off" : register ? 'new-password' : 'current-password'}
              value={password} onChangeText={setPassword} editable={!busy} />
          </>
        )}
        {!!error && <Text accessibilityRole="alert" className="text-danger">{error}</Text>}
        {!!notice && <Text className="text-ink">{notice}</Text>}
        <Action label={busy ? 'Please wait…' : user ? 'Sign out' : register ? 'Create account' : 'Sign in'}
          onPress={() => submit()} disabled={busy} />
        {!user && (
          <View>
            <Action secondary disabled={busy} label={register ? 'Back to sign in' : 'Register'}
              onPress={() => {
                setRegister(!register);
                setPassword('');
                setError('');
                setNotice('');
              }} />
            {!register && <Action secondary label="Forgot password?" disabled={busy} onPress={() => submit(true)} />}
          </View>
        )}
        {local && <Text className="text-center text-xs text-muted">Local test accounts only</Text>}
      </View>
    </ScrollView>
  );
}
