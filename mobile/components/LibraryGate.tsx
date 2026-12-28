import { View } from 'react-native';
import { Label, Action } from '@storybook-app/shared-ui';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useLibrary } from '../hooks/useLibrary';
import LibraryProvider from './LibraryProvider';
import LoadingScreen from './LoadingScreen';
export default function LibraryGate({ uid }: { uid: string }) {
  const { result, failed, retry } = useLibrary(uid);
  if (failed)
    return (
      <View style={{ padding: 32, gap: 14 }}>
        <Label size={24} face="title">
          Your library is unavailable
        </Label>
        <Label>
          Check your connection and make sure a library has been published for your account.
        </Label>
        <Action label="Retry" onPress={retry} />
        <Action secondary label="Sign out" onPress={() => signOut(auth)} />
      </View>
    );
  return result ? <LibraryProvider uid={uid} {...result} /> : <LoadingScreen />;
}
