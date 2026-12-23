#!/bin/bash
# The whole benchmark in four parallel parts, merged into bench/out.json and compared. Run from anywhere.
cd "$(dirname "$0")/.." || exit 1
export NODE_PATH=${NODE_PATH:-$(npm root -g)}; t=$(mktemp -d); n=$(node -e "const s=require('fs').readFileSync('bench/bench.js','utf8');const a=s.indexOf('const CASES=')+12;console.log(eval(s.slice(a,s.indexOf('const only'))).length)")
for k in 0 1 2 3; do BENCH_OUT=$t/$k.json node bench/bench.js "$(seq -s, $((k+1)) 4 "$n")" > "$t/$k.log" 2>&1 & done; wait
node -e "const fs=require('fs'),o=[0,1,2,3].flatMap(k=>JSON.parse(fs.readFileSync('$t/'+k+'.json'))).sort((a,b)=>a.i-b.i);if(o.length!==$n)throw new Error('only '+o.length+' of $n cases ran');fs.writeFileSync('bench/out.json',JSON.stringify(o))" && node bench/compare.js | grep -v "OK$"
