import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import ProjectArt from '../components/ProjectArt.jsx';
import Status from '../components/Status.jsx';
import { projects } from '../content.js';

const CATEGORIES = ['Finance', 'Software', 'AI Agents'];
const STATUSES = ['Completed', 'In progress', 'Coming soon'];

const searchable = (p) =>
  [p.title, p.summary, ...p.points, ...p.tools, ...p.categories, p.status].join(' ').toLowerCase();

function Filter({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="filter">
      <legend>{legend}</legend>
      <div>
        {['', ...options].map((o) => (
          <label key={o}>
            <input type="radio" name={name} checked={value === o} onChange={() => onChange(o)} />
            <span>{o || 'All'}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Projects() {
  const [params, setParams] = useSearchParams();
  // The ready-made HTML has no filters, so apply those in the address after loading.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const get = (key) => (ready && params.get(key)) || '';
  const q = get('q'), category = get('category'), status = get('status');

  const set = (key, value) =>
    setParams((old) => {
      const next = new URLSearchParams(old);
      value ? next.set(key, value) : next.delete(key);
      return next;
    }, { replace: true, preventScrollReset: true });
  const clear = () => setParams({}, { replace: true, preventScrollReset: true });

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = projects.filter(
    (p) =>
      (!category || p.categories.includes(category)) &&
      (!status || p.status === status) &&
      words.every((w) => searchable(p).includes(w)),
  );

  return (
    <div className="wrap projects-page">
      <h1>Projects</h1>
      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="search">
          <span>Search</span>
          <input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Try depreciation or bank" />
        </label>
        <Filter legend="Category" name="category" options={CATEGORIES} value={category} onChange={(v) => set('category', v)} />
        <Filter legend="Status" name="status" options={STATUSES} value={status} onChange={(v) => set('status', v)} />
      </form>
      <p className="count" role="status">
        {found.length === 1 ? '1 project' : `${found.length} projects`}
      </p>
      <ul className="project-rows">
        {found.map((p, i) => (
          <li className="project in" key={p.slug} style={{ '--row': i }}>
            <ProjectArt kind={p.art} name={p.slug} image={p.cover} />
            <div>
              <h2><Link to={`/projects/${p.slug}/`} viewTransition>{p.title}</Link></h2>
              <p>{p.summary}</p>
              <p className="project-meta"><Status value={p.status} /><span>{p.categories.join(', ')}</span></p>
            </div>
          </li>
        ))}
      </ul>
      {found.length === 0 && (
        <div className="nothing">
          <p>No project matches this search and these filters.</p>
          <button className="button" type="button" onClick={clear}>Show all projects</button>
        </div>
      )}
    </div>
  );
}
