const fs=require('fs');const M=require('./metrics.js');const out=JSON.parse(fs.readFileSync(process.argv[2]||'bench/out.json'));
const flags=[];const rows=out.map(o=>{const fl=M.fromGen(o.gen),gd=(o.gen[0].doors||[]).filter(d=>d.kind==='front').map(d=>[(d.x1+d.x2)/2,(d.y1+d.y2)/2]),m=M.measure(fl,null,gd);const f=[];const pr=M.P.find(q=>q.id===o.prec),pm=pr?M.measure(M.fromPrec(pr.plan)):null;
 const ent=(o.gen[0].doors||[]).filter(d=>/front|rear|side/.test(d.kind));m.entries=ent.length;if(!ent.some(d=>d.kind!=='front'))f.push('only one entrance');
 const st=o.style;const FULL2=['colonial','foursquare','ihouse','queenanne','prairie','greystone','brownstone','charleston','modern','tripledecker','rowhouse','twoflat'];
 if(m.fl>=2&&m.fl1Beds>0&&!['twoflat','tripledecker','greystone'].includes(st))f.push(`${m.fl1Beds} bedroom(s) on floor 1 of a ${m.fl}-story ${st}`);
 if(['ihouse','foursquare','colonial','queenanne','tripledecker','greystone','brownstone','charleston','rowhouse'].includes(st)&&m.fl<2)f.push(`${st} built as ${m.fl} story`);
 {const cl=fl.flat().filter(r=>/^(Closet|Pantry|Storage)$/.test(r.type)).map(r=>r.parts.reduce((a,q)=>a+q.w*q.h,0)),wi=fl.flat().filter(r=>r.type==='Walk-in closet').map(r=>r.parts.reduce((a,q)=>a+q.w*q.h,0));if(Math.max(0,...cl)>45)f.push('closet '+Math.round(Math.max(...cl))+' sf (real closets 17-41)');if(Math.max(0,...wi)>75)f.push('walk-in '+Math.round(Math.max(...wi))+' sf')}
 if(m.circPct>24.2)f.push(`circulation ${m.circPct}% (real 3-24%)`);
 Object.entries(m.byType).forEach(([t,v])=>{const r=M.TR[t];if(!r||r[3]<5||t==='Hall')return;v.forEach(a=>{if(a>r[2]*1.25)f.push(`${t} ${a} sf > real max ${r[2]}`);if(a<r[0]*0.8)f.push(`${t} ${a} sf < real min ${r[0]}`)})});
 if(m.skinny.length)f.push('odd-shaped: '+m.skinny.join(', '));
 if(m.kitchenLinked===false)f.push(pm&&pm.kitchenLinked===false?'(as in the real plan) kitchen not next to dining/living':'kitchen not next to dining/living');
 {let n=0;const sq=d=>d.vert?{x0:Math.min(d.x1,d.x1+d.into*d.w),x1:Math.max(d.x1,d.x1+d.into*d.w),y0:Math.min(d.y1,d.y2),y1:Math.min(d.y1,d.y2)+d.w}:{x0:Math.min(d.x1,d.x2),x1:Math.min(d.x1,d.x2)+d.w,y0:Math.min(d.y1,d.y1+d.into*d.w),y1:Math.max(d.y1,d.y1+d.into*d.w)};o.gen.forEach(g=>{const ds=(g.doors||[]).filter(d=>d.kind!=='open'&&d.kind!=='pocket').map(sq);for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++){const a=ds[i],b=ds[j];if(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>0.05&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>0.05)n++}});m.swingOverlaps=n;if(n)f.push(n+' overlapping door swing(s)')}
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
   F.filter(r=>r.type==='Kitchen').forEach(r=>{const big=Math.max(...r.parts.map(q=>q.w*q.h));if(r.parts.length>1&&big<0.75*A(r))f.push('Kitchen is broken into pieces (main part '+Math.round(100*big/A(r))+'%)')})});
  for(let i=0;i<ext.length;i++)for(let j=i+1;j<ext.length;j++){if(Math.hypot(ext[i].x-ext[j].x,ext[i].y-ext[j].y)<12)f.push(`exterior doors side by side (${ext[i].k} and ${ext[j].k}, ${Math.round(Math.hypot(ext[i].x-ext[j].x,ext[i].y-ext[j].y))} ft apart)`)}}
 o.fails.forEach(x=>f.push('rule: '+x.slice(0,90)));o.errs.forEach(x=>f.push('JS error '+x));
 const hard=f.filter(x=>!x.startsWith('(as in'));return {hard:hard.length,pm,i:o.i,city:o.city,W:o.W,ask:o.styleAsk,style:st,prec:o.prec,fl:m.fl,sf:m.sf,beds:m.beds,baths:m.baths,m,f}});
rows.forEach(r=>console.log(`#${r.i} ${r.city} ${r.W}ft ${r.ask}->${r.style} [${r.prec}] ${r.fl}fl ${r.sf}sf ${r.beds}bd/${r.baths}ba\n   - `+(r.f.join('\n   - ')||'OK')));
console.log('\nno new problems:',rows.filter(r=>!r.hard).length,'/',rows.length,' new problems:',rows.reduce((a,r)=>a+r.hard,0));console.log('clean:',rows.filter(r=>!r.f.length).length,'/',rows.length,' total issues:',rows.reduce((a,r)=>a+r.f.length,0));
fs.writeFileSync((process.argv[2]||'bench/out.json').replace('.json','_cmp.json'),JSON.stringify(rows));
