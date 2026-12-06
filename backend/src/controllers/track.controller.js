const trackService = require('../services/track.service');
const playService = require('../services/play.service');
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

async function listTracks(req, res) {
  const { items, meta } = await trackService.listTracks({ user: req.user, ...req.validated.query });
  return sendSuccess(res, items, { meta });
}

async function getTrack(req, res) {
  const track = await trackService.getTrack({ user: req.user, trackId: req.validated.params.id });
  return sendSuccess(res, track);
}

async function recordPlay(req, res) {
  const result = await playService.recordPlay({
    user: req.user,
    trackId: req.validated.params.id,
    clientIp: req.ip,
  });
  return sendSuccess(res, result);
}

module.exports = { uploadTrack, updateTrack, deleteTrack, listTracks, getTrack, recordPlay };
