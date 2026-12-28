import { useEffect, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import type { User } from '@react-native-firebase/auth';
import { Action } from '@storybook-app/shared-ui';
import { syncAccount } from '../lib/account';
export default function AccountStatus({ user, children }: { user: User; children: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let active = true;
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

  return (
    <View testID={status === 'ready' ? 'synced-account' : undefined} style={{ marginTop: 21, gap: 8 }}>
      {status === 'failed' && (
        <>
          <Text className="text-danger">Could not sync your account.</Text>
          <Action
            label="Retry"
            secondary
            onPress={() => {
              setStatus('loading');
              setAttempt(attempt + 1);
            }}
          />
        </>
      )}
      {children}
    </View>
  );
}
