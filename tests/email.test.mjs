import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import handler, { validateInquiry, isAllowedOrigin, _resetRateLimitForTests }
  from '../api/send-email.js';
import { inquiryEmail, autoReplyEmail, escapeHtml } from '../api/_email-templates.js';

const VALID = {
  name: 'Sita Sharma', email: 'sita@example.com', phone: '+977 9812345678',
  category: 'hiring', projectType: 'Documentary', description: 'A short film.',
  timeline: '3 months', budget: '500k NPR', message: 'Namaste, we need a crew.',
};

function mockRes() {
  return {
    headers: {}, statusCode: null, body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    end() { return this; },
  };
}
const mockReq = (body, headers = {}) => ({
  method: 'POST', headers: { origin: 'https://kalpitfilms.com', ...headers }, body,
});

let fetchCalls;
const realFetch = globalThis.fetch;
beforeEach(() => {
  _resetRateLimitForTests();
  fetchCalls = [];
  process.env.RESEND_API_KEY = 'test-key-not-real';
  delete process.env.EMAIL_FROM; delete process.env.CONTACT_TO_EMAIL;
  delete process.env.CONTACT_TARGET_EMAIL; delete process.env.EMAIL_REPLY_TO;
});
afterEach(() => { globalThis.fetch = realFetch; delete process.env.RESEND_API_KEY; });

function stubFetch(results) {
  globalThis.fetch = async (url, opts) => {
    fetchCalls.push({ url, payload: JSON.parse(opts.body), auth: opts.headers.Authorization });
    const ok = results[Math.min(fetchCalls.length - 1, results.length - 1)];
    return { ok, status: ok ? 200 : 422 };
  };
}

test('templates escape user values and match platform design', () => {
  const evil = { ...VALID, name: '<script>alert(1)</script>', message: '<img src=x onerror=alert(1)>' };
  for (const mail of [inquiryEmail(evil, '22 Dec 2026, 22:42 NPT'), autoReplyEmail(evil)]) {
    assert.ok(!mail.html.includes('<script>alert'), 'no raw script');
    assert.ok(!mail.html.includes('<img src=x'), 'no raw img injection');
    assert.ok(mail.html.includes('&lt;script&gt;'), 'escaped');
    assert.ok(mail.html.includes('#123528') || mail.html.includes('#17402f'), 'deep green');
    assert.ok(mail.html.includes('#c49a3f'), 'gold rule');
    assert.ok(mail.html.includes('icon-192.png'), 'logo');
    assert.ok(mail.html.includes('Production Studio'));
    assert.ok(mail.text.includes('KALPIT FILMS'));
  }
  assert.equal(escapeHtml(`a&<>"'`), 'a&amp;&lt;&gt;&quot;&#39;');
  const inquiry = inquiryEmail(VALID, '22 Dec 2026, 22:42 NPT');
  assert.equal(inquiry.subject, 'New inquiry — Sita Sharma · Kalpit Films website');
  for (const s of ['Sita Sharma', 'Documentary', '3 months', '500k NPR', 'Namaste, we need a crew.', 'Hiring Kalpit Films']) {
    assert.ok(inquiry.html.includes(s), `inquiry html has ${s}`);
    assert.ok(inquiry.text.includes(s), `inquiry text has ${s}`);
  }
  const reply = autoReplyEmail(VALID);
  assert.ok(reply.html.includes('Thank you, Sita'));
  assert.ok(reply.html.includes('get back to you soon'));
  assert.ok(reply.html.includes('app.kalpitfilms.com'));
  assert.ok(reply.text.includes('Your message:'));
});

test('validation rejects bad input, accepts full form', () => {
  assert.ok(validateInquiry(VALID).name);
  assert.ok(validateInquiry({ ...VALID, email: 'nope' }).error);
  assert.ok(validateInquiry({ ...VALID, name: '' }).error);
  assert.ok(validateInquiry({ ...VALID, message: 'x'.repeat(5001) }).error);
  assert.ok(validateInquiry({ ...VALID, phone: 'call me!' }).error);
  assert.ok(validateInquiry({ ...VALID, category: 'spam' }).error);
  assert.equal(isAllowedOrigin('https://kalpitfilms.com'), true);
  assert.equal(isAllowedOrigin('https://evil.example'), false);
});

test('missing key -> 503 generic, nothing sent', async () => {
  delete process.env.RESEND_API_KEY;
  stubFetch([true]);
  const res = mockRes();
  await handler(mockReq(VALID), res);
  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { success: false, error: 'Email is not configured' });
  assert.equal(fetchCalls.length, 0);
});

test('valid submission sends inquiry + auto-reply with reply_to', async () => {
  stubFetch([true, true]);
  const res = mockRes();
  await handler(mockReq(VALID), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, autoReplySent: true });
  assert.equal(fetchCalls.length, 2);
  const [inquiry, reply] = fetchCalls;
  assert.equal(inquiry.url, 'https://api.resend.com/emails');
  assert.equal(inquiry.auth, 'Bearer test-key-not-real');
  assert.equal(inquiry.payload.from, 'Kalpit Films <contact@kalpitfilms.com>');
  assert.equal(inquiry.payload.to, 'kalpitfilms@gmail.com');
  assert.equal(inquiry.payload.reply_to, 'sita@example.com');
  assert.ok(inquiry.payload.subject.startsWith('New inquiry — Sita Sharma'));
  assert.ok(inquiry.payload.html.includes('New website inquiry'));
  assert.equal(reply.payload.to, 'sita@example.com');
  assert.equal(reply.payload.reply_to, 'kalpitfilms@gmail.com');
  assert.equal(reply.payload.subject, 'Thank you for contacting Kalpit Films');
});

test('auto-reply failure still succeeds; inquiry failure is 502', async () => {
  stubFetch([true, false]);
  let res = mockRes();
  await handler(mockReq(VALID), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.autoReplySent, false);

  _resetRateLimitForTests();
  stubFetch([false]);
  res = mockRes();
  await handler(mockReq(VALID), res);
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.success, false);
});

test('honeypot, method, origin and header-injection guards', async () => {
  stubFetch([true, true]);
  let res = mockRes();
  await handler(mockReq({ ...VALID, website: 'http://spam.example' }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(fetchCalls.length, 0, 'honeypot sends nothing');

  res = mockRes();
  await handler({ method: 'GET', headers: {}, body: {} }, res);
  assert.equal(res.statusCode, 405);

  res = mockRes();
  await handler(mockReq(VALID, { origin: 'https://evil.example' }), res);
  assert.equal(res.statusCode, 403);

  _resetRateLimitForTests();
  stubFetch([true, true]);
  res = mockRes();
  await handler(mockReq({ ...VALID, name: 'Sita\r\nBcc: victim@example.com' }), res);
  assert.equal(res.statusCode, 200);
  assert.ok(!/[\r\n]/.test(fetchCalls[0].payload.subject), 'subject has no CRLF');
});

test('env overrides: CONTACT_TO_EMAIL + EMAIL_FROM honoured', async () => {
  process.env.CONTACT_TO_EMAIL = 'studio-inbox@example.com';
  process.env.EMAIL_FROM = 'Kalpit Films <hello@kalpitfilms.com>';
  stubFetch([true, true]);
  const res = mockRes();
  await handler(mockReq(VALID), res);
  assert.equal(fetchCalls[0].payload.to, 'studio-inbox@example.com');
  assert.equal(fetchCalls[0].payload.from, 'Kalpit Films <hello@kalpitfilms.com>');
  assert.equal(fetchCalls[1].payload.reply_to, 'studio-inbox@example.com');
});

test('no hardcoded Resend key anywhere in api/ or email-server', () => {
  const files = [...readdirSync(new URL('../api', import.meta.url)).map(f => `../api/${f}`),
    '../email-server.js'];
  for (const f of files) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(!/re_[A-Za-z0-9]{16,}/.test(src), `${f} must not contain a key`);
    assert.ok(!/RESEND_API_KEY\s*\|\|/.test(src), `${f} must not fall back to a literal`);
  }
});
