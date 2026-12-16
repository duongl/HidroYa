"""Render only known lesson lines. No learner data enters this process."""
from base import load, OUT, ROOT, sf, torch, np
from train import restore
import json,sys

def render(m,code,rows,attempt=0):
    folder=ROOT/'public'/'audio'/code
    folder.mkdir(exist_ok=True,parents=True)
    todo=[r for r in rows if not (folder/(r['name']+'.mp3')).exists()]
    if not todo:return
    if attempt>3:
        raise ValueError(f"Không dựng được âm thanh cho {code}: {[r['text'] for r in todo]}")
    prompt=restore(m,code)
    lang=code[:2]
    for start in range(0,len(todo),6):
        batch=todo[start:start+6]
        torch.manual_seed(int(batch[0]['name'][:7],16)+attempt*79)
        texts=[r['spoken']+('。' if lang in ('zh','ja') else '.') if r['kind'] not in ('line','alphabet') else r['spoken'] for r in batch]
        durations=[(.61 if len(t)==1 else .92) if lang=='zh' and r['kind']=='alphabet' else None for t,r in zip(texts,batch)]
        if lang=="ja" and all(r["kind"]=="word" for r in batch):
            def katakana(text):
                return ''.join(chr(ord(c)+96) if 'ぁ'<=c<='ゖ' else c for c in text)
            texts=[katakana(r["spoken"])+"。" for r in batch]
            durations=[.35+.134*len(r["spoken"]) for r in batch]
        if lang in ("en","vi") and all(r["kind"]=="word" for r in batch):
            durations=[min(1.7,.78+.05*len(t)+attempt*.07) for t in texts]
        audio=m.generate(text=texts,duration=durations if any(durations) else None,language=lang,voice_clone_prompt=prompt,speed=.92,num_step=24)
        assert len(audio)==len(batch)
        for row,wav in zip(batch,audio):
            if len(wav)<.19*m.sampling_rate or not np.isfinite(wav).all() or np.max(abs(wav))<.01:
                print('Bad output',row,flush=True)
                continue
            dest=folder/(row['name']+'.mp3')
            tmp=dest.with_suffix('.tmp')
            sf.write(tmp,wav,m.sampling_rate,format='MP3')
            tmp.replace(dest)
        print(code,start+len(batch),'/',len(todo),[round(len(y)/m.sampling_rate,2) for y in audio],flush=True)

    render(m,code,todo,attempt+1)

if __name__=='__main__':
    rows=json.loads((OUT.parent/'script.json').read_text(encoding='utf8'))
    model=load()
    for code in sys.argv[1:] or rows:
        render(model,code,rows[code])
