import { Link } from 'react-router';

export default function Soon({ title, phase }) {
  return (
    <section className="soon">
      <div className="wrap">
        <h1>{title}</h1>
        <p>{phase ? `This page will be built in Phase ${phase}.` : 'This address does not exist on the site.'}</p>
        <Link className="button" to="/" viewTransition>Back to Home</Link>
      </div>
    </section>
  );
}
