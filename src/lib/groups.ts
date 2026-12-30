import { SITE_NAME } from '../config.mjs';
import { cases, SINS, type Case, type Sin } from './cases';

type Category = Case['category'];

interface Text {
  headline: string;
  /** Shown in search results only. Keep it between 120 and 155 characters. */
  description: string;
  intro: string;
}

export interface Group extends Text {
  label: string;
  path: string;
  /** At most 60 characters, or search engines cut it off. */
  title: string;
  items: Case[];
}

/** A category gets its own page once it has this many cases. */
const MIN_CASES = 4;

const SIN_PAGES: Record<Sin, Text & { label: string; path: string }> = {
  killed: {
    label: 'Killed',
    path: '/killed',
    headline: 'Discontinued Products and Services',
    description:
      'Products and services that companies shut down or switched off for good, with the date, a source you can check, and alternatives that still work.',
    intro: 'People used these every day. Then somebody checked a spreadsheet, and the servers went dark.',
  },
  'price-hike': {
    label: 'Price Hikes',
    path: '/price-hikes',
    headline: 'Price Hikes, Before and After',
    description:
      'Subscriptions and tools that got more expensive: the old price, the new price, the date it changed, a source, and cheaper or free alternatives.',
    intro: 'Same product, bigger bill. Every case shows what it cost before, what it costs after, and where to go instead.',
  },
  paywalled: {
    label: 'Paywalled',
    path: '/paywalled',
    headline: 'Paywalled: What Used to Be Free',
    description:
      'Free plans and features that were cut down or moved behind a paywall, with the date, a source for each case, and alternatives that cost less.',
    intro: 'It was free until enough people depended on it. These features and free plans now cost money or barely exist.',
  },
  enshittified: {
    label: 'Enshittified',
    path: '/enshittified',
    headline: 'Enshittified Products and Services',
    description:
      'Products made worse on purpose with ads, lock-in, or missing features, often after people had paid. Dates, sources, and better alternatives.',
    intro: 'Nothing broke. These products were made worse on purpose, usually through an update nobody asked for.',
  },
};

const CATEGORY_PAGES: Record<Category, Text> = {
  software: {
    headline: 'Software Killed, Paywalled or Ruined',
    description:
      'Apps and programs that were shut down, paywalled, or made worse by the companies behind them, with sources, dates, and open-source alternatives.',
    intro: 'Apps people relied on until the business model changed. Each one comes with a replacement worth installing.',
  },
  streaming: {
    headline: 'Streaming Price Hikes and New Ads',
    description:
      'Video and music streaming services that raised prices, added ads, or charged for old features, with before and after prices and alternatives.',
    intro: 'Streaming was supposed to be cheaper than cable and free of ads. Here is how that is going.',
  },
  gaming: {
    headline: 'Dead Games and Gaming Price Hikes',
    description:
      'Games and gaming services that were switched off or made more expensive, with dates, sources, and alternatives such as DRM-free stores.',
    intro: 'Paying for a game no longer means keeping it. These cases cover dead servers, new fees, and bigger subscriptions.',
  },
  hardware: {
    headline: 'Hardware Ruined After You Bought It',
    description:
      'Devices that got worse after the sale: remote shutdowns, ads, missing features, and rejected ink, each with a date, a source, and a way out.',
    intro: 'You paid for the device. The company kept the controls, and later it used them.',
  },
  cloud: {
    headline: 'Cloud Services Killed or Paywalled',
    description:
      'Cloud and developer services that cut free plans, started charging, or shut down, with sources and alternatives, some of which you can host.',
    intro: 'The cloud is somebody else’s computer, and somebody else’s pricing page. These are the services that proved it.',
  },
  other: {
    headline: 'More Products Killed by Greed',
    description:
      'Products that fit no other category but were still killed, paywalled, or made worse on purpose, with dates, sources, and better alternatives.',
    intro: 'Greed is not limited to one industry. These cases did not fit anywhere else.',
  },
};

const withTitle = (headline: string) => `${headline} | ${SITE_NAME}`;

export const sinGroups: Group[] = (Object.keys(SINS) as Sin[]).map((sin) => ({
  ...SIN_PAGES[sin],
  title: withTitle(SIN_PAGES[sin].headline),
  items: cases.filter((item) => item.sin === sin),
}));

export const categoryGroups: Group[] = (Object.keys(CATEGORY_PAGES) as Category[])
  .map((category) => ({
    ...CATEGORY_PAGES[category],
    label: `${category[0].toUpperCase()}${category.slice(1)}`,
    path: `/category/${category}`,
    title: withTitle(CATEGORY_PAGES[category].headline),
    items: cases.filter((item) => item.category === category),
  }))
  .filter(({ items }) => items.length >= MIN_CASES);

export const groups = [...sinGroups, ...categoryGroups];

export const sinPath = (sin: Sin) => SIN_PAGES[sin].path;

/** Undefined when the category is too small to have a page. */
export const categoryPath = (category: Category) =>
  categoryGroups.find(({ path }) => path === `/category/${category}`)?.path;
