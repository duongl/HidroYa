"""Prepare new synthetic regional prompts, independently of any channel recordings.
Needs the standalone VieNeu-TTS v3 Turbo distribution (Apache-2.0).
"""
from pathlib import Path
import numpy as np
import soundfile as sf
from vieneu.v3turbo import V3TurboVieNeuTTS

out = Path(__file__).resolve().parent / 'models'
out.mkdir(exist_ok=True)
np.random.seed(3901)
tts=V3TurboVieNeuTTS(device='cpu',backend='onnx',threads=4)
for area,left,right,alpha in [
    ('north','Ngọc Huyền','Đoan Trang',.56),
    ('central','Ngọc Trân','Quang Sơn',.78),
    ('south','Mỹ Duyên','Thục Đoan',.56)
]:
    a,b=map(tts.get_preset_voice,(left,right))
    mixed=a['speaker_emb']*alpha+b['speaker_emb']*(1-alpha)
    mixed*=np.linalg.norm(a['speaker_emb'])/np.linalg.norm(mixed)
    intro='chúng mình' if area=='north' else 'chúng ta'
    sentence=f'Chào các bạn. Hôm nay {intro} cùng luyện đọc tiếng Việt, từ những câu đơn giản nhất.'
    y=tts.infer(sentence,voice={**a,'speaker_emb':mixed})
    print(area,len(y)/tts.sample_rate)
    sf.write(out/f'vi-{area}.wav',y,tts.sample_rate)
