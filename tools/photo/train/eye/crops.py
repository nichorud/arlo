# cache the teacher's crops as 320 px squares: crops.npy + crops.json (ids)
import sys,json,glob,os;sys.path.insert(0,'.')
import numpy as np;from PIL import Image;from concurrent.futures import ThreadPoolExecutor
from feat import crop
L=json.load(open('l1.json'));B=json.load(open('b1.json'));L.update(json.load(open('l2.json')));B.update(json.load(open('b2.json')))
for f in sorted(glob.glob('pool/zl*.json')):
    Z=json.load(open(f));p=dict(l.split() for l in open(f.replace('/zl','/l').replace('.json','.txt')))
    for i,z in Z.items():
        if z.get('box'):
            b=dict(z['box']);t=z.get('trim')
            if t:b.update(x0=t['x0'],x1=t['x1'])
            L[i]=p[i];B[i]=b
ids=list(L);X=np.lib.format.open_memmap('crops.npy','w+',np.uint8,(len(ids),320,320,3))
import torch
def g(k):
    x,_=crop(L[ids[k]],B.get(ids[k]));a=((x.permute(1,2,0).numpy()+1)*127.5).round().clip(0,255).astype('u1');X[k]=np.asarray(Image.fromarray(a).resize((320,320),Image.LANCZOS))
with ThreadPoolExecutor(3) as e:list(e.map(g,range(len(ids))))
X.flush();json.dump(ids,open('crops.json','w'));print(len(ids))
