import { Schema, model, Types } from 'mongoose';

const aiCacheSchema = new Schema({
  key:        { type: String, unique: true, index: true }, 
  taskId:     { type: Types.ObjectId, ref: 'Task', index: true, required: true },
  taskUpdatedAt: { type: Date, required: true },
  data:       { type: Object, required: true } 
}, { timestamps: true });

aiCacheSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

export default model('AiCache', aiCacheSchema);
