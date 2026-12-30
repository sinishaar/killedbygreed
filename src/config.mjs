// Edit the defaults here, or override them with environment variables at build time.
export const SITE_URL = process.env.SITE_URL || 'https://killedbygreed.com';
export const GITHUB_REPO = process.env.GITHUB_REPO || 'https://github.com/sinishaar/killedbygreed';

/** False until GITHUB_REPO above is filled in. */
export const HAS_REPO = !GITHUB_REPO.includes('YOUR-');

/** No page can have been published before this day. */
export const LAUNCH_DATE = '2026-12-29';

export const SITE_NAME = 'Killed by Greed';
export const TAGLINE =
  'Tracking products killed, paywalled, price-gouged, or enshittified — and where to escape.';
/** Shown in search results only. Keep it between 120 and 155 characters. */
export const HOME_DESCRIPTION =
  'An obituary for products killed, paywalled, price-hiked, or enshittified by corporate greed — with open-source and fair-priced alternatives for each.';
/** Official profiles, shown in the footer and in structured data. */
export const SOCIALS = [
  { name: 'X', url: 'https://x.com/killedbygreed_' },
  { name: 'Bluesky', url: 'https://bsky.app/profile/killedbygreed.com' },
  { name: 'Facebook', url: 'https://www.facebook.com/killedbygreedcom' },
];
export const SUBMIT_URL = `${GITHUB_REPO}/issues/new?template=submit-case.yml`;
