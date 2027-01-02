// Describes buildings of two and three homes on many lots and checks the plans, the code rules, the drawings and the chat.
//   node bench/multi.js [part 0-2]      (from tools/, NODE_PATH = global node_modules; SHOT=dir/ saves pictures)
// For every building: the homes asked for (or why not), a kitchen, a bath and a living room in each, stacked stairs with a
// legal rise and run, the yards, floor area and lot area per home, every sheet of drawings, and the OBJ model.
// Then: chat changes and undo, a look change that leaves the rooms alone, a larger building kept as a massing,
// a reload, and a share link opened in another browser.
const { chromium } = require('playwright'), path = require('path');
const FILE = 'file://' + path.resolve(__dirname, '../../index.html'), SHOT = process.env.SHOT;
// city, lot width and depth, words, homes expected (0: a plain answer why not), type expected
const CASES = [
  ['chi', 25, 125, 'brick two-flat, 2 bedrooms each', 2, 'two'],
  ['chi', 25, 125, 'greystone three-flat, 2 bedrooms and 1 bath each', 3, 'three'],
  ['chi', 30, 125, 'three flat with 3 bedrooms and 2 baths per unit', 3, 'three'],
  ['chi', 37.5, 125, 'stacked duplex, 3 bedrooms each', 2, 'dups'],
  ['chi', 50, 125, 'duplex side by side, 3 bedrooms each', 2, 'dup'],
  ['chi', 60, 120, 'two family craftsman duplex', 2, 'dup'],
  ['chi', 25, 100, 'a two-flat with 1 bedroom per unit', 2, 'two'],
  ['bos', 40, 100, 'three-decker zoned for 3 units', 3, 'decker'],
  ['bos', 40, 100, 'three-decker', 0],
  ['bos', 60, 100, 'three decker, 3 bedrooms each', 3, 'decker'],
  ['npv', 70, 140, 'side by side duplex, 2 bedrooms each', 2, 'dup'],
  ['npv', 50, 120, 'up and down duplex with 2 baths each', 2, 'dups'],
  ['chi', 25, 125, 'something for two families', 2, null],
  ['chi', 25, 125, 'three units', 3, null],
  ['evn', 33, 124, 'two flat', 2, 'two'],
  ['chi', 20, 80, 'two-flat', 0],
  ['chi', 125, 125, 'two-flat', 2, 'two'],
  ['chi', 25, 150, '3-flat with a garden unit and no back porch', 3, 'three']];
const CHAT = [['make it a three-flat', m => m.units === 3], ['3 bedrooms each', m => m.beds === 3], ['2 baths each', m => m.baths === 2], ['make it greystone', (m, s) => s === 'greystone'], ['paint the trim white', m => m.units === 3], ['no back porch', m => m.porch === 1], ['make the kitchen bigger', m => m.units === 3], ['how big are the units?', m => m.units === 3], ['make it a two-flat', m => m.units === 2]];
(async () => {
  const part = process.argv[2] == null ? null : +process.argv[2], b = await chromium.launch(), er = [], bad = []; bad.push = function (...a) { a.forEach(x => console.log('  ' + x)); return Array.prototype.push.apply(this, a) };/* said as found: a crash keeps them */
  let n = 0, made = 0, sheets = 0;
  const ok = (v, m) => { n++; if (!v) bad.push(m) };
  const open = async () => { const x = await b.newContext({ viewport: { width: 1440, height: 860 } }), p = await x.newPage(); p.setDefaultTimeout(90000); p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && er.push(m.text().slice(0, 200))); await p.route(/^https?:/, r => r.abort()); await p.goto(FILE + '#arlotest'); return p };
  let p = await open();
  const make = async ([city, W, D, text]) => {
    await p.evaluate(([c, W, D]) => { localStorage.clear(); __A.reset(c, 'mf'); Object.assign(__A.S, { W, D }); __A.rear(); __A.setSite({ kind: 'flat', rd: [], rdOk: 0 }); document.getElementById('start').hidden = true; __A.describe() }, [city, W, D]);
    await p.fill('#dtext', text); await p.click('#dgo'); await p.waitForFunction(() => !document.getElementById('desc').classList.contains('busy')); await p.waitForTimeout(150);
    return p.evaluate(() => ({ shown: document.getElementById('desc').hidden, said: document.getElementById('dmsg').textContent }));
  };
  const check = (at) => p.evaluate(() => {
    const S = __A.S, pl = S.plan, m = pl.mf, o = __A.calc(), z = __A.mfZone(m.zoned), out = [], main = o.b.find(q => q.main);
    out.push(...__A.bad());
    if (o.units !== m.units) out.push('the summary counts ' + o.units + ' homes, not ' + m.units);
    if (m.units > z.cap) out.push(m.units + ' homes where ' + z.cap + ' are allowed');
    for (let u = 1; u <= m.units; u++) { const R = pl.gen.flatMap(g => g.rooms.filter(r => r.unit === u)); for (const [nm, re] of [['kitchen', /^Kitchen$/], ['bath', /^(Bathroom|Primary bath)$/], ['living room', /^Living room$/]]) if (!R.some(r => re.test(r.type))) out.push('home ' + u + ' has no ' + nm); const beds = R.filter(r => /edroom/.test(r.type)).length; if (beds !== m.beds) out.push('home ' + u + ' has ' + beds + ' bedrooms, not ' + m.beds) }
    if (o.gfa > o.maxG + 1) out.push('floor area ratio over');
    const y = { front: S.D - main.y - main.d, left: main.x, right: S.W - main.x - main.w, rear: main.y };
    if (y.front < z.front - .05) out.push('front yard ' + y.front.toFixed(1)); if (y.rear < z.rear - .05) out.push('rear yard ' + y.rear.toFixed(1)); if (y.left < 2.95 || y.right < 2.95) out.push('side yard under 3 ft');
    if (o.h > S.ht + .5) out.push('height ' + o.h.toFixed(1) + ' over ' + S.ht);
    const doors = pl.gen[0].doors.filter(d => d.kind === 'front').length; if (doors !== (m.arr === 'side' ? 2 : 1)) out.push(doors + ' front doors');
    const obj = __A.buildOBJ(); if (/NaN|undefined|Infinity/.test(obj)) out.push('OBJ has a broken number'); for (const g of ['exterior_walls', 'windows', 'front_door']) if (!new RegExp('^[og] ' + g, 'm').test(obj)) out.push('OBJ has no ' + g);
    const M = DWG.model(), hb = M.hb; let sheets = 0;
    if (M.nF !== m.floors) out.push('drawings show ' + M.nF + ' floors, not ' + m.floors);
    for (const [id] of DWG.NAMES(pl.gen.length)) {
      let d; try { d = DWG.build(M, id) } catch (x) { out.push(id + ': ' + x.message); continue } sheets++;
      const s = DWG.svgOf(d).replace(/base64,[^"]*/, ''); if (/NaN|undefined|Infinity/.test(s)) out.push(id + ': broken numbers'); if (s.length < 6000) out.push(id + ': nearly empty');
      if (/^e-/.test(id)) { const v = id.slice(2);
        pl.gen.forEach((g, f) => (g.wins || []).forEach(w => { const on = v === 'front' ? !w.vert && Math.abs(w.y1 - pl.d) < .3 : v === 'rear' ? !w.vert && w.y1 < .3 : v === 'left' ? w.vert && w.x1 < .3 : w.vert && Math.abs(w.x1 - pl.w) < .3; if (!on || v === 'rear') return; /* the back porch stands before the rear wall */
          let hit = 0; for (let i = 1; i < 12; i++) for (let j = 1; j < 24; j++) { const t = i / 12, q = d.vw.s([hb.x + w.x1 + (w.x2 - w.x1) * t, hb.y + w.y1 + (w.y2 - w.y1) * t, M.zF + f * M.fl + j * M.fl / 25]); if (/^(windows|frosted_glass)$/.test(d.at(q[0], q[1]))) hit++ }
          if (!hit) out.push(id + ': a window of floor ' + (f + 1) + ' at ' + w.x1.toFixed(1) + ' does not show') }));
        /* every front door is on the front elevation */
        if (v === 'front') pl.gen[0].doors.filter(o => o.kind === 'front').forEach(w => { let hit = 0; for (let i = 1; i < 12; i++) for (let j = 1; j < 24; j++) { const q = d.vw.s([hb.x + w.x1 + (w.x2 - w.x1) * i / 12, hb.y + pl.d, M.zF + j * 6.6 / 24]); if (/^(front_door|doors|windows|porch.*|trim|railing.*)$/.test(d.at(q[0], q[1]))) hit++ } if (!hit) out.push(id + ': the front door at ' + w.x1.toFixed(1) + ' does not show') }) }
      if (/^s-/.test(id) && !d.room.length) out.push(id + ': no room is named');
    }
    if (M.nF > 1) { const s = DWG.stairCut(M); if (s) { if (s.rise * 12 > (m.units > 2 ? 7.02 : 7.76)) out.push('risers of ' + (s.rise * 12).toFixed(2) + ' in'); if (s.td * 12 < (m.units > 2 ? 10.95 : 9.99)) out.push('treads of ' + (s.td * 12).toFixed(2) + ' in'); if (s.head < 6.66) out.push('headroom ' + s.head.toFixed(2) + ' ft') } else out.push('no stair to cut') }
    return { out, sheets, type: m.type, units: m.units, style: S.style, w: pl.w, d: pl.d };
  });
  let i = 0;
  for (const c of CASES) {
    if (part != null && i % 3 !== part) { i++; continue } i++;
    const [city, W, D, text, units, type] = c, at = `${city} ${W}x${D} "${text}"`;
    try {
      const r = await make(c);
      if (!units) { ok(!r.shown && r.said.length > 20, at + ': should say why not, said "' + r.said + '"'); continue }
      ok(r.shown, at + ': nothing shown, "' + r.said + '"'); if (!r.shown) continue;
      const q = await check(at); made++; sheets += q.sheets;
      ok(q.units === units, at + ': ' + q.units + ' homes'); if (type) ok(q.type === type, at + ': drawn as ' + q.type);
      q.out.forEach(x => bad.push(at + ': ' + x)); n++;
      if (SHOT) await p.screenshot({ path: SHOT + 'm' + i + '.png' });
    } catch (x) { bad.push(at + ': ' + x.message.split('\n')[0]) }
  }
  if (part == null || part === 0) {
    const state = () => p.evaluate(() => ({ m: __A.S.plan.mf, s: __A.S.style, g: JSON.stringify(__A.S.plan.gen), bad: __A.bad(), obj: __A.buildOBJ() }));
    const say = async t => { await p.fill('#min', t); await p.click('#mform [type=submit]'); await p.waitForTimeout(350); return p.evaluate(() => [...document.querySelectorAll('#mlog .ai')].pop().textContent) };
    await make(['chi', 25, 125, 'two-flat, 2 bedrooms each']);
    for (const [t, test] of CHAT) { const a = await say(t), s = await state(); ok(test(s.m, s.s), `chat "${t}": ${a}`); ok(!s.bad.length, `chat "${t}": ${s.bad.join('; ')}`) }
    const A = await state(); await say('3 bedrooms each'); await say('undo'); const B = await state(); ok(A.g === B.g && A.obj === B.obj, 'undo does not bring the building back');
    await say('paint it red'); const C = await state(); ok(C.g === A.g, 'a color changed the rooms'); ok(C.obj !== undefined, 'no model');
    /* a reload, then a link in another browser. The first reload brings the ground the app keeps in place of the test's flat one, so models are compared from there on */
    const again = async () => { await p.reload(); await p.waitForTimeout(500); ok(await p.isVisible('#resume'), 'no way back to the building after a reload'); await p.click('#resume'); await p.waitForTimeout(600); return state() };
    const R1 = await again(); ok(R1.g === C.g && R1.s === C.s, 'the building changed over a reload'); const R = await again(); ok(R.g === R1.g && R.obj === R1.obj, 'the building changed over a second reload');
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await p.click('#vbtn'); await p.click('dialog.vers .vrow button:has-text("Copy link")'); await p.waitForTimeout(500);
    let link = await p.evaluate(() => navigator.clipboard.readText()).catch(() => ''); if (!/#h=/.test(link)) link = await p.inputValue('#vurl input').catch(() => '');
    ok(/#h=1\./.test(link), 'no share link'); await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    if (/#h=1\./.test(link)) { await p.context().close();/* one browser page at a time */ const q = await open(); await q.evaluate(c => { location.hash = 'arlotest&' + c }, link.split('#')[1]); await q.waitForTimeout(1500); const g = await q.evaluate(() => __A.S.plan && __A.S.plan.mf ? JSON.stringify(__A.S.plan.gen) : ''); ok(g === C.g, 'a share link does not open the same building'); await q.context().close(); p = await open() }
    /* larger buildings keep the massing they had */
    for (const [t, asked] of [['six-flat', 6], ['a row of townhouses', 0], ['courtyard apartment building', 0]]) { const r = await make(['chi', 100, 125, t]); const s = await p.evaluate(() => ({ plan: !!(__A.S.plan && __A.S.plan.mf), units: __A.calc().units, cap: __A.mfZone().cap, warn: __A.calc().warn.join(' | ') })); ok(r.shown && !s.plan && s.units > 2 && s.units <= s.cap && (!asked || s.units === Math.min(asked, s.cap)) && /Larger buildings stay a massing/.test(s.warn), `"${t}": ${JSON.stringify([r, s])}`) }
    /* and a house afterwards is a house */
    await p.evaluate(() => { localStorage.clear(); __A.reset('chi', 'sf'); Object.assign(__A.S, { W: 40, D: 125 }); __A.rear(); __A.setSite({ kind: 'flat', rd: [], rdOk: 0 }); __A.fromBrief('craftsman bungalow, 3 bedrooms') });
    ok(await p.evaluate(() => !__A.S.plan.mf && __A.calc().units === 1), 'a house after a building is not a single house');
  }
  er.forEach(e => bad.push('script error: ' + e));
  console.log(`multi: ${made} buildings, ${sheets} sheets, ${n} checks, ${bad.length} problems`); await b.close(); process.exit(bad.length ? 1 : 0)
})();
