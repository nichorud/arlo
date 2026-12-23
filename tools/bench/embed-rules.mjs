// Copies the plan rules (rules.js) into index.html between the PLANRULES markers. Run after changing rules.js.
import {readFileSync as R,writeFileSync as W} from 'node:fs';import {dirname,join} from 'node:path';import {fileURLToPath as U} from 'node:url';
const d=dirname(U(import.meta.url)),p=join(d,'../../index.html');let h=R(p,'utf8');const a='/*PLANRULES:BEGIN*/',b='/*PLANRULES:END*/',i=h.indexOf(a),j=h.indexOf(b);if(i<0||j<0)throw new Error('marker missing');
h=h.slice(0,i+a.length)+'\n'+R(join(d,'rules.js'),'utf8').replace(/\nif\(typeof module[^\n]*\n/,'\n')+h.slice(j);W(p,h);console.log('rules embedded');
