// Release order for verse pages: launch batch (top by openbible votes), then the rest, 15 per day.
//   node scripts/plan-release.mjs   -> scripts/data/release-order.json  (array of ids, first LAUNCH = day one)
import { readFileSync, writeFileSync } from 'node:fs';
const V = JSON.parse(readFileSync(new URL('./data/app-verses.json', import.meta.url), 'utf8')).filter((v) => !v.review);
V.sort((a, b) => b.votes - a.votes || a.id - b.id);
writeFileSync(new URL('./data/release-order.json', import.meta.url), JSON.stringify(V.map((v) => v.id)));
console.log('verses in release order:', V.length);
