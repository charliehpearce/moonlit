import { RotateCcw, RotateCw } from 'lucide-react-native';
import { Circle, colors, Label } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
export default function Skip({ seconds }: { seconds: -15 | 30 }) {
  const { player } = useMoonlit();
  const Icon = seconds < 0 ? RotateCcw : RotateCw;
  return (
    <Circle
      background={colors.clear}
      label={seconds < 0 ? 'Back 15 seconds' : 'Forward 30 seconds'}
      onPress={() => player.seek(player.position + seconds)}
    >
      <Icon color={colors.ink} strokeWidth={1.6} size={30} />
      <Label size={10} face="bold" style={{ position: 'absolute' }}>
        {Math.abs(seconds)}
      </Label>
    </Circle>
  );
}
