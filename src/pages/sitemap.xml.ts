import { SITE_URL } from '../config.mjs';
import { cases } from '../lib/cases';
import { groups } from '../lib/groups';

export function GET() {
  const paths = [
    '/',
    ...groups.map((group) => group.path),
    '/about',
    '/privacy',
    ...cases.map((item) => `/case/${item.slug}`),
  ];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, SITE_URL).href}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
}
