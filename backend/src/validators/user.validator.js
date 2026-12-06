const { z } = require('zod');

const userIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'Mã người dùng không hợp lệ' })
    .int({ error: 'Mã người dùng không hợp lệ' })
    .positive({ error: 'Mã người dùng không hợp lệ' }),
});

// FR-N2-07 (bài trên hồ sơ), FR-N2-08 (bảng tin)
const pageQuerySchema = z.object({
  page: z.coerce
    .number({ error: 'Số trang không hợp lệ' })
    .int({ error: 'Số trang không hợp lệ' })
    .min(1, { error: 'Số trang không hợp lệ' })
    .default(1),
});

module.exports = { userIdParamsSchema, pageQuerySchema };
