import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const owner = { type: Schema.Types.ObjectId, ref: 'User', required: true };
const opts = { timestamps: true };

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
}, opts));

// Main CRUD entity
export const Usage = model('Usage', new Schema({
  userId: owner,
  date: { type: String, required: true },            // YYYY-MM-DD
  appName: { type: String, required: true, trim: true },
  category: { type: String, default: 'Other' },      // set automatically by AI
  minutes: { type: Number, required: true, min: 1, max: 1440 },
  notes: String,
}, opts));

export const Limit = model('Limit', new Schema({
  userId: owner,
  appName: { type: String, required: true, trim: true },
  dailyLimit: { type: Number, required: true, min: 1 },
  setByAI: { type: Boolean, default: false },
}, opts));

export const Report = model('Report', new Schema({
  userId: owner, riskScore: Number, riskLevel: String, summary: String,
  tips: [String], suggestedLimits: [{ appName: String, dailyLimit: Number }],
}, opts));

export const Notification = model('Notification', new Schema({
  userId: owner, type: String, message: String, isRead: { type: Boolean, default: false },
}, opts));
