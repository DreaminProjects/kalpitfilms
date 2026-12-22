import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { isAllowedOrigin, escapeHtml, validateInquiry } from '../api/send-email.js';

test('contact API CORS allowlist', () => {
  assert.equal(isAllowedOrigin('https://kalpitfilms.com'), true);
  assert.equal(isAllowedOrigin('https://www.kalpitfilms.com'), true);
  assert.equal(isAllowedOrigin('https://evil.com'), false);
  assert.equal(isAllowedOrigin('https://kalpitfilms.com.evil.com'), false);
  assert.equal(isAllowedOrigin(undefined), true);
});

test('inquiry validation + HTML escaping', () => {
  assert.ok(validateInquiry({ name: 'A', email: 'a@b.co', message: 'hi' }).name);
  assert.ok(validateInquiry({ name: '', email: 'a@b.co', message: 'hi' }).error);
  assert.ok(validateInquiry({ name: 'A', email: 'nope', message: 'hi' }).error);
  assert.ok(validateInquiry({ name: 'A', email: 'a@b.co', message: 'x'.repeat(5001) }).error);
  assert.equal(escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
});

test('no hardcoded API-key fallback; vercel.json has security headers', () => {
  const src = readFileSync(new URL('../api/send-email.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /process\.env\.[A-Z_]+\s*(\|\||\?\?)\s*["'][A-Za-z0-9_-]{16,}["']/);
  const v = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const keys = v.headers[0].headers.map(h => h.key);
  for (const k of ['Content-Security-Policy', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security']) {
    assert.ok(keys.includes(k), k);
  }
});
