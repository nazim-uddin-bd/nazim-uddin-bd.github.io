import { Link } from 'react-router';
import LedgerField from '../components/LedgerField.jsx';
import Reconcile from '../components/Reconcile.jsx';
import ProjectArt from '../components/ProjectArt.jsx';
import Logo from '../components/Logo.jsx';
import Missing from '../components/Missing.jsx';
import Status from '../components/Status.jsx';
import { site, skills, projects, articles, formatDate } from '../content.js';

function Hero() {
  return (
    <section className="hero">
      <LedgerField />
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1>{site.name}</h1>
          <p className="positioning">{site.positioning.join(', ')}</p>
          <p className="tagline">{site.tagline}</p>
          <div className="actions">
            <Link className="button" to="/projects/" viewTransition>See my projects</Link>
            <a className="button quiet" href="#contact">Contact me</a>
          </div>
        </div>
        <Reconcile />
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-head" data-reveal>
          <h2>Finance systems and AI agents</h2>
          <Link className="text-link" to="/projects/" viewTransition>See all projects</Link>
        </div>
        <div className="featured">
          {projects.filter((p) => p.featured).map((p) => (
            <article className="project" key={p.slug} data-reveal>
              <ProjectArt kind={p.art} name={p.slug} image={p.cover} />
              <div className="project-text">
                <h3><Link to={`/projects/${p.slug}/`} viewTransition>{p.title}</Link></h3>
                <p>{p.summary}</p>
                <p className="project-meta"><Status value={p.status} /><span>{p.categories.join(', ')}</span></p>
              </div>
            </article>
          ))}
        </div>
        <ul className="more-projects">
          {projects.filter((p) => !p.featured).map((p) => (
            <li key={p.slug} data-reveal>
              <h3><Link to={`/projects/${p.slug}/`} viewTransition>{p.title}</Link></h3>
              <p>{p.summary}</p>
              <Status value={p.status} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Skills() {
  const side = (title, items) => (
    <div className="t-side">
      <h3>{title}</h3>
      <ul>{items.map((s, i) => <li key={s} style={{ '--i': i }}>{s}</li>)}</ul>
    </div>
  );
  return (
    <section className="section skills">
      <div className="wrap">
        <h2 data-reveal>Both sides of the account</h2>
        <div className="t-account" data-reveal>
          {side('Finance', skills.finance)}
          {side('Technology', skills.technology)}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section">
      <div className="wrap about">
        <div className="portrait" data-reveal>
          {site.photo ? <img src={site.photo} alt={site.name} width="420" height="480" loading="lazy" /> : <Logo size={150} />}
        </div>
        <div data-reveal>
          <h2>{site.yearsOfExperience ? `${site.yearsOfExperience}+` : <Missing>number of</Missing>} years of experience, now building the tools too</h2>
          <p>
            I am {site.name}. I have {site.yearsOfExperience ? `${site.yearsOfExperience}+` : <Missing>number of</Missing>} years of experience in{' '}
            {site.experienceAreas || <Missing>areas of experience</Missing>}. I also build software and AI agents for finance work.
          </p>
          <Link className="text-link" to="/about/" viewTransition>Read about my experience</Link>
        </div>
      </div>
    </section>
  );
}

function Article() {
  const latest = articles[0];
  return (
    <section className="section article">
      <div className="wrap" data-reveal>
        <h2>Latest article</h2>
        {latest ? (
          <>
            <h3 className="article-title">{latest.title}</h3>
            <p>{formatDate(latest.date)}</p>
            <p>{latest.summary}</p>
          </>
        ) : <p className="article-title"><Missing>title of your first article</Missing></p>}
        <Link className="text-link" to="/blog/" viewTransition>Go to the blog</Link>
      </div>
    </section>
  );
}

function Contact() {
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

export default function Home() {
  return (<><Hero /><Projects /><Skills /><About /><Article /><Contact /></>);
}
