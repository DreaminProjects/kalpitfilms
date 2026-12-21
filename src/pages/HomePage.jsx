import Seo from '../lib/Seo.jsx';
import HeroSlider from '../sections/HeroSlider.jsx';
import Offers from '../sections/Offers.jsx';
import FullService from '../sections/FullService.jsx';
import Gallery from '../sections/Gallery.jsx';
import PlatformCta from '../sections/PlatformCta.jsx';
import Contact from '../sections/Contact.jsx';

export default function HomePage({ scrollToSection }) {
  return (
    <>
      <Seo
        title="KALPIT FILMS | Film, Advertising & Production House in Nepal"
        description="Nepal-based production house covering film, documentary, advertising, music, events, and international production — from concept development to final delivery."
        keywords="production house Nepal, production company Nepal, film production Nepal, film production Kathmandu"
        canonicalPath="/"
      />
      <HeroSlider scrollToSection={scrollToSection} />
      <Offers />
      <FullService />
      <Gallery />
      <PlatformCta />
      <Contact />
    </>
  );
}
