import { SITE_NAME, SITE_URL, TAGLINE } from '../config.mjs';
import { cases, publishedOn, SINS } from '../lib/cases';

const MAX_ITEMS = 30;

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const fullUrl = (path: string) => new URL(path, SITE_URL).href;

export function GET() {
  // Ordered by the day a case was added, so a new entry about an old event still shows up first.
  const latest = cases.toSorted((a, b) => publishedOn(b).localeCompare(publishedOn(a))).slice(0, MAX_ITEMS);

  const items = latest.map((item) => {
    const url = fullUrl(`/case/${item.slug}`);
    const image = fullUrl(`/og/${item.slug}.png`);
    const names = item.alternatives.map((alt) => alt.name).join(', ');
    const description = names ? `${item.summary}\n\nAlternatives: ${names}` : item.summary;
    // length="0" is the RSS convention for "size not stated".
    return `    <item>
      <title>${escape(`${item.name} (${SINS[item.sin].label})`)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(publishedOn(item)).toUTCString()}</pubDate>
      <description>${escape(description)}</description>
      <enclosure url="${image}" length="0" type="image/png"/>
      <media:content url="${image}" medium="image" type="image/png" width="1200" height="630"/>
    </item>`;
  });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${fullUrl('/')}</link>
    <description>${escape(TAGLINE)}</description>
    <language>en</language>
    <atom:link href="${fullUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`);
}
