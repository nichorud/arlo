# checked points -> per-photo lists (x, y, allowed classes, weight). Classes: roof wall window door sky plant ground other
import csv,collections,os,numpy as np,json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
N=dict(l.rstrip('\n').split('\t') for l in open('ptcls.txt'));CL='roof wall window door sky plant ground other'.split()
M={'Roof':'roof','Thatching':'roof','Brick':'wall','Brickwork':'wall','Siding':'wall','Stone wall':'wall','Wall':'wall','Window':'window','Sash window':'window','Window blind':'window','Window covering':'window','Glass':'window','Door':'door','Home door':'door','Garage door':'door','Sky':'sky','Cloud':'sky','Tree':'plant','Plant':'plant','Grass':'plant','Lawn':'plant','Hedge':'plant','Vegetation':'plant','Road':'ground','Sidewalk':'ground','Snow':'ground','Soil':'ground','Driveway':'ground','Asphalt':'ground','Road surface':'ground','Car':'other','Fence':'other'}
HO={'House','Building','Home','Cottage','Real estate'};bit={c:1<<k for k,c in enumerate(CL)};ho=bit['roof']|bit['wall']|bit['window']|bit['door'];full=255
f={}
for d in('im','im4'):
    for x in os.listdir(d): f[x[:-4]]=d+'/'+x
for i in open('test_ids.txt').read().split(): f.pop(i,None)
P=collections.defaultdict(lambda:collections.defaultdict(lambda:full));out=collections.defaultdict(set)
for r in csv.reader(open('pts.csv')):
    if len(r)<5 or r[0] not in f or r[3] not in N: continue
    n=N[r[3]];p=P[r[0]];k=(r[1],r[2])
    if r[4]=='yes':
        out[r[0]].add(n)
        if n in HO: p[k]&=ho
        elif n in M: p[k]&=bit[M[n]]
    elif r[4]=='no':
        if n in HO: p[k]&=full&~(bit['wall']|bit['roof'])
        elif n in('Roof','Window','Wall','Door','Sky','Road','Tree'): p[k]&=full&~bit[M[n]]
ids=[];X=[];cnt=collections.Counter()
for i,p in P.items():
    if not (out[i]&(HO|{'Roof','Siding'})) : continue
    q=[(float(x),float(y),m) for (x,y),m in p.items() if m not in(0,full)]
    if sum(m in(1,2,4,8,16,32,64,128,ho) for _,_,m in q)<2: continue
    ids.append(i);X.append(q)
    for _,_,m in q: cnt[m]+=1
print(len(ids),cnt.most_common(14));json.dump([ids,X],open('seg.json','w'))
A=np.lib.format.open_memmap('sx.npy','w+',np.uint8,(len(ids),208,208,3))
def g(k): A[k]=np.asarray(Image.open(f[ids[k]]).convert('RGB').resize((208,208),Image.BICUBIC))
with ThreadPoolExecutor(2) as e: list(e.map(g,range(len(ids))))
A.flush()
