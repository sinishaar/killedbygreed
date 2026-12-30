# Killed by Greed

**[killedbygreed.com](https://killedbygreed.com)**

A static archive of products that were shut down, paywalled, made more expensive, or made worse on purpose, all in the name of corporate greed. Every case has a date, a source, and somewhere better to go: open-source and fairly priced alternatives.

## Contributing / Submit a Case

Anyone can add a case. **Every case needs a source we can check**, such as an official announcement or a news article. No source, no obituary.

### Option 1: Fill in the form

[Submit a case](https://github.com/sinishaar/killedbygreed/issues/new?template=submit-case.yml) through the GitHub issue form. No code needed.

### Option 2: Open a pull request

Add an entry to [`src/data/cases.json`](src/data/cases.json):

```json
{
  "slug": "disney-plus-premium",
  "name": "Disney+ Premium",
  "company": "Disney",
  "category": "streaming",
  "sin": "price-hike",
  "date": "2026-09-23",
  "added": "2026-12-29",
  "priceBefore": "$18.99/mo",
  "priceAfter": "$21.49/mo",
  "summary": "Disney has now raised prices every autumn since 2022. Ad-free streaming launched at $6.99 in 2019 and costs more than three times that today.",
  "sourceUrl": "https://www.fox5dc.com/news/disney-increase-monthly-subscription-price-disney-hulu",
  "alternatives": [
    {
      "name": "Jellyfin",
      "tag": "Self-Hosted",
      "note": "Host your own family movie library",
      "url": "https://jellyfin.org"
    }
  ]
}
```

- `sin` is `killed`, `price-hike`, `paywalled`, or `enshittified`. The allowed categories and tags are in [`src/data/schema.mjs`](src/data/schema.mjs).
- `date` is the day the change took effect. `added` is the day you add the case, and it decides the order in the [RSS feed](https://killedbygreed.com/rss.xml).
- `priceBefore`, `priceAfter`, and `details` (a longer story for the case page) are optional.
- Keep the summary to one or two factual sentences. Sarcasm is welcome, guesses are not.
- List open-source and community alternatives first, and tell us if you are affiliated with any of them.

Run `npm run build` before you open the pull request. It checks every entry and tells you what to fix.

Spotted a wrong date, price, or link? Corrections are just as welcome.

## Architecture / Local Development

- [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), built to static HTML
- Home page of about 17 KB gzipped
- Zero database, zero ads
- All cases live in one JSON file, checked on every build

You need Node.js 22.12 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # output in dist/
```

## License

The code is released under the [MIT License](LICENSE). The bundled fonts, IBM Plex Mono and PT Serif, are under the [SIL Open Font License 1.1](https://openfontlicense.org).

---

Some escape links may be affiliate links that help keep this site running. Alternatives are chosen on merit, not commission.
