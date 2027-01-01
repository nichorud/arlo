"""Make hdri.js, the skies of the renderings, from photographed HDRIs.

The sources are CC0 HDRIs from Poly Haven (polyhaven.com/hdris), taken from the npm
package @pmndrs/assets 1.7.0 (CC0-1.0), which holds them resized to 512 x 256.

    npm pack @pmndrs/assets@1.7.0 && mkdir x && tar -xzf pmndrs-assets-1.7.0.tgz -C x
    pip install OpenEXR numpy
    python3 tools/render/sky.py x/package/hdri

day is "sky", gold is "sunrise", dusk is "dawn"; the ground under each is "park".
"""
import base64, json, os, re, sys, tempfile
import numpy as np
import OpenEXR

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'hdri.js')


def load(n):
    with open(os.path.join(SRC, n + '.exr.js')) as f:
        raw = base64.b64decode(re.search(r"base64,([^']+)", f.read()).group(1))
    with tempfile.NamedTemporaryFile(suffix='.exr') as t:
        t.write(raw)
        t.flush()
        ch = OpenEXR.File(t.name).channels()
        if 'RGB' in ch:
            a = ch['RGB'].pixels
        elif 'RGBA' in ch:
            a = ch['RGBA'].pixels[..., :3]
        else:
            a = np.dstack([ch[c].pixels for c in 'RGB'])
        a = np.array(a, np.float64)
    # the sun overflows half floats
    return np.clip(np.nan_to_num(a, nan=3e4, posinf=3e4, neginf=0), 0, 3e4)


H,W=256,512
th=(np.arange(H)+.5)/H*np.pi; dom=np.sin(th)*(np.pi/H)*(2*np.pi/W)
def sunof(a):
    l=a.sum(2); j,i=np.unravel_index(np.argmax(l),l.shape)
    t=(j+.5)/H*np.pi; p=((i+.5)/W-.5)*2*np.pi
    return [float(np.sin(t)*np.cos(p)),float(np.sin(t)*np.sin(p)),float(np.cos(t))]
def clamp(a):
    l=a.sum(2); cap=np.percentile(l[:H//2],99.3); f=np.minimum(1,cap/np.maximum(l,1e-9)); ex=a*(1-f)[...,None]
    e=(ex*dom[:,None,None]).sum((0,1)); return a*f[...,None], e/max(e.max(),1e-9)
def up_mean(a): return float((a[:H//2]*dom[:H//2,None,None]).sum()/(3*dom[:H//2].sum()*W))
park=load('park'); park,_=clamp(park)
def with_ground(top,ground_gain):
    out=top.copy(); g=park*ground_gain
    for j in range(108,H):
        t=min(1,max(0,(j-108)/14)); 
        if j<128:
            # the park's trees and buildings stand against the sky: take what is darker than the sky there
            sk=park[100].mean(0).sum(); m=np.clip((sk*0.75-park[j].sum(1))/(sk*0.35),0,1)[:,None]
            out[j]=top[j]*(1-m)+g[j]*m
        else: out[j]=g[j]
    return out
res={}
for key,src,target,sc_int,gg in [('day','sky',.62,3.2,.55),('gold','sunrise',.50,3.0,.40),('dusk','dawn',.20,.25,.10)]:
    a=load(src)
    if src == 'dawn':
        a[97:] = a[96]  # that picture has desert mountains on its horizon
    sun=sunof(a); a,col=clamp(a)
    k=target/up_mean(a); a=a*k
    gm=park[140:].mean(); a=with_ground(a,gg*target/max(gm,1e-6)*0.5)
    if key=='dusk': col=np.array([1,.55,.35]); sun=[sun[0],sun[1],max(.06,min(sun[2],.12))]
    if sun[2]<.16: sun=[sun[0],sun[1],.16]
    if key=='gold': col=np.array([1,.68,.38])
    else:
        if key=='day': col=np.array([1,.94,.86])
    m=a.max(2); e=np.floor(np.log2(np.maximum(m,1e-9)))+1; s=np.where(m>1e-9,256/2**e,0)
    rgbe=np.dstack([np.clip(a*s[...,None],0,255),np.where(m>1e-9,e+128,0)]).astype(np.uint8)
    res[key]=dict(w=W,h=H,sun=[round(v,4) for v in sun],sc=[round(float(v*sc_int),3) for v in col],b64=base64.b64encode(rgbe.tobytes()).decode())
    print(key,res[key]['sun'],res[key]['sc'])
with open(OUT, 'w') as f:
    f.write('/* Skies for the renderings, made from CC0 HDRIs (Poly Haven, as packaged in @pmndrs/assets 1.7.0) '
            'by tools/render/sky.py. Do not edit by hand. */\nwindow.ARLO_HDRI=' + json.dumps(res, separators=(',', ':')) + ';\n')
