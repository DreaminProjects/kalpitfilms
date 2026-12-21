import { useEffect } from 'react';

export default function Seo({ title, description, keywords, canonicalPath = '/', ogImage = 'https://kalpitfilms.com/pictures/Chabahil%20Bus.JPG' }) {
  useEffect(() => {
    const baseUrl = 'https://kalpitfilms.com';
    const currentUrl = `${baseUrl}${canonicalPath}`;
    document.title = title;

    const metaMap = {
      'meta[name="description"]': description,
      'meta[name="keywords"]': keywords,
      'meta[property="og:title"]': title,
      'meta[property="og:description"]': description,
      'meta[property="og:url"]': currentUrl,
      'meta[property="og:image"]': ogImage,
      'meta[name="twitter:title"]': title,
      'meta[name="twitter:description"]': description,
      'meta[name="twitter:url"]': currentUrl,
      'meta[name="twitter:image"]': ogImage,
    };

    Object.entries(metaMap).forEach(([selector, content]) => {
      let tag = document.head.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        const isProperty = selector.startsWith('meta[property=');
        if (isProperty) {
          tag.setAttribute('property', selector.match(/property="([^"]+)"/)? selector.match(/property="([^"]+)"/)[1] : selector.replace(/^meta\[property="|"\]$/g, ''));
        } else {
          tag.setAttribute('name', selector.match(/name="([^"]+)"/)? selector.match(/name="([^"]+)"/)[1] : selector.replace(/^meta\[name="|"\]$/g, ''));
        }
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);
  }, [title, description, keywords, canonicalPath, ogImage]);

  return null;
}

