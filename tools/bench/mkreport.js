const fs=require('fs');const M=require('./metrics.js'),Rn=require('./render.js');
const out=JSON.parse(fs.readFileSync('bench/out.json')),cmp=JSON.parse(fs.readFileSync('bench/out_cmp.json'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const CITY={chi:'Chicago, IL',opk:'Oak Park, IL',evn:'Evanston, IL',bwn:'Berwyn, IL',npv:'Naperville, IL',cmi:'Champaign, IL',spi:'Springfield, IL',kc:'Kansas City, MO',den:'Denver, CO',aus:'Austin, TX',phx:'Phoenix, AZ',sea:'Seattle, WA',atl:'Atlanta, GA',bos:'Boston, MA',phl:'Philadelphia, PA',nola:'New Orleans, LA',la:'Los Angeles, CA',msp:'Minneapolis, MN'};
const STY=JSON.parse(fs.readFileSync('/home/claude/arlo/styles.json')).styles;
const pDoors=P=>[P.entries.map(e=>{const a=e.at,k=e.kind==='front'?'front':e.side==='rear'?'rear':'side';return e.side==='front'?{x1:a-1.5,y1:P.D,x2:a+1.5,y2:P.D,kind:k}:e.side==='rear'?{x1:a-1.5,y1:0,x2:a+1.5,y2:0,kind:k}:e.side==='right'?{x1:P.W,y1:a-1.5,x2:P.W,y2:a+1.5,kind:k}:{x1:0,y1:a-1.5,x2:0,y2:a+1.5,kind:k}})];
const ownStyle=o=>{const pr=M.P.find(q=>q.id===o.prec);return pr&&pr.style===o.style};
const sc=4.2;
const cards=out.map((o,i)=>{const c=cmp[i],pr=M.P.find(q=>q.id===o.prec),gf=M.fromGen(o.gen);const nw=c.f.filter(x=>!x.startsWith('(as in')),inh=c.f.filter(x=>x.startsWith('(as in')).map(x=>x.replace('(as in the real plan) ',''));
 const st=STY[o.style]?STY[o.style].name:o.style;const gap=!ownStyle(o);
 const verdict=nw.length?'bad':gap?'gap':'ok';
 return `<article class="case ${verdict}" id="c${o.i}"><header><span class="n">${o.i}</span><div><h3>${esc(CITY[o.city]||o.city)} · ${o.W} × ${o.D} ft lot</h3><p>Style: ${o.styleAsk==='auto'?'Auto → '+esc(st):esc(st)}${o.add.length?' · added '+esc(o.add.join(', ').toLowerCase()):''} · ${c.fl} floor${c.fl>1?'s':''}, ${c.sf.toLocaleString()} sf, ${c.beds} bed / ${c.baths} bath</p></div><span class="tag ${verdict}">${verdict==='bad'?nw.length+' problem'+(nw.length>1?'s':''):verdict==='gap'?'No '+esc(st)+' precedent yet':'Matches the real plan'}</span></header>
 <div class="row"><figure class="mass"><img src="m/m${o.i}.jpg" alt="ARLO mass for case ${o.i}"><figcaption>ARLO mass</figcaption></figure>
 <div class="plans"><div class="lab o">ARLO plan · ${o.w.toFixed(0)} × ${o.d.toFixed(0)} ft</div><div class="fl">${Rn.planHTML(gf,o.w,o.d,sc,o.gen.map(f=>f.doors))}</div></div>
 <div class="plans real"><div class="lab">Real: <a href="${esc(pr.url)}" target="_blank" rel="noopener">${esc(pr.name)}</a> · ${pr.plan.W} × ${pr.plan.D} ft · ${pr.kind==='measured'?'measured':'documented type'}</div><div class="fl">${Rn.planHTML(M.fromPrec(pr.plan),pr.plan.W,pr.plan.D,sc,pDoors(pr.plan))}</div></div></div>
 ${nw.length||inh.length||gap?`<ul class="notes">${nw.map(x=>`<li class="b">${esc(x.replace('rule: ',''))}</li>`).join('')}${gap?`<li class="g">No ${esc(st)} plan is in the library, so ARLO used the closest relative (${esc(pr.name)}). The plan is real; the style match is not.</li>`:''}${inh.map(x=>`<li class="i">Same as the real house: ${esc(x)}</li>`).join('')}</ul>`:''}</article>`}).join('\n');
const nNew=cmp.filter(r=>!r.hard).length,nGap=out.filter((o,i)=>!ownStyle(o)&&!cmp[i].hard).length,good=out.filter((o,i)=>!cmp[i].hard&&ownStyle(o)).length;
let h=fs.readFileSync('report_tpl.html','utf8').replace('{{CARDS}}',cards).replace('{{GOOD}}',good).replace('{{NEW}}',20-nNew).replace('{{GAP}}',nGap);
fs.writeFileSync('report/index.html',h);console.log({good,bad:20-nNew,gap:nGap});
