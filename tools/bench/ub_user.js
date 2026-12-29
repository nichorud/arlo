// Repro of a user review (30 x 34 ft, 2 stories): bubbles are RECONSTRUCTED from his screenshot, not his exact ones. Usage: node ub_user.js chi 37 125 /tmp/tag
// Reproduce a user's plan review: inject the bubbles from his screenshot (positions in a 25x55 box, rescaled to the house box), generate, screenshot.
// node ub.js chi 37 125 tag [style]
const {chromium}=require('playwright');const path=require('path');const [city,W,D,tag,styleSel]=process.argv.slice(2);
const F1=[['Family room','Family room',180,18.7,9.2],['Bath','Bathroom',35,3.9,14],['Stair','Stair',35,7.6,26.7],['Kitchen','Kitchen',145,3.3,31.2],['Mudroom','Mudroom',40,3.2,45],['Hall','Hall',80,10.7,31.2],['Living room','Living room',210,18.7,28.8],['Entry','Entry',55,9.5,49.3]];
const F2=[['Den','Office',85,3.7,9.4],['Closets','Closet',30,10.9,5],['Bedroom 3','Bedroom',175,16.4,10.8],['Bedroom 2','Bedroom',210,18.7,9.5],['Bedroom','Bedroom',145,4.5,9],['Stair','Stair',35,7.6,26.7]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.goto('file://'+path.resolve(__dirname,'../../index.html')+'#arlotest');await p.waitForTimeout(300);
await p.evaluate(([c,W,D])=>{__A.reset(c,'sf');Object.assign(__A.S,{W:+W,D:+D});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[city,W,D]);await p.reload();await p.waitForTimeout(400);
await p.evaluate(()=>{document.getElementById('start').hidden=true});await p.click('#bFlat');await p.waitForTimeout(200);
await p.click('#openplan');await p.waitForTimeout(250);await p.evaluate(()=>document.getElementById('preset').click());await p.waitForTimeout(300);
if(styleSel){await p.selectOption('#pstyle',styleSel);await p.waitForTimeout(300)}
await p.evaluate(([F1,F2])=>{const P=__A.S.plan;let id=900;const mk=f=>f.map(([n,t,sf,x,y])=>({id:id++,name:n,type:t,sf,x:x/25*P.w,y:y/55*P.d}));P.floors=[mk(F1),mk(F2)];P.gen=null;P.seed=null},[F1,F2]);
const pre=await p.evaluate(()=>({w:__A.S.plan.w,d:__A.S.plan.d,f:__A.S.plan.floors.map(f=>f.map(r=>r.name+' '+r.sf).join(', '))}));console.log('BUBBLES',JSON.stringify(pre));
for(let f=0;f<2;f++){await p.evaluate(f=>{const bs=[...document.querySelectorAll('#pfloors button')];if(bs[f])bs[f].click()},f);await p.waitForTimeout(200);await (await p.$('#psvg')).screenshot({path:`${tag}_b${f+1}.png`})}
await p.evaluate(()=>document.getElementById('pgen').click());await p.waitForTimeout(900);
const g=await p.evaluate(()=>{const S=__A.S,a=r=>Math.round(r.parts?r.parts.reduce((s,q)=>s+q.w*q.h,0):(r.w*r.h));return {hw:S.hw,hd:S.hd,style:S.style,prec:S.plan.prec,gen:S.plan.gen.map(g=>({rooms:g.rooms.map(r=>`${r.name}=${a(r)}`).join(', '),fails:g.fails,notes:g.notes}))}});console.log(JSON.stringify(g,null,1));
for(let f=0;f<2;f++){await p.evaluate(f=>{const bs=[...document.querySelectorAll('#pfloors button')];if(bs[f])bs[f].click()},f);await p.waitForTimeout(250);await (await p.$('#psvg')).screenshot({path:`${tag}_f${f+1}.png`})}
console.error(errs);await b.close()})();
