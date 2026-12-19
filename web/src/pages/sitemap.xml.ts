import type { APIRoute } from 'astro';
import { catalog, project, sitePath } from '../lib/catalog';

export const GET: APIRoute = () => {
  const origin = (project.origin ?? 'https://skill.buct.dev').replace(/\/+$/u, '');
  const paths = ['/', '/guide/', '/contribute/', '/about/', ...catalog.skills.map(({ name }) => `/skills/${name}/`)];
  const urls = paths.map((path) => `  <url><loc>${origin}${sitePath(path)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
