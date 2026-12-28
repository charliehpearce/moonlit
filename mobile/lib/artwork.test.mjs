import { expect, mock, test } from 'bun:test';

const disk = new Map();
const load = mock(async () => ({}));
mock.module('expo-image', () => ({
  Image: { getCachePathAsync: async (key) => disk.get(key), loadAsync: load },
}));
const { ArtworkCache } = await import('./artwork');

test('press and push share a single signed request and decode', async () => {
  const sign = mock(async (key) => 'signed/' + key);
  const cache = new ArtworkCache(sign);
  cache.warm('hero');
  cache.warm('hero');
  const source = await cache.scene('hero');
  expect(source).toEqual({ uri: 'signed/hero', cacheKey: 'hero' });
  expect(cache.peek('hero')).toEqual(source);
  expect(sign).toHaveBeenCalledTimes(1);
  expect(load).toHaveBeenCalledTimes(1);
});

test('a cached illustration is available without a new signature', async () => {
  disk.set('cover', '/tmp/cover.webp');
  const sign = mock();
  const cache = new ArtworkCache(sign);
  expect((await cache.resolve('cover')).uri).toBe('file:///tmp/cover.webp');
  expect(sign).not.toHaveBeenCalled();
});

test('failed prefetch falls back to the regular loader', async () => {
  load.mockRejectedValueOnce(new Error('failed decode'));
  const cache = new ArtworkCache(async (key) => 'signed/' + key);
  cache.warm('player');
  expect((await cache.scene('player')).uri).toBe('signed/player');
});

test('preview sources stay listener scoped and can be renewed', async () => {
  const cache = new ArtworkCache(async (key) => 'new/' + key);
  cache.remember({ uri: 'old', cacheKey: 'scene' });
  expect(new ArtworkCache(mock()).peek('scene')).toBeUndefined();
  expect((await cache.resolve('scene', true)).uri).toBe('new/scene');
  expect(cache.peek('scene')).toBeUndefined();
});
