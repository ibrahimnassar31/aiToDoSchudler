import { asyncHandler } from '../utils/asyncHandler.js';
import { listPlans, getPlan } from '../services/plan.service.js';

export const list = asyncHandler(async (req, res) => {
  const q = req.validated?.query || req.query;
  const data = await listPlans(req.user.id, {
    range: q.range,
    startAt: q.startAt,
    endAt: q.endAt,
    limit: q.limit ?? 20,
    page: q.page ?? 1
  });
  res.json(data);
});

export const get = asyncHandler(async (req, res) => {
  const plan = await getPlan(req.user.id, req.params.id);
  if (!plan) return res.status(404).json({ error: 'Not found' });
  res.json(plan);
});
