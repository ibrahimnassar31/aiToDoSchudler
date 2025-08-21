import crypto from 'crypto';
import AiCache from '../repositories/aicache.model.js';

export function cacheKey({ taskId, taskUpdatedAt, options }) {
  const base = JSON.stringify({
    taskId: String(taskId),
    taskUpdatedAt: new Date(taskUpdatedAt).toISOString(),
    granularity: options?.granularity || 'medium',
    language: options?.language || 'ar',
    maxSubtasks: options?.maxSubtasks ?? 7
  });
  return crypto.createHash('sha256').update(base).digest('hex');
}

export async function getAiCache(key) {
  return AiCache.findOne({ key });
}

export async function setAiCache(key, payload) {
  return AiCache.create({ key, ...payload }); 
}

export async function invalidateTaskCache(taskId) {
  try { await AiCache.deleteMany({ taskId }); } catch {}
}
