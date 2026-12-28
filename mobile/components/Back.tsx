import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Circle, colors } from '@storybook-app/shared-ui';
export default function Back({ plain = false, glass = false }: { plain?: boolean; glass?: boolean }) {
  return (
    <Circle
      label="Back"
      background={plain ? colors.clear : glass ? colors.glass : colors.chip}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    >
      <ChevronLeft color={plain ? colors.cream : colors.ink} />
    </Circle>
  );
}
