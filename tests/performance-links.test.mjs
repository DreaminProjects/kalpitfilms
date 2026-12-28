import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

test('no generic Vimeo/IMDb backlinks or hotlinked Unsplash images in src', () => {
  const src = walk(join(root, 'src')).filter((p) => /\.(jsx|js)$/.test(p))
    .map((p) => readFileSync(p, 'utf8')).join('\n');
  assert.doesNotMatch(src, /href="https:\/\/(www\.)?(vimeo|imdb)\.com"/);
  assert.doesNotMatch(src, /images\.unsplash\.com/);
});

test('SPA fallback rewrite exists so direct-entry routes load', () => {
  const v = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
  assert.ok(v.rewrites?.some((r) => r.destination === '/index.html'));
});

test('sitemap and robots use www host and include theatre offer', () => {
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  assert.match(sitemap, /https:\/\/www\.kalpitfilms\.com\/offer\/theatre-performance/);
  assert.doesNotMatch(sitemap, /https:\/\/kalpitfilms\.com\//);
  assert.match(readFileSync(join(root, 'public/robots.txt'), 'utf8'),
    /Sitemap: https:\/\/www\.kalpitfilms\.com\/sitemap\.xml/);
});
