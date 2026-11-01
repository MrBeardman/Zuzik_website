// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // TODO (Honza): the real domain once the site goes to Hostinger.
  site: 'https://www.zuzanavlastnikova.cz',
  trailingSlash: 'always',
  // Pages are pre-rendered to static HTML; only /api/* runs on the Node server (the questionnaire).
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  build: { inlineStylesheets: 'always', format: 'directory' },
  compressHTML: true,
  security: { checkOrigin: false },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'cs', locales: { cs: 'cs-CZ', en: 'en-US' } },
      filter: (page) => !page.includes('/api/'),
    }),
  ],
});
