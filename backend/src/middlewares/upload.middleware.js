const multer = require('multer');
const AppError = require('../utils/AppError');
const { MAX_FILE_SIZE_BYTES } = require('../utils/trackConstants');

const AUDIO_FIELD = 'audio';

const audioUploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
}).single(AUDIO_FIELD);

/** Nhận một file ở field "audio" (multipart) vào req.file; quá 15 MB → FILE_TOO_LARGE. */
function uploadAudio(req, res, next) {
  audioUploader(req, res, (error) => {
    if (!error) return next();
    if (error.code === 'LIMIT_FILE_SIZE') return next(new AppError('FILE_TOO_LARGE'));
    if (error instanceof multer.MulterError) {
      return next(
        new AppError('VALIDATION_ERROR', `Chỉ gửi một file âm thanh ở trường "${AUDIO_FIELD}"`),
      );
    }
    return next(error);
  });
}

module.exports = { uploadAudio, AUDIO_FIELD };
