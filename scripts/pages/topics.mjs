// Topic pages (/bible-verses-about-<topic>/) + hub /bible-verses-about/
import { esc, takeaway, firstSentence, topicTitle } from '../lib.mjs';

export function makeTopicPages(ctx) {
  const { topics, date } = ctx;
  const live = (v) => v.publishOn && v.publishOn <= date;
  const bySlug = new Map(topics.map((t) => [t.key, t]));

  const pages = topics.map((t) => {
    const n = t.verses.length;
    const base = topicTitle(t);
    const h1 = `${base}: ${n} Verses with Notes`;
    const phrase = t.phrase || t.label.toLowerCase().replace('god’s', 'God’s');
    const description = t.key === 'morning'
      ? `${n} Bible verses for the morning in the Berean Standard Bible, each with a short takeaway. Short enough to read before the day gets loud.`
      : `${n} Bible verses about ${phrase} in the Berean Standard Bible, each with a short takeaway you can use today.`;
    const rel = t.related.map((k) => bySlug.get(k)).filter(Boolean);
    return {
      slug: t.slug, publishOn: '2026-12-01',
      title: h1.length <= 60 ? h1 : base, description,
      h1, eyebrow: 'Bible verses by topic', navLabel: base,
      crumbs: [['DayRite', '/'], ['Topics', '/bible-verses-about/'], [base, null]],
      published: '2026-12-01', modified: date > '2026-12-01' ? date : '2026-12-01',
      related: [...rel.map((r) => ({ href: `/${r.slug}/`, label: topicTitle(r) })), { href: '/bible-verses-about/', label: 'All Bible verse topics' }, { href: '/verse-of-the-day/', label: 'Bible verse of the day' }],
      body({ cta }) {
        return `
  <div class="answer"><b class="lbl">The short version</b><p>${esc(t.lede)}</p></div>
  ${t.intro.map((p) => `<p>${esc(p)}</p>`).join('\n  ')}

  <h2>${n} Bible verses about ${esc(phrase)}</h2>
${t.verses.map((v, i) => `  <section class="verse" id="${v.slug.split('/')[1]}">
    <div class="day">${i + 1}</div>
    <blockquote>${esc(v.text)}</blockquote>
    <cite>${live(v) ? `<a href="/${v.slug}/">${esc(v.ref)}</a>` : esc(v.ref)} · BSB</cite>
    <p class="n"><strong>Takeaway:</strong> ${esc(takeaway(v.note))}${live(v) ? ` <a href="/${v.slug}/">What does ${esc(v.ref)} mean?</a>` : ''}</p>
  </section>`).join('\n')}

  ${cta('One verse a day, right on your Home Screen', 'DayRite shows a new Bible verse each morning on a tear-off calendar page, with a short note on the back. Add the widget and keep it in sight. Free to download on iPhone, no account, no ads.')}

  <h2>How to use these verses</h2>
  <p>${esc(t.close)}</p>
  <h3>Related topics</h3>
  <ul class="list">
    ${rel.map((r) => `<li><a href="/${r.slug}/">${esc(topicTitle(r))}</a></li>`).join('\n    ')}
  </ul>
  <p class="note">Bible text: Berean Standard Bible (BSB), public domain. Takeaways are our own. Topic matches use data from OpenBible.info (CC BY 4.0): see their <a href="https://www.openbible.info/topics/${esc(t.obMain)}" rel="noopener">${esc(t.obMain.replace(/_/g, ' '))}</a> topic page.</p>`;
      },
    };
  });

  const hub = {
    slug: 'bible-verses-about', publishOn: '2026-12-01',
    title: 'Bible Verses by Topic: Anxiety, Hope, Peace and More', description: `${topics.length} topics of Bible verses with short takeaways, from anxiety and fear to hope, gratitude and new beginnings. Berean Standard Bible.`,
    h1: 'Bible Verses by Topic', eyebrow: 'Topics', navLabel: 'Topics', crumbs: [['DayRite', '/'], ['Topics', null]],
    published: '2026-12-01', modified: date > '2026-12-01' ? date : '2026-12-01',
    related: [{ href: '/verse/', label: 'Bible verses with meaning' }, { href: '/verse-of-the-day/', label: 'Bible verse of the day' }, { href: '/christmas-bible-verses/', label: 'Christmas Bible verses' }],
    body({ cta }) {
      return `
  <div class="answer"><b class="lbl">The short version</b><p>Pick what is on your mind today. Each topic has up to 20 Bible verses from the Berean Standard Bible with a one-line takeaway, so you can find a verse that fits and read it in a minute.</p></div>
  <ul class="topics">
    ${topics.map((t) => `<li><a href="/${t.slug}/"><b>${esc(topicTitle(t))}</b><span>${esc(firstSentence(t.lede))}</span></a></li>`).join('\n    ')}
  </ul>
  ${cta('Prefer one verse a day?', 'DayRite is a daily Bible verse app built like a tear-off calendar: one page a morning, a note on the back, a widget for your Home Screen.')}
  <p class="note">Bible text: Berean Standard Bible (BSB), public domain. Topic matches use data from <a href="https://www.openbible.info/topics/" rel="noopener">OpenBible.info</a> (CC BY 4.0).</p>`;
    },
  };
  return [hub, ...pages];
}
