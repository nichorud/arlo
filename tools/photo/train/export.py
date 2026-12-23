# weights -> int8 blob for tools/photo/net.js. Batch norms are folded into the layer before them; one scale per output channel.
import numpy as np
def ops(m,seg):
    L=[];g=lambda n:m.get_layer(n);names={l.name for l in m.layers}
    def cv(c,bn,kind,s,act):
        w=c.get_weights()[0];ga,be,mu,va=g(bn).get_weights();k=ga/np.sqrt(va+1e-3);w=w[:,:,:,0].transpose(2,0,1) if kind=='d' else w.transpose(3,2,0,1);L.append((kind,s,act,w*k.reshape(-1,*[1]*(w.ndim-1)),be-mu*k))
    def pl(n,kind,act=0):
        w,b=g(n).get_weights();L.append((kind,1,act,w[:,:,:,0].transpose(2,0,1) if kind=='d' else w.transpose(3,2,0,1),b))
    cv(g('Conv1'),'bn_Conv1','c',2,1);cv(g('expanded_conv_depthwise'),'expanded_conv_depthwise_BN','d',1,1);cv(g('expanded_conv_project'),'expanded_conv_project_BN','p',1,0)
    for i in range(1,17):
        p=f'block_{i}_';r=p+'add' in names
        if r:L.append(('v','s'))
        cv(g(p+'expand'),p+'expand_BN','p',1,1)
        if seg and i==6:L.append(('v','c'))
        if seg and i==13:L.append(('v','b'))
        cv(g(p+'depthwise'),p+'depthwise_BN','d',{1:2,3:2,6:2,13:2}.get(i,1),1);cv(g(p+'project'),p+'project_BN','p',1,0)
        if r:L.append(('+','s'))
    cv(g('Conv_1'),'Conv_1_bn','p',1,1)
    if seg:
        L.append(('v','f'));pl('sa','p');L+=[('u',),('v','t'),('l','b')];pl('sb','p');L.append(('a','t'));pl('sd1','d',1);L+=[('u',),('v','t'),('l','c')];pl('sc','p');L.append(('a','t'));pl('sd2','d',1);pl('seg','p');L+=[('o','seg'),('l','f')]
    L.append(('g',));return L
def pack(m,heads,seg=False):
    H=[];blob=b'';fl=[]
    def q(w,b):
        nonlocal blob
        s=np.maximum(np.abs(w.reshape(w.shape[0],-1)).max(1),1e-9)/127;blob+=np.clip(np.round(w/s.reshape(-1,*[1]*(w.ndim-1))),-127,127).astype(np.int8).tobytes();fl.append(np.r_[s,b].astype('<f4'))
    for l in ops(m,seg):
        if len(l)>2:q(l[3],l[4]);H.append([l[0],l[3].shape[0],l[3].shape[1] if l[0]!='d' else 1,l[1],l[2]])
        else:H.append(list(l))
    for h in heads:
        w,b=m.get_layer(h).get_weights();q(w.T,b);H.append(['h',w.shape[1],w.shape[0],h])
    f=np.concatenate(fl).tobytes();return H,f+blob,len(f)
