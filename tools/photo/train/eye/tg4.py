# targets like tg2.py for old crops + new photos (new ones only where the large network sees a house) -> tg4.npz
import json,numpy as np,torch
torch.set_num_threads(4);zs=np.load('zs.npz');z3=np.load('zsm.npz');w=np.load('im.npz');w3=np.load('mm.npz')
c=json.load(open('crops.json'));pos={str(i):k for k,i in enumerate(w['i'])};o=[pos[i] for i in c];ids=c+[str(i) for i in w3['i']];ix={i:k for k,i in enumerate(ids)};n0=len(c)
cat=lambda k:torch.tensor(np.concatenate([zs[k][o],z3[k]])).float();st,pt,no=cat('st'),cat('pt'),cat('no');V=torch.tensor(np.concatenate([w['v'][o],w3['v']])).float();E=V.numpy();m0=V[:n0].mean(0);V=V-m0
sk=[str(s) for s in zs['stk']];T=json.load(open('tst.json'));L3=json.load(open('labm.json'));T.update(L3);n=len(sk);t=json.load(open('/home/user/arlo/tools/photo/truth.json'))['houses']
def fit(tr,l2,a,sc0=60.):
    B=(st-a*st[:n0].mean(0))*sc0;k=[ix[i] for i in tr];Y=torch.zeros(len(k),n)
    for r,i in enumerate(tr):
        for s in T[i]:Y[r,sk.index(s)]=1
    X=V[k];A=torch.zeros(len(k),n,requires_grad=True);b=torch.zeros(n,requires_grad=True);K=X@X.T;op=torch.optim.LBFGS([A,b],max_iter=60,line_search_fn='strong_wolfe')
    def q():
        op.zero_grad();p=torch.log_softmax(B[k]+100*K@A+b,1);l=-torch.logsumexp(p+torch.log(Y+1e-9),1).mean()+l2*100*(A*(K@A)).sum()+1e-3*(b*b).sum();l.backward();return l
    op.step(q);return B+100*V@(X.T@A.detach())+b.detach()
S=fit(sorted(T),1e-2,.5)
for nm in('hst','fst'):H=json.load(open(nm+'.json'));print('teacher',nm,np.mean([sk[S[ix[i]].argmax()] in H[i] for i in H]))
P=torch.softmax(S*.8,1)
for i,v in T.items():
    a=torch.tensor([float(s in v) for s in sk]);q=P[ix[i]]*a+1e-4*a;P[ix[i]]=.9*q/q.sum()+.1*P[ix[i]]
CUT=dict(tur=120,logs=85,ht=170,brk=130,arch=110,arcd=50,wrap=130,stacked=200,giant=110,tile=160,metal=250,shut=550,agl=18,bay=110,solar=25,glass=70,hbal=30)
MP=dict(tur='turret',ht='timber',arch='arch',stacked='gallery',giant='portico',tile='tile',metal='metal',shut='shutters',bay='bay',solar='solar',glass='glass')
pk=list(zs['ptk']);ho=st.max(1).values>no.max(1).values;J=torch.where(ho[:n0])[0];K=list(CUT);Q=torch.zeros(len(ids),len(K));W=torch.ones(len(ids),len(K))
for c_,k in enumerate(K):
    v=pt[:,pk.index(k)];r=v[J].sort(descending=True).values;Q[:,c_]=torch.sigmoid((v-r[CUT[k]])/(r.std()*.3))
    if k in MP:
        for i,h in t.items():
            if i in ix:Q[ix[i],c_]=.95 if MP[k] in h[7].split(',') else .03;W[ix[i],c_]=3
ex=set(json.load(open('held.json')))|set(json.load(open('fr3.json')));use=np.array([i not in ex and (k<n0 or bool(ho[k]) or i in L3) for k,i in enumerate(ids)])
c0=P.argmax(1).numpy();cf=P.max(1).values.numpy()
for k,s in enumerate(sk):
    r=[j for j in range(n0,len(ids)) if c0[j]==k and use[j] and ids[j] not in L3];r.sort(key=lambda j:-cf[j])
    for j in r[0 if s=='aframe' else 80:]:use[j]=False
np.savez('tg4.npz',P=P.numpy(),Q=Q.numpy(),W=W.numpy(),use=use,sk=np.array(sk),K=np.array(K),e=E.astype('f2'),ids=np.array(ids),n0=n0,ho=ho.numpy());json.dump(T,open('tst4.json','w'));a=P[use].argmax(1);print(use.sum(),{s:int((a==k).sum()) for k,s in enumerate(sk)});print(dict(zip(K,Q[use].gt(.5).sum(0).tolist())))
