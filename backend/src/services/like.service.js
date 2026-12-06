const AppError = require('../utils/AppError');
const likeRepository = require('../repositories/like.repository');
const { findViewableTrackOrThrow } = require('./track.service');

const PRISMA_UNIQUE_VIOLATION = 'P2002';

/** FR-N2-04: mỗi người thích một bài tối đa 1 lần. */
async function likeTrack({ user, trackId }) {
  await findViewableTrackOrThrow(user, trackId);
  try {
    const likeCount = await likeRepository.create({ userId: user.id, trackId });
    return { liked: true, likeCount };
  } catch (error) {
    if (error.code === PRISMA_UNIQUE_VIOLATION) throw new AppError('ALREADY_LIKED');
    throw error;
  }
}

/** FR-N2-04: bỏ thích; chưa thích thì báo NOT_FOUND. */
async function unlikeTrack({ user, trackId }) {
  await findViewableTrackOrThrow(user, trackId);
  const likeCount = await likeRepository.remove({ userId: user.id, trackId });
  if (likeCount === null) throw new AppError('NOT_FOUND', 'Bạn chưa thích bản thu này');
  return { liked: false, likeCount };
}

module.exports = { likeTrack, unlikeTrack };
