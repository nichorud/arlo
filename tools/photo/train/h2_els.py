import sys;sys.argv=['x']
exec(open('t2/stu.py').read().split('\nif __name__')[0])
def ap(s,y):
    o=np.argsort(-s);y=y[o];return (np.cumsum(y)/np.arange(1,len(y)+1))[y>0].mean() if y.sum() else float('nan')
EK=list(EL);DT=(t['el']-t['el0']);tr=[i for i in T if T[i][8]=='tune'];te=[i for i in T if T[i][8]=='held']
YY=lambda ids:np.array([[1. if e in T[i][7].split(',') else 0 for e in EK] for i in ids],np.float32)
def lgs(X,Y,W0,l2,it=300,w=None):
    n=len(X);pb=np.clip(Y.mean(0),.01,.99);W=W0.copy();b=np.log(pb/(1-pb));V=W*0;vb=b*0;pw=np.sqrt((1-pb)/pb)
    for _ in range(it):
        P=1/(1+np.exp(-(X@W+b)));G=(P-Y)*(1+(pw-1)*Y)/n;V=.9*V-1.*(X.T@G+l2*(W-W0));vb=.9*vb-1.*G.sum(0);W+=V;b+=vb
    return W.astype(np.float32),b.astype(np.float32)
def go(trn,sc=30,l2=1.5e-2):
    X=N(PE[[px[i] for i in trn]]);Y=YY(trn);W0=((DT-DT.mean(0)*0).T/SC*sc).astype(np.float32);Wt,bt=lgs(X,Y,W0,l2)
    P=1/(1+np.exp(-(EI@Wt+bt)));Xs=np.r_[XI,np.repeat(S(GP[[gx[i] for i in trn]]),3,0)];Ys=np.r_[P,np.repeat(Y,3,0)].astype(np.float32);Ws,bs=lgs(Xs,Ys,np.zeros((1280,len(EK)),np.float32),3e-4,250);return (Wt,bt),(Ws,bs)
r=np.random.RandomState(0).permutation(len(tr));cv=[np.zeros((len(tr),len(EK))) for _ in(0,1)]
for f in range(4):
    a=r[f::4];A,B=go([tr[k] for k in np.setdiff1d(r,a)]);cv[0][a]=N(PE[[px[tr[k]] for k in a]])@A[0]+A[1];cv[1][a]=S(GP[[gx[tr[k]] for k in a]])@B[0]+B[1]
A,B=go(tr);h=[N(PE[[px[i] for i in te]])@A[0]+A[1],S(GP[[gx[i] for i in te]])@B[0]+B[1]];Yt=YY(tr);Yh=YY(te)
for k,e in enumerate(EK):
    s=np.r_[cv[1][:,k],h[1][:,k]];y=np.r_[Yt[:,k],Yh[:,k]];s0=np.r_[cv[0][:,k],h[0][:,k]];o=np.argsort(-s);n=int(y.sum())
    # recall while at least 3 in 4 named are right
    pr=np.cumsum(y[o])/np.arange(1,len(y)+1);ok=[j for j in range(len(y)) if pr[j]>=.75];j=max(ok) if ok else -1
    print(f'{e:10s} n {n:3d} teacher ap {ap(s0,y):.2f} student ap {ap(s,y):.2f} (held {ap(h[1][:,k],Yh[:,k]):.2f})  at 75% right finds {y[o][:j+1].sum():.0f}/{n}  cut {s[o][j] if j>=0 else 9:.2f}')
