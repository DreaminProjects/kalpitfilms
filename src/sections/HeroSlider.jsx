import React, { useState, useEffect } from 'react';
import './HeroSlider.css';
import { isSafeUrl } from '../lib/websiteContent.js';
import { optimizedImage } from '../lib/images.js';

const sliderSlides = [
  { id: 1, title: 'KALPIT FILMS', subtitle: '"I dream in 24fps"', image: '/pictures/Chabahil Bus.JPG', targetId: 'about' },
  { id: 2, white: true, title: 'It starts with an idea.', subtitle: '', image: '/pictures/FCC1DD78-931B-40F3-9A20-44C8696DA5B4.jpeg', targetId: 'about' },
  { id: 3, title: 'Then we build the story.', subtitle: '', image: '/landing/shop.jpeg', targetId: 'about' },
  { id: 4, white: true, title: 'We chase the light and shadows.', subtitle: '', image: '/pictures/IMG_9490.jpeg', targetId: 'about' },
  { id: 5, title: 'We follow the character.', subtitle: '', image: '/pictures/character.jpeg', targetId: 'about' },
  { id: 6, title: 'Capture the moment.', subtitle: '', image: '/pictures/pic1.jpg', targetId: 'about' },
  { id: 7, title: 'Cut what doesn\'t belong.', subtitle: '', image: '/pictures/pic2.jpg', targetId: 'about' },
  { id: 8, title: 'Leave some moments for silence.', subtitle: '', image: '/pictures/pic3.jpg', targetId: 'about' },
  { id: 9, title: 'Make the ordinary unforgettable.', subtitle: '', image: '/pictures/balloon.JPG', targetId: 'about' },
  { id: 10, title: 'Create the world.', subtitle: '', image: '/pictures/pic5.jpg', targetId: 'about' },
  { id: 11, title: 'For the world to see.', subtitle: '', image: '/pictures/pic6.jpg', targetId: 'about' },
  {
    id: 12,
    title: ' New Vision. Better Cinemas.',
    titleLines: [ 'New vision.', 'Better cinemas.'],
    image: '/pictures/pic7.jpg',
    targetId: 'about'
  }
];

export default function HeroSlider({ scrollToSection, content }) {
  const [activeSlide, setActiveSlide] = useState(0);

  // CMS slides come from block items (title/subtitle/imageUrl, optional link);
  // a block-level title/image with no items becomes a single slide. Without
  // usable CMS content the built-in slides render unchanged.
  const cmsSlides = (content?.items || [])
    .filter((item) => item.imageUrl)
    .map((item) => ({
      id: item.id,
      title: item.title || content.title || '',
      subtitle: item.subtitle || item.body || '',
      image: item.imageUrl,
      linkLabel: item.linkLabel,
      linkUrl: item.linkUrl,
    }));
  const slides = cmsSlides.length
    ? cmsSlides
    : content?.imageUrl
      ? [{
          id: content.id,
          title: content.title || '',
          subtitle: content.body || '',
          image: content.imageUrl,
          linkLabel: content.linkLabel,
          linkUrl: content.linkUrl,
        }]
      : sliderSlides;

  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(0);
  }, [activeSlide, slides.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % slides.length;
        window.dispatchEvent(new CustomEvent('hero-slide-change', { detail: { index: next } }));
        return next;
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  // Notify initial active slide and when it changes from other sources
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('hero-slide-change', { detail: { index: activeSlide } }));
  }, [activeSlide]);

  const handlePrev = () => {
    setActiveSlide((prev) => {
      const next = (prev - 1 + slides.length) % slides.length;
      window.dispatchEvent(new CustomEvent('hero-slide-change', { detail: { index: next } }));
      return next;
    });
  };

  const handleNext = () => {
    setActiveSlide((prev) => {
      const next = (prev + 1) % slides.length;
      window.dispatchEvent(new CustomEvent('hero-slide-change', { detail: { index: next } }));
      return next;
    });
  };

  return (
    <section id="home" className="hero-slider-v2">
      <div className="slider-wrapper-v2">
        {slides.map((slide, index) => (
          <div 
            key={slide.id} 
            className={`slider-slide-v2 ${index === activeSlide ? 'active' : ''}`}
          >
            <div className="slide-image-wrapper-v2">
              {index === activeSlide && slide.bgVideoUrl ? (
                <video 
                  className="slide-video-bg-v2"
                  src={slide.bgVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  poster={slide.image}
                />
              ) : (index === activeSlide || index === (activeSlide + 1) % slides.length) ? (
                <img
                  src={optimizedImage(slide.image, 1600)}
                  width="1600"
                  height="900"
                  alt={`${slide.title} - ${slide.subtitle} | Kalpit Films`} 
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="slide-image-v2"
                />
              ) : null}
              <div className="slide-overlay-v2"></div>
            </div>
            
            <div className="container slide-content-container-v2">
              <div className="slide-content-v2">
                {content?.eyebrow && index === 0 && (
                  <p className="slide-subtitle-v2">{content.eyebrow}</p>
                )}
                <h1 className={`slide-title-v2 ${slide.white ? 'slide-title-white-v2' : ''}`}>
                  {(slide.titleLines || (slide.title?.includes('\n') ? slide.title.split('\n').filter(Boolean) : null)) ? (
                    (slide.titleLines || slide.title.split('\n').filter(Boolean)).map((line, lineIndex) => (
                      <span key={`${slide.id}-line-${lineIndex}`} className="slide-title-line-v2">
                        {line}
                      </span>
                    ))
                  ) : (
                    slide.title
                  )}
                </h1>
                {slide.subtitle && <p className="slide-subtitle-v2">{slide.subtitle}</p>}
                {slide.linkLabel && isSafeUrl(slide.linkUrl) && (
                  <p>
                    <a
                      className="btn-primary"
                      href={slide.linkUrl}
                      {...(/^https?:\/\//i.test(slide.linkUrl)
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                    >
                      {slide.linkLabel}
                    </a>
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slider Dots */}
      <div className="slider-dots-v2">
        {slides.map((_, index) => (
          <button 
            key={index} 
            className={`slider-dot-v2 ${index === activeSlide ? 'active' : ''}`}
              onClick={() => { setActiveSlide(index); window.dispatchEvent(new CustomEvent('hero-slide-change', { detail: { index } })); }}
            aria-label={`Go to slide ${index + 1}`}
          ></button>
        ))}
      </div>
    </section>
  );
}
