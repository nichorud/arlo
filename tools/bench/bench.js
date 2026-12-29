const {chromium}=require('playwright');const fs=require('fs');
const CASES=[
 ['chi',25,125,'auto',[]],['chi',30,125,'bungalow',[]],['opk',50,125,'foursquare',[]],['opk',50,125,'prairie',[]],
 ['evn',50,150,'colonial',['Office']],['bwn',30,125,'auto',['Bedroom']],['npv',70,130,'auto',[]],['cmi',60,132,'cape',[]],
 ['spi',50,150,'ihouse',[]],['kc',50,125,'craftsman',[]],['den',50,125,'auto',[]],['aus',50,120,'modern',[]],
 ['phx',65,110,'spanish',[]],['sea',50,100,'craftsman',['Office']],['atl',70,150,'auto',[]],['bos',40,90,'tripledecker',[]],
 ['phl',16,80,'rowhouse',[]],['nola',30,120,'shotgun',[]],['la',50,150,'spanish',['Bedroom']],['msp',40,128,'queenanne',[]],
 /* 21-32: lot sizes taken from the Cook County parcel runs (bench/cook.js): the narrow Chicago lots, shallow and very wide and deep ones, and a wide lot with an added room */
 ['chi',27,109,'auto',[]],['chi',28,120,'auto',[]],['chi',31,133,'auto',[]],['chi',33,125,'auto',[]],['chi',22,120,'auto',[]],['chi',20,100,'auto',[]],
 ['chi',53,79,'auto',[]],['chi',57,78,'auto',[]],['chi',45,140,'auto',['Office']],['chi',80,150,'auto',[]],['chi',34,200,'auto',[]],['den',27,110,'auto',['Bedroom']],
 /* from Architectural Graphic Standards p. 58: its detached-lot types (75 x 100 small lot, 100 x 200 large lot, a 4,000 sf zero-lot-line lot) and p. 10: a custom-grade program with an office and extra bedrooms */
 ['chi',75,100,'auto',[]],['chi',100,200,'auto',[]],['den',40,100,'auto',[]],['chi',66,150,'auto',['Office','Bedroom','Bedroom']]];
const only=process.argv[2]?process.argv[2].split(',').map(Number):null;
(async()=>{const b=await chromium.launch();const out=[];
for(const [i,c] of CASES.entries()){if(only&&!only.includes(i+1))continue;const [city,W,D,style,add]=c;
 const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await p.goto('file:///home/claude/arlo/index.html#arlotest');await p.waitForTimeout(300);
 await p.evaluate(([c,W,D])=>{__A.reset(c,'sf');Object.assign(__A.S,{W,D});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[city,W,D]);await p.reload();await p.waitForTimeout(400);
 await p.evaluate(()=>{document.getElementById('start').hidden=true});await p.click('#bFlat');await p.waitForTimeout(200);
 await p.click('#openplan');await p.waitForTimeout(250);await p.evaluate(()=>document.getElementById('preset').click());await p.waitForTimeout(250);
 if(style!=='auto'){await p.selectOption('#pstyle',style,{timeout:2000}).catch(()=>console.log('  (style '+style+' not offered for single-family; auto used)'));await p.waitForTimeout(400)}
 for(const t of add){await p.evaluate(t=>{const PL=__A.PL,up=t==='Bedroom'&&PL.floors.length>1?1:0;PL.floors[up].push({id:9000+Math.random()*1000|0,name:t,type:t,sf:t==='Office'?100:130,x:PL.w*0.5,y:PL.d*0.5})},t)}
 if(process.env.BANDS)await p.evaluate(()=>{const c=document.getElementById('pbands');c.checked=true;c.dispatchEvent(new Event('change'))});
 await p.evaluate(()=>{const g=document.getElementById('pgen');g.textContent='Generate plan';g.click()});await p.waitForTimeout(600);
 const d=await p.evaluate(()=>{const S=__A.S,P=S.plan;return {style:S.style,sfst:S.sfst,w:P.w,d:P.d,prec:P.prec,gen:P.gen,dbg:window._cmDbg,floorsP:P.floors.map(f=>f.map(r=>r.type+":"+r.sf)),note:document.getElementById('pprecn').innerText,fails:[...document.querySelectorAll('#pout .rfail li')].map(x=>x.innerText).concat(P.gen.flatMap((g,i)=>(g.fails||[]).map(x=>'Floor '+(i+1)+': '+x)),__A.bad()).filter((x,i,a)=>a.indexOf(x)===i),pout:document.getElementById('pout').innerText.slice(0,600)}});
 await p.evaluate(()=>document.getElementById('pback').click()).catch(()=>{});await p.waitForTimeout(300);
 const fig=await p.$('.fig');if(fig)await fig.screenshot({path:`bench/m${i+1}.png`});
 out.push(Object.assign({i:i+1,city,W,D,styleAsk:style,add,errs},d));console.log(i+1,city,W,style,'->',d.prec,d.style,d.sfst+'st','fails',d.fails.length,errs.length?'ERR '+errs[0]:'');await p.close()}
fs.writeFileSync(process.env.BENCH_OUT||'bench/out.json',JSON.stringify(out));await b.close()})();
