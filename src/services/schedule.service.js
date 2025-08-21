import Task from '../repositories/task.model.js';
import Plan from '../repositories/plan.model.js';
import User from '../repositories/user.model.js';
import { Types } from 'mongoose';
import { dayjs, DEFAULT_TZ } from '../config/time.js';
import { prioritizeForUser } from './priority.service.js';

function buildWorkWindows(user, range, startAt) {
  const tz = user.timezone || DEFAULT_TZ;
  const base = startAt ? dayjs.tz(startAt, tz) : dayjs().tz(tz);

  const windows = [];
  if (range === 'day') {
    const d = base.startOf('day');
    windows.push(windowForDay(user, d));
  } else {
    const weekStart = base.startOf('week'); 
    for (let i = 0; i < 7; i++) {
      const d = weekStart.add(i, 'day');
      windows.push(windowForDay(user, d));
    }
  }
  const workDays = new Set(user.workHours?.days ?? [1,2,3,4,5]);
  return windows
    .filter(w => workDays.has(w.dayNumber)) 
    .map(w => ({ start: w.start.toDate(), end: w.end.toDate() }));
}

function windowForDay(user, dayMoment) {
  const tz = user.timezone || DEFAULT_TZ;
  const [sh, sm] = (user.workHours?.start ?? '09:00').split(':').map(Number);
  const [eh, em] = (user.workHours?.end   ?? '17:00').split(':').map(Number);

  const start = dayMoment.tz(tz).hour(sh).minute(sm).second(0).millisecond(0);
  const end   = dayMoment.tz(tz).hour(eh).minute(em).second(0).millisecond(0);

  const dayNumber = ((dayMoment.day() || 7)); 

  return { start, end, dayNumber };
}

function sliceWindowIntoSlots(winStart, winEnd, sessionMinutes, gapMinutes) {
  const slots = [];
  let cursor = dayjs(winStart);
  while (cursor.add(sessionMinutes, 'minute').isBefore(winEnd) || cursor.add(sessionMinutes, 'minute').isSame(winEnd)) {
    const start = cursor;
    const end = cursor.add(sessionMinutes, 'minute');
    slots.push({ start: start.toDate(), end: end.toDate() });
    cursor = end.add(gapMinutes, 'minute');
  }
  return slots;
}

export async function generateSchedule({ userId, range = 'day', startAt, maxSessionMinutes = 50, gapMinutes = 5, energy }) {
  const user = await User.findById(userId);
  if (!user) { const e = new Error('User not found'); e.status = 404; throw e; }

  const prioritized = await prioritizeForUser(userId, { top: 200, energy });

  const ids = prioritized.map(p => p.taskId);
  const tasksById = new Map(
    (await Task.find({ _id: { $in: ids } })).map(t => [String(t._id), t])
  );
  const scoreById = new Map(prioritized.map(p => [String(p.taskId), p]));

  const windows = buildWorkWindows(user, range, startAt);

  const emptySlots = windows.flatMap(w => sliceWindowIntoSlots(w.start, w.end, maxSessionMinutes, gapMinutes));

  const planSlots = [];
  const remaining = new Map(); 
  for (const id of ids) {
    const t = tasksById.get(String(id));
    if (!t) continue;
    if (t.status === 'done') continue;
    const blocked = (t.dependsOn ?? []).some(dep => {
      const depTask = tasksById.get(String(dep));
      return depTask && depTask.status !== 'done';
    });
    if (blocked) continue;
    remaining.set(String(id), Math.max(15, t.estimateMinutes ?? 30));
  }

  for (const slot of emptySlots) {
    const pick = [...remaining.keys()]
      .sort((a, b) => (scoreById.get(b)?.score ?? 0) - (scoreById.get(a)?.score ?? 0))
      .find(taskId => (remaining.get(taskId) ?? 0) > 0);

    if (!pick) break;

    const need = remaining.get(pick);
    const placeMinutes = Math.min(need, maxSessionMinutes);
    remaining.set(pick, need - placeMinutes);

    const task = tasksById.get(pick);
    const score = scoreById.get(pick)?.score ?? 0;
    const reason = scoreById.get(pick)?.reason || 'ترتيب حسب القواعد';

    planSlots.push({
      taskId: task._id,
      start: slot.start,
      end: dayjs(slot.start).add(placeMinutes, 'minute').toDate(),
      confidence: Math.max(0.5, Math.min(0.99, score)), 
      reason
    });
  }

  const plan = await Plan.create({
    userId: new Types.ObjectId(userId),
    range,
    slots: planSlots,
    generatedBy: 'rules'
  });

  return plan;
}
