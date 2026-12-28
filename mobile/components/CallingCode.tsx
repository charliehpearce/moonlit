import { useMotion } from '../hooks/useMotion';
import { useState } from 'react';
import { FlatList, Modal, Pressable, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCountries, getCountryCallingCode } from 'libphonenumber-js/min';
import { ChevronDown } from 'lucide-react-native';
import { Label, colors, row, between, fonts } from '@storybook-app/shared-ui';

const names =
  typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : undefined;
const countries = getCountries()
  .map((region) => ({
    region,
    name: names?.of(region) ?? region,
    code: getCountryCallingCode(region),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function CallingCode({
  value,
  onSelect,
  disabled,
}: {
  value: string;
  onSelect: (code: string) => void;
  disabled: boolean;
}) {
  const { reduced } = useMotion();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const close = () => {
    setOpen(false);
    setSearch('');
  };
  const query = search.trim().toLowerCase();
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Country calling code +${value}`}
        testID="calling-code"
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[row, { gap: 7, padding: 14 }]}
      >
        <Label size={18}>+{value || '…'}</Label>
        <ChevronDown size={18} color={colors.cream} />
      </Pressable>
      <Modal
        visible={open}
        onRequestClose={close}
        animationType={reduced ? 'none' : 'slide'}
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper, paddingHorizontal: 22 }}>
          <View style={[between, { marginTop: 12 }]}>
            <Label face="book" size={25}>
              Calling code
            </Label>
            <Pressable accessibilityRole="button" onPress={close} style={{ paddingVertical: 16 }}>
              <Label>Cancel</Label>
            </Pressable>
          </View>
          <TextInput
            accessibilityLabel="Search countries"
            placeholder="Country or calling code"
            placeholderTextColor={colors.muted}
            keyboardAppearance="dark"
            style={{
              fontFamily: fonts.regular,
              color: colors.ink,
              backgroundColor: colors.card,
              padding: 14,
              borderRadius: 12,
              marginVertical: 12,
            }}
            value={search}
            onChangeText={setSearch}
          />
          <FlatList
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            data={countries.filter(
              (c) =>
                c.name.toLowerCase().includes(query) ||
                ('+' + c.code).includes(query) ||
                c.region.toLowerCase() === query,
            )}
            keyExtractor={(c) => c.region}
            ListEmptyComponent={<Label>No matching countries</Label>}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onSelect(item.code);
                  close();
                }}
                style={[
                  between,
                  { paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.line },
                ]}
              >
                <Label size={16} style={{ flex: 1 }}>
                  {item.name}
                </Label>
                <Label color={colors.pale}>+{item.code}</Label>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}
