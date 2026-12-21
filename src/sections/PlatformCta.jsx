import { isSafeUrl } from '../lib/websiteContent.js';

export default function PlatformCta({ content }) {
  const eyebrow = content?.eyebrow || 'Kalpit Films Platform';
  const title = content?.title || 'One production. Every department, in sync.';
  const bodyParagraphs = (content?.body || '')
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  const linkLabel = content?.linkLabel || 'Open the platform';
  const linkUrl = isSafeUrl(content?.linkUrl) ? content.linkUrl : 'https://app.kalpitfilms.com';
  const external = /^https?:\/\//i.test(linkUrl);
  const items = (content?.items || []).filter((item) => item.title || item.body || item.subtitle);

  return (
    <section className="platform-cta" aria-labelledby="platform-cta-title">
      <div className="container platform-cta-inner">
        <div>
          <p className="platform-eyebrow">{eyebrow}</p>
          <h2 id="platform-cta-title">{title}</h2>
          {bodyParagraphs.length ? (
            bodyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <p>
              Call sheets, casting, script drafts, budgets, groups, meetings and festival
              deadlines for short films, documentaries and features — in Nepali and English.
            </p>
          )}
          {items.length > 0 && (
            <ul className="cms-cta-items">
              {items.map((item) => (
                <li key={item.id}>
                  {item.title && <strong>{item.title}</strong>}
                  {(item.subtitle || item.body) && <span>{item.subtitle || item.body}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {isSafeUrl(content?.imageUrl) && (
          <img className="cms-cta-image" src={content.imageUrl} alt={title} loading="lazy" decoding="async" />
        )}
        <a
          className="platform-button"
          href={linkUrl}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {linkLabel} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
