# teacher targets for every photo: style probabilities, attribute probabilities, 768-d embedding
import json;from probe import *;import attp
L=labels();n=np.array(list(L));y=np.array([L[i] for i in n]);W,b=fit(E[n],y,len(C));P=pred(E,W,b)
out={'style':P}
for h,(a,v) in attp.heads().items():
    k=len(attp.HE[h]);w,c=fit(E[a],v,k,l2=4e-3,it=300);out[h]=pred(E,w,c)
ts=set(open('test_ids.txt').read().split());hold=np.array([i in ts for i in I]);house=1-P[:,C.index('none')]-P[:,C.index('other')]
np.savez('tg.npz',E=((E-MU)/E.std()).astype(np.float16),hold=hold,house=house,lab_n=n,lab_y=y,**out);print(hold.sum(),(house>.2).sum(),(house>.5).sum(),out.keys(),((E-MU)/E.std()).std())
