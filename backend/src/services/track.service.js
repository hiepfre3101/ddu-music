const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const storage = require('../storage/storage');
const likeRepository = require('../repositories/like.repository');
const trackRepository = require('../repositories/track.repository');
const { probeAudio } = require('../utils/audioProbe');
const { ROLES } = require('../utils/roles');
const { buildPaginationMeta, toSkipTake } = require('../utils/pagination');
const { TRACK_SORTS, TRACK_STATUS, VISIBILITY } = require('../utils/trackConstants');
const { buildListedTrackWhere, canViewTrack } = require('./trackAccess.service');
const { toTrackDto } = require('../utils/trackPresenter');

const SORT_ORDERS = Object.freeze({
  [TRACK_SORTS.NEWEST]: [{ createdAt: 'desc' }, { id: 'desc' }],
  [TRACK_SORTS.POPULAR]: [{ playCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
});

/** Xóa file trên storage; lỗi chỉ ghi log để không làm hỏng thao tác chính. */
async function removeFileQuietly(publicId) {
  try {
    await storage.remove(publicId);
  } catch (error) {
    logger.warn('storage remove failed', { publicId, message: error.message });
  }
}

async function findTrackOrThrow(trackId) {
  const track = await trackRepository.findById(trackId);
  if (!track) throw new AppError('NOT_FOUND', 'Không tìm thấy bản thu');
  return track;
}

/**
 * FR-N2-01: tải bản thu lên. Server tự đọc định dạng + thời lượng từ nội dung file.
 * Bài internal được duyệt ngay; bài public chờ duyệt.
 */
async function uploadTrack({ user, file, data }) {
  if (!file) throw new AppError('FILE_REQUIRED');
  const { format, durationSec } = await probeAudio(file.buffer);
  const stored = await storage.upload(file.buffer, { format, userId: user.id });
  const status =
    data.visibility === VISIBILITY.INTERNAL ? TRACK_STATUS.APPROVED : TRACK_STATUS.PENDING;
  try {
    const track = await trackRepository.create({
      ...data,
      userId: user.id,
      status,
      format,
      durationSec,
      sizeBytes: file.size,
      audioUrl: stored.url,
      audioPublicId: stored.publicId,
    });
    return toTrackDto(track);
  } catch (error) {
    // Ghi CSDL lỗi thì dọn file vừa tải lên, tránh file mồ côi
    await removeFileQuietly(stored.publicId);
    throw error;
  }
}

/** FR-N2-09: chủ bài sửa thông tin. Chuyển sang public thì quay về chờ duyệt. */
async function updateTrack({ user, trackId, changes }) {
  const track = await findTrackOrThrow(trackId);
  if (track.userId !== user.id) throw new AppError('FORBIDDEN', 'Chỉ chủ bài được sửa bản thu');
  const data = { ...changes };
  const becomesPublic =
    changes.visibility === VISIBILITY.PUBLIC && track.visibility !== VISIBILITY.PUBLIC;
  if (becomesPublic) data.status = TRACK_STATUS.PENDING;
  return toTrackDto(await trackRepository.updateById(trackId, data));
}

/** FR-N2-09: chủ bài hoặc admin xóa bản thu, xóa luôn file trên storage. */
async function deleteTrack({ user, trackId }) {
  const track = await findTrackOrThrow(trackId);
  const canDelete = track.userId === user.id || user.role === ROLES.ADMIN;
  if (!canDelete) throw new AppError('FORBIDDEN', 'Bạn không có quyền xóa bản thu này');
  await trackRepository.deleteById(trackId);
  await removeFileQuietly(track.audioPublicId);
  return { id: trackId };
}

/**
 * Lấy bản thu người xem có quyền xem. Không có quyền thì báo NOT_FOUND
 * (không để lộ bài nội bộ / chưa duyệt). Dùng chung cho chi tiết, lượt nghe, bình luận.
 */
async function findViewableTrackOrThrow(user, trackId) {
  const track = await trackRepository.findById(trackId);
  if (!track || !canViewTrack(user, track)) {
    throw new AppError('NOT_FOUND', 'Không tìm thấy bản thu');
  }
  return track;
}

/** FR-N2-02: khám phá — lọc thể loại, nhóm nhạc cụ; sắp xếp mới nhất hoặc nhiều lượt nghe. */
async function listTracks({ user, genre, instrumentGroup, sort, page }) {
  const where = buildListedTrackWhere(user);
  if (genre) where.genre = genre;
  if (instrumentGroup) where.instrumentGroup = instrumentGroup;
  const { items, total } = await trackRepository.findPage({
    where,
    orderBy: SORT_ORDERS[sort],
    ...toSkipTake(page),
  });
  return { items: items.map(toTrackDto), meta: buildPaginationMeta({ page, total }) };
}

/** FR-N2-03: chi tiết bản thu theo canViewTrack; kèm likedByMe (FR-N2-04, khách luôn false). */
async function getTrack({ user, trackId }) {
  const track = await findViewableTrackOrThrow(user, trackId);
  const likedByMe = user ? await likeRepository.exists({ userId: user.id, trackId }) : false;
  return { ...toTrackDto(track), likedByMe };
}

module.exports = {
  uploadTrack,
  updateTrack,
  deleteTrack,
  listTracks,
  getTrack,
  findTrackOrThrow,
  findViewableTrackOrThrow,
};
