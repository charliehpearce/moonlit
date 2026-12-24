import { Play, Pause } from 'lucide-react-native';
import { Circle, colors } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
export default function PlayToggle({ mini = false }: { mini?: boolean }) {
  const { player } = useMoonlit();
  const Icon = player.playing ? Pause : Play;
  const color = mini ? colors.ink : colors.cream;
  return (
    <Circle
      label={player.playing ? 'Pause' : 'Play'}
      onPress={player.toggle}
      size={mini ? 48 : 76}
      background={mini ? colors.cream : colors.ink}
    >
      <Icon size={mini ? 17 : 23} fill={color} color={color} />
    </Circle>
  );
}
