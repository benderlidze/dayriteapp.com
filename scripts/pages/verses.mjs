// Verse pages (/verse/<ref>/) + the /verse/ index. Only verses released on or before ctx.date get a page.
import { esc, dayLabel, THEMES, firstSentence, topicTitle } from '../lib.mjs';

const BOOKS = {
  'the Law': ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'],
  'the history books': ['Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther'],
  'the wisdom and poetry books': ['Job', 'Psalm', 'Proverbs', 'Ecclesiastes', 'Song of Solomon'],
  'the prophets': ['Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi'],
  'the Gospels': ['Matthew', 'Mark', 'Luke', 'John'],
  'the history of the early church': ['Acts'],
  'the New Testament letters': ['Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude'],
  'the prophecy of Revelation': ['Revelation'],
};
const group = (book) => Object.entries(BOOKS).find(([, l]) => l.includes(book))?.[0];
const testament = (book) => (['the Gospels', 'the history of the early church', 'the New Testament letters', 'the prophecy of Revelation'].includes(group(book)) ? 'New Testament' : 'Old Testament');
const bookName = (b) => (b === 'Psalm' ? 'Psalms' : b);

export function makeVersePages(ctx) {
  const { V, byId, topicsOf, date } = ctx;
  const live = (v) => v.publishOn && v.publishOn <= date;
  const L = V.filter(live);
  const byDate = new Map(V.map((v) => [v.date, v]));
  const href = (v) => `/${v.slug}/`;
  const link = (v, label) => (live(v) ? `<a href="${href(v)}">${esc(label || v.ref)}</a>` : esc(label || v.ref));
  const sorted = [...V].sort((a, b) => a.date.localeCompare(b.date));
  const neighbour = (v, dir) => { const i = sorted.indexOf(v); return sorted[(i + dir + sorted.length) % sorted.length]; };

  const related = (v) => {
    const mine = new Set(topicsOf.get(v.id).map((t) => t.key));
    return V.filter((x) => x.id !== v.id).map((x) => {
      const shared = topicsOf.get(x.id).filter((t) => mine.has(t.key)).length;
      return { x, s: shared * 10 + (x.theme === v.theme ? 3 : 0) + (live(x) ? 6 : 0) + x.votes / 1e5 };
    }).sort((a, b) => b.s - a.s).slice(0, 4).map((r) => r.x);
  };

  const pages = L.map((v) => {
    const th = topicsOf.get(v.id);
    const rel = related(v);
    const ctxHtml = v.ctx.map((c) => `<p class="${c.v === v.v ? 'hl' : ''}"><sup>${c.v}</sup> ${esc(c.text)}</p>`).join('\n      ');
    const first = v.ctx[0].v, last = v.ctx[v.ctx.length - 1].v;
    const prev = neighbour(v, -1), next = neighbour(v, 1);
    const title = `${v.ref} Meaning: What This Verse Says`;
    return {
      slug: v.slug, publishOn: v.publishOn,
      title: title.length <= 60 ? title : `${v.ref} Meaning and Explanation`,
      description: `${v.ref} in the Berean Standard Bible, with a short note on what it means, the verses around it and related Bible verses.`,
      h1: `${v.ref} Meaning`, eyebrow: `Bible verse · ${THEMES[v.theme]}`, navLabel: v.ref,
      crumbs: [['DayRite', '/'], ['Bible verses', '/verse/'], [v.ref, null]],
      published: v.publishOn, modified: v.publishOn,
      related: [
        ...th.slice(0, 2).map((t) => ({ href: `/${t.slug}/`, label: topicTitle(t) })),
        { href: '/verse/', label: 'All Bible verses with notes' },
        { href: `/verse-of-the-day/${ctx.monthSlug(v.date)}/`, label: `Bible verse for ${ctx.monthName(v.date)}` },
      ],
      body({ cta }) {
        return `
  <section class="verse">
    <div class="day">Berean Standard Bible</div>
    <blockquote>${esc(v.text)}</blockquote>
    <cite>${esc(v.ref)}</cite>
    <p class="n">On the DayRite calendar this verse is the page for <a href="/verse-of-the-day/${ctx.monthSlug(v.date)}/">${dayLabel(v.date)}</a>. Theme: ${THEMES[v.theme].toLowerCase()}.</p>
  </section>

  <div class="answer"><b class="lbl">On the back of the page</b><p>${esc(v.note)}</p></div>

  <h2>What ${esc(v.ref)} means</h2>
  <p>${esc(v.extra.means)}</p>
  <p class="try"><b>Try this today.</b> ${esc(v.extra.try)}</p>

  <h2>${esc(v.ref)} in context</h2>
  <p>A verse is easier to understand with its neighbors. Here are verses ${first}–${last} of ${esc(bookName(v.book))} ${v.ch} in the Berean Standard Bible:</p>
  <div class="ctx">
      ${ctxHtml}
  </div>
  <p class="src">${esc(v.ref)} is verse ${v.v} of ${esc(bookName(v.book))} ${v.ch}, which has ${v.chapterVerses} verses. ${esc(bookName(v.book))} is one of ${group(v.book)} in the ${testament(v.book)}.</p>
${th.length ? `
  <h2>Bible verses on the same themes</h2>
  <p class="chips">${th.map((t) => `<a href="/${t.slug}/">${esc(t.label.replace(/^the /i, ''))}</a>`).join('')}</p>` : ''}

  <h2>Related Bible verses</h2>
  <ul class="vlist">
    ${rel.map((x) => `<li><blockquote>${esc(x.text)}</blockquote><cite>${link(x)}</cite></li>`).join('\n    ')}
  </ul>

  ${cta('Keep one verse a day in sight', 'DayRite puts a new Bible verse on a tear-off calendar page every morning, with a short note on the back like the one above. Add the widget to your Home or Lock Screen. Free to download on iPhone, no account, no ads.')}

  <p class="pn">${live(prev) ? `<a href="${href(prev)}">&larr; ${esc(prev.ref)}</a>` : '<span></span>'}${live(next) ? `<a href="${href(next)}">${esc(next.ref)} &rarr;</a>` : '<span></span>'}</p>
  <p class="note">Bible text: Berean Standard Bible (BSB), public domain. Notes and explanations are our own. Topic matches use data from <a href="https://www.openbible.info/topics/" rel="noopener">OpenBible.info</a> (CC BY 4.0).</p>`;
      },
    };
  });

  // /verse/ index: every released verse page, grouped by app theme
  const index = {
    slug: 'verse', publishOn: '2026-12-01',
    title: 'Bible Verses with Meaning: Verse-by-Verse Notes', description: `Browse ${L.length} Bible verses in the Berean Standard Bible, each with a short note, the verses around it and related verses.`,
    h1: 'Bible Verses with Meaning', eyebrow: 'Verse by verse', navLabel: 'Bible verses', crumbs: [['DayRite', '/'], ['Bible verses', null]],
    published: '2026-12-01', modified: date > '2026-12-01' ? date : '2026-12-01',
    related: [{ href: '/bible-verses-about/', label: 'Bible verses by topic' }, { href: '/verse-of-the-day/', label: 'Bible verse of the day' }],
    body({ cta }) {
      const groups = Object.keys(THEMES).map((k) => ({ k, items: L.filter((v) => v.theme === k).sort((a, b) => b.votes - a.votes) })).filter((g) => g.items.length);
      return `
  <div class="answer"><b class="lbl">The short version</b><p>Each page below explains one Bible verse in plain language: the verse, a short note on the back of the page, the passage around it and related verses. New verses are added every day.</p></div>
  ${groups.map((g) => `<h2>${THEMES[g.k]}</h2>
  <ul class="vlist cols">
    ${g.items.map((v) => `<li><a href="${href(v)}">${esc(v.ref)}</a><span>${esc(firstSentence(v.text).slice(0, 90))}${firstSentence(v.text).length > 90 ? '…' : ''}</span></li>`).join('\n    ')}
  </ul>`).join('\n  ')}
  ${cta('A new verse every morning', 'DayRite is a daily Bible verse app built like a tear-off calendar. One page a day, a short note on the back, and a widget for your Home Screen.')}
  <p class="note">Bible text: Berean Standard Bible (BSB), public domain.</p>`;
    },
  };
  return [index, ...pages];
}
