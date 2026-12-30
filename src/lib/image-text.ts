// Text for the generated images, with bundled fonts so the result does not depend on the machine.
import sharp from 'sharp';

export const SERIF = { font: 'PT Serif Bold', fontfile: 'src/assets/og/PTSerif-Bold.ttf' };
export const MONO = { font: 'IBM Plex Mono Medium', fontfile: 'src/assets/og/IBMPlexMono-Medium.ttf' };

interface Options {
  /** Lines wrap at this width. */
  width?: number;
  align?: 'left' | 'centre';
  /** Extra space between lines, relative to the font size. */
  leading?: number;
  strike?: boolean;
}

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export async function renderText(
  content: string,
  face: typeof SERIF,
  size: number,
  color: string,
  { width, align = 'left', leading = 0.35, strike = false }: Options = {},
) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}"${strike ? ' strikethrough="true"' : ''}>${escape(content)}</span>`,
      font: `${face.font} ${size}`,
      fontfile: face.fontfile,
      ...(width && { width }),
      align,
      rgba: true,
      dpi: 72,
      spacing: Math.round(size * leading),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

/** One line, made smaller if it would be wider than the given width. */
export async function renderLine(content: string, face: typeof SERIF, size: number, color: string, width: number, strike = false) {
  const line = await renderText(content, face, size, color, { strike });
  return line.width <= width ? line : renderText(content, face, Math.floor((size * width) / line.width), color, { strike });
}
