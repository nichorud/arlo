/* ---------- circulation: who opens onto what (vault/Spaces/Circulation and room access.md) ---------- */
const CIRC_T=['Hall','Stair','Entry','Landing','Foyer','Vestibule','Mudroom'],PUBL_T=['Living room','Dining','Family room','Kitchen'];
const HALLS=CIRC_T.filter(t=>t!=='Stair');
/* allowed rooms a room may open onto (a door), in order of preference */
const PARENT={
 'Bedroom':['Hall','Landing','Foyer'],'Primary bedroom':['Hall','Landing','Foyer'],
 'Bathroom':['Hall','Landing','Foyer'],'Primary bath':['Primary bedroom',...HALLS],'Powder room':[...HALLS,'Stair'],
 'Closet':[...HALLS,'Bedroom','Primary bedroom','Office','Living room','Family room','Dining'],'Walk-in closet':['Primary bedroom','Bedroom','Primary bath',...HALLS],
 'Pantry':['Kitchen',...HALLS,'Dining'],'Garage':['Mudroom','Entry','Hall','Laundry','Kitchen','Family room'],'Porch':[...HALLS,'Living room','Dining','Family room'],'Laundry':[...HALLS,'Kitchen'],
 'Office':[...HALLS,'Living room','Family room','Dining'],'Flex room':[...HALLS,'Living room','Family room','Dining','Kitchen']};
const parentsOf=t=>PARENT[t]||[...HALLS,'Living room','Family room','Dining'];
const isNet=t=>CIRC_T.includes(t)||PUBL_T.includes(t);
const BATH_T=['Bathroom','Primary bath','Powder room'],ENTRY_T=['Entry','Foyer','Vestibule','Mudroom','Landing','Porch'];
/* rooms: [{name,type,parts}] in the lot frame; ents: exterior doors [{side,kind,a}] on floor 1 (a in feet along that wall) */
const circulate=(rooms,W,D,fi,ents,notes,fails,minA)=>{
 const entPt=e=>e.side==='front'?[e.a,D-0.3]:e.side==='rear'?[e.a,0.3]:e.side==='right'?[W-0.3,e.a]:[0.3,e.a];
 const g=0.5,NX=Math.ceil(W/g-1e-6),NY=Math.ceil(D/g-1e-6),N=NX*NY,own=new Int16Array(N).fill(-1);
 rooms.forEach((r,ri)=>r.parts.forEach(q=>{const i0=Math.max(0,Math.round(q.x/g)),i1=Math.min(NX,Math.round((q.x+q.w)/g)),j0=Math.max(0,Math.round(q.y/g)),j1=Math.min(NY,Math.round((q.y+q.h)/g));for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)own[j*NX+i]=ri}));
 /* thin empty seams between rooms (rounding) go to a neighbor */
 for(let it=0;it<2;it++)for(let k=0;k<N;k++){if(own[k]>=0)continue;const i=k%NX,j=(k-i)/NX;for(const [di,dj] of [[1,0],[0,1]]){let n=[];for(const s of [1,2,3]){const a=i+di*s,b=j+dj*s;if(a<NX&&b<NY&&own[b*NX+a]>=0){n.push(own[b*NX+a]);break}}for(const s of [1,2,3]){const a=i-di*s,b=j-dj*s;if(a>=0&&b>=0&&own[b*NX+a]>=0){n.push(own[b*NX+a]);break}}
  if(n.length===2){own[k]=BATH_T.includes(rooms[n[0]].type)||rooms[n[0]].type==='Stair'?n[1]:n[0];break}}}
 /* clean up slivers (runs of 1 ft or less) left by rounding and earlier edits */
 const runLen=(k,di,dj)=>{const o=own[k];let i=k%NX,j=(k-i)/NX,n=1;for(let a=i+di,b=j+dj;a>=0&&b>=0&&a<NX&&b<NY&&own[b*NX+a]===o;a+=di,b+=dj)n++;for(let a=i-di,b=j-dj;a>=0&&b>=0&&a<NX&&b<NY&&own[b*NX+a]===o;a-=di,b-=dj)n++;return n};
 for(let it=0;it<3;it++)for(let k=0;k<N;k++){const o=own[k];if(o<0)continue;const i=k%NX,j=(k-i)/NX;
  for(const [di,dj] of [[1,0],[0,1]]){if(runLen(k,di,dj)>2)continue;const c=[];for(const s of [1,-1]){const a=i+di*s,b=j+dj*s;if(a>=0&&b>=0&&a<NX&&b<NY){const n=own[b*NX+a];if(n>=0&&n!==o&&rooms[n].type!=='Stair')c.push(n)}}
   if(c.length){own[k]=c.sort((x,y)=>(BATH_T.includes(rooms[x].type)?1:0)-(BATH_T.includes(rooms[y].type)?1:0))[0];break}}}
 let changed=true;const hitAll=new Set();let hallIdx=new Set();
 let bx0=NX,bx1=-1,by0=NY,by1=-1;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)if(own[j*NX+i]>=0){bx0=Math.min(bx0,i);bx1=Math.max(bx1,i);by0=Math.min(by0,j);by1=Math.max(by1,j)}
 const T=i=>rooms[i]?rooms[i].type:null;
 /* longest straight stretch of wall each pair of rooms shares: a door needs one piece of wall, not scattered touches */
 const segs=()=>{const M=new Map(),rec=(a,b,len,vert,at,a0,a1)=>{if(a<0||b<0||a===b)return;const k=a<b?a+'|'+b:b+'|'+a,c=M.get(k);if(!c||len>c.len)M.set(k,{len,vert,at,a0,a1})};
  for(let i=0;i+1<NX;i++){let pa=-2,pb=-2,s0=0;for(let j=0;j<=NY;j++){const a=j<NY?own[j*NX+i]:-3,b=j<NY?own[j*NX+i+1]:-3;if(a!==pa||b!==pb){rec(pa,pb,(j-s0)*g,1,(i+1)*g,s0*g,j*g);pa=a;pb=b;s0=j}}}
  for(let j=0;j+1<NY;j++){let pa=-2,pb=-2,s0=0;for(let i=0;i<=NX;i++){const a=i<NX?own[j*NX+i]:-3,b=i<NX?own[(j+1)*NX+i]:-3;if(a!==pa||b!==pb){rec(pa,pb,(i-s0)*g,0,(j+1)*g,s0*g,i*g);pa=a;pb=b;s0=i}}}
  return M};
 const shared=()=>{const M=segs();return (a,b)=>{const c=M.get(a<b?a+'|'+b:b+'|'+a);return c?c.len:0}};
 /* adjoining halls are one hall */
 const mergeHalls=()=>{const M=segs(),H=rooms.map((r,i)=>i).filter(i=>T(i)==='Hall'||T(i)==='Landing'),par=new Map(H.map(i=>[i,i])),f=i=>{while(par.get(i)!==i)i=par.get(i);return i};
  H.forEach(a=>H.forEach(b=>{if(a<b){const c=M.get(a+'|'+b);if(c&&c.len>=1){const ra=f(a),rb=f(b);if(ra!==rb)par.set(Math.max(ra,rb),Math.min(ra,rb))}}}));
  for(let k=0;k<N;k++){const o=own[k];if(o>=0&&par.has(o)){const r=f(o);if(r!==o){own[k]=r;hallIdx.add(r)}}}};
 /* exterior doors open only into an entry, foyer or mudroom: slide the door to one on the same wall, or make a small one */
 const ensureEntries=()=>{if(fi!==0||!ents)return;ents.forEach(e=>{const [x,y]=entPt(e),o=own[Math.min(NY-1,Math.floor(y/g))*NX+Math.min(NX-1,Math.floor(x/g))],OK=e.kind==='front'?ENTRY_T:[...ENTRY_T,'Hall'];if(o>=0&&OK.includes(T(o)))return;
   const along=e.side==='front'||e.side==='rear',L=along?NX:NY,fx=e.side==='front'?NY-1:e.side==='rear'?0:e.side==='right'?NX-1:0,at=s=>along?fx*NX+s:s*NX+fx;let best=null;
   for(let s0=0;s0<L;){const oo=own[at(s0)];let t=s0;while(t<L&&own[at(t)]===oo)t++;if(oo>=0&&OK.includes(T(oo))&&(t-s0)*g>=3.5){const c=(s0+t)/2*g;if(best==null||Math.abs(c-e.a)<Math.abs(best-e.a))best=c}s0=t}
   if(best!=null&&Math.abs(best-e.a)<=12){e.a=best;notes.push(`The ${e.kind==='front'?'front':e.side} door moves to the ${e.kind==='front'?'entry':'nearest entry'} so it doesn't open straight into a room.`);return}
   const nm=e.kind==='front'?'Entry':'Mudroom',c0=cnt();let pick=null;
   for(const [wc,dc] of [[12,12],[10,10],[8,10]])for(let off=0;off<=40&&!pick;off++)for(const sg of off?[1,-1]:[1]){const ci=Math.round(e.a/g)+sg*off,s0=ci-wc/2;if(s0<0||s0+wc>L)continue;const cells=[],hosts=new Map();let ok=true;
    for(let u=s0;u<s0+wc&&ok;u++)for(let v=0;v<dc;v++){const dd=fx===0?v:fx-v,k=along?dd*NX+u:u*NX+dd;const q=own[k];if(q<0||T(q)==='Stair'||BATH_T.includes(T(q))){ok=false;break}cells.push(k);hosts.set(q,(hosts.get(q)||0)+1)}
    if(!ok)continue;if([...hosts.entries()].some(([q,n])=>(c0[q]-n)*g*g<(minA?minA(T(q)):20)||/Bedroom/.test(T(q))&&hosts.size>1))continue;pick={cells,ci,hosts,wc,dc};break}
   if(!pick){fails.push(`The ${e.kind==='front'?'front':e.side} door opens straight into ${o>=0?rooms[o].name:'a room'} and there's no space for an entry.`);return}
   rooms.push({name:nm,type:nm,spine:false,win:null,auto:false,parts:[],made:1});const ni=rooms.length-1;pick.cells.forEach(k=>own[k]=ni);e.a=(pick.ci)*g;
   notes.push(`${nm==='Entry'?'An':'A'} ${nm.toLowerCase()} (${pick.wc*g} × ${pick.dc*g} ft, from ${[...pick.hosts.keys()].map(q=>rooms[q].name).join(', ')}) gives the ${e.kind==='front'?'front':e.side} door a place to open into.`)})};
 const cnt=()=>{const c=new Array(rooms.length).fill(0);for(let k=0;k<N;k++)if(own[k]>=0)c[own[k]]++;return c};
 const startRooms=()=>{const s=new Set();if(fi===0){const fr=(ents||[]).filter(e=>e.kind==='front');(fr.length?fr:(ents||[]).slice(0,1)).map(entPt).forEach(([x,y])=>{const i=Math.min(NX-1,Math.max(0,Math.floor(x/g))),j=Math.min(NY-1,Math.max(0,Math.floor(y/g)));
   let best=-1,bd=1e9;for(let dj=-6;dj<=6;dj++)for(let di=-6;di<=6;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)continue;const o=own[b*NX+a];if(o>=0&&isNet(T(o))){const d=di*di+dj*dj;if(d<bd){bd=d;best=o}}}if(best>=0)s.add(best)})}
  else rooms.forEach((r,i)=>{if(r.type==='Stair')s.add(i)});
  if(!s.size)rooms.forEach((r,i)=>{if(HALLS.includes(r.type)||(fi===0&&r.type==='Living room'))s.add(i)});return s};
 /* which rooms can be reached under the access rules */
 const reach=()=>{const sh=shared(),acc=new Set(startRooms()),q=[...acc];
  /* you can walk through halls, entries and living/dining/family rooms; not through a kitchen or a stair run */
  /* from the front door you walk through halls, entries and living or family rooms. A dining room only leads on to the kitchen,
     a kitchen only to the mudroom, and nothing reached that way leads further: no walking through the dining room to the back of the house */
  const pass=new Set(acc);
  while(q.length){const a=q.pop(),ta=T(a);if(!pass.has(a)&&!(fi>0&&ta==='Stair')&&!['Kitchen','Dining'].includes(ta))continue;if(ta==='Stair'&&fi===0)continue;
   rooms.forEach((r,b)=>{if(acc.has(b)||!isNet(r.type)||r.type==='Stair')return;if(sh(a,b)<3)return;
    if(ta==='Dining'&&r.type!=='Kitchen')return;if(ta==='Kitchen'&&!['Mudroom','Entry','Vestibule'].includes(r.type))return;
    acc.add(b);q.push(b);if(!['Dining','Kitchen'].includes(ta)&&!['Dining','Kitchen'].includes(r.type))pass.add(b);else if(r.type==='Dining'&&ta!=='Kitchen'){pass.add(b)}})}
  if(fi===0)rooms.forEach((r,b)=>{if(r.type==='Stair'&&!acc.has(b)&&rooms.some((o,a)=>acc.has(a)&&(HALLS.includes(o.type)||['Living room','Dining','Family room'].includes(o.type))&&sh(a,b)>=3))acc.add(b)});
  let grew=true;while(grew){grew=false;rooms.forEach((r,b)=>{if(acc.has(b)||isNet(r.type))return;const need=/Closet|Pantry/.test(r.type)?2:3;
   if(parentsOf(r.type).some(pt=>rooms.some((o,a)=>acc.has(a)&&o.type===pt&&sh(a,b)>=need))){acc.add(b);grew=true}})}
  return acc};
 /* cut a 3.5 ft hall from room t to the reachable network */
 const B=7,INF=1e5;
 const carve=(t,acc)=>{const base={'Hall':0,'Landing':0,'Foyer':0,'Entry':0.5,'Vestibule':0.5,'Mudroom':1,'Closet':1.5,'Living room':2,'Family room':2,'Dining':2.5,'Office':3,'Flex room':1.5,'Kitchen':5,'Bedroom':6,'Primary bedroom':5,'Laundry':4,'Pantry':3,'Walk-in closet':2};
  const c0=cnt(),cc=new Float64Array(N);for(let k=0;k<N;k++){const o=own[k],i=k%NX,j=(k-i)/NX;
   if(o<0){cc[k]=fi>0&&i>=bx0&&i<=bx1&&j>=by0&&j<=by1?0.6:INF;continue}
   if(o===t||T(o)==='Stair'||BATH_T.includes(T(o))){cc[k]=INF;continue}
   let d=0;for(;d<12;d++){const ring=[[i+d+1,j],[i-d-1,j],[i,j+d+1],[i,j-d-1]];if(ring.some(([a,b])=>a<0||b<0||a>=NX||b>=NY||own[b*NX+a]!==o))break}
   const b=base[T(o)];cc[k]=(b==null?4:b)*(1+120/Math.max(20,c0[o]*g*g))*(1+0.35*d)}
  const S=new Float64Array((NX+1)*(NY+1));for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)S[(j+1)*(NX+1)+i+1]=cc[j*NX+i]+S[j*(NX+1)+i+1]+S[(j+1)*(NX+1)+i]-S[j*(NX+1)+i];
  const bc=(i,j)=>S[(j+B)*(NX+1)+i+B]-S[j*(NX+1)+i+B]-S[(j+B)*(NX+1)+i]+S[j*(NX+1)+i];
  const MX=NX-B+1,MY=NY-B+1;if(MX<1||MY<1)return false;
  const strip=(i,j,test)=>{let best=0;const run=(cells)=>{let n=0,m=0;cells.forEach(k=>{if(k>=0&&test(own[k])){n++;m=Math.max(m,n)}else n=0});best=Math.max(best,m)};
   const row=(jj)=>jj<0||jj>=NY?[]:Array.from({length:B},(_,a)=>jj*NX+i+a),col=(ii)=>ii<0||ii>=NX?[]:Array.from({length:B},(_,b)=>(j+b)*NX+ii);
   run(row(j-1));run(row(j+B));run(col(i-1));run(col(i+B));return best};
  const isGoal=o=>o>=0&&acc.has(o)&&((CIRC_T.includes(T(o))&&!(fi===0&&T(o)==='Stair'))||['Living room','Family room'].includes(T(o)));
  const gpen=o=>CIRC_T.includes(T(o))?0:4;
  const dist=new Float64Array(MX*MY*5).fill(Infinity),prev=new Int32Array(MX*MY*5).fill(-1),heap=[],DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
  const push=(d,n)=>{heap.push([d,n]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  for(let j=0;j<MY;j++)for(let i=0;i<MX;i++){const c=bc(i,j);if(c>=INF)continue;if(strip(i,j,o=>o===t)>=6){const n=(j*MX+i)*5+4;dist[n]=c/B;push(c/B,n)}}
  let best=Infinity,bn=-1;
  while(heap.length){const [d,n]=pop();if(d>dist[n]||d>=best)continue;const hd=n%5,cell=(n-hd)/5,i=cell%MX,j=(cell-i)/MX;
   let gp=Infinity;for(let jj=j-1;jj<=j+B;jj++)for(let ii=i-1;ii<=i+B;ii++){if(ii<0||jj<0||ii>=NX||jj>=NY)continue;if(ii>=i&&ii<i+B&&jj>=j&&jj<j+B)continue;const o=own[jj*NX+ii];if(isGoal(o))gp=Math.min(gp,gpen(o))}
   if(gp<Infinity&&strip(i,j,isGoal)>=6&&d+gp<best){best=d+gp;bn=n}
   DIRS.forEach(([di,dj],k)=>{const a=i+di,b=j+dj;if(a<0||b<0||a>=MX||b>=MY)return;const c=bc(a,b);if(c>=INF)return;const m=(b*MX+a)*5+k,nd=d+c/B+0.3+(hd!==4&&hd!==k?25:0);if(nd<dist[m]){dist[m]=nd;prev[m]=n;push(nd,m)}})}
  if(bn<0)return false;
  /* paint the corridor; join an adjacent hall if there is one */
  const cells=[];for(let n=bn;n>=0;n=prev[n]){const cell=(n-n%5)/5,i=cell%MX,j=(cell-i)/MX;for(let b=0;b<B;b++)for(let a=0;a<B;a++)cells.push((j+b)*NX+i+a)}
  let hi=-1;const set=new Set(cells);cells.forEach(k=>{const i=k%NX,j=(k-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)return;const o=own[b*NX+a];if(o>=0&&!set.has(b*NX+a)&&(T(o)==='Hall'||T(o)==='Landing'))hi=o})});
  if(hi<0){rooms.push({name:'Hall',type:'Hall',spine:false,win:null,auto:false,parts:[],made:1});hi=rooms.length-1}
  const hit=new Set();cells.forEach(k=>{if(own[k]!==hi&&own[k]>=0){hit.add(own[k]);hitAll.add(own[k])}own[k]=hi});hallIdx.add(hi);changed=true;
  notes.push(`A hall was added so ${rooms[t].name} opens onto circulation${hit.size?' (space taken from '+[...hit].map(o=>rooms[o].name).join(', ')+')':''}.`);return true};
 /* straight halls first: find the one 3.5 ft band that opens the most unreachable rooms onto circulation for the least space taken */
 const band=(acc)=>{const R=rooms.length,un=rooms.map((r,i)=>!acc.has(i)&&r.type!=='Stair'&&!isNet(r.type));if(!un.some(Boolean))return false;
  const base={'Hall':0,'Landing':0,'Foyer':0,'Entry':0.5,'Vestibule':0.5,'Mudroom':1,'Closet':1.5,'Living room':2,'Family room':2,'Dining':3,'Office':3,'Flex room':1.5,'Kitchen':9,'Bedroom':6,'Primary bedroom':5,'Laundry':4,'Pantry':3,'Walk-in closet':2};
  const c0=cnt(),cc=new Float64Array(N);for(let k=0;k<N;k++){const o=own[k],i=k%NX,j=(k-i)/NX;if(o<0){cc[k]=fi>0&&i>=bx0&&i<=bx1&&j>=by0&&j<=by1?0.6:INF;continue}if(T(o)==='Stair'||BATH_T.includes(T(o))){cc[k]=INF;continue}const b=base[T(o)];cc[k]=0.25*(b==null?4:b)*(1+120/Math.max(20,c0[o]*g*g))}
  const S=new Float64Array((NX+1)*(NY+1));for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)S[(j+1)*(NX+1)+i+1]=cc[j*NX+i]+S[j*(NX+1)+i+1]+S[(j+1)*(NX+1)+i]-S[j*(NX+1)+i];
  const rect=(i,j,w,h)=>S[(j+h)*(NX+1)+i+w]-S[j*(NX+1)+i+w]-S[(j+h)*(NX+1)+i]+S[j*(NX+1)+i];
  const goalW=o=>o>=0&&acc.has(o)?((CIRC_T.includes(T(o))&&!(fi===0&&T(o)==='Stair'))?1:['Living room','Family room'].includes(T(o))?0.5:0):0;
  const rb=rooms.map(()=>[NX,-1,NY,-1]);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=own[j*NX+i];if(o<0)continue;const q=rb[o];q[0]=Math.min(q[0],i);q[1]=Math.max(q[1],i);q[2]=Math.min(q[2],j);q[3]=Math.max(q[3],j)}
  let best=null;const sA=new Int16Array(R),sB=new Int16Array(R),sE=new Int16Array(R),inB=new Int32Array(R);
  for(const orient of [0,1]){const NA=orient?NY:NX,NB=orient?NX:NY,K=(a,b)=>orient?a*NX+b:b*NX+a;
   for(let b0=0;b0+B<=NB;b0++)for(let a0=0;a0<NA;a0+=1){sA.fill(0);sB.fill(0);inB.fill(0);
    for(let a1=a0+1;a1<=NA;a1++){const a=a1-1;
     const c=orient?rect(b0,a0,B,a1-a0):rect(a0,b0,a1-a0,B);if(c>=INF)break;
     if(b0>0){const o=own[K(a,b0-1)];if(o>=0)sA[o]++}if(b0+B<NB){const o=own[K(a,b0+B)];if(o>=0)sB[o]++}
     for(let bb=b0;bb<b0+B;bb++){const o=own[K(a,bb)];if(o>=0)inB[o]++}
     if(a1-a0<6||(a1-a0)%2)continue;
     sE.fill(0);for(const aa of [a0-1,a1])if(aa>=0&&aa<NA)for(let bb=b0;bb<b0+B;bb++){const o=own[K(aa,bb)];if(o>=0)sE[o]++}
     let gain=0,net=0,pen=0;for(let o=0;o<R;o++){const touch=Math.max(sA[o],sB[o],sE[o]);if(touch>=6){if(un[o])gain+=150;net=Math.max(net,goalW(o))}
      if(sA[o]>=2&&sB[o]>=2&&inB[o]>0&&!un[o]&&!HALLS.includes(T(o)))pen+=150;
      if(inB[o]&&c0[o]>0){if(inB[o]/c0[o]>0.45)pen+=200;{const q=rb[o],la=(orient?q[3]-q[2]:q[1]-q[0])+1,rest=(c0[o]-inB[o])/la*g;if((minA?minA(T(o)):20)>=70&&rest<7.5)pen+=700}if((c0[o]-inB[o])*g*g<(minA?minA(T(o)):20))pen+=300}
      if(un[o]&&sA[o]>=2&&sB[o]>=2&&inB[o]>0)pen+=300}
     {const lo=orient?bx0:by0,hi2=orient?bx1:by1;if(b0<=lo||b0+B-1>=hi2)pen+=120}
     if(!net||!gain)continue;const sc=gain-c-pen-(net<1?30:0);if(sc>0&&(!best||sc>best.sc))best={sc,orient,a0,a1,b0}}}}
  if(!best)return false;const {orient,a0,a1,b0}=best,cells=[];for(let a=a0;a<a1;a++)for(let bb=b0;bb<b0+B;bb++)cells.push(orient?a*NX+bb:bb*NX+a);
  const set=new Set(cells);let hi=-1;cells.forEach(k=>{const i=k%NX,j=(k-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const x=i+di,y=j+dj;if(x<0||y<0||x>=NX||y>=NY)return;const o=own[y*NX+x];if(o>=0&&!set.has(y*NX+x)&&(T(o)==='Hall'||T(o)==='Landing'))hi=o})});
  if(hi<0){rooms.push({name:'Hall',type:'Hall',spine:false,win:null,auto:false,parts:[],made:1});hi=rooms.length-1}
  const hit=new Set();cells.forEach(k=>{if(own[k]!==hi&&own[k]>=0){hit.add(own[k]);hitAll.add(own[k])}own[k]=hi});hallIdx.add(hi);changed=true;
  /* a room cut in two keeps its larger piece; the smaller piece joins the hall if small, otherwise a neighbor */
  hit.forEach(o=>{const seen=new Uint8Array(N),comps=[];for(let k=0;k<N;k++){if(own[k]!==o||seen[k])continue;const st=[k],cp=[];seen[k]=1;while(st.length){const x=st.pop();cp.push(x);const i=x%NX,j=(x-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)return;const y=b*NX+a;if(own[y]===o&&!seen[y]){seen[y]=1;st.push(y)}})}comps.push(cp)}
   comps.sort((x,y)=>y.length-x.length).slice(1).forEach(cp=>{let to=hi;if(cp.length*g*g>=40){const nb=new Map();cp.forEach(x=>{const i=x%NX,j=(x-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)return;const y=own[b*NX+a];if(y>=0&&y!==o&&y!==hi&&T(y)!=='Stair'&&!BATH_T.includes(T(y)))nb.set(y,(nb.get(y)||0)+1)})});const t=[...nb.entries()].sort((x,y)=>y[1]-x[1])[0];if(t)to=t[0]}cp.forEach(x=>own[x]=to)})});
  const served=rooms.filter((r,i)=>un[i]).map(r=>r.name);
  notes.push(`A ${(((best.a1-best.a0)*g)).toFixed(0)} ft hall was added${hit.size?' (from '+[...hit].map(o=>rooms[o].name).join(', ')+')':''} so the rooms off it open onto circulation.`);return true};
 ensureEntries();mergeHalls();
 /* a bath, closet or laundry standing inside a room (wrapped by it, or with it on two opposite sides) moves to a corner of that room, against its walls */
 const SMALL=['Bathroom','Primary bath','Powder room','Closet','Walk-in closet','Pantry','Laundry'];
 rooms.forEach((r,ri)=>{if(!SMALL.includes(r.type))return;const cells=[];for(let k=0;k<N;k++)if(own[k]===ri)cells.push(k);if(!cells.length)return;
  const nb=new Map();let tot=0;cells.forEach(k=>{const i=k%NX,j=(k-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const a=i+di,b=j+dj;const o=(a<0||b<0||a>=NX||b>=NY)?-9:own[b*NX+a];if(o===ri)return;tot++;nb.set(o,(nb.get(o)||0)+1)})});
  const top=[...nb.entries()].sort((x,y)=>y[1]-x[1])[0];let h=top&&top[0]>=0&&top[1]>=tot*0.85?top[0]:-1;
  if(h<0){const x0=Math.min(...cells.map(k=>k%NX)),x1=Math.max(...cells.map(k=>k%NX)),y0=Math.min(...cells.map(k=>(k-k%NX)/NX)),y1=Math.max(...cells.map(k=>(k-k%NX)/NX));
   const side=(f)=>{const m=new Map();let n=0;f.forEach(([a,b])=>{n++;const o=(a<0||b<0||a>=NX||b>=NY)?-9:own[b*NX+a];m.set(o,(m.get(o)||0)+1)});return [m,n]};
   const L=side([...Array(y1-y0+1).keys()].map(t=>[x0-1,y0+t])),Rr=side([...Array(y1-y0+1).keys()].map(t=>[x1+1,y0+t])),Tp=side([...Array(x1-x0+1).keys()].map(t=>[x0+t,y0-1])),Bt=side([...Array(x1-x0+1).keys()].map(t=>[x0+t,y1+1]));
   const both=(A,B)=>[...A[0].keys()].find(o=>o>=0&&!BATH_T.includes(T(o))&&T(o)!=='Stair'&&A[0].get(o)>=A[1]*0.5&&(B[0].get(o)||0)>=B[1]*0.5);const o1=both(L,Rr),o2=both(Tp,Bt);h=o1!=null?o1:o2!=null?o2:-1}
  if(h<0)return;
  const xs=cells.map(k=>k%NX),ys=cells.map(k=>(k-k%NX)/NX),w0=Math.max(...xs)-Math.min(...xs)+1,h0=Math.max(...ys)-Math.min(...ys)+1,cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  let best=null;for(const [w,hh] of [[w0,h0],[h0,w0]])for(let py=0;py+hh<=NY;py++)for(let px=0;px+w<=NX;px++){let ok=true;for(let j=py;j<py+hh&&ok;j++)for(let i=px;i<px+w;i++){const o=own[j*NX+i];if(o!==h&&o!==ri){ok=false;break}}if(!ok)continue;
   const out=(i,j)=>{if(i<0||j<0||i>=NX||j>=NY)return true;const o=own[j*NX+i];return o!==h&&o!==ri};let sides=0;
   if([...Array(w).keys()].every(t=>out(px+t,py-1)))sides++;if([...Array(w).keys()].every(t=>out(px+t,py+hh)))sides++;if([...Array(hh).keys()].every(t=>out(px-1,py+t)))sides++;if([...Array(hh).keys()].every(t=>out(px+w,py+t)))sides++;
   if(!sides)continue;const d=Math.hypot(px+w/2-cx,py+hh/2-cy)-(sides>=2?20:0);if(!best||d<best.d)best={d,px,py,w,hh}}
  if(!best)return;cells.forEach(k=>own[k]=h);for(let j=best.py;j<best.py+best.hh;j++)for(let i=best.px;i<best.px+best.w;i++)own[j*NX+i]=ri;notes.push(`${r.name} moves against a wall of ${rooms[h].name} instead of standing in the middle of it.`)});
 let acc=reach();
 rooms.forEach((r,o)=>{if(r.type!=='Hall'||acc.has(o))return;const c=cnt()[o];if(c*g*g>45)return;const nb=new Map();for(let k=0;k<N;k++){if(own[k]!==o)continue;const i=k%NX,j=(k-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)return;const y=own[b*NX+a];if(y>=0&&y!==o&&T(y)!=='Stair'&&!BATH_T.includes(T(y)))nb.set(y,(nb.get(y)||0)+1)})}
  const t=[...nb.entries()].sort((x,y)=>y[1]-x[1])[0];if(t){for(let k=0;k<N;k++)if(own[k]===o)own[k]=t[0];changed=true}});
 acc=reach();
 const ord=t=>t==='Stair'?-1:isNet(t)?0:/Bedroom/.test(t)?1:BATH_T.includes(t)?2:/Closet|Pantry/.test(t)?4:3;
 for(let it=0;it<10;it++){const bad=rooms.map((r,i)=>i).filter(i=>!acc.has(i)&&(rooms[i].type!=='Stair'||fi===0)&&cnt()[i]>0).sort((a,b)=>ord(T(a))-ord(T(b)));if(!bad.length)break;
  let did=it<4&&band(acc);if(!did)for(const t of bad){if(carve(t,acc)){did=true;break}}if(!did){bad.forEach(t=>fails.push(`${rooms[t].name} can't be reached from a hall or main room without passing through another private room.`));break}acc=reach()}
 /* bathrooms: full baths at least 5 ft wide and no more than about twice as long as wide (a 5x8 tub bath), powder rooms at least 3 ft */
 rooms.forEach((r,ri)=>{if(!BATH_T.includes(r.type))return;for(let pass=0;pass<2;pass++){
  let i0=NX,i1=-1,j0=NY,j1=-1,n=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)if(own[j*NX+i]===ri){n++;i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}
  if(!n)return;const w=(i1-i0+1)*g,h=(j1-j0+1)*g,sh=Math.min(w,h),lg=Math.max(w,h),full=r.type!=='Powder room',minS=full?5:3,maxL=Math.max(full?8.5:6,sh*(full?1.9:2.2)),alongX=w>=h;
  const give=(cells)=>{const nb=new Map();cells.forEach(k=>{const i=k%NX,j=(k-i)/NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj])=>{const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)return;const o=own[b*NX+a];if(o>=0&&o!==ri&&!cells.includes(b*NX+a)&&T(o)!=='Stair'&&!BATH_T.includes(T(o)))nb.set(o,(nb.get(o)||0)+1+(HALLS.includes(T(o))?3:0))})});const t=[...nb.entries()].sort((x,y)=>y[1]-x[1])[0];if(!t)return false;cells.forEach(k=>own[k]=t[0]);changed=true;return rooms[t[0]].name};
  if(lg>maxL+0.25){/* trim the far end */const cut=Math.round((lg-maxL)/g),cells=[];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(own[k]!==ri)continue;if(alongX?i>i1-cut:j>j1-cut)cells.push(k)}
   const a=give(cells);if(a)notes.push(`${r.name} shortened to about ${sh.toFixed(0)}×${maxL.toFixed(0)} ft; the extra ${(cells.length*g*g).toFixed(0)} sf goes to ${a}.`);continue}
  if(sh<minS-0.25){/* widen along one long side, taking from a neighbor that can spare it */const need=Math.round((minS-sh)/g);let done=false;
   for(const side of [1,-1]){const cells=[];let ok=true;const used=new Map();for(let s=1;s<=need&&ok;s++)for(let a=(alongX?i0:j0);a<=(alongX?i1:j1);a++){const i=alongX?a:(side>0?i1+s:i0-s),j=alongX?(side>0?j1+s:j0-s):a;if(i<0||j<0||i>=NX||j>=NY){ok=false;break}const o=own[j*NX+i];if(o<0||T(o)==='Stair'||BATH_T.includes(T(o))){ok=false;break}cells.push(j*NX+i);used.set(o,(used.get(o)||0)+1)}
    if(!ok)continue;const c0=cnt();if([...used.entries()].some(([o,k])=>(c0[o]-k)*g*g<(minA?minA(T(o)):20)))continue;cells.forEach(k=>own[k]=ri);changed=true;done=true;notes.push(`${r.name} widened to ${minS} ft so a tub or shower fits.`);break}
   if(!done)fails.push(`${r.name} is only ${sh.toFixed(1)} ft wide; a full bath needs about 5 ft.`)}
  break}});
 /* halls only as big as they need to be: trim hall ends and extra width while every room stays reachable, and give the space to the room next door */
 {const isH=o=>o>=0&&(T(o)==='Hall'||T(o)==='Landing');const thin=()=>{let n=0;for(let k=0;k<N;k++){if(!isH(own[k]))continue;const i=k%NX,j=(k-i)/NX;if(Math.min(runLen(k,1,0),runLen(k,0,1))<7)n++}return n};
  const accN=s0=>[...s0].filter(i=>rooms[i]&&rooms[i].type!=='Stair').length;let base=reach(),bN=accN(base),given=0,gTo=new Map();
  rooms.forEach((r,h)=>{if(!isH(h))return;for(let guard=0;guard<300;guard++){let i0=NX,i1=-1,j0=NY,j1=-1;for(let k=0;k<N;k++)if(own[k]===h){const i=k%NX,j=(k-i)/NX;i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}if(i1<0)break;
    let did=false;for(const [ax,v,di,dj] of [['x',i0,-1,0],['x',i1,1,0],['y',j0,0,-1],['y',j1,0,1]]){const sl=[];for(let k=0;k<N;k++){if(own[k]!==h)continue;const i=k%NX,j=(k-i)/NX;if((ax==='x'?i:j)===v)sl.push(k)}
     const tg=sl.map(k=>{const i=k%NX,j=(k-i)/NX,a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NY)return -1;const o=own[b*NX+a];return o>=0&&o!==h&&T(o)!=='Stair'&&!BATH_T.includes(T(o))&&!isH(o)&&!['Mudroom','Entry','Vestibule','Closet','Pantry','Laundry','Walk-in closet','Garage'].includes(T(o))?o:-1});if(!sl.length||tg.some(t=>t<0))continue;
     const th0=thin(),old=sl.map(k=>own[k]);sl.forEach((k,n)=>own[k]=tg[n]);const acc2=reach();const ok=accN(acc2)>=bN&&[...base].every(i=>rooms[i].type==='Stair'||isH(i)||acc2.has(i))&&thin()<=th0;
     if(ok){did=true;given+=sl.length;tg.forEach(t=>gTo.set(t,(gTo.get(t)||0)+1));changed=true;break}else sl.forEach((k,n)=>own[k]=old[n])}
    if(!did)break}});
  if(given*g*g>=8)notes.push(`Halls were trimmed to what the rooms need; ${Math.round(given*g*g)} sf went back to ${[...gTo.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([o])=>rooms[o].name).join(', ')}.`)}
 mergeHalls();
 for(let it=0;it<2;it++)for(let k=0;k<N;k++){const o=own[k];if(o<0||T(o)==='Stair')continue;const i=k%NX,j=(k-i)/NX;
  for(const [di,dj] of [[1,0],[0,1]]){if(runLen(k,di,dj)>1)continue;const c=[];for(const sg of [1,-1]){const a=i+di*sg,b=j+dj*sg;if(a>=0&&b>=0&&a<NX&&b<NY){const n=own[b*NX+a];if(n>=0&&n!==o&&T(n)!=='Stair'&&!BATH_T.includes(T(n)))c.push(n)}}if(c.length){own[k]=c[0];break}}}
 /* rebuild each room from its cells, largest rectangle first, so its main body stays one piece */
 rooms.forEach(r=>r.parts=[]);
 const bb=rooms.map(()=>[NX,-1,NY,-1]);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=own[j*NX+i];if(o<0)continue;const q=bb[o];q[0]=Math.min(q[0],i);q[1]=Math.max(q[1],i);q[2]=Math.min(q[2],j);q[3]=Math.max(q[3],j)}
 rooms.forEach((r,o)=>{const [x0,x1,y0,y1]=bb[o];if(x1<0)return;const w=x1-x0+1,h=y1-y0+1,m=new Uint8Array(w*h);let left=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(own[(y0+j)*NX+x0+i]===o){m[j*w+i]=1;left++}
  while(left>0){const H=new Int32Array(w);let best=[0,0,0,0,0];for(let j=0;j<h;j++){for(let i=0;i<w;i++)H[i]=m[j*w+i]?H[i]+1:0;const st=[];for(let i=0;i<=w;i++){const hh=i<w?H[i]:0;let start=i;while(st.length&&st[st.length-1][1]>=hh){const [si,sh]=st.pop();const A=sh*(i-si),ww=i-si,asp=Math.max(ww,sh)/Math.max(1,Math.min(ww,sh)),sc=A*(asp<=2.5?1:0.6);if(sc>(best[5]||0))best=[A,si,j-sh+1,i-si,sh,sc];start=si}st.push([start,hh])}}
   if(!best[0])break;const [A,bi,bj,bw,bh]=best;for(let j=bj;j<bj+bh;j++)for(let i=bi;i<bi+bw;i++)m[j*w+i]=0;left-=A;r.parts.push({x:(x0+bi)*g,y:(y0+bj)*g,w:Math.min(bw*g,W-(x0+bi)*g),h:Math.min(bh*g,D-(y0+bj)*g)})}});
 hitAll.forEach(o=>{const r=rooms[o];if(!r.parts.length||!HALLS.concat(['Living room','Family room','Dining','Office','Flex room','Closet','Pantry']).includes(r.type)&&!/Bedroom/.test(r.type))return;
  const md=Math.max(...r.parts.map(q=>Math.min(q.w,q.h))),A=r.parts.reduce((a,q)=>a+q.w*q.h,0),hab=(minA?minA(r.type):20)>=70;
  if((hab&&md<7&&A<140)||(!hab&&md<2.5)){const h=[...hallIdx].find(x=>rooms[x].parts.length);if(h!=null&&!/Bedroom/.test(r.type)){rooms[h].parts.push(...r.parts);r.parts=[];notes.push(`What was left of ${r.name} becomes part of the hall.`)}}});
 {const M=segs();rooms.forEach(r=>r._nb=new Map());M.forEach((c,k)=>{const [a,b]=k.split('|').map(Number);rooms[a]._nb.set(rooms[b],c);rooms[b]._nb.set(rooms[a],c)})}
 const gone=rooms.filter(r=>!r.parts.length&&!r.made);gone.forEach(r=>notes.push(`${r.name} was absorbed into the new hall.`));
 return rooms.filter(r=>r.parts.length)};
