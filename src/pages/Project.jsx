import { Link, useParams } from 'react-router';
import ProjectArt from '../components/ProjectArt.jsx';
import Status from '../components/Status.jsx';
import NotFound from './NotFound.jsx';
import { projects } from '../content.js';
import { demos } from '../demos/index.js';
import Demo from '../demos/Demo.jsx';

function Video({ url, title }) {
  const youtube = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return youtube ? (
    <iframe src={`https://www.youtube-nocookie.com/embed/${youtube}`} title={`Video: ${title}`} loading="lazy" allowFullScreen />
  ) : (
    <video src={url} poster={url.replace(/\.mp4$/, '.webp')} controls playsInline preload="none" aria-label={`Video: ${title}`} />
  );
}

export default function Project() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) return <NotFound />;

  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const planned = p.status === 'Coming soon';
  const hasDemo = Boolean(demos[slug]);

  return (
    <article key={slug}>
      <header className="project-hero">
        <div className="wrap project in">
          <div className="hero-text">
            <Link className="back" to="/projects/" viewTransition>All projects</Link>
            <h1>{p.title}</h1>
            <p>{p.summary}</p>
            {hasDemo && !planned && <a className="button" href="#demo">Try the live demo</a>}
          </div>
          <ProjectArt kind={p.art} name={p.slug} image={p.cover} />
        </div>
      </header>

      <div className="wrap project-body">
        <div className="story">
          {p.problem && <section data-reveal><h2>The problem</h2><p>{p.problem}</p></section>}
          {(p.solution || p.points.length > 0) && (
            <section data-reveal>
              <h2>The solution</h2>
              {p.solution && <p>{p.solution}</p>}
              {p.points.length > 0 && <ul className="points">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>}
            </section>
          )}
          {p.result && <section data-reveal><h2>The result</h2><p>{p.result}</p></section>}
        </div>
        <dl className="facts" data-reveal>
          {p.status && <div><dt>Status</dt><dd><Status value={p.status} /></dd></div>}
          <div><dt>Category</dt><dd>{p.categories.join(', ')}</dd></div>
          {!planned && p.tools.length > 0 && <div><dt>Tools used</dt><dd>{p.tools.join(', ')}</dd></div>}
          {!planned && p.role && <div><dt>My role</dt><dd>{p.role}</dd></div>}
        </dl>
      </div>

      {!planned && (hasDemo || p.demo || p.screenshots.length > 0 || p.video) && (
        <div className="wrap media">
          {(hasDemo || p.demo) && (
            <section id="demo" data-reveal>
              <h2>Live demo</h2>
              {hasDemo ? <Demo slug={slug} /> : <a className="button" href={p.demo}>Open the demo</a>}
            </section>
          )}
          {p.screenshots.length > 0 && (
            <section data-reveal>
              <h2>Screenshots</h2>
              <div className="shots">
                {p.screenshots.map((s) => (
                  <figure key={s.image}><img src={s.image} alt={s.caption} loading="lazy" /><figcaption>{s.caption}</figcaption></figure>
                ))}
              </div>
            </section>
          )}
          {p.video && <section data-reveal><h2>Video</h2><Video url={p.video} title={p.title} /></section>}
        </div>
      )}

      <nav className="next-project" aria-label="Next project">
        <div className="wrap">
          <Link to={`/projects/${next.slug}/`} viewTransition>
            <span>Next project</span>
            <strong>{next.title}</strong>
          </Link>
        </div>
      </nav>
    </article>
  );
}
