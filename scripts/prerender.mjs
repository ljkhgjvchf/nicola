// Runs after `vite build` + `vite build --ssr`. Writes one static HTML file per SPA route into
// dist/prerender/, which vercel.json rewrites to. Unknown slugs then get a real 404.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://www.convertleads.xyz';
const template = fs.readFileSync('dist/index.html', 'utf8');
const { render, pages, heroSrcSet } = await import(path.resolve('dist-ssr/entry-server.js'));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const HEAD = /<!--seo-head-->[\s\S]*<!--\/seo-head-->/;
if (!HEAD.test(template) || !template.includes('<div id="root"></div>')) throw new Error('index.html is missing the seo-head markers or #root');

for (const p of pages) {
  const head = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<link rel="canonical" href="${SITE}${p.url}" />`,
    `<meta property="og:type" content="${p.type}" />`,
    `<meta property="og:site_name" content="Convertleads" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:url" content="${SITE}${p.url}" />`,
    `<meta property="og:image" content="${esc(p.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    // Case study hero = LCP image: fetch it before the CSS/JS chain finds it.
    ...(p.image.startsWith(`${SITE}/case-study-img/`)
      ? [`<link rel="preload" as="image" imagesrcset="${heroSrcSet(p.image.slice(SITE.length))}" imagesizes="100vw" fetchpriority="high" />`]
      : []),
    ...p.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  const html = template
    .replace(HEAD, head)
    .replace('<div id="root"></div>', `<div id="root">${render(p.url)}</div>`);
  const out = path.join('dist/prerender', `${p.url}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('prerendered', p.url, '→', out);
}
