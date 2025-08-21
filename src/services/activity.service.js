import Activity from '../repositories/activity.model.js';
import { Types } from 'mongoose';

export async function logActivity(userId, type, meta = {}) {
  try {
    await Activity.create({ userId: new Types.ObjectId(userId), type, meta });
  } catch (e) {

  }
}

export async function listActivity(userId, { type, limit = 30, page = 1 }) {
  const filter = { userId: new Types.ObjectId(userId) };
  if (type) filter.type = type;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Activity.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Activity.countDocuments(filter)
  ]);
  return { items, page, limit, total, pages: Math.ceil(total / limit) };
}
