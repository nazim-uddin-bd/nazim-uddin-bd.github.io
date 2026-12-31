import { site, projects, articles } from './content.js';

const pages = {
  '/': {
    title: `${site.name} | Finance Automation and AI Agent Builder in Bangladesh`,
    description: `${site.name} builds finance automation, business software and AI agents in Bangladesh (BD). See the projects, try the live demos and download the CV.`,
  },
  '/projects/': { title: `Finance Automation Projects | ${site.name}`, description: `Finance automation software, dashboards and AI agents by ${site.name}. Search by name or filter by category and status.` },
  '/about/': { title: `About and CV | ${site.name}`, description: `Experience, skills and qualifications of ${site.name}, a finance and tax professional in Bangladesh who builds finance systems and AI agents. Download the CV.` },
  '/blog/': { title: `Finance Automation Blog | ${site.name}`, description: `Articles by ${site.name} on finance automation, accounting and AI agents, written for finance teams in Bangladesh.` },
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
