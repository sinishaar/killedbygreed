// The gravestone mark on a 32x32 grid. public/favicon.svg uses the same shapes.
// The dollar sign is cut out of the stone, so whatever is behind it shows through.
export const STONE =
  'M6 27V12a10 10 0 0 1 20 0v15zM14.95 7.84H17.05V9.41C18.84 9.7 20.16 10.75 20.34 12.46H17.89Q17.71 11.83 17.05 11.59V14C19.5 14.53 20.66 15.54 20.66 17.57C20.66 19.53 19.25 20.89 17.05 21.25V22.96H14.95V21.25C12.81 20.89 11.27 19.36 11.27 17.29H13.83Q13.93 18.41 14.95 18.83V16C12.78 15.54 11.59 14.77 11.59 12.95C11.59 11.23 12.99 9.7 14.95 9.41zM14.95 11.59C13.9 11.97 13.9 13.2 14.95 13.54zM17.05 16.55V18.83C18.27 18.45 18.27 17.08 17.05 16.55z';
export const GROUND = 'M2 29h28v2H2z';
export const GROUND_COLOR = '#F87171';

/** Standalone SVG, used on the share images. */
export const logoSvg = (size: number, color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><path fill="${color}" fill-rule="evenodd" d="${STONE}"/><path fill="${GROUND_COLOR}" d="${GROUND}"/></svg>`;
