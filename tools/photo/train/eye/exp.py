# exp.py S_16 256 [state.pt] OUT : weights -> OUT.json/OUT.i8/OUT.f32 , and a reference run
import sys,json,numpy as np,torch;from vit import Vit
net,sz,st,out=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4];v=Vit(f'w/{net}.npz',sz);E={}
if st!='-':
    s=torch.load(st);v.load_state_dict({k[2:]:x for k,x in s.items() if k.startswith('v.')});E={k:x for k,x in s.items() if not k.startswith('v.')}
v.eval();I=[];Fl=[]
def lin(w,b=None):# best scale per row in the least squares sense
    w=w.detach().double();mx=w.abs().amax(1).clamp_min(1e-9);best=None
    for f in np.linspace(.6,1,17):
        s=mx*f/127;q=(w/s[:,None]).round().clamp(-127,127);e=((q*s[:,None]-w)**2).sum(1)
        if best is None:best=[e,s,q]
        else:
            k=e<best[0];best[0][k]=e[k];best[1][k]=s[k];best[2][k]=q[k]
    I.append(best[2].numpy().astype('i1').ravel());Fl.append(best[1].numpy().astype('f4'));
    if b is not None:Fl.append(b.detach().numpy().astype('f4'))
    w.data.copy_(best[2]*best[1][:,None]);return (best[2]*best[1][:,None]).float()
vec=lambda x:Fl.append(x.detach().numpy().astype('f4').ravel())
w=v.pe.weight.permute(0,2,3,1).reshape(v.d,768);v.pe.weight.data=lin(w,v.pe.bias).reshape(v.d,16,16,3).permute(0,3,1,2).contiguous();vec(v.cls);vec(v.pos)
def L(m):m.weight.data=lin(m.weight,m.bias)
for b in v.bl:vec(b.n1.weight);vec(b.n1.bias);L(b.q);L(b.o);vec(b.n2.weight);vec(b.n2.bias);L(b.f1);L(b.f2)
vec(v.nm.weight);vec(v.nm.bias)
np.concatenate(I).tofile(out+'.i8');np.concatenate(Fl).tofile(out+'.f32');json.dump({'d':v.d,'sz':sz},open(out+'.json','w'))
x=torch.tensor(np.load('crops.npy',mmap_mode='r')[7][32:32+256,32:32+256].copy()).permute(2,0,1).float()/255
x=torch.nn.functional.interpolate(x[None],(sz,sz),mode='bilinear');x.numpy().astype('f4').tofile(out+'.in');v(x).detach().numpy().astype('f4').tofile(out+'.ref');print(sum(map(len,I)),sum(map(len,Fl)))
