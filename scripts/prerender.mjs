// Turns every page into a ready-made HTML file, so search engines and
// LinkedIn/Facebook can read it without running JavaScript.
import { readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';
import { render, routePaths, headFor, structuredFor, lastChanged, site } from '../dist-ssr/entry-server.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const template = await readFile('dist/index.html', 'utf8');
const font = (await readdir('dist/assets')).find((f) => /^anek-latin-latin-wght.*\.woff2$/.test(f));

async function page(path, file, listed = true) {
  const { title, description, type = 'website', image } = headFor(path);
  const url = site.siteUrl + path;
  const data = structuredFor(path);
  const head = [
    `<title>${esc(title)}</title>`,
    font && `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`,
    listed ? `<meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="${esc(site.name)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${site.siteUrl}${esc(image || '/og.png')}" />
    <meta name="twitter:card" content="summary_large_image" />` : '<meta name="robots" content="noindex" />',
    !image && listed && `<meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(`${site.name}. ${site.tagline}`)}" />`,
    data && `<script type="application/ld+json">${data}</script>`,
  ].filter(Boolean).join('\n    ');
  const app = await render(path);
  const html = template.replace('<!--head-->', () => head).replace('<!--app-->', () => app);
  await mkdir(`dist/${file}`.replace(/\/[^/]*$/, ''), { recursive: true });
  await writeFile(`dist/${file}`, html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routePaths.map((p) => `  <url><loc>${esc(site.siteUrl + p)}</loc>${lastChanged(p) ? `<lastmod>${lastChanged(p)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;

await Promise.all([
  ...routePaths.map((p) => page(p, `${p.slice(1)}index.html`)),
  page('/404/', '404.html', false),
  writeFile('dist/sitemap.xml', sitemap),
  writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}/sitemap.xml\n`),
]);
await rm('dist-ssr', { recursive: true });
console.log(`Pre-rendered ${routePaths.length + 1} pages`);
