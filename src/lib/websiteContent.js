// Dynamic website content (CMS) loader.
//
// Contract: GET {VITE_WEBSITE_API_URL | https://api.kalpitfilms.com}/website/content
//   -> { version, publishedAt, blocks: [{ id, type, visible, eyebrow, title,
//        body, imageUrl, linkLabel, linkUrl,
//        items: [{ id, title, subtitle, body, imageUrl, linkLabel, linkUrl }] }] }
//
// The homepage renders FALLBACK_BLOCKS (empty fields = each section's built-in
// defaults, i.e. the exact current static homepage) until a valid payload
// arrives. Any network, timeout, HTTP or validation failure returns null and
// the static homepage stays up — the CMS can never blank or break the site.

export const WEBSITE_BLOCK_TYPES = [
  'hero',
  'services',
  'process',
  'films',
  'gallery',
  'team',
  'contact',
  'platform-cta',
  'text',
];

const BLOCK_TYPE_SET = new Set(WEBSITE_BLOCK_TYPES);

const emptyBlock = (id, type) => ({
  id,
  type,
  visible: true,
  eyebrow: '',
  title: '',
  body: '',
  imageUrl: '',
  linkLabel: '',
  linkUrl: '',
  items: [],
});

// Mirrors the current homepage, in order. Empty fields/items mean "use the
// section component's own default content".
export const FALLBACK_BLOCKS = [
  emptyBlock('hero', 'hero'),
  emptyBlock('services', 'services'),
  emptyBlock('process', 'process'),
  emptyBlock('gallery', 'gallery'),
  emptyBlock('platform-cta', 'platform-cta'),
  emptyBlock('contact', 'contact'),
];

const DEFAULT_API_URL = 'https://api.kalpitfilms.com';
const FETCH_TIMEOUT_MS = 4000;
const MAX_BLOCKS = 50;
const MAX_ITEMS_PER_BLOCK = 100;
const MAX_FIELD_LENGTH = 20000;

// Only web-safe URLs may reach href/src: http(s), mailto, tel, in-page
// anchors and site-relative paths. javascript:, data:, vbscript:, file: and
// anything with embedded whitespace/control characters is rejected.
export function isSafeUrl(value) {
  if (typeof value !== 'string') return false;
  const url = value.trim();
  if (!url) return false;
  if (/\s/.test(url) || url.includes('\\')) return false;
  for (let i = 0; i < url.length; i += 1) {
    const code = url.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return false;
  }
  if (url.startsWith('#')) return url.length > 1;
  if (url.startsWith('/')) return !url.startsWith('//');
  // Schemeless relative references are allowed (e.g. an offer slug like
  // "film-production" for linkUrl, or a relative image path).
  if (!url.includes(':')) return true;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url);
  if (!scheme) return false;
  const name = scheme[1].toLowerCase();
  if (name === 'mailto' || name === 'tel') return url.length > name.length + 1;
  if (name === 'http' || name === 'https') {
    try {
      const parsed = new URL(url);
      return parsed.protocol === `${name}:` && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }
  return false;
}

function readString(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' || value.length > MAX_FIELD_LENGTH) return null;
  return value;
}

function readUrl(value) {
  const url = readString(value);
  if (url === null) return null;
  const trimmed = url.trim();
  if (!trimmed) return '';
  return isSafeUrl(trimmed) ? trimmed : null;
}

function validateItem(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  const item = { id: raw.id };
  for (const field of ['title', 'subtitle', 'body', 'linkLabel']) {
    item[field] = readString(raw[field]);
    if (item[field] === null) return null;
  }
  for (const field of ['imageUrl', 'linkUrl']) {
    item[field] = readUrl(raw[field]);
    if (item[field] === null) return null;
  }
  return item;
}

function validateBlock(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (!BLOCK_TYPE_SET.has(raw.type)) return null;
  if (typeof raw.visible !== 'boolean') return null;
  if (!Array.isArray(raw.items) || raw.items.length > MAX_ITEMS_PER_BLOCK) return null;

  const block = { id: raw.id, type: raw.type, visible: raw.visible };
  for (const field of ['eyebrow', 'title', 'body', 'linkLabel']) {
    block[field] = readString(raw[field]);
    if (block[field] === null) return null;
  }
  for (const field of ['imageUrl', 'linkUrl']) {
    block[field] = readUrl(raw[field]);
    if (block[field] === null) return null;
  }

  const itemIds = new Set();
  block.items = [];
  for (const rawItem of raw.items) {
    const item = validateItem(rawItem);
    if (!item || itemIds.has(item.id)) return null;
    itemIds.add(item.id);
    block.items.push(item);
  }
  return block;
}

// Returns a normalized { version, publishedAt, blocks } or null when the
// payload does not match the contract.
export function validateWebsiteContent(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (!Array.isArray(payload.blocks) || payload.blocks.length > MAX_BLOCKS) return null;
  if (
    payload.version !== undefined &&
    payload.version !== null &&
    typeof payload.version !== 'string' &&
    typeof payload.version !== 'number'
  ) {
    return null;
  }
  if (
    payload.publishedAt !== undefined &&
    payload.publishedAt !== null &&
    typeof payload.publishedAt !== 'string'
  ) {
    return null;
  }

  const blockIds = new Set();
  const blocks = [];
  for (const rawBlock of payload.blocks) {
    const block = validateBlock(rawBlock);
    if (!block || blockIds.has(block.id)) return null;
    blockIds.add(block.id);
    blocks.push(block);
  }
  return {
    version: payload.version ?? null,
    publishedAt: payload.publishedAt ?? null,
    blocks,
  };
}

function apiBaseUrl() {
  const configured = import.meta.env?.VITE_WEBSITE_API_URL;
  if (typeof configured === 'string' && configured.trim()) {
    const base = configured.trim().replace(/\/+$/, '');
    if (/^https?:\/\/[^\s]+$/i.test(base)) return base;
  }
  return DEFAULT_API_URL;
}

// Fetches and validates the published website content. Resolves to the
// normalized payload, or null on timeout / HTTP error / invalid payload —
// callers keep rendering the static fallback in that case.
export async function fetchWebsiteContent() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(`${apiBaseUrl()}/website/content`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return validateWebsiteContent(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
