import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_SIZE_BYTES,
  canDeleteTrack,
  validateAudioFile,
  validateTrackForm,
} from './trackOptions';

const fileOf = (name, size = 1000) => ({ name, size });

describe('validateAudioFile — kiểm tra ngay ở client (SCR-N2-02)', () => {
  it.each(['bai-hat.mp3', 'BAI-HAT.M4A', 'thu-am.wav'])('%s hợp lệ', (name) => {
    expect(validateAudioFile(fileOf(name))).toBe('');
  });

  it.each(['bai-hat.ogg', 'bai-hat.flac', 'tai-lieu.txt', 'khong-duoi'])(
    '%s → báo định dạng không hỗ trợ',
    (name) => {
      expect(validateAudioFile(fileOf(name))).toBe('Chỉ hỗ trợ file MP3, M4A hoặc WAV');
    },
  );

  it('đúng 15 MB hợp lệ, vượt 1 byte → báo quá dung lượng', () => {
    expect(validateAudioFile(fileOf('a.mp3', MAX_FILE_SIZE_BYTES))).toBe('');
    expect(validateAudioFile(fileOf('a.mp3', MAX_FILE_SIZE_BYTES + 1))).toMatch(/15 MB/);
  });

  it('chưa chọn file → yêu cầu chọn file', () => {
    expect(validateAudioFile(null)).toBe('Vui lòng chọn file âm thanh');
  });
});

describe('validateTrackForm', () => {
  const VALID = {
    title: 'Bài mới',
    description: '',
    genre: 'pop',
    instrumentGroup: 'vocal',
    visibility: 'public',
  };

  it('form hợp lệ → không có lỗi', () => {
    expect(validateTrackForm(VALID)).toEqual({});
  });

  it('thiếu tiêu đề, thể loại, nhóm nhạc cụ → báo từng trường', () => {
    const errors = validateTrackForm({ ...VALID, title: ' ', genre: '', instrumentGroup: '' });

    expect(Object.keys(errors).sort()).toEqual(['genre', 'instrumentGroup', 'title']);
  });

  it('tiêu đề 151 ký tự và mô tả 1001 ký tự → lỗi', () => {
    const errors = validateTrackForm({
      ...VALID,
      title: 'a'.repeat(151),
      description: 'b'.repeat(1001),
    });

    expect(errors.title).toMatch(/150/);
    expect(errors.description).toMatch(/1000/);
  });
});

describe('canDeleteTrack — quyền xóa bản thu (FR-N2-09)', () => {
  const track = { id: 9, owner: { id: 100 } };

  it.each([
    ['khách', null, false],
    ['chủ bài', { id: 100, role: 'member' }, true],
    ['admin', { id: 1, role: 'admin' }, true],
    ['media (không phải chủ bài)', { id: 2, role: 'media' }, false],
    ['member khác', { id: 3, role: 'member' }, false],
  ])('%s → %s', (_label, user, expected) => {
    expect(canDeleteTrack(user, track)).toBe(expected);
  });
});
