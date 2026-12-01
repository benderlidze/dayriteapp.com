import { readFileSync } from 'node:fs';
const T = JSON.parse(readFileSync(new URL('../data/bsb-christmas.json', import.meta.url), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Order = one verse per day, December 1 to 25. Texts: Berean Standard Bible (public domain), see data/bsb-christmas.json
const GROUPS = [
  { h: 'The promise: what the prophets said', intro: 'Long before Bethlehem, the prophets pointed ahead. These five verses are the ones Christmas readings return to most.', items: [
    ['Isaiah 9:2', 'Isaiah spoke to people living under threat and gloom, centuries before the manger. Matthew points back to this passage when Jesus begins His work in Galilee (Matthew 4:15–16). The light shows up first where it is darkest.'],
    ['Isaiah 7:14', 'Isaiah gave this sign to King Ahaz, who was afraid of the armies around him. Matthew applies it to Jesus (Matthew 1:22–23). The promise is not that God helps from a distance, but that He comes close.'],
    ['Isaiah 9:6', 'Four titles in a row, each answering a different need: someone to counsel you, strength when you have none, a father who does not leave, and peace. It is one of the most quoted Christmas verses, and Handel set it to music in Messiah (in a different translation).'],
    ['Isaiah 11:1', 'Jesse was King David’s father. A stump is what is left of a tree that has been cut down, yet a new shoot grows from it. Christians read this as pointing to Jesus, and Matthew opens his Gospel by tracing Him back to David (Matthew 1:1).'],
    ['Micah 5:2', 'Bethlehem was a small town, and Micah named it roughly seven hundred years before Jesus was born. When the Magi came asking where the King was born, the experts in Jerusalem answered with this verse (Matthew 2:3–6).'],
  ]},
  { h: 'The announcement to Mary and Joseph', intro: 'Before the birth comes the news. Mary and Joseph each hear it, and each is told not to be afraid.', items: [
    ['Luke 1:30-33', 'The angel Gabriel speaks to Mary in Nazareth (Luke 1:26–38). “Do not be afraid” is the first thing he says, and the same words are said to the shepherds later (Luke 2:10).'],
    ['Luke 1:46-47', 'This is the start of Mary’s song, often called the Magnificat. She sings it on visiting her relative Elizabeth (Luke 1:39–56). She praises first, before everything has been explained.'],
    ['Matthew 1:21', 'Said to Joseph in a dream (Matthew 1:20). The name Jesus is the Greek form of the Hebrew Yeshua, which means “the LORD saves,” so the name itself carries the point of Christmas.'],
    ['Matthew 1:23', 'Matthew quotes Isaiah 7:14 and translates the name for his readers: Immanuel, “God with us.” Near the end of his Gospel Jesus promises, “I am with you always” (Matthew 28:20), so the book begins and ends with the same idea.'],
  ]},
  { h: 'The birth in Bethlehem', intro: 'The Christmas story as Luke tells it, from the road to Bethlehem to the shepherds heading home.', items: [
    ['Luke 2:4-5', 'A census sent an ordinary family on a long walk from Nazareth, about ninety miles. That is how the small town of Micah’s prophecy comes into the story, and Mary is already expecting.'],
    ['Luke 2:6-7', 'No palace and no fuss. A manger is a feeding trough for animals, and swaddling cloths are the strips of cloth used to wrap a newborn. The King arrives in the humblest possible place.'],
    ['Luke 2:10-12', 'The first announcement goes to shepherds working the night shift (Luke 2:8), not to rulers. The good news is “for all the people,” and the sign is a baby in a feeding trough.'],
    ['Luke 2:13-14', 'The source of “Glory to God in the highest.” Notice that peace is tied to God’s favor: it is a relationship, not just a quiet mood.'],
    ['Luke 2:19', 'Mary does not say much. She keeps the moment and turns it over in her mind. A good verse for a quiet evening in a busy week, when not everything needs to be said or posted.'],
    ['Luke 2:20', 'The shepherds walk back to the same fields and the same sheep as before. Nothing about the job changed, but they went home praising God.'],
  ]},
  { h: 'The Magi from the east', intro: 'Matthew adds visitors who traveled a long way to worship a child.', items: [
    ['Matthew 2:1-2', 'The Bible does not say how many Magi came; the number three comes from the three gifts. Their question assumes a King worth a long journey, and they ask it in the wrong palace first.'],
    ['Matthew 2:10-11', 'Matthew says they found the Child in a house, which is why many readers place the Magi a little after the shepherds. The text only lists the gifts; tradition reads them as gifts for a king.'],
  ]},
  { h: 'What Christmas means', intro: 'The letters and John’s Gospel explain why the birth matters. These eight work well as Christmas card verses and for Christmas morning.', items: [
    ['John 1:4-5', 'John starts his Gospel without a stable. For him Christmas is Life and Light entering the world. “Has not overcome it” is a good thing to remember when December days are at their shortest.'],
    ['John 1:14', 'The Greek word behind “made His dwelling” echoes a tent or tabernacle. In one line: God came near and moved in among us.'],
    ['John 3:16', 'It is not a nativity scene, but it names the gift the nativity brings: “He gave.” Read it together with the next verse, John 3:17.'],
    ['Galatians 4:4-5', 'Paul tells the Christmas story in one sentence, with no shepherds or star. The reason is stated plainly: so that we could belong, as adopted children.'],
    ['Titus 2:11', 'Short enough for a card. The Greek word behind “has appeared” is related to “epiphany,” the idea of a light rising. Grace is not first a rule here; it is something that arrives, and for everyone.'],
    ['Philippians 2:6-7', 'Often read as an early Christian hymn about Christmas humility. Greatness chose to be small, which is a comfort if you ever feel small or overlooked.'],
    ['1 John 4:9-10', 'Christmas as a love story told through action: God sent. The first move is His, “not that we loved God,” so you do not need to feel ready to receive it.'],
    ['2 Corinthians 9:15', 'Paul bursts out with this at the end of a passage about generosity. He does not explain the gift; he just calls it indescribable. A fitting verse for Christmas Day, and short enough for any card.'],
  ]},
];

const slugify = (r) => r.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const DAYS = GROUPS.flatMap((g) => g.items);
if (DAYS.length !== 25) throw new Error('expected 25 Christmas verses, got ' + DAYS.length);
const missing = DAYS.map(([r]) => r).filter((r) => !T[r]);
if (missing.length) throw new Error('no BSB text for: ' + missing.join(', '));

export default {
  slug: 'christmas-bible-verses',
  title: 'Christmas Bible Verses: 25 Nativity Verses with Notes',
  description: '25 Christmas Bible verses in the Berean Standard Bible, from Isaiah to Luke and John, each with a short note. Read one a day from December 1 to 25.',
  h1: 'Christmas Bible Verses: 25 Nativity Verses with Notes',
  eyebrow: 'Christmas · Advent',
  navLabel: 'Christmas verses',
  published: '2026-12-01', modified: '2026-12-01', modifiedLabel: 'December 1, 2026',
  body({ cta }) {
    let day = 0;
    const sections = GROUPS.map((g) => `
  <h2>${esc(g.h)}</h2>
  <p>${esc(g.intro)}</p>
${g.items.map(([ref, note]) => {
      day++;
      return `  <section class="verse" id="${slugify(ref)}">
    <div class="day">Dec ${day}</div>
    <blockquote>${esc(T[ref])}</blockquote>
    <cite>${esc(ref.replace('-', '–'))} · BSB</cite>
    <p class="n">${esc(note)}</p>
  </section>`;
    }).join('\n')}`).join('\n');
    const a = (ref, label) => `<a href="#${slugify(ref)}">${label || ref.replace('-', '–')}</a>`;
    return `
  <div class="answer"><b class="lbl">The short version</b><p>Below are 25 Christmas Bible verses from the Berean Standard Bible, grouped as the story unfolds: the prophets, the announcement, the birth, the Magi and what it all means. Each has a short note. Read one a day from December 1 and the last lands on Christmas Day.</p></div>
  <p>The Christmas story itself is told in Luke 1–2 and Matthew 1–2. If you have ten quiet minutes, read Luke 2:1–20 and Matthew 2:1–12 straight through. If you only have a minute a day, use the list below: one verse and one short note per morning, December 1 to 25.</p>

  <h2>Short Christmas verses for cards</h2>
  <p>Looking for something that fits on a card or a gift tag? Good short picks from this page: ${a('Luke 2:10-12', 'Luke 2:11')}, ${a('Isaiah 9:6')}, ${a('Titus 2:11')}, ${a('2 Corinthians 9:15')} and ${a('John 1:14')}.</p>
${sections}

  ${cta('One verse a morning, all year', 'DayRite shows one Bible verse a day on a tear-off calendar page, with a short note on the back. Add the widget to your Home or Lock Screen and keep the verse in sight. Free to download on iPhone, no account, no ads.')}

  <h2>How to read these verses this Advent</h2>
  <ul class="list">
    <li><strong>One a day.</strong> Read the verse out loud, then the note, then sit with it for a minute. Day 25 is Christmas Day.</li>
    <li><strong>Read it with someone.</strong> At breakfast or before bed, take turns reading the verse and ask: what stands out?</li>
    <li><strong>Send one.</strong> Pick the verse that fits someone you know and send it with a line of your own.</li>
    <li><strong>Keep it in sight.</strong> Put the day’s verse on your Lock Screen. Our guide to <a href="/best-bible-verse-widget-apps/">Bible verse widget apps</a> shows how.</li>
  </ul>
  <p class="note">All Bible text on this page is from the Berean Standard Bible (BSB), which is in the public domain. The notes are our own short explanations. If you prefer a simple daily verse app to the big all-in-one Bible apps, see our page on a <a href="/bible-verse-of-the-day-app-alternative/">simple verse of the day app</a>.</p>`;
  },
};
