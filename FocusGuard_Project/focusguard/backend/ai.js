// ===== AI AUTOMATION ENGINE =====
import cron from 'node-cron';
import { User, Usage, Limit, Report, Notification } from './models.js';

const CATEGORIES = ['Social Media', 'Gaming', 'Entertainment', 'Communication', 'Study', 'Productivity', 'Other'];
const KNOWN = { instagram: 'Social Media', facebook: 'Social Media', tiktok: 'Social Media', snapchat: 'Social Media',
  twitter: 'Social Media', whatsapp: 'Communication', youtube: 'Entertainment', netflix: 'Entertainment',
  pubg: 'Gaming', 'free fire': 'Gaming', ludo: 'Gaming', classroom: 'Study', chrome: 'Productivity' };

// Sends a prompt to Google Gemini. Returns null if no key / error (then rule-based fallback is used).
export async function askAI(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const d = await r.json();
    return d.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch { return null; }
}
const parseJSON = (t) => { try { return JSON.parse(t.replace(/```json|```/g, '').trim()); } catch { return null; } };
const today = () => new Date().toISOString().slice(0, 10);

// AI #1: Auto categorisation of a new app
export async function categorize(appName) {
  const ai = await askAI(`Classify the mobile app "${appName}" into exactly one of: ${CATEGORIES.join(', ')}. Reply with only the category name.`);
  if (ai && CATEGORIES.includes(ai)) return ai;
  return KNOWN[appName.toLowerCase()] || 'Other';
}

// AI #2: Automatic limit check after every entry (80% warning, 100% alert + AI motivation)
export async function checkLimit(userId, appName, date) {
  const limit = await Limit.findOne({ userId, appName }).collation({ locale: 'en', strength: 2 });
  if (!limit || date !== today()) return null;
  const logs = await Usage.find({ userId, appName, date }).collation({ locale: 'en', strength: 2 });
  const used = logs.reduce((s, l) => s + l.minutes, 0);
  const pct = Math.round((used / limit.dailyLimit) * 100);
  let message = null, type = 'warning';
  if (pct >= 100) {
    type = 'alert';
    const motivation = await askAI(`Write one short, kind motivational sentence for someone who used ${appName} for ${used} minutes today, over their ${limit.dailyLimit} minute limit.`);
    message = `Limit crossed: ${appName} ${used}/${limit.dailyLimit} min. ${motivation || 'Put the phone down and take a short walk.'}`;
  } else if (pct >= 80) message = `Warning: you have used ${pct}% of your ${appName} limit today.`;
  if (message) await Notification.create({ userId, type, message });
  return message;
}

// AI #3: Risk score + report + smart auto-limits for one user (last 7 days)
export async function analyzeUser(userId) {
  const since = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
  const logs = await Usage.find({ userId, date: { $gte: since } });
  if (!logs.length) return null;
  const perApp = {}; let total = 0;
  logs.forEach((l) => { perApp[l.appName] = (perApp[l.appName] || 0) + l.minutes; total += l.minutes; });
  const avg = Math.round(total / 7);

  let data = parseJSON(await askAI(`You are a digital wellbeing expert. A user's phone usage over the last 7 days in minutes per app: ${JSON.stringify(perApp)}. Daily average: ${avg} minutes.
Return ONLY JSON: {"riskScore": number 0-100, "riskLevel": "Low"|"Medium"|"High", "summary": "2 sentences", "tips": ["3 short practical tips"], "suggestedLimits": [{"appName": "exact app name", "dailyLimit": minutes per day, about 10% less than current average}]}`) || '');

  if (!data) { // rule-based fallback
    const score = Math.min(100, Math.round(avg / 6));
    data = { riskScore: score, riskLevel: score >= 66 ? 'High' : score >= 33 ? 'Medium' : 'Low',
      summary: `Your daily screen time average is ${avg} minutes. Your most used app is ${Object.entries(perApp).sort((a, b) => b[1] - a[1])[0][0]}.`,
      tips: ['Turn off non-essential notifications', 'Keep your phone in another room while studying', 'No screens one hour before sleep'],
      suggestedLimits: Object.entries(perApp).map(([appName, m]) => ({ appName, dailyLimit: Math.max(10, Math.round((m / 7) * 0.9)) })) };
  }
  const report = await Report.create({ userId, ...data });
  // Auto-apply limits, but never overwrite a limit the user set manually
  for (const s of data.suggestedLimits || []) {
    const existing = await Limit.findOne({ userId, appName: s.appName });
    if (!existing) await Limit.create({ userId, ...s, setByAI: true });
    else if (existing.setByAI) await existing.updateOne({ dailyLimit: s.dailyLimit });
  }
  await Notification.create({ userId, type: 'report', message: `New AI report: ${data.riskLevel} risk (${data.riskScore}/100)` });
  return report;
}

// AI #4: Nightly job — analyses every user automatically
export async function runNightly() {
  console.log('Running nightly AI analysis...');
  let count = 0;
  for (const u of await User.find()) { if (await analyzeUser(u._id).catch(console.error)) count++; }
  return count;
}
// Local server: node-cron runs it every night at 12:00 AM.
// On Vercel: Vercel Cron calls /api/cron/nightly every night instead (see vercel.json).
export function startAutomation() { cron.schedule('0 0 * * *', runNightly); }
