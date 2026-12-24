import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Items marked "Hide from the website" are emptied here, so their text never reaches the site files.
const dropHidden = {
  name: 'drop-hidden-content',
  enforce: 'pre',
  transform(code, id) {
    if (/\/content\/\w+\/[^/]+\.json$/.test(id.split('?')[0]) && JSON.parse(code).hidden) return { code: '{}', map: null };
  },
};

export default defineConfig({
  plugins: [dropHidden, react()],
  server: { port: 5190, strictPort: true },
  preview: { port: 5191, strictPort: true },
});
