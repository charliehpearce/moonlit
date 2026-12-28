import { useEffect } from 'react';
import { Animated, Easing, StyleSheet, useAnimatedValue, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@storybook-app/shared-ui';
import { useMotion } from '../hooks/useMotion';

export default function WelcomeScene({ height, libraryHeader }: { height?: number; libraryHeader?: boolean }) {
  const { reduced } = useMotion();
  const scale = useAnimatedValue(1);
  useEffect(() => {
    if (reduced || height) return;
    const breathe = (toValue: number) =>
      Animated.timing(scale, {
        toValue,
        duration: 14000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
        isInteraction: false,
      });
    const loop = Animated.loop(Animated.sequence([breathe(1.045), breathe(1)]));
    loop.start();
    return () => {
      loop.stop();
      scale.setValue(1);
    };
  }, [height, reduced, scale]);

  return (
    <View
      pointerEvents="none"
      style={height ? { height, overflow: 'hidden' } : StyleSheet.absoluteFill}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]}>
        <Image
          source={require('../assets/mountains.webp')}
          style={[StyleSheet.absoluteFill, libraryHeader && { right: '-15%' }]}
          contentPosition={{ top: libraryHeader ? '15.5%' : height ? '23%' : '50%' }}
        />
      </Animated.View>
      {height && (
        <LinearGradient
          colors={[libraryHeader ? colors.paper : colors.shade, colors.clear, colors.paper]}
          locations={[0, libraryHeader ? 0.53 : 0.65, 1]}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  );
}
