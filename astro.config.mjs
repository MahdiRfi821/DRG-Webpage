
// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const PRODUCTION_URL = 'https://sina.sharif.edu';
const PRODUCTION_BASE = '/~dolatshahi/';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const isDevServer = process.argv[2] === 'dev';

const site = (env.SITE_URL || process.env.SITE_URL || PRODUCTION_URL).trim();

const base = isDevServer
  ? '/'
  : (env.SITE_BASE || process.env.SITE_BASE || PRODUCTION_BASE).trim();

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
