# Security — Kalpit Films Website

## Reporting
Email contact@kalpitfilms.com with details.

## Secrets
- No secrets in the repo. `.env*` (except `.env.example`), keys and uploads
  are git-ignored. The contact-form email key lives only in the Vercel
  project setting `RESEND_API_KEY` (see `.env.example`).
- If a secret is ever committed, rotate it immediately — deleting the line
  does not remove it from git history.

## Controls in code
- `vercel.json` security headers: Content-Security-Policy (self + Google
  Fonts + Vimeo/YouTube embeds + platform CMS API), X-Frame-Options DENY,
  nosniff, Referrer-Policy, Permissions-Policy, HSTS.
- Contact API (`api/send-email.js`): CORS allowlist (kalpitfilms.com,
  www, this project's Vercel previews, local dev), input validation with
  length caps, HTML-escaping of name/email/message in the outgoing email,
  subject newline stripping, per-IP rate limit (5 messages / 15 min),
  generic error responses (provider details are logged, not returned).
- The local dev mail server (`email-server.js`) uses the same validation
  and a restricted CORS allowlist; it is not deployed.

## Dependency audit
Run `npm audit` regularly and patch promptly.
