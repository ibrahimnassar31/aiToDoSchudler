import { Schema, model, Types } from 'mongoose';

const slotSchema = new Schema({
  taskId: { type: Types.ObjectId, ref: 'Task' },
  start: Date,
  end: Date,
  confidence: Number,
  reason: String
}, { _id: false });

const planSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', index: true, required: true },
  range: { type: String, enum: ['day','week'], required: true },
  slots: { type: [slotSchema], default: [] },
  generatedBy: { type: String, enum: ['rules','ai'], default: 'rules' }
}, { timestamps: true });


planSchema.index({ userId: 1, createdAt: -1 });

export default model('Plan', planSchema);
