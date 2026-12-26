/* A small picture network in plain JavaScript (MobileNetV2 shape), run on this device only. px: Float32Array of 3 color planes, S x S, in -1..1. Weights are whole numbers -127..127 with one scale per output channel.
   Layers: c first conv, d per-channel 3x3, p 1x1 (r = same with relu6 when a=1), h dense output; g averages the picture (also handed out as z); v/l/+ keep, load and add a saved layer; u doubles the grid; o hands out the grid. */
const phNet=(M,buf)=>{const F=new Float32Array(buf,0,M.f/4),Q=new Int8Array(buf,M.f);let fi=0,qi=0;const Ls=M.l.map(([k,o,i,s,a])=>{if(!'cdph'.includes(k))return{k,s:o};const n=k==='c'?o*i*9:k==='d'?o*9:o*i,sc=F.subarray(fi,fi+o),b=F.subarray(fi+o,fi+2*o);fi+=2*o;const w=new Float32Array(n),m=n/o;for(let c=0;c<o;c++)for(let j=0;j<m;j++)w[c*m+j]=Q[qi+c*m+j]*sc[c];qi+=n;return{k,o,i,s,a,w,b}});
 return (px,S)=>{let x=px,n=S,ch=3;const out={},sv={},relu=y=>{for(let j=0;j<y.length;j++)y[j]=y[j]<0?0:y[j]>6?6:y[j]};
  for(const L of Ls){const k=L.k;
   if(k==='v'){sv[L.s]={x,n,ch};continue}if(k==='l'){({x,n,ch}=sv[L.s]);continue}if(k==='o'){out[L.s]={x,n,ch};continue}
   if(k==='+'||k==='a'){const y=new Float32Array(x.length),z=sv[L.s].x;for(let j=0;j<y.length;j++)y[j]=x[j]+z[j];if(k==='a')relu(y);x=y;continue}
   if(k==='u'){const y=new Float32Array(ch*n*n*4),m=n*2;for(let c=0;c<ch;c++)for(let v=0;v<m;v++)for(let u=0;u<m;u++)y[(c*m+v)*m+u]=x[(c*n+(v>>1))*n+(u>>1)];x=y;n=m;continue}
   if(k==='g'){const y=new Float32Array(ch),N=n*n;for(let c=0;c<ch;c++){let t=0;for(let j=0;j<N;j++)t+=x[c*N+j];y[c]=t/N}out.z=x=y;continue}
   if(k==='h'){const y=new Float32Array(L.o);for(let c=0;c<L.o;c++){let t=L.b[c];for(let j=0;j<L.i;j++)t+=L.w[c*L.i+j]*x[j];y[c]=t}out[L.s]=y;continue}
   const m=L.s===2?n>>1:n,N=n*n,O=m*m,y=new Float32Array(L.o*O),pd=L.s===2?0:1;
   if(k==='p'){for(let c=0;c<L.o;c++){const t=y.subarray(c*O,c*O+O);t.fill(L.b[c]);let i=0;for(;i+3<L.i;i+=4){const q=c*L.i+i,a=L.w[q],b=L.w[q+1],d=L.w[q+2],e=L.w[q+3],p0=i*N,p1=p0+N,p2=p1+N,p3=p2+N;for(let j=0;j<O;j++)t[j]+=a*x[p0+j]+b*x[p1+j]+d*x[p2+j]+e*x[p3+j]}for(;i<L.i;i++){const a=L.w[c*L.i+i],p=i*N;for(let j=0;j<O;j++)t[j]+=a*x[p+j]}}}
   else for(let c=0;c<L.o;c++){const t=y.subarray(c*O,c*O+O);t.fill(L.b[c]);const I=k==='d'?1:L.i;for(let i=0;i<I;i++){const p=(k==='d'?c:i)*N,wq=(k==='d'?c:c*L.i+i)*9;for(let r=0;r<3;r++)for(let q=0;q<3;q++){const w=L.w[wq+r*3+q],u0=q<pd?1:0,u1=q===2?m-1:m;for(let v=0;v<m;v++){const sy=v*L.s+r-pd;if(sy<0||sy>=n)continue;const R=p+sy*n+q-pd,T=v*m;for(let u=u0;u<u1;u++)t[T+u]+=w*x[R+u*L.s]}}}}
   if(L.a)relu(y);x=y;n=m;ch=L.o}
  return out}};
