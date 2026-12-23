from clip_util import *;import glob,os,time,sys,concurrent.futures as F
# embed every image not done yet
sp=sys.argv[1];lim=float(sys.argv[2]);D={}
if os.path.exists(f'emb_{sp}.npz'): z=np.load(f'emb_{sp}.npz');D=dict(zip(z['i'],z['e']))
f=[p for p in sorted(glob.glob(f'{sp}/*.jpg')) if os.path.basename(p)[:-4] not in D];V=sess('Lq.onnx');t=time.time()
with F.ThreadPoolExecutor(2) as ex:
    for k in range(0,len(f),16):
        if time.time()-t>lim: break
        b=f[k:k+16];ok=[]
        X=np.stack(list(ex.map(load,b)));E=V.run(None,{'input':X})[0];E/=np.linalg.norm(E,axis=1,keepdims=True)
        for p,e in zip(b,E): D[os.path.basename(p)[:-4]]=e.astype(np.float16)
np.savez(f'emb_{sp}.npz',i=np.array(list(D)),e=np.stack(list(D.values())));print(len(D),'of',len(D)+max(0,len(f)-k),time.time()-t)
