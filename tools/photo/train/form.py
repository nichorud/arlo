# The second look: trains roof, front gables, floors and garage from the numbers the app itself reports (zoom.js -> zoom.json) and hand labels; writes tools/photo/form.json.
# python form.py cv [name] | python form.py write     DATA=folder with zoom.json. Labels: truth.json (only the tuned part) and form_labels.json (Open Images and Pexels ids)
import sys,os,json,glob,base64,numpy as np
from scipy.optimize import minimize
D=os.environ['DATA'];HERE=os.path.dirname(os.path.abspath(__file__));Z=json.load(open(D+'/zoom.json'));Z={i:v for i,v in Z.items() if 'z' in v}
T=json.load(open(HERE+'/../truth.json'))['houses']
NL=json.load(open(HERE+'/form_labels.json')).items() # roof, gables, floors, garage
NL=[(i,b) for i,b in NL if i in Z and i not in T]
H={'roof':(list('sfhxdagm'),4,0),'gables':(list('012'),5,1),'floors':(list('123'),1,2),'garage':(list('nbu'),2,3),'whole':(list('ny'),0,0)}# whole: is there a house whose roof or gables can be read
R=np.array([Z[i]['z']+Z[i]['geo'] for i in Z],np.float32);ix={i:k for k,i in enumerate(Z)};M=R.mean(0);nz=1280;ng=R.shape[1]-2*nz
SD=np.r_[R[:,:2*nz].std(0)+.05,R[:,2*nz:].std(0)+.02];G=np.r_[np.full(2*nz,3/np.sqrt(nz)),np.full(ng,1.5/np.sqrt(ng))]/np.sqrt(3);X=(R-M)/SD*G
def lab(ks,s,cap=0):
    y=np.zeros(len(ks));
    for c in s.split('/'):y[ks.index('2' if cap and c=='3' else c)]=1
    return y
def sets(n):
    ks,c,p=H[n]
    if n=='whole':y=lambda i:np.eye(2)[int(T[i][4]!='?' or T[i][5]!='?')];g=lambda S:[(ix[i],y(i)) for i in T if i in ix and T[i][8]==S];return ks,g('tune'),g('held'),[(ix[i],np.eye(2)[1]) for i,_ in NL][::4]
    f=lambda S:[(ix[i],lab(ks,T[i][c],n=='gables')) for i in T if i in ix and T[i][8]==S and T[i][c]!='?'];return ks,f('tune'),f('held'),[(ix[i],lab(ks,b[p])) for i,b in NL if b[p] in ks]
def fit(Q,l2,it=150):
    k=[q[0] for q in Q];x=X[k];Y=np.array([q[1] for q in Q]);U,s,_=np.linalg.svd(x@x.T,hermitian=True);m=s>1e-7*s[0];V=U[:,m]*np.sqrt(s[m]);d,c=V.shape[1],Y.shape[1];n=len(x)
    def f(v):
        W=v[:d*c].reshape(d,c);P=V@W+v[d*c:];P=np.exp(P-P.max(1,keepdims=True));P/=P.sum(1,keepdims=True);q=P*Y;t=q.sum(1)+1e-12;g=(P-q/t[:,None])/n;return-np.log(t).mean()+l2/2*(W*W).sum(),np.r_[(V.T@g+l2*W).ravel(),g.sum(0)]
    v=minimize(f,np.zeros(d*c+c),jac=True,method='L-BFGS-B',options=dict(maxiter=it)).x;return x.T@((U[:,m]/np.sqrt(s[m]))@v[:d*c].reshape(d,c)),v[d*c:]
L2={'roof':3e-3,'gables':3e-3,'floors':3e-3,'garage':3e-3,'whole':3e-3}
if sys.argv[1]=='cv':
    for n in sys.argv[2:] or H:
        ks,tu,he,nw=sets(n);print(n,len(tu),'+',len(nw))
        for l2 in(1e-3,3e-3,1e-2):
            o=[]
            for seed in range(3):
                r=np.random.RandomState(seed).permutation(len(tu))
                for f in range(5):
                    a=set(r[f::5].tolist());W,b=fit([q for k,q in enumerate(tu) if k not in a]+nw,l2);o+=[tu[k][1][(X[tu[k][0]]@W+b).argmax()] for k in a]
            print('  ',l2,'%.3f'%np.mean(o),flush=True)
else:
    F=[];Q=[];out=[]
    for n in H:
        ks,tu,he,nw=sets(n);W,b=fit(tu+nw,L2[n]);print(n,'tuned %.3f'%np.mean([y[(X[k]@W+b).argmax()] for k,y in tu]),'held out %.3f of %d'%(np.mean([y[(X[k]@W+b).argmax()] for k,y in he]),len(he)))
        w=(W*(G/SD)[:,None]).T;b=b-w@M;s=np.maximum(np.abs(w).max(1),1e-9)/32767;F.append(np.r_[s,b].astype('<f4').tobytes());Q.append(np.round(w/s[:,None]).astype('<i2').tobytes());out.append([n,ks])
    F=b''.join(F);json.dump({'n':R.shape[1],'f':len(F),'h':out,'b':base64.b64encode(F+b''.join(Q)).decode()},open(HERE+'/../form.json','w'),separators=(',',':'));print(os.path.getsize(HERE+'/../form.json'),'bytes')
