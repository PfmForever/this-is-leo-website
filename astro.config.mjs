import { defineConfig } from 'astro/config';
import markdoc from '@astrojs/markdoc';

// This project only builds public, static pages. The local editor is separate.
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [markdoc()],
  vite: {
    server: { watch: { usePolling: process.env.CHOKIDAR_USEPOLLING === 'true', interval: 500 } },
  },
});
