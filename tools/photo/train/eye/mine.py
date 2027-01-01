# mine.py DIR OUT : style and part scores of the small network for whole pictures (padded), to find rare styles worth a closer look
import sys,os,json,time,numpy as np,torch,torch.nn.functional as F;from PIL import Image;from vit import Vit;from concurrent.futures import ThreadPoolExecutor
torch.set_num_threads(int(os.environ.get('TH','3')));D,out=sys.argv[1],sys.argv[2];ids=sorted(i[:-4] for i in os.listdir(D) if i.endswith('.jpg'))
v=Vit('w/S_16.npz',256);v.load_state_dict({k[2:]:x for k,x in torch.load('e9.pt').items() if k.startswith('v.')});v.eval()
a=open('pe9.js').read();import base64;m=json.loads(a[a.index('{'):a.rindex('}')+1]);d=3072;hs=base64.b64decode(m['hs']);hw=base64.b64decode(m['hw']);p=q=0;H={}
for k,ks in m['heads']:
    c=len(ks);s=np.frombuffer(hs,'<f4',2*c,p);p+=8*c;w=np.frombuffer(hw,'<i2',c*d,q).reshape(c,d)*s[:c,None];q+=2*c*d;H[k]=(ks,torch.tensor(w.astype('f4')),torch.tensor(s[c:].copy()))
def ld(i):
    try:
        im=Image.open(D+'/'+i+'.jpg').convert('RGB');W,Hh=im.size;r=min(1.6,max(1/1.6,W/Hh))
        if W/Hh>r:c=Image.new('RGB',(W,int(W/r)),(127,)*3);c.paste(im,(0,(c.height-Hh)//2));im=c
        elif W/Hh<r:c=Image.new('RGB',(int(Hh*r),Hh),(127,)*3);c.paste(im,((c.width-W)//2,0));im=c
        return torch.from_numpy(np.asarray(im.resize((256,256),Image.BICUBIC),np.float32)/255).permute(2,0,1)
    except Exception:return torch.zeros(3,256,256)
ex=ThreadPoolExecutor(2);O={k:[] for k in H};t=time.time()
with torch.no_grad():
    for k in range(0,len(ids),32):
        x=torch.stack(list(ex.map(ld,ids[k:k+32])))
        with torch.autocast('cpu',torch.bfloat16):y=v(x).float()
        g=y[:,1:].transpose(1,2).reshape(len(x),-1,16,16);z=torch.cat([y[:,0],g.mean((2,3)),F.adaptive_avg_pool2d(g[:,:,:12],(2,3)).flatten(1)],1)
        for n,(ks,w,b) in H.items():O[n].append((z@w.T+b).numpy().astype('f2'))
        if k%1600==0:print(k,int(time.time()-t),flush=True)
np.savez(out,i=np.array(ids),**{n:np.concatenate(o) for n,o in O.items()});print('done',len(ids),int(time.time()-t))
