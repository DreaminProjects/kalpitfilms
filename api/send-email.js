// Contact-form email via Resend. The API key comes ONLY from the
// RESEND_API_KEY environment variable (Vercel project settings) — never
// hardcode a fallback key here; a committed key must be rotated.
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
export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function validateInquiry(body) {
  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim().toLowerCase();
  const message = String(body?.message ?? '').trim();
  if (!name || name.length > 120) return { error: 'Valid name required (max 120 chars)' };
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: 'Valid email required' };
  if (!message || message.length > 5000) return { error: 'Message required (max 5000 chars)' };
  return { name, email, message };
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

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not configured');
    return res.status(500).json({ success: false, error: 'Email is not configured' });
  }
  const target = process.env.CONTACT_TARGET_EMAIL || 'kalpitfilms@gmail.com';
  const safeName = v.name.replace(/[\r\n]+/g, ' ');
  try {
    const formattedDate = new Date().toLocaleString('en-US', { timeZone: 'Asia/Kathmandu' });
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from: 'Kalpit Films Inquiry <contact@kalpitfilms.com>',
        to: target,
        reply_to: v.email,
        subject: `New Inquiry from ${safeName} (Kalpit Films Website)`,
        html: `<div style="font-family:Helvetica,Arial,sans-serif;color:#1f2937">
          <h2>New Website Inquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(v.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(v.email)}</p>
          <p><strong>Time (NPT):</strong> ${escapeHtml(formattedDate)}</p>
          <p style="white-space:pre-wrap">${escapeHtml(v.message)}</p>
        </div>`,
        text: `Name: ${v.name}\nEmail: ${v.email}\nTime (NPT): ${formattedDate}\n\n${v.message}`,
      }),
    });
    if (!response.ok) {
      console.error('Resend rejected inquiry email, status', response.status);
      return res.status(502).json({ success: false, error: 'Could not send message, please try again' });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Email API failed:', error?.message);
    return res.status(500).json({ success: false, error: 'Could not send message, please try again' });
  }
}
