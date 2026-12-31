// Turns every page into a ready-made HTML file, so search engines and
// LinkedIn/Facebook can read it without running JavaScript.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { render, routePaths, headFor, site } from '../dist-ssr/entry-server.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const template = await readFile('dist/index.html', 'utf8');

async function page(path, file) {
  const { title, description, type = 'website', image } = headFor(path);
  const url = site.siteUrl + path;
  const head = `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${site.siteUrl}${esc(image || '/og.png')}" />
    <meta name="twitter:card" content="summary_large_image" />`;
  const app = await render(path);
  const html = template.replace('<!--head-->', () => head).replace('<!--app-->', () => app);
  await mkdir(`dist/${file}`.replace(/\/[^/]*$/, ''), { recursive: true });
  await writeFile(`dist/${file}`, html);
}

await Promise.all([
  ...routePaths.map((p) => page(p, `${p.slice(1)}index.html`)),
  page('/404/', '404.html'),
]);
await rm('dist-ssr', { recursive: true });
console.log(`Pre-rendered ${routePaths.length + 1} pages`);
