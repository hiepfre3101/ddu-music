const musicMetadata = require('music-metadata');
const AppError = require('./AppError');

/**
 * Nhận diện định dạng từ NỘI DUNG file (không tin đuôi file hay MIME do client gửi).
 * Trả về 'mp3' | 'm4a' | 'wav' hoặc null nếu không hỗ trợ.
 */
function detectFormat({ container = '', codec = '' } = {}) {
  if (container === 'WAVE') return 'wav';
  if (container === 'MPEG' && codec.includes('Layer 3')) return 'mp3';
  if (/^(M4A|isom|mp4)/i.test(container)) return 'm4a';
  return null;
}

/** Đọc định dạng và thời lượng (giây, làm tròn) của file âm thanh. File lạ → UNSUPPORTED_FORMAT. */
async function probeAudio(buffer) {
  let format;
  try {
    ({ format } = await musicMetadata.parseBuffer(buffer, undefined, { duration: true }));
  } catch {
    throw new AppError('UNSUPPORTED_FORMAT');
  }
  const detected = detectFormat(format);
  if (!detected || !(format.duration > 0)) {
    throw new AppError('UNSUPPORTED_FORMAT');
  }
  return { format: detected, durationSec: Math.max(1, Math.round(format.duration)) };
}

module.exports = { probeAudio, detectFormat };
