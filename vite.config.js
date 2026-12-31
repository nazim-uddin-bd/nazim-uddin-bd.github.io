import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { Marked } from 'marked';

// Items marked "Hide from the website" are emptied here, so their text never reaches the site files.
const dropHidden = {
  name: 'drop-hidden-content',
  enforce: 'pre',
  transform(code, id) {
    if (/\/content\/\w+\/[^/]+\.json$/.test(id.split('?')[0]) && JSON.parse(code).hidden) return { code: '{}', map: null };
  },
};

// Articles are written in the admin panel as Markdown and turned into HTML here, so visitors do not
// download a converter. The page title is the only main heading, so "Heading 1" in the text becomes smaller.
const markdown = new Marked({
  walkTokens(token) {
    if (token.type === 'heading') token.depth = Math.min(Math.max(token.depth, 2), 4);
  },
  hooks: {
    postprocess: (html) => html
      .replaceAll('<table>', '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>').replaceAll('</table>', '</table></div>')
      .replaceAll('<img ', '<img loading="lazy" '),
  },
});
const articleText = {
  name: 'article-markdown',
  enforce: 'pre',
  transform(code, id) {
    if (!/\/content\/articles\/[^/]+\.json$/.test(id.split('?')[0])) return;
    const article = JSON.parse(code);
    if (article.body) return { code: JSON.stringify({ ...article, body: markdown.parse(article.body) }), map: null };
  },
};

export default defineConfig({
  plugins: [dropHidden, articleText, react()],
  server: { port: 5190, strictPort: true },
  preview: { port: 5191, strictPort: true },
});
