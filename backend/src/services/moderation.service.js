const AppError = require('../utils/AppError');
const trackRepository = require('../repositories/track.repository');
const { findTrackOrThrow } = require('./track.service');
const { buildPaginationMeta, toSkipTake } = require('../utils/pagination');
const { TRACK_STATUS } = require('../utils/trackConstants');
const { toTrackDto } = require('../utils/trackPresenter');

/** FR-N2-10: danh sách bài theo trạng thái (mặc định pending), bài gửi trước xếp trước. */
async function listTracks({ status, page }) {
  const { items, total } = await trackRepository.findPage({
    where: { status },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    ...toSkipTake(page),
  });
  return { items: items.map(toTrackDto), meta: buildPaginationMeta({ page, total }) };
}

/** FR-N2-10: chuyển bài đang chờ duyệt sang approved hoặc rejected. */
async function reviewTrack({ trackId, status }) {
  const track = await findTrackOrThrow(trackId);
  if (track.status !== TRACK_STATUS.PENDING) throw new AppError('TRACK_NOT_PENDING');
  return toTrackDto(await trackRepository.updateById(trackId, { status }));
}

module.exports = { listTracks, reviewTrack };
