// Contact-form email via Resend (kalpitfilms.com domain is verified).
//
// The API key comes ONLY from the RESEND_API_KEY environment variable
// (Vercel project settings) — never hardcode a fallback key here; a
// committed key must be rotated. Optional env: EMAIL_FROM,
// CONTACT_TO_EMAIL (or legacy CONTACT_TARGET_EMAIL), EMAIL_REPLY_TO.
//
// Every valid submission sends two professional emails (design in
// api/_email-templates.js, matching the platform emails):
//   1. inquiry notification to the studio inbox, Reply-To = sender
//   2. auto-reply confirmation to the sender (best-effort: its failure
//      never fails the submission)
import { inquiryEmail, autoReplyEmail } from './_email-templates.js';

const ALLOWED_ORIGINS = new Set([
  'https://kalpitfilms.com',
  'https://www.kalpitfilms.com',
]);
const PREVIEW_RE = /^https:\/\/kalpitfilms[a-z0-9-]*\.vercel\.app$/;
const LOCAL_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isAllowedOrigin(origin) {
  if (!origin) return true; // same-origin / non-browser
  return ALLOWED_ORIGINS.has(origin) || PREVIEW_RE.test(origin) || LOCAL_RE.test(origin);
}
export { escapeHtml } from './_email-templates.js';

const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const CATEGORIES = new Set(['hiring', 'collaborating', 'investment', 'joining', '']);

export function validateInquiry(body) {
  const name = clean(body?.name, 200);
  const email = clean(body?.email, 300).toLowerCase();
  const message = clean(body?.message, 6000);
  if (!name || name.length > 120) return { error: 'Valid name required (max 120 chars)' };
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: 'Valid email required' };
  if (!message || message.length > 5000) return { error: 'Message required (max 5000 chars)' };

  const phone = clean(body?.phone, 40);
  if (phone && !/^[+()\-.\s\d]{5,40}$/.test(phone)) return { error: 'Valid phone required' };
  const category = clean(body?.category, 30).toLowerCase();
  if (!CATEGORIES.has(category)) return { error: 'Invalid inquiry type' };
  const projectType = clean(body?.projectType, 120);
  const description = clean(body?.description, 3000);
  const timeline = clean(body?.timeline, 120);
  const budget = clean(body?.budget, 120);
  // Honeypot: real visitors never fill the hidden "website" field.
  const honeypot = clean(body?.website, 200);

  return { name, email, message, phone, category, projectType, description, timeline, budget, honeypot };
}

// Best-effort per-IP limit (serverless instances are ephemeral).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now(), windowMs = 15 * 60 * 1000, max = 5;
  const e = hits.get(ip);
  if (!e || e.resetAt <= now) { hits.set(ip, { count: 1, resetAt: now + windowMs }); return false; }
  e.count++;
  return e.count > max;
}
export function _resetRateLimitForTests() { hits.clear(); }

async function sendResend(apiKey, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return response.ok;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  const origin = req.headers?.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Method not allowed' });
  if (origin && !isAllowedOrigin(origin)) return res.status(403).json({ success: false, error: 'Origin not allowed' });

  const ip = String(req.headers?.['x-forwarded-for'] ?? '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ success: false, error: 'Too many messages, try again later' });

  const v = validateInquiry(req.body);
  if (v.error) return res.status(400).json({ success: false, error: v.error });
  // Bot filled the honeypot: pretend success, send nothing.
  if (v.honeypot) return res.status(200).json({ success: true, autoReplySent: false });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not configured');
    return res.status(503).json({ success: false, error: 'Email is not configured' });
  }
  const from = process.env.EMAIL_FROM || 'Kalpit Films <contact@kalpitfilms.com>';
  const target = process.env.CONTACT_TO_EMAIL
    || process.env.CONTACT_TARGET_EMAIL || 'kalpitfilms@gmail.com';
  const whenNpt = new Date().toLocaleString('en-GB', {
    timeZone: 'Asia/Kathmandu', dateStyle: 'medium', timeStyle: 'short',
  }) + ' NPT';

  try {
    const inquiry = inquiryEmail(v, whenNpt);
    const inquiryOk = await sendResend(apiKey, {
      from,
      to: target,
      reply_to: v.email,
      subject: inquiry.subject.replace(/[\r\n]+/g, ' '),
      html: inquiry.html,
      text: inquiry.text,
    });
    if (!inquiryOk) {
      console.error('Resend rejected inquiry email');
      return res.status(502).json({ success: false, error: 'Could not send message, please try again' });
    }

    // Auto-reply is best-effort — the inquiry already reached the studio.
    let autoReplySent = false;
    try {
      const reply = autoReplyEmail(v);
      autoReplySent = await sendResend(apiKey, {
        from,
        to: v.email,
        reply_to: process.env.EMAIL_REPLY_TO || target,
        subject: reply.subject,
        html: reply.html,
        text: reply.text,
      });
    } catch {
      autoReplySent = false;
    }
    if (!autoReplySent) console.error('Resend auto-reply failed (inquiry delivered)');

    return res.status(200).json({ success: true, autoReplySent });
  } catch (error) {
    console.error('Email API failed:', error?.name || 'error');
    return res.status(502).json({ success: false, error: 'Could not send message, please try again' });
  }
}
