#!/usr/bin/env node
/**
 * Build the presentation decks, each as a self-contained folder:
 *
 *   /summary  the sales deck
 *   /report   the post-sales service report (checklist + slides)
 *
 *   public/<deck>/
 *     index.html   the page
 *     deck.css     all styles, with the two fonts embedded
 *     deck.js      the deck (React + GSAP), one plain script
 *     favicon.svg
 *     img/         3D pictures (Microsoft Fluent Emoji, MIT) + their licence
 *
 * Every reference is relative and nothing is loaded from outside the folder, so
 * each deck works on the website (visiosolutions.net/summary/, /report/), uploaded on its
 * own to any host, or opened straight from disk by double-clicking index.html.
 *
 * Next.js copies public/ into the build, so `next build` and the static export
 * both ship it. Runs automatically before `npm run build`, `npm run dev` and
 * `npm run build:static`; run it alone with `npm run build:decks`.
 */
import { build, transform } from 'esbuild';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
process.chdir(root);

/** Load a TypeScript module (bundled in memory) and return its exports. */
async function importTs(entry) {
  const result = await build({
    absWorkingDir: root,
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

// Latin range used by the Fontsource "latin" subsets.
const latinRange =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

/** @font-face with the font file embedded, so it loads even from disk. */
function embeddedFont(family, weights, file) {
  const data = readFileSync(require.resolve(file)).toString('base64');
  return `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weights};src:url(data:font/woff2;base64,${data}) format('woff2');unicode-range:${latinRange};}`;
}

/** Fonts, site tokens and Tailwind utilities shared by every deck. */
async function sharedCss() {
  const fonts = [
    embeddedFont(
      'Inter Variable',
      '100 900',
      '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
    ),
    embeddedFont(
      'Plus Jakarta Sans Variable',
      '200 800',
      '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
    ),
  ].join('\n');
  const standalone = `
:root{--font-inter:'Inter Variable';--font-display:'Plus Jakarta Sans Variable';}
html,body{background:#f7f9fc;}
body{margin:0;font-family:var(--font-inter),system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}
.noscript{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:2rem;color:#0f172a;text-align:center;}
`;
  const globals = readFileSync(join(root, 'src', 'app', 'globals.css'), 'utf8');
  const result = await postcss([
    tailwindcss({ config: join(root, 'scripts', 'decks', 'tailwind.config.ts') }),
    autoprefixer,
  ]).process(`${fonts}\n${globals}\n${standalone}`, {
    from: join(root, 'src', 'app', 'globals.css'),
  });
  return result.css;
}

async function buildDeck({ name, entry, title, description }, baseCss) {
  const outDir = join(root, 'public', name);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // 1. Script: the deck, bundled into one classic script. (A module script
  //    would be blocked when the page is opened from disk.)
  await build({
    absWorkingDir: root,
    entryPoints: [entry],
    bundle: true,
    minify: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    outfile: join(outDir, 'deck.js'),
    define: {
      'process.env.NODE_ENV': '"production"',
      // Read by @/content/company (the logo); the deck links to the live site.
      'process.env.NEXT_PUBLIC_SITE_URL': '"https://visiosolutions.net"',
    },
    alias: { 'next/link': './scripts/decks/link-shim.tsx' },
    legalComments: 'eof',
    logLevel: 'warning',
  });
  // esbuild writes the deck's CSS module next to the script.
  const moduleCss = readFileSync(join(outDir, 'deck.css'), 'utf8');

  // 2. Styles: shared tokens/utilities/fonts, then the deck's module styles.
  const css = (await transform(`${baseCss}\n${moduleCss}`, { loader: 'css', minify: true })).code;
  writeFileSync(join(outDir, 'deck.css'), css, 'utf8');
  const js = readFileSync(join(outDir, 'deck.js'), 'utf8');

  // 3. Favicon and pictures (Microsoft Fluent Emoji 3D, MIT, with licence).
  copyFileSync(join(root, 'src', 'app', 'icon.svg'), join(outDir, 'favicon.svg'));
  const emojiSrc = join(root, 'scripts', 'decks', 'emoji');
  const imgDir = join(outDir, 'img');
  mkdirSync(imgDir);
  for (const file of readdirSync(emojiSrc)) {
    const target = file === 'LICENSE.txt' ? 'LICENSE-fluent-emoji.txt' : file;
    copyFileSync(join(emojiSrc, file), join(imgDir, target));
  }

  // 4. Page. Relative links only; ?v= busts caches whenever a file changes.
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta name="robots" content="noindex, nofollow" />
<meta name="theme-color" content="#f7f9fc" />
<link rel="icon" href="favicon.svg" type="image/svg+xml" />
<link rel="stylesheet" href="deck.css?v=${hash(css)}" />
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<div id="deck-root"></div>
<noscript><p class="noscript">This presentation needs JavaScript. Please turn it on and reload the page.</p></noscript>
<script src="deck.js?v=${hash(js)}" defer></script>
</body>
</html>
`;
  writeFileSync(join(outDir, 'index.html'), html, 'utf8');

  // 5. Guards: the folder must not depend on anything outside itself.
  const files = readdirSync(outDir).sort();
  const expected = ['deck.css', 'deck.js', 'favicon.svg', 'img', 'index.html'];
  if (JSON.stringify(files) !== JSON.stringify(expected)) {
    throw new Error(`Unexpected files in public/${name}: ${files.join(', ')}`);
  }
  for (const [file, text] of [
    ['index.html', html],
    ['deck.css', css],
  ]) {
    if (/\/_next\/|url\(\s*['"]?\/(?!\/)/.test(text)) {
      throw new Error(`${name}/${file} references a path outside the folder`);
    }
  }
  if (/navision/i.test(html + css + js)) {
    throw new Error(`The ${name} deck mentions the source brand`);
  }
  // There is no Node `process` in the browser: every env read must be inlined.
  const envReads = js.match(/process\.env\.[A-Z_]+/g);
  if (envReads) {
    throw new Error(
      `${name}/deck.js reads environment variables at runtime: ${envReads.join(', ')}`,
    );
  }

  const kb = (text) => `${(Buffer.byteLength(text) / 1024).toFixed(0)} kB`;
  console.log(
    `✅ public/${name}/ ready — index.html ${kb(html)}, deck.css ${kb(css)}, deck.js ${kb(js)}`,
  );
}

async function main() {
  console.log('▶ Building the presentation decks…');
  const summary = await importTs('src/content/summary.ts');
  const report = await importTs('src/content/report.ts');
  const decks = [
    {
      name: 'summary',
      entry: 'scripts/decks/summary.tsx',
      title: `${summary.deckBrand.full} — ${summary.deckTitle}`,
      description: summary.deckDescription,
    },
    {
      name: 'report',
      entry: 'scripts/decks/report.tsx',
      title: report.reportTitle,
      description: report.reportDescription,
    },
  ];
  const baseCss = await sharedCss();
  for (const deck of decks) await buildDeck(deck, baseCss);
}

main().catch((error) => {
  console.error('✗ Building the presentation decks failed:', error);
  process.exit(1);
});
