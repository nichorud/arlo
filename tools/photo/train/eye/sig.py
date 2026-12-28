import numpy as np,torch,math,torch.nn.functional as F
torch.set_grad_enabled(False)
class Sig(torch.nn.Module):
    def __init__(s,f='w/so384.npz',lay=(17,22,26)):
        super().__init__();z=np.load(f);g=lambda k:torch.from_numpy(z['params/img/'+k]).float();s.lay=lay
        s.pk=g('embedding/kernel').permute(3,2,0,1).contiguous();s.pb=g('embedding/bias');s.pos=g('pos_embedding')[0]
        t='Transformer/encoderblock/';a=t+'MultiHeadDotProductAttention_0/';D=s.pb.shape[0];n=g(t+'LayerNorm_0/bias').shape[0];s.D=D;s.n=n
        bl=[]
        q={k:g(a+k+'/kernel') for k in('query','key','value','out')};qb={k:g(a+k+'/bias') for k in('query','key','value','out')};s.h=q['query'].shape[2]
        l=[g(t+f'LayerNorm_{i}/{k}') for i in(0,1) for k in('scale','bias')];m=[g(t+f'MlpBlock_0/Dense_{i}/{k}') for i in(0,1) for k in('kernel','bias')]
        for i in range(n):
            qkv=torch.cat([q[k][i].reshape(D,D).T for k in('query','key','value')]);qkvb=torch.cat([qb[k][i].reshape(D) for k in('query','key','value')])
            bl.append([l[0][i],l[1][i],qkv.contiguous(),qkvb,q['out'][i].reshape(D,D).T.contiguous(),qb['out'][i],l[2][i],l[3][i],m[0][i].T.contiguous(),m[1][i],m[2][i].T.contiguous(),m[3][i]])
        s.bl=bl;s.en=[g('Transformer/encoder_norm/scale'),g('Transformer/encoder_norm/bias')]
        h='MAPHead_0/';A=h+'MultiHeadDotProductAttention_0/';s.pr=g(h+'probe')[0];s.mh={k:(g(A+k+'/kernel').reshape(D,D).T.contiguous(),g(A+k+'/bias').reshape(D)) for k in('query','key','value','out')};s.ml=[g(h+'LayerNorm_0/scale'),g(h+'LayerNorm_0/bias')];s.mm=[(g(h+f'MlpBlock_0/Dense_{i}/kernel').T.contiguous(),g(h+f'MlpBlock_0/Dense_{i}/bias')) for i in(0,1)]
    def att(s,q,k,v):
        B,N,D=q.shape;f=lambda x:x.view(B,-1,s.h,D//s.h).transpose(1,2);return F.scaled_dot_product_attention(f(q),f(k),f(v)).transpose(1,2).reshape(B,N,D)
    def head(s,x):
        L=F.linear;p=s.pr.expand(x.shape[0],1,-1);y=L(s.att(L(p,*s.mh['query']),L(x,*s.mh['key']),L(x,*s.mh['value'])),*s.mh['out'])
        y=y+L(F.gelu(L(F.layer_norm(y,(s.D,),*s.ml,1e-6),*s.mm[0])),*s.mm[1]);return y[:,0]
    def forward(s,x):# x: B,3,384,384 in -1..1
        L=F.linear;x=F.conv2d(x,s.pk,s.pb,stride=14).flatten(2).transpose(1,2)+s.pos;out=[]
        for i,b in enumerate(s.bl):
            y=F.layer_norm(x,(s.D,),b[0],b[1],1e-6);q,k,v=L(y,b[2],b[3]).chunk(3,-1);x=x+L(s.att(q,k,v),b[4],b[5]);y=F.layer_norm(x,(s.D,),b[6],b[7],1e-6);x=x+L(F.gelu(L(y,b[8],b[9])),b[10],b[11])
            if i in s.lay:out.append(x)
        e=F.layer_norm(x,(s.D,),*s.en,1e-6);return s.head(e),out
