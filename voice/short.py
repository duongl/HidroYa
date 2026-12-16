"""Retake short, isolated syllables with bounded durations instead of sentence estimates."""
from base import load, ROOT, torch, np, sf
from train import restore
import json,sys

def retake(m,code,rows):
    folder=ROOT/'public'/'audio'/code
    prompt=restore(m,code)
    buffer=[]
    for row in rows:
        text=row['spoken']
        if code=='ja':
            if row['kind']=='kana':
                text={'は':'ハ','へ':'ヘ','を':'オ','ん':'ン'}.get(row['text'],text)
                duration=.41
            elif row['kind']=='word':
                duration=.22+len(text)*.125
            elif text in ['提案を検討した上で決めます。','日本語の本です。','桜が咲きました。']:
                duration={'提案を検討した上で決めます。':2.53,'日本語の本です。':1.42,'桜が咲きました。':1.46}[text]
            else: continue
        elif code=='zh' and row['kind']=='word':
            duration=.49 if len(text)==1 else .70
        else:continue
        buffer.append((text,duration,row['name']))
    for start in range(0,len(buffer),8):
        batch=buffer[start:start+8]
        torch.manual_seed(311+start)
        texts=[x[0] for x in batch]
        audio=m.generate(text=texts,language=code,voice_clone_prompt=prompt,duration=[x[1] for x in batch],num_step=24)
        for (s,d,name),y in zip(batch,audio):
            assert np.isfinite(y).all() and np.max(abs(y))>.01
            sf.write(folder/(name+'.mp3'),y,m.sampling_rate)
        print(code,texts,flush=True)

if __name__=='__main__':
    m=load()
    rows=json.loads((ROOT/'voice'/'script.json').read_text(encoding='utf8'))
    for code in sys.argv[1:] or ['zh','ja']:retake(m,code,rows[code])
