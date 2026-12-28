# ev.py : tuned cross-check and fresh photos, for the label sets so far
import sys;sys.path.insert(0,'.')
import glob,json,os,numpy as np,torch,cv
F=[np.load(f) for f in('f1.npz','f2.npz')]+[np.load(f) for f in sorted(glob.glob('pool/f[0-9]*.npz'))]
I=[str(i) for f in F for i in f['i']];ix={i:k for k,i in enumerate(I)};H=cv.H;FR=json.load(open('fresh.json'));sp=lambda v:v.split('|') if '|' in v else (v[:-1],v[-1])
A={i:v[:2] for i,v in cv.L.items() if i not in H and i not in FR};B=dict(A);B.update(json.load(open('new.json')));C=dict(B);C.update(json.load(open('rev.json')))
Gx=lambda f:f(np.array)
parts={'pool':[f['p'] for f in F],'m17':[f['g'][:,0].astype('f4').mean((2,3)) for f in F],'m22':[f['g'][:,1].astype('f4').mean((2,3)) for f in F],'r17':[f['g'][:,0,:,:6].astype('f4').reshape(len(f['i']),1152,3,2,3,3).mean((3,5)).reshape(len(f['i']),-1) for f in F]}
use=sorted({ix[i] for i in list(C)+list(H)+list(FR) if i in ix});r={k:j for j,k in enumerate(use)};fe={}
for k,v in parts.items():a=torch.tensor(np.concatenate(v).astype('f4'));m,s=a.mean(0),a.std(0)+1e-3;fe[k]=(a[use]-m)/s/a.shape[1]**.5
j={i:r[ix[i]] for i in ix if ix[i] in r}
for q,kd in enumerate(('roof','gables')):
    y=lambda D:[(j[i],cv.Y(kd,sp(v)[q])) for i,v in D.items() if i in j and sp(v)[q]!='?']
    tu=y({i:v[4]+'|'+v[5] for i,v in H.items() if v[8]=='tune'});fr=y(FR)
    for ks in(['r17','pool','m17'],):
        X=torch.cat([fe[k] for k in ks],1);U,s,_=torch.linalg.svd(X@X.T);g=s>1e-6*s[0];K=U[:,g]*s[g].sqrt()
        def ac(tr,te,l2):w,b=cv.fit(K[[t[0] for t in tr]],torch.stack([t[1] for t in tr]),l2);return [t[1][(K[t[0]]@w+b).argmax()].item() for t in te]
        for nm,D in(('+review',C),):
            ot=y(D);o=[]
            for l2 in(1e-3,):
                c=[]
                for sd in range(3):
                    pm=torch.randperm(len(tu),generator=torch.Generator().manual_seed(sd)).tolist()
                    for f in range(5):t=set(pm[f::5]);c+=ac([tu[k] for k in range(len(tu)) if k not in t]+ot,[tu[k] for k in t],l2)
                o.append('cv %.3f fresh %.3f'%(np.mean(c),np.mean(ac(tu+ot,fr,l2))))
            print(kd,'+'.join(ks),nm,len(ot),o,flush=True)
