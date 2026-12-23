#!/bin/bash
# Photo massing on all benchmark lots, four parts at once, then the benchmark's validator. Run from anywhere.
cd "$(dirname "$0")/.." || exit 1
export NODE_PATH=${NODE_PATH:-$(npm root -g)}; t=$(mktemp -d)
for k in 0 1 2 3; do node bench/mass.js $k 4 "$t/$k.json" & done; wait
node -e "const fs=require('fs'),o=[0,1,2,3].flatMap(k=>JSON.parse(fs.readFileSync('$t/'+k+'.json'))).sort((a,b)=>a.i-b.i);fs.writeFileSync('$t/all.json',JSON.stringify(o));const ok=o.filter(x=>x.ok),fl=ok.filter(x=>x.sfst===x.T.fl);console.log(o.length+' requests; new massing found for '+ok.length+', with the floors asked for '+fl.length+'; width within 4 ft '+ok.filter(x=>x.T.w&&Math.abs(x.w-x.T.w)<=4).length+'/'+ok.filter(x=>x.T.w).length+'; slowest '+Math.max(...o.map(x=>x.ms))+' ms, most tries '+Math.max(...o.map(x=>x.tries)));const g={};o.forEach(x=>{const k=x.styleAsk;g[k]=g[k]||[0,0];g[k][0]++;if(x.ok&&x.sfst===x.T.fl)g[k][1]++});console.log(g)"
node bench/compare.js "$t/all.json" | grep -v "OK$\|built as . story" > "${1:-$t/cmp.txt}"; echo "plans that break a rule: $(grep "^ *- " "${1:-$t/cmp.txt}" | grep -vc "built as . story")   (a 'built as 1 story' line only says that the style is usually taller)"
grep "^   - " "${1:-$t/cmp.txt}" | grep -v "built as . story\|(as in" | sort | uniq -c | sort -rn | head -20
cp "$t/all.json" bench/mass-out.json
