import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">KALPIT FILMS</p>
          <p className="footer-copy">
            A Nepal-based production house creating films, documentaries, advertising,
            music, events and international productions — from concept to final delivery.
          </p>
          <p className="footer-copy">Lazimpat Road, Kathmandu, Nepal</p>
        </div>
        <nav aria-label="Explore">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/our-work">Our Work</Link>
          <Link to="/about">About Us</Link>
          <Link to="/filming-in-nepal">Filming in Nepal</Link>
          <Link to="/clients">Clients</Link>
        </nav>
        <nav aria-label="Production">
          <h3>Production</h3>
          <Link to="/offer/film-production">Film Production</Link>
          <Link to="/offer/documentaries-production">Documentaries</Link>
          <Link to="/offer/advertisement-commercial">Advertising</Link>
          <Link to="/offer/nepal-production-destination">Nepal as a Destination</Link>
          <a href="https://app.kalpitfilms.com" target="_blank" rel="noopener noreferrer">
            Production Platform ↗
          </a>
        </nav>
        <div>
          <h3>Contact</h3>
          <a href="mailto:contact@kalpitfilms.com">contact@kalpitfilms.com</a>
          <a href="tel:+9779846967698">+977 9846967698</a>
          <a href="https://instagram.com/kalpitfilms" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          <a href="https://www.youtube.com/channel/UC97qR3wKYv0RH01p6dELTuQ" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Kalpit Films. All rights reserved.</span>
        <span>Kathmandu · Nepal</span>
      </div>
    </footer>
  );
}
