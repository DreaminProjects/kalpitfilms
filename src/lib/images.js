// Serve local photos through Vercel Image Optimization (resized WebP/AVIF
// at the edge) so multi-MB camera originals are never sent to visitors.
// Falls back to the original file on localhost / non-Vercel hosts.
//
// Hotlinked stock images (e.g. dead Unsplash URLs saved in the CMS) must
// never reach visitors: resolveImage swaps any external image URL for a
// local in-repo still, keeping only site-relative paths and kalpitfilms.com
// URLs (converted to their local path).
export function resolveImage(src, fallback = '') {
  if (!src || typeof src !== 'string') return fallback;
  const url = src.trim();
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try {
    const parsed = new URL(url);
    if (/(^|\.)kalpitfilms\.com$/i.test(parsed.hostname)) {
      return decodeURIComponent(parsed.pathname);
    }
  } catch { /* not an absolute URL */ }
  return fallback;
}

export function optimizedImage(src, width = 1600) {
  const local = resolveImage(src, '');
  if (!local || local.endsWith('.svg')) return local || src;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return local;
  }
  return `/_vercel/image?url=${encodeURIComponent(local)}&w=${width}&q=75`;
}
