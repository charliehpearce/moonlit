import type { Story } from './types';
export const duration = (story: Story) => story.chapters.reduce((sum, c) => sum + c.durationSec, 0);
export function minutes(sec: number) {
  const min = Math.round(sec / 60);
  return min < 60
    ? min + ' min'
    : Math.floor(min / 60) + ' hr' + (min % 60 ? ' ' + (min % 60) + ' min' : '');
}
export const time = (sec: number) =>
  Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
export function cycle<T>(values: readonly T[], value: T): T {
  return values[(values.indexOf(value) + 1) % values.length];
}
export const speeds = [0.8, 1, 1.2, 1.5];
export const sizes = ['small', 'medium', 'large'] as const;
export const timers = [0, 15, 30, 45, 'end'] as const;
