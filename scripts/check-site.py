# QA for the generated site: broken internal links, duplicate titles/descriptions/h1, thin pages, sitemap vs files, review_first leaks.
#   python scripts/check-site.py
import re, os, glob, collections, json, sys
sys.stdout.reconfigure(encoding='utf8')
root = r'E:\dayriteapp.com\public'
pages = {}
for f in glob.glob(root + '/**/index.html', recursive=True):
    rel = os.path.relpath(f, root).replace(os.sep, '/')[:-10].rstrip('/')
    pages['/' + rel + ('/' if rel else '')] = open(f, encoding='utf8').read()
print('pages', len(pages))
bad = collections.Counter(); titles = collections.Counter(); descs = collections.Counter(); h1s = collections.Counter(); canon = 0
text = {}
for u, h in pages.items():
    titles[re.search(r'<title>(.*?)</title>', h).group(1)] += 1
    descs[re.search(r'name="description" content="(.*?)"', h).group(1)] += 1
    h1s[re.search(r'<h1>(.*?)</h1>', h, re.S).group(1)] += 1
    if ('<link rel="canonical" href="https://dayriteapp.com' + u + '">') in h: canon += 1
    for l in re.findall(r'href="(/[^"#]*)"', h):
        if l.startswith('/assets') or l.endswith('.json'): continue
        if l not in pages: bad[(u, l)] += 1
    body = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', h, flags=re.S)
    t = re.sub(r'<[^>]+>', ' ', body)
    text[u] = len(t.split())
print('canonical ok', canon)
print('dup titles', [t for t, c in titles.items() if c > 1])
print('dup descriptions', sum(1 for c in descs.values() if c > 1))
print('dup h1', [t for t, c in h1s.items() if c > 1])
print('broken internal links', len(bad), list(bad)[:15])
ws = sorted(text.items(), key=lambda x: x[1])
print('shortest pages (words):', ws[:6])
sm = re.findall(r'<loc>https://dayriteapp.com(/[^<]*)</loc>', open(root + '/sitemap.xml', encoding='utf8').read())
print('sitemap urls', len(sm), 'missing files', [u for u in sm if u not in pages][:5], 'pages not in sitemap', [u for u in pages if u not in sm][:5])
# review_first leak check
data = json.load(open(r'E:\dayriteapp.com\scripts\data\app-verses.json', encoding='utf8'))
rv = [v['ref'] for v in data if v.get('review')]
leaks = [(u, r) for u in pages for r in rv if re.search(r'(?<![\w:])' + re.escape(r) + r'(?![\d])', re.sub(r'<[^>]+>', ' ', pages[u]))]
print('review_first refs found in output:', leaks[:20])
