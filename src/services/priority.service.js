import Task from '../repositories/task.model.js';
import User from '../repositories/user.model.js';
import { Types } from 'mongoose';
import { dayjs } from '../config/time.js';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const normalize15 = (n) => (n - 1) / 4; 

function fDeadline(dueAt, now) {
  if (!dueAt) return 0.3; 
  const diffH = dayjs(dueAt).diff(now, 'hour'); 
  if (diffH <= 0) return 1;          
  if (diffH <= 24) return 0.9;       
  if (diffH <= 72) return 0.7;       
  if (diffH <= 168) return 0.5;     
  return 0.2;
}

function fDuration(estimateMinutes, energy='normal') {
  const dur = Math.max(1, estimateMinutes || 30);
  if (energy === 'low')   return dur <= 30 ? 1 : dur <= 60 ? 0.6 : 0.25;
  if (energy === 'high')  return dur >= 60 ? 1 : dur >= 30 ? 0.7 : 0.4;
  return dur <= 30 ? 0.9 : dur <= 90 ? 0.7 : 0.4;
}

function fDifficulty(difficulty, energy='normal') {
  const d = difficulty ?? 3;
  if (energy === 'low')  return d <= 2 ? 1 : d === 3 ? 0.6 : 0.3;
  if (energy === 'high') return d >= 4 ? 1 : d === 3 ? 0.7 : 0.5;
  return d === 3 ? 0.7 : d <= 2 ? 0.9 : 0.6;
}

function fUnblocked(dependsOn, doneSet) {
  if (!dependsOn || dependsOn.length === 0) return 1;
  for (const depId of dependsOn) {
    if (!doneSet.has(String(depId))) return 0;
  }
  return 1;
}

function fRecency(lastActivityAt, now) {
  if (!lastActivityAt) return 0.5;
  const diffH = dayjs(now).diff(lastActivityAt, 'hour');
  if (diffH <= 4) return 0.2;
  if (diffH <= 24) return 0.5;
  if (diffH <= 72) return 0.7;
  return 0.85;
}

function weightByEnergy(base, energy) {
  if (energy === 'low')   return { ...base, w_duration: base.w_duration * 1.2, w_difficulty: base.w_difficulty * 0.8 };
  if (energy === 'high')  return { ...base, w_duration: base.w_duration * 0.9, w_difficulty: base.w_difficulty * 1.2 };
  return base;
}

function computeScore(task, ctx) {
  const { now, energy, doneSet, weights } = ctx;
  const w = weightByEnergy(weights, energy);

  const s_deadline   = fDeadline(task.dueAt, now);
  const s_importance = normalize15(task.importance ?? 3);
  const s_duration   = fDuration(task.estimateMinutes ?? 30, energy);
  const s_difficulty = fDifficulty(task.difficulty ?? 3, energy);
  const s_unblocked  = fUnblocked(task.dependsOn, doneSet);
  const s_recency    = fRecency(task.lastActivityAt, now);
  const s_manual     = clamp01(task.manualPriority ?? 0);

  if (s_unblocked === 0) return 0;

  const score =
    w.w_deadline   * s_deadline   +
    w.w_importance * s_importance +
    w.w_duration   * s_duration   +
    w.w_difficulty * s_difficulty +
    w.w_unblocked  * s_unblocked  +
    w.w_recency    * s_recency    +
    w.w_manual     * s_manual;

  return clamp01(score);
}

function buildReason(task, score) {
  const bits = [];
  if (task.dueAt) bits.push('قرب الموعد النهائي');
  if ((task.importance ?? 3) >= 4) bits.push('أهمية عالية');
  if ((task.estimateMinutes ?? 30) <= 30) bits.push('سريعة التنفيذ');
  if ((task.difficulty ?? 3) >= 4) bits.push('تحتاج تركيز عميق');
  if ((task.manualPriority ?? 0) > 0) bits.push('أولوية يدوية');
  return `${score.toFixed(2)}: ${bits.join(' + ') || 'عوامل متعددة'}`;
}

export async function prioritizeForUser(userId, { top = 10, energy, now }) {
  const user = await User.findById(userId);
  if (!user) {
    const e = new Error('User not found'); e.status = 404; throw e;
  }
  const when = now ? dayjs(now) : dayjs();
  const energyEff = energy || user.energyProfile || 'normal';

  const tasks = await Task.find({ userId: new Types.ObjectId(userId), status: { $ne: 'done' } });
  const doneTasks = await Task.find({ userId: userId, status: 'done' }).select('_id');
  const doneSet = new Set(doneTasks.map((t) => String(t._id)));

  const weights = {
    w_deadline: 0.30,
    w_importance: 0.25,
    w_duration: 0.12,
    w_difficulty: 0.10,
    w_unblocked: 0.13,
    w_recency: 0.05,
    w_manual: 0.05
  };

  const ctx = { now: when, energy: energyEff, doneSet, weights };

  const scored = tasks.map((t) => {
    const score = computeScore(t, ctx);
    return {
      taskId: t._id,
      score,
      reason: buildReason(t, score)
    };
  })
  .sort((a, b) => b.score - a.score)
  .slice(0, top);

  return scored;
}
