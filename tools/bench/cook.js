// Runs the planner on every parcel in bench/parcels.json (single-family, flat site, Chicago defaults) and tallies problems.
// usage: node bench/cook.js [limit]   -> bench/cook-out.json and a summary
const {chromium}=require('playwright');const fs=require('fs');
const P=JSON.parse(fs.readFileSync(process.env.PARCELS||__dirname+'/parcels.json','utf8')).slice(0,+process.argv[2]||1e9);
const bucket=w=>w<20?'<20':w<26?'20-25':w<34?'26-33':w<45?'34-44':w<70?'45-69':'70+';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.goto('file:///home/claude/arlo/index.html#arlotest');await p.waitForTimeout(400);
const res=[];
for(const [i,q] of P.entries()){
 await p.evaluate(([w,d])=>{__A.reset('chi','sf');Object.assign(__A.S,{W:w,D:d});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[q.w,q.d]);await p.reload();await p.waitForTimeout(150);
 await p.evaluate(()=>{document.getElementById('start').hidden=true});await p.click('#bFlat').catch(()=>{});
 await p.click('#openplan').catch(()=>{});await p.evaluate(()=>{document.getElementById('preset').click();const g=document.getElementById('pgen');if(g.textContent==='Generate plan')g.click()});await p.waitForTimeout(450);
 const r=await p.evaluate(()=>{const PL=__A.PL;if(!PL||!PL.gen)return {none:1};const iss=[];
  PL.gen.forEach((g,fi)=>{(g.fails||[]).forEach(f=>iss.push('F'+(fi+1)+' '+f.replace(/\d+(\.\d+)?/g,'#')));
   if(!(g.wins||[]).some(w=>!w.vert&&Math.abs(w.y1-PL.d)<.3))iss.push('F'+(fi+1)+' no front window');
   if(g.rooms.filter(r=>r.type==='Entry').length>1)iss.push('F'+(fi+1)+' two entries');
   if(fi===0&&(g.doors||[]).filter(d=>d.kind==='front').length!==1)iss.push('F1 front doors != 1');
   g.rooms.filter(r=>/Bedroom/.test(r.type)).forEach(r=>{if(!r.parts.length)iss.push('empty bedroom')})});
  __A.bad().forEach(f=>iss.push(f.replace(/\d+(\.\d+)?/g,'#')));{const A=r=>r.parts.reduce((t,q)=>t+q.w*q.h,0),R=PL.gen.flatMap(g=>g.rooms),pr=R.find(r=>r.type==='Primary bedroom'),m=Math.max(0,...R.filter(r=>r.type==='Bedroom').map(A));if(pr&&m>A(pr)*1.25)iss.push('note: another bedroom is over 25% larger than the primary')}
  return {w:Math.round(PL.w),d:Math.round(PL.d),fl:PL.gen.length,prec:PL.prec&&PL.prec.id||PL.prec,iss}});
 res.push(Object.assign({i,pin:q.pin,lw:q.w,ld:q.d,area:q.area,bucket:bucket(q.w)},r));
 if((i+1)%25===0)console.log(i+1,'of',P.length)}
fs.writeFileSync(process.env.COOK_OUT||__dirname+'/cook-out.json',JSON.stringify(res));
const bad=res.filter(r=>r.none||(r.iss&&r.iss.length));console.log('\nparcels',res.length,'with problems',bad.length,'console errors',errs.length);
const by={};res.forEach(r=>{const k=r.bucket;by[k]=by[k]||{n:0,bad:0};by[k].n++;if(r.none||(r.iss&&r.iss.length))by[k].bad++});console.log('by width bucket',JSON.stringify(by));
const kinds={};bad.forEach(r=>(r.iss||['no plan']).forEach(s=>kinds[s]=(kinds[s]||0)+1));console.log(Object.entries(kinds).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,n])=>n+'  '+k).join('\n'));await b.close()})();
