import sys,random;sys.argv=['x'];import probe;from probe import *
def order():
    # same draw as atts.py, saved once
    return [l.split() for l in open('att_ids.txt')]
A=[l.split()[1:] for l in open('att.txt')]
ids=open('att_ids.txt').read().split();cod=[c for r in A for c in r];assert len(ids)==len(cod)
HE={'stories':['1','h','2','3'],'roof':['f','s','h','x','t'],'wall':['b','w','u','o'],'porch':['n','e','p'],'dormer':['-','d'],'garage':['-','g'],'shutters':['-','s']}
FX=[{},{'g':'s','m':'t'},{},{},{},{},{}]
def heads():
    o={}
    for k,(h,v) in enumerate(HE.items()):
        a=[(ix[i[:6]],v.index(FX[k].get(c[k],c[k]))) for i,c in zip(ids,cod) if FX[k].get(c[k],c[k]) in v];o[h]=(np.array([x for x,_ in a]),np.array([x for _,x in a]))
    return o
if __name__=='__main__':
    for h,(n,y) in heads().items():
        k=len(HE[h]);r=np.random.RandomState(0).permutation(len(n));cf=np.zeros((k,k),int)
        for f in range(6):
            te=r[f::6];tr=np.setdiff1d(r,te);W,b=fit(E[n[tr]],y[tr],k,l2=4e-3,it=250)
            for a,q in zip(y[te],pred(E[n[te]],W,b).argmax(1)): cf[a,q]+=1
        print(h,HE[h],len(n),'acc',round(np.trace(cf)/cf.sum(),3),'base',round(cf.sum(1).max()/cf.sum(),3),cf.tolist(),flush=True)
