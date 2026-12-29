import type { APIRoute } from 'astro';

/** Generated at build time so the Sitemap line appears only when a site URL is configured. */
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (site) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    lines.push('', `Sitemap: ${new URL(`${base}/sitemap-index.xml`, site).href}`);
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
