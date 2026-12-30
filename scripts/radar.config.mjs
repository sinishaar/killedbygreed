// Everything you are likely to tweak lives here.
export default {
  // Three days, so nothing is lost when GitHub delays or skips scheduled runs.
  // The overlap is harmless: seen.json filters out anything already processed.
  lookbackHours: 72,

  hackerNewsQueries: [
    'sunsetting',
    'shutting down',
    'discontinuing',
    'price increase',
    'paywall',
    'subscription',
    'enshittification',
  ],

  // allPosts: true skips the keyword filter, for feeds that are on-topic by nature.
  feeds: [
    { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
    { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
    { name: '9to5Google', url: 'https://9to5google.com/feed/' },
    { name: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
    { name: 'PC Gamer', url: 'https://www.pcgamer.com/rss/' },
    // Reddit shut down its RSS feeds in November 2026, so this is the Lemmy community instead.
    { name: 'c/enshittification', url: 'https://lemmy.world/feeds/c/enshittification.xml?sort=New', allPosts: true },
  ],

  // Applied to feed headlines and excerpts before anything is sent to the LLM.
  keywords:
    /sunset(s|ting)?\b|shut(s|ting)?[ -]?down|shutter(s|ed|ing)\b|discontinu|end(s|ed|ing)? (of )?(support|service)|kill(s|ed|ing)? off|(price|cost)s? (hike|increase|jump|rise)|(rais|hik|increas)(e|es|ed|ing) (its |the |their )?(\w+ )?(price|cost|fee)|more expensive|paywall|subscription|no longer (free|available|support|work)|free (tier|plan)|enshittif|brick(s|ed|ing)\b|delist/i,

  // Most headlines sent to the LLM in one run.
  maxItems: 200,

  models: {
    anthropic: 'claude-haiku-5-5',
    gemini: 'gemini-3.5-flash-lite',
  },
};
