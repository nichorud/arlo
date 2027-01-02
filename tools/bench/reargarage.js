// A garage attached at the rear (S.gt 'rear'): on lots of several sizes, with and without an alley, it stands behind the house and inside the lot,
// touches the back wall (or stands back behind a link when a room would lose its window), no ground-floor window looks into it, and no rule breaks.
// node bench/reargarage.js   (from tools/)
const {chromium}=require('playwright'),path=require('path'),APP=process.env.APP||path.join(__dirname,'../../index.html');
const LOTS=[['chi',25,125],['chi',37,125],['chi',50,150],['npv',50,120],['npv',70,150],['npv',100,200]];
const ASK=['3 bedroom two story house with an attached garage on the rear','3 bedroom ranch with a rear attached garage'];
(async()=>{const bad=[];let n=0,built=0,linked=0;
 for(const [c,W,D] of LOTS)for(const a of ASK){const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:800}}),er=[];p.on('pageerror',e=>er.push(e.message));await p.route(/^https?:/,r=>r.abort());
  await p.goto('file://'+APP+'#arlotest');await p.evaluate(([c,W,D])=>{__A.reset(c,'sf');Object.assign(__A.S,{W,D});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[c,W,D]);await p.reload();await p.waitForTimeout(300);
  await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('bFlat').click();document.getElementById('openplan').click()});await p.waitForSelector('#dtext',{state:'visible',timeout:20000});await p.fill('#dtext',a);await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:120000});await p.waitForTimeout(800);
  const q=await p.evaluate(()=>{const o=__A.calc(),S=__A.S,m=o.b.find(q=>q.main),g=o.b.find(q=>q.back),l=o.b.find(q=>q.bz),pl=S.plan,said=[...document.querySelectorAll('#mlog .ai')].map(e=>e.textContent).join(' ');
   let dark=0;if(g&&!l)(pl.gen[0].wins||[]).forEach(w=>{if(!w.vert&&Math.abs(w.y1)<.3&&Math.max(w.x1,w.x2)>g.x-m.x+.1&&Math.min(w.x1,w.x2)<g.x+g.w-m.x-.1)dark++});
   return{gt:S.gt,said,warn:o.warn.join(' '),bad:__A.bad(),dark,W:S.W,m:[m.x,m.y,m.w,m.d],g:g&&[g.x,g.y,g.w,g.d,g.door],l:!!l}});
  n++;const w=c+' '+W+'x'+D+' | '+a,e=t=>bad.push(w+' | '+t);er.forEach(e);
  if(q.g){built++;if(q.l)linked++;const [gx,gy,gw,gd]=q.g,[mx,my]=q.m;if(gx<0||gx+gw>q.W+.01||gy<2.9)e('garage outside the lot '+q.g);if(Math.abs(gy+gd+(q.l?6:0)-my)>.05)e('garage does not meet the back of the house');if(q.dark)e(q.dark+' window(s) into the garage');}
  else if(!/attached at the rear|Not enough depth|garage/i.test(q.said+q.warn))e('no garage and nothing said: '+q.said.slice(0,120));
  if(q.bad.length)e('rules: '+JSON.stringify(q.bad).slice(0,140));
  console.log(w,'->',q.g?'built'+(q.l?' (link)':'')+' door '+q.g[4]:'not built',q.gt);await b.close()}
 bad.forEach(x=>console.log('  '+x));console.log(n+' houses, '+built+' with a rear garage ('+linked+' behind a link), '+bad.length+' problems');process.exit(bad.length?1:0)})();
