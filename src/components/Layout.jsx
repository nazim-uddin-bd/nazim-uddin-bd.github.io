import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import Logo from './Logo.jsx';
import Missing from './Missing.jsx';
import ChatButton from './ChatButton.jsx';
import { site } from '../content.js';
import { headFor } from '../head.js';

const nav = [
  ['/projects/', 'Projects'],
  ['/about/', 'About and CV'],
  ['/blog/', 'Blog'],
  ['/contact/', 'Contact'],
];

function useReveal(pathname) {
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            seen.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, [pathname]);
}

export default function Layout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useReveal(pathname);
  useEffect(() => {
    setOpen(false);
    document.title = headFor(pathname).title;
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap header-row">
          <Link className="brand" to="/" viewTransition aria-label={`${site.name}, home`}>
            <Logo />
            <span>{site.name}</span>
          </Link>
          <button
            className="menu-button"
            type="button"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="site-nav" className={open ? 'open' : ''} aria-label="Main">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} viewTransition>{label}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-row">
          <p>{site.name}, Bangladesh</p>
          <p className="footer-links">
            {site.linkedin ? <a href={site.linkedin}>LinkedIn</a> : <Missing>LinkedIn link</Missing>}
            {site.github ? <a href={site.github}>GitHub</a> : <Missing>GitHub link</Missing>}
          </p>
        </div>
      </footer>
      <ChatButton />
      <ScrollRestoration />
    </>
  );
}
