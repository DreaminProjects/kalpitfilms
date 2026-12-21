import { Link } from 'react-router-dom';
import Seo from '../lib/Seo.jsx';

export function FilmingInNepalPage() {
  return (
    <>
      <Seo
        title="Filming in Nepal | Production Destination Guide — Kalpit Films"
        description="An honest guide to filming in Nepal — landscapes, culture, and the production realities international crews should plan for."
        keywords="filming in Nepal, film production Nepal, Nepal shooting locations"
        canonicalPath="/filming-in-nepal"
      />
      <section className="section info-page">
        <div className="container">
          <p className="platform-eyebrow">Production Destination</p>
          <h1>A Country That Doesn&apos;t Repeat Itself.</h1>
          <p>Filming in Nepal is an opportunity for filmmakers, agencies, and international crews who want distinct landscapes, cultural texture, and strong visual contrast without the polish of a more familiar production hub.</p>
          <p>From Himalayan terrain and heritage streets to river valleys and modern urban scale, Nepal offers a wide range of shooting conditions that can support commercial, documentary, and narrative projects.</p>
          <h2>What Nepal Offers</h2>
          <ul>
            <li>Varied geography in a compact country, from cities to mountain and rural settings.</li>
            <li>Authentic visual character for films, documentaries, and branded work.</li>
            <li>Strong value for international crews seeking unique locations and efficient production planning.</li>
          </ul>
          <h2>What to Plan For</h2>
          <ul>
            <li>Permits, access arrangements, and local logistics require early planning.</li>
            <li>Seasonality, roads, and weather can affect location schedules and crew movement.</li>
            <li>Working with a local production partner reduces friction and keeps the shoot realistic.</li>
          </ul>
          <p><Link to="/offer/nepal-production-destination">International Production Services</Link> · <Link to="/offer/film-production">Locations</Link></p>
        </div>
      </section>
    </>
  );
}

export function ClientsPage() {
  return (
    <>
      <Seo
        title="Clients & Collaborators | Kalpit Films"
        description="Brands, artists, and organizations Kalpit Films has partnered with on production projects across Nepal."
        keywords="production company Nepal clients"
        canonicalPath="/clients"
      />
      <section className="section info-page">
        <div className="container">
          <p className="platform-eyebrow">Clients &amp; Collaborators</p>
          <h1>Who We&apos;ve Worked With.</h1>
          <p>Kalpit Films works with brands, agencies, artists, cultural organizations, NGOs, and international production teams who need a reliable production partner in Nepal with both creative sensitivity and production discipline.</p>
          <ul>
            <li>Brand and advertising clients</li>
            <li>Independent filmmakers and documentary teams</li>
            <li>Artists, labels, and performance groups</li>
            <li>NGOs and awareness-focused organizations</li>
            <li>International crews seeking local production fixers and line production support</li>
          </ul>
          <p><Link to="/our-work">Portfolio</Link> · <Link to="/contact">Contact</Link></p>
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  return (
    <section className="section info-page">
      <div className="container">
        <p className="platform-eyebrow">404</p>
        <h1>This scene isn&apos;t in the script.</h1>
        <p>The page you are looking for does not exist or has moved.</p>
        <p><Link to="/">Return home</Link> · <Link to="/contact">Contact Kalpit Films</Link></p>
      </div>
    </section>
  );
}
