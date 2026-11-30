// Builds verses.json from E:\bible-calendar\calendar365.tsv (BSB, public domain).
// Run: node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2] || 'E:/bible-calendar/calendar365.tsv';
const lines = readFileSync(src, 'utf8').trim().split(/\r?\n/);
const head = lines.shift().split('\t');
const idx = (k) => head.indexOf(k);
const out = {};
for (const l of lines) {
  const c = l.split('\t');
  out[c[idx('date')]] = { ref: c[idx('ref')], text: c[idx('text_bsb')], theme: c[idx('branch')] };
}
writeFileSync(new URL('../public/verses.json', import.meta.url), JSON.stringify(out));
console.log('verses:', Object.keys(out).length);
