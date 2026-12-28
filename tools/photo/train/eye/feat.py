# feat.py OUT.npz LIST(json id->path) BOX(json id->box or {}) : whole-house crop -> pooled + 9x9 grids
import sys,time,json,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sig import *;from PIL import Image;from concurrent.futures import ThreadPoolExecutor
torch.set_num_threads(4)
def crop(p,b):
    im=Image.open(p).convert('RGB');W,H=im.size
    if b:
        w,h=(b['x1']-b['x0'])*W,(b['y1']-b['y0'])*H;x0=max(0,b['x0']*W-.08*w);x1=min(W,b['x1']*W+.08*w);y0=max(0,b['y0']*H-.12*h);y1=min(H,b['y1']*H+.06*h)
        if x1-x0>40 and y1-y0>40:im=im.crop((int(x0),int(y0),int(x1),int(y1)))
    W,H=im.size;r=min(1.6,max(1/1.6,W/H))# keep the shape; pad only the extreme ones; the rest is squeezed to a square
    if W/H>r:c=Image.new('RGB',(W,int(W/r)),(127,127,127));c.paste(im,(0,(c.height-H)//2));im=c
    elif W/H<r:c=Image.new('RGB',(int(H*r),H),(127,127,127));c.paste(im,((c.width-W)//2,0));im=c
    return torch.from_numpy(np.asarray(im.resize((378,378),Image.BICUBIC),np.float32)/127.5-1).permute(2,0,1),(W/H)
if __name__=='__main__':
    out,L,B=sys.argv[1],json.load(open(sys.argv[2])),json.load(open(sys.argv[3]));S=Sig();ids=list(L);P=[];G=[];A=[];t=time.time();ex=ThreadPoolExecutor(3)
    for k in range(0,len(ids),8):
        c=list(ex.map(lambda i:crop(L[i],B.get(i)),ids[k:k+8]))
        with torch.autocast('cpu',torch.bfloat16):e,o=S(torch.stack([q[0] for q in c]))
        P.append(e.float().numpy().astype('f2'));A+=[q[1] for q in c];G.append(torch.stack([F.avg_pool2d(q.float().transpose(1,2).reshape(-1,1152,27,27),3) for q in o],1).numpy().astype('f2'))
        if k%80==0:print(k,int(time.time()-t),flush=True)
    np.savez(out,i=np.array(ids),p=np.concatenate(P),g=np.concatenate(G),a=np.array(A,'f4'));print('done',len(ids))
