const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const MAX_TITLE_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 1000;
const PAGE_SIZE = 20;
const PLAY_DEDUPE_MINUTES = 30;

const AUDIO_FORMATS = Object.freeze(['mp3', 'm4a', 'wav']);
const GENRES = Object.freeze(['pop', 'ballad', 'rock', 'indie', 'acoustic', 'rap', 'edm', 'other']);
const INSTRUMENT_GROUPS = Object.freeze(['vocal', 'guitar', 'piano', 'band', 'other']);

const VISIBILITY = Object.freeze({ PUBLIC: 'public', INTERNAL: 'internal' });
const TRACK_SORTS = Object.freeze({ NEWEST: 'newest', POPULAR: 'popular' });
const TRACK_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  HIDDEN: 'hidden',
});

module.exports = {
  MAX_FILE_SIZE_MB,
  MAX_FILE_SIZE_BYTES,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  PAGE_SIZE,
  PLAY_DEDUPE_MINUTES,
  AUDIO_FORMATS,
  GENRES,
  INSTRUMENT_GROUPS,
  VISIBILITY,
  TRACK_STATUS,
  TRACK_SORTS,
};
