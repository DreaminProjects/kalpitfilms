import { isSafeUrl } from '../lib/websiteContent.js';

// Generic renderer for CMS block types without a dedicated homepage section
// (films, team, text). Content is already validated by fetchWebsiteContent;
// isSafeUrl is re-checked here so direct use stays safe too.

function CmsLink({ label, url, className = 'cms-block-link' }) {
  if (!label || !isSafeUrl(url)) return null;
  const external = /^https?:\/\//i.test(url);
  return (
    <a
      className={className}
      href={url}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label} {external && <span aria-hidden="true">↗</span>}
    </a>
  );
}

function paragraphs(body) {
  return (body || '')
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function CmsBlock({ block }) {
  if (!block) return null;
  const items = (block.items || []).filter(
    (item) => item.title || item.subtitle || item.body || item.imageUrl,
  );
  const bodyParagraphs = paragraphs(block.body);

  return (
    <section
      id={`cms-${block.id}`}
      className={`section cms-block cms-block--${block.type}`}
      aria-label={block.title || block.type}
    >
      <div className="container">
        {(block.eyebrow || block.title) && (
          <div className="section-title-wrapper">
            {block.eyebrow && <span className="section-subtitle">{block.eyebrow}</span>}
            {block.title && <h2 className="section-title">{block.title}</h2>}
          </div>
        )}

        {isSafeUrl(block.imageUrl) && (
          <img
            className="cms-block-image"
            src={block.imageUrl}
            alt={block.title || ''}
            loading="lazy"
            decoding="async"
          />
        )}

        {bodyParagraphs.length > 0 && (
          <div className="cms-block-body">
            {bodyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <div className="cms-block-grid">
            {items.map((item) => (
              <article key={item.id} className="cms-block-card">
                {isSafeUrl(item.imageUrl) && (
                  <img
                    className="cms-block-card-image"
                    src={item.imageUrl}
                    alt={item.title || ''}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="cms-block-card-content">
                  {item.subtitle && <span className="cms-block-card-subtitle">{item.subtitle}</span>}
                  {item.title && <h3>{item.title}</h3>}
                  {paragraphs(item.body).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <CmsLink label={item.linkLabel} url={item.linkUrl} />
                </div>
              </article>
            ))}
          </div>
        )}

        <CmsLink label={block.linkLabel} url={block.linkUrl} className="cms-block-link cms-block-cta" />
      </div>
    </section>
  );
}
