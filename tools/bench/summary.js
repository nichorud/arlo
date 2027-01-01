// The one-page summary of the house against its lot: node bench/summary.js   (from tools/)
// Its numbers are checked against the OBJ model (read here, not by the page's own code) and calc(), its verdicts against its numbers, and it must print on one letter page.
// A limit the house does not meet is not a bench problem: it is listed at the end as a finding. SHOT=dir/ saves screenshots.
const {chromium}=require('playwright'),path=require('path');
const CASES=[ // city, lot, description, then steps: chat requests, '#k=v' a site slider, '@sample' the sample hillside
 ['evn',50,150,'Tudor with 4 bedrooms and a double-height living room',['move the house back 5 feet','undo']],
 ['chi',25,125,'brick house, 3 bedrooms, office',['#fs=20']],
 ['phl',16,80,'brick row house with 2 bedrooms',[]],
 ['npv',70,140,'White farmhouse, big porch, 4 bedrooms, 3 baths',['move the garage to the left','add a wing on the side','#ht=20','#far=0.2']],
 ['spi',50,150,'one story ranch with 3 bedrooms and a two car attached garage',['add a basement']],
 ['cmi',60,150,'colonial with 3 bedrooms',['add a guest house','make the garage attached']],
 ['chi',37,125,'modern house with a flat roof, 3 bedrooms',['@sample','add a roof deck']],
 ['opk',50,125,'craftsman bungalow with 3 bedrooms and a porch',['#rs=60','#ss=8']],
 ['npv',60,140,'modern house with 3 bedrooms',['shed roof']]];
(async()=>{const b=await chromium.launch(),bad=[],found=new Map;let n=0;
const url='file://'+path.resolve(__dirname,'../../index.html')+'#arlotest';
for(const [i,[c,W,D,text,steps]] of CASES.entries()){const at=`${c} ${W}×${D} `,p=await b.newPage({viewport:{width:1440,height:900}}),ok=(v,m)=>{n++;if(!v)bad.push(at+m)};
 p.setDefaultTimeout(90000);p.on('pageerror',e=>bad.push(at+'error '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))bad.push(at+'console '+m.text().slice(0,200))});await p.route(/^https?:/,r=>r.abort());
 await p.goto(url);await p.evaluate(([c,W,D])=>{__A.reset(c,'sf');Object.assign(__A.S,{W,D});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[c,W,D]);await p.reload();await p.waitForTimeout(150);
 await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('bFlat').click();document.getElementById('openplan').click()});
 await p.fill('#dtext',text);await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden'});await p.waitForTimeout(400);
 ok(!await p.isVisible('#sum'),'the summary is open before it is asked for');await p.click('#sum2');await p.waitForTimeout(200);ok(await p.isVisible('#sumsheet'),'the summary does not open');
 let flat=true;
 const read=()=>p.evaluate(()=>{const S=__A.S,o=__A.calc(),V=[],G={};let g='';for(const l of __A.buildOBJ().split('\n')){const a=l.split(' ');if(a[0]==='v')V.push(a.slice(1).map(Number));else if(a[0]==='g')g=a[1];else if(a[0]==='f'){const q=G[g]||(G[g]=[]);a.slice(1).forEach(k=>q.push(V[parseInt(k)-1]))}}
  const att=o.gt!=='detached'&&o.gt!=='driveway',base=Object.keys(G).filter(k=>/(_walls|half_gables)/.test(k)&&!/^(interior|guest|court|planter|basement|bay)_/.test(k)&&(att||k!=='garage_walls')).flatMap(k=>G[k]),
   /* a front in another material counts only where it stands more than 3 in proud of the walls */
   ext=a=>[Math.min(...a),Math.max(...a)],bx=ext(base.map(v=>v[0])),by=ext(base.map(v=>v[1])),walls=base.concat(Object.keys(G).filter(k=>/^front_panel/.test(k)).flatMap(k=>G[k]).filter(v=>v[0]<bx[0]-.25||v[0]>bx[1]+.25||v[1]<by[0]-.25||v[1]>by[1]+.25)),
   X=walls.map(v=>v[0]),Y=walls.map(v=>v[1]),high=Object.keys(G).filter(k=>!(G.stair_house&&/^(eaves|stair_house)$/.test(k))&&!/^(terrain|context|lot_line|chimney|guest|court|roof_deck|roof_railing|balcony|cupola|vig|carport|lanter)/.test(k)&&/roof|walls|parapet|eaves|dormer|wall_tops|stair_house|panel|gable/.test(k)).flatMap(k=>G[k]),
   tr=[...document.querySelectorAll('#sum .lim tbody tr')].map(r=>({k:r.dataset.k,val:r.cells[1].textContent,lim:r.cells[2].textContent,from:r.cells[3].textContent,res:r.cells[4].textContent})),
   floor=[...document.querySelectorAll('#sum .sumtwo table')[0].querySelectorAll('tr')].map(r=>[r.cells[0].textContent,parseFloat(r.cells[1].textContent.replace(/,/g,''))]);
  return{o:{gfa:o.gfa,h:o.h,top:o.top,fp:o.fp,lotA:o.lotA},gt:o.gt,fs:S.fs,rs:S.rs,city:S.city,yards:{front:S.D-Math.max(...Y),rear:Math.min(...Y),left:S.W-Math.max(...X),right:Math.min(...X)},peak:Math.max(...high.map(v=>v[2])),tr,floor,text:document.getElementById('sumsheet').textContent,gst:G.guest_walls?1:0}});
 const check=async(when)=>{const r=await read(),row=k=>r.tr.find(q=>q.k.startsWith(k)),num=t=>parseFloat(t.replace(/,/g,'')),w=when?when+': ':'';
  ok(!!row('Stair house')===/roof deck/.test(when),w+'a stair house on the roof has no row of its own');
  const F=r.floor.filter(f=>/floor$/.test(f[0])),tot=r.floor.find(f=>f[0]==='Total');ok(tot&&Math.abs(F.reduce((t,f)=>t+f[1],0)-tot[1])<=F.length&&Math.abs(tot[1]-r.o.gfa)<1,w+'floor rows '+F.map(f=>f[1]).join('+')+' do not make '+r.o.gfa);
  ok(Math.abs(num(row('Floor area ratio').val)-r.o.gfa/r.o.lotA)<.006,w+'floor area ratio');
  for(const [k,nm] of [['front','Front'],['rear','Rear'],['left','Left'],['right','Right']]){const q=row(nm);ok(q&&Math.abs(num(q.val)-r.yards[k])<.11,w+nm+' setback on the page '+(q&&q.val)+', in the model '+r.yards[k].toFixed(2))}
  const h=num(row('Height').val);ok(flat?Math.abs(h-r.o.h)<(r.o.h>r.o.top?.4:.16)/* a shed roof has its own thickness over calc's rise */:h>r.o.h-.2,w+'height on the page '+row('Height').val+', calc has '+r.o.h.toFixed(2));if(flat)ok(Math.abs(r.peak-Math.max(r.o.top,r.o.h))<(r.o.h>r.o.top?.4:.2),w+'highest point of the model '+r.peak.toFixed(2)+', calc has '+r.o.top.toFixed(2));
  for(const q of r.tr){if(q.lim==='None'){ok(!q.res,w+q.k+' is judged with no limit');continue}const v=num(q.val),l=num(q.lim),least=/setback|side|Both|Parking/.test(q.k),fail=least?v<l-.04:v>l+.04;
   ok(/^(Pass|Fail)$/.test(q.res)&&(Math.abs(v-l)<.11||fail===(q.res==='Fail')),w+q.k+' '+q.val+' against '+q.lim+' is marked '+q.res);ok(q.from,w+q.k+' says nothing of where the limit is from');
   if(q.res==='Fail'){const key=at+q.k+': '+q.val+', limit '+q.lim+' ('+q.from+')';if(!found.has(key))found.set(key,when||'as described')}}
  ok(!/undefined|NaN|\[object|!/.test(r.text),w+'odd text on the page');ok(r.gst===(/Guest house/.test(r.text)?1:0),w+'the guest house and the page disagree');return r};
 let r=await check('');const first=r.text;
 for(const s of steps){const front=r.tr.find(q=>q.k==='Front setback');
  if(s==='@sample'){await p.evaluate(()=>document.getElementById('bSample').click());flat=false}
  else if(s[0]==='#'){const [k,v]=s.slice(1).split('=');await p.evaluate(([k,v])=>{const e=document.getElementById('i-'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[k,v])}
  else{await p.fill('#min',s);await p.click('#mform [type=submit]')}
  await p.waitForTimeout(900);ok(await p.isVisible('#sumsheet'),s+': the summary closed');const was=r;r=await check(s);const q=k=>r.tr.find(t=>t.k.startsWith(k));
  const st=await p.evaluate(()=>({fx:!!__A.S.fx,vx:(__A.S.plan.vx||[]).length,gst:!!__A.S.plan.gst,bsm:!!__A.S.plan.bsm,rdk:!!__A.S.plan.rdk,shed:__A.calc().h>__A.calc().top,gt:__A.calc().gt})),took={'move the garage to the left':st.fx,'add a wing on the side':st.vx>0,'add a guest house':st.gst&&/Guest house/.test(r.text),'add a basement':st.bsm,'add a roof deck':st.rdk,'make the garage attached':st.gt==='attached','shed roof':st.shed}[s];if(took!==undefined)ok(took,s+': the house did not get it ('+JSON.stringify(st)+')');
  if(/move the house back/.test(s)){ok(r.fs>was.fs,s+': the house did not move');ok(q('Front').lim===front.lim&&q('Front').from===front.from,s+': the move changed the front limit to '+q('Front').lim);ok(r.yards.front>was.yards.front+4,s+': the model did not move')}
  if(s==='undo')ok(r.text===first,'undo does not bring the page back');
  if(s[0]==='#'){const [k,v]=s.slice(1).split('='),t=q({fs:'Front',rs:'Rear',ht:'Height',far:'Floor area ratio',ss:'Left'}[k]);ok(parseFloat(t.lim)===+v&&t.from==='Your setting',s+': the page has '+t.lim+' from '+t.from)}}
 /* printed; a cost section is there only when the page has costRange() */
 const pdf=await p.pdf({preferCSSPageSize:true}),txt=pdf.toString('latin1'),pages=(txt.match(/\/Type\s*\/Page[^s]/g)||[]).length;ok(pages===1,'prints on '+pages+' pages');ok(/MediaBox\s*\[0 0 612 792\]/.test(txt),'not a letter page');
 if(process.env.SHOT){await p.screenshot({path:process.env.SHOT+i+'.png'});require('fs').writeFileSync(process.env.SHOT+i+'.pdf',pdf)}
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);ok(await p.evaluate(()=>{const e=document.getElementById('sum');return e.scrollWidth<=e.clientWidth+1}),'wider than a phone');
 await p.click('#sumx');ok(!await p.isVisible('#sum'),'does not close');await p.setViewportSize({width:1440,height:900});await p.click('#sum2');await p.click('#dwg2');await p.waitForTimeout(500);ok(!await p.isVisible('#sum'),'stays over the drawings');
 console.log(at+'done');await p.close()}
console.log(n+' checks, '+bad.length+' problems');bad.forEach(x=>console.log('  '+x));console.log(found.size+' limits not met (findings about the houses, not bench problems)');found.forEach((w,k)=>console.log('  '+k+' ['+w+']'));await b.close();process.exit(bad.length?1:0)})();
