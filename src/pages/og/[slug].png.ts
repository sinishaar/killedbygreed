// Renders a 1200x630 share image per page at build time.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { TAGLINE } from '../../config.mjs';
import { cases, SINS } from '../../lib/cases';
import { MONO, renderText, SERIF } from '../../lib/image-text';
import { logoSvg } from '../../lib/logo';

interface Card {
  label: string;
  color: string;
  title: string;
  detail: string;
  body: string;
}

const HOME_TITLE = 'KILLED BY GREED';
const WIDTH = { width: 1040 };

export function getStaticPaths() {
  const home: Card = {
    label: `${cases.length} cases on file`,
    color: SINS.killed.hex,
    title: HOME_TITLE,
    detail: '',
    body: TAGLINE,
  };
  return [
    { params: { slug: 'index' }, props: home },
    ...cases.map((item) => ({
      params: { slug: item.slug },
      props: {
        label: `${SINS[item.sin].label}  ${item.date}`,
        color: SINS[item.sin].hex,
        title: item.name,
        detail: [item.priceBefore, item.priceAfter].filter(Boolean).join(' → ') || item.company,
        body: item.summary,
      } satisfies Card,
    })),
  ];
}

/** Keeps the body to four lines so it never runs into the footer. */
const clip = (text: string) => (text.length <= 240 ? text : `${text.slice(0, 240).replace(/\s+\S*$/, '')}…`);

export const GET: APIRoute<Card> = async ({ props }) => {
  const titleSize = Math.min(104, Math.floor(1040 / (props.title.length * 0.56)));
  const blocks = [
    { ...(await renderText(props.label, MONO, 30, props.color, WIDTH)), gap: 44 },
    { ...(await renderText(props.title, SERIF, titleSize, '#EDEDF0', WIDTH)), gap: 40 },
    ...(props.detail ? [{ ...(await renderText(props.detail, MONO, 40, props.color, WIDTH)), gap: 44 }] : []),
    { ...(await renderText(clip(props.body), MONO, 26, '#B6B6C0', WIDTH)), gap: 0 },
  ];

  let top = 80;
  const layers = blocks.map(({ input, height, gap }) => {
    const layer = { input, left: 80, top };
    top += height + gap;
    return layer;
  });
  const frame = `<svg width="1200" height="630">
    <rect width="1200" height="630" fill="#0A0A0D"/>
    <rect x="24.5" y="24.5" width="1151" height="581" fill="#121217" stroke="#23232B"/>
    <rect x="24" y="24" width="1152" height="6" fill="${props.color}"/>
  </svg>`;
  const mark = (size: number, color: string) => Buffer.from(logoSvg(size, color));
  if (props.title === HOME_TITLE) {
    layers.push({ input: mark(180, '#EDEDF0'), left: 80, top: 385 });
  } else {
    const { input } = await renderText(HOME_TITLE, SERIF, 26, '#8A8A96', WIDTH);
    layers.push({ input: mark(40, '#8A8A96'), left: 80, top: 538 }, { input, left: 134, top: 550 });
  }

  const png = await sharp(Buffer.from(frame)).composite(layers).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
