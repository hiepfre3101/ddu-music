const { Router } = require('express');
const healthRoutes = require('./health.routes');

const API_PREFIX = '/api/v1';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);

module.exports = { apiRouter, API_PREFIX };
