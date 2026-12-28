import { mock, test, expect, beforeEach, afterEach, setSystemTime } from 'bun:test';

let player, urls, files, session, saved, settings, sleep, stories, stop, lockScreen;
const auth = { app: { options: { projectId: 'test-project' } }, currentUser: { uid: 'unit-test' } };
mock.module('../firebase', () => ({ auth }));
mock.module('../api', () => ({
  mediaUrl: async (key) => {
    urls.push(key);
    return 'https://signed/' + key;
  },
}));
class File {
  constructor(dir, name) {
    this.name = name;
    this.uri = dir.uri + '/' + name;
    this.extension = '.' + name.split('.').pop();
  }
  get size() {
    return files.get(this.uri)?.size ?? 0;
  }
  get exists() {
    return files.has(this.uri);
  }
  static async downloadFileAsync(url, to) {
    files.set(to.uri, { file: to, size: 30 });
  }
  move(file) {
    files.set(file.uri, { file, size: this.size });
    this.delete();
  }
  delete() {
    files.delete(this.uri);
  }
}
class Directory {
  constructor(...parts) {
    this.uri = parts.join('/');
    this.exists = true;
  }
  create() {}
  list() {
    return Array.from(files.values())
      .map((v) => v.file)
      .filter((f) => f.uri.startsWith(this.uri + '/'));
  }
}
mock.module('expo-file-system', () => ({ Directory, File, Paths: { cache: 'file:///tmp' } }));
mock.module('expo-audio', () => ({
  setAudioModeAsync: async () => {},
  createAudioPlayer: (source) =>
    (player = {
      source,
      volume: 1,
      currentStatus: { isLoaded: true, duration: 100, currentTime: 0, playing: false },
      addListener(_, cb) {
        this.status = (status) => cb({ ...this.currentStatus, ...status });
        return { remove() {} };
      },
      setActiveForLockScreen(_, meta) {
        if (!lockScreen) throw new Error('unsupported');
        this.meta = meta;
      },
      clearLockScreenControls() {
        this.meta = null;
      },
      setPlaybackRate(rate) {
        this.rate = rate;
      },
      play() {
        this.currentStatus.playing = true;
      },
      pause() {
        this.currentStatus.playing = false;
      },
      async seekTo(time) {
        this.currentStatus.currentTime = time;
      },
      remove() {},
      release() {
        this.released = true;
      },
    }),
}));
const { Session } = await import('./session');
const { downloadedBytes } = await import('./cache');
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const chapter = (id) => ({
  id,
  title: id,
  durationSec: 100,
  audioUrl: 'media/' + id.repeat(64) + '.mp3',
});
beforeEach(() => {
  lockScreen = true;
  urls = [];
  files = new Map();
  saved = [];
  player = null;
  sleep = 0;
  stories = [
    { id: 'fox', title: 'Fox', chapters: [chapter('a'), chapter('b')] },
    { id: 'owl', chapters: [chapter('c')] },
  ];
  settings = { speed: 1, sleepDefault: 15, fadeOut: true, goodnightNote: true };
  session = new Session({
    library: { narrator: 'Charlie', stories },
    settings,
    progress: { fox: { chapterId: 'a', positionSec: 8, saved: true, updatedAt: '2026-01-01' } },
    save: (p) => saved.push(p),
    onSleep: () => sleep++,
  });
  stop = session.subscribe(() => {});
});
afterEach(() => {
  stop();
  setSystemTime();
});
test('resumes, plays at settings rate, pauses and reuses cache without signing', async () => {
  expect(session.snapshot().position).toBe(8);
  session.play(stories[0]);
  await flush();
  expect(player.source.startsWith('https:')).toBe(true);
  expect(player.currentStatus.currentTime).toBe(8);
  expect(player.meta.artist).toBe('Charlie');
  settings.speed = 1.5;
  session.applySettings();
  expect(player.rate).toBe(1.5);
  player.status({ currentTime: 25 });
  session.toggle();
  expect(saved.at(-1)).toMatchObject({ saved: true, positionSec: 25 });
  expect(session.snapshot().playing).toBe(false);
  session.play(stories[0], stories[0].chapters[0]);
  await flush();
  expect(player.currentStatus.currentTime).toBe(0);
  expect(player.source.startsWith('file:')).toBe(true);
  expect(urls).toHaveLength(1);
  expect(await downloadedBytes()).toBe(30);
});
test('rapid chapter changes discard stale requests and callbacks', async () => {
  session.play(stories[0]);
  session.next();
  await flush();
  const old = player;
  session.play(stories[1]);
  await flush();
  expect(old.released).toBe(true);
  old.status({ didJustFinish: true });
  expect(session.snapshot().chapter.id).toBe('c');
  expect(player.currentStatus.playing).toBe(true);
});
test('seek clamps, previous after 3 seconds restarts, previous earlier changes chapter', async () => {
  session.next();
  await flush();
  session.seek(45);
  await flush();
  expect(session.snapshot().position).toBe(45);
  session.previous();
  await flush();
  expect(session.snapshot().position).toBe(0);
  expect(session.snapshot().chapter.id).toBe('b');
  session.previous();
  await flush();
  expect(session.snapshot().chapter.id).toBe('a');
  session.seek(-9);
  await flush();
  expect(session.snapshot().position).toBe(0);
});
test('95% heard at checkpoint, then carries the mark into the next chapter', async () => {
  session.resume();
  await flush();
  setSystemTime(new Date(Date.now() + 5100));
  player.status({ currentTime: 95 });
  expect(saved.at(-1).heardChapterIds).toEqual(['a']);
  player.status({ didJustFinish: true });
  await flush();
  expect(saved.at(-1)).toMatchObject({ heardChapterIds: ['a'], chapterId: 'b', positionSec: 0 });
  player.status({ didJustFinish: true });
  expect(session.snapshot().playing).toBe(false);
  expect(saved.at(-1).heardChapterIds).toEqual(['a', 'b']);
});
test('wall clock timer fades, stops, rewinds and allows explicit resume', async () => {
  session.resume();
  await flush();
  player.status({ currentTime: 67 });
  const now = Date.now();
  session.cycleSleep();
  setSystemTime(new Date(now + 885000));
  session.applySettings();
  expect(player.volume).toBeCloseTo(0.5, 1);
  setSystemTime(new Date(now + 901000));
  session.applySettings();
  expect(session.snapshot()).toMatchObject({ playing: false, position: 37, sleepLabel: 'Sleep' });
  expect(saved.at(-1).positionSec).toBe(37);
  expect(sleep).toBe(1);
  session.resume();
  await flush();
  expect(player.currentStatus.currentTime).toBe(37);
  expect(player.volume).toBe(1);
});
test('end timer blocks auto-advance, optional note ends without restarting', async () => {
  session.inputs.library.goodnightAudio = chapter('d').audioUrl;
  settings.sleepDefault = 'end';
  session.resume();
  await flush();
  session.cycleSleep();
  player.status({ didJustFinish: true });
  expect(saved.at(-1)).toMatchObject({ positionSec: 70, chapterId: 'a', heardChapterIds: ['a'] });
  await flush();
  expect(player.source).toContain('dddd');
  player.status({ didJustFinish: true });
  expect(player.released).toBe(true);
  expect(session.snapshot().playing).toBe(false);
  expect(sleep).toBe(1);
});
test('missing narration keeps transcript navigable', () => {
  stories[0].chapters[0].audioUrl = null;
  session.play(stories[0]);
  session.seek(5);
  expect(session.snapshot()).toMatchObject({
    playing: false,
    position: 5,
    error: 'Narration isn’t available yet.',
  });
  expect(urls).toHaveLength(0);
});
test('end seek follows chapter progression, and finishes the last chapter', async () => {
  session.resume();
  await flush();
  session.seek(120);
  await flush();
  expect(session.snapshot().chapter.id).toBe('b');
  session.seek(100);
  expect(session.snapshot()).toMatchObject({ playing: false, position: 100 });
  session.toggle();
  await flush();
  expect(session.snapshot()).toMatchObject({ playing: true, position: 0 });
});
test('timer cycles every choice including Off from a custom default', () => {
  settings.sleepDefault = 30;
  for (const label of ['30 min', '45 min', 'End', '15 min', 'Sleep']) {
    session.cycleSleep();
    expect(session.snapshot().sleepLabel).toBe(label);
  }
});
test('end timer accounts for speed, fade disabled restores full volume', async () => {
  settings.sleepDefault = 'end';
  settings.speed = 1.5;
  session.resume();
  await flush();
  session.cycleSleep();
  player.status({ currentTime: 77.5 });
  session.applySettings();
  expect(player.volume).toBe(0.5);
  settings.fadeOut = false;
  session.applySettings();
  expect(player.volume).toBe(1);
});
test('a long pause reloads the on-device file locally', async () => {
  session.resume();
  await flush();
  session.toggle();
  setSystemTime(new Date(Date.now() + 3600001));
  session.toggle();
  await flush();
  expect(player.source.startsWith('file:')).toBe(true);
  expect(urls).toHaveLength(1);
});
test('interrupted downloads stay out of the cache, the next request retries', async () => {
  const download = File.downloadFileAsync;
  try {
    File.downloadFileAsync = async (...args) => {
      await download(...args);
      throw new Error('connection lost');
    };
    session.resume();
    await flush();
    expect(player.currentStatus.playing).toBe(true);
    expect(await downloadedBytes()).toBe(0);
  } finally {
    File.downloadFileAsync = download;
  }
  session.resume();
  await flush();
  expect(urls).toHaveLength(2);
  expect(await downloadedBytes()).toBe(30);
});
test('invalid keys cannot access arbitrary paths or request signatures', async () => {
  stories[0].chapters[0].audioUrl = '../unsafe.mp3';
  session.resume();
  await flush();
  expect(session.snapshot().error).toContain('retry');
  expect(urls).toHaveLength(0);
});
test('cached audio is scoped to the active account', async () => {
  session.resume();
  await flush();
  expect(await downloadedBytes()).toBe(30);
  const first = auth.currentUser;
  try {
    auth.currentUser = { uid: 'someone-else' };
    expect(await downloadedBytes()).toBe(0);
    session.resume();
    await flush();
    expect(urls).toHaveLength(2);
    expect(player.source.startsWith('https:')).toBe(true);
  } finally {
    auth.currentUser = first;
  }
});
test('native pause saves immediately and playback past 95% marks the chapter once', async () => {
  session.play(stories[0]);
  await flush();
  player.status({ currentTime: 30, playing: false });
  expect(session.snapshot().playing).toBe(false);
  expect(saved.at(-1).positionSec).toBe(30);
  player.status({ currentTime: 95, playing: true });
  expect(saved.at(-1).heardChapterIds).toEqual(['a']);
  const count = saved.length;
  player.status({ currentTime: 96, playing: true });
  expect(saved).toHaveLength(count);
});
test('sleep within 30 seconds of chapter start clamps to zero and has no note when disabled', async () => {
  settings.goodnightNote = false;
  session.inputs.library.goodnightAudio = chapter('d').audioUrl;
  session.resume();
  await flush();
  session.cycleSleep();
  setSystemTime(new Date(Date.now() + 901000));
  session.applySettings();
  await flush();
  expect(sleep).toBe(1);
  expect(player.released).toBe(true);
  expect(saved.at(-1).positionSec).toBe(0);
  expect(urls).toHaveLength(1);
});
test('project changes isolate the same UID and object hash', async () => {
  session.resume();
  await flush();
  const project = auth.app.options.projectId;
  try {
    auth.app.options.projectId = 'another-project';
    expect(await downloadedBytes()).toBe(0);
    session.resume();
    await flush();
    expect(urls).toHaveLength(2);
  } finally {
    auth.app.options.projectId = project;
  }
});
test('scoped object paths sign the full key and cache only the content hash', async () => {
  const filename = 'b'.repeat(64) + '.mp3';
  const key = 'media/' + '0'.repeat(64) + '/Fox_Moon-3/' + filename;
  stories[0].chapters[0].audioUrl = key;
  session.resume();
  await flush();
  expect(urls).toEqual([key]);
  expect(await downloadedBytes()).toBe(30);
  stories[0].chapters[0].audioUrl = key.replace('Fox_Moon-3', '_library');
  session.resume();
  await flush();
  expect(urls).toHaveLength(1);
  expect(player.source.endsWith('/' + filename)).toBe(true);
  expect(player.source).not.toContain('Fox_Moon-3');
});
test('scoped keys reject malformed prefixes and unsafe story names', async () => {
  const { audioSource } = await import('./cache');
  const hash = 'a'.repeat(64);
  for (const story of ['..', '%2f', 'a/b', '', 'a?b', 'fox.mp3', ' ']) {
    await expect(
      audioSource('media/' + hash + '/' + story + '/' + hash + '.mp3')
    ).rejects.toThrow();
  }
  await expect(audioSource('media/invalid/fox/' + hash + '.mp3')).rejects.toThrow();
  expect(urls).toHaveLength(0);
});
test('a host without remote controls still plays audio and releases the player', async () => {
  lockScreen = false;
  session.resume();
  await flush();
  expect(player.currentStatus.playing).toBe(true);
  expect(session.snapshot().error).toBeNull();
  stop();
  expect(player.released).toBe(true);
});
test('reconnecting replaces a preview audio key without discarding position', async () => {
  const updated = structuredClone(stories);
  updated[0].chapters[0].audioUrl = 'media/' + 'f'.repeat(64) + '.mp3';
  session.reconcile({ stories: updated });
  session.resume();
  await flush();
  expect(urls).toEqual([updated[0].chapters[0].audioUrl]);
  expect(player.currentStatus.currentTime).toBe(8);
});
test('catalog revalidation leaves an active stream alone', async () => {
  session.resume();
  await flush();
  session.reconcile({ stories: structuredClone(stories) });
  expect(session.snapshot().story).toBe(stories[0]);
  expect(session.snapshot().playing).toBe(true);
});

test('first Play marks a bookmarked story as started even without narration', () => {
  session.inputs.progress.fox.updatedAt = '';
  stories[0].chapters[0].audioUrl = null;
  session.toggle();
  expect(saved.at(-1).updatedAt).toBeTruthy();
  expect(saved.at(-1).saved).toBe(true);
});
