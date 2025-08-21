import Plan from '../repositories/plan.model.js';
import { Types } from 'mongoose';

export async function listPlans(userId, { range, startAt, endAt, limit = 20, page = 1 }) {
  const filter = { userId: new Types.ObjectId(userId) };
  if (range) filter.range = range;
  if (startAt || endAt) {
    filter.createdAt = {};
    if (startAt) filter.createdAt.$gte = new Date(startAt);
    if (endAt)   filter.createdAt.$lte = new Date(endAt);
  }
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Plan.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Plan.countDocuments(filter)
  ]);

  return { items, page, limit, total, pages: Math.ceil(total / limit) };
}

export async function getPlan(userId, id) {
  return Plan.findOne({ _id: id, userId });
}
