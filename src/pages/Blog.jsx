import { Link } from 'react-router';
import { articles, formatDate } from '../content.js';

export default function Blog() {
  return (
    <div className="wrap blog">
      <h1>Blog</h1>
      <p className="blog-intro">Articles on finance, automation and AI agents.</p>
      {articles.length ? (
        <ul>
          {articles.map((a) => (
            <li key={a.slug}>
              <p>{formatDate(a.date)}</p>
              <div>
                <h2><Link to={`/blog/${a.slug}/`} viewTransition>{a.title}</Link></h2>
                <p>{a.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : <p>The first article is not published yet.</p>}
    </div>
  );
}
