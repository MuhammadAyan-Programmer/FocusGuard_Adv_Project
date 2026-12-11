import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import usageRoutes from './routes/usage.js';
import limitRoutes from './routes/limits.js';
import insightRoutes from './routes/insights.js';
import { errorHandler } from './middleware.js';
import { runNightly } from './ai.js';

const app = express();
app.use(cors());
app.use(express.json());

// Reuse one MongoDB connection (needed for Vercel serverless functions)
let db = null;
app.use(async (req, res, next) => {
  try { db ??= mongoose.connect(process.env.MONGO_URI); await db; next(); }
  catch (e) { db = null; res.status(500).json({ message: 'Database connection failed' }); }
});

// Called automatically by Vercel Cron every night (protected by CRON_SECRET)
app.get('/api/cron/nightly', async (req, res) => {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`)
    return res.status(401).json({ message: 'Unauthorized' });
  res.json({ analysedUsers: await runNightly() });
});

app.use('/api/auth', authRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/limits', limitRoutes);
app.use('/api', insightRoutes);
app.use(errorHandler);
export default app;
