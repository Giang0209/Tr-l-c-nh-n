const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requireAuth } = require('../../middleware/auth');
const service = require('./push.service');

router.get('/public-key', (req, res) => res.json(service.getPublicKey()));
router.post('/subscribe', requireAuth, asyncHandler(async (req, res) => res.json(await service.subscribe(req.userId, req.body))));
router.post('/unsubscribe', requireAuth, asyncHandler(async (req, res) => res.json(await service.unsubscribe(req.userId, req.body?.endpoint))));
router.post('/test', requireAuth, asyncHandler(async (req, res) => res.json(await service.sendTest(req.userId))));

module.exports = router;
