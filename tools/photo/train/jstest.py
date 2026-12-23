# the browser code must give the same answers as the training code with the same rounded weights
import sys,json,subprocess,numpy as np
sys.argv=['x','1','1e-3',sys.argv[1],'none'];exec(open('train2.py').read().replace("m.load_weights(IN);","").split("if __name__")[0])
M=K.Model(base.input,{**m.output,'seg':decoder(base)})
if IN!='none':M.load_weights(IN)
from export import *
H,Bb,f=pack(M,HE,True);open('t.bin','wb').write(Bb);json.dump({'l':H,'f':f},open('t.json','w'))
for v in M.trainable_variables:
    if v.shape.rank in(2,4):
        w=v.numpy();dw='depthwise' in v.path and w.ndim==4 or 'sd1' in v.path or 'sd2' in v.path;ax=(0,1,3) if dw else tuple(range(w.ndim-1));s=np.abs(w).max(ax,keepdims=True)/127+1e-12;v.assign(np.round(w/s)*s)
a=tf.image.resize(tf.cast(X[:4],tf.float32)/127.5-1,(192,192)).numpy();a.transpose(0,3,1,2).astype('<f4').tofile('t.in');p=M(a,training=False)
open('t.js','w').write('''const fs=require("fs");eval(fs.readFileSync("/home/user/arlo/tools/photo/net.js","utf8").replace("const phNet","globalThis.phNet"));const M=JSON.parse(fs.readFileSync("t.json")),b=fs.readFileSync("t.bin"),q=fs.readFileSync("t.in");const n=phNet(M,b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),R=[];for(let i=0;i<4;i++){const x=new Float32Array(q.buffer.slice(q.byteOffset+i*442368,q.byteOffset+(i+1)*442368));const t=Date.now(),o=n(x,192);R.push({style:[...o.style],roof:[...o.roof],seg:[...o.seg.x],ms:Date.now()-t})}console.log(JSON.stringify(R))''')
R=json.loads(subprocess.run(['node','t.js'],capture_output=True,text=True).stdout)
for i,r in enumerate(R):print('style diff',np.abs(np.array(r['style'])-p['style'][i].numpy()).max(),'roof',np.abs(np.array(r['roof'])-p['roof'][i].numpy()).max(),'seg',np.abs(np.array(r['seg']).reshape(8,24,24).transpose(1,2,0)-p['seg'][i].numpy()).max(),r['ms'],'ms')
print('bytes',len(Bb))
