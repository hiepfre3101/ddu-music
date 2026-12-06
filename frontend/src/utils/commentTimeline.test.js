import { describe, expect, it } from 'vitest';
import {
  canDeleteComment,
  toCommentTimestamp,
  toMarkerPercent,
  validateCommentContent,
} from './commentTimeline';

describe('commentTimeline — dấu mốc bình luận (FR-N2-05)', () => {
  it.each([
    [0, 12, 0],
    [6, 12, 50],
    [12, 12, 100],
    [20, 12, 100],
    [5, 0, 0],
  ])('toMarkerPercent(%s, %s) → %s', (timestamp, duration, expected) => {
    expect(toMarkerPercent(timestamp, duration)).toBe(expected);
  });

  it.each([
    [4.9, 12, 4],
    [-1, 12, 0],
    [12.4, 12, 12],
    [undefined, 12, 0],
  ])('toCommentTimestamp(%s, %s) → %s', (time, duration, expected) => {
    expect(toCommentTimestamp(time, duration)).toBe(expected);
  });

  it('validateCommentContent: rỗng, 500 ký tự, 501 ký tự', () => {
    expect(validateCommentContent('   ')).toMatch(/nhập nội dung/);
    expect(validateCommentContent('a'.repeat(500))).toBe('');
    expect(validateCommentContent('a'.repeat(501))).toMatch(/500/);
  });

  it('canDeleteComment: người viết, media, admin được xóa; người khác và khách thì không', () => {
    const comment = { author: { id: 5 } };

    expect(canDeleteComment({ id: 5, role: 'follower' }, comment)).toBe(true);
    expect(canDeleteComment({ id: 9, role: 'media' }, comment)).toBe(true);
    expect(canDeleteComment({ id: 9, role: 'admin' }, comment)).toBe(true);
    expect(canDeleteComment({ id: 9, role: 'event' }, comment)).toBe(false);
    expect(canDeleteComment({ id: 9, role: 'leader' }, comment)).toBe(false);
    expect(canDeleteComment(null, comment)).toBe(false);
  });
});
