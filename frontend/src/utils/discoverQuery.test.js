import { describe, expect, it } from 'vitest';
import { readDiscoverQuery, toDiscoverQuery } from './discoverQuery';

describe('discoverQuery — bộ lọc khám phá trên URL (SCR-N2-01)', () => {
  it('URL trống → mặc định: không lọc, mới nhất, trang 1', () => {
    expect(readDiscoverQuery({})).toEqual({
      filters: { genre: '', instrumentGroup: '', sort: 'newest' },
      page: 1,
    });
  });

  it('đọc đúng giá trị hợp lệ', () => {
    expect(
      readDiscoverQuery({ genre: 'rock', instrumentGroup: 'band', sort: 'popular', page: '3' }),
    ).toEqual({ filters: { genre: 'rock', instrumentGroup: 'band', sort: 'popular' }, page: 3 });
  });

  it('giá trị lạ (sửa tay trên URL) bị bỏ qua', () => {
    expect(
      readDiscoverQuery({ genre: 'jazz', instrumentGroup: 'toString', sort: 'x', page: '-2' }),
    ).toEqual({ filters: { genre: '', instrumentGroup: '', sort: 'newest' }, page: 1 });
  });

  it('toDiscoverQuery bỏ giá trị mặc định', () => {
    expect(toDiscoverQuery({ genre: '', instrumentGroup: '', sort: 'newest' }, 1)).toEqual({});
    expect(toDiscoverQuery({ genre: 'pop', instrumentGroup: '', sort: 'popular' }, 2)).toEqual({
      genre: 'pop',
      sort: 'popular',
      page: '2',
    });
  });
});
