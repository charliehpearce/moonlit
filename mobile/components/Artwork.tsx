import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '@storybook-app/shared-ui';
import { useMoonlit } from '../hooks/useMoonlit';
import type { ArtworkSource } from '../lib/artwork';
type Props = {
  asset: string;
  preview?: string;
  settleOnEntry?: boolean;
  height: number;
  width?: number;
  radius?: number;
  blend?: string;
  fade?: number;
  top?: boolean;
  shadeTitle?: boolean;
};
export default function Artwork({
  asset,
  preview,
  settleOnEntry = false,
  height,
  width,
  radius,
  blend,
  fade = 60,
  top,
  shadeTitle,
}: Props) {
  const { artwork, reducedMotion } = useMoonlit();
  const [loaded, setLoaded] = useState<ArtworkSource>();
  const [retry, setRetry] = useState<string>();
  const [settle] = useState(() => new Animated.Value(0));
  const scene = !!preview;
  const source = loaded?.cacheKey === asset ? loaded : artwork.peek(asset);
  const cover = preview && preview !== asset ? artwork.peek(preview) : undefined;
  useEffect(() => {
    let alive = true;
    const pending =
      retry === asset
        ? artwork.resolve(asset, true)
        : scene
        ? artwork.scene(asset)
        : artwork.resolve(asset);
    pending
      .then((source) => {
        if (alive) setLoaded(source);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [artwork, asset, scene, retry]);
  useEffect(() => {
    if (!settleOnEntry || reducedMotion) {
      settle.setValue(1);
      return;
    }
    const animation = Animated.timing(settle, {
      toValue: 1,
      duration: 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [settleOnEntry, reducedMotion, settle]);
  const glide =
    settleOnEntry && !reducedMotion
      ? {
          transform: [
            { scale: settle.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] }) },
          ],
        }
      : undefined;
  return (
    <View
      pointerEvents="none"
      style={{
        width: width ?? '100%',
        height,
        borderRadius: radius,
        overflow: 'hidden',
        backgroundColor: blend ?? colors.accent,
      }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, glide]}>
        <Image
          key={asset}
          source={source ?? null}
          placeholder={cover}
          placeholderContentFit="cover"
          transition={cover && !reducedMotion ? { duration: 240, timing: 'ease-out' } : 0}
          onLoad={() => {
            if (source) artwork.remember(source);
          }}
          onError={() => setRetry(asset)}
          cachePolicy="memory-disk"
          contentPosition={top ? 'top' : 'center'}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {shadeTitle && (
        <LinearGradient
          colors={[colors.shade, colors.clear]}
          style={{ position: 'absolute', top: 0, width: '100%', height: '32%' }}
        />
      )}
      {blend && (
        <LinearGradient
          colors={shadeTitle ? [blend + '00', blend + 'B8', blend] : [blend + '00', blend]}
          locations={shadeTitle ? [0, 0.4, 1] : undefined}
          style={{ position: 'absolute', bottom: 0, width: '100%', height: fade }}
        />
      )}
    </View>
  );
}
