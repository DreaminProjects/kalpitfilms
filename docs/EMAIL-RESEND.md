# Website email via Resend — setup

The kalpitfilms.com contact forms (homepage + About) POST to
`api/send-email.js`, which sends two professional emails through Resend
(design in `api/_email-templates.js`, matching the platform emails):

1. **Inquiry notification** to the studio inbox, with Reply-To set to the
   sender — just hit Reply to answer.
2. **Auto-reply confirmation** to the sender with a summary of their
   inquiry (best-effort; its failure never fails the submission).

The `kalpitfilms.com` domain is **already verified** in Resend, so no DNS
step is needed. What remains is giving the deployments API keys.

## 1. Create new Resend API keys

Resend dashboard → **API Keys → Create API Key** (sending access).
Create **separate keys per service** so one can be revoked without
breaking the other:

- `kalpit-website` → for this repo (Vercel)
- `kalpit-platform` → for app.kalpitfilms.com (Render)

Do **not** reuse any old key that was ever committed to a repo — delete /
rotate it in Resend. Keys go only into Vercel/Render env settings, never
into chat or GitHub.

## 2. Set env vars in Vercel (website project)

Vercel → kalpitfilms website project → Settings → Environment Variables
(Production + Preview):

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | the new `kalpit-website` key |
| `EMAIL_FROM` | `Kalpit Films <contact@kalpitfilms.com>` |
| `CONTACT_TO_EMAIL` | studio inbox for inquiries |
| `EMAIL_REPLY_TO` | optional, defaults to `CONTACT_TO_EMAIL` |

Then **redeploy** (Deployments → ⋯ → Redeploy) so the function picks up
the new env.

## 3. Set env vars in Render (platform API)

Render → platform API service → Environment: `RESEND_API_KEY` (the
`kalpit-platform` key), `EMAIL_FROM=Kalpit Films <studio@kalpitfilms.com>`,
`SUPERADMIN_EMAILS=<superadmin email>`. Save (auto-redeploys), then use
superadmin console → Settings → Email → **Send test email**.

## 4. Test

Submit the contact form on kalpitfilms.com: the studio inbox should get
the inquiry email and the sender address should get the confirmation.
Until `RESEND_API_KEY` is set, the form honestly reports that email is
not configured and points visitors to contact@kalpitfilms.com.

## Security notes

- Env-only key; no hardcoded fallback. Validation with length caps,
  HTML-escaping of every user value, subject newline stripping, CORS
  allowlist, per-IP rate limit (5 / 15 min), honeypot field on both
  forms, generic error responses. See `SECURITY.md`.
