import Task from '../repositories/task.model.js';
import { Types } from 'mongoose';
import { logActivity } from './activity.service.js';
import { invalidateTaskCache } from './aicache.service.js';

export async function listTasks(userId, query) {
  const filter = { userId: new Types.ObjectId(userId) };

  if (query.status) filter.status = query.status;
  if (query.label) filter.labels = query.label;
  if (query.dueBefore || query.dueAfter) {
    filter.dueAt = {};
    if (query.dueBefore) filter.dueAt.$lte = query.dueBefore;
    if (query.dueAfter) filter.dueAt.$gte = query.dueAfter;
  }
  if (query.q) {
    filter.$or = [
      { title: new RegExp(query.q, 'i') },
      { description: new RegExp(query.q, 'i') }
    ];
  }

  const limit = query.limit;
  const skip = (query.page - 1) * limit;

  const [items, total] = await Promise.all([
    Task.find(filter).sort({ dueAt: 1, createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter)
  ]);

  return {
    items,
    page: query.page,
    limit,
    total,
    pages: Math.ceil(total / limit)
  };
}

export async function getTask(userId, id) {
  return Task.findOne({ _id: id, userId });
}

export async function createTask(userId, data) {
  const t = await Task.create({ ...data, userId });
  await logActivity(userId, 'task:create', { taskId: t._id, title: t.title });
  return t;
}

export async function updateTask(userId, id, data) {
  const t = await Task.findOneAndUpdate({ _id: id, userId }, { $set: data }, { new: true });
  if (t) {
    await logActivity(userId, 'task:update', { taskId: t._id, patch: data });
    await invalidateTaskCache(t._id);
  }
  return t;
}

export async function deleteTask(userId, id) {
  const t = await Task.findOneAndDelete({ _id: id, userId });
  if (t) await logActivity(userId, 'task:delete', { taskId: t._id, title: t.title });
  return t;
}
