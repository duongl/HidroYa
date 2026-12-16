"""Local, offline OmniVoice. Only the base model and HidroYa assets are loaded."""
import os
from pathlib import Path
import torch
import numpy as np
import soundfile as sf
from omnivoice import OmniVoice

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "voice" / "models"
OUT.mkdir(exist_ok=True)
SEED = {
    "ja": ("こんにちは。今日は一緒に、きれいな日本語の発音を練習しましょう。", "female, young adult, moderate pitch"),
    "zh": ("大家好，今天我们一起练习普通话。请仔细听，然后跟我读。", "female, young adult, moderate pitch"),
    "en": ("Welcome back. Let's practise our English together. Listen carefully and repeat after me.", "female, young adult, british accent, moderate pitch"),
    "vi-north": ("Chào các bạn. Hôm nay chúng mình cùng luyện đọc tiếng Việt, từ những câu đơn giản nhất.", None),
    "vi-central": ("Chào các bạn. Hôm nay chúng ta cùng luyện đọc tiếng Việt, từ những câu đơn giản nhất.", None),
    "vi-south": ("Chào các bạn. Hôm nay chúng ta cùng luyện đọc tiếng Việt, từ những câu đơn giản nhất.", None),
}

def load():
    print('Loading offline checkpoint', flush=True)
    torch.set_num_threads(4)
    m=OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0", dtype=torch.float16, attn_implementation='sdpa')
    print('Loaded', m.sampling_rate,torch.cuda.memory_allocated()/1e9,flush=True)
    return m.eval()

def seed(model):
    for i,(code,(sentence,style)) in enumerate(SEED.items()):
        dest=OUT / (code+'.wav')
        if not style or dest.exists(): continue
        torch.manual_seed(7843+i)
        y=model.generate(text=sentence,language=code,instruct=style,num_step=32,speed=0.95)[0]
        print(code, y.shape,np.max(np.abs(y)), flush=True)
        sf.write(dest,y,model.sampling_rate)

if __name__=="__main__":
    seed(load())
