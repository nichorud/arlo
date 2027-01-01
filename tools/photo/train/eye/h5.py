# style and part heads: fit(Z standardised X, ids) -> [('style',ks,W,b),('parts',ks,W,b)] ; targets from tg2.py, limits from lim4.json
import numpy as np,json,torch,os
def fit(X,ids,L2=(1e-4,2e-5),log=0,rows=None):
    t=np.load('tg4.npz');use=torch.tensor(t['use']) if rows is None else rows;k=torch.where(use)[0];A=X[k];U,s,_=torch.linalg.svd(A@A.T);m=s>1e-7*s[0];U=U[:,m];s=s[m].sqrt();R=U*s;B=A.T@(U/s);P=torch.tensor(t['P'])[k].float();Q=torch.tensor(t['Q'])[k].float();W9=torch.tensor(t['W'])[k].float()
    T=json.load(open('tst4.json'));w=torch.tensor([5. if ids[i] in T else 1. for i in k.tolist()]);w/=w.sum()
    def go(n,f,l2,b0):
        W=torch.zeros(R.shape[1],n,requires_grad=True);b=torch.full((n,),b0,requires_grad=True);op=torch.optim.LBFGS([W,b],max_iter=45,line_search_fn='strong_wolfe')
        def c():op.zero_grad();l=f(R@W+b)+l2/2*(W*W).sum();l.backward();return l
        op.step(c);return B@W.detach(),b.detach()
    a=go(P.shape[1],lambda y:-(w*(y.log_softmax(1)*P).sum(1)).sum(),L2[0],0.);p=go(Q.shape[1],lambda y:(torch.nn.functional.binary_cross_entropy_with_logits(y,Q,reduction='none')*W9).mean(0).sum(),L2[1],-3.)
    lim=json.load(open('lim4.json')) if os.path.exists('lim4.json') else {};ks=[str(x) for x in t['K']]
    if not log:# parts no limit was found for stay out; the limit sits at one half
        g=[i for i,x in enumerate(ks) if x in lim];p=(p[0][:,g],p[1][g]-torch.tensor([lim[ks[i]] for i in g]));ks=[ks[i] for i in g]
    return[('style',[str(x) for x in t['sk']],*a),('parts',ks,*p)]
if __name__=='__main__':
    import sys
    Zf=sys.argv[1];ids=[str(i) for i in np.load('tg4.npz')['ids']];ix={i:k for k,i in enumerate(ids)};Z=torch.cat([torch.tensor(np.load(f)) for f in Zf.split(',')]);t=np.load('tg4.npz');L=json.load(open('/home/user/arlo/tools/photo/truth.json'))['houses'];tr=torch.tensor(t['use']);M=Z[tr].mean(0);D=Z[tr].std(0)+1e-3;X=(Z-M)/D/Z.shape[1]**.5
    fold=torch.tensor([int(i[-1],16)%6==0 if len(i)==16 else False for i in ids])
    S,Pt=fit(X,ids,log=1,rows=tr&~fold);Y=X@S[2]+S[3];p=torch.softmax(Y,1);sk=S[1];JJ=[]
    for nm in('hst','fst'):
        H=json.load(open(nm+'.json'));r={i:Y[ix[i]].argsort(descending=True)[:3].tolist() for i in H};print(nm,'top1 %.2f top3 %.2f'%(np.mean([sk[r[i][0]] in H[i] for i in H]),np.mean([any(sk[q] in H[i] for q in r[i]) for i in H])));JJ+=list(H.items())
    for th in(.25,.3,.35,.4,.5,.6):g=[(i,v) for i,v in JJ if p[ix[i]].max()>=th];print('  sure %.2f: %d of %d, right %.2f'%(th,len(g),len(JJ),np.mean([sk[p[ix[i]].argmax()] in v for i,v in g])))
    MP=dict(tur='turret',ht='timber',arch='arch',stacked='gallery',giant='portico',tile='tile',metal='metal',shut='shutters',bay='bay',solar='solar',glass='glass');Q=X@Pt[2]+Pt[3];held=[i for i in json.load(open('held.json')) if i in ix];te=torch.where(fold)[0];lim={};T9=torch.tensor(t['Q'])
    for c,k in enumerate(Pt[1]):
        v=Q[te,c].numpy();a=T9[te,c].numpy();m=(a>.5)|(a<.2);v=v[m];y=(a[m]>.5)*1.
        if k in MP:v=np.r_[v,Q[[ix[i] for i in held],c].numpy()];y=np.r_[y,[float(MP[k] in L[i][7].split(',')) for i in held]]
        r=np.argsort(-v);cs=np.cumsum(y[r]);pr=cs/(1+np.arange(len(r)));g=np.where((pr>=.75)&(cs>=3))[0]
        if len(g):a=g[-1];lim[k]=float((v[r[a]]+v[r[min(a+1,len(r)-1)]])/2);print('%-8s limit %.2f right %d of %d, there %d'%(k,1/(1+np.exp(-lim[k])),cs[a],a+1,y.sum()))
        else:print('%-8s -  there %d'%(k,y.sum()))
    json.dump(lim,open('lim4.json','w'))
