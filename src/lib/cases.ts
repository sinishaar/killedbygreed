import { execSync } from 'node:child_process';
import { statSync } from 'node:fs';
import data from '../data/cases.json';
import { validateCase } from '../data/schema.mjs';

export type Sin = 'killed' | 'price-hike' | 'paywalled' | 'enshittified';

export interface Alternative {
  name: string;
  tag: 'Open Source' | 'One-Time Buy' | 'Fair Pricing' | 'Self-Hosted';
  note: string;
  url: string;
  /** Set to true only for paid or affiliate links. */
  sponsored?: boolean;
}

export interface Case {
  slug: string;
  name: string;
  company: string;
  category: 'software' | 'streaming' | 'gaming' | 'hardware' | 'cloud' | 'other';
  sin: Sin;
  date: string;
  priceBefore?: string;
  priceAfter?: string;
  summary: string;
  sourceUrl: string;
  alternatives: Alternative[];
}

// Class names are written out in full so Tailwind can find them.
export const SINS: Record<Sin, { label: string; emoji: string; hex: string; text: string; badge: string }> = {
  killed: { label: 'Killed', emoji: '💀', hex: '#F87171', text: 'text-killed', badge: 'border-killed/40 bg-killed/10 text-killed' },
  'price-hike': { label: 'Price Hike', emoji: '💸', hex: '#FB923C', text: 'text-hike', badge: 'border-hike/40 bg-hike/10 text-hike' },
  paywalled: { label: 'Paywalled', emoji: '🔒', hex: '#C084FC', text: 'text-paywalled', badge: 'border-paywalled/40 bg-paywalled/10 text-paywalled' },
  enshittified: { label: 'Enshittified', emoji: '💩', hex: '#FACC15', text: 'text-enshittified', badge: 'border-enshittified/40 bg-enshittified/10 text-enshittified' },
};

const problems = data.flatMap((item, i) => validateCase(item).map((p) => `#${i + 1} ${item.slug}: ${p}`));
const slugs = data.map((item) => item.slug);
problems.push(...slugs.filter((s, i) => slugs.indexOf(s) !== i).map((s) => `duplicate slug: ${s}`));
if (problems.length) throw new Error(`Invalid src/data/cases.json\n  ${problems.join('\n  ')}`);

/** All cases, newest first. */
export const cases = (data as Case[]).toSorted((a, b) => b.date.localeCompare(a.date));

/** Date of the last commit that touched cases.json; file date when there is no git history. */
export function lastUpdated(): string {
  const file = 'src/data/cases.json';
  try {
    const date = execSync(`git log -1 --format=%cs -- ${file}`, { stdio: ['ignore', 'pipe', 'ignore'] });
    if (date.length) return date.toString().trim();
  } catch {}
  return statSync(file).mtime.toISOString().slice(0, 10);
}
