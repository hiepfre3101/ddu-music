const { z } = require('zod');
const {
  GENRES,
  INSTRUMENT_GROUPS,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  TRACK_SORTS,
  TRACK_STATUS,
  VISIBILITY,
} = require('../utils/trackConstants');

const titleField = z
  .string({ error: 'Vui lòng nhập tiêu đề' })
  .trim()
  .min(1, { error: 'Vui lòng nhập tiêu đề' })
  .max(MAX_TITLE_LENGTH, { error: `Tiêu đề không được quá ${MAX_TITLE_LENGTH} ký tự` });

// Form multipart gửi mô tả rỗng là "" → lưu null
const descriptionField = z
  .string({ error: 'Mô tả không hợp lệ' })
  .trim()
  .max(MAX_DESCRIPTION_LENGTH, { error: `Mô tả không được quá ${MAX_DESCRIPTION_LENGTH} ký tự` })
  .transform((value) => value || null);

const genreField = z.enum(GENRES, { error: 'Vui lòng chọn thể loại hợp lệ' });
const instrumentGroupField = z.enum(INSTRUMENT_GROUPS, {
  error: 'Vui lòng chọn nhóm nhạc cụ hợp lệ',
});
const visibilityField = z.enum(Object.values(VISIBILITY), {
  error: 'Vui lòng chọn phạm vi: public hoặc internal',
});

// FR-N2-01
const createTrackSchema = z.object({
  title: titleField,
  description: descriptionField.optional().default(''),
  genre: genreField,
  instrumentGroup: instrumentGroupField,
  visibility: visibilityField,
});

// FR-N2-09: sửa tiêu đề, mô tả, thể loại, phạm vi
const updateTrackSchema = z
  .object({
    title: titleField.optional(),
    description: descriptionField.nullable().optional(),
    genre: genreField.optional(),
    visibility: visibilityField.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    error: 'Không có thông tin nào để cập nhật',
  });

const trackIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'Mã bản thu không hợp lệ' })
    .int({ error: 'Mã bản thu không hợp lệ' })
    .positive({ error: 'Mã bản thu không hợp lệ' }),
});

const pageField = z.coerce
  .number({ error: 'Số trang không hợp lệ' })
  .int({ error: 'Số trang không hợp lệ' })
  .min(1, { error: 'Số trang không hợp lệ' })
  .default(1);

// FR-N2-02: tham số rỗng (vd. ?genre=) coi như không lọc
const emptyToUndefined = (value) => (value === '' ? undefined : value);
const listTracksQuerySchema = z.object({
  genre: z.preprocess(emptyToUndefined, genreField.optional()),
  instrumentGroup: z.preprocess(emptyToUndefined, instrumentGroupField.optional()),
  sort: z.preprocess(
    emptyToUndefined,
    z
      .enum(Object.values(TRACK_SORTS), { error: 'Cách sắp xếp phải là newest hoặc popular' })
      .default(TRACK_SORTS.NEWEST),
  ),
  page: pageField,
});

// FR-N2-10
const moderationListQuerySchema = z.object({
  status: z
    .enum(Object.values(TRACK_STATUS), { error: 'Trạng thái lọc không hợp lệ' })
    .default(TRACK_STATUS.PENDING),
  page: pageField,
});

const moderationReviewSchema = z.object({
  status: z.enum([TRACK_STATUS.APPROVED, TRACK_STATUS.REJECTED], {
    error: 'Kết quả duyệt phải là approved hoặc rejected',
  }),
});

module.exports = {
  createTrackSchema,
  updateTrackSchema,
  trackIdParamsSchema,
  listTracksQuerySchema,
  moderationListQuerySchema,
  moderationReviewSchema,
};
