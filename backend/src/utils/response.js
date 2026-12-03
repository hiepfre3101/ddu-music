/**
 * Helper trả response theo định dạng thống nhất (mục 2.4 của báo cáo).
 *   Thành công: { success: true, data, meta? }   (meta chỉ có khi phân trang)
 *   Lỗi:        { success: false, error: { code, message } }
 */
function sendSuccess(res, data, { status = 200, meta } = {}) {
  const body = { success: true, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

function sendError(res, appError) {
  return res.status(appError.status).json({
    success: false,
    error: { code: appError.code, message: appError.message },
  });
}

module.exports = { sendSuccess, sendError };
