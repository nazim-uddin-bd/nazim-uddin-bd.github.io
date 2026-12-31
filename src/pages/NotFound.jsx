import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="soon">
      <div className="wrap">
        <h1>Page not found</h1>
        <p>This address does not exist on the site.</p>
        <Link className="button" to="/" viewTransition>Back to Home</Link>
      </div>
    </section>
  );
}
