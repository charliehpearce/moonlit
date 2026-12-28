import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, type LucideIcon } from 'lucide-react-native';
import { Label, center, colors, row } from '@storybook-app/shared-ui';
import { useMoonlit } from '../../hooks/useMoonlit';
import SettingRow from './SettingRow';

type Props<T extends string | number> = {
  icon: LucideIcon;
  label: string;
  value: T;
  options: readonly T[];
  format: (option: T) => string;
  onSelect: (option: T) => void;
};

export default function ChoiceRow<T extends string | number>({
  icon,
  label,
  value,
  options,
  format,
  onSelect,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const { bottom } = useSafeAreaInsets();
  const { reducedMotion } = useMoonlit();
  const close = () => setOpen(false);

  return (
    <>
      <SettingRow icon={icon} label={label} value={format(value)} onPress={() => setOpen(true)} />
      <Modal
        transparent
        visible={open}
        animationType={reducedMotion ? 'none' : 'fade'}
        onRequestClose={close}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: colors.shade }}>
          <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={close} />
          <View
            accessibilityViewIsModal
            onAccessibilityEscape={close}
            style={{
              maxHeight: '90%',
              backgroundColor: colors.paper,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 19,
              paddingBottom: Math.max(bottom, 12),
            }}
          >
            <Label face="title" accessibilityRole="header" size={22} style={{ marginLeft: 4, marginBottom: 14 }}>
              {label}
            </Label>
            <ScrollView
              style={{ borderRadius: 19, backgroundColor: colors.card }}
              contentContainerStyle={{ paddingHorizontal: 13 }}
              bounces={false}
            >
              {options.map((option, index) => {
                const selected = option === value;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => {
                      close();
                      if (!selected) onSelect(option);
                    }}
                  >
                    <View
                      style={[
                        row,
                        {
                          minHeight: 51,
                          gap: 11,
                          borderBottomColor: colors.line,
                          borderBottomWidth: index === options.length - 1 ? 0 : 0.5,
                        },
                      ]}
                    >
                      <Label style={{ flex: 1 }} face={selected ? 'bold' : 'regular'}>
                        {format(option)}
                      </Label>
                      {selected && (
                        <View
                          style={[
                            center,
                            { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.button },
                          ]}
                        >
                          <Check size={15} strokeWidth={2.5} color={colors.night} />
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable accessibilityRole="button" onPress={close} style={{ paddingVertical: 16 }}>
              <Label face="medium" color={colors.muted} style={{ textAlign: 'center' }}>
                Cancel
              </Label>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
