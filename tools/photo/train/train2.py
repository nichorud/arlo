# phase 2: same network + a small part finder (24x24 grid of roof/wall/window/...), trained together with int8-rounded weights
import tensorflow as tf,numpy as np,json,time,sys,re
src=open('train.py').read();EP2=int(sys.argv[1]);LR2=float(sys.argv[2]);IN=sys.argv[3];OUT=sys.argv[4]
sys.argv=['x','1','1e-4','none'];exec(src[:src.index('steps=len(tr)')]);m.load_weights(IN);exec(src[src.index('WT='):src.index('@tf.function')]);exec(src[src.index('def ev()'):src.index('t0=time')])
def decoder(base):
    g=lambda n:base.get_layer(n).output;D=K.layers;R=lambda n:D.ReLU(6.,name=n);U=lambda x:D.UpSampling2D(2)(x)
    a=D.Conv2D(64,1,name='sa')(g('out_relu'));x=D.Add()([U(a),D.Conv2D(64,1,name='sb')(g('block_13_expand_relu'))]);x=R('r1')(x);x=R('r2')(D.DepthwiseConv2D(3,padding='same',name='sd1')(x))
    x=D.Add()([U(x),D.Conv2D(64,1,name='sc')(g('block_6_expand_relu'))]);x=R('r3')(x);x=R('r4')(D.DepthwiseConv2D(3,padding='same',name='sd2')(x));return D.Conv2D(8,1,name='seg')(x)
if __name__=='__main__':
    sg=decoder(base);M=K.Model(base.input,{**m.output,'seg':sg});sid,sp=json.load(open('seg.json'));SX=np.load('sx.npy',mmap_mode='r');n=len(sid);va=np.arange(n)[::20];tr2=np.setdiff1d(np.arange(n),va)
    MP=40;PT=np.zeros((n,MP,2),np.float32);MK=np.zeros((n,MP),np.int32);rr=np.random.RandomState(1);cw={1:2.,2:1.8,4:1.2,8:1.6,15:.8,16:.6,32:.7,64:1.,128:.7}
    WP=np.zeros((n,MP),np.float32)
    for k,q in enumerate(sp):
        q=[q[j] for j in rr.permutation(len(q))];q.sort(key=lambda t:-cw.get(t[2],.3));q=q[:MP]
        for j,(x_,y_,c) in enumerate(q):PT[k,j]=x_,y_;MK[k,j]=c;WP[k,j]=cw.get(c,.3)
    for l in M.layers:
        if isinstance(l,K.layers.BatchNormalization):l.momentum=.97
    V=M.trainable_variables;kern=[v for v in V if v.shape.rank==4 or v.shape.rank==2];BS=40;steps=len(tr2)//BS*EP2
    lr=K.optimizers.schedules.CosineDecay(LR2*.1,steps-150,alpha=.02,warmup_target=LR2,warmup_steps=150);opt=K.optimizers.AdamW(lr,weight_decay=1e-4)
    def qz(v):
        ax=[0,1,3] if 'depthwise' in v.path and v.shape.rank==4 or 'sd1' in v.path or 'sd2' in v.path else list(range(v.shape.rank-1));s=tf.reduce_max(tf.abs(v),ax,keepdims=True)/127+1e-12;return tf.round(v/s)*s
    def loss2(lg,pt,mk,w):# lg [B,24,24,8]; points in 0..1
        B_=tf.shape(lg)[0];c=tf.clip_by_value(pt*24-.5,0.,22.999);i=tf.cast(tf.floor(c),tf.int32);f=c-tf.cast(i,tf.float32);bb=tf.tile(tf.range(B_)[:,None],[1,MP]);G=lambda dy,dx:tf.gather_nd(lg,tf.stack([bb,i[...,1]+dy,i[...,0]+dx],-1))
        fx=f[...,:1];fy=f[...,1:];v=G(0,0)*(1-fx)*(1-fy)+G(0,1)*fx*(1-fy)+G(1,0)*(1-fx)*fy+G(1,1)*fx*fy
        bits=tf.cast(tf.bitwise.bitwise_and(tf.bitwise.right_shift(mk[...,None],tf.range(8)),1),tf.float32);l=tf.reduce_logsumexp(v,-1)-tf.reduce_logsumexp(v+(bits-1)*1e4,-1);ok=w*tf.cast(tf.reduce_all((pt>0)&(pt<1),-1),tf.float32);return tf.reduce_sum(l*ok)/(tf.reduce_sum(ok)+1e-3),v
    @tf.function
    def step(x,e,t,w,sx,pt,mk,pw):
        fl=[tf.identity(v) for v in kern]
        for v in kern:v.assign(qz(v))
        n_=tf.shape(sx)[0];q=tf.cast(sx,tf.float32)/127.5-1;s=tf.random.uniform([n_,2],.6,1.);o_=tf.random.uniform([n_,2])*(1-s);f=tf.random.uniform([n_])<.5;bx=tf.concat([o_,o_+s],1);p_=(pt-o_[:,None,::-1])/s[:,None,::-1]
        p_=tf.where(f[:,None,None],tf.stack([1-p_[...,0],p_[...,1]],-1),p_);bx=tf.where(f[:,None],tf.stack([bx[:,0],bx[:,3],bx[:,2],bx[:,1]],1),bx);q=tf.image.crop_and_resize(q,bx,tf.range(n_),(S,S));q=tf.clip_by_value(q*tf.random.uniform([n_,1,1,1],.7,1.3)+tf.random.uniform([n_,1,1,1],-.15,.15)+tf.random.uniform([n_,1,1,3],-.06,.06),-1,1)
        nb=tf.shape(x)[0]
        with tf.GradientTape() as g:
            p=M(tf.concat([aug(x),q],0),training=True);l=1.6*tf.reduce_mean(tf.reduce_mean((p['emb'][:nb]-e)**2,1)/.336);a=l
            for h in HE:
                c=tf.nn.softmax_cross_entropy_with_logits(t[h],p[h][:nb]);l+=WT[h]*tf.reduce_mean(c if h=='style' else c*w)
            s2,_=loss2(p['seg'][nb:],p_,mk,pw);l+=1.5*s2
        gr,_=tf.clip_by_global_norm(g.gradient(l,V),5.)
        for v,k in zip(kern,fl):v.assign(k)
        opt.apply_gradients(zip(gr,V));return a,l,s2
    def ev2():
        fl=[v.numpy() for v in kern]
        for v in kern:v.assign(qz(v))
        globals()['m']=lambda a,training:M(a,training=False);r=ev();cf=np.zeros((8,8),int);ho=np.zeros(8,int)
        for k in range(0,len(va),40):
            i=va[k:k+40];a=tf.image.resize(tf.cast(SX[i],tf.float32)/127.5-1,(S,S));_,v=loss2(M(a,training=False)['seg'],PT[i],MK[i],WP[i]);v=v.numpy().argmax(-1)
            for c in range(8):
                for d in range(8):cf[c,d]+=((MK[i]==1<<c)&(v==d)).sum()
            for d in range(8):ho[d]+=((MK[i]==15)&(v==d)).sum()
        for v,k in zip(kern,fl):v.assign(k)
        return [round(float(q),3) for q in r],[round(cf[c,c]/max(1,cf[c].sum()),2) for c in range(8)],ho.tolist(),cf[:4].tolist()
    t0=time.time();q=[];bs1=40
    for ep in range(EP2):
        L=[]
        for k,j in enumerate(np.array_split(rr.permutation(tr2)[:len(tr2)//BS*BS],len(tr2)//BS)):
            if len(q)<bs1:q=list(rs.permutation(tr))
            i=np.unique(q[:bs1]);q=q[bs1:];j=np.sort(j);L.append([v.numpy() for v in step(X[i],E[i],{h:T[h][i] for h in HE},house[i].astype(np.float32),SX[j],PT[j],MK[j],WP[j])])
        print(ep,np.mean(L,0).round(3),*ev2(),round(time.time()-t0),flush=True);M.save_weights(OUT)
