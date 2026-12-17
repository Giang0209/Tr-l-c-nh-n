const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requireAuth } = require('../../middleware/auth');
const service = require('./task.service');

router.use(requireAuth);

router.get('/', asyncHandler(async (req, res) => res.json(await service.list(req.userId, req.query))));
router.post('/', asyncHandler(async (req, res) => res.json(await service.create(req.userId, req.body))));
router.put('/:id', asyncHandler(async (req, res) => res.json(await service.update(req.userId, req.params.id, req.body))));
router.delete('/:id', asyncHandler(async (req, res) => {
  await service.remove(req.userId, req.params.id);
  res.json({ ok: true });
}));

module.exports = router;
