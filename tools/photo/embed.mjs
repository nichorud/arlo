// Puts the photo reader into index.html: net.js between the PHOTONET markers, model.json into <script id="phnet"> and form.json into <script id="phform">. Run after retraining.
import {readFileSync as R,writeFileSync as W} from 'node:fs';import {dirname,join} from 'node:path';import {fileURLToPath as U} from 'node:url';
const d=dirname(U(import.meta.url)),p=join(d,'../../index.html');let h=R(p,'utf8');const n=h.length;
const put=(a,b,t)=>{const i=h.indexOf(a),j=h.indexOf(b,i+a.length);if(i<0||j<0)throw new Error('marker missing: '+a);h=h.slice(0,i+a.length)+t+h.slice(j)};
put('/*PHOTONET:BEGIN*/','/*PHOTONET:END*/','\n'+R(join(d,'net.js'),'utf8'));put('/*PHOTOEYE:BEGIN*/','/*PHOTOEYE:END*/','\n'+R(join(d,'eye.js'),'utf8'));put('<script type="text/plain" id="phnet">','</script>',R(join(d,'model.json'),'utf8'));
put('<script type="text/plain" id="phform">','</script>',R(join(d,'form.json'),'utf8'));
W(p,h);console.log('index.html',n,'->',h.length);
