const commentService = require('../services/comment.service');
const likeService = require('../services/like.service');
const { sendSuccess } = require('../utils/response');

// FR-N2-04
async function likeTrack(req, res) {
  const result = await likeService.likeTrack({ user: req.user, trackId: req.validated.params.id });
  return sendSuccess(res, result, { status: 201 });
}

async function unlikeTrack(req, res) {
  const result = await likeService.unlikeTrack({
    user: req.user,
    trackId: req.validated.params.id,
  });
  return sendSuccess(res, result);
}

// FR-N2-05
async function listComments(req, res) {
  const comments = await commentService.listComments({
    user: req.user,
    trackId: req.validated.params.id,
  });
  return sendSuccess(res, comments);
}

async function addComment(req, res) {
  const comment = await commentService.addComment({
    user: req.user,
    trackId: req.validated.params.id,
    ...req.validated.body,
  });
  return sendSuccess(res, comment, { status: 201 });
}

async function deleteComment(req, res) {
  const result = await commentService.deleteComment({
    user: req.user,
    commentId: req.validated.params.id,
  });
  return sendSuccess(res, result);
}

module.exports = { likeTrack, unlikeTrack, listComments, addComment, deleteComment };
