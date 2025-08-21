import { asyncHandler } from '../utils/asyncHandler.js';
import { listActivity } from '../services/activity.service.js';

export const list = asyncHandler(async (req, res) => {
  const q = req.validated?.query || req.query;
  const data = await listActivity(req.user.id, {
    type: q.type,
    limit: q.limit ?? 30,
    page: q.page ?? 1
  });
  res.json(data);
});
