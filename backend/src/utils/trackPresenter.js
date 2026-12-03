/**
 * Chuyển bản ghi track (kèm user) thành dữ liệu trả cho client.
 * Không trả audioPublicId (chỉ dùng nội bộ để xóa file trên storage).
 */
function toTrackDto(track) {
  return {
    id: track.id,
    title: track.title,
    description: track.description,
    genre: track.genre,
    instrumentGroup: track.instrumentGroup,
    visibility: track.visibility,
    status: track.status,
    audioUrl: track.audioUrl,
    format: track.format,
    sizeBytes: track.sizeBytes,
    durationSec: track.durationSec,
    playCount: track.playCount,
    likeCount: track.likeCount,
    commentCount: track.commentCount,
    createdAt: track.createdAt,
    updatedAt: track.updatedAt,
    owner: track.user
      ? { id: track.user.id, displayName: track.user.displayName, avatarUrl: track.user.avatarUrl }
      : { id: track.userId },
  };
}

module.exports = { toTrackDto };
