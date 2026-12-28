// Serve local photos through Vercel Image Optimization (resized WebP/AVIF
// at the edge) so multi-MB camera originals are never sent to visitors.
// Falls back to the original file on localhost / non-Vercel hosts.
export function optimizedImage(src, width = 1600) {
  if (!src || typeof src !== 'string') return src;
  if (!src.startsWith('/') || src.endsWith('.svg')) return src;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return src;
  }
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}
