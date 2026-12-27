// Takes a floor off many houses and checks that what is left stays as it was.
//   node bench/floors.js [part 0-1]      (from tools/, NODE_PATH = global node_modules)
// 2 floors to 1: the plan breaks no rule and the outside walls stay about as wide; a ground floor 27 ft wide or more keeps at least 40% of its room area (a narrower one has no room for bedrooms beside the hall, so it is drawn again).
// 3 floors to 2: the house breaks no more rules than before and keeps its size; from 26 ft wide the ground floor stays as it was.
const { chromium } = require('playwright'), path = require('path');
const LOTS = [[50, 125], [37, 125], [40, 132], [45, 100], [34, 200], [25, 125], [30, 125], [60, 90], [70, 150], [33, 125], [36, 100], [27, 109]];
(async () => {
  const part = process.argv[2], b = await chromium.launch(), bad = []; let n = 0;
  const one = async ([W, D], pre) => {
    const p = await b.newPage({ viewport: { width: 1400, height: 800 } }), er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '#arlotest');
    await p.evaluate(([W, D]) => { __A.reset('chi', 'sf'); Object.assign(__A.S, { W, D }); __A.rear(); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }, [W, D]); await p.reload(); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#bFlat'); await p.click('#openplan'); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#stepsP [data-st="2"]').click()); await p.waitForTimeout(200);
    const say = t => p.evaluate(t => { document.getElementById('min').value = t; document.getElementById('mform').requestSubmit() }, t), get = () => p.evaluate(() => { const P = __A.S.plan; return { w: P.w, d: P.d, bad: __A.bad(), gen: P.gen.map(g => g.rooms.map(r => ({ t: r.type, p: r.parts }))) } });
    if (pre) await say(pre); const A = await get(); if (A.gen.length < 2) { await p.close(); return } await say('remove the top floor'); const B = await get(), n0 = A.gen.length;
    const at = (G, x, y) => { for (const r of G) for (const q of r.p) if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return /* the powder room that becomes the full bath of a one-story house is still that room */ r.t === 'Powder room' ? 'Bathroom' : r.t }, kept = m => { let s = 0, k = 0; for (let x = .5; x < A.w; x++)for (let y = .5; y < A.d; y++) { const t = at(A.gen[0], x, y); if (!t || /^(Hall|Closet|Stair|Entry|Foyer|Vestibule|Landing|Mudroom)$/.test(t)) continue; k++; if (at(B.gen[0], m ? B.w - x : x, B.d - A.d + y) === t) s++ } return s / k }, k = Math.max(kept(0), kept(1));
    const say2 = x => bad.push(`${W}x${D} ${n0} floors, ${A.w}x${A.d} to ${B.w}x${B.d}, kept ${Math.round(k * 100)}%: ${x}`); n++; console.log(`${W}x${D} ${n0} to ${B.gen.length} floors, ${A.w}x${A.d} to ${B.w}x${B.d}, kept ${Math.round(k * 100)}%, faults ${A.bad.length} to ${B.bad.length}`);
    if (B.gen.length !== n0 - 1) say2('no floor came off'); if (Math.abs(B.w - A.w) > 1.1) say2('the width changed'); if (n0 === 2) { if (B.bad.length) say2('breaks a rule: ' + B.bad[0]); if (A.w >= 27 && k < .4) say2('the ground floor changed too much') }
    if (n0 === 3) { if (B.bad.length > A.bad.length) say2('breaks a rule: ' + B.bad[0]); if (Math.abs(B.d - A.d) > .1) say2('the depth changed'); if (A.w >= 26 && k < .97) say2('the ground floor changed') } if (er.length) say2('script error ' + er[0]); await p.close();
  };
  const Q = LOTS.flatMap(l => [[l, ''], [l, 'make it 3 stories']]).filter((_, i) => part === undefined || (i >> 1) % 2 === +part); await Promise.all([0, 1].map(async () => { while (Q.length) await one(...Q.shift()) }));
  console.log(`${n} floors taken off, problems: ${bad.length}`); bad.forEach(x => console.log('   - ' + x)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
