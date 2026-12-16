"""Apply the previously audited takes. Recheck after any model or seed change."""
import json
from pathlib import Path
import soundfile as sf
import numpy as np

root=Path(__file__).resolve().parents[1]
source=root/'tmp'/'takes'
audio=json.loads((root/'src'/'audio.json').read_text(encoding='utf8'))
def save(lang,text,name,trim=None):
    wave,sr=sf.read(source/(name+'.wav'))
    if trim is not None:
        wave=wave[:int(trim*sr)]
        wave[-300:]*=np.linspace(1,0,300)
    dest=root/'public'/audio[lang][text].lstrip('/')
    sf.write(dest,wave,sr)

for text,idx in {'す':2,'せ':2,'へ':2,'め':0,'ゆ':0,'ろ':0,'自然':0,'日本語の本です。':0}.items():
    save('ja',text,'ja-'+text+'-'+str(idx))
for i,text in enumerate('むるおれらり'):
    save('ja',text,'sound'+str(i)+('-0' if i<3 else '-2'),.58 if i<3 else None)
for text in ['proportion','fluctuate','friend','achieve','evidence','insight','nuance']:
    save('en',text,'en-'+text+'-1')
for text in ['我们有共同的目标','我习惯早起']:
    save('zh',text+'。','zh-'+text+'-0')
for text in ['tinh tế','Bạn tôi tên An']:
    save('vi-south',text+('.' if 'An' in text else ''),'vi-south-'+text+'-0')
