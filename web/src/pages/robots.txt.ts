import type { APIRoute } from 'astro';
import { catalog, project } from '../lib/catalog';

export const GET: APIRoute = () => {
  const origin = (project.origin ?? 'https://skill.buct.dev').replace(/\/+$/u, '');
  const body = catalog.mode === 'preview'
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
