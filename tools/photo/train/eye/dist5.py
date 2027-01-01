# dist2.py NET SIZE EPOCHS OUT lr FROM : a few more rounds after dist.py, now with garages too (none, beside, under the house) and the newest roof labels
import sys,json,time,math,numpy as np,torch,torch.nn as nn,torch.nn.functional as F
from vit import Vit
net,sz,ep,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];lr=float(sys.argv[5]) if len(sys.argv)>5 else 3e-4
torch.set_num_threads(4);torch.manual_seed(0);rng=np.random.default_rng(0)
X=np.load('crops.npy',mmap_mode='r');ci={i:k for k,i in enumerate(json.load(open('crops.json')))};t=np.load('tg.npz');I=[str(x) for x in t['i']]
J=[k for k,i in enumerate(I) if i in ci];R=[ci[I[k]] for k in J];Tf=torch.tensor(t['f'][J].astype('f4'));LO=[torch.tensor(t['l_'+k][J]) for k in('roof','gables')];YY=[torch.tensor(t['y_'+k][J]) for k in('roof','gables')]
import cv;FR=json.load(open('fresh.json'));GT=json.load(open('gartest.json'));GS=json.load(open('garsim.json'));GL=json.load(open('garlab.json'));NW=json.load(open('new.json'));NW.update(json.load(open('rev.json')))
LO.append(torch.tensor([[math.log(max(1e-4,{z['k']:z['p'] for z in GS[I[k]]}[c])) for c in 'nbu'] for k in J],dtype=torch.float32));yg=torch.full((len(J),3),float('nan'))
held={i for i,v in cv.H.items() if v[8]=='held'};ok=lambda i:i not in FR and i not in GT and i not in held
for q,k in enumerate(J):
    i=I[k];v=GL.get(i) or (cv.H[i][2] if i in cv.H else cv.L[i][2] if i in cv.L else None)
    if ok(i) and v in('n','b','u'):yg[q]=torch.eye(3)['nbu'.index(v)]
    if ok(i) and i in NW:
        a=(NW[i].split('|') if '|' in NW[i] else (NW[i][:-1],NW[i][-1]))
        for z,kd in enumerate(('roof','gables')):
            if a[z]!='?':YY[z][q]=cv.Y(kd,a[z])
YY.append(yg)
T2=np.load('tg4.npz');N0=int(T2['n0']);NW3=np.load('mm_x.npy',mmap_mode='r');I3=[str(i) for i in T2['ids'][N0:]];L3=json.load(open('labm.json'));O3=np.load('mm_o.npz')
# the new photos: the network's own answers from before for roof, gables, garage; hand labels for the rare roofs
a0=len(J);J=J+[len(I)+k for k in range(len(I3))];I=I+I3;R=R+[N0+k for k in range(len(I3))];Tf=torch.cat([Tf,torch.tensor(O3['f'].astype('f4'))])
for z in range(3):LO[z]=torch.cat([LO[z],torch.tensor(O3['h%d'%z].astype('f4'))]);YY[z]=torch.cat([YY[z],torch.full((len(I3),YY[z].shape[1]),float('nan'))])
for i,v in L3.items():
    k='a' if v==['aframe'] else 'g' if 'dutchcol' in v and 'empire' not in v else 0
    if k:YY[0][a0+I3.index(i)]=cv.Y('roof',k)
trn=np.array([a0+k for k in range(len(I3)) if T2['use'][N0+k]])
RR=torch.tensor(R);Ps=torch.tensor(T2['P'])[RR].float();Pp=torch.tensor(T2['Q'])[RR].float();Pw=torch.tensor(T2['W'])[RR].float();Us=torch.tensor(T2['use'])[RR];Em=torch.tensor(T2['e'].astype('f4'))[RR];Em=F.normalize(Em-Em.mean(0),dim=1);tr=np.array([k for k in np.where(t['tr'][J[:a0]])[0] if I[J[k]] not in GT]);pg=1-LO[2].softmax(1)[:,0].numpy();tr=np.concatenate([tr]+[tr[pg[tr]>.4]]*2);RA=YY[0];rare=[k for k in np.concatenate([tr,trn]) if not torch.isnan(RA[k,0]) and (RA[k,5]>0 or RA[k,6]>0)];print('rare roofs',len(set(rare)));tr=np.concatenate([tr,trn]+[np.array([a0+I3.index(i) for i in L3])]+[np.array(sorted(set(rare)))]*7);print('garage photos',int((pg[tr]>.4).sum())//3)
fr=[k for k in range(len(J)) if I[J[k]] in FR];gt=[k for k in range(len(J)) if I[J[k]] in GT]
sp=lambda v:v.split('|') if '|' in v else (v[:-1],v[-1])
class St(nn.Module):
    def __init__(s):super().__init__();s.v=Vit(f'w/{net}.npz',sz,.1);d=s.v.d;s.f=nn.Linear(8*d,Tf.shape[1]);s.h=nn.ModuleList([nn.Linear(8*d,8),nn.Linear(8*d,3),nn.Linear(8*d,3)]);s.hs=nn.Linear(8*d,Ps.shape[1]);s.hp=nn.Linear(8*d,Pp.shape[1]);s.he=nn.Linear(8*d,Em.shape[1])
    def feat(s,x):
        y=s.v(x);g=y[:,1:].transpose(1,2).reshape(len(x),-1,s.v.g,s.v.g);r=F.adaptive_avg_pool2d(g[:,:,:s.v.g*3//4],(2,3)).flatten(1);return torch.cat([y[:,0],g.mean((2,3)),r],1)
    def forward(s,x):z=s.feat(x);return s.f(z),[h(z) for h in s.h],(s.hs(z),s.hp(z),s.he(z))
m=St();s0=torch.load(sys.argv[6]);print(m.load_state_dict(s0,strict=False));n=len(tr);bs=32;steps=ep*(n//bs)
gr={}
for k,p in m.named_parameters():
    l=13 if not k.startswith('v.') or k.startswith('v.nm') else int(k.split('.')[2])+1 if k.startswith('v.bl') else 0
    gr.setdefault((l,p.ndim>1 and 'pos' not in k and 'cls' not in k),[]).append(p)
o=torch.optim.AdamW([{'params':v,'b':lr*.8**(13-l),'weight_decay':.05 if w else 0} for (l,w),v in gr.items()],lr)
def batch(ix,aug):
    B=torch.empty(len(ix),3,sz,sz);fl=np.zeros(len(ix),bool)
    for q,k in enumerate(ix):
        a=torch.from_numpy(np.array(X[R[k]] if R[k]<N0 else NW3[R[k]-N0])).permute(2,0,1)[None].float()/255
        if aug:
            s=rng.uniform(.82,1.08);w,h=s*rng.uniform(.93,1.07),s*rng.uniform(.93,1.07);cx,cy=rng.uniform(-1,1)*abs(1-w),rng.uniform(-1,1)*abs(1-h);fl[q]=rng.random()<.5;an=rng.normal(0,.03)
            th=torch.tensor([[w*(-1 if fl[q] else 1),an,cx],[-an,h,cy]],dtype=torch.float32)[None];a=F.grid_sample(a,F.affine_grid(th,(1,3,sz,sz),align_corners=False),mode='bilinear',padding_mode='border',align_corners=False)
            a=a*torch.tensor(rng.uniform(.7,1.3)*rng.uniform(.9,1.1,3),dtype=torch.float32).view(1,3,1,1);mu=a.mean();a=(a-mu)*rng.uniform(.7,1.3)+mu
            if rng.random()<.12:a=a.mean(1,keepdim=True).expand(-1,3,-1,-1)
            if rng.random()<.2:a=F.interpolate(F.interpolate(a,scale_factor=rng.uniform(.4,.9),mode='bilinear',antialias=True),(sz,sz),mode='bilinear')
        else:a=F.interpolate(a,(sz,sz),mode='bilinear',antialias=True)
        B[q]=a[0].clamp(0,1)
    return B
def ev():
    m.eval();P=[]
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):
        for k in range(0,len(fr),32):
            b=batch(fr[k:k+32],0);y=m(b)[1];z=m(b.flip(3))[1];P.append([(a.float().softmax(1)+c.float().softmax(1))/2 for a,c in zip(y,z)])
    g=[]
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):
        for k in range(0,len(gt),32):b=batch(gt[k:k+32],0);g+=((m(b)[1][2]+m(b.flip(3))[1][2]).argmax(1)).tolist()
    print('garage test %.3f'%np.mean(['nbu'[a]==GT[I[J[k]]] for a,k in zip(g,gt)]),flush=True);m.train();r=[]
    for q,kd in enumerate(('roof','gables')):
        p=torch.cat([x[q] for x in P]);r.append(np.mean([cv.Y(kd,sp(FR[I[J[k]]])[q])[p[a].argmax()].item() for a,k in enumerate(fr) if sp(FR[I[J[k]]])[q]!='?']))
    return r
NM=[str(s) for s in T2['sk']];TS=[(f,json.load(open(f+'.json'))) for f in('hst','fst')]
def sty():
    m.eval();o=[]
    for f,q in TS:
        k=[a for a,j in enumerate(J) if I[j] in q];P=[]
        with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):
            for a in range(0,len(k),32):b=batch(k[a:a+32],0);P.append((m(b)[2][0]+m(b.flip(3))[2][0]).float())
        r=torch.cat(P).argsort(1,descending=True)[:,:3].tolist();o.append('%s %.2f/%.2f'%(f,np.mean([NM[x[0]] in q[I[J[a]]] for a,x in zip(k,r)]),np.mean([any(NM[y] in q[I[J[a]]] for y in x) for a,x in zip(k,r)])))
    m.train();return ' '.join(o)
st=0;t0=time.time();print(n,'photos',steps,'steps',len(fr),flush=True)
for e in range(ep):
    pm=rng.permutation(tr);L=np.zeros(3);L2_=np.zeros(3);c=0
    for b in range(0,n-bs+1,bs):
        ix=pm[b:b+bs];u=min(1,(st+1)/150)*(.5+.5*math.cos(math.pi*st/steps))+.01
        for g in o.param_groups:g['lr']=g['b']*u
        with torch.autocast('cpu',torch.bfloat16):f,y,(a1,a2,a3)=m(batch(ix,1))
        f=f.float();ix=torch.from_numpy(ix);l0=(F.mse_loss(f,Tf[ix]))/Tf.var();l1=l2=0.
        for a,T,Y in zip(y,LO,YY):
            lp=a.float().log_softmax(1);l1=l1-(T[ix].softmax(1)*lp).sum(1).mean();h=Y[ix];k=~torch.isnan(h[:,0])
            if k.any():l2=l2-torch.logsumexp(lp[k]+torch.log(h[k]+1e-9),1).sum()/bs*2
        uu=Us[ix].float();l3=-((Ps[ix]*a1.float().log_softmax(1)).sum(1)*uu).sum()/uu.sum().clamp(min=1);l4=(F.binary_cross_entropy_with_logits(a2.float(),Pp[ix],reduction='none')*Pw[ix]*uu[:,None]).sum()/uu.sum().clamp(min=1)/Pp.shape[1];l5=1-(F.normalize(a3.float(),dim=1)*Em[ix]).sum(1).mean();L2_+=np.array([float(l3),float(l4),float(l5)])
        l=l0+l1*.5+l2*.5+l3*.5+l4*4+l5*2;l.backward();nn.utils.clip_grad_norm_(m.parameters(),1.);o.step();o.zero_grad();st+=1;L+=[float(l0),float(l1),float(l2)];c+=1
        if st==20:print('s/photo %.4f'%((time.time()-t0)/20/bs),flush=True)
    print(e,int(time.time()-t0),L/c,L2_/c,sty(),'fresh roof %.3f gables %.3f'%tuple(ev()),flush=True);torch.save(m.state_dict(),out)
