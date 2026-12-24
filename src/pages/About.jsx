import ContactBand from '../components/ContactBand.jsx';
import Logo from '../components/Logo.jsx';
import Missing from '../components/Missing.jsx';
import { certificates, experience, site, skills } from '../content.js';

const groups = [
  ['Education', ['Education']],
  ['Professional qualifications', ['Qualification', 'Certification']],
  ['Training', ['Training']],
];

function Record({ item }) {
  return (
    <li>
      <span>{item.year}</span>
      <div>
        <strong>{item.title}</strong>
        {item.organisation && <p>{item.organisation}</p>}
        {item.details && <p>{item.details}</p>}
        {item.link && <p><a href={item.link}>Check this certificate</a></p>}
        {item.image && <img src={item.image} alt={`Certificate: ${item.title}`} loading="lazy" />}
      </div>
    </li>
  );
}

export default function About() {
  return (
    <>
      <header className="about-hero">
        <div className="wrap">
          <div className="hero-text">
            <h1>About me</h1>
            <p>{site.profile || <Missing>short profile</Missing>}</p>
            <div className="actions">
              {site.cvFile ? <a className="button" href={site.cvFile} download>Download my CV (PDF)</a> : <Missing>CV file</Missing>}
              <a className="button quiet" href="#contact">Contact me</a>
            </div>
          </div>
          <div className="portrait in">
            {site.photo ? <img src={site.photo} alt={site.name} width="420" height="480" /> : <Logo size={150} />}
          </div>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <h2 data-reveal>Work experience</h2>
          <div className="jobs">
            {experience.length === 0 && <Missing>work experience</Missing>}
            {experience.map((job) => (
              <article className="job" key={job.slug} data-reveal>
                <p>{job.period}</p>
                <div>
                  <h3>{job.title}</h3>
                  {job.place && <p>{job.place}</p>}
                  <ul className="points">{job.duties.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section skills">
        <div className="wrap" data-reveal>
          <h2>Skills</h2>
          <dl className="skill-groups">
            {skills.groups.map((g) => <div key={g.name}><dt>{g.name}</dt><dd>{g.skills}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 data-reveal>Education and qualifications</h2>
          <div className="records">
            {groups.map(([name, kinds]) => {
              const items = certificates.filter((c) => kinds.includes(c.kind));
              return items.length > 0 && (
                <div key={name} data-reveal>
                  <h3>{name}</h3>
                  <ul>{items.map((item) => <Record key={item.slug} item={item} />)}</ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ContactBand />
    </>
  );
}
