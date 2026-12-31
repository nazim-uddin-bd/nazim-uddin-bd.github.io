import { Link } from 'react-router';
import { site } from '../content.js';

export default function ContactBand() {
  const ways = [
    ['WhatsApp', site.whatsapp && `https://wa.me/${site.whatsapp.replace(/\D/g, '')}`],
    ['Email', site.email && `mailto:${site.email}`],
    ['Call', site.phone && `tel:${site.phone.replace(/[^\d+]/g, '')}`],
    ['Book a meeting', site.bookingUrl],
    ['Download my CV', site.cvFile],
  ].filter(([, href]) => href);
  return (
    <section className="contact" id="contact">
      <div className="wrap contact-grid">
        <div data-reveal>
          <h2>Have a role, or finance work to automate?</h2>
          <Link className="button" to="/contact/" viewTransition>{site.formUrl ? 'Send a message' : 'Contact me'}</Link>
        </div>
        <ul data-reveal>
          {ways.map(([label, href]) => (
            <li key={label}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
