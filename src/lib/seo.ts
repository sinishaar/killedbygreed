import { SITE_NAME } from '../config.mjs';
import { SINS, type Case } from './cases';

// Search engines cut off anything longer.
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 155;
/** A shorter description wastes space, so then a cut sentence is better than a missing one. */
const MIN_DESCRIPTION = 110;

/** Cuts at the last whole word that fits and adds an ellipsis. */
function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const start = text.slice(0, max); // one character over the space left next to the ellipsis
  return `${start.slice(0, start.lastIndexOf(' ')).replace(/[\s,;:.–—-]+$/, '')}…`;
}

/** The most descriptive title that fits, without the site name. */
function caseHeadline({ name, sin, alternatives }: Case): string {
  const { label } = SINS[sin];
  const options = alternatives.length
    ? [`${name} (${label}): Clean Alternatives`, `${name} (${label}): Alternatives`, `${name} Alternatives`]
    : [`${name} (${label})`, name];
  const max = MAX_TITLE - ` | ${SITE_NAME}`.length;
  return options.find((option) => option.length <= max) ?? cutAtWord(name, max);
}

/** Alternatives first, then as much of the summary as fits, ending on a whole sentence if possible. */
function caseDescription({ name, summary, alternatives }: Case): string {
  const names = new Intl.ListFormat('en').format(alternatives.map((alt) => alt.name));
  const text = names ? `Alternatives to ${name}: ${names}. ${summary}` : summary;
  if (text.length <= MAX_DESCRIPTION) return text;
  const ends = [...text.matchAll(/[.!?](?=\s+["'A-Z0-9])/g)].map((match) => match.index + 1);
  const end = ends.findLast((index) => index <= MAX_DESCRIPTION) ?? 0;
  return end >= MIN_DESCRIPTION ? text.slice(0, end) : cutAtWord(text, MAX_DESCRIPTION);
}

export function caseSeo(item: Case) {
  const headline = caseHeadline(item);
  return { headline, title: `${headline} | ${SITE_NAME}`, description: caseDescription(item) };
}
