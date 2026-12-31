import { Link, useNavigate, useParams } from 'react-router';
import ContactBand from '../components/ContactBand.jsx';
import NotFound from './NotFound.jsx';
import { articles, formatDate, site } from '../content.js';

export default function Article() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const index = articles.findIndex((a) => a.slug === slug);
  if (index < 0) return <NotFound />;

  const a = articles[index];
  const older = articles[index + 1];
  const address = encodeURIComponent(`${site.siteUrl}/blog/${slug}/`);
  // Links inside the article text are plain HTML, so open pages of this website without a full reload.
  const follow = (e) => {
    const href = e.target.closest('a')?.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('/files/') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    navigate(href, { viewTransition: true });
  };

  return (
    <>
      <article className="post" key={slug}>
        <header>
          <Link className="back" to="/blog/" viewTransition>All articles</Link>
          <h1>{a.title}</h1>
          <p>{site.name}, <time dateTime={a.date.slice(0, 10)}>{formatDate(a.date)}</time></p>
        </header>
        {a.image && <img className="post-image" src={a.image} alt="" />}
        {/* Written by the site owner and converted from Markdown during the build (see vite.config.js). */}
        <div className="post-body" onClick={follow} dangerouslySetInnerHTML={{ __html: a.body }} />
        <footer>
          <p>Share this article</p>
          <a className="button quiet" href={`https://www.linkedin.com/sharing/share-offsite/?url=${address}`} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="button quiet" href={`https://www.facebook.com/sharer/sharer.php?u=${address}`} target="_blank" rel="noreferrer">Facebook</a>
        </footer>
        {older && <p className="post-next">Read next: <Link to={`/blog/${older.slug}/`} viewTransition>{older.title}</Link></p>}
      </article>
      <ContactBand />
    </>
  );
}
