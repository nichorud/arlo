// Reads the style notes in vault/Styles, writes styles.json and refreshes the
// embedded copy inside index.html (between /*STYLES:BEGIN*/ and /*STYLES:END*/).
// Usage: node tools/build-styles.mjs        (no dependencies)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(root, 'vault', 'Styles');

const scalar = v => {
  v = v.trim();
  if (v === '') return null;
  if (/^".*"$/.test(v) || /^'.*'$/.test(v)) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return +v;
  if (v.startsWith('[') && v.endsWith(']')) return (v.slice(1, -1).match(/(?:"[^"]*"|'[^']*'|[^,])+/g) || []).map(x => scalar(x.trim())).filter(x => x !== null);
  if (v.startsWith('{') && v.endsWith('}')) {
    const o = {};
    v.slice(1, -1).split(',').forEach(p => { const i = p.indexOf(':'); if (i > 0) o[p.slice(0, i).trim()] = scalar(p.slice(i + 1)); });
    return o;
  }
  return v;
};
const stripComment = v => { let q = null; for (let i = 0; i < v.length; i++) { const c = v[i]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '#' && (i === 0 || /\s/.test(v[i - 1]))) return v.slice(0, i); } return v; };

const parse = txt => {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const o = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1 || /^\s/.test(line)) continue;
    o[line.slice(0, i).trim()] = scalar(stripComment(line.slice(i + 1)));
  }
  return o;
};

const required = ['id', 'name', 'roof', 'first_floor_raise_ft', 'floor_to_floor_ft', 'front_bays', 'window_w_ft', 'window_h_ft', 'door'];
const styles = {}, problems = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
  const d = parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (!d || d.type !== 'style') continue;
  const miss = required.filter(k => d[k] === null || d[k] === undefined);
  if (miss.length) { problems.push(`${f}: missing ${miss.join(', ')}`); continue; }
  if (!['hip', 'gable', 'flat'].includes(d.roof)) problems.push(`${f}: roof must be hip, gable or flat`);
  const body = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^---[\s\S]*?\n---/, '');
  const para = body.split(/\r?\n\s*\r?\n/).map(x => x.trim()).find(x => x && !x.startsWith('#') && !x.startsWith('**'));
  if (para) d.summary = para.replace(/\s+/g, ' ').replace(/\s*\(sourced:[^)]*\)/g, '').trim();
  delete d.tags; delete d.type;
  d.note = 'vault/Styles/' + f;
  styles[d.id] = d;
}
if (problems.length) { console.error('Problems:\n- ' + problems.join('\n- ')); }
const sorted = Object.fromEntries(Object.entries(styles).sort((a, b) => (a[1].order ?? 99) - (b[1].order ?? 99)));
const out = { generated: new Date().toISOString(), state: 'IL', styles: sorted };
fs.writeFileSync(path.join(root, 'styles.json'), JSON.stringify(out, null, 2) + '\n');

// ---------- precedents ----------
const pdir = path.join(root, 'vault', 'Precedents');
const precs = [];
for (const f of fs.readdirSync(pdir).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort()) {
  const txt = fs.readFileSync(path.join(pdir, f), 'utf8');
  const d = parse(txt);
  if (!d || d.type !== 'precedent') continue;
  const m = txt.match(/```arlo-plan\s*\n([\s\S]*?)\n```/);
  if (!m) { problems.push(`${f}: no arlo-plan block`); continue; }
  let plan; try { plan = JSON.parse(m[1]); } catch (e) { problems.push(`${f}: bad arlo-plan JSON (${e.message})`); continue; }
  const body = txt.replace(/^---[\s\S]*?\n---/, '');
  const para = body.split(/\r?\n\s*\r?\n/).map(x => x.trim()).find(x => x && !x.startsWith('#') && !x.startsWith('**') && !x.startsWith('-'));
  precs.push({ id: d.id, name: d.name, kind: d.kind, style: d.style, era: d.era, region: d.region, stories: d.stories, basement: d.basement, source: d.source, url: d.url, note: para || '', file: 'vault/Precedents/' + f, plan });
}
fs.writeFileSync(path.join(root, 'precedents.json'), JSON.stringify({ generated: new Date().toISOString(), precedents: precs }, null, 1) + '\n');

// ---------- rules measured from the precedents ----------
const pct = (n, t) => t ? Math.round(n / t * 100) + '%' : '–';
const ctr = r => [r.x + r.w / 2, r.y + r.h / 2];
let second = 0, kitRear = 0, kitN = 0, livFront = 0, livN = 0, bedSide = 0, bedN = 0, svcByKit = 0, svcN = 0;
const gar = {}, eraGar = {};
for (const p of precs) {
  const P = p.plan, f1 = P.floors[0];
  if (P.entries.some(e => e.kind !== 'front')) second++;
  const k = f1.find(r => r.t === 'Kitchen'); if (k) { kitN++; if (ctr(k)[1] < P.D * 0.5) kitRear++; }
  const l = f1.find(r => r.t === 'Living room'); if (l) { livN++; if (ctr(l)[1] > P.D * 0.5) livFront++; }
  const beds = f1.filter(r => /bedroom/i.test(r.t)); if (beds.length >= 2) { bedN++; const xs = beds.map(b => ctr(b)[0]); if (xs.every(x => x < P.W / 2) || xs.every(x => x > P.W / 2)) bedSide++; }
  const svc = f1.find(r => r.t === 'Mudroom'); if (svc && k) { svcN++; const a = ctr(svc), b = ctr(k); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 16) svcByKit++; }
  gar[P.garage] = (gar[P.garage] || 0) + 1; const dec = Math.floor(p.era / 10) * 10 + 's'; (eraGar[dec] = eraGar[dec] || {})[P.garage] = ((eraGar[dec] || {})[P.garage] || 0) + 1;
}
const rules = `---
type: analysis
generated: ${new Date().toISOString().slice(0, 10)}
tags: [rules, generated]
---
# Rules measured from the precedents

Generated by \`tools/build-styles.mjs\` from the ${precs.length} notes in this folder (${precs.filter(p => p.kind === 'measured').length} measured plans, ${precs.filter(p => p.kind !== 'measured').length} documented types). Do not edit by hand: change a precedent note and rebuild.

| Rule | Share of precedents |
|---|---|
| Has a second entrance (rear, side or grade entry) | ${pct(second, precs.length)} |
| Kitchen in the rear half | ${pct(kitRear, kitN)} of ${kitN} |
| Living room in the front half | ${pct(livFront, livN)} of ${livN} |
| First-floor bedrooms grouped on one side | ${pct(bedSide, bedN)} of ${bedN} |
| Service/grade entry within 16 ft of the kitchen | ${pct(svcByKit, svcN)} of ${svcN} |

## Garages by decade
${Object.entries(eraGar).sort().map(([d, g]) => `- **${d}:** ${Object.entries(g).map(([k, n]) => `${k} ${n}`).join(', ')}`).join('\n')}

## What ARLO does with this
- Every plan gets a service entrance off the kitchen or mudroom, on the rear when it can, otherwise the side.
- Living rooms start at the front and kitchens at the rear when bubbles come from a precedent.
- Garage: detached at the rear when there is an alley; attached or through a breezeway on wider suburban lots; none when neither fits.
`;
fs.writeFileSync(path.join(pdir, '_Rules from precedents.md'), rules);

const idx = path.join(root, 'index.html');
const html = fs.readFileSync(idx, 'utf8');
const re = /\/\*STYLES:BEGIN\*\/[\s\S]*?\/\*STYLES:END\*\//;
if (!re.test(html)) { console.error('index.html has no /*STYLES:BEGIN*/ … /*STYLES:END*/ block'); process.exit(1); }
let out2 = html.replace(re, `/*STYLES:BEGIN*/const STYLE_DATA=${JSON.stringify(sorted)};/*STYLES:END*/`);
const re2 = /\/\*PREC:BEGIN\*\/[\s\S]*?\/\*PREC:END\*\//;
if (re2.test(out2)) out2 = out2.replace(re2, `/*PREC:BEGIN*/const PREC_DATA=${JSON.stringify(precs)};/*PREC:END*/`);
else problems.push('index.html has no /*PREC:BEGIN*/ … /*PREC:END*/ block');
fs.writeFileSync(idx, out2);
console.log(`Built ${Object.keys(styles).length} styles and ${precs.length} precedents → styles.json, precedents.json, index.html`);
if (problems.length) process.exitCode = 1;
