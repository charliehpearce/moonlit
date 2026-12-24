import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@storybook-app/shared-ui';
import { mediaUrl } from '../lib/api';
type Props = {
  asset: string;
  height: number;
  width?: number;
  radius?: number;
  blend?: string;
  fade?: number;
  top?: boolean;
};
export default function Artwork({ asset, height, width, radius, blend, fade = 60, top }: Props) {
  const [source, set] = useState<{ uri: string; cacheKey: string }>();
  const [retry, setRetry] = useState<string>();
  useEffect(() => {
    let alive = true;
    (retry === asset ? Promise.resolve(null) : Image.getCachePathAsync(asset).catch(() => null))
      .then((local) => (local?.startsWith('/') ? 'file://' + local : local || mediaUrl(asset)))
      .then((uri) => {
        if (alive) set({ uri, cacheKey: asset });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [asset, retry]);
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
      <Image
        source={source?.cacheKey === asset ? source : null}
        onError={() => setRetry(asset)}
        cachePolicy="memory-disk"
        contentPosition={top ? 'top' : 'center'}
        style={StyleSheet.absoluteFill}
      />
      {blend && (
        <LinearGradient
          colors={[blend + '00', blend]}
          style={{ position: 'absolute', bottom: 0, width: '100%', height: fade }}
        />
      )}
    </View>
  );
}
