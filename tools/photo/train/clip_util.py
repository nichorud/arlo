import numpy as np,gzip,html,regex as re,onnxruntime as ort
from PIL import Image
def b2u():
    bs=list(range(33,127))+list(range(161,173))+list(range(174,256));cs=bs[:];n=0
    for b in range(256):
        if b not in bs: bs.append(b);cs.append(256+n);n+=1
    return dict(zip(bs,map(chr,cs)))
BE=b2u();mg=gzip.open('open_clip/bpe_simple_vocab_16e6.txt.gz').read().decode().split('\n')[1:49152-256-2+1];mg=[tuple(m.split()) for m in mg]
voc=list(BE.values());voc=voc+[v+'</w>' for v in voc]+[''.join(m) for m in mg]+['<s>','</s>'];ENC={v:i for i,v in enumerate(voc)};RK={m:i for i,m in enumerate(mg)}
def bpe(t):
    w=list(t[:-1])+[t[-1]+'</w>']
    while len(w)>1:
        p=min(((w[i],w[i+1]) for i in range(len(w)-1)),key=lambda q:RK.get(q,1e9))
        if p not in RK: break
        o=[];i=0
        while i<len(w):
            if i<len(w)-1 and (w[i],w[i+1])==p:o.append(w[i]+w[i+1]);i+=2
            else:o.append(w[i]);i+=1
        w=o
    return [ENC[x] for x in w]
def tok(s):
    r=[49406]
    for t in re.findall(r"'s|'t|'re|[\p{L}]+|[\p{N}]|[^\s\p{L}\p{N}]+",s.lower()): r+=bpe(''.join(BE[b] for b in t.encode()))
    r=r[:76]+[49407];return r+[0]*(77-len(r))
MEAN=np.array([.48145466,.4578275,.40821073],np.float32);STD=np.array([.26862954,.26130258,.27577711],np.float32)
def load(p):
    im=Image.open(p).convert('RGB');W,H=im.size
    # keep the whole house: pad to a square no wider than 4:3, never crop more than a little
    s=max(W,H);c=Image.new('RGB',(s,s),(122,116,104));c.paste(im,((s-W)//2,(s-H)//2));c=c.resize((224,224),Image.BICUBIC)
    return ((np.asarray(c,np.float32)/255-MEAN)/STD).transpose(2,0,1)
def sess(p,n=4):
    o=ort.SessionOptions();o.intra_op_num_threads=n;return ort.InferenceSession(p,o,providers=['CPUExecutionProvider'])
def text(S,L):
    T=np.array([tok(x) for x in L]);d={}
    for i in S.get_inputs(): d[i.name]=(T if 'mask' not in i.name else (T!=0).astype(int)).astype(np.int32 if 'int32' in i.type else np.int64)
    e=S.run(None,d)[0];return e/np.linalg.norm(e,axis=1,keepdims=True)
