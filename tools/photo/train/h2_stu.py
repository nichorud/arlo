exec(open('t2/pr.py').read().split("if __name__")[0])
g=np.load('t2/gap_im.npz');GI=g['i'];GF=g['f'].mean(1);z=np.load('t2/gap_pex.npz');gx={str(i):k for k,i in enumerate(z['i'])};GP=z['f'].mean(1);gm=GF.mean(0);gs=GF.std(0)+.05
S=lambda f:(f-gm)/gs/np.sqrt(1280)*3
XI=S(GF);EI=N(E[GI])
def sm(P):P=np.exp(P-P.max(1,keepdims=True));return P/P.sum(1,keepdims=True)
def softreg(X,Y,w,l2,it=250):# plain soft targets
    W=np.zeros((X.shape[1],Y.shape[1]),np.float32);b=np.zeros(Y.shape[1],np.float32);V=W*0;vb=b*0;w=(w/w.sum())[:,None]
    for _ in range(it):
        P=sm(X@W+b);G=(P-Y)*w;V=.9*V-1.5*(X.T@G+l2*W);vb=.9*vb-1.5*G.sum(0);W+=V;b+=vb
    return W,b
def both(ks,col,tr,extra,text,sc,l2t=2e-3,l2s=3e-4,wt=3.):
    X,Y=data(ks,col,tr);Xn=N(X);A,B=(Xn,Y) if not extra else (np.r_[Xn,N(extra[0])],np.r_[Y,extra[1]])
    W0=None if text is None else (text-text.mean(0)).T.astype(np.float32)*sc/SC;Wt,bt=soft(A,B,l2t,300,W0);P=sm(EI@Wt+bt)
    Xs=np.r_[XI,S(GP[[gx[i] for i in tr]])];Ys=np.r_[P,Y/Y.sum(1,keepdims=True)];w=np.r_[np.ones(len(XI)),np.full(len(tr),wt)];Ws,bs=softreg(Xs,Ys,w,l2s);return (Wt,bt),(Ws,bs)
SPEC={'color':(list(H['color']),6,None,t['color'],30),'roof':(list(H['rf']),4,('roof',['f','s','h','s','x']),None,0),'garage':(list(H['gar']),2,None,None,0),'floors':(['1','2','3'],1,('stories',['1','12','2','3']),None,0)}
if __name__=='__main__':
    for nm in sys.argv[1:] or SPEC:
        ks,col,ex_,tx,sc=SPEC[nm];ex2=ex(ex_[0],ex_[1],ks) if ex_ else None
        tr=[i for i in T if T[i][8]=='tune' and T[i][col]!='?'];te=[i for i in T if T[i][8]=='held' and T[i][col]!='?']
        def sc_(m,ids,St):
            X,Y=data(ks,col,ids);F=S(GP[[gx[i] for i in ids]]) if St else N(X);return Y[range(len(ids)),(F@m[0]+m[1]).argmax(1)]
        r=np.random.RandomState(0).permutation(len(tr));o=[[],[]]
        for f in range(4):
            a=[tr[k] for k in r[f::4]];b=[tr[k] for k in np.setdiff1d(r,r[f::4])];A,B=both(ks,col,b,ex2,tx,sc);o[0]+=list(sc_(A,a,0));o[1]+=list(sc_(B,a,1))
        A,B=both(ks,col,tr,ex2,tx,sc);print(nm,'teacher cv %.3f held %.3f | student cv %.3f held %.3f'%(np.mean(o[0]),sc_(A,te,0).mean(),np.mean(o[1]),sc_(B,te,1).mean()),flush=True)
