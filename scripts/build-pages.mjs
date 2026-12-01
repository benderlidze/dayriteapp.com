// Generates the article pages (public/<slug>/index.html), public/votd.json, public/sitemap.xml and scripts/data/schedule.json.
// Run: node scripts/build-pages.mjs [--date YYYY-MM-DD]   (default = today)
// Only pages with publishOn <= date are written (verse pages drip 15/day after the launch batch, see lib.mjs).
// Homepage public/index.html is hand-written. Static pages: scripts/pages/{christmas,widgets,alternative}.mjs;
// generated: verses.mjs (verse pages), topics.mjs (topic pages), votd.mjs (verse of the day + months).
// To deploy a drip day: node scripts/build-pages.mjs && npx wrangler deploy
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import widgets from './pages/widgets.mjs';
import alternative from './pages/alternative.mjs';
import christmas from './pages/christmas.mjs';
import { makeVersePages } from './pages/verses.mjs';
import { makeTopicPages } from './pages/topics.mjs';
import { makeVotdPages, monthSlug, monthName } from './pages/votd.mjs';
import { loadData, SITE, APP, longDate } from './lib.mjs';

const argDate = process.argv.includes('--date') ? process.argv[process.argv.indexOf('--date') + 1] : null;
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const DATE = argDate || today;
const root = new URL('../public/', import.meta.url);

const data = loadData();
const ctx = { ...data, date: DATE, monthSlug, monthName };
const votd = makeVotdPages(ctx);
const STATIC = [christmas, widgets, alternative].map((p) => ({ ...p, publishOn: p.published }));
const PAGES = [...STATIC, ...votd.pages, ...makeTopicPages(ctx), ...makeVersePages(ctx)].filter((p) => p.publishOn <= DATE);
const HUBS = [['Christmas verses', '/christmas-bible-verses/'], ['Verse of the day', '/verse-of-the-day/'], ['Topics', '/bible-verses-about/'], ['Bible verses', '/verse/'], ['Widget apps', '/best-bible-verse-widget-apps/']];

// Apple glyph path is reused from the homepage so the badge stays identical
const home = readFileSync(new URL('index.html', root), 'utf8');
const glyph = home.match(/<a class="appstore"[^>]*>\s*(<svg[^>]*>.*?<\/svg>)/s)[1];

import { esc } from './lib.mjs';
const badge = (label = 'Download on the App Store') =>
  `<a class="appstore" href="${APP}" aria-label="${esc(label)}">${glyph}<span><small>Download on the</small><b>App Store</b></span></a>`;

const cta = (title, text) =>
  `<aside class="cta"><h2>${title}</h2><p>${text}</p>${badge()}</aside>`;

const layout = (p) => {
  const url = `${SITE}/${p.slug}/`;
  const related = p.related || [...STATIC.filter((x) => x.slug !== p.slug).map((x) => ({ href: `/${x.slug}/`, label: x.h1 })), { href: '/verse-of-the-day/', label: 'Bible verse of the day' }, { href: '/bible-verses-about/', label: 'Bible verses by topic' }];
  const crumbList = p.crumbs || [['DayRite', '/'], [p.navLabel, null]];
  const article = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: p.h1, description: p.description, inLanguage: 'en',
    datePublished: p.published, dateModified: p.modified,
    mainEntityOfPage: url, image: `${SITE}/assets/logo.png`,
    author: { '@type': 'Organization', name: 'KMH Apps', url: SITE + '/' },
    publisher: { '@type': 'Organization', name: 'KMH Apps', logo: { '@type': 'ImageObject', url: `${SITE}/assets/logo.png` } },
  };
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbList.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: href ? SITE + href : url })),
  };
  const navLinks = HUBS.slice(0, 4).map(([l, h]) => `<a href="${h}">${esc(l)}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#FBF1E1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="DayRite">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${SITE}/assets/logo.png">
<meta name="twitter:card" content="summary">
<meta name="apple-itunes-app" content="app-id=6797309661">
<link rel="icon" href="/assets/logo.png">
<link rel="apple-touch-icon" href="/assets/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/page.css">
<script type="application/ld+json">
${JSON.stringify(article)}
</script>
<script type="application/ld+json">
${JSON.stringify(crumbs)}
</script>
</head>
<body>
<header class="top">
  <div class="wrap">
    <nav class="main">
      <a class="brand" href="/"><img src="/assets/logo.png" alt="" width="40" height="40"><span>DayRite</span></a>
      <div class="nav-links">${navLinks}<a class="btn btn-dark" href="${APP}">Get the app</a></div>
    </nav>
    <div class="crumbs">${crumbList.map(([n, h]) => (h ? `<a href="${h}">${esc(n)}</a>` : esc(n))).join('<span>/</span>')}</div>
  </div>
</header>
<main>
<article>
  <div class="eyebrow">${esc(p.eyebrow)}</div>
  <h1>${p.h1Html || esc(p.h1)}</h1>
  <p class="byline">By the DayRite team · Updated ${p.modifiedLabel || longDate(p.modified)}</p>
${p.body({ cta, badge, APP })}
  <nav class="more" aria-label="More from DayRite">
    <h2>More from DayRite</h2>
    <ul>
      ${related.map((x) => `<li><a href="${x.href}">${esc(x.label)}</a></li>`).join('\n      ')}
      <li><a href="/">DayRite: Daily Bible Verse, one verse a day on a tear-off calendar page</a></li>
    </ul>
  </nav>
</article>
</main>
<footer>
  <div class="wrap">
    <span>© 2026 KMH Apps · <a href="/">DayRite: Daily Bible Verse</a></span>
    <span class="links">${HUBS.map(([l, h]) => `<a href="${h}">${esc(l)}</a>`).join('')}</span>
    <span>Scripture quotations from the Berean Standard Bible (BSB), public domain.</span>
  </div>
</footer>
</body>
</html>
`;
};

let problems = 0;
// clean generated folders so pages that are not released yet never linger from an earlier build
for (const d of ['verse', 'verse-of-the-day', 'bible-verses-about']) rmSync(new URL(`${d}/`, root), { recursive: true, force: true });
for (const t of data.topics) rmSync(new URL(`${t.slug}/`, root), { recursive: true, force: true });
for (const p of PAGES) {
  const words = (p.answerText || '').split(/\s+/).filter(Boolean).length;
  const checks = [[p.title.length <= 60, `title ${p.title.length} > 60`], [p.description.length <= 155, `description ${p.description.length} > 155`]];
  if (p.answerText) checks.push([words <= 50, `quick answer ${words} words > 50`]);
  for (const [ok, msg] of checks) if (!ok) { console.error(`WARN ${p.slug}: ${msg}`); problems++; }
  mkdirSync(new URL(`${p.slug}/`, root), { recursive: true });
  writeFileSync(new URL(`${p.slug}/index.html`, root), layout(p));
}
writeFileSync(new URL('votd.json', root), JSON.stringify(votd.votdJson));
writeFileSync(new URL('./data/schedule.json', import.meta.url), JSON.stringify(data.schedule, null, 1));

const urls = [{ loc: `${SITE}/`, lastmod: '2026-12-01' }, ...PAGES.map((p) => ({ loc: `${SITE}/${p.slug}/`, lastmod: p.modified }))];
const sitemapRows = urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`);
writeFileSync(new URL('sitemap.xml', root),
  ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...sitemapRows, '</urlset>', ''].join('\n'));
const verses = PAGES.filter((p) => p.slug.startsWith('verse/') && p.slug !== 'verse').length;
console.log(`date ${DATE}: ${PAGES.length} pages (${verses} verse pages, ${data.topics.length} topics), sitemap ${urls.length} urls` + (problems ? `, ${problems} warnings` : ''));
