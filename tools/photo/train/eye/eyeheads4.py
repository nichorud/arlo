# eyeheads.py STATE feat|cv|write OUTJS : features of the small network for every crop, the heads on them, and photo-eye.js
import sys,json,os,base64,numpy as np,torch,torch.nn.functional as F;import cv;from vit import Vit
st,mode=sys.argv[1],sys.argv[2];net=os.environ.get('NET','S_16');sz=256;ff=st.replace('.pt','.z.npy');torch.set_num_threads(4)
ids=json.load(open('crops.json'));ix={i:k for k,i in enumerate(ids)}
if mode=='feat':
    v=Vit(f'w/{net}.npz',sz);v.load_state_dict({k[2:]:x for k,x in torch.load(st).items() if k.startswith('v.')});v.eval();X=np.load('crops.npy',mmap_mode='r');O=[];only=set(sys.argv[3].split(',')) if len(sys.argv)>3 else None
    def fe(x):
        y=v(x).float();g=y[:,1:].transpose(1,2).reshape(len(x),-1,16,16);return torch.cat([y[:,0],g.mean((2,3)),F.adaptive_avg_pool2d(g[:,:,:12],(2,3)).flatten(1)],1)
    with torch.no_grad():
        for k in range(0,len(ids),64):
            a=F.interpolate(torch.from_numpy(np.array(X[k:k+64])).permute(0,3,1,2).float()/255,(sz,sz),mode='bilinear',antialias=True)
            with torch.autocast('cpu',torch.bfloat16):O.append(((fe(a)+fe(a.flip(3)))/2).numpy())
    np.save(ff,np.concatenate(O));sys.exit()
Z=torch.tensor(np.load(ff));L=cv.L;H=cv.H;FR=json.load(open('fresh.json'));N=json.load(open('new.json'));N.update(json.load(open('rev.json')));MD=json.load(open('modlab.json'))
GL=json.load(open('garlab.json'));GT=json.load(open('gartest.json'));CO=json.load(open('col.json'));sp=lambda v:v.split('|') if '|' in v else (v[:-1],v[-1]);E=set(FR)|set(GT)|{i for i in H if H[i][8]=='held'}
n6=len(ids);LM=json.load(open('labm.json'));ids=ids+[str(i) for i in np.load('mm.npz')['i']];ix={i:k for k,i in enumerate(ids)};Z=torch.cat([Z,torch.tensor(np.load(sys.argv[5] if mode=='write' else 'mm.z10.npy'))]);tr=torch.tensor([i not in E and k<n6 for k,i in enumerate(ids)]);M=Z[tr].mean(0);SD=Z[tr].std(0)+1e-3;d=Z.shape[1];X=(Z-M)/SD/d**.5
KS={'roof':list('sfhxdagm'),'gables':list('012'),'floors':list('123'),'garage':list('nbu'),'whole':list('ny'),'color':json.load(open('col.json'))['G']};HC={'roof':4,'gables':5,'floors':1,'garage':2}
def Y(ks,s,cap=0):
    y=torch.zeros(len(ks))
    for c in str(s).split('/'):
        c='2' if cap and c=='3' else c
        if c not in ks:return None
        y[ks.index(c)]=1
    return y
def data(n):
    ks=KS[n];c=n=='gables';g=lambda S:[(ix[i],y) for i in H if i in ix and H[i][8]==S for y in[Y(ks,H[i][HC[n]],c)] if y is not None]
    if n=='whole':
        y=lambda b:torch.eye(2)[int(b)];w=lambda i:H[i][4]!='?' or H[i][5]!='?';return[(ix[i],y(w(i))) for i in H if i in ix and H[i][8]=='tune'],[(ix[i],y(w(i))) for i in H if i in ix and H[i][8]=='held'],[(ix[i],y(sp(v)[0]!='?')) for i,v in N.items() if i in ix][::4],[]
    if n=='color':
        def cy(v):
            y=torch.zeros(len(ks))
            for t in v.split('/'):
                for q in CO['M'].get(t,'').split('/'):
                    if q in ks:y[ks.index(q)]=1
            return y if y.sum() else None
        f=lambda S:[(ix[i],y) for i,v in H.items() if i in ix and v[8]==S and v[6]!='?' for y in[cy(v[6])] if y is not None]
        return f('tune'),f('held'),[(ix[i],torch.eye(len(ks))[ks.index(v)]) for i,v in CO['pseudo'].items() if i in ix and i not in E],[]
    if n in('roof','gables'):q=n=='gables';ex={i:v[q] for i,v in L.items()};ex.update({i:sp(v)[q] for i,v in N.items()});fr=[(ix[i],Y(ks,sp(v)[q],c)) for i,v in FR.items() if i in ix and sp(v)[q]!='?']
    else:q=2 if n=='floors' else 3;ex={i:v[q] for i,v in L.items()};fr=[];ex.update({i:v[1] for i,v in MD.items()} if n=='floors' else GL);fr=[] if n=='floors' else [(ix[i],Y(ks,v)) for i,v in GT.items() if i in ix]
    if n=='roof':ex.update({i:'a' if v==['aframe'] else 'g' for i,v in LM.items() if v==['aframe'] or 'dutchcol' in v and 'empire' not in v});ex.update({i:ex[i] for i in list(ex) if i in LM})
    if n=='garage' and float(os.environ.get('GPS','.7')):
        GS=json.load(open('garsim.json'));cp=float(os.environ.get('GPS','.7'));ps={i:v[0]['k'] for i,v in GS.items() if i in ix and v[0]['p']>=cp and i not in H and i not in E and i not in ex};nn=[i for i in ps if ps[i]=='n'];drop=set(nn[int(os.environ.get('GN','900')):]);ex.update({i:k for i,k in ps.items() if i not in drop})
    ex=[(ix[i],y) for i,v in ex.items() if i in ix and i not in H and i not in E for y in[Y(ks,v,c)] if y is not None];return g('tune'),g('held'),ex,fr
def fit(t,l2):
    k=[a for a,_ in t];A=X[k];U,s,_=torch.linalg.svd(A@A.T);m=s>1e-7*s[0];U=U[:,m];s=s[m].sqrt();w,b=cv.fit(U*s,torch.stack([y for _,y in t]),l2);return A.T@((U/s)@w),b
ac=lambda t,W,b:np.mean([y[(X[k]@W+b).argmax()].item() for k,y in t]) if t else -1
if mode=='cv':
    for n in (sys.argv[3].split(',') if len(sys.argv)>3 else KS):
        tu,he,ex,fr=data(n);o=[]
        for l2 in eval(os.environ.get('GRID','(3e-4,1e-3,3e-3)')):
            c=[];pm=torch.randperm(len(tu),generator=torch.Generator().manual_seed(0)).tolist()
            for f in range(5):t=set(pm[f::5]);W,b=fit([tu[k] for k in range(len(tu)) if k not in t]+ex,l2);c+=[tu[k][1][(X[tu[k][0]]@W+b).argmax()].item() for k in t]
            W,b=fit(tu+ex,l2);o.append('cv %.3f fresh %.3f'%(np.mean(c),ac(fr,W,b))+(' HELD %.3f'%ac(he,W,b) if os.environ.get('HELD') else ''))
        print(n,len(tu),len(ex),len(fr),o,flush=True)
else:
    pre=sys.argv[3];out=sys.argv[4];L2=float(os.environ.get('L2','1e-3'));hs=[];hw=[];hd=[]
    for n in KS:
        tu,he,ex,fr=data(n);W,b=fit(tu+ex,3e-4 if n in('garage','whole','color','roof') else L2);w=(W/d**.5/SD[:,None]).T.double();b=b.double()-w@M.double();s=w.abs().amax(1)/32767;hs.append(np.r_[s.numpy(),b.numpy()].astype('<f4'));hw.append((w/s[:,None]).round().numpy().astype('<i2').ravel());hd.append([n,KS[n]])
    # styles: the network's own head, trained with it; parts: fitted here on the old and the new photos, limits from lim3.json
    import h5
    S9=torch.load(st);t3=np.load('tg4.npz');a3=[str(i) for i in t3['ids']];Z3=Z;r3=torch.tensor(t3['use']);M3=Z3[r3].mean(0);D3=Z3[r3].std(0)+1e-3;P=h5.fit((Z3-M3)/D3/d**.5,a3)[1]
    for n,ks,w,b in(('style',[str(x) for x in t3['sk']],S9['hs.weight'].double(),S9['hs.bias'].double()),('parts',P[1],(P[2]/d**.5/D3[:,None]).T.double(),P[3].double())):
        if n=='parts':b=b-w@M3.double()
        s=w.abs().amax(1)/32767;hs.append(np.r_[s.numpy(),b.numpy()].astype('<f4'));hw.append((w/s[:,None]).round().numpy().astype('<i2').ravel());hd.append([n,ks])
    b64=lambda b:base64.b64encode(b).decode();m=json.load(open(pre+'.json'));m.update(n=d,heads=hd,hs=b64(np.concatenate(hs).tobytes()),hw=b64(np.concatenate(hw).tobytes()),f=b64(open(pre+'.f32','rb').read()),w=b64(open(pre+'.i8','rb').read()))
    open(out,'w').write('/* The weights of the eye (tools/photo/eye.js): made by tools/photo/train/eyeheads.py. */window.ARLOEYE='+json.dumps(m,separators=(',',':'))+';\n');print(os.path.getsize(out))
