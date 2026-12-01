// Shared data + helpers for the generated pages (verse pages, topic pages, verse of the day).
import { readFileSync } from 'node:fs';
import { TOPICS } from './data/topics.mjs';

const j = (f) => JSON.parse(readFileSync(new URL(`./data/${f}`, import.meta.url), 'utf8'));

export const SITE = 'https://dayriteapp.com';
export const APP = 'https://apps.apple.com/app/id6797309661';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = (r) => r.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const dayLabel = (mmdd) => `${MONTHS[+mmdd.slice(0, 2) - 1]} ${+mmdd.slice(3)}`;
export const longDate = (iso) => `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8)}, ${iso.slice(0, 4)}`;
export const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const takeaway = (note) => note.split(/(?<=[.!?])\s+/).pop();
export const firstSentence = (s) => s.split(/(?<=[.!?])\s+/)[0];
export const topicTitle = (t) => t.title || `Bible Verses About ${t.label}`;
export const THEMES = { calm: 'Calm', people: 'People', gratitude: 'Gratitude', hope: 'Hope', faith: 'Faith', strength: 'Strength', work: 'Work', character: 'Character', prayer: 'Prayer', grace: 'Grace', home: 'Home' };

// ---- release schedule: day one = LAUNCH verse pages, then PER_DAY per day. A verse is eligible only if it has hand-checked extras.
export const LAUNCH_DATE = '2026-12-01';
export const LAUNCH = 40;
export const PER_DAY = 15;

export function loadData() {
  const all = j('app-verses.json');
  const extras = j('verse-extras.json');
  const order = j('release-order.json');
  const V = all.filter((v) => !v.review); // review_first verses never get a page
  const byId = new Map(V.map((v) => [v.id, v]));
  const eligible = order.filter((id) => extras[id]);
  const publishOn = new Map();
  eligible.forEach((id, i) => publishOn.set(id, i < LAUNCH ? LAUNCH_DATE : addDays(LAUNCH_DATE, 1 + Math.floor((i - LAUNCH) / PER_DAY))));
  for (const v of V) {
    v.slug = `verse/${slugify(v.ref)}`;
    v.extra = extras[v.id] || null;
    v.publishOn = publishOn.get(v.id) || null;
  }
  // topic membership: matched openbible topics, ranked by (number of matched ob topics, votes), capped
  const topics = TOPICS.map((t) => {
    const hits = V.map((v) => ({ v, n: v.topics.filter((x) => t.ob.includes(x)).length })).filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n || b.v.votes - a.v.votes || a.v.id - b.v.id).slice(0, 20).map((x) => x.v);
    return { ...t, slug: `bible-verses-about-${t.key}`, verses: hits };
  });
  const topicsOf = new Map(V.map((v) => [v.id, []]));
  for (const t of topics) for (const v of t.verses) topicsOf.get(v.id).push(t);
  return { all, V, byId, topics, topicsOf, schedule: [...publishOn.entries()].reduce((o, [id, d]) => ((o[d] ||= []).push(byId.get(id).slug), o), {}) };
}
