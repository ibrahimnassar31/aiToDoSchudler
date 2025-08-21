import { asyncHandler } from '../utils/asyncHandler.js';
import { prioritizeForUser } from '../services/priority.service.js';
import { generateSchedule } from '../services/schedule.service.js';
import Task from '../repositories/task.model.js';
import { breakdownTask } from '../services/ai.service.js';
import { cacheKey, getAiCache, setAiCache } from '../services/aicache.service.js';


export const prioritize = asyncHandler(async (req, res) => {
  const { top, energy, now } = req.body;
  const data = await prioritizeForUser(req.user.id, { top, energy, now });
  res.json(data);
});

export const scheduleGenerate = asyncHandler(async (req, res) => {
  const { range, startAt, maxSessionMinutes, gapMinutes, energy } = req.body;
  const plan = await generateSchedule({
    userId: req.user.id,
    range,
    startAt,
    maxSessionMinutes,
    gapMinutes,
    energy
  });
  res.status(201).json(plan);
});

export const breakdown = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const key = cacheKey({
    taskId: task._id,
    taskUpdatedAt: task.updatedAt || task.createdAt,
    options: req.body
  });

  const cached = await getAiCache(key);
  if (cached) {
    return res.json({ taskId: task._id, ...cached.data, source: 'cache' });
  }

  const data = await breakdownTask(task, req.body);
  await setAiCache(key, {
    taskId: task._id,
    taskUpdatedAt: task.updatedAt || task.createdAt,
    data
  });

  res.json(data);
});
