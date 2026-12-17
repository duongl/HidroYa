import concurrent.futures,requests,re
from pathlib import Path
from urllib.parse import urljoin
urls={'zh':'https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.zip','jp':'https://github.com/scriptin/jmdict-simplified/releases/download/3.6.2%2B20261215195728/jmdict-eng-3.6.2%2B20261215195728.json.zip'}
for n in ['Anh','Việt','Nhật','Quan Thoại','Trung Quốc']:
 u='https://kaikki.org/viwiktionary/Tiếng '+n+'/index.html'
 urls[n]=u
def download(pair):
 n,u=pair
 if 'kaikki' in u:
  u=urljoin(u,re.findall('href="([^"]*jsonl)"',requests.get(u,timeout=40).text)[-1])
 r=requests.get(u,timeout=180)
 r.raise_for_status()
 print(n,len(r.content),flush=True)
 Path('tmp/'+n+'.dict').write_bytes(r.content)
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(download,urls.items()))
