import { Schema, model, Types } from 'mongoose';

const taskSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', index: true, required: true },
  title: { type: String, required: true },
  description: String,
  labels: { type: [String], default: [] },
  importance: { type: Number, min: 1, max: 5, default: 3 },
  difficulty: { type: Number, min: 1, max: 5, default: 3 },
  estimateMinutes: { type: Number, default: 30 },
  dueAt: { type: Date },
  dependsOn: { type: [Types.ObjectId], default: [] },
  manualPriority: { type: Number, min: 0, max: 1, default: 0 },
  status: { type: String, enum: ['todo','in_progress','done'], default: 'todo' },
  lastActivityAt: { type: Date }
}, { timestamps: true });

taskSchema.index({ userId: 1, status: 1, dueAt: 1 });

taskSchema.index(
  { title: 'text', description: 'text' },
  { name: 'TaskTextIndex', default_language: 'none' }
);

taskSchema.index({ userId: 1, labels: 1 });

export default model('Task', taskSchema);
