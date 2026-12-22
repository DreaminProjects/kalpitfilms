// Professional Kalpit Films email templates (website contact form).
//
// Same design system as the platform emails (kalpitfilms-platform
// apps/api/src/email.ts): table-based HTML, inline CSS only, max-width
// 600, deep-green header with logo, gold rule, cream body, serif
// headings, one clear CTA, professional footer, plain-text part.
// Every user-supplied value is HTML-escaped before it reaches a template.
//
// Vercel: files in /api whose name starts with "_" are helpers, not
// routes, so this module is never exposed as an endpoint.

export const LOGO_URL = 'https://app.kalpitfilms.com/icon-192.png';
export const SITE_URL = 'https://kalpitfilms.com';
export const APP_URL = 'https://app.kalpitfilms.com';
export const CONTACT_EMAIL = 'contact@kalpitfilms.com';

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

const CATEGORY_LABELS = {
  hiring: 'Hiring Kalpit Films',
  collaborating: 'Collaborating on a Kalpit Films project',
  investment: 'Investment / partnership',
  joining: 'Joining the team',
};
export const categoryLabel = (c) =>
  CATEGORY_LABELS[String(c ?? '').trim().toLowerCase()] ||
  String(c ?? '').trim().replace(/[_-]+/g, ' ');

/** Detail rows shown in both emails, only for fields the sender filled. */
export function inquiryRows(d) {
  const rows = [
    ['Name', d.name],
    ['Email', d.email],
    ['Phone / WhatsApp', d.phone],
    ['Inquiry type', d.category ? categoryLabel(d.category) : ''],
    ['Project type', d.projectType],
    ['Timeline', d.timeline],
    ['Budget', d.budget],
  ];
  return rows.filter(([, v]) => String(v ?? '').trim());
}

function detailTable(rows) {
  if (!rows.length) return '';
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%"
      style="margin:18px 0;border:1px solid #e5ddcf;border-radius:14px;background:#faf6ec;">
      ${rows.map(([k, v], i) => `
      <tr>
        <td style="padding:11px 18px;${i ? 'border-top:1px solid #eee4d2;' : ''}
          font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#8a6d2f;
          font-weight:bold;white-space:nowrap;vertical-align:top;">${escapeHtml(k)}</td>
        <td style="padding:11px 18px 11px 6px;${i ? 'border-top:1px solid #eee4d2;' : ''}
          font-size:15px;color:#1e2b23;word-break:break-word;">${escapeHtml(v)}</td>
      </tr>`).join('')}
    </table>`;
}

function messageBox(label, text) {
  if (!String(text ?? '').trim()) return '';
  return `
    <div style="margin:18px 0 0;">
      <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;
        color:#8a6d2f;font-weight:bold;margin-bottom:8px;">${escapeHtml(label)}</div>
      <div style="background:#ffffff;border:1px solid #e5ddcf;border-left:4px solid #c49a3f;
        border-radius:12px;padding:16px 18px;font-size:15px;line-height:1.65;color:#2c3831;
        white-space:pre-wrap;word-break:break-word;">${escapeHtml(text)}</div>
    </div>`;
}

/** Shared shell. `paragraphs` are already-escaped HTML. */
function render({ subject, heading, preheader, paragraphs, rows, boxes, cta, footnote }) {
  const paras = paragraphs.map(p =>
    `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#2c3831;">${p}</p>`).join('');
  const ctaHtml = cta ? `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 6px;">
      <tr><td style="border-radius:12px;background:#c49a3f;">
        <a href="${escapeHtml(cta.url)}" target="_blank"
           style="display:inline-block;padding:14px 30px;font-size:15px;font-weight:bold;
           color:#231a05;text-decoration:none;border-radius:12px;">${escapeHtml(cta.label)}</a>
      </td></tr>
    </table>
    <p style="margin:10px 0 0;font-size:12px;color:#68736c;">Or open this link:
      <a href="${escapeHtml(cta.url)}" style="color:#1d6b4a;">${escapeHtml(cta.url)}</a></p>` : '';
  const footnoteHtml = footnote
    ? `<p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#68736c;">${footnote}</p>` : '';

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f6f2ea;font-family:Inter,Helvetica,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader || heading)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f6f2ea;padding:28px 12px;">
<tr><td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;background:#fffdf8;border:1px solid #e5ddcf;border-radius:20px;overflow:hidden;">
  <tr><td style="background:linear-gradient(135deg,#17402f,#0c241b);padding:26px 34px;">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle;padding-right:14px;">
        <img src="${LOGO_URL}" width="52" height="52" alt="Kalpit Films" style="display:block;border:0;">
      </td>
      <td style="vertical-align:middle;">
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;color:#ffffff;letter-spacing:.3px;">Kalpit Films</div>
        <div style="font-size:11px;letter-spacing:2.6px;text-transform:uppercase;color:#e8cf8f;margin-top:3px;">Production Studio</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="height:4px;background:#c49a3f;font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr><td style="padding:32px 34px 28px;">
    <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.25;color:#123528;font-weight:600;">${escapeHtml(heading)}</h1>
    ${paras}${detailTable(rows || [])}${(boxes || []).join('')}${ctaHtml}${footnoteHtml}
  </td></tr>
  <tr><td style="padding:20px 34px 26px;border-top:1px solid #e5ddcf;background:#faf6ec;">
    <p style="margin:0 0 6px;font-size:13px;color:#2c3831;"><strong>Kalpit Films</strong> · Film, documentary &amp; advertising production house, Nepal</p>
    <p style="margin:0 0 6px;font-size:12px;color:#68736c;">
      <a href="${SITE_URL}" style="color:#1d6b4a;text-decoration:none;">kalpitfilms.com</a> ·
      <a href="${APP_URL}" style="color:#1d6b4a;text-decoration:none;">Production Studio</a> ·
      <a href="mailto:${CONTACT_EMAIL}" style="color:#1d6b4a;text-decoration:none;">${CONTACT_EMAIL}</a>
    </p>
    <p style="margin:0;font-size:12px;line-height:1.6;color:#68736c;">This email was sent from the Kalpit Films website contact form. If you were not expecting it, you can safely ignore it — no action is needed.</p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

  const strip = (s) => String(s).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const textLines = ['KALPIT FILMS — PRODUCTION STUDIO', '', heading, '',
    ...paragraphs.map(strip)];
  if (rows?.length) {
    textLines.push('');
    for (const [k, v] of rows) textLines.push(`${k}: ${v}`);
  }
  if (cta) textLines.push('', `${cta.label}: ${cta.url}`);
  if (footnote) textLines.push('', strip(footnote));
  textLines.push('', '—', `Kalpit Films · ${SITE_URL} · ${CONTACT_EMAIL}`,
    'This email was sent from the Kalpit Films website contact form. If you were not expecting it, you can safely ignore it.');
  return { subject, html, text: textLines.join('\n') };
}

/** 1) Notification to the studio inbox. Reply-To is set by the caller. */
export function inquiryEmail(d, whenNpt) {
  const subject = `New inquiry — ${d.name} · Kalpit Films website`;
  const rows = [...inquiryRows(d), ['Received (NPT)', whenNpt]];
  const rendered = render({
    subject,
    heading: 'New website inquiry',
    preheader: `${d.name} sent an inquiry through kalpitfilms.com`,
    paragraphs: [
      `<strong>${escapeHtml(d.name)}</strong> just sent an inquiry through the
       <a href="${SITE_URL}" style="color:#1d6b4a;">kalpitfilms.com</a> contact form.
       Hit <strong>Reply</strong> and your answer goes straight to
       <strong>${escapeHtml(d.email)}</strong>.`,
    ],
    rows,
    boxes: [messageBox('Project description', d.description),
            messageBox('Message', d.message)],
    footnote: 'An automatic confirmation email has also been sent to the sender.',
  });
  // Plain-text part includes the message bodies too.
  const extra = [];
  if (String(d.description ?? '').trim()) extra.push('', 'Project description:', d.description);
  extra.push('', 'Message:', d.message);
  rendered.text = rendered.text.replace('\n—\n', `${extra.join('\n')}\n\n—\n`);
  return rendered;
}

/** 2) Auto-reply confirmation to the person who submitted the form. */
export function autoReplyEmail(d) {
  const firstName = String(d.name).trim().split(/\s+/)[0] || 'there';
  const subject = 'Thank you for contacting Kalpit Films';
  const rendered = render({
    subject,
    heading: `Thank you, ${firstName}`,
    preheader: 'We have received your inquiry at Kalpit Films',
    paragraphs: [
      'Thank you for reaching out to <strong>Kalpit Films</strong>. Your inquiry has ' +
      'been received by our studio team and we will get back to you soon.',
      'For your records, here is a summary of what you sent us:',
    ],
    rows: inquiryRows(d).filter(([k]) => k !== 'Name' && k !== 'Email'),
    boxes: [messageBox('Your message', d.message)],
    cta: { label: 'Explore our work', url: SITE_URL },
    footnote: `Need to add anything in the meantime? Just reply to this email or write to
      <a href="mailto:${CONTACT_EMAIL}" style="color:#1d6b4a;">${CONTACT_EMAIL}</a>.
      Our production studio platform lives at
      <a href="${APP_URL}" style="color:#1d6b4a;">app.kalpitfilms.com</a>.`,
  });
  rendered.text = rendered.text.replace('\n—\n',
    `\n\nYour message:\n${d.message}\n\n—\n`);
  return rendered;
}
