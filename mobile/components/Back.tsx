import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Circle, colors } from '@storybook-app/shared-ui';
export default function Back({ dark = false, glass = false }: { dark?: boolean; glass?: boolean }) {
  return (
    <Circle
      label="Back"
      background={dark ? colors.shade : glass ? colors.glass : colors.chip}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    >
      <ChevronLeft color={dark ? colors.cream : colors.ink} />
    </Circle>
  );
}
