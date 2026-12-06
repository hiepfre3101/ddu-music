const trackService = require('../services/track.service');
const { sendSuccess } = require('../utils/response');

async function uploadTrack(req, res) {
  const track = await trackService.uploadTrack({
    user: req.user,
    file: req.file,
    data: req.validated.body,
  });
  return sendSuccess(res, track, { status: 201 });
}

async function updateTrack(req, res) {
  const track = await trackService.updateTrack({
    user: req.user,
    trackId: req.validated.params.id,
    changes: req.validated.body,
  });
  return sendSuccess(res, track);
}

async function deleteTrack(req, res) {
  const result = await trackService.deleteTrack({
    user: req.user,
    trackId: req.validated.params.id,
  });
  return sendSuccess(res, result);
}

module.exports = { uploadTrack, updateTrack, deleteTrack };
