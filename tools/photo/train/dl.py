import sys,os,io,time,threading,urllib.request,concurrent.futures as F
from PIL import Image
ids=open(sys.argv[1]).read().split();sp=sys.argv[2];os.makedirs('im',exist_ok=True);t0=time.time();lim=float(sys.argv[3])
def g(i):
    p=f'im/{i}.jpg'
    if os.path.exists(p) or time.time()-t0>lim: return 0
    for k in range(2):
        try:
            b=urllib.request.urlopen(f'https://open-images-dataset.s3.amazonaws.com/{sp}/{i}.jpg',timeout=20).read();im=Image.open(io.BytesIO(b));im.draft('RGB',(512,512));im=im.convert('RGB');s=288/min(im.size);im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).save(p,quality=88);return 1
        except Exception as e: err=e
    return 0
with F.ThreadPoolExecutor(48) as ex:print(sum(ex.map(g,ids)),time.time()-t0)
