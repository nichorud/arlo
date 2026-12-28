# targets.py : teacher's features (PCA) and its answers for every photo -> tg.npz (without the fresh and held-out photos in training)
src=open('ev.py').read().split("for q,kd in enumerate")[0]
exec(src.replace("use=sorted({ix[i] for i in list(C)+list(H)+list(FR) if i in ix})","use=sorted(set(ix.values()))"))
E=set(FR)|{i for i in H if H[i][8]=='held'};ids=[I[k] for k in use];tr=torch.tensor([i not in E for i in ids])
X=torch.cat([fe[k] for k in('r17','pool','m17')],1);cov=X[tr].T@X[tr]/tr.sum();w,V=torch.linalg.eigh(cov);w,V=w.flip(0),V.flip(1)
P=X@V[:,:512];print('kept',float(w[:512].sum()/w.sum()));Z=(P-P[tr].mean(0))/P[tr].std(0)*(w[:512]/w[0])**.25
out={'i':np.array(ids),'f':Z.numpy().astype('f2'),'tr':tr.numpy()}
D=dict(C);HL={i:v[4]+'|'+v[5] for i,v in H.items() if v[8]=='tune'};D.update(HL)
Kp=X@V[:,:3000]
for q,kd in enumerate(('roof','gables')):
    y={i:cv.Y(kd,sp(v)[q]) for i,v in D.items() if i in j and i not in E and sp(v)[q]!='?'};k=list(y);T=torch.stack([y[i] for i in k])
    Wt,b=cv.fit(Kp[[j[i] for i in k]],T,1e-3);lo=Kp@Wt+b;out['l_'+kd]=lo.numpy().astype('f4');h=np.full((len(ids),T.shape[1]),np.nan,'f4')
    for i in k:h[j[i]]=y[i].numpy()
    out['y_'+kd]=h
    f=[(j[i],cv.Y(kd,sp(v)[q])) for i,v in FR.items() if i in j and sp(v)[q]!='?']
    print(kd,len(k),'fresh %.3f'%np.mean([t[lo[a].argmax()].item() for a,t in f]),flush=True)
np.savez('tg.npz',**out);print(len(ids),int(tr.sum()))
