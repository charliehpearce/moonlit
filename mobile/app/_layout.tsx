import '../global.css';
import { useFonts } from 'expo-font';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Fraunces_400Regular } from '@expo-google-fonts/fraunces/400Regular';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@storybook-app/shared-ui';
import { auth } from '../lib/firebase';
import Account from '../components/screens/account';
import LibraryGate from '../components/LibraryGate';
import LoadingScreen from '../components/LoadingScreen';

export default function Layout() {
  const [ready, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Fraunces_400Regular,
    Fraunces_600SemiBold,
  });
  const [uid, set] = useState<string | null>();
  useEffect(() => onAuthStateChanged(auth, (user) => set(user?.uid ?? null)), []);
  if (error) throw error;
  return (
    <View style={{ flex: 1, backgroundColor: colors.paper, justifyContent: 'center' }}>
      {!ready || uid === undefined ? (
        <LoadingScreen />
      ) : uid ? (
        <LibraryGate key={uid} uid={uid} />
      ) : (
        <SafeAreaView style={{ flex: 1 }}>
          <Account />
        </SafeAreaView>
      )}
    </View>
  );
}
