import { site, projects, articles } from './content.js';

const pages = {
  '/': {
    title: `${site.name} | ${site.positioning.join(', ')}`,
    description: `${site.name} builds finance automation, business software and AI agents in Bangladesh. ${site.tagline}`,
  },
  '/projects/': { title: `Projects | ${site.name}`, description: `Finance software, dashboards and AI agents by ${site.name}. Search by name or filter by category and status.` },
  '/about/': { title: `About and CV | ${site.name}`, description: `Experience, skills and qualifications of ${site.name}, a finance and tax professional in Bangladesh who builds finance systems and AI agents. Download the CV.` },
  '/blog/': { title: `Blog | ${site.name}`, description: 'Articles on finance, automation and AI agents.' },
  '/contact/': { title: `Contact | ${site.name}`, description: `Contact ${site.name} in Bangladesh about a finance role, finance automation or AI agents. Use WhatsApp, email, phone or the message form.` },
};
for (const p of projects) {
  pages[`/projects/${p.slug}/`] = { title: `${p.title} | ${site.name}`, description: p.summary };
}
for (const a of articles) {
  pages[`/blog/${a.slug}/`] = { title: `${a.title} | ${site.name}`, description: a.summary, type: 'article', image: a.image };
}

export const routePaths = Object.keys(pages);
export const headFor = (path) =>
  pages[path.endsWith('/') ? path : `${path}/`] ?? { title: `Page not found | ${site.name}`, description: '' };
