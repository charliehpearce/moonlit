import { expect, test } from 'bun:test';
import { motionFor } from './motion';

test('Home pushes slide, while switching views of a story dissolves', () => {
  const motion = motionFor(false);
  expect(motion.scene().animation).toBe('slide_from_right');
  expect(motion.scene({ id: 'fox' }).animation).toBe('slide_from_right');
  for (const from of ['story', 'player']) {
    expect(motion.scene({ from }).animation).toBe('fade');
  }
  expect(motion.goodnight.animationDuration).toBeGreaterThan(motion.read.animationDuration);
});

test('Reduce Motion disables stack animation for every route', () => {
  const motion = motionFor(true);
  expect(motion.slide).toBe('none');
  for (const route of [
    motion.scene(),
    motion.scene({ from: 'story' }),
    motion.scene({ from: 'player' }),
    motion.read,
    motion.goodnight,
  ]) {
    expect(route).toEqual({ animation: 'none' });
  }
});
