# Builds scripts/data/app-verses.json for the site generator.
#   python scripts/prepare-data.py
# Sources (all local):
#   E:\bible-calendar\calendar365 (3).tsv        app calendar: day, date MM-DD, theme (branch), ref
#   E:\social-content\feeds\source\Predictions.json   app text + note per verse id (same order as the calendar)
#   E:\social-content\feeds\source\verse_notes_final.json   review_first flags (40 verses)
#   E:\bible-calendar\bsb.xlsx                   full Berean Standard Bible (public domain), for in-context passages
#   E:\bible-calendar\refs.tsv                   openbible.info topic votes (CC-BY): votes, ref, topic_count, topics
# review_first verses are written WITHOUT text/note so they cannot be published by accident.
import csv, json, re, html, zipfile, sys
sys.stdout.reconfigure(encoding='utf8')

CAL = r'E:\bible-calendar\calendar365 (3).tsv'
PRED = r'E:\social-content\feeds\source\Predictions.json'
NOTES = r'E:\social-content\feeds\source\verse_notes_final.json'
BSB = r'E:\bible-calendar\bsb.xlsx'
REFS = r'E:\bible-calendar\refs.tsv'
OUT = r'E:\dayriteapp.com\scripts\data\app-verses.json'

z = zipfile.ZipFile(BSB)
ss = z.read('xl/sharedStrings.xml').decode('utf8')
S = [html.unescape(''.join(re.findall(r'<t[^>]*>(.*?)</t>', s, re.S))) for s in re.findall(r'<si>(.*?)</si>', ss, re.S)]
sh = z.read('xl/worksheets/sheet1.xml').decode('utf8')
bsb = {}
order = []
for r, body in re.findall(r'<row r="(\d+)"[^>]*>(.*?)</row>', sh, re.S):
    if int(r) < 4: continue
    cells = {c: (S[int(v)] if 't="s"' in a else v) for c, a, v in re.findall(r'<c r="([A-Z]+)\d+"([^>]*)>(?:<v>(.*?)</v>)?', body)}
    if 'C' in cells:
        bsb[cells['B']] = cells['C']; order.append(cells['B'])
chap_len = {}
for ref in order:
    m = re.match(r'^(.*) (\d+):(\d+)$', ref)
    key = (m.group(1), int(m.group(2)))
    chap_len[key] = max(chap_len.get(key, 0), int(m.group(3)))
book_chapters = {}
for (b, c) in chap_len: book_chapters[b] = max(book_chapters.get(b, 0), c)

cal = list(csv.DictReader(open(CAL, encoding='utf8'), delimiter='\t'))
pred = json.load(open(PRED, encoding='utf8'))['languages']['en']['predictions']
notes = json.load(open(NOTES, encoding='utf8'))
refs = {}
for l in open(REFS, encoding='utf8').read().splitlines()[1:]:
    v, ref, tc, tp = l.split('\t'); refs[ref] = (int(v), tp.split('|'))

out = []
for c, p, n in zip(cal, pred, notes):
    assert c['ref'] == p['reference'] == n['reference'] and int(c['day']) == p['id'] == n['id']
    m = re.match(r'^(.*) (\d+):(\d+)$', c['ref'])
    book, ch, v = m.group(1), int(m.group(2)), int(m.group(3))
    e = {'id': p['id'], 'date': c['date'], 'theme': c['branch'], 'ref': c['ref'], 'book': book, 'ch': ch, 'v': v}
    if n['review_first']:
        e['review'] = True
        out.append(e); continue
    e['text'] = p['text'].strip()
    e['note'] = p['note'].strip()
    e['bsbVerse'] = bsb[c['ref']]
    e['bookChapters'] = book_chapters[book]
    e['chapterVerses'] = chap_len[(book, ch)]
    ctx = []
    for k in range(max(1, v - 2), min(chap_len[(book, ch)], v + 2) + 1):
        ctx.append({'v': k, 'text': bsb[f'{book} {ch}:{k}']})
    e['ctx'] = ctx
    votes, topics = refs[c['ref']]
    e['votes'] = votes
    e['topics'] = topics
    out.append(e)
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('verses', len(out), 'review', sum(1 for e in out if e.get('review')), 'bytes', len(json.dumps(out)))
