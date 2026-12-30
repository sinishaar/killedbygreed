// Renders a 1080x1350 image per case for social media posts. No page loads these;
// they are linked by hand as /social/{slug}.jpg.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { SITE_URL } from '../../config.mjs';
import { cases, SINS, type Case } from '../../lib/cases';
import { MONO, renderLine, renderText, SERIF } from '../../lib/image-text';

// Where the empty gravestone sits in the background picture.
const STONE = { center: 530, top: 262, bottom: 1064, width: 600 };
const PLINTH_TOP = 1134;

const INK = '#EDEDF0';
const MUTED = '#9A9AA6';
const ESCAPE = '#34D399';

const background = await sharp('src/assets/social/graveyard.jpg').png().toBuffer();

export const getStaticPaths = () => cases.map((item) => ({ params: { slug: item.slug }, props: item }));

const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s+["'A-Z0-9]|$)/)?.[0] ?? text;

export const GET: APIRoute<Case> = async ({ props: item }) => {
  const { label, hex } = SINS[item.sin];
  const { width } = STONE;
  const month = new Date(item.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const longestWord = Math.max(...item.name.split(' ').map((word) => word.length));
  const nameSize = Math.min(item.name.length > 14 ? 76 : 96, Math.floor(width / (longestWord * 0.6)));
  const story = firstSentence(item.summary);
  const centered = { width, align: 'centre' } as const;

  // Each block with the space below it.
  const blocks = [
    { ...(await renderLine(`${label} · ${month}`.toUpperCase(), MONO, 26, hex, 430)), gap: 44 },
    { ...(await renderText(item.name, SERIF, nameSize, INK, { ...centered, leading: 0.04 })), gap: 46 },
    ...(item.priceBefore ? [{ ...(await renderLine(item.priceBefore, MONO, 44, MUTED, width, true)), gap: 22 }] : []),
    { ...(await renderLine(item.priceAfter ?? label.toUpperCase(), SERIF, 118, hex, width)), gap: 48 },
    { ...(await renderText(story, MONO, story.length > 120 ? 27 : 30, '#D0D0D8', { ...centered, leading: 0.3 })), gap: 44 },
  ];
  if (item.alternatives.length) {
    const names = item.alternatives.map((alt) => alt.name).join(' · ');
    blocks.push(
      { ...(await renderLine('ESCAPE TO', MONO, 22, MUTED, width)), gap: 16 },
      { ...(await renderText(names, SERIF, 40, ESCAPE, { ...centered, leading: 0.1 })), gap: 0 },
    );
  }

  // Short cases get a little more air, long ones less, and the whole text is centered on the stone.
  const room = STONE.bottom - STONE.top;
  const text = blocks.reduce((sum, block) => sum + block.height, 0);
  const gaps = blocks.reduce((sum, block) => sum + block.gap, 0);
  const stretch = Math.min(1.35, (room - text) / gaps);
  if (stretch < 0.5) throw new Error(`The text for "${item.slug}" does not fit on the social image. Shorten its first sentence.`);

  let top = STONE.top + (room - text - gaps * stretch) / 2;
  const layers = blocks.map((block) => {
    const layer = { input: block.input, left: Math.round(STONE.center - block.width / 2), top: Math.round(top) };
    top += block.height + block.gap * stretch;
    return layer;
  });
  const site = await renderLine(new URL(SITE_URL).host, MONO, 30, INK, width);
  layers.push({ input: site.input, left: Math.round(STONE.center - site.width / 2), top: PLINTH_TOP });

  const jpg = await sharp(background).composite(layers).jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
