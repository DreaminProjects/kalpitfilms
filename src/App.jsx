import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import { ClientsPage, FilmingInNepalPage, NotFoundPage } from './pages/InfoPages.jsx';
import Seo from './lib/Seo.jsx';
import Contact from './sections/Contact.jsx';
import { servicePages } from './data/servicePages.js';
import './App.css';

const About = lazy(() => import('./pages/About.jsx'));
const Portfolio = lazy(() => import('./pages/Portfolio.jsx'));
const OfferDetail = lazy(() => import('./pages/OfferDetail.jsx'));
const ServiceLandingPage = lazy(() => import('./pages/ServiceLandingPage.jsx'));

function PageFallback() {
  return <div className="page-fallback" role="status">Loading…</div>;
}

function AppContent({ theme, toggleTheme, setTheme }) {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      // Retry while CMS blocks replace the fallback layout, so direct
      // entry to /#what-we-do (and in-app clicks) land on the section
      // instead of staying at the top after the layout shifts.
      const timers = [100, 500, 1200].map((delay, i) => setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          const top = element.getBoundingClientRect().top + window.pageYOffset - 80;
          window.scrollTo({ top, behavior: i === 0 ? 'smooth' : 'auto' });
        }
      }, delay));
      return () => timers.forEach(clearTimeout);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [location]);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const top = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header theme={theme} toggleTheme={toggleTheme} setTheme={setTheme} />
      <main id="main" className="main-content">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage scrollToSection={scrollToSection} />} />
            <Route path="/about" element={(
              <>
                <Seo title="About Kalpit Films | Creative Production House in Nepal" description="Kalpit Films is a Kathmandu-based production house connecting development, casting, locations, production, and post into one creative ecosystem." keywords="production company Nepal, film production house Nepal, Kathmandu production company" canonicalPath="/about" />
                <About />
              </>
            )} />
            <Route path="/our-work" element={(
              <>
                <Seo title="Our Work | Film, Commercial & Event Production Portfolio — Kalpit Films" description="Browse Kalpit Films’s portfolio of films, commercials, music videos, documentaries, and live events produced in Nepal." keywords="production company Nepal portfolio, film production Kathmandu" canonicalPath="/our-work" />
                <Portfolio />
              </>
            )} />
            <Route path="/portfolio" element={(
              <>
                <Seo title="Our Work | Film, Commercial & Event Production Portfolio — Kalpit Films" description="Browse Kalpit Films’s portfolio of films, commercials, music videos, documentaries, and live events produced in Nepal." keywords="production company Nepal portfolio, film production Kathmandu" canonicalPath="/portfolio" />
                <Portfolio />
              </>
            )} />
            <Route path="/filming-in-nepal" element={<FilmingInNepalPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/contact" element={(
              <>
                <Seo title="Contact Us | Start a Production Project in Nepal — Kalpit Films" description="Get in touch with Kalpit Films to start a film, commercial, music video, event, or international production project in Nepal." keywords="production company Nepal contact" canonicalPath="/contact" />
                <Contact />
              </>
            )} />
            {servicePages.map(({ path, seo, content }) => (
              <Route key={path} path={path} element={(
                <>
                  <Seo title={seo.title} description={seo.description} keywords={seo.keywords} canonicalPath={seo.canonicalPath} />
                  <ServiceLandingPage {...content} />
                </>
              )} />
            ))}
            <Route path="/offer/:slug" element={(
              <>
                <Seo title="What We Do | Film, Advertising, Music & Event Production — Kalpit Films" description="Explore Kalpit Films’s full production capabilities in Nepal — development, casting, locations, film, advertising, music, events, and international production services." keywords="production company Nepal, film production services Nepal, production house Kathmandu" canonicalPath="/offer" />
                <OfferDetail />
              </>
            )} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <Router>
      <AppContent theme={theme} toggleTheme={toggleTheme} setTheme={setTheme} />
    </Router>
  );
}
