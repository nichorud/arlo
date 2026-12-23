# linear probe on the big model's embeddings, seeded by hand labels; prints sheets to review
from clip_util import *;import sys,glob,re as R
from sheet import sheet
z=np.load('emb_im.npz');I=[str(x) for x in z['i']];E=z['e'].astype(np.float32);ix={}
for n,i in enumerate(I): ix.setdefault(i[:6],n)
C=['craftsman','cape','colonial','ranch','foursquare','prairie','queenanne','farmhouse','modern','spanish','tudor','rowhouse','bungalow','newtrad','shotgun','brownstone','twoflat','other','none']
def labels():
    L={}
    for f in sorted(glob.glob('lab[0-9]*.txt')):
        for l in open(f):
            w=l.split()
            if not w: continue
            for i in w[1:]:
                if i in ix: L[ix[i]]=C.index(w[0])
    try: ts=set(open('test_ids.txt').read().split()[:240]+open('test_ids.txt').read().split()[360:480])
    except OSError: ts=set()
    return {k:v for k,v in L.items() if I[k] not in ts}
def fit(X,y,k,l2=2e-3,it=400,w=None):
    # softmax regression, full-batch with momentum, classes balanced
    X=(X-MU)*SC;W=np.zeros((X.shape[1],k),np.float32);b=np.zeros(k,np.float32);V=W*0;vb=b*0;Y=np.eye(k,dtype=np.float32)[y];cw=1/np.sqrt(np.maximum(1,np.bincount(y,minlength=k)));s=cw[y];s=s/s.sum()
    for t in range(it):
        P=X@W+b;P=np.exp(P-P.max(1,keepdims=True));P/=P.sum(1,keepdims=True);G=(P-Y)*s[:,None];V=.9*V-1.0*(X.T@G+l2*W);vb=.9*vb-1.0*G.sum(0);W+=V;b+=vb
    return W,b
MU=E.mean(0);SC=1/E.std(0).mean()/np.sqrt(E.shape[1])*3
def pred(X,W,b):
    P=(X-MU)*SC@W+b;P=np.exp(P-P.max(1,keepdims=True));return P/P.sum(1,keepdims=True)
if __name__=='__main__':
    L=labels();n=np.array(list(L));y=np.array([L[i] for i in n]);print(len(I),'images',len(n),'labels',np.bincount(y,minlength=len(C)))
    r=np.random.RandomState(0).permutation(len(n));ok=0;cf=np.zeros((len(C),)*2,int)
    for f in range(5):
        te=r[f::5];tr=np.setdiff1d(r,te);W,b=fit(E[n[tr]],y[tr],len(C));p=pred(E[n[te]],W,b).argmax(1);ok+=(p==y[te]).sum()
        for a,q in zip(y[te],p): cf[a,q]+=1
    print('5-fold',ok/len(n));print(cf)
    W,b=fit(E[n],y,len(C));P=pred(E,W,b);np.savez('probe.npz',W=W,b=b,MU=MU,SC=SC);print('predicted',np.bincount(P.argmax(1),minlength=len(C)))
    un=np.ones(len(I),bool);un[n]=0
    for c in sys.argv[1:]:
        k=C.index(c);o=[j for j in np.argsort(-P[:,k]) if un[j]];o=o[:36]+[j for j in o if P[j].argmax()==k and P[j,k]<.6][-36:]
        sheet([(f'im/{I[j]}.jpg',I[j][:6]+f' {P[j,k]:.2f}') for j in o],'p_'+c+'.png',cols=12,s=125)
