#!/bin/bash
# names.sh : every name the page uses must exist. Finds typos that only crash when somebody gets to that line.
# Uses ESLint (fetched from npm into a temporary folder the first time; the app itself has no dependencies). APP=other.html checks another file.
APP=$(realpath "${APP:-$(dirname "$0")/../../index.html}"); T=${NAMES_DIR:-${TMPDIR:-/tmp}/arlo-names}; mkdir -p "$T" && cd "$T" || exit 1
[ -d node_modules/eslint ] && [ -d node_modules/globals ] || npm i --silent eslint@9 globals@15 >/dev/null 2>&1 || { echo "ESLint could not be fetched"; exit 1; }
W=$(mktemp -d ./run.XXXX)
APP="$APP" W="$W" node -e '
const fs=require("fs"),s=fs.readFileSync(process.env.APP,"utf8");let n=0;
for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))fs.writeFileSync(process.env.W+"/s"+n++ +".js","\n".repeat(s.slice(0,m.index).split("\n").length-1)+m[1]);
// names set on window by the page itself are fine
const own=[...new Set([...s.matchAll(/window\.([A-Za-z_]\w*)\s*=(?!=)/g)].map(m=>m[1]))].concat("L","exOn");
fs.writeFileSync(process.env.W+"/eslint.config.mjs","import g from \"globals\";export default[{languageOptions:{ecmaVersion:2024,sourceType:\"script\",globals:{...g.browser,"+own.map(k=>k+":\"writable\"").join(",")+"}},linterOptions:{reportUnusedDisableDirectives:\"off\"},rules:{\"no-undef\":\"error\",\"no-const-assign\":\"error\"}}]")'
npx eslint -c "$W/eslint.config.mjs" "$W"/s*.js -f json > "$W/o.json"
W="$W" node -e '
const r=JSON.parse(require("fs").readFileSync(process.env.W+"/o.json"));let n=0;r.forEach(f=>f.messages.forEach(m=>{n++;console.log("  - line "+m.line+":"+m.column+" "+m.message)}));
console.log(r.length+" scripts, "+n+" problems");process.exit(n||!r.length?1:0)'
R=$?; rm -r "$W"; exit $R
