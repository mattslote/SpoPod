import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Working domain. Change this (and src/data/site.json "url") once the real domain is chosen.
export default defineConfig({
  site: 'https://spopod.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !/\/404$/.test(page) })],
});
