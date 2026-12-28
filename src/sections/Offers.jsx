import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Offers.css';
import { isSafeUrl } from '../lib/websiteContent.js';
import { optimizedImage, resolveImage } from '../lib/images.js';

const localFilmProductionImage = '/offers/film-production.jpeg';
const nepalasproduction = '/offers/nepalasproduction.jpeg';
const advertisement = '/offers/advertisement.jpeg';
const rekhi = '/offers/rekhi.jpeg';

const offersData = [

  {
    id: 1,
    slug: 'film-production',
    title: 'Film Production',
    tag: 'Feature Films and Short Films, Produced in Nepal.',
    desc: 'Development to delivery — narrative production built for Nepal\'s landscapes, stories, and production realities. We support feature films, short films, independent and experimental work, and international co-productions with line production and production management.',
    image: localFilmProductionImage
  },
  {
    id: 2,
    slug: 'nepal-production-destination',
    title: 'Nepal as a Production Destination',
    tag: 'You Bring the Project. We Help You Make Nepal Work',
    desc: 'Full production fixing and local production management for international film, documentary, commercial, and music productions in Nepal.',
    image:  nepalasproduction,
  },
  {
    id: 3,
    slug: 'advertisement-commercial',
    title: 'Advertisement and TV Commercial',
    tag: 'Commercials That Look Like the Budget Was Bigger.',
    desc: 'We produce commercials, brand films, corporate and promotional content, and campaign films as a brand\'s production partner or an agency\'s execution arm.',
    image: advertisement
  },
  {
    id: 4,
    slug: 'development-preproduction',
    title: 'Development and Pre-Production',
    tag: 'Before the Camera, the Idea Has to Earn Its Shape',
    desc: 'We work with projects at their earliest and most fragile stage — before a schedule exists, sometimes before a script does — helping shape an idea into something that can actually be produced.',
    image: '/pictures/IMG_3820.jpeg'
  },
  {
    id: 5,
    slug: 'music-video-production',
    title: 'Music Video & Song Production',
    tag: 'From the Studio to the Screen.',
    desc: 'We work across both sides of a release — getting a song right, and getting the video that carries it — for artists, labels, and managers.',
    image: '/pictures/IMG_6715.jpeg'
  },
  {
    id: 6,
    slug: 'events-theatre-live',
    title: 'Events & Concerts',
    tag: 'Live Events, Produced Like a Production.',
    desc: 'We organize and produce concerts, festivals, and brand and cultural events — applying full production discipline to a format with no second take..',
    image: '/services/events.jpg'
  },
  {
    id: 7,
    slug: 'equipment-rental',
    title: 'Equipment',
    tag: 'The Right Gear. Ready When You Are.',
    desc: 'We rent professional cinema camera, lenses, lighting, grip, and sound equipment, with the option of experienced operators alongside the gear.',
    image: '/services/equipment.jpg'
  },
  {
    id: 8,
    slug: 'equipment-postproduction',
    title: 'Post Production',
    tag: 'Where we Re-Write the Story in Color, Sound, and Rhythm.',
    desc: 'We coordinate post-production across editing, color grading, sound, and final delivery, clearly distinguishing what we handle directly from what we manage through external specialists.',
    image: '/pictures/IMG_3825.jpeg'
  },
  {
    id: 9,
    slug: 'documentaries-production',
    title: 'Documentaries',
    tag: 'Real Stories. Handled with Respect and Rigor.',
    desc: 'Compelling real-world human stories, cultural exploration, and nature expeditions capturing reality.',
    image: '/pictures/river.jpg'
  },
  {
    id: 10,
    slug: 'creative-collaborations',
    title: 'Creative Networks & Collaborations',
    tag: 'The Wider Circle Behind Every Production',
    desc: 'Beyond our core production capabilities, we work with a wider creative network across photography, design, and performance — presented here honestly as collaborations, not in-house departments.',
    image: '/pictures/pic4.jpg'
  },
  {
    id: 11,
    slug: 'workshops',
    title: 'Workshops',
    tag: 'Building Skills the Same Way We Build Productions.',
    desc: 'We run workshops as both educational and practical creative-development programs — for individuals building skills and for teams preparing a specific project.',
    image: '/gallery/staircase.jpg'
  },
  {
    id: 12,
    slug: 'casting-talent',
    title: 'Casting & Talent',
    tag: 'Faces That Belong to the Story.',
    desc: 'We provide casting for productions of every kind — from professional actors to authentic, non-professional faces found directly in the communities a story is set in.',
    image: '/pictures/IMG_4133.jpeg'
  },
  {
    id: 13,
    slug: 'creative-collaborations',
    title: 'Location Scout & Recce',
    tag: 'A Country That Doesn\'t Repeat Its Scenery.',
    desc: 'We scout and manage locations across Nepal — from Kathmandu Valley\'s architecture to the high Himalaya of Everest and Annapurna, the sacred plains of Lumbini, and the mountain, hill, and village settings in between — for productions that need more than a postcard view.',
    image: rekhi
  },
  {
    id: 14,
    slug: 'theatre-performance',
    title: 'Theatre & Performance',
    tag: 'A Stage for Every Story.',
    desc: 'We produce theatre on stage and in public space — direction, staging, and performer coordination for formal productions, and street theatre built to reach audiences wherever they already are.',
    image: '/services/events.jpg'
  },
  {
    id: 15,
    slug: 'social-impact-awareness',
    title: 'Social Impact & Awareness',
    tag: 'Stories That Are Meant to Change Something',
    desc: 'We produce content and live programming for organizations working to change minds, behavior, or policy — built for genuine reach, not just polish..',
    image: '/gallery/ghat.jpg'
  },
];

export default function Offers({ content }) {
  const navigate = useNavigate();

  // CMS items override the built-in offers (subtitle = tag, body = description).
  // linkUrl may be an offer slug ("film-production"), a site path
  // ("/offer/film-production") or a full external URL.
  const cmsOffers = (content?.items || [])
    .filter((item) => item.title)
    .map((item, index) => {
      // Match the built-in offer by slug/title so a missing or hotlinked
      // CMS image falls back to that offer's local still (e.g. Theatre &
      // Performance -> /services/events.jpg), never a dead external URL.
      const slug = (item.linkUrl || '').replace(/^\/?(offer\/)?/, '');
      const matched = offersData.find((o) => o.slug === slug)
        || offersData.find((o) => o.title.toLowerCase() === item.title.trim().toLowerCase())
        || offersData[index % offersData.length];
      return {
      id: item.id,
      title: item.title,
      tag: item.subtitle || '',
      desc: item.body || '',
      image: resolveImage(item.imageUrl, matched.image),
      linkUrl: item.linkUrl || '',
      linkLabel: item.linkLabel || '',
      };
    });
  const offers = cmsOffers.length
    ? cmsOffers
    : offersData.map((item) => ({ ...item, linkUrl: item.slug, linkLabel: '' }));

  const handleOfferClick = (linkUrl) => {
    if (!linkUrl || !isSafeUrl(linkUrl)) return;
    if (/^(https?:|mailto:|tel:)/i.test(linkUrl)) {
      window.open(linkUrl, '_blank', 'noopener,noreferrer');
    } else if (linkUrl.startsWith('/')) {
      navigate(linkUrl);
    } else if (linkUrl.startsWith('#')) {
      document.getElementById(linkUrl.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/offer/${linkUrl.replace(/^offer\//, '')}`);
    }
  };

  return (
    <section id="offers" className="offers-section-v2">
      <div className="container">
        <div className="offers-header-v2">
          <span className="offers-subtitle-v2">{content?.eyebrow || 'Capabilities'}</span>
          <h2 className="offers-title-main-v2">{content?.title || 'What We Offer'}</h2>
          <div className="offers-header-line-v2"></div>
          {content?.body && <p className="cms-section-body">{content.body}</p>}
        </div>

        <div className="offers-grid-v2">
          {offers.map((item) => (
            <div
              key={item.id}
              className="offer-card-v2"
              onClick={() => handleOfferClick(item.linkUrl)}
              style={{ cursor: item.linkUrl ? 'pointer' : 'default' }}
            >
              <div className="offer-image-wrapper-v2">
                <img src={optimizedImage(item.image, 828)} width="828" height="552" alt={`${item.title} - Kalpit Films Production Service`} loading="lazy" decoding="async" className="offer-img-v2" />
                <div className="offer-overlay-gradient-v2"></div>
              </div>
              <div className="offer-content-v2">
                <span className="offer-tag-v2">{item.tag}</span>
                <h3 className="offer-title-v2">{item.title}</h3>
                <p className="offer-desc-v2">{item.desc}</p>
                {item.linkLabel && <span className="cms-card-link-label">{item.linkLabel}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
