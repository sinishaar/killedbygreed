# Killed by Greed

A static obituary page for products that were killed, price-gouged, paywalled, or enshittified. Built with Astro and Tailwind CSS. No backend, no database.

## Brzi pregled komandi (srpski)

| Komanda | Šta radi |
| --- | --- |
| `npm run dev` | Pokreće sajt lokalno na http://localhost:4321 |
| `npm run admin` | Otvara lokalni admin na http://localhost:4399 za izmenu slučajeva i pregled vesti |
| `npm run build` | Proverava `cases.json` i pravi gotov sajt u `dist/` |
| `npm run radar:dry` | Povlači vesti i ispisuje ih, ne šalje ništa na Telegram |

Admin radi samo na tvom računaru i ne ulazi u `dist/`. Izmene upisuje pravo u `src/data/cases.json`, a na sajtu se vide tek kad ih pošalješ na GitHub (commit i push). Pre rada uradi `git pull`, jer radar svake noći menja `scripts/seen.json` na GitHub-u.

U tabu Radar vidiš samo naslove koje noćni radar još nije obradio. Za AI analizu kopiraj `.env.example` u `.env` i upiši jedan API ključ.

## Run locally

Needs Node.js 22.12 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # output in dist/
```

## Add or edit a case

Run `npm run admin`, or edit `src/data/cases.json` by hand, then commit and push. The build checks every entry and stops with a clear message if something is wrong. The allowed categories, sins, and tags are in `src/data/schema.mjs`.

Add an optional `details` text for a longer story. It appears only on the case page, and a blank line (`\n\n` in JSON) starts a new paragraph.

List open-source and community alternatives first. Add `"sponsored": true` to an alternative only if its link is an affiliate or paid link. It then gets `rel="sponsored"`.

## Deploy to Cloudflare Pages

1. Set `GITHUB_REPO` in `src/config.mjs`. The "Submit a Case" button and the footer link depend on it.
2. Push the project to GitHub. The repository must be public so visitors can open issues.
3. In the Cloudflare dashboard, create a **Pages** project and connect the repository.
4. Use build command `npm run build` and output directory `dist`.
5. In the Pages project, open **Custom domains** and add `killedbygreed.com`.

Every push to the main branch deploys the site.

## Greed Radar

`.github/workflows/daily-radar.yml` runs `scripts/radar.mjs` every day at 03:00 UTC. It collects recent headlines, asks an LLM to pick real cases, and sends each one to Telegram with JSON ready to paste into `cases.json`. Nothing is published automatically. **Check the facts and links before pasting**, because the LLM only sees headlines and short excerpts.

### Setup

1. **Telegram bot:** message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the token.
2. **Chat ID:** send your bot any message, open `https://api.telegram.org/bot<TOKEN>/getUpdates`, and copy `message.chat.id`.
3. **LLM key:** create one in the [Claude Console](https://platform.claude.com) or [Google AI Studio](https://aistudio.google.com).
4. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add:

| Secret | Required |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Yes |
| `TELEGRAM_CHAT_ID` | Yes |
| `ANTHROPIC_API_KEY` | One of the two. Claude is used if both are set |
| `GEMINI_API_KEY` | One of the two |

5. Open **Actions → Daily Greed Radar → Run workflow** to test it.

### Run it locally

```sh
cp .env.example .env    # fill in your keys
npm run radar:dry       # prints results, sends nothing
npm run radar           # the real thing
```

Without an LLM key, the dry run lists the headlines that would be sent to the model.

Feeds, search terms, the keyword filter, and model names are in `scripts/radar.config.mjs`. Processed links are kept for 30 days in `scripts/seen.json`, which the workflow commits back to the repository.
