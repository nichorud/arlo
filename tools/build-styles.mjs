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
  if (v.startsWith('[') && v.endsWith(']')) return v.slice(1, -1).split(',').map(scalar).filter(x => x !== null);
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

const idx = path.join(root, 'index.html');
const html = fs.readFileSync(idx, 'utf8');
const re = /\/\*STYLES:BEGIN\*\/[\s\S]*?\/\*STYLES:END\*\//;
if (!re.test(html)) { console.error('index.html has no /*STYLES:BEGIN*/ … /*STYLES:END*/ block'); process.exit(1); }
fs.writeFileSync(idx, html.replace(re, `/*STYLES:BEGIN*/const STYLE_DATA=${JSON.stringify(sorted)};/*STYLES:END*/`));
console.log(`Built ${Object.keys(styles).length} styles → styles.json and index.html`);
if (problems.length) process.exitCode = 1;
