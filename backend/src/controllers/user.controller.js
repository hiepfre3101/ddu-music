const userService = require('../services/user.service');
const { sendSuccess } = require('../utils/response');

// FR-N2-07
async function getProfile(req, res) {
  const { profile, tracks, meta } = await userService.getProfile({
    viewer: req.user,
    userId: req.validated.params.id,
    page: req.validated.query.page,
  });
  return sendSuccess(res, { ...profile, tracks }, { meta });
}

async function followUser(req, res) {
  const result = await userService.setFollowing({
    viewer: req.user,
    userId: req.validated.params.id,
    following: true,
  });
  return sendSuccess(res, result);
}

async function unfollowUser(req, res) {
  const result = await userService.setFollowing({
    viewer: req.user,
    userId: req.validated.params.id,
    following: false,
  });
  return sendSuccess(res, result);
}

// FR-N2-08
async function getFeed(req, res) {
  const { items, meta } = await userService.getFeed({
    viewer: req.user,
    page: req.validated.query.page,
  });
  return sendSuccess(res, items, { meta });
}

module.exports = { getProfile, followUser, unfollowUser, getFeed };
