// Single source of truth for the shape of cases.json.
// Used by the site build (bad data fails the build) and by scripts/radar.mjs.
export const CATEGORIES = ['software', 'streaming', 'gaming', 'hardware', 'cloud', 'other'];
export const SINS = ['killed', 'price-hike', 'paywalled', 'enshittified'];
export const TAGS = ['Open Source', 'One-Time Buy', 'Fair Pricing', 'Self-Hosted'];

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isUrl = (value) => isText(value) && /^https?:\/\//.test(value) && URL.canParse(value);
const isDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

/** Returns a list of problems; an empty list means the case is valid. */
export function validateCase(item) {
  const problems = [];
  const check = (ok, message) => ok || problems.push(message);

  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug), 'slug must be lowercase and url-safe');
  for (const key of ['name', 'company', 'summary']) check(isText(item[key]), `${key} is required`);
  for (const key of ['priceBefore', 'priceAfter', 'details']) {
    check(item[key] === undefined || isText(item[key]), `${key} must be text or left out`);
  }
  check(CATEGORIES.includes(item.category), `category must be one of: ${CATEGORIES.join(', ')}`);
  check(SINS.includes(item.sin), `sin must be one of: ${SINS.join(', ')}`);
  check(isDate(item.date), 'date must be a real YYYY-MM-DD date');
  for (const key of ['added', 'updated']) {
    check(item[key] === undefined || isDate(item[key]), `${key} must be a real YYYY-MM-DD date or left out`);
  }
  check(isUrl(item.sourceUrl), 'sourceUrl must be a full http(s) URL');
  check(Array.isArray(item.alternatives), 'alternatives must be an array');
  for (const alt of Array.isArray(item.alternatives) ? item.alternatives : []) {
    check(isText(alt.name) && isText(alt.note), 'every alternative needs a name and a note');
    check(TAGS.includes(alt.tag), `alternative tag must be one of: ${TAGS.join(', ')}`);
    check(isUrl(alt.url), 'alternative url must be a full http(s) URL');
    check([undefined, true, false].includes(alt.sponsored), 'alternative sponsored must be true or false');
  }
  return problems;
}
