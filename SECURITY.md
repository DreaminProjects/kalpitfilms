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
- Contact API (`api/send-email.js` + `api/_email-templates.js`): CORS
  allowlist (kalpitfilms.com, www, this project's Vercel previews, local
  dev), input validation with length caps on every form field,
  HTML-escaping of all user values in both outgoing emails (studio
  inquiry + sender auto-reply), subject newline stripping, per-IP rate
  limit (5 messages / 15 min), honeypot field, generic error responses
  (provider details are never returned). Setup: `docs/EMAIL-RESEND.md`.
- The local dev mail server (`email-server.js`) reuses the production
  handler directly; it is not deployed.

## Dependency audit
Run `npm audit` regularly and patch promptly.
