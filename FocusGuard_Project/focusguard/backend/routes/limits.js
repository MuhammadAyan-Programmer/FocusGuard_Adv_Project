import { Router } from 'express';
import { Limit } from '../models.js';
import { auth } from '../middleware.js';

const r = Router();
r.use(auth);
const bad = (b) => !b.appName?.trim() || !(b.dailyLimit >= 1);

r.get('/', async (req, res) => res.json(await Limit.find({ userId: req.userId }).sort({ appName: 1 })));
r.post('/', async (req, res) => {
  if (bad(req.body)) return res.status(400).json({ message: 'App name and a limit of at least 1 minute are required' });
  res.status(201).json(await Limit.create({ userId: req.userId, appName: req.body.appName.trim(), dailyLimit: req.body.dailyLimit }));
});
r.put('/:id', async (req, res) => {
  if (bad(req.body)) return res.status(400).json({ message: 'App name and a limit of at least 1 minute are required' });
  const item = await Limit.findOneAndUpdate({ _id: req.params.id, userId: req.userId },
    { appName: req.body.appName, dailyLimit: req.body.dailyLimit, setByAI: false }, { new: true });
  item ? res.json(item) : res.status(404).json({ message: 'Limit not found' });
});
r.delete('/:id', async (req, res) => {
  const item = await Limit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  item ? res.json({ message: 'Limit deleted' }) : res.status(404).json({ message: 'Limit not found' });
});
export default r;
