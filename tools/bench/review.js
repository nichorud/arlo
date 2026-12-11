const fs=require('fs');const M=require('./metrics.js'),Rn=require('./render.js');
const out=JSON.parse(fs.readFileSync('bench/out.json')),cmp=JSON.parse(fs.readFileSync('bench/out_cmp.json'));
const pDoors=P=>[P.entries.map(e=>{const a=e.at,k=e.kind==='front'?'front':e.side==='rear'?'rear':'side';return e.side==='front'?{x1:a-1.5,y1:P.D,x2:a+1.5,y2:P.D,kind:k}:e.side==='rear'?{x1:a-1.5,y1:0,x2:a+1.5,y2:0,kind:k}:e.side==='right'?{x1:P.W,y1:a-1.5,x2:P.W,y2:a+1.5,kind:k}:{x1:0,y1:a-1.5,x2:0,y2:a+1.5,kind:k}})];
let h='<html><body style="font-family:Arial;margin:10px">';const sc=5;
out.forEach((o,i)=>{const c=cmp[i],pr=M.P.find(q=>q.id===o.prec);const gf=M.fromGen(o.gen);
 h+=`<div style="border-top:2px solid #333;padding:6px 0;display:flex;gap:30px;align-items:flex-start"><div style="width:260px;font-size:12px"><b>#${o.i} ${o.city} ${o.W}×${o.D} · ${o.styleAsk}${o.add.length?' +'+o.add:''}</b><br>→ ${o.style}, ${c.fl} fl, ${c.sf} sf, ${c.beds}bd/${c.baths}ba<br><span style="color:#b00">${c.f.join('<br>')}</span></div>
 <div><div style="font-size:11px;color:#ff6a1a">ARLO output ${o.w.toFixed(0)}×${o.d.toFixed(0)}</div><div style="display:flex;gap:6px">${Rn.planHTML(gf,o.w,o.d,sc,o.gen.map(f=>f.doors))}</div></div>
 <div><div style="font-size:11px">Real: ${pr.name} ${pr.plan.W}×${pr.plan.D}</div><div style="display:flex;gap:6px">${Rn.planHTML(M.fromPrec(pr.plan),pr.plan.W,pr.plan.D,sc,pDoors(pr.plan))}</div></div></div>`});
fs.writeFileSync('bench/review.html',h+'</body></html>');
