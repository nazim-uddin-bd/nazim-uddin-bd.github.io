import { Link } from 'react-router';
import Missing from './Missing.jsx';
import { site } from '../content.js';

export default function ContactBand() {
  const ways = [
    ['WhatsApp', site.whatsapp && `https://wa.me/${site.whatsapp.replace(/\D/g, '')}`, 'WhatsApp number'],
    ['Email', site.email && `mailto:${site.email}`, 'email address'],
    ['Call', site.phone && `tel:${site.phone.replace(/[^\d+]/g, '')}`, 'phone number'],
    ['Book a meeting', site.bookingUrl, 'booking link'],
    ['Download my CV', site.cvFile, 'CV file'],
  ];
  return (
    <section className="contact" id="contact">
      <div className="wrap contact-grid">
        <div data-reveal>
          <h2>Have a role, or finance work to automate?</h2>
          <Link className="button" to="/contact/" viewTransition>Send a message</Link>
        </div>
        <ul data-reveal>
          {ways.map(([label, href, need]) => (
            <li key={label}>
              {href ? <a href={href}>{label}</a> : <span className="way">{label} <Missing>{need}</Missing></span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
