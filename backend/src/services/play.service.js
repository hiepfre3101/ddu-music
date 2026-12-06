const playEventRepository = require('../repositories/playEvent.repository');
const { hashIp } = require('../utils/ipHash');
const { PLAY_DEDUPE_MINUTES } = require('../utils/trackConstants');
const { findViewableTrackOrThrow } = require('./track.service');

const DEDUPE_WINDOW_MS = PLAY_DEDUPE_MINUTES * 60 * 1000;

/**
 * FR-N2-03: ghi 1 lượt nghe. Client gọi khi người dùng đã nghe đủ 10 giây.
 * Cùng người dùng (hoặc cùng IP với khách) chỉ được tính 1 lượt / 30 phút cho mỗi bài.
 */
async function recordPlay({ user, trackId, clientIp, now = new Date() }) {
  const track = await findViewableTrackOrThrow(user, trackId);
  const viewer = user
    ? { userId: user.id, ipHash: null }
    : { userId: null, ipHash: hashIp(clientIp) };
  const since = new Date(now.getTime() - DEDUPE_WINDOW_MS);
  const isDuplicate = await playEventRepository.existsSince({ trackId, since, ...viewer });
  if (isDuplicate) return { counted: false, playCount: track.playCount };
  const playCount = await playEventRepository.recordPlay({ trackId, ...viewer });
  return { counted: true, playCount };
}

module.exports = { recordPlay };
