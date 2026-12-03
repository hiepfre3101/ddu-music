const { PAGE_SIZE } = require('./trackConstants');

function toSkipTake(page, pageSize = PAGE_SIZE) {
  return { skip: (page - 1) * pageSize, take: pageSize };
}

/** meta trả về cùng danh sách phân trang: { page, pageSize, total, totalPages }. */
function buildPaginationMeta({ page, pageSize = PAGE_SIZE, total }) {
  return { page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
}

module.exports = { toSkipTake, buildPaginationMeta };
