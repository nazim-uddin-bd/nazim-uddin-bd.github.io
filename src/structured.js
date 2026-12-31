// Extra information that search engines read. It is added to each page while the site is built.
import { site, skills, projects, articles } from './content.js';

const home = `${site.siteUrl}/`;
const person = {
  '@type': 'Person',
  '@id': `${home}#person`,
  name: site.name,
  url: home,
  jobTitle: site.positioning,
  description: site.profile || undefined,
  image: site.photo ? site.siteUrl + site.photo : undefined,
  sameAs: [site.linkedin, site.github].filter(Boolean),
  knowsAbout: [...skills.finance, ...skills.technology],
  address: { '@type': 'PostalAddress', addressCountry: 'BD' },
};
const website = { '@type': 'WebSite', '@id': `${home}#website`, url: home, name: site.name, inLanguage: 'en', publisher: { '@id': person['@id'] } };

const trail = (...steps) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...steps].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.siteUrl + path })),
});

export function structuredFor(path) {
  const project = projects.find((p) => path === `/projects/${p.slug}/`);
  const article = articles.find((a) => path === `/blog/${a.slug}/`);
  const parts =
    path === '/' ? [website, person]
    : path === '/about/' ? [{ '@type': 'ProfilePage', url: site.siteUrl + path, mainEntity: { '@id': person['@id'] } }, person, trail(['About and CV', path])]
    : project ? [trail(['Projects', '/projects/'], [project.title, path])]
    : article ? [{
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.summary,
        datePublished: article.date.slice(0, 10),
        image: site.siteUrl + (article.image || '/og.png'),
        mainEntityOfPage: site.siteUrl + path,
        inLanguage: 'en',
        author: { '@type': 'Person', '@id': person['@id'], name: site.name, url: home },
      }, trail(['Blog', '/blog/'], [article.title, path])]
    : [];
  // "<" is written as \u003c so that no text can end the script tag early.
  return parts.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': parts }).replace(/</g, '\\u003c') : '';
}

export const lastChanged = (path) => articles.find((a) => path === `/blog/${a.slug}/`)?.date.slice(0, 10);
