const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requireAuth } = require('../../middleware/auth');
const service = require('./auth.service');

router.post('/register', asyncHandler(async (req, res) => res.json(await service.register(req.body))));
router.post('/login', asyncHandler(async (req, res) => res.json(await service.login(req.body))));
router.get('/me', requireAuth, asyncHandler(async (req, res) => res.json(await service.getProfile(req.userId))));
router.put('/me', requireAuth, asyncHandler(async (req, res) => res.json(await service.updateProfile(req.userId, req.body))));

router.put('/password', requireAuth, asyncHandler(async (req, res) => res.json(await service.changePassword(req.userId, req.body))));

module.exports = router;
