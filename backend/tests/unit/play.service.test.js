jest.mock('../../src/repositories/track.repository');
jest.mock('../../src/repositories/playEvent.repository');

const trackRepository = require('../../src/repositories/track.repository');
const playEventRepository = require('../../src/repositories/playEvent.repository');
const playService = require('../../src/services/play.service');
const { hashIp } = require('../../src/utils/ipHash');

const NOW = new Date('2026-12-06T10:00:00.000Z');
const TRACK = { id: 3, userId: 50, visibility: 'public', status: 'approved', playCount: 7 };
const FOLLOWER = { id: 8, role: 'follower' };

describe('play.service — đếm lượt nghe (repository được mock)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    trackRepository.findById.mockResolvedValue(TRACK);
    playEventRepository.existsSince.mockResolvedValue(false);
    playEventRepository.recordPlay.mockResolvedValue(8);
  });

  it('người dùng đăng nhập: kiểm tra trùng theo userId trong 30 phút gần nhất', async () => {
    const result = await playService.recordPlay({ user: FOLLOWER, trackId: 3, now: NOW });

    expect(result).toEqual({ counted: true, playCount: 8 });
    expect(playEventRepository.existsSince).toHaveBeenCalledWith({
      trackId: 3,
      userId: 8,
      ipHash: null,
      since: new Date('2026-12-06T09:30:00.000Z'),
    });
    expect(playEventRepository.recordPlay).toHaveBeenCalledWith({
      trackId: 3,
      userId: 8,
      ipHash: null,
    });
  });

  it('khách: dùng IP đã băm, không lưu IP thô', async () => {
    await playService.recordPlay({ user: null, trackId: 3, clientIp: '203.0.113.9', now: NOW });

    const call = playEventRepository.recordPlay.mock.calls[0][0];
    expect(call).toEqual({ trackId: 3, userId: null, ipHash: hashIp('203.0.113.9') });
    expect(call.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(call.ipHash).not.toContain('203.0.113.9');
  });

  it('đã nghe trong 30 phút → không ghi thêm, trả play_count hiện tại', async () => {
    playEventRepository.existsSince.mockResolvedValue(true);

    const result = await playService.recordPlay({ user: FOLLOWER, trackId: 3, now: NOW });

    expect(result).toEqual({ counted: false, playCount: 7 });
    expect(playEventRepository.recordPlay).not.toHaveBeenCalled();
  });

  it('không có quyền xem bài → NOT_FOUND, không ghi lượt nghe', async () => {
    trackRepository.findById.mockResolvedValue({ ...TRACK, visibility: 'internal' });

    await expect(playService.recordPlay({ user: FOLLOWER, trackId: 3 })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(playEventRepository.recordPlay).not.toHaveBeenCalled();
  });

  it('hashIp: cùng IP → cùng mã băm, khác IP → khác', () => {
    expect(hashIp('10.0.0.1')).toBe(hashIp('10.0.0.1'));
    expect(hashIp('10.0.0.1')).not.toBe(hashIp('10.0.0.2'));
    expect(hashIp(undefined)).toMatch(/^[0-9a-f]{64}$/);
  });
});
