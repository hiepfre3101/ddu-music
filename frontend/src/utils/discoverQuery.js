import { GENRE_LABELS, INSTRUMENT_GROUP_LABELS, SORT_LABELS } from './trackOptions';

const DEFAULT_SORT = 'newest';

const pick = (value, allowed, fallback = '') => (Object.hasOwn(allowed, value) ? value : fallback);

/** route.query → { filters: { genre, instrumentGroup, sort }, page }. Giá trị lạ bị bỏ qua. */
export function readDiscoverQuery(query) {
  const page = Number.parseInt(query.page, 10);
  return {
    filters: {
      genre: pick(String(query.genre ?? ''), GENRE_LABELS),
      instrumentGroup: pick(String(query.instrumentGroup ?? ''), INSTRUMENT_GROUP_LABELS),
      sort: pick(String(query.sort ?? ''), SORT_LABELS, DEFAULT_SORT),
    },
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** Ngược lại: bỏ giá trị mặc định cho URL gọn. */
export function toDiscoverQuery({ genre, instrumentGroup, sort }, page) {
  const query = {};
  if (genre) query.genre = genre;
  if (instrumentGroup) query.instrumentGroup = instrumentGroup;
  if (sort && sort !== DEFAULT_SORT) query.sort = sort;
  if (page > 1) query.page = String(page);
  return query;
}
