// The gravestone mark on a 32x32 grid. public/favicon.svg uses the same shapes.
// The cross is cut out of the stone, so whatever is behind it shows through.
export const STONE =
  'M6 27V12a10 10 0 0 1 20 0v15zM14.5 8v4h-4v3h4v8h3v-8h4v-3h-4V8z';
export const GROUND = 'M2 29h28v2H2z';
export const GROUND_COLOR = '#F87171';

/** Standalone SVG, used on the share images. */
export const logoSvg = (size: number, color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><path fill="${color}" fill-rule="evenodd" d="${STONE}"/><path fill="${GROUND_COLOR}" d="${GROUND}"/></svg>`;
