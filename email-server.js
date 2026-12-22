// Local dev mail server (not deployed). Reuses the exact production
// handler from api/send-email.js so local behaviour — validation, CORS
// allowlist, rate limit, professional templates, auto-reply — matches
// Vercel. Set RESEND_API_KEY in a local .env (never commit it).
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import handler from './api/send-email.js';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: [/^https:\/\/(www\.)?kalpitfilms\.com$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/] }));
app.use(express.json({ limit: '64kb' }));

if (!process.env.RESEND_API_KEY) {
  console.warn('WARNING: RESEND_API_KEY is not defined in the environment (check .env file)!');
}

app.post('/api/send-email', (req, res) => handler(req, res));

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Local email server on http://localhost:${PORT}`));
