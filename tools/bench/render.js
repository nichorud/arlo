// renderings: they stand on the drawings page, finish, are not blank, and leave the house as it was; also without hdri.js
// usage: node bench/render.js   (software graphics, so the pictures are tiny)
const {chromium}=require('playwright'),path=require('path');
const URL_='file://'+path.resolve(__dirname,'../../index.html')+'#arlotest';
const CASES=[['3 bedroom craftsman with a garage','day',false],['modern flat roof house with 2 bedrooms','dusk',false],['brick colonial, 4 bedrooms','gold',true],['3 bedroom craftsman with a garage','day',false,true]];
// a card that cannot blend into 32-bit float pictures (many phones): such a draw is refused and adds nothing
const PHONE=()=>{const G=WebGL2RenderingContext.prototype,E=G.enable,D=G.disable,A=G.drawArrays,X=G.getExtension,F=G.bindFramebuffer,on=new WeakMap(),fb=new WeakMap();
 G.getExtension=function(n){return n==='EXT_float_blend'?null:X.call(this,n)};G.enable=function(c){if(c===this.BLEND)on.set(this,true);E.call(this,c)};G.disable=function(c){if(c===this.BLEND)on.set(this,false);D.call(this,c)};
 G.bindFramebuffer=function(t,f){fb.set(this,f);F.call(this,t,f)};G.drawArrays=function(...a){if(on.get(this)&&fb.get(this))return;A.apply(this,a)}};
(async()=>{const b=await chromium.launch();let bad=0;const fail=(c,m)=>{bad++;console.log(c,m)};
for(const [text,light,noSky,phone] of CASES){const p=await b.newPage({viewport:{width:1440,height:900}}),E=[];p.on('pageerror',e=>E.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load resource/.test(m.text())&&E.push(m.text()));
 if(phone)await p.addInitScript(PHONE);await p.route(/^https?:/,r=>r.abort());if(noSky)await p.route(/hdri\.js$/,r=>r.abort());
 await p.goto(URL_);await p.evaluate(()=>{__A.reset('npv','sf');Object.assign(__A.S,{W:60,D:140});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))});await p.reload();
 await p.waitForTimeout(300);await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('bFlat').click();document.getElementById('openplan').click()});
 await p.waitForSelector('#dtext',{state:'visible',timeout:60000});await p.fill('#dtext',text);await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:300000});await p.waitForTimeout(1000);
 const before=await p.evaluate(()=>JSON.stringify(__A.S));
 await p.evaluate(light=>{RENDER.size=[150,100];RENDER.max=2;RENDER.light=light;document.getElementById('dwg2').click()},light);
 await p.waitForSelector('.rnds',{timeout:120000});await p.click('#dwren');
 for(const v of ['street','corner','above']){await p.evaluate(v=>document.querySelector(`[data-view="${v}"]`).scrollIntoView(),v);
  const t=await(await p.waitForFunction(v=>{const t=document.querySelector(`[data-view="${v}"] .rstate`).textContent;return(t==='Done'||/could not/.test(t))&&t},v,{timeout:420000,polling:1000}).catch(()=>null))?.jsonValue();
  if(t!=='Done'){fail(text,v+' did not finish: '+t);break}
  const d=await p.evaluate(v=>{const c=document.querySelector(`[data-view="${v}"] canvas`),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0,q=0,n=a.length/4;for(let i=0;i<a.length;i+=4){const l=(a[i]+a[i+1]+a[i+2])/3;s+=l;q+=l*l}return{mean:s/n,sd:Math.sqrt(q/n-(s/n)**2),dl:!document.querySelector(`[data-view="${v}"] button`).disabled}},v);
  if(d.sd<12||d.mean<8||d.mean>235)fail(text,v+' looks blank '+JSON.stringify(d));if(!d.dl)fail(text,v+' cannot be downloaded')}
 const got=await p.evaluate(()=>!!window.ARLO_HDRI);if(got===noSky)fail(text,'hdri.js loaded: '+got);
 const after=await p.evaluate(()=>JSON.stringify(__A.S));if(after!==before)fail(text,'the house changed');
 E.slice(0,4).forEach(e=>fail(text,e));await p.close()}
/* the pictures are drawn behind the house screen, so they are there when the drawings page opens */
{const p=await b.newPage({viewport:{width:1440,height:900}}),E=[];p.on('pageerror',e=>E.push(e.message));await p.route(/^https?:/,r=>r.abort());
 await p.goto(URL_);await p.evaluate(()=>{__A.reset('npv','sf');Object.assign(__A.S,{W:60,D:140});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))});await p.reload();
 await p.waitForTimeout(300);await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('bFlat').click();RENDER.size=[150,100];RENDER.max=2;window.__RA=1;document.getElementById('openplan').click()});
 await p.waitForSelector('#dtext',{state:'visible',timeout:60000});await p.fill('#dtext',CASES[0][0]);await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:300000});
 const done=()=>p.evaluate(()=>[...document.querySelectorAll('.rnds')].length?-1:0);
 await p.waitForTimeout(90000);
 const early=await done();if(early!==0)fail('ahead','the renderings are on a page already');
 await p.click('#dwg2');await p.waitForSelector('.rnds',{timeout:120000});
 const got=await p.evaluate(()=>[...document.querySelectorAll('.rnds .rstate')].map(n=>n.textContent));if(got.join()!=='Done,Done,Done')fail('ahead','not ready when the drawings page opens: '+got);
 E.slice(0,4).forEach(e=>fail('ahead',e));await p.close()}
console.log((CASES.length+1)*3+' renderings, '+bad+' problems');await b.close();process.exit(bad?1:0)})();
