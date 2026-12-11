// Local development server (on Vercel, api/index.js is used instead)
import app from './app.js';
import { startAutomation } from './ai.js';
startAutomation();
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
