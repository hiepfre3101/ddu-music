const { z } = require('zod');
const { MAX_PLAYLIST_NAME_LENGTH, MAX_PLAYLIST_TRACKS } = require('../utils/playlistConstants');

const positiveId = (message) =>
  z.coerce.number({ error: message }).int({ error: message }).positive({ error: message });

const nameField = z
  .string({ error: 'Vui lòng nhập tên playlist' })
  .trim()
  .min(1, { error: 'Vui lòng nhập tên playlist' })
  .max(MAX_PLAYLIST_NAME_LENGTH, {
    error: `Tên playlist không được quá ${MAX_PLAYLIST_NAME_LENGTH} ký tự`,
  });
const isPublicField = z.boolean({ error: 'isPublic phải là true hoặc false' });

// FR-N2-06
const createPlaylistSchema = z.object({
  name: nameField,
  isPublic: isPublicField.default(false),
});

const updatePlaylistSchema = z
  .object({ name: nameField.optional(), isPublic: isPublicField.optional() })
  .refine((data) => data.name !== undefined || data.isPublic !== undefined, {
    error: 'Không có thông tin nào để cập nhật',
  });

const playlistIdParamsSchema = z.object({ id: positiveId('Mã playlist không hợp lệ') });

const playlistTrackParamsSchema = z.object({
  id: positiveId('Mã playlist không hợp lệ'),
  trackId: positiveId('Mã bản thu không hợp lệ'),
});

const addPlaylistTrackSchema = z.object({
  trackId: z
    .number({ error: 'Mã bản thu không hợp lệ' })
    .int({ error: 'Mã bản thu không hợp lệ' })
    .positive({ error: 'Mã bản thu không hợp lệ' }),
});

const reorderPlaylistSchema = z.object({
  trackIds: z
    .array(z.number().int().positive(), { error: 'trackIds phải là mảng mã bản thu' })
    .max(MAX_PLAYLIST_TRACKS, { error: 'Danh sách sắp xếp quá dài' })
    .refine((ids) => new Set(ids).size === ids.length, {
      error: 'Danh sách sắp xếp có mã bản thu bị trùng',
    }),
});

module.exports = {
  createPlaylistSchema,
  updatePlaylistSchema,
  playlistIdParamsSchema,
  playlistTrackParamsSchema,
  addPlaylistTrackSchema,
  reorderPlaylistSchema,
};
