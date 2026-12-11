# FocusGuard – AI-Powered Mobile Addiction Control (MERN)

## Requirements
Node.js 18+ and MongoDB (local MongoDB Community Server or a free MongoDB Atlas cluster).

## Run locally
```
npm install
copy .env.example .env      (Mac/Linux: cp .env.example .env)
npm run dev:api             (terminal 1 - API on port 5000)
npm run dev:web             (terminal 2 - website on http://localhost:5173)
```
Edit `.env`: MONGO_URI, JWT_SECRET, GEMINI_API_KEY (free: https://aistudio.google.com/apikey).

## Deploy on Vercel
Push to GitHub, import the repo in Vercel, add the variables from `.env.example` in
Project Settings > Environment Variables, and deploy. Use MongoDB Atlas and allow
access from anywhere (0.0.0.0/0). The nightly AI job runs through Vercel Cron.

## Where the AI automation is (backend/ai.js)
1. categorize()      – AI sets the app category automatically when an entry is added
2. checkLimit()      – automatic 80% warning / 100% alert with AI motivational message
3. analyzeUser()     – AI risk score (0-100), summary, tips, and auto-applied smart limits
4. runNightly()      – runs every night at 12:00 AM (node-cron locally, Vercel Cron when deployed)
5. /api/ai/coach     – AI coach chatbot using the user's own data (routes/insights.js)

## API
POST /api/auth/signup, POST /api/auth/login, GET /api/auth/me
GET/POST /api/usage, GET/PUT/DELETE /api/usage/:id
GET/POST /api/limits, PUT/DELETE /api/limits/:id
GET /api/dashboard, GET /api/ai/reports, POST /api/ai/analyze, POST /api/ai/coach
GET /api/notifications, PATCH /api/notifications/read
