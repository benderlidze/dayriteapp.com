// /verse-of-the-day/ (today's verse + next week) and one archive page per month (/verse-of-the-day/<month>/), plus votd.json for the client.
import { esc, MONTHS, dayLabel, takeaway, THEMES, addDays } from '../lib.mjs';

const MONTH_INTRO = [
  'January is a month of resolutions and clean slates. These verses suit a new year: fresh starts, steady habits and the courage to begin again.',
  'February can feel long and grey. The verses for this month lean toward love, patience and staying power when the season is slow.',
  'March sits between winter and spring, and many of these verses are about waiting, renewal and growing in character.',
  'April brings spring and, most years, Easter. These verses carry the themes of hope, new life and quiet gratitude.',
  'May is a month of long days and a busy calendar. The verses here are practical: work, strength, and trusting God with the to-do list.',
  'June is the start of summer for many people. These verses encourage rest, joy and noticing what is already good.',
  'July is often the slow month. Use the verses here to pause, give thanks and reset before the second half of the year.',
  'August is a month of transitions: holidays ending, school starting, schedules changing. These verses speak to peace and steady faith in the change.',
  'September means routines are back. These verses help with focus, wisdom and keeping a quiet center when life speeds up again.',
  'October brings shorter days and a turning of the leaves. The verses here lean toward gratitude, humility and holding on to hope.',
  'November is the month of thanks. These verses are for counting blessings, giving, and preparing your heart for Advent.',
  'December is a month of waiting and light. These verses carry the themes of strength, peace and joy as the year closes.',
];

export const monthSlug = (mmdd) => MONTHS[+mmdd.slice(0, 2) - 1].toLowerCase();
export const monthName = (mmdd) => MONTHS[+mmdd.slice(0, 2) - 1];

export function makeVotdPages(ctx) {
  const { V, date } = ctx;
  const live = (v) => v.publishOn && v.publishOn <= date;
  const dates = [];
  for (let d = Date.UTC(2025, 0, 1); d < Date.UTC(2026, 0, 1); d += 864e5) dates.push(new Date(d).toISOString().slice(5, 10)); // 365 non-leap MM-DD keys
  const byDate = new Map(V.map((v) => [v.date, v]));
  // days whose verse is not published get the next available verse, so the page is never empty
  const forDate = (mmdd) => { let i = dates.indexOf(mmdd); for (let k = 0; k < 365; k++) { const v = byDate.get(dates[(i + k) % 365]); if (v) return v; } };
  const today = date.slice(5);
  const todayKey = today === '02-29' ? '02-28' : today;
  const tv = forDate(todayKey);
  const entry = (v) => ({ ref: v.ref, text: v.text, takeaway: takeaway(v.note), href: live(v) ? `/${v.slug}/` : null, theme: THEMES[v.theme] });
  const json = Object.fromEntries(dates.map((k) => [k, entry(forDate(k))]));

  const week = Array.from({ length: 7 }, (_, i) => addDays(date, i + 1)).map((d) => ({ d, k: d.slice(5) === '02-29' ? '02-28' : d.slice(5) }));
  const monthLinks = MONTHS.map((m) => `<a href="/verse-of-the-day/${m.toLowerCase()}/">${m}</a>`).join('');
  const lastMod = date > '2026-12-01' ? date : '2026-12-01';

  const main = {
    slug: 'verse-of-the-day', publishOn: '2026-12-01',
    title: 'Bible Verse of the Day: Today’s Verse and Note', description: 'Today’s Bible verse of the day in the Berean Standard Bible, with a short takeaway, the next seven days and a verse for every day of the year.',
    h1: 'Bible Verse of the Day', eyebrow: 'Daily verse', navLabel: 'Verse of the day', crumbs: [['DayRite', '/'], ['Verse of the day', null]],
    published: '2026-12-01', modified: lastMod,
    related: [{ href: '/verse/', label: 'Bible verses with meaning' }, { href: '/bible-verses-about/', label: 'Bible verses by topic' }, { href: '/best-bible-verse-widget-apps/', label: 'Best Bible verse widget apps' }],
    body({ cta }) {
      return `
  <div class="answer"><b class="lbl">Today’s verse</b><p id="votd-answer"><span id="votd-ref">${esc(tv.ref)}</span>: <span id="votd-text">${esc(tv.text)}</span></p></div>
  <section class="verse" id="today">
    <div class="day" id="votd-day">${dayLabel(todayKey)}</div>
    <blockquote id="votd-quote">${esc(tv.text)}</blockquote>
    <cite id="votd-cite">${esc(tv.ref)} · BSB</cite>
    <p class="n" id="votd-take"><strong>Takeaway:</strong> ${esc(takeaway(tv.note))}</p>
    <p class="n"><a id="votd-more" href="${live(tv) ? `/${tv.slug}/` : '#'}"${live(tv) ? '' : ' hidden'}>Read the full note on ${esc(tv.ref)}</a></p>
  </section>
  <p>This is the verse for today on the DayRite calendar. The page shows the verse for your own date when it loads, and a new one waits for you tomorrow. The verses repeat each year, so you can come back to the same page on the same day.</p>

  <h2>The next seven days</h2>
  <ul class="vlist">
    ${week.map(({ d, k }) => { const v = forDate(k); return `<li><b>${dayLabel(k)}</b><blockquote>${esc(v.text)}</blockquote><cite>${live(v) ? `<a href="/${v.slug}/">${esc(v.ref)}</a>` : esc(v.ref)}</cite></li>`; }).join('\n    ')}
  </ul>

  <h2>A Bible verse for every day of the year</h2>
  <p>Looking for a verse for a particular day, a birthday card or a month? Open the month and read ahead.</p>
  <p class="chips">${monthLinks}</p>

  ${cta('Get the verse on your Home Screen', 'DayRite is a daily Bible verse app built like a tear-off calendar. A new page every morning, a short note on the back, and a widget for your Home or Lock Screen. Free to download on iPhone.')}

  <h2>How to make a daily verse a habit</h2>
  <ul class="list">
    <li><strong>Attach it to something you already do.</strong> Read it with your first coffee or while the kettle boils.</li>
    <li><strong>Keep it short.</strong> One verse and one sentence is enough. Say it out loud once.</li>
    <li><strong>Carry it.</strong> Put the verse on your Lock Screen. Our guide to <a href="/best-bible-verse-widget-apps/">Bible verse widget apps</a> compares the options.</li>
    <li><strong>Come back to it at night.</strong> Ask what you noticed. One answer is plenty.</li>
  </ul>
  <p class="note">Bible text: Berean Standard Bible (BSB), public domain. Takeaways are our own.</p>
  <script>
  (function(){
    fetch('/votd.json').then(function(r){return r.json()}).then(function(j){
      var d=new Date(), m=('0'+(d.getMonth()+1)).slice(-2), day=('0'+d.getDate()).slice(-2), k=m+'-'+(m==='02'&&day==='29'?'28':day), e=j[k]; if(!e) return;
      var months=['January','February','March','April','May','June','July','August','September','October','November','December'];
      document.getElementById('votd-ref').textContent=e.ref; document.getElementById('votd-text').textContent=e.text;
      document.getElementById('votd-quote').textContent=e.text; document.getElementById('votd-cite').textContent=e.ref+' \\u00b7 BSB';
      document.getElementById('votd-day').textContent=months[+m-1]+' '+(+day);
      document.getElementById('votd-take').innerHTML='<strong>Takeaway:</strong> ';
      document.getElementById('votd-take').appendChild(document.createTextNode(e.takeaway));
      var a=document.getElementById('votd-more'); if(e.href){a.href=e.href;a.textContent='Read the full note on '+e.ref;a.hidden=false}else{a.hidden=true}
    }).catch(function(){});
  })();
  </script>`;
    },
  };

  const months = MONTHS.map((name, mi) => {
    const mm = String(mi + 1).padStart(2, '0');
    const list = V.filter((v) => v.date.startsWith(mm + '-')).sort((a, b) => a.date.localeCompare(b.date));
    return {
      slug: `verse-of-the-day/${name.toLowerCase()}`, publishOn: '2026-12-01',
      title: `Bible Verse for ${name}: One Verse for Each Day`, description: `A Bible verse for each day of ${name} in the Berean Standard Bible. ${list.length} verses to read one a day, with links to the meaning of each.`,
      h1: `Bible Verses for ${name}`, eyebrow: 'Daily verse archive', navLabel: name, crumbs: [['DayRite', '/'], ['Verse of the day', '/verse-of-the-day/'], [name, null]],
      published: '2026-12-01', modified: lastMod,
      related: [{ href: '/verse-of-the-day/', label: 'Bible verse of the day' }, { href: `/verse-of-the-day/${MONTHS[(mi + 11) % 12].toLowerCase()}/`, label: `Bible verses for ${MONTHS[(mi + 11) % 12]}` }, { href: `/verse-of-the-day/${MONTHS[(mi + 1) % 12].toLowerCase()}/`, label: `Bible verses for ${MONTHS[(mi + 1) % 12]}` }, { href: '/bible-verses-about/', label: 'Bible verses by topic' }],
      body({ cta }) {
        return `
  <div class="answer"><b class="lbl">The short version</b><p>Below is a Bible verse for ${list.length} days of ${name} from the DayRite calendar, in the Berean Standard Bible. Read one a day, or come back on the date you need one.</p></div>
  <p>${esc(MONTH_INTRO[mi])}</p>
  <ul class="vlist">
    ${list.map((v) => `<li><b>${dayLabel(v.date)}</b><blockquote>${esc(v.text)}</blockquote><cite>${live(v) ? `<a href="/${v.slug}/">${esc(v.ref)}</a>` : esc(v.ref)}</cite></li>`).join('\n    ')}
  </ul>
  ${cta(`Get ${name}’s verses on your phone`, 'DayRite shows the day’s verse on a tear-off calendar page, with a short note on the back. Add the widget to your Home or Lock Screen. Free to download on iPhone, no account, no ads.')}
  <p class="chips">${monthLinks}</p>
  <p class="note">Bible text: Berean Standard Bible (BSB), public domain.</p>`;
      },
    };
  });
  return { pages: [main, ...months], votdJson: json };
}
