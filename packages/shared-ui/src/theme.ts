import preset from '@storybook-app/tailwind-preset';
export const colors = preset.theme.colors;
export const row = { flexDirection: 'row', alignItems: 'center' } as const;
export const between = { ...row, justifyContent: 'space-between' } as const;
export const center = { alignItems: 'center', justifyContent: 'center' } as const;
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  bold: 'Inter_600SemiBold',
  title: 'Fraunces_600SemiBold',
  book: 'Fraunces_400Regular',
};
