const fs=require('fs');
const BED=/^(Bedroom|Primary bedroom)$/,BATH=/Bath|Powder/,CLO=/^(Closet|Pantry|Walk-in closet|Storage)$/,CIRC=/^(Hall|Stair|Entry|Landing|Mudroom|Vestibule|Foyer)$/,HAB=/Bedroom|Living|Dining|Kitchen|Family|Office|Den|Flex/;
const area=r=>r.parts.reduce((a,q)=>a+q.w*q.h,0);
const share=(a,b)=>{let L=0;for(const p of a.parts)for(const q of b.parts){const t=0.6;
  if(Math.abs(p.x+p.w-q.x)<t||Math.abs(q.x+q.w-p.x)<t)L+=Math.max(0,Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y));
  if(Math.abs(p.y+p.h-q.y)<t||Math.abs(q.y+q.h-p.y)<t)L+=Math.max(0,Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x))}return L};
// normalise: floors -> [[{type,name,parts}]] ; frame: y=0 rear? we report front = side where Living sits most often
const fromPrec=P=>P.floors.map(f=>f.map(r=>({type:r.t,name:r.n,parts:[{x:r.x,y:r.y,w:r.w,h:r.h}]})));
const fromGen=g=>g.map(f=>f.rooms.filter(r=>!r.dead).map(r=>({type:r.type,name:r.name,parts:r.parts})));

const CIRC_T=['Hall','Stair','Entry','Landing','Foyer','Vestibule','Mudroom'],PUBL_T=['Living room','Dining','Family room','Kitchen'],HALLS=CIRC_T.filter(t=>t!=='Stair');
const PARENT={'Bedroom':['Hall','Landing','Foyer'],'Primary bedroom':['Hall','Landing','Foyer'],'Bathroom':['Hall','Landing','Foyer'],'Primary bath':['Primary bedroom',...HALLS],'Powder room':[...HALLS,'Stair'],'Closet':[...HALLS,'Bedroom','Primary bedroom','Office','Living room','Family room','Dining'],'Walk-in closet':['Primary bedroom','Bedroom','Primary bath',...HALLS],'Pantry':['Kitchen',...HALLS,'Dining'],'Laundry':[...HALLS,'Kitchen'],'Office':[...HALLS,'Living room','Family room','Dining'],'Flex room':[...HALLS,'Living room','Family room','Dining','Kitchen']};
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
let P=JSON.parse(fs.readFileSync('/home/claude/arlo/precedents.json'));P=P.precedents||P;
const precDoors=P=>P.entries.map(e=>e.side==='front'?[e.at,P.D]:e.side==='rear'?[e.at,0]:e.side==='right'?[P.W,e.at]:[0,e.at]);
const real=P.filter(p=>p.kind==='measured').map(p=>Object.assign({id:p.id,name:p.name,style:p.style},measure(fromPrec(p.plan),p.plan.D,precDoors(p.plan))));
const R={};for(const k of ['closetMax','closetPct','circPct'])R[k]=[pct(real.map(r=>r[k]),0.1),pct(real.map(r=>r[k]),0.5),pct(real.map(r=>r[k]),0.9),Math.max(...real.map(r=>r[k]))];
const T={};real.forEach(r=>Object.entries(r.byType).forEach(([t,v])=>(T[t]=T[t]||[]).push(...v)));
const TR={};Object.entries(T).forEach(([t,v])=>TR[t]=[Math.min(...v),pct(v,0.5),Math.max(...v),v.length]);
const two=real.filter(r=>r.fl>1);R.fl1BedsReal=two.map(r=>r.id+':'+r.fl1Beds);
R.kitchenLinked=real.filter(r=>r.kitchenLinked).length+'/'+real.length;R.trapped=real.filter(r=>r.trapped.length).map(r=>r.id+':'+r.trapped);R.livingVsKitchen=real.map(r=>r.livingVsKitchen);
module.exports={share,precDoors,unreached,bathShape,measure,fromGen,fromPrec,real,R,TR,P};
if(require.main===module){console.log('real unreached:',real.filter(r=>r.unreached.length).length,'/',real.length,' real skinny baths:',real.filter(r=>r.bathBad.length).map(r=>r.id+':'+r.bathBad).join('; '));console.log(JSON.stringify(R,null,0));console.log(JSON.stringify(TR))}
