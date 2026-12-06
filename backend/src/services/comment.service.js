const AppError = require('../utils/AppError');
const commentRepository = require('../repositories/comment.repository');
const { ROLES } = require('../utils/roles');
const { findViewableTrackOrThrow } = require('./track.service');

const COMMENT_MODERATOR_ROLES = Object.freeze([ROLES.MEDIA, ROLES.ADMIN]);

function toCommentDto(comment) {
  return {
    id: comment.id,
    trackId: comment.trackId,
    content: comment.content,
    timestampSec: comment.timestampSec,
    createdAt: comment.createdAt,
    author: {
      id: comment.user.id,
      displayName: comment.user.displayName,
      avatarUrl: comment.user.avatarUrl,
    },
  };
}

/** FR-N2-05: danh sách bình luận (theo canViewTrack). */
async function listComments({ user, trackId }) {
  await findViewableTrackOrThrow(user, trackId);
  const comments = await commentRepository.findByTrack(trackId);
  return comments.map(toCommentDto);
}

/** FR-N2-05: mốc thời gian phải nằm trong [0, thời lượng bài]. */
async function addComment({ user, trackId, content, timestampSec }) {
  const track = await findViewableTrackOrThrow(user, trackId);
  if (timestampSec < 0 || timestampSec > track.durationSec) {
    throw new AppError(
      'INVALID_TIMESTAMP',
      `Mốc thời gian phải từ 0 đến ${track.durationSec} giây`,
    );
  }
  const comment = await commentRepository.create({
    trackId,
    userId: user.id,
    content,
    timestampSec,
  });
  return toCommentDto(comment);
}

/** FR-N2-05: người viết, media, admin được xóa. */
async function deleteComment({ user, commentId }) {
  const comment = await commentRepository.findById(commentId);
  if (!comment) throw new AppError('NOT_FOUND', 'Không tìm thấy bình luận');
  const canDelete = comment.userId === user.id || COMMENT_MODERATOR_ROLES.includes(user.role);
  if (!canDelete) throw new AppError('FORBIDDEN', 'Bạn không có quyền xóa bình luận này');
  await commentRepository.deleteById(comment);
  return { id: comment.id };
}

module.exports = { listComments, addComment, deleteComment, toCommentDto };
