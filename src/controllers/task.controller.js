import { asyncHandler } from '../utils/asyncHandler.js';
import { listTasks, getTask, createTask, updateTask, deleteTask } from '../services/task.service.js';

export const list = asyncHandler(async (req, res) => {
  const data = await listTasks(req.user.id, req.query);
  res.json(data);
});

export const get = asyncHandler(async (req, res) => {
  const task = await getTask(req.user.id, req.params.id);
  if (!task) return res.status(404).json({ error: 'Not found' });
  res.json(task);
});

export const create = asyncHandler(async (req, res) => {
  const task = await createTask(req.user.id, req.body);
  res.status(201).json(task);
});

export const update = asyncHandler(async (req, res) => {
  const task = await updateTask(req.user.id, req.params.id, req.body);
  if (!task) return res.status(404).json({ error: 'Not found' });
  res.json(task);
});

export const remove = asyncHandler(async (req, res) => {
  const task = await deleteTask(req.user.id, req.params.id);
  if (!task) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});
