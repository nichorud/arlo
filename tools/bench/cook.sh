#!/bin/bash
# Every different lot size among the real Cook County parcels (397), planned in four parts at once and checked against every rule. About two minutes.
cd "$(dirname "$0")/.." || exit 1
export NODE_PATH=${NODE_PATH:-$(npm root -g)}; t=$(mktemp -d)
node -e "const fs=require('fs'),m=new Map();JSON.parse(fs.readFileSync('bench/parcels.json')).forEach(q=>{const k=Math.round(q.w)+'x'+Math.round(q.d);if(!m.has(k))m.set(k,q)});const u=[...m.values()];for(let k=0;k<4;k++)fs.writeFileSync('$t/p'+k+'.json',JSON.stringify(u.filter((_,i)=>i%4===k)))"
for k in 0 1 2 3; do PARCELS=$t/p$k.json COOK_OUT=$t/o$k.json node bench/cook.js > "$t/l$k.txt" 2>&1 & done; wait
node -e "$(cat <<'J'
const fs=require('fs'),d=process.argv[1];const r=[0,1,2,3].flatMap(k=>JSON.parse(fs.readFileSync(d+'/o'+k+'.json')));const K={};let n=0;r.forEach(x=>{const u=[...new Set(x.none?['no plan']:x.iss)];if(u.some(s=>!/^note/.test(s)))n++;u.forEach(s=>(K[s]=K[s]||[]).push(Math.round(x.lw)+'x'+Math.round(x.ld)))});console.log(r.length,'lots, with faults',n);Object.entries(K).sort((a,b)=>b[1].length-a[1].length).slice(0,40).forEach(([k,v])=>console.log(v.length,k.slice(0,150),'|',v.slice(0,6).join(' ')));process.exit(n?1:0)
J
)" "$t"
