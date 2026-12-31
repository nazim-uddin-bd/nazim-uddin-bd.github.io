import { lazy, Suspense, useEffect, useState } from 'react';

const Monolith = lazy(() => import('./Monolith.jsx'));

// A light picture appears at once. The moving 3D version replaces it when the page has finished
// loading, and only on devices with a graphics card that can draw it.
export default function Sculpture() {
  const [start, setStart] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
    let timer;
    const later = () => { timer = setTimeout(() => setStart(true), 800); };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener('load', later); };
  }, []);
  return (
    <>
      <picture>
        <source media="(max-width: 900px)" srcSet="/hero-small.webp" />
        <img className={`sculpture${ready ? ' gone' : ''}`} src="/hero.webp" alt="" width="1200" height="1200" fetchPriority="high" />
      </picture>
      {start && <Suspense fallback={null}><Monolith ready={() => setReady(true)} /></Suspense>}
    </>
  );
}
