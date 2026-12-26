# needs h2_els.py, h2_stu.py, h2_heads.py (as t2/els.py, t2/stu.py, t2/heads.py) and the photos, run from the training folder
# adds linear heads to tools/photo/model.json: wall color names, garage, floors and the smaller parts. Trained on the tuned photos and on the teacher's answers; the held-out photos are not used
import sys;sys.argv=['x'];exec(open('t2/els.py').read().split('\nr=np.random')[0]);import json,base64
P='/home/user/arlo/tools/photo/model.json';M=json.load(open(P));B=base64.b64decode(M['b']);f0,q0=B[:M['f']],B[M['f']:]
new={}
def lin(W,b):w=(W/gs[:,None]/np.sqrt(1280)*3).T;return w,b-w@gm
for nm,key in(('color','color'),('garage','gar3'),('floors','fl3')):
    ks,col,_,tx,sc=SPEC[nm];tr_=[i for i in T if T[i][8]=='tune' and T[i][col]!='?'];_,m=both(ks,col,tr_,None,tx,sc);new[key]=(ks,*lin(*m))
_,m=go(tr);new['part']=(EK,*lin(*m))
if 'color' in M['h']:raise SystemExit('already there')
for k,(names,w,b) in new.items():
    s=np.maximum(np.abs(w).max(1),1e-9)/127;q0+=np.clip(np.round(w/s[:,None]),-127,127).astype(np.int8).tobytes();f0+=np.r_[s,b].astype('<f4').tobytes();M['l'].append(['h',w.shape[0],1280,k]);M['h'][k]=list(names);print(k,names)
M['f']=len(f0);M['b']=base64.b64encode(f0+q0).decode();json.dump(M,open(P,'w'),separators=(',',':'));print(len(M['b']))
