import { useEffect, useState } from 'react';
import { Text, ActivityIndicator } from 'react-native';
import type { User } from 'firebase/auth';
import { Action } from '@storybook-app/shared-ui';
import { syncAccount } from '../lib/account';
export default function AccountStatus({ user }: { user: User }) {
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
  return (
    <Text testID="synced-account" className="text-base text-ink">
      {user.email}
    </Text>
  );
}
