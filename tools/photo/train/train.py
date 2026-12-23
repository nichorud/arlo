import tensorflow as tf,numpy as np,json,time,sys
from net import build
K=tf.keras;S=192;B=64;EP=int(sys.argv[1]);LR=float(sys.argv[2]);out=sys.argv[3]
z=np.load('tg.npz');X=np.load('px.npy',mmap_mode='r');HE=['style','stories','roof','wall','porch','dormer','garage','shutters'];T={h:z[h].astype(np.float32) for h in HE};E=z['E'].astype(np.float32);hold=z['hold'];house=z['house']
C=['craftsman','cape','colonial','ranch','foursquare','prairie','queenanne','farmhouse','modern','spanish','tudor','rowhouse','bungalow','newtrad','shotgun','brownstone','twoflat','other','none']
y=np.eye(len(C),dtype=np.float32)[z['lab_y']];T['style'][z['lab_n']]=.25*T['style'][z['lab_n']]+.75*y
rs=np.random.RandomState(0);a=np.where((house>.2)&~hold)[0];b=np.where((house<=.2)&~hold)[0];lab=set(z['lab_n'].tolist())
b=np.concatenate([rs.permutation(b)[:2300],[i for i in b if i in lab]]);tr=np.unique(np.concatenate([a,b]));tr=np.concatenate([tr,z['lab_n']]);print(len(tr),flush=True)
I=[str(x) for x in np.load('emb_im.npz')['i']];ix={i:k for k,i in enumerate(I)};J=json.load(open('test.json'));tn=np.array([ix[i] for i in J]);tv=list(J.values())
base=build(S);x=K.layers.GlobalAveragePooling2D(name='gap')(base.output);d=K.layers.Dropout(.15)(x)
e=K.layers.Dense(768,name='emb')(d);o={'emb':e,**{h:K.layers.Dense(T[h].shape[1],name=h)(d) for h in HE}};m=K.Model(base.input,o)
steps=len(tr)//B*EP;lr=K.optimizers.schedules.CosineDecay(LR*.1,steps-300,alpha=.02,warmup_target=LR,warmup_steps=300);opt=K.optimizers.AdamW(lr,weight_decay=2e-4)
WT={'style':1.5,'stories':.35,'roof':.35,'wall':.35,'porch':.35,'dormer':.2,'garage':.3,'shutters':.15}
def aug(x):
    n=tf.shape(x)[0];x=tf.cast(x,tf.float32)/127.5-1;s=tf.random.uniform([n,2],.72,1.);o=tf.random.uniform([n,2])*(1-s);bx=tf.concat([o,o+s],1);f=tf.random.uniform([n])<.5
    bx=tf.where(f[:,None],tf.stack([bx[:,0],bx[:,3],bx[:,2],bx[:,1]],1),bx);x=tf.image.crop_and_resize(x,bx,tf.range(n),(S,S))
    return tf.clip_by_value((x*tf.random.uniform([n,1,1,1],.75,1.25)+tf.random.uniform([n,1,1,1],-.15,.15))+tf.random.uniform([n,1,1,3],-.06,.06),-1,1)
@tf.function
def step(x,e,t,w):
    with tf.GradientTape() as g:
        p=m(aug(x),training=True);l=1.6*tf.reduce_mean(tf.reduce_mean((p['emb']-e)**2,1)/.336);ls=l
        for h in HE:
            c=tf.nn.softmax_cross_entropy_with_logits(t[h],p[h]);l+=WT[h]*tf.reduce_mean(c if h=='style' else c*w)
    v=m.trainable_variables;gr,_=tf.clip_by_global_norm(g.gradient(l,v),5.);opt.apply_gradients(zip(gr,v));return ls,l
def ev():
    P=[];Q=[]
    for k in range(0,len(tn),48):
        a=tf.image.resize(tf.cast(X[np.sort(tn[k:k+48])],tf.float32)/127.5-1,(S,S));pp=m(a,training=False);P.append(pp['style'].numpy());Q+=np.sort(tn[k:k+48]).tolist()
    P=np.concatenate(P)[:,:17];V={i:v for i,v in zip(tn,tv)};o=(-P).argsort(1);return np.mean([C[o[k,0]] in V[q] for k,q in enumerate(Q)]),np.mean([any(C[j] in V[q] for j in o[k,:3]) for k,q in enumerate(Q)])
t0=time.time()
for ep in range(EP):
    r=rs.permutation(tr);L=[]
    for k in range(len(tr)//B):
        i=np.sort(r[k*B:k*B+B]);L.append([v.numpy() for v in step(X[i],E[i],{h:T[h][i] for h in HE},house[i].astype(np.float32))])
    print(ep,np.mean(L,0).round(3),[round(v,3) for v in ev()],round(time.time()-t0),flush=True);m.save_weights(out)
