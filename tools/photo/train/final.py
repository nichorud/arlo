# refresh the running averages with the rounded weights, measure on photos never trained on, write the model file
import sys,json,base64,numpy as np
F_=[0,0,1,1];Cc=[.09,.09,.91,.91];VIEWS={'1':[],'2':[(F_,0),(F_,1)],'3':[(F_,0),(F_,1),(Cc,0)],'4':[(F_,0),(F_,1),(Cc,0),(Cc,1)]}[sys.argv[2]];sys.argv=['x','1','1e-3',sys.argv[1],'none'];exec(open('train2.py').read().replace("m.load_weights(IN);","").split("if __name__")[0])
M=K.Model(base.input,{**m.output,'seg':decoder(base)});M.load_weights(IN)
for v in M.trainable_variables:
    if v.shape.rank in(2,4):
        w=v.numpy();dw='depthwise' in v.path and w.ndim==4 or 'sd1' in v.path or 'sd2' in v.path;ax=(0,1,3) if dw else tuple(range(w.ndim-1));s=np.abs(w).max(ax,keepdims=True)/127+1e-12;v.assign(np.round(w/s)*s)
r=np.random.RandomState(0).permutation(np.unique(tr))[:64*30]
for l in M.layers:
    if isinstance(l,K.layers.BatchNormalization):l.momentum=.9
def run(ii):
    o=[M(tf.image.resize(tf.cast(X[ii[k:k+48]],tf.float32)/127.5-1,(S,S)),training=False) for k in range(0,len(ii),48)];return {h:np.concatenate([tf.nn.softmax(q[h]).numpy() for q in o]) for h in HE},np.concatenate([q['seg'].numpy() for q in o])
def rep(t):
    P,_=run(np.sort(tn));V={i:v for i,v in zip(tn,tv)};q=P['style'][:,:17];nt=1-q.sum(1);q=q/q.sum(1,keepdims=True);o=(-q).argsort(1);ok=np.array([C[o[k,0]] in V[i] for k,i in enumerate(np.sort(tn))]);o3=np.mean([any(C[j] in V[i] for j in o[k,:3]) for k,i in enumerate(np.sort(tn))]);p=q.max(1)
    print(t,'top1',ok.mean().round(3),'top3',o3.round(3),'rejected',(nt>.6).mean().round(3));[print('  p>=',c,'covers',(p>=c).mean().round(2),'right',ok[p>=c].mean().round(3)) for c in(.4,.5,.6,.7)]
    return P
def run1(ii,bx,fl):
    o=[]
    for k in range(0,len(ii),48):
        q=tf.cast(X[ii[k:k+48]],tf.float32)/127.5-1;q=tf.image.crop_and_resize(q,[bx]*len(q),range(len(q)),(S,S));q=q[:,:,::-1] if fl else q;o.append(M(q,training=False))
    return {h:np.concatenate([tf.nn.softmax(q[h]).numpy() for q in o]) for h in HE},np.concatenate([q['seg'].numpy() for q in o])
run0=run
F_=[0,0,1,1];Cc=[.09,.09,.91,.91]
if VIEWS:
    def run(ii):
        R=[run1(ii,*v) for v in VIEWS];return {h:np.mean([r[0][h] for r in R],0) for h in HE},R[0][1]
P=rep('views '+str(len(VIEWS)))
# materials, roof and porch, checked by eye on 96 of the same held-out photos
ta=open('ta_ids.txt').read().split();cc=open('ta.txt').read().split();Pa,_=run(np.array([ix[i] for i in ta]))
MAP={'roof':['g','g','h','g','t'],'wall':list('bwuo'),'porch':list('nep')}
for j,h in enumerate(('roof','wall','porch')):
    ks=sorted(set(MAP[h]));Q=np.stack([Pa[h][:,[i for i,q in enumerate(MAP[h]) if q==k]].sum(1) for k in ks],1);g=np.array([c[j]!='?' for c in cc]);t=np.array([c[j] for c in cc]);p=np.array(ks)[Q.argmax(1)];m=Q.max(1)
    print(h,'n',g.sum(),'right',(p==t)[g].mean().round(3),[(c,'covers',(m[g]>=c).mean().round(2),(p==t)[g&(m>=c)].mean().round(2)) for c in(.55,.65,.75,.85)])
from export import *
# junk pictures: how many are turned away
hj=[i for i in open('held.txt').read().split()]+[f[:-4] for f in __import__('os').listdir('ho')]
from PIL import Image;import os
rn=np.random.RandomState(3).permutation(open('held.txt').read().split())[:300]
a=np.stack([np.asarray(Image.open(f'im/{i}.jpg').convert('RGB').resize((208,208),Image.BICUBIC)) for i in rn]).astype(np.float32)/127.5-1
nt=np.concatenate([tf.nn.softmax(M(tf.image.resize(a[k:k+50],(S,S)),training=False)['style']).numpy()[:,17:].sum(1) for k in range(0,300,50)]);print('non-houses turned away',[(c,(nt>c).mean().round(3)) for c in(.4,.5,.6,.7)])
P,_=run(np.sort(tn));nh=P['style'][:,17:].sum(1);print('real houses turned away',[(c,(nh>c).mean().round(3)) for c in(.4,.5,.6,.7)])
KEEP=['style','roof','wall','porch','stories','garage'];H,B,f=pack(M,KEEP,True)
json.dump({'h':{'style':C,'roof':list('fshxt'),'wall':list('bwuo'),'porch':list('nep'),'stories':list('1223'),'garage':['-','g']},'f':f,'l':H,'b':base64.b64encode(B).decode()},open('/home/user/arlo/tools/photo/model.json','w'),separators=(',',':'));print(os.path.getsize('/home/user/arlo/tools/photo/model.json'))
gr={}
T_=json.load(open('col/m.json'));_,sg=run(np.array([ix[i] for i,_,_ in T_]))
json.dump({i:{'x':sg[k].transpose(2,0,1).reshape(-1).round(3).tolist(),'n':24,'ch':8} for k,(i,_,_) in enumerate(T_)},open('col/grid.json','w'))
