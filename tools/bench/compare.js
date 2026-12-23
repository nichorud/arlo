const fs=require('fs');const M=require('./metrics.js');const out=JSON.parse(fs.readFileSync(process.argv[2]||'bench/out.json'));
const rows=out.map(M.check);
rows.forEach(r=>console.log(`#${r.i} ${r.city} ${r.W}ft ${r.ask}->${r.style} [${r.prec}] ${r.fl}fl ${r.sf}sf ${r.beds}bd/${r.baths}ba\n   - `+(r.f.join('\n   - ')||'OK')));
console.log('\nno new problems:',rows.filter(r=>!r.hard).length,'/',rows.length,' new problems:',rows.reduce((a,r)=>a+r.hard,0));console.log('clean:',rows.filter(r=>!r.f.length).length,'/',rows.length,' total issues:',rows.reduce((a,r)=>a+r.f.length,0));
fs.writeFileSync((process.argv[2]||'bench/out.json').replace('.json','_cmp.json'),JSON.stringify(rows));
