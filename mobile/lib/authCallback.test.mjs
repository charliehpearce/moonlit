import { expect, test } from 'bun:test';
import { redirectSystemPath } from '../app/+native-intent';

test('Firebase callbacks stay out of navigation on warm and cold starts', () => {
  for (const path of [
    'app-1-123-ios-abc://firebaseauth/link?deep_link_id=callback',
    'storybook:///firebaseauth/link?deep_link_id=callback',
    '/firebaseauth/link?deep_link_id=callback',
  ]) {
    expect(redirectSystemPath({ path, initial: false })).toBeNull();
    expect(redirectSystemPath({ path, initial: true })).toBe('/');
  }
});

test('other links still reach Expo Router', () => {
  const path = 'storybook:///story?id=fox';
  expect(redirectSystemPath({ path, initial: false })).toBe(path);
});
