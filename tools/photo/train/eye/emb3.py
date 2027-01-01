# emb3.py OUT.npz BOX.json DIR [CROPS.npy]: large network's embedding and the 320 px crop of every photo that has a house box
import sys,json;from feat import *
out,bf,D=sys.argv[1:4];B0=json.load(open(bf));B={}
for i,z in B0.items():
    if z.get('box'):
        b=dict(z['box']);t=z.get('trim')
        if t:b.update(x0=t['x0'],x1=t['x1'])
        B[i]=b
ids=sorted(B);S=Sig(lay=());P=[];t=time.time();ex=ThreadPoolExecutor(3);X=np.zeros((len(ids),320,320,3),'u1')
def g(k):
    x,_=crop(f'{D}/{ids[k]}.jpg',B[ids[k]]);a=((x.permute(1,2,0).numpy()+1)*127.5).round().clip(0,255).astype('u1');X[k]=np.asarray(Image.fromarray(a).resize((320,320),Image.LANCZOS));return x
with torch.no_grad():
    for k in range(0,len(ids),8):
        c=list(ex.map(g,range(k,min(k+8,len(ids)))))
        with torch.autocast('cpu',torch.bfloat16):e,o=S(torch.stack(c))
        P.append(F.normalize(e.float(),dim=1).numpy())
        if k%80==0:print(k,len(ids),int(time.time()-t),flush=True)
np.savez(out,i=np.array(ids),v=np.concatenate(P));np.save(out.replace('.npz','_x.npy'),X);print('done')
