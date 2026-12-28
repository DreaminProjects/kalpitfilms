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

test('CMS Unsplash imageUrl is dropped and offers fall back to local stills', async () => {
  const { validateWebsiteContent } = await import('../src/lib/websiteContent.js');
  const { resolveImage } = await import('../src/lib/images.js');
  const dead = 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=600';
  const content = validateWebsiteContent({
    blocks: [{
      id: 'services', type: 'services', visible: true, imageUrl: dead,
      items: [{ id: 'theatre', title: 'Theatre & Performance', imageUrl: dead, linkUrl: 'theatre-performance' }],
    }],
  });
  assert.equal(content.blocks[0].imageUrl, '');
  assert.equal(content.blocks[0].items[0].imageUrl, '');
  assert.equal(resolveImage(dead, '/services/events.jpg'), '/services/events.jpg');
  assert.equal(resolveImage('/services/events.jpg', '/x.jpg'), '/services/events.jpg');
  assert.equal(
    resolveImage('https://www.kalpitfilms.com/services/events.jpg', '/x.jpg'),
    '/services/events.jpg',
  );
  const offers = readFileSync(join(root, 'src/sections/Offers.jsx'), 'utf8');
  assert.match(offers, /resolveImage\(item\.imageUrl, matched\.image\)/);
});

test('Explore More What We Do goes to homepage #what-we-do section', () => {
  const contact = readFileSync(join(root, 'src/sections/Contact.jsx'), 'utf8');
  assert.match(contact, /<Link to="\/#what-we-do">What We Do<\/Link>/);
  assert.match(contact, /<Link to="\/offer\/nepal-production-destination">International Production Services<\/Link>/);
  const fullService = readFileSync(join(root, 'src/sections/FullService.jsx'), 'utf8');
  assert.match(fullService, /<section id="what-we-do"/);
  const app = readFileSync(join(root, 'src/App.jsx'), 'utf8');
  assert.match(app, /location\.hash/);
});
