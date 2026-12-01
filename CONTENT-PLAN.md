# DayRite site — SEO content plan (agreed 2026-11-30)

Site: https://dayriteapp.com (Cloudflare Worker `dayrite`, static files in `public/`, deploy `npx wrangler deploy`).
Data: `E:\bible-calendar\calendar365.tsv` (365 verses, BSB = public domain) + notes from the app ("on the back of the page": who wrote it, what they were going through, why it matters today).
Rules: BSB only; do NOT publish the 40 verses flagged `review_first` until Sergei decides; openbible.info topic→verse links are CC-BY → link to the source on the page; every page must have unique value (no thin mass pages).

## Launch rule (new domain, bought 2026-11-30)
Don't dump thousands of pages at once. Start with ~50–100 strong pages, then drip 10–20 new pages/day (Worker publishes by schedule, like drypage.app). sitemap.xml + robots.txt, add to Google Search Console + Bing Webmaster. Internal links: topic ↔ verse ↔ related verses ↔ verse of the day. Link pages from Threads / Pinterest / Tumblr / Bluesky posts.

## Content types (priority)
1. **Verse pages (365)** `/verse/philippians-4-13` — targets "<ref> meaning". Verse, note from the app, 3–5 related verses, downloadable/shareable page image, App Store badge.
2. **Topic pages** "Bible verses about anxiety / strength / hope / healing / grief / love / forgiveness / peace / fear / morning / sleep…" — 15–30 verses each with short notes + cards. Topics: app themes (calm, hope, gratitude, strength, faith, prayer, grace, people, work, home, character) + `E:\bible-calendar\topics.txt`.
3. **Verse of the day** `/verse-of-the-day` + date archive (query "verse of the day" ~87/100 Google Trends, steady).
4. **Occasions**: Christmas Bible verses (live before ~Dec 10!), New Year, Easter, Thanksgiving; verses for birthday cards, wedding, sympathy, graduation, new baby; morning verses, verses for sleep.
5. **Guides**: "How to put a Bible verse on your iPhone Lock Screen", "Best Bible verse widget apps" (compare page), "How to read the Bible daily when you're busy".
6. **Tools**: iPhone wallpaper with a verse (tear-off page style, download), random verse, printable verse cards PDF (also for Pinterest).

## Step 1 (start 2026-12-01)
- Christmas Bible verses page
- 15–20 main topic pages
- /verse-of-the-day + archive
- first 30–50 verse pages (best-known verses: Jeremiah 29:11, Philippians 4:13, Psalm 23, John 3:16…)
- sitemap.xml, robots.txt, GSC + Bing — DONE 2026-11-30 for GSC: Domain property sc-domain:dayriteapp.com (TXT google-site-verification in Cloudflare DNS — keep it), sitemap submitted (full URL). TODO: "Request indexing" for https://dayriteapp.com/ (quota exceeded on 11-30), add new pages to sitemap.xml. Bing Webmaster DONE 11-30 (imported from GSC, sitemap submitted). DNSSEC DONE 11-30 (Cloudflare signs, DS 2371/13/2 at Spaceship)
- then schedule the remaining verse pages at 10–20/day

## Status 2026-12-01 (built locally, NOT deployed, NOT committed)
- Page generator: `node scripts/build-pages.mjs` (templates in `scripts/pages/*.mjs`, shared CSS `public/assets/page.css`); rewrites `public/sitemap.xml` from the page list. BSB text for Christmas verses in `scripts/data/bsb-christmas.json` (extracted from E:\bible-calendar\bsb.xlsx, spot-checked against bible.helloao.org BSB).
- DONE (EN): `/christmas-bible-verses/` (25 verses, Dec 1–25), `/best-bible-verse-widget-apps/` (6 apps compared, competitor facts from App Store listings 12-01), `/bible-verse-of-the-day-app-alternative/` (#Bible / YouVersion alternative). Homepage: footer links + nav link to Christmas page. No review_first verse is used.
- TODO: deploy (`npx wrangler deploy`), then GSC "Request indexing" for the 3 new URLs + resubmit sitemap, Bing Webmaster sitemap ping; link the Christmas page from Threads/Pinterest posts; re-check competitor facts in ~3 months.

## Status 2026-12-01 (evening): Step 1 built locally on branch `content-step1`, NOT deployed
- Data: `python scripts/prepare-data.py` -> `scripts/data/app-verses.json` (365 app verses from `calendar365 (3).tsv` = app calendar, text/notes from Predictions.json, BSB context from bsb.xlsx; the 40 review_first verses are stored WITHOUT text/note, so they can never be published). NOTE: `public/verses.json` (homepage demo) is still built from the OLD `calendar365.tsv` (172 of 365 verses differ from the app); not touched.
- Generator: `node scripts/build-pages.mjs [--date YYYY-MM-DD]` (default today) writes only pages with publishOn <= date, rewrites sitemap.xml, `public/votd.json`, `scripts/data/schedule.json`. QA: `python scripts/check-site.py` (broken links, dup titles, thin pages, sitemap vs files, review_first leak check).
- Launch batch (2026-12-01): 79 pages = 3 articles + verse of the day (+12 month archives) + topics hub + 21 topic pages + /verse/ index + 40 verse pages (top openbible votes among non-review verses).
- Drip: 15 verse pages/day, 12-02..12-08 prepared (extras written for 145 verses = 40 + 7x15). To continue past 12-08 write more entries in `scripts/data/verse-extras.json` (`means` + `try` per verse id; see existing ones): verses without extras are never released. Order = `scripts/data/release-order.json` (`node scripts/plan-release.mjs`).
- Daily drip deploy: `node scripts/build-pages.mjs && npx wrangler deploy` (build uses today's date). Then GSC: request indexing for new hubs, resubmit sitemap; Bing sitemap ping.
