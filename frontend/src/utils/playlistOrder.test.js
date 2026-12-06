import { describe, expect, it } from 'vitest';
import { moveItem, validatePlaylistName } from './playlistOrder';

describe('moveItem — sắp xếp bài trong playlist (FR-N2-06)', () => {
  const items = ['a', 'b', 'c', 'd'];

  it.each([
    [0, 2, ['b', 'c', 'a', 'd']],
    [3, 0, ['d', 'a', 'b', 'c']],
    [1, 2, ['a', 'c', 'b', 'd']],
    [2, 2, ['a', 'b', 'c', 'd']],
    [-1, 2, ['a', 'b', 'c', 'd']],
    [0, 4, ['a', 'b', 'c', 'd']],
  ])('chuyển %s → %s', (from, to, expected) => {
    expect(moveItem(items, from, to)).toEqual(expected);
  });

  it('không sửa mảng gốc', () => {
    moveItem(items, 0, 3);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('validatePlaylistName', () => {
  it('rỗng → lỗi; 100 ký tự → hợp lệ; 101 ký tự → lỗi', () => {
    expect(validatePlaylistName('  ')).toMatch(/nhập tên/);
    expect(validatePlaylistName('a'.repeat(100))).toBe('');
    expect(validatePlaylistName('a'.repeat(101))).toMatch(/100/);
  });
});
