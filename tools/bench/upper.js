/* ---------- upper floors: stair → landing → one straight hall, rooms on both sides (vault/Layouts/Upper floors.md) ---------- */
const upperPlan=(W,D,rooms,prog,P,kx,ky,half,ridgeY,notes,fails)=>{
 let st=rooms.find(r=>r.type==='Stair');let S=st?st.parts.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0]:null;
 if(!S){const s0=(P.floors[0]||[]).find(r=>r.t==='Stair');if(s0)S={x:s0.x*kx,y:s0.y*ky,w:s0.w*kx,h:s0.h*ky}}
 if(!S)return null;S=Object.assign({},S);
 /* usable plate: a story-and-a-half only has headroom near the middle, under the ridge */
 let X0=0,X1=W,Y0=0,Y1=D;/* a story-and-a-half is assumed to have dormers, so rooms reach the outside walls for windows; the low parts become closets and eaves */
 X0=Math.min(X0,S.x);X1=Math.max(X1,S.x+S.w);Y0=Math.min(Y0,S.y);Y1=Math.max(Y1,S.y+S.h);
 const want=prog.filter(r=>!['Stair','Hall','Landing'].includes(r.type)&&RT[r.type]).map(r=>({name:r.name,type:r.type,sf:Math.max(minA(r.type),r.sf||RT[r.type][0])}));
 if(!want.length)return null;
 const HW=3.5,alongY=(Y1-Y0)>=(X1-X0);
 /* work in a local frame where the hall runs along v (the long axis) and u runs across */
 const U0=alongY?X0:Y0,U1=alongY?X1:Y1,V0=alongY?Y0:X0,V1=alongY?Y1:X1;
 const su=alongY?S.x:S.y,sw=alongY?S.w:S.h,sv=alongY?S.y:S.x,sl=alongY?S.h:S.w;
 const toXY=(u,v,du,dv)=>alongY?{x:u,y:v,w:du,h:dv}:{x:v,y:u,w:dv,h:du};
 /* the hall sits beside the stair, on the side toward the middle */
 const left=su+sw/2<(U0+U1)/2,hu=left?Math.max(su+sw,U0+7):Math.min(su-HW,U1-7-HW);/* the stair side keeps at least 7 ft for rooms beside the stair */if(hu<U0||hu+HW>U1)return null;
 /* landing across the stair's head, joining the hall */
 const headFront=sv+sl+HW<=V1,lv=headFront?sv+sl:sv-HW,lu0=Math.min(su,hu),lu1=Math.max(su+sw,hu+HW);
 const out=[{name:'Stair',type:'Stair',dir:alongY?'y':'x',spine:false,win:null,auto:false,parts:[toXY(su,sv,sw,sl)]},{name:'Hall',type:'Hall',spine:false,win:null,auto:false,parts:[toXY(hu,V0,HW,V1-V0)]}];
 if(lu1-lu0>HW+0.1)out[1].parts.push(toXY(left?su:hu+HW,lv,lu1-lu0-HW,HW));
 /* bands on each side of the hall, broken by the stair and landing */
 const bands=[];const addBand=(u0,u1,v0,v1)=>{if(u1-u0>=6.9&&v1-v0>=5)bands.push({u0,u1,v0,v1})};
 const sideA=[U0,hu],sideB=[hu+HW,U1];
 [sideA,sideB].forEach(([u0,u1])=>{const stairHere=su>=u0-0.1&&su+sw<=u1+0.1;if(!stairHere){addBand(u0,u1,V0,V1);return}
  const sv0=Math.min(sv,lv),sv1=Math.max(sv+sl,lv+HW);addBand(u0,u1,V0,sv0);addBand(u0,u1,sv1,V1);
  if(left&&su-u0>=7)addBand(u0,su,sv0,sv1);if(!left&&u1-(su+sw)>=7)addBand(su+sw,u1,sv0,sv1)});
 if(!bands.length){fails.push('The upper floor has no room for bedrooms beside the stair and hall.');return null}
 /* rooms go to the band with the most space left; within a band they share its length (a half story leaves the far end as attic) */
 const ord=t=>t==='Primary bedroom'?0:/Bedroom/.test(t)?1:t==='Primary bath'?2:t==='Bathroom'?3:t==='Walk-in closet'?4:5,isB=t=>/Bath|bath/.test(t)||/Closet|closet|Laundry|Pantry/.test(t);
 const list=want.sort((a,b)=>ord(a.type)-ord(b.type)||b.sf-a.sf),bw=b=>b.u1-b.u0,bl=b=>b.v1-b.v0;
 const cap=bands.reduce((a,b)=>a+bw(b)*bl(b),0),need=list.reduce((a,r)=>a+r.sf,0),k=Math.min(1,cap*0.92/need);list.forEach(r=>{r.sf=Math.max(minA(r.type),Math.min(r.sf*k,typeof maxA==='function'?maxA(r.type):9999))});
 const fill=bands.map(b=>({b,rooms:[],used:0}));
 list.forEach(r=>{const cands=fill.map(f=>{const uw=isB(r.type)&&bw(f.b)>9.5?Math.max(5,Math.min(9,r.sf/5.5)):bw(f.b),d=Math.max(r.sf/uw,isB(r.type)?(/Closet/.test(r.type)?2.5:5):Math.max(7,100/uw));return {f,uw,d,left:bl(f.b)-f.used-d}}).filter(c=>c.left>=-0.01).sort((a,b)=>b.left-a.left);
  if(!cands.length){/* smaller, down to its minimum, in the band with the most room */for(const f of fill.slice().sort((a,b)=>(bl(b.b)-b.used)-(bl(a.b)-a.used))){const uw=isB(r.type)&&bw(f.b)>9.5?Math.max(5,Math.min(9,r.sf/5.5)):bw(f.b),dm=Math.max(minA(r.type)/uw,isB(r.type)?(/Closet/.test(r.type)?2.5:5):7),left=bl(f.b)-f.used;if(left>=dm-0.01){cands.push({f,uw,d:Math.min(left,Math.max(dm,r.sf/uw))});break}}}
  if(!cands.length){fails.push(`${r.name} does not fit on this floor.`);return}const c=cands[0];c.f.rooms.push({r,uw:c.uw,d:c.d});c.f.used+=c.d});
 const lc=(lv+HW/2);
 fill.forEach(f=>{if(!f.rooms.length)return;const L=bl(f.b),T=f.rooms.reduce((a,q)=>a+q.d,0);let sc=half?Math.min(1,L/T):L/T;
  /* start from the end nearest the landing */const fromLow=Math.abs(f.b.v0-lc)<=Math.abs(f.b.v1-lc);let v=fromLow?f.b.v0:f.b.v1;
  f.rooms.forEach(q=>{q.d*=sc;if(isB(q.r.type)){const mx=(typeof maxA==='function'?Math.min(maxA(q.r.type),q.r.type==='Closet'?40:9999):80)/q.uw;q.d=Math.max(/Closet|closet/.test(q.r.type)?2.5:5,Math.min(q.d,9,mx))}});const T2=f.rooms.reduce((a,q)=>a+q.d,0);if(!half&&T2<L){const bed=f.rooms.filter(q=>!isB(q.r.type));if(bed.length){const add=(L-T2)/bed.length;bed.forEach(q=>q.d+=add)}else{const rest=L-T2,A=rest*bw(f.b);if(rest>=1)f.rooms.push({r:{name:A<=45?'Linen closet':A<90?'Laundry':'Office',type:A<=45?'Closet':A<90?'Laundry':'Office'},uw:bw(f.b),d:rest})}}
  f.rooms.forEach(q=>{const toHall=f.b.u1<=hu+0.01,u0=q.uw>=bw(f.b)-0.01?f.b.u0:(toHall?f.b.u1-q.uw:f.b.u0),v0=fromLow?v:v-q.d;q.u0=u0;q.v0=v0;v=fromLow?v+q.d:v-q.d;
   const o={name:q.r.name,type:q.r.type,spine:false,win:null,auto:false,parts:[toXY(u0,v0,q.uw,q.d)]};out.push(o);q.o=o;
   if(q.uw<bw(f.b)-0.01)q.strip={u0:toHall?f.b.u0:f.b.u0+q.uw,u1:toHall?f.b.u1-q.uw:f.b.u1,v0,d:q.d}});
  f.rooms.forEach((q,t)=>{if(!q.strip)return;const h=(f.rooms[t-1]&&!isB(f.rooms[t-1].r.type)?f.rooms[t-1]:f.rooms[t+1]&&!isB(f.rooms[t+1].r.type)?f.rooms[t+1]:null);const A=(q.strip.u1-q.strip.u0)*q.strip.d,part=toXY(q.strip.u0,q.strip.v0,q.strip.u1-q.strip.u0,q.strip.d);if(h&&A>12)h.o.parts.push(part);else if(A>=8)out.push({name:A<=45?'Linen closet':'Flex room',type:A<=45?'Closet':'Flex room',spine:false,win:null,auto:false,parts:[part]})})});
 /* the hall runs only as far as the last door; beyond that the strip belongs to the end room */
 const placed=fill.flatMap(f=>f.rooms.filter(q=>q.o));if(placed.length){let h0=Math.min(lv,sv),h1=Math.max(lv+HW,sv+sl);placed.forEach(q=>{const a=q.v0,b=q.v0+q.d;if(b<h0+3.5)h0=Math.min(h0,b-3.5);else if(a>h1-3.5)h1=Math.max(h1,a+3.5)});
  h0=Math.max(V0,h0);h1=Math.min(V1,h1);out[1].parts[0]=toXY(hu,h0,HW,h1-h0);
  [[V0,h0],[h1,V1]].forEach(([a,b])=>{if(b-a<0.4)return;const nb=placed.filter(q=>!isB(q.r.type)&&q.v0<b-0.1&&q.v0+q.d>a+0.1).sort((x,y)=>(y.uw*y.d)-(x.uw*x.d))[0];if(nb){const a2=Math.max(a,nb.v0),b2=Math.min(b,nb.v0+nb.d);nb.o.parts.push(toXY(hu,a2,HW,b2-a2))}})}
 notes.push(`The ${half?'half-story ':''}upper floor is laid out the way real ones are: the stair arrives at a landing, one hall runs ${alongY?'front to back':'side to side'}, and the rooms open off both sides.`);
 return out};
