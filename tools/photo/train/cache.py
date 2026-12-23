# photos -> one uint8 block, squashed to 208 square; only the ones with an embedding
import numpy as np,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
z=np.load('emb_im.npz');I=[str(x) for x in z['i']];P=np.lib.format.open_memmap('px.npy','w+',np.uint8,(len(I),208,208,3))
def g(k):
    im=Image.open(f'im/{I[k]}.jpg').convert('RGB');P[k]=np.asarray(im.resize((208,208),Image.BICUBIC))
with ThreadPoolExecutor(4) as x: list(x.map(g,range(len(I))))
P.flush();print(P.shape)
