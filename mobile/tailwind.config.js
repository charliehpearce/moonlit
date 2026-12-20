module.exports = {
  content: ['./{app,components}/**/*.tsx', '../packages/shared-ui/src/**/*.tsx'],
  presets: [require('nativewind/preset'), require('@storybook-app/tailwind-preset')],
};
