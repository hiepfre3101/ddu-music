import { describe, expect, it } from 'vitest';
import { formatDuration } from './formatTime';

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [9.7, '0:09'],
    [65, '1:05'],
    [600, '10:00'],
    [3725, '1:02:05'],
    [NaN, '0:00'],
    [-3, '0:00'],
    [Infinity, '0:00'],
  ])('%s giây → %s', (input, expected) => {
    expect(formatDuration(input)).toBe(expected);
  });
});
