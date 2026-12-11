const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.goto('file:///home/claude/arlo/index.html#arlotest');await p.waitForTimeout(300);
await p.evaluate(()=>{__A.reset('kc','sf');Object.assign(__A.S,{W:40,D:125});localStorage.setItem('siteTest3',JSON.stringify(__A.S))});await p.reload();await p.waitForTimeout(400);
await p.evaluate(()=>{document.getElementById('start').hidden=true});await p.click('#bFlat');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const R=(x0,y0,w,d)=>[[x0,y0],[x0+w,y0],[x0+w,y0+d],[x0,y0+d]].map(q=>__A.tw(q[0],q[1]));
 const before=__A.calc().gt;
 // neighbors on 40 ft lots: house near the front, detached garage at the rear, driveway along the side
 const bl=[{p:R(-60,60,30,45),h:20,tag:'house'},{p:R(-30,80,14,22),h:10,tag:'garage'},{p:R(56,62,30,42),h:20,tag:'house'},{p:R(42,80,14,22),h:10,tag:'garage'}];
 __A.setSite({bl,blOk:1,drv:[],rd:[],rdOk:1});const o=__A.calc();const att={gt:o.gt,ng:__A.ng()};
 __A.setSite({bl:[],drv:[],rd:[{p:[[-20,-10],[60,-10]].map(q=>__A.tw(...q)),name:'',cls:'alley',alley:true,w:16}],rdOk:1});
 const o2=__A.calc();return {before,attached:att,alley:{gt:o2.gt,door:(o2.b.find(b=>b.g&&!b.bz)||{}).door,warn:o2.warn.filter(w=>/alley/i.test(w))}}});
console.log(JSON.stringify(r,null,1),errs);await b.close()})();
