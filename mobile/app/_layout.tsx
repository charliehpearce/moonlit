import '../global.css';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Layout() {
  return (
    <SafeAreaView className="flex-1 bg-paper">
      <StatusBar style="dark" />
      <Slot />
    </SafeAreaView>
  );
}
