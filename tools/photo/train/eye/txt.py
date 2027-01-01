# SigLIP 2 text tower -> embeddings of prompts
import numpy as np,torch,sentencepiece as spm,torch.nn.functional as F,sys,json
torch.set_grad_enabled(False);torch.set_num_threads(2)
z=np.load('w/so384.npz');P='params/txt/';g=lambda k:torch.from_numpy(z[P+k]).float();E='Encoder_0/encoderblock/';D=1152
emb=z[P+'Embed_0/embedding'];sp=spm.SentencePieceProcessor('w/gemma.model')
a=E+'MultiHeadDotProductAttention_0/';q={k:g(a+k+'/kernel') for k in('query','key','value','out')};qb={k:g(a+k+'/bias') for k in('query','key','value','out')}
l=[g(E+f'LayerNorm_{i}/{k}') for i in(0,1) for k in('scale','bias')];m=[g(E+f'MlpBlock_0/Dense_{i}/{k}') for i in(0,1) for k in('kernel','bias')];en=[g('Encoder_0/encoder_norm/scale'),g('Encoder_0/encoder_norm/bias')];hd=(g('head/kernel'),g('head/bias'));pos=g('pos_embedding')[0]
def text(S):
    T=[(sp.encode(s.lower())+[1]+[0]*64)[:64] for s in S]
    x=torch.from_numpy(emb[np.array(T)]).float()+pos;B=len(S)
    for i in range(27):
        y=F.layer_norm(x,(D,),l[0][i],l[1][i],1e-6);f=lambda k:(y@q[k][i].reshape(D,D)+qb[k][i].reshape(D)).view(B,64,16,72).transpose(1,2)
        o=F.scaled_dot_product_attention(f('query'),f('key'),f('value')).transpose(1,2).reshape(B,64,D);x=x+o@q['out'][i].reshape(D,D)+qb['out'][i]
        y=F.layer_norm(x,(D,),l[2][i],l[3][i],1e-6);x=x+F.gelu(y@m[0][i]+m[1][i],approximate='none')@m[2][i]+m[3][i]
    x=F.layer_norm(x,(D,),*en,1e-6)[:,-1];return F.normalize(x@hd[0]+hd[1],dim=1)
if __name__=='__main__':
    ids=[];V=[]
    for i in range(19):
        w=np.load('pool/f%02d.npz'%i);ids+=list(w['i']);V.append(w['p'].astype('f4'))
    for f in('f1','f2'):
        w=np.load(f+'.npz');print(f,w.files);
        if 'p' in w.files:ids+=list(w[w.files[0]] if w.files[0]!='p' else []);V.append(w['p'].astype('f4'))
    V=F.normalize(torch.from_numpy(np.concatenate(V)),dim=1);print(V.shape,len(ids));np.savez('im.npz',i=np.array(ids),v=V.numpy())
    t=text(['a photo of an A-frame house','a photo of a ranch house','a photo of a dog']);s=V@t.T*float(np.exp(z['params/t'][0]))+float(z['params/b'][0]);print(s.max(0).values,[ids[k] for k in s.argmax(0)])
