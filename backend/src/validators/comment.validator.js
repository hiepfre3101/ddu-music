const { z } = require('zod');

const MAX_COMMENT_LENGTH = 500;

// FR-N2-05. Mốc âm hoặc vượt thời lượng do service báo INVALID_TIMESTAMP
const createCommentSchema = z.object({
  content: z
    .string({ error: 'Vui lòng nhập nội dung bình luận' })
    .trim()
    .min(1, { error: 'Vui lòng nhập nội dung bình luận' })
    .max(MAX_COMMENT_LENGTH, {
      error: `Bình luận không được quá ${MAX_COMMENT_LENGTH} ký tự`,
    }),
  timestampSec: z
    .number({ error: 'Mốc thời gian phải là số giây' })
    .int({ error: 'Mốc thời gian phải là số giây nguyên' }),
});

const commentIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'Mã bình luận không hợp lệ' })
    .int({ error: 'Mã bình luận không hợp lệ' })
    .positive({ error: 'Mã bình luận không hợp lệ' }),
});

module.exports = { MAX_COMMENT_LENGTH, createCommentSchema, commentIdParamsSchema };
