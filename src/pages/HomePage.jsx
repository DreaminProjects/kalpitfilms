import { useEffect, useState } from 'react';
import Seo from '../lib/Seo.jsx';
import { DEFAULT_THEME, FALLBACK_BLOCKS, FONT_STACKS, fetchWebsiteContent } from '../lib/websiteContent.js';
import HeroSlider from '../sections/HeroSlider.jsx';
import Offers from '../sections/Offers.jsx';
import FullService from '../sections/FullService.jsx';
import Gallery from '../sections/Gallery.jsx';
import PlatformCta from '../sections/PlatformCta.jsx';
import Contact from '../sections/Contact.jsx';
import CmsBlock from '../sections/CmsBlocks.jsx';

// Per-section design overrides from the Website Editor. Values are already
// validated (hex colors, font keys, bounded numbers); CSS vars consumed by
// design-system.css .cms-block-wrap rules.
function blockWrapProps(block, theme, isLast) {
  const st = block.style || {};
  const style = {};
  if (st.backgroundColor) style.backgroundColor = st.backgroundColor;
  if (st.textColor) { style.color = st.textColor; style['--text-primary'] = st.textColor; style['--text-secondary'] = st.textColor; }
  if (st.accentColor) { style['--kf-gold'] = st.accentColor; style['--kf-gold-2'] = st.accentColor; style['--accent-gold'] = st.accentColor; }
  const bodyFont = FONT_STACKS[st.bodyFont];
  const headingFont = FONT_STACKS[st.headingFont];
  if (bodyFont) { style.fontFamily = bodyFont; style['--font-sans'] = bodyFont; }
  if (headingFont) style['--font-serif'] = headingFont;
  if (st.alignment) style.textAlign = st.alignment;
  if (st.marginTop !== null && st.marginTop !== undefined) style.marginTop = `${st.marginTop}px`;
  const gap = st.marginBottom ?? (isLast ? null : theme.sectionGap);
  if (gap !== null && gap !== undefined) style.marginBottom = `${gap}px`;
  // Section dimensions from the editor (expand/contract). All optional;
  // absent fields render exactly as before.
  if (st.widthPercent) { style.width = `${st.widthPercent}%`; style.marginInline = 'auto'; }
  if (st.maxWidth) { style.maxWidth = `${st.maxWidth}px`; style.marginInline = 'auto'; }
  if (st.minHeightVh) style.minHeight = `${st.minHeightVh}vh`;
  else if (st.minHeight) style.minHeight = `${st.minHeight}px`;
  if (st.borderRadius) { style.borderRadius = `${st.borderRadius}px`; style.overflow = 'hidden'; }
  if (st.paddingLeft !== null && st.paddingLeft !== undefined) style.paddingLeft = `${st.paddingLeft}px`;
  if (st.paddingRight !== null && st.paddingRight !== undefined) style.paddingRight = `${st.paddingRight}px`;
  if (st.minHeight || st.minHeightVh) {
    style.display = 'flex'; style.flexDirection = 'column'; style.justifyContent = 'center';
  }
  const data = {};
  if (st.paddingTop !== null && st.paddingTop !== undefined) { style['--cms-pad-top'] = `${st.paddingTop}px`; data['data-pad-top'] = ''; }
  if (st.paddingBottom !== null && st.paddingBottom !== undefined) { style['--cms-pad-bottom'] = `${st.paddingBottom}px`; data['data-pad-bottom'] = ''; }
  if (st.headingSize) { style['--cms-heading-size'] = `${st.headingSize}px`; data['data-heading-size'] = ''; }
  if (st.bodySize) { style['--cms-body-size'] = `${st.bodySize}px`; data['data-body-size'] = ''; }
  if (st.alignment) data['data-align'] = st.alignment;
  return { className: 'cms-block-wrap', style, ...data };
}

function renderBlock(block, scrollToSection) {
  switch (block.type) {
    case 'hero':
      return <HeroSlider key={block.id} scrollToSection={scrollToSection} content={block} />;
    case 'services':
      return <Offers key={block.id} content={block} />;
    case 'process':
      return <FullService key={block.id} content={block} />;
    case 'gallery':
      return <Gallery key={block.id} content={block} />;
    case 'platform-cta':
      return <PlatformCta key={block.id} content={block} />;
    case 'contact':
      return <Contact key={block.id} content={block} />;
    case 'films':
    case 'team':
    case 'text':
    case 'image-text':
    case 'video':
    case 'file':
    case 'cta':
    default:
      return <CmsBlock key={block.id} block={block} />;
  }
}

export default function HomePage({ scrollToSection }) {
  // Start from the static fallback (empty fields = section defaults, i.e. the
  // exact current homepage). A valid CMS payload replaces it in place; on any
  // fetch/validation failure the fallback simply stays.
  const [blocks, setBlocks] = useState(FALLBACK_BLOCKS);
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    let cancelled = false;
    fetchWebsiteContent().then((content) => {
      if (!cancelled && content) { setBlocks(content.blocks); setTheme(content.theme); }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Overall theme -> CSS variables on <html> so header/footer follow too.
  useEffect(() => {
    const rootEl = document.documentElement;
    const vars = {};
    if (theme.primaryColor) { vars['--kf-green'] = theme.primaryColor; vars['--kf-green-2'] = theme.primaryColor; }
    if (theme.accentColor) { vars['--kf-gold'] = theme.accentColor; vars['--kf-gold-2'] = theme.accentColor; vars['--accent-gold'] = theme.accentColor; }
    if (theme.backgroundColor) { vars['--bg-primary'] = theme.backgroundColor; vars['--bg-secondary'] = theme.backgroundColor; }
    if (theme.textColor) { vars['--text-primary'] = theme.textColor; vars['--text-secondary'] = theme.textColor; }
    if (FONT_STACKS[theme.headingFont]) vars['--font-serif'] = FONT_STACKS[theme.headingFont];
    if (FONT_STACKS[theme.bodyFont]) vars['--font-sans'] = FONT_STACKS[theme.bodyFont];
    vars['--kf-text-scale'] = String(theme.textScale || 1);
    const prev = {};
    for (const [k, v] of Object.entries(vars)) { prev[k] = rootEl.style.getPropertyValue(k); rootEl.style.setProperty(k, v); }
    return () => {
      for (const k of Object.keys(vars)) {
        if (prev[k]) rootEl.style.setProperty(k, prev[k]); else rootEl.style.removeProperty(k);
      }
    };
  }, [theme]);

  const visibleBlocks = blocks.filter((block) => block.visible);
  return (
    <>
      <Seo
        title="KALPIT FILMS | Film, Advertising & Production House in Nepal"
        description="Nepal-based production house covering film, documentary, advertising, music, events, and international production — from concept development to final delivery."
        keywords="production house Nepal, production company Nepal, film production Nepal, film production Kathmandu"
        canonicalPath="/"
      />
      {visibleBlocks.map((block, i) => (
        <div key={block.id} {...blockWrapProps(block, theme, i === visibleBlocks.length - 1)}>
          {renderBlock(block, scrollToSection)}
        </div>
      ))}
    </>
  );
}
