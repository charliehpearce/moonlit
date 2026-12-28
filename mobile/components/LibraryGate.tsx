import Animated, { FadeIn } from 'react-native-reanimated';
import { useMotion } from '../hooks/useMotion';
import { View } from 'react-native';
import { Label, Action } from '@storybook-app/shared-ui';
import { signOut } from '@react-native-firebase/auth';
import { auth } from '../lib/firebase';
import { useLibrary } from '../hooks/useLibrary';
import LibraryProvider from './LibraryProvider';
import LoadingScreen from './LoadingScreen';
const revealLibrary = FadeIn.duration(380);

export default function LibraryGate({ uid }: { uid: string }) {
  const { reduced } = useMotion();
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
  if (!result) return <LoadingScreen />;
  return (
    <Animated.View style={{ flex: 1 }} entering={reduced ? undefined : revealLibrary}>
      <LibraryProvider uid={uid} {...result} />
    </Animated.View>
  );
}
