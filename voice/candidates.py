"""Generate alternate readings for manual comparison. Selection is explicit."""
import json
from base import load, ROOT, torch, sf
from train import restore
from pathlib import Path
import numpy as np
m=load()
rows=json.loads((ROOT/'voice'/'script.json').read_text(encoding='utf8'))
out=ROOT/'tmp'/'takes'
out.mkdir(exist_ok=True)
def render(code, texts, variations, duration):
    prompt=restore(m,code)
    for v,fn in enumerate(variations):
        for k in range(0,len(texts),7):
            batch=texts[k:k+7]
            torch.manual_seed(678+v+k)
            outputs=m.generate(text=[fn(x) for x in batch],language=code[:2],voice_clone_prompt=prompt,duration=[duration(x) for x in batch],num_step=28)
            for key,wav in zip(batch,outputs):
                assert np.isfinite(wav).all()
                sf.write(out/(code+'-'+key+'-'+str(v)+'.wav'),wav,24000)
            print(code,v,batch,flush=True)
def kat(c):return chr(ord(c)+96) if len(c)==1 else c
render('ja',list('すせへむめゆらりるれろ')+['自然','日本語の本です。'],[lambda s:kat(s)+'。',lambda s:kat(s)+'ー' if len(s)==1 else s,lambda s:s+'。'],lambda s: .55 if len(s)==1 else (.83 if len(s)==2 else 1.52))
render('en',['proportion','fluctuate','friend','achieve','evidence','insight','nuance'],[str.title,lambda x:x+'.'],lambda s:.68 if s=='friend' else .89)
render('zh',['我们有共同的目标','我习惯早起'],[lambda s:s+'。',str],lambda s:1.58 if len(s)>6 else 1.18)
render('vi-south',['tinh tế','Bạn tôi tên An'],[lambda s:s+'.',str],lambda s:.7 if s=='tinh tế' else 1.1)
