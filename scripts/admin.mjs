// Local editor for cases.json and the radar. Run with: npm run admin
// Listens on this computer only and is never part of the Astro build.
import { readFile, rename, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, SINS, TAGS, validateCase } from '../src/data/schema.mjs';
import { analyze, fetchNews, getLlm, markSeen } from './radar.mjs';

const PORT = 4399;
const HOSTS = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
const PAGE = new URL('./admin.html', import.meta.url);
const CASES_FILE = new URL('../src/data/cases.json', import.meta.url);

try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
  // No .env file: everything works except AI analysis.
}

/** An error whose message is meant for the person using the page. */
class UserError extends Error {
  constructor(problems, status = 400) {
    super(problems.join('\n'));
    this.problems = problems;
    this.status = status;
  }
}

const readCases = async () => JSON.parse(await readFile(CASES_FILE, 'utf8'));

/** Writes newest first, through a temporary file so a crash cannot leave half a file. */
async function writeCases(cases) {
  const sorted = cases.toSorted((a, b) => b.date.localeCompare(a.date));
  const temporary = new URL('./cases.json.tmp', CASES_FILE);
  await writeFile(temporary, `${JSON.stringify(sorted, null, 2)}\n`);
  await rename(temporary, CASES_FILE);
  return sorted;
}

/** Keeps known fields only, in a fixed order, and leaves out empty optional ones. */
function clean(input, { added, updated } = {}) {
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  const alternatives = (Array.isArray(input?.alternatives) ? input.alternatives : [])
    .map((alt) => ({
      name: text(alt?.name),
      tag: text(alt?.tag),
      note: text(alt?.note),
      url: text(alt?.url),
      ...(alt?.sponsored === true && { sponsored: true }),
    }))
    .filter((alt) => alt.name || alt.note || alt.url);
  const priceBefore = text(input?.priceBefore);
  const priceAfter = text(input?.priceAfter);
  const details = text(input?.details);
  return {
    slug: text(input?.slug),
    name: text(input?.name),
    company: text(input?.company),
    category: text(input?.category),
    sin: text(input?.sin),
    date: text(input?.date),
    ...(added && { added }),
    ...(updated && { updated }),
    ...(priceBefore && { priceBefore }),
    ...(priceAfter && { priceAfter }),
    summary: text(input?.summary),
    ...(details && { details }),
    sourceUrl: text(input?.sourceUrl),
    alternatives,
  };
}

let news = []; // the last fetched headlines, used by the AI analysis

const routes = {
  'GET /api/state': async () => ({
    cases: await readCases(),
    hasAi: Boolean(getLlm()),
    options: { categories: CATEGORIES, sins: SINS, tags: TAGS },
  }),

  // originalSlug is null for a new case, or the slug being edited.
  'POST /api/save': async ({ originalSlug, item }) => {
    const cases = await readCases();
    const index = originalSlug === null ? -1 : cases.findIndex(({ slug }) => slug === originalSlug);
    if (originalSlug !== null && index === -1) {
      throw new UserError(['Ova stavka više nije u cases.json. Osveži stranicu.'], 409);
    }
    // The day a case was added is set once. The day it was updated changes only if the content does.
    const today = new Date().toISOString().slice(0, 10);
    let next = clean(item, index === -1 ? { added: today } : cases[index]);
    if (index !== -1 && JSON.stringify(next) !== JSON.stringify(cases[index])) next = clean(item, { ...cases[index], updated: today });
    const problems = validateCase(next);
    if (cases.some(({ slug }, i) => slug === next.slug && i !== index)) problems.push('slug is already in use');
    if (problems.length) throw new UserError([...new Set(problems)]);
    if (index === -1) cases.unshift(next);
    else cases[index] = next;
    return { cases: await writeCases(cases), slug: next.slug };
  },

  'POST /api/delete': async ({ slug }) => {
    const cases = await readCases();
    const rest = cases.filter((item) => item.slug !== slug);
    if (rest.length === cases.length) throw new UserError(['Ova stavka više nije u cases.json. Osveži stranicu.'], 409);
    return { cases: await writeCases(rest) };
  },

  'POST /api/news': async () => {
    const result = await fetchNews();
    news = result.items.toSorted((a, b) => b.time - a.time);
    return { items: news, failed: result.failed };
  },

  'POST /api/hide': async ({ url }) => {
    if (!news.some((item) => item.url === url)) throw new UserError(['Nepoznat naslov. Povuci vesti ponovo.']);
    await markSeen([url]);
    news = news.filter((item) => item.url !== url);
    return {};
  },

  'POST /api/analyze': async () => {
    if (!getLlm()) throw new UserError(['Upiši ANTHROPIC_API_KEY ili GEMINI_API_KEY u .env i ponovo pokreni admin.']);
    return { found: await analyze(news) };
  },
};

async function readBody(request) {
  let body = '';
  for await (const chunk of request.setEncoding('utf8')) {
    body += chunk;
    if (body.length > 1_000_000) throw new UserError(['Zahtev je prevelik.'], 413);
  }
  return JSON.parse(body);
}

/** Stops other websites open in the same browser from reading or changing files through this server. */
function isTrusted({ method, headers }) {
  if (!HOSTS.includes(headers.host)) return false;
  if (method === 'GET') return true;
  return HOSTS.some((host) => headers.origin === `http://${host}`) && headers['content-type'] === 'application/json';
}

// One request at a time, so two saves can never overwrite each other.
let queue = Promise.resolve();

const server = createServer(async (request, response) => {
  const send = (status, body, type = 'application/json') => {
    response.writeHead(status, {
      'Content-Type': `${type}; charset=utf-8`,
      'Content-Security-Policy': "default-src 'self' 'unsafe-inline'; img-src data:; frame-ancestors 'none'",
      'Cache-Control': 'no-store',
    });
    response.end(type === 'application/json' ? JSON.stringify(body) : body);
  };
  try {
    if (!isTrusted(request)) return send(403, { problems: ['Forbidden'] });
    if (request.method === 'GET' && request.url === '/') return send(200, await readFile(PAGE), 'text/html');
    const route = routes[`${request.method} ${request.url}`];
    if (!route) return send(404, { problems: ['Not found'] });
    const body = request.method === 'POST' ? await readBody(request) : undefined;
    const result = queue.then(() => route(body));
    queue = result.catch(() => {});
    send(200, await result);
  } catch (error) {
    if (!(error instanceof UserError)) console.error(error);
    send(error.status ?? 500, { problems: error.problems ?? [error.message] });
  }
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Is the admin already running?` : error.message);
  process.exitCode = 1;
});
server.listen(PORT, '127.0.0.1', () => console.log(`Admin: http://localhost:${PORT}  (Ctrl+C to stop)`));
