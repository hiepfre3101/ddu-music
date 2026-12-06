const moderationService = require('../services/moderation.service');
const { sendSuccess } = require('../utils/response');

async function listTracks(req, res) {
  const { items, meta } = await moderationService.listTracks(req.validated.query);
  return sendSuccess(res, items, { meta });
}

async function reviewTrack(req, res) {
  const track = await moderationService.reviewTrack({
    trackId: req.validated.params.id,
    status: req.validated.body.status,
  });
  return sendSuccess(res, track);
}

module.exports = { listTracks, reviewTrack };
