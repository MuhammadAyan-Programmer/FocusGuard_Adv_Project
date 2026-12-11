import { Router } from 'express';
import { Usage } from '../models.js';
import { auth } from '../middleware.js';
import { categorize, checkLimit } from '../ai.js';

const r = Router();
r.use(auth);
const validate = ({ appName, minutes, date }) =>
  !appName?.trim() ? 'App name is required' : !(minutes >= 1 && minutes <= 1440) ? 'Minutes must be between 1 and 1440'
  : !/^\d{4}-\d{2}-\d{2}$/.test(date || '') ? 'Valid date is required' : null;

// READ all (search + category filter + pagination)
r.get('/', async (req, res) => {
  const { search = '', category, page = 1 } = req.query;
  const filter = { userId: req.userId };
  if (search) filter.appName = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (category) filter.category = category;
  const total = await Usage.countDocuments(filter);
  const items = await Usage.find(filter).sort({ date: -1, createdAt: -1 }).skip((page - 1) * 10).limit(10);
  res.json({ items, total, pages: Math.max(1, Math.ceil(total / 10)) });
});
// READ one
r.get('/:id', async (req, res) => {
  const item = await Usage.findOne({ _id: req.params.id, userId: req.userId });
  item ? res.json(item) : res.status(404).json({ message: 'Entry not found' });
});
// CREATE (AI categorises + limit check runs automatically)
r.post('/', async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const { appName, minutes, date, notes } = req.body;
  const entry = await Usage.create({ userId: req.userId, appName: appName.trim(), minutes, date, notes, category: await categorize(appName.trim()) });
  res.status(201).json({ entry, alert: await checkLimit(req.userId, entry.appName, date) });
});
// UPDATE
r.put('/:id', async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const { appName, minutes, date, notes } = req.body;
  const item = await Usage.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { appName, minutes, date, notes }, { new: true, runValidators: true });
  item ? res.json(item) : res.status(404).json({ message: 'Entry not found' });
});
// DELETE
r.delete('/:id', async (req, res) => {
  const item = await Usage.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  item ? res.json({ message: 'Entry deleted' }) : res.status(404).json({ message: 'Entry not found' });
});
export default r;
