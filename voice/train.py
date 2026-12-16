"""Fit independent rank-4 residuals to masked OmniVoice audio tokens on a 6 GB GPU."""
from base import OUT, SEED, load, seed, torch, sf
from safetensors.torch import save_file, load_file
from torch import nn
import json, sys
import numpy as np

class Adapter(nn.Module):
    def __init__(self, layer):
        super().__init__()
        self.original=layer
        self.down=nn.Linear(layer.in_features,4,bias=False,device=layer.weight.device)
        self.up=nn.Linear(4,layer.out_features,bias=False,device=layer.weight.device)
        nn.init.zeros_(self.up.weight)

    def forward(self,x):
        return self.original(x)+self.up(self.down(x.float())).to(x.dtype)

def install(m):
    m.requires_grad_(False)
    for layer in m.llm.layers[-4:]:
        for key in ("q_proj","v_proj"):
            base=getattr(layer.self_attn,key)
            if isinstance(base,Adapter): base=base.original
            setattr(layer.self_attn,key,Adapter(base))
    return {k:v for k,v in m.named_parameters() if v.requires_grad}

def make_prompt(m, path, text):
    y,sr=sf.read(path,dtype='float32')
    return m.create_voice_clone_prompt(ref_audio=(torch.from_numpy(y),sr),ref_text=text,preprocess_prompt=False)

def restore(m,code):
    weights=install(m)
    saved=load_file(OUT/f'{code}.safetensors')
    assert weights.keys()==saved.keys()
    with torch.no_grad():
        for k,v in weights.items(): v.copy_(saved[k])
    return make_prompt(m,OUT/f'{code}.wav',SEED[code][0])

def train(m,code):
    torch.manual_seed(9130+list(SEED).index(code))
    lang=code[:2]
    text=SEED[code][0]
    dest=OUT/f'{code}.safetensors'
    if dest.exists(): return
    print('fitting',code,flush=True)
    prompt=make_prompt(m,OUT/f'{code}.wav',text)
    weights=install(m)
    opt=torch.optim.AdamW(weights.values(),lr=0.0007,weight_decay=.01)
    tokens=prompt.ref_audio_tokens.clone().long().to(m.device)
    length=tokens.shape[-1]
    inputs=m._prepare_inference_inputs(text,length,lang=lang)
    original=inputs["input_ids"]
    labels=torch.full_like(original,-100)
    full=torch.ones((1,1,original.shape[-1],original.shape[-1]),device=m.device,dtype=torch.bool)
    losses=[]
    for step in range(24):
        opt.zero_grad(set_to_none=True)
        mask=torch.rand_like(tokens,dtype=torch.float32)<(.38+.5*(step%5)/4)
        ids=original.clone()
        ids[0,:,-length:]=torch.where(mask,m.config.audio_mask_id,tokens)
        labels[0,:,-length:]=torch.where(mask,tokens,-100)
        loss=m(input_ids=ids,audio_mask=inputs['audio_mask'],attention_mask=full,labels=labels).loss
        loss.backward()
        nn.utils.clip_grad_norm_(list(weights.values()),1.0,error_if_nonfinite=True)
        opt.step()
        losses.append(round(loss.item(),5))
    report=dict(code=code,steps=len(losses),rank=4,params=sum(v.numel() for v in weights.values()),loss=losses,seconds=round(sf.info(OUT/f'{code}.wav').duration,3))
    print(report,flush=True)
    (OUT/f'{code}.json').write_text(json.dumps(report,indent=2))
    save_file({k:v.detach().contiguous().cpu() for k,v in weights.items()},dest)

if __name__=='__main__':
    model=load()
    seed(model)
    for code in sys.argv[1:] or SEED: train(model,code)
