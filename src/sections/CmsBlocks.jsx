import { isSafeUrl } from '../lib/websiteContent.js';

// Generic renderer for CMS block types without a dedicated homepage
// section (films, team, text, image-text, video, file, cta). Content is
// already validated by fetchWebsiteContent; isSafeUrl is re-checked here
// so direct use stays safe too.

function CmsLink({ label, url, className = 'cms-block-link', download = false }) {
  if (!label || !isSafeUrl(url)) return null;
  const external = /^https?:\/\//i.test(url);
  return (
    <a
      className={className}
      href={url}
      {...(download ? { download: '' } : {})}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {download && <span aria-hidden="true">⬇ </span>}
      {label} {external && !download && <span aria-hidden="true">↗</span>}
    </a>
  );
}

function paragraphs(body) {
  return (body || '')
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const VIDEO_URL = /\.(mp4|webm|mov)(\?|#|$)/i;
function CmsVideo({ url, poster, title }) {
  if (!isSafeUrl(url) || !VIDEO_URL.test(url)) return null;
  return (
    <video
      className="cms-block-video"
      src={url}
      poster={isSafeUrl(poster) ? poster : undefined}
      controls
      preload="metadata"
      playsInline
      aria-label={title || 'Video'}
    />
  );
}

function BlockHeader({ block }) {
  if (!block.eyebrow && !block.title) return null;
  return (
    <div className="section-title-wrapper">
      {block.eyebrow && <span className="section-subtitle">{block.eyebrow}</span>}
      {block.title && <h2 className="section-title">{block.title}</h2>}
    </div>
  );
}

function ItemGrid({ block, items }) {
  if (items.length === 0) return null;
  return (
    <div className="cms-block-grid">
      {items.map((item) => (
        <article key={item.id} className="cms-block-card">
          {block.type === 'video' && item.linkUrl ? (
            <CmsVideo url={item.linkUrl} poster={item.imageUrl} title={item.title} />
          ) : (
            isSafeUrl(item.imageUrl) && (
              <img
                className="cms-block-card-image"
                src={item.imageUrl}
                alt={item.title || ''}
                loading="lazy"
                decoding="async"
              />
            )
          )}
          <div className="cms-block-card-content">
            {item.subtitle && <span className="cms-block-card-subtitle">{item.subtitle}</span>}
            {item.title && <h3>{item.title}</h3>}
            {paragraphs(item.body).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {block.type !== 'video' && (
              <CmsLink
                label={item.linkLabel || (block.type === 'file' ? 'Download' : '')}
                url={item.linkUrl}
                download={block.type === 'file'}
              />
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function CmsBlock({ block }) {
  if (!block) return null;
  const items = (block.items || []).filter(
    (item) => item.title || item.subtitle || item.body || item.imageUrl || item.linkUrl,
  );
  const bodyParagraphs = paragraphs(block.body);
  const isFile = block.type === 'file';

  // Image + text: two-column layout (stacks on mobile).
  if (block.type === 'image-text') {
    return (
      <section
        id={`cms-${block.id}`}
        className="section cms-block cms-block--image-text"
        aria-label={block.title || block.type}
      >
        <div className="container cms-image-text">
          {isSafeUrl(block.imageUrl) && (
            <img
              className="cms-image-text-img"
              src={block.imageUrl}
              alt={block.title || ''}
              loading="lazy"
              decoding="async"
            />
          )}
          <div className="cms-image-text-copy">
            {block.eyebrow && <span className="section-subtitle">{block.eyebrow}</span>}
            {block.title && <h2 className="section-title">{block.title}</h2>}
            {bodyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <CmsLink label={block.linkLabel} url={block.linkUrl} className="cms-block-link cms-block-cta" />
          </div>
        </div>
        {items.length > 0 && (
          <div className="container">
            <ItemGrid block={block} items={items} />
          </div>
        )}
      </section>
    );
  }

  // Call-to-action banner.
  if (block.type === 'cta') {
    return (
      <section
        id={`cms-${block.id}`}
        className="section cms-block cms-block--cta"
        aria-label={block.title || block.type}
      >
        <div className="container cms-cta-inner">
          {block.eyebrow && <span className="section-subtitle">{block.eyebrow}</span>}
          {block.title && <h2 className="section-title">{block.title}</h2>}
          {bodyParagraphs.map((paragraph) => (
            <p key={paragraph} className="cms-section-body">{paragraph}</p>
          ))}
          {isSafeUrl(block.imageUrl) && (
            <img className="cms-cta-image" src={block.imageUrl} alt="" loading="lazy" decoding="async" />
          )}
          <CmsLink
            label={block.linkLabel || 'Contact us'}
            url={block.linkUrl}
            className="platform-button cms-cta-button"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      id={`cms-${block.id}`}
      className={`section cms-block cms-block--${block.type}`}
      aria-label={block.title || block.type}
    >
      <div className="container">
        <BlockHeader block={block} />

        {block.type === 'video' && block.linkUrl ? (
          <CmsVideo url={block.linkUrl} poster={block.imageUrl} title={block.title} />
        ) : (
          isSafeUrl(block.imageUrl) && (
            <img
              className="cms-block-image"
              src={block.imageUrl}
              alt={block.title || ''}
              loading="lazy"
              decoding="async"
            />
          )
        )}

        {bodyParagraphs.length > 0 && (
          <div className="cms-block-body">
            {bodyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}

        <ItemGrid block={block} items={items} />

        {block.type !== 'video' && (
          <CmsLink
            label={block.linkLabel || (isFile ? 'Download' : '')}
            url={block.linkUrl}
            className="cms-block-link cms-block-cta"
            download={isFile}
          />
        )}
      </div>
    </section>
  );
}
