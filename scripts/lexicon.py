"""Chạy sau download_dict.py. Gộp theo mục từ, ưu tiên nghĩa tiếng Việt."""
import gzip, json, re, unicodedata as ud, zipfile
from collections import Counter

def clean(x):
    return ' '.join(ud.normalize('NFC', x.replace('\0','')).split())

def key(x):
    return ''.join(c for c in ud.normalize('NFD',x.lower().replace('đ','d')) if not ud.combining(c) and c.isalnum())

def mark(m):
    s=m[1].lower().replace('u:', 'ü').replace('v','ü')
    n=int(m[2])
    if n not in range(1,5):return s
    i=next((s.index(v) for v in ('a','e','ou') if v in s),max(s.rfind(v) for v in 'aeiouü'))
    if i<0:return s
    return ud.normalize('NFC',s[:i+1]+'̄́̌̀'[n-1]+s[i+1:])

def unzip(name):
    z=zipfile.ZipFile('tmp/'+name+'.dict')
    for line in z.open(z.namelist()[0]):yield line.decode('utf8').strip()

out={}
vi={}
for name,lang in [('Anh','en'),('Việt','vi'),('Nhật','ja'),('Trung Quốc','zh'),('Quan Thoại','zh')]:
    for line in open('tmp/'+name+'.dict',encoding='utf8'):
        d=json.loads(line)
        w=clean(d['word'])
        gloss=next((clean(g) for a in d.get('senses',[]) for g in a.get('glosses',[]) if g.strip()),'')
        if not gloss or not w or len(w)>100 or gloss==w:continue
        if lang in ('ja','zh'):
            vi.setdefault((lang,w),gloss)
        else:
            ipa=next((a['ipa'] for a in d.get('sounds',[]) if a.get('ipa')),'')
            out.setdefault((lang,w),(clean(ipa)[:60],gloss,key(w)))
for s in unzip('jp'):
    if not s.startswith('{"id"'):continue
    d=json.loads(s.rstrip(',]'))
    w=(d['kanji'] or d['kana'])[0]['text']
    r=d['kana'][0]['text']
    gloss=vi.get(('ja',w)) or 'EN · '+' / '.join(t['text'] for t in d['sense'][0]['gloss'][:3])
    out.setdefault(('ja',w),(r,gloss,''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in r)))
for s in unzip('zh'):
    if not s or s.startswith('#'): continue
    trad,w,rest=s.split(' ',2)
    reading,gloss=rest.split('] /',1)
    p=clean(re.sub(r'([A-Za-z:]+)([0-5])',mark,reading.strip('[]')))
    g=vi.get(('zh',w)) or vi.get(('zh',trad)) or 'EN · '+gloss.strip('/')
    if ('zh',w) not in out or reading[1].islower():out['zh',w]=(p,g,key(p))
out['zh','好朋友']=('hǎo péng you','Bạn tốt, bạn thân','haopengyou')
print(Counter(k[0] for k in out))
with gzip.GzipFile('database/lexicon.jsonl.gz','wb',mtime=0,compresslevel=5) as f:
    for (lang,w),(r,g,k) in sorted(out.items()):
        g=clean(g)
        row=[lang,w,r,g[:117]+'…' if len(g)>120 else g,k]
        f.write((json.dumps(row,ensure_ascii=False,separators=(',',':'))+'\n').encode())
