// Measures of a floor plan, and the real precedents to compare with. The rules themselves are in rules.js.
const fs=require('fs'),path=require('path');let P=JSON.parse(fs.readFileSync(path.join(__dirname,'../../precedents.json')));P=P.precedents||P;const M=module.exports=require('./rules.js')(P),{real,R,TR}=M;
if(require.main===module){console.log('real unreached:',real.filter(r=>r.unreached.length).length,'/',real.length,' real skinny baths:',real.filter(r=>r.bathBad.length).map(r=>r.id+':'+r.bathBad).join('; '));console.log(JSON.stringify(R,null,0));console.log(JSON.stringify(TR))}
