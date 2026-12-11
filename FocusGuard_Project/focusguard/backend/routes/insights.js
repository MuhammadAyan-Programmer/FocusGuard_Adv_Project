import { Router } from 'express';
import { Usage, Report, Notification } from '../models.js';
import { auth } from '../middleware.js';
import { analyzeUser, askAI } from '../ai.js';

const r = Router();
r.use(auth);
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

r.get('/dashboard', async (req, res) => {
  const logs = await Usage.find({ userId: req.userId, date: { $gte: day(6) } });
  const week = [...Array(7)].map((_, i) => { const d = day(6 - i); return { date: d, minutes: logs.filter((l) => l.date === d).reduce((s, l) => s + l.minutes, 0) }; });
  const apps = {};
  logs.forEach((l) => (apps[l.appName] = (apps[l.appName] || 0) + l.minutes));
  res.json({
    todayMinutes: week[6].minutes, week,
    topApps: Object.entries(apps).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, minutes]) => ({ name, minutes })),
    report: await Report.findOne({ userId: req.userId }).sort({ createdAt: -1 }),
    notifications: await Notification.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(6),
  });
});

r.get('/ai/reports', async (req, res) => res.json(await Report.find({ userId: req.userId }).sort({ createdAt: -1 })));
// Run AI analysis now (same job the nightly scheduler runs) — useful for demo
r.post('/ai/analyze', async (req, res) => {
  const report = await analyzeUser(req.userId);
  report ? res.json(report) : res.status(400).json({ message: 'Add some usage entries first' });
});
// AI Coach chatbot — answers using the user's own data
r.post('/ai/coach', async (req, res) => {
  const q = req.body.question?.trim();
  if (!q) return res.status(400).json({ message: 'Type a question' });
  const logs = await Usage.find({ userId: req.userId, date: { $gte: day(6) } });
  const summary = logs.map((l) => `${l.date}: ${l.appName} ${l.minutes}min`).join('; ') || 'no data yet';
  const answer = await askAI(`You are FocusGuard, a friendly digital wellbeing coach. The user's last 7 days of phone usage: ${summary}. Answer their question in under 120 words with practical advice. Question: ${q}`);
  res.json({ answer: answer || 'AI coach needs a GEMINI_API_KEY in the backend .env file. Meanwhile: set a daily limit for your most used app and keep your phone away during study time.' });
});

r.get('/notifications', async (req, res) => res.json(await Notification.find({ userId: req.userId }).sort({ createdAt: -1 })));
r.patch('/notifications/read', async (req, res) => {
  await Notification.updateMany({ userId: req.userId, isRead: false }, { isRead: true });
  res.json({ message: 'All marked as read' });
});
export default r;
