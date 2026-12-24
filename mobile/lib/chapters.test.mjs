import { test, expect } from 'bun:test';
import { chapterStatus } from './chapters';
const story = { chapters: ['one', 'two', 'three'].map((id) => ({ id, durationSec: 100 })) };
const progress = { chapterId: 'two', positionSec: 70, heardChapterIds: ['one', 'two'] };
test('sleep rewind takes precedence over heard history', () => {
  const { next, resume, heard } = chapterStatus(story, progress);
  expect(next.id).toBe('two');
  expect(resume).toBe(true);
  expect(heard.length).toBe(2);
});
test('a completed chapter moves to the first unheard chapter', () => {
  expect(chapterStatus(story, { ...progress, positionSec: 100 }).next.id).toBe('three');
});
test('a new listener starts at chapter one', () => {
  expect(chapterStatus(story).next.id).toBe('one');
});
test('deleted chapters do not count or resume', () => {
  const { next, heard, resume } = chapterStatus(story, {
    ...progress,
    chapterId: 'deleted',
    heardChapterIds: ['deleted'],
  });
  expect(next.id).toBe('one');
  expect(heard).toHaveLength(0);
  expect(resume).toBe(false);
});
