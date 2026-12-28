import numpy as np,torch,torch.nn as nn,torch.nn.functional as F
class Bk(nn.Module):
    def __init__(s,d,h,dp=0):super().__init__();s.h=h;s.dp=dp;s.n1=nn.LayerNorm(d,eps=1e-6);s.n2=nn.LayerNorm(d,eps=1e-6);s.q=nn.Linear(d,3*d);s.o=nn.Linear(d,d);s.f1=nn.Linear(d,4*d);s.f2=nn.Linear(4*d,d)
    def dr(s,y):return y*(torch.rand(len(y),1,1)>s.dp)/(1-s.dp) if s.training and s.dp else y
    def forward(s,x):
        B,N,D=x.shape;q,k,v=s.q(s.n1(x)).reshape(B,N,3,s.h,-1).permute(2,0,3,1,4)
        x=x+s.dr(s.o(F.scaled_dot_product_attention(q,k,v).transpose(1,2).reshape(B,N,D)));return x+s.dr(s.f2(F.gelu(s.f1(s.n2(x)))))
class Vit(nn.Module):# Google AugReg ViT, patch 16; input 0..1, size sz
    def __init__(s,f,sz=256,dp=.1):
        super().__init__();z=np.load(f);t=lambda k:torch.tensor(z[k]);d=z['cls'].shape[-1];h=d//64;s.d=d;s.g=sz//16
        s.pe=nn.Conv2d(3,d,16,16);s.pe.weight.data=t('embedding/kernel').permute(3,2,0,1).contiguous();s.pe.bias.data=t('embedding/bias');s.cls=nn.Parameter(t('cls'))
        p=t('Transformer/posembed_input/pos_embedding');n=int((p.shape[1]-1)**.5);g=F.interpolate(p[:,1:].reshape(1,n,n,d).permute(0,3,1,2),(s.g,s.g),mode='bicubic',align_corners=False,antialias=True).permute(0,2,3,1).reshape(1,-1,d);s.pos=nn.Parameter(torch.cat([p[:,:1],g],1))
        s.bl=nn.ModuleList(Bk(d,h,dp*i/11) for i in range(12));s.nm=nn.LayerNorm(d,eps=1e-6);s.nm.weight.data=t('Transformer/encoder_norm/scale');s.nm.bias.data=t('Transformer/encoder_norm/bias')
        for i,b in enumerate(s.bl):
            P=f'Transformer/encoderblock_{i}/';A=P+'MultiHeadDotProductAttention_1/'
            b.n1.weight.data=t(P+'LayerNorm_0/scale');b.n1.bias.data=t(P+'LayerNorm_0/bias');b.n2.weight.data=t(P+'LayerNorm_2/scale');b.n2.bias.data=t(P+'LayerNorm_2/bias')
            b.q.weight.data=torch.cat([t(A+k+'/kernel').reshape(d,d) for k in('query','key','value')],1).T.contiguous();b.q.bias.data=torch.cat([t(A+k+'/bias').reshape(d) for k in('query','key','value')])
            b.o.weight.data=t(A+'out/kernel').reshape(d,d).T.contiguous();b.o.bias.data=t(A+'out/bias')
            for q,k in((b.f1,'0'),(b.f2,'1')):q.weight.data=t(P+f'MlpBlock_3/Dense_{k}/kernel').T.contiguous();q.bias.data=t(P+f'MlpBlock_3/Dense_{k}/bias')
        if 'head/kernel' in z.files:s.hd=(t('head/kernel'),t('head/bias'))
    def forward(s,x):
        x=s.pe(x*2-1).flatten(2).transpose(1,2);x=torch.cat([s.cls.expand(len(x),-1,-1),x],1)+s.pos
        for b in s.bl:x=b(x)
        return s.nm(x)# cls + grid tokens
