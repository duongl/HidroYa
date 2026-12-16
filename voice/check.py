"""Decode every published clip, check mappings, then make a comparison sample."""
import json
import numpy as np
from pathlib import Path
import soundfile as sf

root=Path(__file__).resolve().parents[1]
audio=json.loads((root/'src'/'audio.json').read_text(encoding='utf8'))
samples=[]
seen=set()
for code,entries in audio.items():
    data=json.loads((root/'voice'/'models'/(code+'.json')).read_text())
    assert len(data['loss'])==data['steps'] and np.isfinite(data['loss']).all()
    for i,path in enumerate(entries.values()):
        if path in seen: continue
        seen.add(path)
        x,sr=sf.read(root/'public'/path.lstrip('/'))
        assert sr==24000 and x.ndim==1 and len(x)>sr*.18 and np.isfinite(x).all(),path
        assert np.max(np.abs(x))>.015 and np.mean(x*x)>.000001,path
        if i==0 and code.startswith('vi-'):
            samples.append(x)
            samples.append(np.zeros(14400))
print(len(seen),'clips decoded')
sf.write(root/'public'/'HidroYa-Bac-Trung-Nam.mp3',np.concatenate(samples),24000)
