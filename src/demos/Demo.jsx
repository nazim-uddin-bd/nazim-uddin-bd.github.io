import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { demos } from './index.js';

const parts = Object.fromEntries(Object.entries(demos).map(([slug, load]) => [slug, lazy(load)]));

// Downloads a demo only when the visitor is getting near it, so project pages open quickly.
export default function Demo({ slug }) {
  const [near, setNear] = useState(false);
  const place = useRef(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px' });
    watch.observe(place.current);
    return () => watch.disconnect();
  }, []);
  const Part = parts[slug];
  return (
    <div ref={place} className={near ? undefined : 'demo-wait'}>
      {near && <Suspense fallback={<div className="demo-wait"><p>Loading the demo</p></div>}><Part /></Suspense>}
    </div>
  );
}
