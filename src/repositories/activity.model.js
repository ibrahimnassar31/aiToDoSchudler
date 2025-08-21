import { Schema, model, Types } from 'mongoose';

const activitySchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', index: true, required: true },
  type: { type: String, required: true },
  meta: { type: Object, default: {} }
}, { timestamps: true });


activitySchema.index({ userId: 1, createdAt: -1 });
activitySchema.index({ userId: 1, type: 1, createdAt: -1 });

export default model('Activity', activitySchema);
