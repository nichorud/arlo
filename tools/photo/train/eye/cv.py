import json,numpy as np,torch,sys
torch.manual_seed(0)
z=np.load('f1.npz');I=[str(i) for i in z['i']];ix={i:k for k,i in enumerate(I)}
T=json.load(open('/home/user/arlo/tools/photo/truth.json'));H=T['houses'];S2=T['second'];L=json.load(open('/home/user/arlo/tools/photo/train/form_labels.json'))
P=torch.tensor(z['p'].astype('f4'));G=torch.tensor(z['g'].astype('f4'))
n=lambda x:(x-x.mean(0))/(x.std(0)+1e-3)
fe={'pool':n(P),'mean22':n(G[:,1].mean((2,3))),'mean17':n(G[:,0].mean((2,3))),'mean26':n(G[:,2].mean((2,3)))}
def rows(j):t=torch.nn.functional.adaptive_avg_pool2d(G[:,j],(3,3)).flatten(1);return n(t)
fe['g22']=rows(1);fe['g17']=rows(0)
K='sfhxdagm'
def Y(kind,s):
    y=torch.zeros(8 if kind=='roof' else 3)
    for c in s.split('/'):y[K.index(c) if kind=='roof' else min(2,int(c))]=1
    return y
def fit(X,Y,l2,W=None):
    w=torch.zeros(X.shape[1],Y.shape[1],requires_grad=True);b=torch.zeros(Y.shape[1],requires_grad=True);o=torch.optim.LBFGS([w,b],max_iter=80,line_search_fn='strong_wolfe')
    def c():
        o.zero_grad();p=torch.log_softmax(X@w+b,1);l=-torch.logsumexp(p+torch.log(Y+1e-9),1).mean()+l2/2*(w*w).sum();l.backward();return l
    o.step(c);return w.detach(),b.detach()
def data(kind):
    c=4 if kind=='roof' else 5;q=0 if kind=='roof' else 1
    tu=[(ix[i],Y(kind,H[i][c])) for i in H if i in ix and H[i][8]=='tune' and H[i][c]!='?'];he=[(ix[i],Y(kind,H[i][c])) for i in H if i in ix and H[i][8]=='held' and H[i][c]!='?']
    ex=[(ix[i],Y(kind,L[i][q])) for i in L if i in ix and i not in H and L[i][q]!='?'];return tu,he,ex
if __name__=='__main__':
    for kind in('roof','gables'):
        tu,he,ex=data(kind);print(kind,len(tu),len(he),len(ex))
        for nm,ks in [('pool',['pool']),('mean22',['mean22']),('mean17',['mean17']),('g17',['g17']),('g22',['g22']),('pool+g22',['pool','g22']),('pool+g17+g22',['pool','g17','g22'])]:
            X=torch.cat([fe[k]/fe[k].shape[1]**.5 for k in ks],1);r=[]
            for l2 in(3e-3,1e-2,3e-2):
                a=[];
                for sd in range(2):
                    pm=torch.randperm(len(tu),generator=torch.Generator().manual_seed(sd)).tolist()
                    for f in range(5):
                        te=set(pm[f::5]);tr=[tu[k] for k in range(len(tu)) if k not in te]+ex;w,b=fit(X[[t[0] for t in tr]],torch.stack([t[1] for t in tr]),l2);a+=[tu[k][1][(X[tu[k][0]]@w+b).argmax()].item() for k in te]
                r.append('%.3f'%np.mean(a))
            print('  %-14s'%nm,r,flush=True)
