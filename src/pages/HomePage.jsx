import { useEffect, useState } from 'react';
import Seo from '../lib/Seo.jsx';
import { FALLBACK_BLOCKS, fetchWebsiteContent } from '../lib/websiteContent.js';
import HeroSlider from '../sections/HeroSlider.jsx';
import Offers from '../sections/Offers.jsx';
import FullService from '../sections/FullService.jsx';
import Gallery from '../sections/Gallery.jsx';
import PlatformCta from '../sections/PlatformCta.jsx';
import Contact from '../sections/Contact.jsx';
import CmsBlock from '../sections/CmsBlocks.jsx';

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
    default:
      return <CmsBlock key={block.id} block={block} />;
  }
}

export default function HomePage({ scrollToSection }) {
  // Start from the static fallback (empty fields = section defaults, i.e. the
  // exact current homepage). A valid CMS payload replaces it in place; on any
  // fetch/validation failure the fallback simply stays.
  const [blocks, setBlocks] = useState(FALLBACK_BLOCKS);

  useEffect(() => {
    let cancelled = false;
    fetchWebsiteContent().then((content) => {
      if (!cancelled && content) setBlocks(content.blocks);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Seo
        title="KALPIT FILMS | Film, Advertising & Production House in Nepal"
        description="Nepal-based production house covering film, documentary, advertising, music, events, and international production — from concept development to final delivery."
        keywords="production house Nepal, production company Nepal, film production Nepal, film production Kathmandu"
        canonicalPath="/"
      />
      {blocks.filter((block) => block.visible).map((block) => renderBlock(block, scrollToSection))}
    </>
  );
}
