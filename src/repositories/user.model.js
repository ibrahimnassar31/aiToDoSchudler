import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  email: { type: String, index: true, unique: true, required: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  timezone: { type: String, default: process.env.DEFAULT_TIMEZONE || 'Asia/Hebron' },
  workHours: {
    start: { type: String, default: '09:00' },
    end: { type: String, default: '17:00' },
    days: { type: [Number], default: [1,2,3,4,5] } 
  },
  focusWindows: { type: [String], default: [] },
  energyProfile: { type: String, default: 'normal' },
  tokenVersion: { type: Number, default: 0 },
  settings: { type: Object, default: {} }
}, { timestamps: true });

export default model('User', userSchema);
