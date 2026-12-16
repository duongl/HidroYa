from base import load, ROOT, torch, sf
from train import restore
m=load()
prompt=restore(m,'ja')
out=ROOT/'tmp'/'takes'
out.mkdir(exist_ok=True)
for i,letter in enumerate(['ム','ル','オ','レ','ラ','リ']):
    torch.manual_seed(25+i)
    texts=[letter+'、'+letter+'、'+letter+'。',letter+'ー。',letter+'。',letter+'、'+letter+'。',letter+'う。',letter+'ン。']
    ys=m.generate(text=texts,language='ja',voice_clone_prompt=prompt,duration=[1.8,.67,.47,1.25,.6,.55],num_step=32)
    for j,y in enumerate(ys):sf.write(out/f'sound{i}-{j}.wav',y,24000)
    print(letter)
