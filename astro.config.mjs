import { realpathSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { HAS_REPO, SITE_URL } from './src/config.mjs';

if (!HAS_REPO) {
  console.warn('\n⚠  Set GITHUB_REPO in src/config.mjs, or "Submit a Case" will lead nowhere.\n');
}

export default defineConfig({
  // Windows terminals may open the project as d: instead of D:. Vite then treats the
  // same file as two different ones and silently drops the CSS, so use the canonical path.
  root: realpathSync.native('.'),
  site: SITE_URL,
  // Emits /case/slug.html, which Cloudflare Pages serves at /case/slug without a redirect.
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  vite: { plugins: [tailwindcss()] },
});
