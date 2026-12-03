jest.mock('../../src/storage/storage');
jest.mock('../../src/repositories/track.repository');
jest.mock('../../src/utils/logger');

const fs = require('node:fs');
const storage = require('../../src/storage/storage');
const trackRepository = require('../../src/repositories/track.repository');
const trackService = require('../../src/services/track.service');
const { fixturePath } = require('../helpers/fixtureFiles');

const MEMBER = { id: 7, role: 'member' };
const FILE = {
  buffer: fs.readFileSync(fixturePath('valid.mp3')),
  size: fs.statSync(fixturePath('valid.mp3')).size,
};
const DATA = {
  title: 'Bài thử',
  description: null,
  genre: 'pop',
  instrumentGroup: 'vocal',
  visibility: 'public',
};

describe('track.service (storage và repository được mock)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    storage.upload.mockResolvedValue({ url: '/uploads/tracks/a.mp3', publicId: 'tracks/a.mp3' });
    storage.remove.mockResolvedValue();
  });

  it('upload: chỉ đi qua interface storage, gửi đúng định dạng đã nhận diện', async () => {
    trackRepository.create.mockImplementation(async (data) => ({ id: 1, ...data }));

    const track = await trackService.uploadTrack({ user: MEMBER, file: FILE, data: DATA });

    expect(storage.upload).toHaveBeenCalledWith(FILE.buffer, { format: 'mp3', userId: 7 });
    expect(trackRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ audioPublicId: 'tracks/a.mp3', status: 'pending', userId: 7 }),
    );
    expect(track.owner).toEqual({ id: 7 });
  });

  it('upload: ghi CSDL lỗi → xóa file vừa tải lên storage rồi ném lỗi', async () => {
    trackRepository.create.mockRejectedValue(new Error('db down'));

    await expect(
      trackService.uploadTrack({ user: MEMBER, file: FILE, data: DATA }),
    ).rejects.toThrow('db down');
    expect(storage.remove).toHaveBeenCalledWith('tracks/a.mp3');
  });

  it('upload: file không hợp lệ → không gọi storage', async () => {
    const fake = { buffer: Buffer.from('khong phai am thanh'), size: 19 };

    await expect(
      trackService.uploadTrack({ user: MEMBER, file: fake, data: DATA }),
    ).rejects.toMatchObject({ code: 'UNSUPPORTED_FORMAT' });
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('delete: xóa file trên storage lỗi → vẫn xóa xong bản thu, chỉ ghi log', async () => {
    trackRepository.findById.mockResolvedValue({ id: 3, userId: 7, audioPublicId: 'tracks/b.mp3' });
    trackRepository.deleteById.mockResolvedValue();
    storage.remove.mockRejectedValue(new Error('cloud timeout'));

    await expect(trackService.deleteTrack({ user: MEMBER, trackId: 3 })).resolves.toEqual({
      id: 3,
    });
    expect(storage.remove).toHaveBeenCalledWith('tracks/b.mp3');
  });
});
