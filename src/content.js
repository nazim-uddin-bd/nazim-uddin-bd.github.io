// All text lives in /content and is edited in the admin panel (see .pages.yml).
// The admin panel removes a field when it is cleared, so every field gets a default here.
import siteData from '../content/site.json';
import skillsData from '../content/skills.json';

const text = (v) => (v == null ? '' : String(v).trim());
const list = (v) => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);

const entries = (files) =>
  Object.entries(files)
    .map(([path, data]) => ({ ...data, slug: path.split('/').pop().replace('.json', '') }))
    .filter((x) => text(x.title) && !x.hidden);

const siteFields = ['name', 'tagline', 'siteUrl', 'yearsOfExperience', 'experienceAreas', 'profile', 'photo', 'linkedin',
  'github', 'whatsapp', 'email', 'phone', 'bookingUrl', 'formUrl', 'cvFile'];
export const site = {
  ...Object.fromEntries(siteFields.map((k) => [k, text(siteData[k])])),
  positioning: list(siteData.positioning),
};

export const skills = {
  finance: list(skillsData.finance),
  technology: list(skillsData.technology),
  groups: (Array.isArray(skillsData.groups) ? skillsData.groups : [])
    .map((g) => ({ name: text(g?.name), skills: text(g?.skills) })).filter((g) => g.name && g.skills),
};

const position = (x) => (Number.isFinite(x.order) ? x.order : Infinity);
export const experience = entries(import.meta.glob('../content/experience/*.json', { eager: true, import: 'default' }))
  .map((x) => ({ slug: x.slug, title: text(x.title), place: text(x.place), period: text(x.period), duties: list(x.duties), order: position(x) }))
  .sort((a, b) => (a.order === b.order ? a.title.localeCompare(b.title) : a.order - b.order));

export const certificates = entries(import.meta.glob('../content/certificates/*.json', { eager: true, import: 'default' }))
  .map((c) => Object.fromEntries(['slug', 'title', 'kind', 'organisation', 'year', 'details', 'link', 'image'].map((k) => [k, text(c[k])])))
  .sort((a, b) => b.year.localeCompare(a.year) || a.title.localeCompare(b.title));

export const projects = entries(import.meta.glob('../content/projects/*.json', { eager: true, import: 'default' }))
  .map((p) => ({
    ...Object.fromEntries(['slug', 'title', 'summary', 'status', 'problem', 'solution', 'result', 'role', 'art', 'cover', 'video', 'demo']
      .map((k) => [k, text(p[k])])),
    points: list(p.points),
    categories: list(p.categories),
    tools: list(p.tools),
    screenshots: (Array.isArray(p.screenshots) ? p.screenshots : [])
      .filter((s) => s?.image).map((s) => ({ image: s.image, caption: text(s.caption) })),
    featured: Boolean(p.featured),
    order: position(p),
  }))
  .sort((a, b) => (a.order === b.order ? a.title.localeCompare(b.title) : a.order - b.order));

const fill = (s) => s.replaceAll('{years}', `${site.yearsOfExperience}+`).replaceAll('{areas}', site.experienceAreas);
export const faqs = entries(import.meta.glob('../content/faqs/*.json', { eager: true, import: 'default' }))
  .map((f) => ({ title: text(f.title), answer: fill(text(f.answer)), words: list(f.words), buttons: list(f.buttons), suggested: Boolean(f.suggested), order: position(f) }))
  .filter((f) => f.answer)
  .sort((a, b) => (a.order === b.order ? a.title.localeCompare(b.title) : a.order - b.order));

export const articles = entries(import.meta.glob('../content/articles/*.json', { eager: true, import: 'default' }))
  .map((a) => ({ slug: a.slug, title: text(a.title), date: text(a.date), summary: text(a.summary), image: text(a.image), body: text(a.body) }))
  .sort((a, b) => b.date.localeCompare(a.date));

export const formatDate = (iso) =>
  /^\d{4}-\d{2}-\d{2}/.test(iso)
    ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : iso;
