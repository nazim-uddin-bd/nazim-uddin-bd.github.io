import { Link, useParams } from 'react-router';
import ProjectArt, { artTheme } from '../components/ProjectArt.jsx';
import Missing from '../components/Missing.jsx';
import Status from '../components/Status.jsx';
import Soon from './Soon.jsx';
import { projects } from '../content.js';
import { demos } from '../demos/index.js';

function Video({ url, title }) {
  const youtube = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return youtube ? (
    <iframe src={`https://www.youtube-nocookie.com/embed/${youtube}`} title={`Video: ${title}`} loading="lazy" allowFullScreen />
  ) : (
    <video src={url} controls preload="metadata" aria-label={`Video: ${title}`} />
  );
}

export default function Project() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) return <Soon title="Page not found" />;

  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const theme = artTheme(p.art);
  const planned = p.status === 'Coming soon';
  const Demo = demos[slug];

  return (
    <article key={slug}>
      <header className={`project-hero${theme.dark ? ' dark' : ''}`} style={{ background: theme.background }}>
        <div className="wrap project in">
          <div className="hero-text">
            <Link className="back" to="/projects/" viewTransition>All projects</Link>
            <h1>{p.title}</h1>
            <p>{p.summary}</p>
            {Demo && !planned && <a className={`button${theme.dark ? ' quiet' : ''}`} href="#demo">Try the live demo</a>}
          </div>
          <ProjectArt kind={p.art} name={p.slug} image={p.cover} />
        </div>
      </header>

      <div className="wrap project-body">
        <div className="story">
          <section data-reveal><h2>The problem</h2><p>{p.problem || <Missing>the problem</Missing>}</p></section>
          <section data-reveal>
            <h2>The solution</h2>
            <p>{p.solution || <Missing>the solution</Missing>}</p>
            {p.points.length > 0 && <ul className="points">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>}
          </section>
          <section data-reveal><h2>The result</h2><p>{p.result || <Missing>the result</Missing>}</p></section>
        </div>
        <dl className="facts" data-reveal>
          <div><dt>Status</dt><dd><Status value={p.status} /></dd></div>
          <div><dt>Category</dt><dd>{p.categories.join(', ')}</dd></div>
          {!planned && <div><dt>Tools used</dt><dd>{p.tools.length ? p.tools.join(', ') : <Missing>tools used</Missing>}</dd></div>}
          {!planned && <div><dt>My role</dt><dd>{p.role || <Missing>your role</Missing>}</dd></div>}
        </dl>
      </div>

      {!planned && (
        <div className="wrap media">
          <section id="demo" data-reveal>
            <h2>Live demo</h2>
            {Demo ? <Demo /> : p.demo ? <a className="button" href={p.demo}>Open the demo</a> : <p>A small demo with sample data will be added in Phase 4.</p>}
          </section>
          <section data-reveal>
            <h2>Screenshots</h2>
            {p.screenshots.length ? (
              <div className="shots">
                {p.screenshots.map((s) => (
                  <figure key={s.image}><img src={s.image} alt={s.caption} loading="lazy" /><figcaption>{s.caption}</figcaption></figure>
                ))}
              </div>
            ) : <p><Missing>screenshots with sample data</Missing></p>}
          </section>
          <section data-reveal>
            <h2>Video</h2>
            {p.video ? <Video url={p.video} title={p.title} /> : <p><Missing>video with sample data</Missing></p>}
          </section>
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
