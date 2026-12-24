/* The rules a floor plan is held to, in one place: the benchmark uses them, and so does ARLO when a photo changes the massing. planRules(precedents).check({gen,w,d,prec,style,fails,errs}) lists what is wrong. After a change run: node tools/bench/embed-rules.mjs */
const planRules=P=>{
const BED=/^(Bedroom|Primary bedroom)$/,BATH=/Bath|Powder/,CLO=/^(Closet|Pantry|Walk-in closet|Storage)$/,CIRC=/^(Hall|Stair|Entry|Landing|Mudroom|Vestibule|Foyer)$/,HAB=/Bedroom|Living|Dining|Kitchen|Family|Office|Den|Flex/;
const area=r=>r.parts.reduce((a,q)=>a+q.w*q.h,0);
const share=(a,b)=>{let L=0;for(const p of a.parts)for(const q of b.parts){const t=0.6;
  if(Math.abs(p.x+p.w-q.x)<t||Math.abs(q.x+q.w-p.x)<t)L+=Math.max(0,Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y));
  if(Math.abs(p.y+p.h-q.y)<t||Math.abs(q.y+q.h-p.y)<t)L+=Math.max(0,Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x))}return L};
// normalise: floors -> [[{type,name,parts}]] ; frame: y=0 rear? we report front = side where Living sits most often
const fromPrec=P=>P.floors.map(f=>f.map(r=>({type:r.t,name:r.n,parts:[{x:r.x,y:r.y,w:r.w,h:r.h}]})));
const fromGen=g=>g.map(f=>f.rooms.filter(r=>!r.dead).map(r=>({type:r.type,name:r.name,parts:r.parts})));

const CIRC_T=['Hall','Stair','Entry','Landing','Foyer','Vestibule','Mudroom'],PUBL_T=['Living room','Dining','Family room','Kitchen'],HALLS=CIRC_T.filter(t=>t!=='Stair');
const PARENT={'Bedroom':['Hall','Landing','Foyer'],'Primary bedroom':['Hall','Landing','Foyer'],'Bathroom':['Hall','Landing','Foyer'],'Primary bath':['Primary bedroom',...HALLS],'Powder room':[...HALLS,'Stair'],'Closet':[...HALLS,'Bedroom','Primary bedroom','Office','Living room','Family room','Dining'],'Walk-in closet':['Primary bedroom','Primary bath',...HALLS],'Pantry':['Kitchen',...HALLS,'Dining'],'Laundry':[...HALLS,'Kitchen'],'Office':[...HALLS,'Living room','Family room','Dining'],'Flex room':[...HALLS,'Living room','Family room','Dining','Kitchen']};
const par=t=>PARENT[t]||[...HALLS,'Living room','Family room','Dining'],isNet=t=>CIRC_T.includes(t)||PUBL_T.includes(t);
const inside=(r,x,y,t=1.2)=>r.parts.some(q=>x>=q.x-t&&x<=q.x+q.w+t&&y>=q.y-t&&y<=q.y+q.h+t);
// rooms that cannot be reached without walking through another private room
function unreached(floors,doorPts){const out=[];floors.forEach((f,fi)=>{let st=new Set();
  if(fi===0)doorPts.forEach(([x,y])=>{let b=null,bd=1e9;f.forEach((r,i)=>{if(!isNet(r.type))return;r.parts.forEach(q=>{const cx=Math.max(q.x,Math.min(x,q.x+q.w)),cy=Math.max(q.y,Math.min(y,q.y+q.h)),d=(cx-x)**2+(cy-y)**2;if(d<bd){bd=d;b=i}})});if(b!=null&&bd<9)st.add(b)});
  else f.forEach((r,i)=>{if(r.type==='Stair')st.add(i)});
  if(!st.size)f.forEach((r,i)=>{if(HALLS.includes(r.type)||(fi===0&&r.type==='Living room'))st.add(i)});
  const acc=new Set(st),q=[...st],pass=new Set(st);while(q.length){const a=q.pop(),ta=f[a].type;if(!pass.has(a)&&!(fi>0&&ta==='Stair')&&!['Kitchen','Dining'].includes(ta))continue;if(ta==='Stair'&&fi===0)continue;f.forEach((r,b)=>{if(acc.has(b)||!isNet(r.type)||r.type==='Stair')return;if(share(f[a],r)<3)return;if(ta==='Dining'&&r.type!=='Kitchen')return;if(ta==='Kitchen'&&!['Mudroom','Entry','Vestibule'].includes(r.type))return;acc.add(b);q.push(b);if(!['Dining','Kitchen'].includes(ta)&&!['Dining','Kitchen'].includes(r.type))pass.add(b);else if(r.type==='Dining'&&ta!=='Kitchen')pass.add(b)})}
  let grew=true;while(grew){grew=false;f.forEach((r,b)=>{if(acc.has(b)||isNet(r.type))return;const need=/Closet|Pantry/.test(r.type)?2:2.75;if(par(r.type).some(pt=>f.some((o,a)=>acc.has(a)&&o.type===pt&&share(o,r)>=need))){acc.add(b);grew=true}})}
  f.forEach((r,i)=>{if(!acc.has(i)&&r.type!=='Stair')out.push((floors.length>1?'F'+(fi+1)+' ':'')+r.name)})});return out}
function bathShape(floors){const bad=[];floors.flat().filter(r=>/Bath|Powder/.test(r.type)).forEach(r=>{const xs=r.parts.flatMap(q=>[q.x,q.x+q.w]),ys=r.parts.flatMap(q=>[q.y,q.y+q.h]);const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),s=Math.min(w,h),l=Math.max(w,h),full=r.type!=='Powder room';
  if(s<(full?4.75:2.75)||l>Math.max(full?8.75:6.25,s*(full?2:2.3)))bad.push(`${r.name} ${s.toFixed(1)}×${l.toFixed(1)} ft`)});return bad}
function measure(floors,D,doorPts){const m={};const all=floors.flat();const tot=all.reduce((a,r)=>a+area(r),0);m.sf=Math.round(tot);m.fl=floors.length;
 m.beds=all.filter(r=>BED.test(r.type)).length;m.baths=all.filter(r=>BATH.test(r.type)).length;
 m.fl1Beds=floors.length>1?floors[0].filter(r=>BED.test(r.type)).length:null;
 const clo=all.filter(r=>CLO.test(r.type));m.closetMax=Math.round(Math.max(0,...clo.map(area)));m.closetPct=+(100*clo.reduce((a,r)=>a+area(r),0)/tot).toFixed(1);
 m.circPct=+(100*all.filter(r=>CIRC.test(r.type)).reduce((a,r)=>a+area(r),0)/tot).toFixed(1);
 m.byType={};all.forEach(r=>{const t=r.type;(m.byType[t]=m.byType[t]||[]).push(Math.round(area(r)))});
 m.skinny=all.filter(r=>HAB.test(r.type)).filter(r=>{const xs=r.parts.map(q=>[q.x,q.x+q.w]).flat(),ys=r.parts.map(q=>[q.y,q.y+q.h]).flat();const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);return Math.max(w,h)/Math.min(w,h)>2.6||Math.min(w,h)<7}).map(r=>r.name);
 const f0=floors[0],k=f0.find(r=>r.type==='Kitchen');m.kitchenLinked=k?f0.some(r=>/Dining|Living|Family/.test(r.type)&&share(k,r)>=3)||/dining|living/i.test(k.name):null;
 // bedrooms only reachable through another bedroom / bath / kitchen / closet
 m.trapped=all.filter(r=>BED.test(r.type)).filter(r=>{const fl=floors.find(f=>f.includes(r));return !fl.some(o=>o!==r&&/Hall|Stair|Landing|Living|Dining|Family|Entry|Foyer|Office/.test(o.type)&&share(r,o)>=2.5)}).map(r=>r.name);
 const cy=r=>r.parts.reduce((a,q)=>a+(q.y+q.h/2)*q.w*q.h,0)/area(r);const L=f0.find(r=>r.type==='Living room');m.livingVsKitchen=L&&k?Math.sign(cy(L)-cy(k)):null;
 m.flex=all.filter(r=>/Flex|Storage/.test(r.name)).length;m.unreached=doorPts?unreached(floors,doorPts):[];m.bathBad=bathShape(floors);
 return m}
const pct=(a,q)=>{a=[...a].sort((x,y)=>x-y);if(!a.length)return null;const i=(a.length-1)*q,lo=Math.floor(i);return a[lo]+(a[Math.ceil(i)]-a[lo])*(i-lo)};
const precDoors=P=>P.entries.map(e=>e.side==='front'?[e.at,P.D]:e.side==='rear'?[e.at,0]:e.side==='right'?[P.W,e.at]:[0,e.at]);
const real=P.filter(p=>p.kind==='measured').map(p=>Object.assign({id:p.id,name:p.name,style:p.style},measure(fromPrec(p.plan),p.plan.D,precDoors(p.plan))));
const R={};for(const k of ['closetMax','closetPct','circPct'])R[k]=[pct(real.map(r=>r[k]),0.1),pct(real.map(r=>r[k]),0.5),pct(real.map(r=>r[k]),0.9),Math.max(...real.map(r=>r[k]))];
const T={};real.forEach(r=>Object.entries(r.byType).forEach(([t,v])=>(T[t]=T[t]||[]).push(...v)));
const TR={};Object.entries(T).forEach(([t,v])=>TR[t]=[Math.min(...v),pct(v,0.5),Math.max(...v),v.length]);
const two=real.filter(r=>r.fl>1);R.fl1BedsReal=two.map(r=>r.id+':'+r.fl1Beds);
R.kitchenLinked=real.filter(r=>r.kitchenLinked).length+'/'+real.length;R.trapped=real.filter(r=>r.trapped.length).map(r=>r.id+':'+r.trapped);R.livingVsKitchen=real.map(r=>r.livingVsKitchen);
const M={share,precDoors,unreached,bathShape,measure,fromGen,fromPrec,real,R,TR,P};
const check=o0=>{/* the upper part of a double-height room is not a room */const o=Object.assign({},o0,{gen:o0.gen.map(g=>g&&g.rooms&&g.rooms.some(r=>r.type==='Open to below')?Object.assign({},g,{rooms:g.rooms.filter(r=>r.type!=='Open to below')}):g)});const fl=M.fromGen(o.gen),gd=(o.gen[0].doors||[]).filter(d=>d.kind==='front').map(d=>[(d.x1+d.x2)/2,(d.y1+d.y2)/2]),m=M.measure(fl,null,gd);const f=[];const pr=M.P.find(q=>q.id===o.prec),pm=pr?M.measure(M.fromPrec(pr.plan)):null;
 /* only a living or family room may be double height: whatever is under the opening upstairs must be one */
 o0.gen.forEach((g,i)=>{if(!i||!g||!g.rooms)return;g.rooms.filter(r=>r.type==='Open to below').forEach(v=>(o0.gen[i-1].rooms||[]).forEach(r=>{if(/^(Living room|Family room|Open to below|Garage)$/.test(r.type))return;const A=r.parts.reduce((t,q)=>t+v.parts.reduce((u,p)=>u+Math.max(0,Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x))*Math.max(0,Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y)),0),0);if(A>6)f.push(`${r.name} is double height; only living and family rooms may be`)}))});
 const ent=(o.gen[0].doors||[]).filter(d=>/front|rear|side/.test(d.kind));m.entries=ent.length;if(!ent.some(d=>d.kind!=='front'))f.push('only one entrance');
 const st=o.style;const FULL2=['colonial','foursquare','ihouse','queenanne','prairie','greystone','brownstone','charleston','modern','tripledecker','rowhouse','twoflat'];
 if(m.fl>=2&&m.fl1Beds>0&&!['twoflat','tripledecker','greystone'].includes(st))f.push(`${m.fl1Beds} bedroom(s) on floor 1 of a ${m.fl}-story ${st}`);
 if(['ihouse','foursquare','colonial','queenanne','tripledecker','greystone','brownstone','charleston','rowhouse'].includes(st)&&m.fl<2)f.push(`${st} built as ${m.fl} story`);
 {const cl=fl.flat().filter(r=>/^(Closet|Pantry|Storage)$/.test(r.type)).map(r=>r.parts.reduce((a,q)=>a+q.w*q.h,0)),wi=fl.flat().filter(r=>r.type==='Walk-in closet').map(r=>r.parts.reduce((a,q)=>a+q.w*q.h,0));if(Math.max(0,...cl)>45)f.push('closet '+Math.round(Math.max(...cl))+' sf (real closets 17-41)');if(Math.max(0,...wi)>75)f.push('walk-in '+Math.round(Math.max(...wi))+' sf')}
 if(m.circPct>24.2)f.push(`circulation ${m.circPct}% (real 3-24%)`);
 Object.entries(m.byType).forEach(([t,v])=>{const r=M.TR[t];if(!r||r[3]<5||t==='Hall')return;v.forEach(a=>{if(a>r[2]*1.25)f.push(`${t} ${a} sf > real max ${r[2]}`);if(a<r[0]*0.8)f.push(`${t} ${a} sf < real min ${r[0]}`)})});
 if(m.skinny.length)f.push('odd-shaped: '+m.skinny.join(', '));
 if(m.kitchenLinked===false)f.push(pm&&pm.kitchenLinked===false?'(as in the real plan) kitchen not next to dining/living':'kitchen not next to dining/living');
 {let n=0;const sq=d=>d.vert?{x0:Math.min(d.x1,d.x1+d.into*d.w),x1:Math.max(d.x1,d.x1+d.into*d.w),y0:Math.min(d.y1,d.y2),y1:Math.min(d.y1,d.y2)+d.w}:{x0:Math.min(d.x1,d.x2),x1:Math.min(d.x1,d.x2)+d.w,y0:Math.min(d.y1,d.y1+d.into*d.w),y1:Math.max(d.y1,d.y1+d.into*d.w)};o.gen.forEach(g=>{const ds=(g.doors||[]).filter(d=>d.kind!=='open'&&d.kind!=='pocket'&&d.kind!=='slide').map(sq);for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++){const a=ds[i],b=ds[j];if(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>0.05&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>0.05)n++}});m.swingOverlaps=n;if(n)f.push(n+' overlapping door swing(s)')}
{const f0=fl[0];(o.gen[0].doors||[]).filter(d=>/front|rear|side/.test(d.kind)).forEach(d=>{const x=(d.x1+d.x2)/2,y=(d.y1+d.y2)/2,ix=x<=0.01?0.4:x>=o.w-0.01?o.w-0.4:x,iy=y<=0.01?0.4:y>=o.d-0.01?o.d-0.4:y;const r=f0.find(r=>r.parts.some(q=>ix>=q.x-0.01&&ix<=q.x+q.w+0.01&&iy>=q.y-0.01&&iy<=q.y+q.h+0.01));if(r&&!(d.kind==='front'?/Entry|Foyer|Vestibule|Mudroom|Landing|Porch/:/Entry|Foyer|Vestibule|Mudroom|Landing|Hall/).test(r.type))f.push(`${d.kind} door opens into ${r.name}`)})}
{const f2=fl.slice(1).flat().filter(r=>r.type==='Kitchen');if(f2.length&&!['twoflat','tripledecker','greystone'].includes(st))f.push('kitchen on an upper floor');
 fl.forEach((f,fi)=>f.filter(r=>/Bath|Powder|Closet|Pantry|Laundry/.test(r.type)).forEach(r=>{const n=f.filter(o=>o!==r&&M.share(o,r)>0.5);const per=r.parts.reduce((a,q)=>a+2*(q.w+q.h),0),tot=n.reduce((a,o)=>a+M.share(o,r),0);const big=n.sort((a,b)=>M.share(b,r)-M.share(a,r))[0];if(big&&M.share(big,r)>=per*0.85)f.push(`${r.name} stands inside ${big.name}`)}));
 const hall=fl.flat().filter(r=>r.type==='Hall').reduce((a,r)=>a+r.parts.reduce((x,q)=>x+q.w*q.h,0),0);m.hallPct=+(100*hall/m.sf).toFixed(1);
 ['Living room','Family room'].forEach(t=>fl.flat().filter(r=>r.type===t).forEach(r=>{const A=r.parts.reduce((x,q)=>x+q.w*q.h,0);if(A<(t==='Living room'?180:150))f.push(`${r.name} only ${Math.round(A)} sf`)}))}
if(m.unreached.length)f.push('can\'t be reached without passing through another private room: '+m.unreached.join(', '));if(m.bathBad.length)f.push('bath too narrow or too long: '+m.bathBad.join(', '));if(0&&m.trapped.length)f.push((pm&&pm.trapped.length>=m.trapped.length?'(as in the real plan) ':'')+'bedroom reached through another room: '+m.trapped.join(', '));
 if(m.flex)f.push(`${m.flex} leftover flex/storage room(s)`);
 if(m.beds===0)f.push('no bedrooms');
 {/* review checks 22+: one mudroom, at its own exterior door; exterior doors not side by side; halls are strips; kitchens are compact */
  const A=r=>r.parts.reduce((a,q)=>a+q.w*q.h,0),W=o.w,D=o.d,ext=(o.gen[0].doors||[]).filter(d=>/front|rear|side/.test(d.kind)).map(d=>({k:d.kind,x:(d.x1+d.x2)/2,y:(d.y1+d.y2)/2}));
  const inR=(r,x,y)=>r.parts.some(q=>x>=q.x-0.6&&x<=q.x+q.w+0.6&&y>=q.y-0.6&&y<=q.y+q.h+0.6);
  fl.forEach((F,fi)=>{const mu=F.filter(r=>r.type==='Mudroom');if(mu.length>1)f.push(`floor ${fi+1} has ${mu.length} mudrooms`);
   if(fi===0)mu.forEach(r=>{if(!ext.some(e=>e.k!=='front'&&inR(r,e.x,e.y)))f.push(`${r.name} has no exterior door of its own (floating)`)});
   F.filter(r=>r.type==='Hall').forEach(r=>{if(r.parts.some(q=>Math.min(q.w,q.h)>5.5))f.push(`Hall has a part wider than a corridor (${r.parts.map(q=>Math.round(q.w)+'x'+Math.round(q.h)).join(',')})`)});
   /* a hall is one space you can walk through: pieces that do not touch (3 ft or more) leave rooms behind another room */
   F.filter(r=>/^(Hall|Landing)$/.test(r.type)&&r.parts.length>1).forEach(r=>{const P=r.parts,seen=new Set([0]),q=[0],T=(p,s)=>{const x=Math.min(p.x+p.w,s.x+s.w)-Math.max(p.x,s.x),y=Math.min(p.y+p.h,s.y+s.h)-Math.max(p.y,s.y);return (x>-.05&&y>=1)||(y>-.05&&x>=1)};while(q.length){const a=q.pop();P.forEach((s,i)=>{if(!seen.has(i)&&T(P[a],s)){seen.add(i);q.push(i)}})}const lost=P.filter((s,i)=>!seen.has(i)&&s.w*s.h>=6);if(lost.length)f.push(`${r.name} is in two pieces that do not meet`)});
   F.filter(r=>r.type==='Kitchen').forEach(r=>{const big=Math.max(...r.parts.map(q=>q.w*q.h));if(r.parts.length>1&&big<0.75*A(r))f.push('Kitchen is broken into pieces (main part '+Math.round(100*big/A(r))+'%)')})});
  /* placement rules 23-25 (typical practice): kitchen at the back in a compact room; family room apart from the living room */
  fl.forEach((F,fi)=>{if(fi>0)return;F.filter(r=>r.type==='Kitchen').forEach(r=>{const q=r.parts.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];if(q.y+q.h/2>D*0.62)f.push(`Kitchen is on the street side (${Math.round(100*(q.y+q.h/2)/D)}% toward the front)`);{const A=r.parts.reduce((t,z)=>t+z.w*z.h,0);const bA=Math.max(0,...F.filter(z=>/Bath|Powder/.test(z.type)).map(z=>z.parts.reduce((t,y)=>t+y.w*y.h,0)));if(A<79.5||A<bA-0.5||Math.min(q.w,q.h)<7.95)f.push(`Kitchen is unusable (${Math.round(A)} sf, ${Math.min(q.w,q.h)} ft wide)`)}if(Math.min(q.w,q.h)<7||Math.max(q.w,q.h)/Math.min(q.w,q.h)>2.2)f.push(`Kitchen is a long or narrow shape (${Math.round(q.w)} x ${Math.round(q.h)} ft)`);if(r.parts.length>2)f.push(`Kitchen has ${r.parts.length} parts`)});
   const L=F.filter(r=>r.type==='Living room'),Fm=F.filter(r=>r.type==='Family room');L.forEach(a=>Fm.forEach(b=>{if(M.share(a,b)>=3)f.push('Family room opens straight onto the living room (separate them)')}));
   F.filter(r=>r.parts&&!['Hall','Stair'].includes(r.type)&&r.parts.length>3).forEach(r=>f.push(`${r.name} is built from ${r.parts.length} pieces`))});
  for(let i=0;i<ext.length;i++)for(let j=i+1;j<ext.length;j++){if(Math.hypot(ext[i].x-ext[j].x,ext[i].y-ext[j].y)<12)f.push(`exterior doors side by side (${ext[i].k} and ${ext[j].k}, ${Math.round(Math.hypot(ext[i].x-ext[j].x,ext[i].y-ext[j].y))} ft apart)`)}}
 {/* checks from Architectural Graphic Standards for Residential Construction (Wiley 2003): powder rooms are not opened off living, dining or family rooms (p. 25); a separate kitchen has window area of at least 10% of its floor (p. 22); a door into a kitchen is at least 2 ft 8 in wide (p. 22); a stair is at least 36 in wide (p. 290) */
  const inR2=(r,x,y)=>r.parts.some(q=>x>=q.x-0.6&&x<=q.x+q.w+0.6&&y>=q.y-0.6&&y<=q.y+q.h+0.6),HT={high:1.5,full:6.5,std:4.5};const inR3=(r,x,y)=>r.parts.some(q=>x>=q.x-0.3&&x<=q.x+q.w+0.3&&y>=q.y-0.3&&y<=q.y+q.h+0.3);
  o.gen.forEach((g,fi)=>{const R=g.rooms||[];(g.doors||[]).forEach(d=>{const x=(d.x1+d.x2)/2,y=(d.y1+d.y2)/2,w=Math.hypot(d.x2-d.x1,d.y2-d.y1),H=R.filter(r=>inR2(r,x,y));
    H.filter(r=>r.type==='Powder room').forEach(()=>H.filter(r=>/^(Living room|Dining|Family room)$/.test(r.type)).forEach(r=>f.push(`floor ${fi+1}: the powder room opens off the ${r.name.toLowerCase()} (AGS p. 25: off the entry, a hall or the utility area)`)));
    if(d.kind!=='open'&&w<2.66&&H.some(r=>r.type==='Kitchen')&&!H.some(r=>/^(Pantry|Closet|Walk-in closet|Laundry)$/.test(r.type)))f.push(`floor ${fi+1}: a door into the kitchen is only ${Math.round(w*12)} in wide (AGS p. 22: 32 in)`)});
   {/* the primary bath shares a wall with the primary bedroom (user rule) */
    const pb=R.find(r=>r.type==='Primary bath'),pr=R.find(r=>r.type==='Primary bedroom');
    if(pb&&pr){/* the whole shared wall, summed over the pieces a room is drawn in (pieces on one wall line) */let m=0;const wl={},ad=(k,v)=>{if(v>0){wl[k]=(wl[k]||0)+v;m=Math.max(m,wl[k])}};pb.parts.forEach(p=>pr.parts.forEach(o=>{const vx=Math.min(p.x+p.w,o.x+o.w)-Math.max(p.x,o.x),vy=Math.min(p.y+p.h,o.y+o.h)-Math.max(p.y,o.y);if(Math.abs(p.x+p.w-o.x)<0.25)ad('r'+o.x,vy);if(Math.abs(o.x+o.w-p.x)<0.25)ad('l'+p.x,vy);if(Math.abs(p.y+p.h-o.y)<0.25)ad('b'+o.y,vx);if(Math.abs(o.y+o.h-p.y)<0.25)ad('t'+p.y,vx)}));if(m<2.9)f.push(`floor ${fi+1}: the primary bath is not beside the primary bedroom`)}}
   /* a bedroom is not a corridor (user rule): the largest clear rectangle in it, closets taken off, is no longer than 1.75 times its width. 95% of the 94 bedrooms in the vault's precedents are under 1.71 */
   R.filter(r=>BED.test(r.type)).forEach(r=>{const P=r.parts,xs=[...new Set(P.flatMap(q=>[q.x,q.x+q.w]))].sort((a,b)=>a-b),ys=[...new Set(P.flatMap(q=>[q.y,q.y+q.h]))].sort((a,b)=>a-b),inn=(x,y)=>P.some(q=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h);let b=[1,1,0];for(let i=0;i<xs.length;i++)for(let j=i+1;j<xs.length;j++)for(let k=0;k<ys.length;k++)for(let l=k+1;l<ys.length;l++){let ok=true;for(let a=i;a<j&&ok;a++)for(let c=k;c<l&&ok;c++)ok=inn((xs[a]+xs[a+1])/2,(ys[c]+ys[c+1])/2);const w=xs[j]-xs[i],h=ys[l]-ys[k];if(ok&&w*h>b[2])b=[w,h,w*h]}const s=Math.min(b[0],b[1]),t=Math.max(b[0],b[1]);if(t/s>1.76)f.push(`floor ${fi+1}: ${r.name} is too long and narrow (${t} x ${s} ft)`)});
   {/* closets (user rules): every bedroom has a closet door of its own, unless the house is under 18.5 ft wide and has no wall to spare; a walk-in never opens into another bedroom */
    const D2=(g.doors||[]).map(d=>R.filter(r=>inR3(r,(d.x1+d.x2)/2,(d.y1+d.y2)/2)));
    R.filter(r=>BED.test(r.type)).forEach(r=>{if(!D2.some(H=>H.includes(r)&&H.some(q=>/^(Closet|Walk-in closet)$/.test(q.type))&&!H.some(q=>/^(Hall|Landing)$/.test(q.type)))&&!R.some(q=>q.type==='Primary bath'&&r.type==='Primary bedroom'&&D2.some(H=>H.includes(q)&&H.some(z=>z.type==='Walk-in closet')))&&o.w>=18.5)f.push(`floor ${fi+1}: ${r.name} has no closet`)});
    D2.forEach(H=>{if(H.some(q=>q.type==='Walk-in closet')&&H.some(q=>q.type==='Bedroom'))f.push(`floor ${fi+1}: the walk-in closet opens into another bedroom`)})}
   R.filter(r=>r.type==='Kitchen').forEach(r=>{const A=r.parts.reduce((t,q)=>t+q.w*q.h,0),G=(g.wins||[]).filter(w=>inR2(r,(w.x1+w.x2)/2,(w.y1+w.y2)/2)).reduce((t,w)=>t+Math.hypot(w.x2-w.x1,w.y2-w.y1)*(HT[w.type]||4.5),0);if(G<0.1*A-0.01)f.push(`floor ${fi+1}: the kitchen has ${G.toFixed(1)} sf of window for ${Math.round(A)} sf (AGS p. 22: at least 10%)`)});
   {/* a stair can be left: on every floor a short end of the stair opens against a hall, landing or entry, and it is the same rectangle on every floor (user rule) */
    const st=R.find(r=>r.type==='Stair');if(st){const bb=r=>[Math.min(...r.parts.map(q=>q.x)),Math.min(...r.parts.map(q=>q.y)),Math.max(...r.parts.map(q=>q.x+q.w)),Math.max(...r.parts.map(q=>q.y+q.h))],b=bb(st),vert=(b[3]-b[1])>=(b[2]-b[0]);
     const ends=vert?[[b[0],b[1],b[2],b[1]],[b[0],b[3],b[2],b[3]]]:[[b[0],b[1],b[0],b[3]],[b[2],b[1],b[2],b[3]]];
     const ov=(e,q)=>vert?(Math.abs(q.y+q.h-e[1])<0.3||Math.abs(q.y-e[1])<0.3?Math.min(e[2],q.x+q.w)-Math.max(e[0],q.x):0):(Math.abs(q.x+q.w-e[0])<0.3||Math.abs(q.x-e[0])<0.3?Math.min(e[3],q.y+q.h)-Math.max(e[1],q.y):0);
     const headE=fi>0?[st.u?ends[1]:ends[0]]:[ends[1]];/* the stair rises toward the rear (smaller y) or left (smaller x), as drawn: on the first floor you step on at the front end, on upper floors you step off at the rear one */
     const open=headE.some(e=>R.some(r=>(fi===0?/^(Hall|Landing|Foyer|Entry|Vestibule|Living room|Family room|Dining)$/:/^(Hall|Landing|Foyer|Entry|Vestibule)$/).test(r.type)&&r.parts.some(q=>ov(e,q)>=2.9)));if(!open)f.push(`floor ${fi+1}: the ${fi?'top':'foot'} of the stair has no hall or landing to step onto`);
     if(fi>0){const s0=o.gen[0].rooms.find(r=>r.type==='Stair');if(s0){const a=bb(s0);if(a.some((v,k)=>Math.abs(v-b[k])>0.3))f.push(`floor ${fi+1}: the stair is not the same size or place as on floor 1`)}}}}
   R.filter(r=>r.type==='Stair').forEach(r=>{const wd=Math.max(...r.parts.map(q=>Math.min(q.w,q.h)));if(wd<3-0.01)f.push(`floor ${fi+1}: the stair is only ${Math.round(wd*12)} in wide (AGS p. 290: 36 in)`)})})}
 /* checks from the Cook County runs: every floor has a front window and one entry; one front door; every bedroom has floor area; every plan rule 'Not buildable' counts */
 o.gen.forEach((g,fi)=>{if(!(g.wins||[]).some(w=>!w.vert&&Math.abs(w.y1-o.d)<.3))f.push(`floor ${fi+1} has no window on the front`);if(g.rooms.filter(r=>r.type==='Entry').length>1)f.push(`floor ${fi+1} has two entries`);g.rooms.filter(r=>/Bedroom/.test(r.type)&&!r.parts.length).forEach(r=>f.push(`${r.name} has no area`))});
 /* no window stands on a door */o.gen.forEach((g,fi)=>(g.wins||[]).forEach(w=>{const v=!!w.vert,sp=o=>v?[Math.min(o.y1,o.y2),Math.max(o.y1,o.y2)]:[Math.min(o.x1,o.x2),Math.max(o.x1,o.x2)],[a,b]=sp(w);if((g.doors||[]).some(d=>!!d.vert===v&&Math.abs(v?d.x1-w.x1:d.y1-w.y1)<.3&&sp(d)[0]<b-.05&&sp(d)[1]>a+.05))f.push(`floor ${fi+1}: a window stands on a door`)}));
 if((o.gen[0].doors||[]).filter(d=>d.kind==='front').length!==1)f.push('floor 1 does not have exactly one front door');
 o.fails.filter(x=>x.startsWith('Not buildable')).forEach(x=>f.push('buildable: '+x.slice(14,110)));
 o.fails.filter(x=>!x.startsWith('Not buildable')).forEach(x=>f.push('rule: '+x.slice(0,90)));o.errs.forEach(x=>f.push('JS error '+x));
 const hard=f.filter(x=>!x.startsWith('(as in'));return {hard:hard.length,pm,i:o.i,city:o.city,W:o.W,ask:o.styleAsk,style:st,prec:o.prec,fl:m.fl,sf:m.sf,beds:m.beds,baths:m.baths,m,f}};
return Object.assign(M,{check})};
if(typeof module!=='undefined')module.exports=planRules;
