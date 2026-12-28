import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@storybook-app/shared-ui';

export default function LoadingScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Image source={require('../assets/splash.png')} style={styles.logo} fadeDuration={0} />
      <ActivityIndicator accessibilityLabel="Loading Moonlit" color={colors.cream} style={styles.progress} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.night,
  },
  // Keep the mark aligned with the native splash in app.json.
  logo: { width: 176, height: 176 },
  progress: { position: 'absolute', top: '50%', marginTop: 106 },
});
