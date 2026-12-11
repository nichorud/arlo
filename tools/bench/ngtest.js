const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.goto('file:///home/claude/arlo/index.html#arlotest');await p.waitForTimeout(300);
await p.evaluate(()=>{__A.reset('kc','sf');Object.assign(__A.S,{W:40,D:125});localStorage.setItem('siteTest3',JSON.stringify(__A.S))});await p.reload();await p.waitForTimeout(400);
await p.evaluate(()=>{document.getElementById('start').hidden=true});await p.click('#bFlat');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const R=(x0,y0,w,d)=>[[x0,y0],[x0+w,y0],[x0+w,y0+d],[x0,y0+d]].map(q=>__A.tw(q[0],q[1]));
 const before=__A.calc().gt;
 // neighbors on 40 ft lots: house near the front, detached garage at the rear, driveway along the side
 const bl=[{p:R(-36,60,26,45),h:20,tag:'house'},{p:R(-32,5,20,22),h:10,tag:'garage'},{p:R(46,62,26,42),h:20,tag:'house'},{p:R(52,6,20,22),h:10,tag:'garage'}];
 const drv=[[[-6,125],[-6,30]].map(q=>__A.tw(...q))];
 __A.setSite({bl,blOk:1,drv,rd:[],rdOk:1});const o=__A.calc();return {before,after:o.gt,ng:__A.ng(),warn:o.warn.filter(w=>/Neighbor|driveway|alley/.test(w))}});
console.log(JSON.stringify(r,null,1),errs);await b.close()})();
