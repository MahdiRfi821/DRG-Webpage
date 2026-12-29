// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

// Production address of the website. Override with SITE_URL / SITE_BASE in .env if it ever changes.
const PRODUCTION_URL = 'https://sina.sharif.edu';
const PRODUCTION_BASE = '/~dolatshahi/';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const isDevServer = process.argv[2] === 'dev';

const site = (env.SITE_URL || process.env.SITE_URL || PRODUCTION_URL).trim();
// `npm run dev` serves from http://localhost:4321/ for convenience; build and preview use the real base path.
const base = isDevServer ? '/' : (env.SITE_BASE || process.env.SITE_BASE || PRODUCTION_BASE).trim();

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
