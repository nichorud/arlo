/* The eye: a small vision transformer (ViT-S/16, 256 px) that learned to read roofs and gables from a much larger open network. Its weights (photo-eye.js, 21 MB) are only fetched when a photo is put in, and stay in this browser; without them the smaller reader above answers.
   The one heavy step, multiplying matrices, runs in WebAssembly (EYEK, made by tools/photo/train/mkwasm.js). */
const EYEK="AGFzbQEAAAABFQJgBX9/f39/AGAJf39/f39/f39/AAIIAQFlAW0CAAEDBAMAAAEHEgMDbW00AAADbW0xAAECbW0AAgq0BQO8AgkBfwJ7AX8CewF/AnsBfwV7AX8gACEFIAUgBGohCCAIIARqIQsgCyAEaiEOA0AgAf0ABAAhESAB/QAEECESIAX9CQIAIRMgBiATIBH95gH95AEhBiAHIBMgEv3mAf3kASEHIAVBBGohBSAI/QkCACETIAkgEyAR/eYB/eQBIQkgCiATIBL95gH95AEhCiAIQQRqIQggC/0JAgAhEyAMIBMgEf3mAf3kASEMIA0gEyAS/eYB/eQBIQ0gC0EEaiELIA79CQIAIRMgDyATIBH95gH95AEhDyAQIBMgEv3mAf3kASEQIA5BBGohDiABQSBqIQEgA0EBayIDDQALIAIgBv0LBAAgAiAH/QsEECACIAn9CwQgIAIgCv0LBDAgAiAM/QsEQCACIA39CwRQIAIgD/0LBGAgAiAQ/QsEcAtqAwF/BXsBfyAAIQUDQCAB/QAEACEIIAH9AAQQIQkgBf0JAgAhCiAGIAogCP3mAf3kASEGIAcgCiAJ/eYB/eQBIQcgBUEEaiEFIAFBIGohASADQQFrIgMNAAsgAiAG/QsEACACIAf9CwQQC4gCAQZ/A0AgASAKIARBBXRsaiELIAAhDSACIApBBXRqIQwgAyEJAkADQCAJQQRIDQEgDSALIAggBCAGEAAgDCAI/QAEAP0LBAAgDCAI/QAEEP0LBBAgDCAHaiEMIAwgCP0ABCD9CwQAIAwgCP0ABDD9CwQQIAwgB2ohDCAMIAj9AARA/QsEACAMIAj9AARQ/QsEECAMIAdqIQwgDCAI/QAEYP0LBAAgDCAI/QAEcP0LBBAgDCAHaiEMIA0gBkECdGohDSAJQQRrIQkMAAsLAkADQCAJRQ0BIA0gCyAMIAQgBhABIAwgB2ohDCANIAZqIQ0gCUEBayEJDAALCyAKQQFqIgogBUgNAAsL";
function vitNet(M,I8,FL,KW){
  const{d,sz}=M,g=sz/16,N=g*g+1,h=d/64,D4=4*d,mem=new WebAssembly.Memory({initial:1}),bytes=Uint8Array.from(atob(KW),c=>c.charCodeAt(0)),mm=new WebAssembly.Instance(new WebAssembly.Module(bytes),{e:{m:mem}}).exports.mm;
  let top=64,qi=0,qf=0;const al=n=>{const p=top;top+=n;return p},G=[];
  const lin=(o,k,b)=>{const W=al((o+7>>3)*8*k),z={o,k,W,b:b?al(o):-1,i:qi,f:qf};qi+=o*k;qf+=o+(b?o:0);G.push(z);return z},vec=n=>{const z={n,v:al(n),f:qf};qf+=n;G.push(z);return z};
  const pe=lin(d,768,1),cls=vec(d),pos=vec(N*d),B=[];for(let i=0;i<12;i++)B.push({s1:vec(d),b1:vec(d),q:lin(3*d,d,1),o:lin(d,d,1),s2:vec(d),b2:vec(d),f1:lin(D4,d,1),f2:lin(d,D4,1)});
  const sn=vec(d),bn=vec(d),X=al(N*d),Y=al(N*768),Q=al(N*3*d),H=al(N*D4),A=al(N*(N+7)),KP=al((N+7)*64),VP=al(N*64),O=al(N*d);
  mem.grow(Math.ceil(top*4/65536)+1);const F=new Float32Array(mem.buffer);
  for(const z of G)if(z.W){const{o,k,W,i,f}=z;for(let r=0;r<o;r++){const s=FL[f+r],p=W+(r>>3)*k*8+(r&7);for(let c=0;c<k;c++)F[p+c*8]=I8[i+r*k+c]*s;if(z.b>=0)F[z.b+r]=FL[f+o+r]}}else F.set(FL.subarray(z.f,z.f+z.n),z.v);
  const ap=(z,x,o,n)=>{mm(x*4,z.W*4,o*4,n,z.k,z.o>>3,z.k*4,z.o*4,64);if(z.b>=0)for(let r=0,p=o;r<n;r++)for(let c=0;c<z.o;c++)F[p++]+=F[z.b+c]};
  const ln=(s,b,x,o)=>{for(let r=0;r<N;r++){let m=0,v=0,p=x+r*d,q=o+r*d;for(let c=0;c<d;c++)m+=F[p+c];m/=d;for(let c=0;c<d;c++){const e=F[p+c]-m;v+=e*e}v=1/Math.sqrt(v/d+1e-6);for(let c=0;c<d;c++)F[q+c]=(F[p+c]-m)*v*F[s.v+c]+F[b.v+c]}};
  const GT=new Float32Array(4097);{const erf=x=>{const t=1/(1+.5*Math.abs(x)),r=1-t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))));return x<0?-r:r};for(let i=0;i<4097;i++){const x=(i-2048)/256;GT[i]=x*.5*(1+erf(x/Math.SQRT2))}}
  const gelu=(p,n)=>{for(const e=p+n;p<e;p++){const x=F[p];if(x>=8)continue;if(x<=-8){F[p]=0;continue}const u=(x+8)*256,k=u|0;F[p]=GT[k]+(GT[k+1]-GT[k])*(u-k)}};
  const run=function*(rgb){
    for(let y=0,t=1;y<g;y++)for(let x=0;x<g;x++,t++){let p=Y+t*768;for(let j=0;j<16;j++)for(let i=0;i<16;i++){const q=(y*16+j)*sz+x*16+i;F[p++]=rgb[q]*2-1;F[p++]=rgb[q+sz*sz]*2-1;F[p++]=rgb[q+2*sz*sz]*2-1}}
    ap(pe,Y+768,X+d,N-1);for(let c=0;c<d;c++)F[X+c]=F[cls.v+c];for(let i=0;i<N*d;i++)F[X+i]+=F[pos.v+i];
    for(const b of B){
      ln(b.s1,b.b1,X,Y);ap(b.q,Y,Q,N);const n8=N+7>>3;
      for(let e=0;e<h;e++){
        for(let r=0;r<N;r++){const kp=Q+r*3*d+d+e*64,vp=kp+d,p=KP+(r>>3)*512+(r&7);for(let c=0;c<64;c++)F[p+c*8]=F[kp+c];for(let c=0;c<64;c++)F[VP+(c>>3)*N*8+r*8+(c&7)]=F[vp+c]}
        for(let r=N;r<n8*8;r++)for(let c=0;c<64;c++)F[KP+(r>>3)*512+(r&7)+c*8]=0;
        mm((Q+e*64)*4,KP*4,A*4,N,64,n8,3*d*4,n8*32,64);
        for(let r=0;r<N;r++){const p=A+r*n8*8;let m=-1e9,s=0;for(let c=0;c<N;c++)if(F[p+c]>m)m=F[p+c];for(let c=0;c<N;c++)s+=F[p+c]=Math.exp((F[p+c]-m)*.125);s=1/s;for(let c=0;c<N;c++)F[p+c]*=s}
        mm(A*4,VP*4,(O+e*64)*4,N,N,8,n8*32,d*4,64)}
      ap(b.o,O,Y,N);for(let i=0;i<N*d;i++)F[X+i]+=F[Y+i];
      ln(b.s2,b.b2,X,Y);ap(b.f1,Y,H,N);gelu(H,N*D4);ap(b.f2,H,Y,N);for(let i=0;i<N*d;i++)F[X+i]+=F[Y+i];yield}
    ln(sn,bn,X,Y);return F.slice(Y,Y+N*d)};
  return run}
/* loads the weights once: null when the file or WebAssembly is missing, or when it takes too long */
let EYE_=null;const photoEye=()=>EYE_||(EYE_=new Promise(done=>{const no=()=>{EYE_=null;done(null)}/* the next photo tries again */,t=setTimeout(no,45000),end=v=>{clearTimeout(t);v?done(v):no()};try{const e=document.createElement('script');e.src='photo-eye.js';e.onerror=()=>end(null);e.onload=()=>{try{const E=window.ARLOEYE,u=s=>{const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o.buffer},run=vitNet(E,new Int8Array(u(E.w)),new Float32Array(u(E.f)),EYEK),n=E.n,F=new Float32Array(u(E.hs)),Q=new Int16Array(u(E.hw));E.w=E.f=null;let f=0,q=0;const H=E.heads.map(([k,ks])=>{const c=ks.length,w=ks.map((_,j)=>{const s=F[f+j],o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=Q[q+j*n+i]*s;return o}),b=[...F.subarray(f+c,f+2*c)];f+=2*c;q+=c*n;return{k,ks,w,b}});end({E,run,H})}catch(x){console.error(x);end(null)}};document.head.append(e)}catch(x){end(null)}}));
/* what the eye makes of the house in the box, as is and mirrored: 8 x 384 numbers (the whole, the average, and 3 x 2 parts of the upper three quarters) */
const eyeSee=async(eye,src,b)=>{const{d,sz}=eye.E,g=sz/16,W=src.width,H=src.height,w=(b.x1-b.x0)*W,h=(b.y1-b.y0)*H;let x0=Math.max(0,b.x0*W-.08*w)|0,x1=Math.min(W,b.x1*W+.08*w)|0,y0=Math.max(0,b.y0*H-.12*h)|0,y1=Math.min(H,b.y1*H+.06*h)|0;if(x1-x0<=40||y1-y0<=40){x0=y0=0;x1=W;y1=H}
 const cw=x1-x0,ch=y1-y0,r=Math.min(1.6,Math.max(1/1.6,cw/ch)),fw=cw/ch<r?ch*r:cw,fh=cw/ch>r?cw/r:ch,Z=new Float64Array(8*d);
 for(let m=0;m<2;m++){let c=document.createElement('canvas');c.width=c.height=sz;const q=c.getContext('2d',{willReadFrequently:true});q.fillStyle='#7f7f7f';q.fillRect(0,0,sz,sz);if(m){q.translate(sz,0);q.scale(-1,1)}
  /* shrink in halves first, so thin lines do not flicker */let s=src,sx=x0,sy=y0,sw=cw,sh=ch;const tw=sz*cw/fw,th=sz*ch/fh;while(sw>2*tw&&sh>2*th){const k=document.createElement('canvas');k.width=Math.ceil(sw/2);k.height=Math.ceil(sh/2);const u=k.getContext('2d');u.imageSmoothingQuality='high';u.drawImage(s,sx,sy,sw,sh,0,0,k.width,k.height);s=k;sx=sy=0;sw=k.width;sh=k.height}
  q.imageSmoothingQuality='high';q.drawImage(s,sx,sy,sw,sh,(sz-tw)/2,(sz-th)/2,tw,th);const D=q.getImageData(0,0,sz,sz).data,N=sz*sz,X=new Float32Array(3*N);for(let i=0;i<N;i++){X[i]=D[i*4]/255;X[i+N]=D[i*4+1]/255;X[i+2*N]=D[i*4+2]/255}
  const it=eye.run(X);let v,t=performance.now();while(!(v=it.next()).done)if(performance.now()-t>60){await new Promise(r=>setTimeout(r));t=performance.now()}const Y=v.value;
  for(let i=0;i<d;i++)Z[i]+=Y[i]/2;for(let y=0;y<g;y++)for(let x=0;x<g;x++){const p=(1+y*g+x)*d;for(let i=0;i<d;i++)Z[d+i]+=Y[p+i]/(2*g*g)}
  const R=g*3/4;for(let a=0;a<2;a++)for(let e=0;e<3;e++){const u0=Math.floor(e*g/3),u1=Math.ceil((e+1)*g/3),v0=a*R/2,v1=(a+1)*R/2,n=(u1-u0)*(v1-v0);for(let y=v0;y<v1;y++)for(let x=u0;x<u1;x++){const p=(1+y*g+x)*d;for(let i=0;i<d;i++)Z[2*d+i*6+a*3+e]+=Y[p+i]/(2*n)}}}
 return Z};
const eyeLook=(eye,z)=>{const o={};eye.H.forEach(m=>{const y=m.w.map((r,c)=>{let t=m.b[c];for(let i=0;i<z.length;i++)t+=r[i]*z[i];return t});if(m.k==='parts')/* each part is there or not, whatever the others are */{o.parts=m.ks.map((k,i)=>({k,p:1/(1+Math.exp(-y[i]))})).sort((a,v)=>v.p-a.p);return}const x=Math.max(...y),e=y.map(v=>Math.exp(v-x)),t=e.reduce((a,v)=>a+v,0);o[m.k]=m.ks.map((k,i)=>({k,p:e[i]/t})).sort((a,v)=>v.p-a.p)});return o};
