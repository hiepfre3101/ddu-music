const { Router } = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const trackRoutes = require('./track.routes');
const commentRoutes = require('./comment.routes');
const playlistRoutes = require('./playlist.routes');
const userRoutes = require('./user.routes');
const feedRoutes = require('./feed.routes');
const moderationRoutes = require('./moderation.routes');

const API_PREFIX = '/api/v1';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/tracks', trackRoutes);
apiRouter.use('/comments', commentRoutes);
apiRouter.use('/playlists', playlistRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/feed', feedRoutes);
apiRouter.use('/moderation', moderationRoutes);

module.exports = { apiRouter, API_PREFIX };
