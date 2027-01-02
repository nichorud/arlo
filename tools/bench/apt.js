// Apartment buildings (shops below or not): fit and plan rules on many lots, then the screens, chat, drawings, OBJ and saved versions.
//   node bench/apt.js          (from tools/, NODE_PATH = global node_modules; SHOT=dir/ saves pictures)
const { chromium } = require('playwright'), path = require('path');
const FILE = 'file://' + path.resolve(__dirname, '../../index.html'), SHOT = process.env.SHOT;
const WIDTHS = [25, 30, 37.5, 40, 45, 50, 60, 75, 100, 125, 150], DEPTHS = [90, 100, 125, 150, 200];
const ASKS = [{ shop: 1 }, { shop: 0 }, { shop: 1, zone: 'B3-3' }, { shop: 0, zone: 'RM5' }, { shop: 1, zone: 'B3-5', beds: 0 }, { shop: 1, mix: [0, 1, 2], units: 12 }, { shop: 1, zone: 'B3-3', beds: 2, baths: 2 }, { shop: 1, zone: 'B3-3', elev: 1 }];
// city, width, depth, words, is a building expected
const CASES = [['chi', 100, 125, 'brick apartment building with shops on the ground floor, studios, 1 and 2 bedroom apartments', 1], ['chi', 30, 125, 'brick building with a shop and apartments above', 1], ['chi', 100, 150, 'greystone six-flat apartment building, no shops, 2 bedrooms', 1], ['npv', 75, 125, 'mixed use building, 8 apartments over shops', 1], ['chi', 75, 125, 'brick apartment building with shops, studios and 1 bedrooms', 1, n => n[0] > 0 && n[1] > 0], ['chi', 25, 125, 'apartment building', 0]];
const CHAT = [['20 apartments', m => m.units >= 10], ['zoned B3-3', m => m.code === 'B3-3' && m.units === 20], ['add studios', m => m.n[0] > 0], ['no shops', m => !m.shop], ['undo', m => m.shop === 1], ['white trim', (m, g, was) => g === was], ['add a porch', (m, g, was) => g === was], ['parking under the building', (m, g, was) => g === was], ['make it a two-flat', m => m.units === 2 && m.type === 'two'], ['undo', m => m.units >= 15 && m.type === 'apt']];
(async () => {
  const b = await chromium.launch(), er = [], bad = []; let n = 0;
  const ok = (v, m) => { n++; if (!v) { bad.push(m); console.log('  ' + m) } };
  const open = async () => { const x = await b.newContext({ viewport: { width: 1440, height: 860 } }), p = await x.newPage(); p.setDefaultTimeout(600000); p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && er.push(m.text().slice(0, 200))); await p.route(/^https?:/, r => r.abort()); await p.goto(FILE + '#arlotest'); return p };
  let p = await open();
  // the front is laid out on bays (vault/Multifamily/Facades.md): checked on every building of the grid
  await p.evaluate(() => { window.__facade = () => {
    const S = __A.S, P = S.plan, m = P.mf, G = P.gen, out = [], L = m.lines, D = P.d, front = g => g.wins.filter(w => !w.vert && Math.abs(w.y1 - D) < .1), mid = w => (w.x1 + w.x2) / 2, len = w => Math.abs(w.x2 - w.x1);
    const key = g => front(g).map(w => mid(w).toFixed(1) + ':' + len(w).toFixed(2)).sort().join(' '), up = G.slice(1);
    if (up.some(g => key(g) !== key(up[0]))) out.push('the floors of homes do not have the same front windows');
    if (m.lay === 'corr') { const C = L.slice(1).map((x, i) => (x + L[i]) / 2);
      up.forEach(g => front(g).forEach(w => { if (!C.some(c => Math.abs(c - mid(w)) < .1)) out.push('a window off the bay center at ' + mid(w).toFixed(1)); if (![6.5, 9.75].some(v => Math.abs(v - len(w)) < .02)) out.push('a front window ' + len(w).toFixed(2) + ' ft wide') }));
      L.slice(1).forEach((x, i) => { const w = x - L[i]; if (w < 10.9 || w > 21.3) out.push('a bay ' + w.toFixed(1) + ' ft wide') });
      const inBay = (a, b) => L.slice(1).some((x, i) => a >= L[i] - .05 && b <= x + .05);
      front(G[0]).forEach(w => { if (!inBay(Math.min(w.x1, w.x2), Math.max(w.x1, w.x2))) out.push('a ground window crosses a bay line') });
      G[0].doors.filter(d => d.kind === 'front').forEach(d => { if (!inBay(d.x1, d.x2)) out.push('a front door crosses a bay line') });
      G[0].rooms.filter(r => r.type === 'Shop' || r.type === 'Lobby').forEach(r => [Math.min(...r.parts.map(p => p.x)), Math.max(...r.parts.map(p => p.x + p.w))].forEach(x => { if (!L.some(l => Math.abs(l - x) < .1)) out.push('a ' + r.type + ' wall off the bay lines') }));
      for (const k of ['l', 'r']) if (m.street[k]) up.forEach(g => { if (!g.wins.some(w => w.vert && Math.abs(w.x1 - (k === 'l' ? 0 : P.w)) < .1)) out.push('a blank wall on a side street') }) }
    return [...new Set(out)] } });
  // 1. the grid: every lot gets a building that breaks no rule, or a reason
  const grid = await p.evaluate(([W, D, ASKS]) => {
    const out = [], big = [], top = []; let made = 0, no = 0, checks = 0;
    for (const city of ['chi', 'npv']) for (const w of W) for (const d of D) for (const a of ASKS) {
      __A.reset(city, 'mf'); Object.assign(__A.S, { W: w, D: d }); __A.rear(); __A.setSite({ kind: 'flat', rd: [], rdOk: 0 });
      const id = `${city} ${w}x${d} ${JSON.stringify(a)}`, facade = () => window.__facade(); let q; checks++;
      try { q = __A.apt(a) } catch (e) { out.push(id + ': ' + e.message); continue }
      if (q.no) { no++; if (q.no.length < 30 || !/\(.+\)/.test(q.no)) out.push(id + ': a refusal without its district: ' + q.no); continue }
      made++; q.bad.forEach(x => out.push(id + ': ' + x));
      /* leftover room: below the top floor, no common or storage room over 550 sf (one bay of a deep floor) */
      /* (a span of the top floor left without a home keeps its bays, so it may be the size of a home) */
      const low = q.big.filter(x => +/floor (\d+)/.exec(x)[1] < q.m.floors); if (low.length) big.push(id + ': ' + low[0]); low.forEach(x => { if (+/of (\d+)/.exec(x)[1] > 550) out.push(id + ': ' + x) });
      for (const x of q.big.filter(x => !low.includes(x))) top.push(+/of (\d+)/.exec(x)[1])
      checks++; facade(q).forEach(x => out.push(id + ': ' + x));
    }
    return { out, made, no, checks, big, top };
  }, [WIDTHS, DEPTHS, ASKS]);
  grid.out.slice(0, 40).forEach(x => ok(false, x)); n += grid.checks; console.log(`leftover rooms over 450 sf (none over 550 below the top floor): ${grid.big.length} buildings below the top floor, ${grid.top.length} rooms on a top floor, largest ${Math.max(0, ...grid.top)} sf`); if (process.env.BIG) console.log(grid.big.join('\n')); console.log(`grid: ${grid.made} buildings, ${grid.no} refusals, ${grid.out.length} problems`);
  // corner lots: a street on the side as well, left and right
  const corner = await p.evaluate(() => {
    const out = []; let made = 0;
    for (const city of ['chi', 'npv']) for (const W of [30, 50, 75, 125]) for (const shop of [0, 1]) for (const side of [0, 1]) {
      __A.reset(city, 'mf'); Object.assign(__A.S, { W, D: 125 }); __A.rear();
      const t = __A.tw, x = side ? W + 25 : -25, road = (p, q) => ({ p: [t(...p), t(...q)], name: 'T', cls: 'residential', w: 30 });
      __A.setSite({ kind: 'flat', rd: [road([-200, 150], [W + 200, 150]), road([x, -200], [x, 300])], rdOk: 1 });
      const id = `corner ${city} ${W} shop ${shop} ${side ? 'right' : 'left'}`, q = __A.apt({ shop });
      if (q.no) continue; made++; q.bad.forEach(e => out.push(id + ': ' + e));
      window.__facade().forEach(e => out.push(id + ': ' + e));
      const o = __A.calc(), m = o.b.find(b => b.main); if (m.x < -.05 || m.x + m.w > W + .05) out.push(id + ': over the lot line');
      if (m.x < o.xl - .05 || W - m.x - m.w < o.xr - .05) out.push(id + ': stands in a side yard, ' + [m.x, o.xl, W - m.x - m.w, o.xr]);
    }
    return { out, made };
  });
  corner.out.slice(0, 12).forEach(x => ok(false, x)); ok(corner.made > 8, 'corner lots: only ' + corner.made + ' buildings'); console.log(`corners: ${corner.made} buildings, ${corner.out.length} problems`);
  // 2. the screens
  const make = async ([city, W, D, text]) => {
    await p.evaluate(([c, W, D]) => { localStorage.clear(); __A.reset(c, 'mf'); Object.assign(__A.S, { W, D }); __A.rear(); __A.setSite({ kind: 'flat', rd: [], rdOk: 0 }); document.getElementById('start').hidden = true; __A.describe() }, [city, W, D]);
    await p.fill('#dtext', text); await p.click('#dgo'); await p.waitForFunction(() => !document.getElementById('desc').classList.contains('busy')); await p.waitForTimeout(300);
    return p.evaluate(() => ({ shown: document.getElementById('desc').hidden, said: document.getElementById('dmsg').textContent }));
  };
  let i = 0;
  for (const c of CASES) {
    const [city, W, D, text, want, mix] = c, at = `${city} ${W}x${D} "${text}"`; i++;
    const r = await make(c); if (!want) { ok(!r.shown && r.said.length > 20, at + ': should say why not'); continue }
    ok(r.shown, at + ': nothing shown, ' + r.said); if (!r.shown) continue;
    const q = await p.evaluate(() => {
      const out = [...__A.bad()], pl = __A.S.plan, m = pl.mf, o = __A.calc(), main = o.b.find(x => x.main);
      if (o.units !== m.units) out.push('summary counts ' + o.units + ', not ' + m.units);
      if (o.gfa > o.maxG + 1) out.push('floor area ratio over'); if (o.h > m.ht + .5) out.push('too high');
      if (__A.S.D - main.y - main.d < m.front - .05 || main.y < m.rear - .05) out.push('stands in a yard');
      const obj = __A.buildOBJ(); if (/NaN|undefined|Infinity/.test(obj)) out.push('OBJ has a broken number'); for (const g of ['exterior_walls', 'windows', 'front_door']) if (!new RegExp('^g ' + g, 'm').test(obj)) out.push('OBJ has no ' + g);
      const M = DWG.model(); if (M.nF !== m.floors) out.push('drawings show ' + M.nF + ' floors');
      for (const [id] of DWG.NAMES(pl.gen.length)) { try { const s = DWG.svgOf(DWG.build(M, id)).replace(/base64,[^"]*/, ''); if (/NaN|undefined|Infinity/.test(s)) out.push(id + ': broken numbers'); if (s.length < 6000) out.push(id + ': nearly empty') } catch (x) { out.push(id + ': ' + x.message) } }
      return out;
    });
    q.forEach(x => ok(false, at + ': ' + x)); n++;
    if (mix) { const N = await p.evaluate(() => __A.S.plan.mf.n); ok(mix(N), at + ': the mix asked for is not there, ' + N) }
    if (SHOT) await p.screenshot({ path: SHOT + 'apt' + i + '.png' });
  }
  // a style changes trim, sashes and materials, never a window: the glass stands in the same places under each
  await make(CASES[0]);
  const glass = () => p.evaluate(() => { const o = __A.buildOBJ(), V = []; let on = false, set = new Set(); for (const l of o.split('\n')) { if (l[0] === 'v' && l[1] === ' ') V.push(l.slice(2).split(' ').map(Number)); else if (l[0] === 'g') on = l === 'g windows'; else if (on && l[0] === 'f') l.slice(2).split(' ').forEach(i => { const v = V[parseInt(i) - 1]; set.add(Math.round(v[2] * 4) / 4) }) } const Z = [...set].sort((a, b) => a - b); /* the upper floors: the ground floor also has the glass of the doors, which is the style's */ return { z: Z.filter(v => v >= Z[0] + 10).join(), w: JSON.stringify(__A.S.plan.gen.map(g => g.wins)) } });
  const g0 = await glass();
  for (const t of ['make it a craftsman', 'make it a georgian colonial', 'make it modern', 'make it a chicago greystone']) { await p.fill('#min', t); await p.click('#mform [type=submit]'); await p.waitForTimeout(500); const g = await glass(); ok(g.w === g0.w, t + ': a window moved or changed size'); ok(g.z === g0.z, t + ': the sill or head height changed, ' + g.z + ' / ' + g0.z) }
  // 3. the chat, a reload and a share link
  const state = () => p.evaluate(() => ({ m: __A.S.plan.mf, g: JSON.stringify(__A.S.plan.gen), s: __A.S.style, bad: __A.bad() }));
  await make(CASES[0]); let before = '';
  for (const [t, test] of CHAT) { const was = (await state()).g; if (t === 'make it a two-flat') before = was; await p.fill('#min', t); await p.click('#mform [type=submit]'); await p.waitForTimeout(500); const s = await state(), a = await p.evaluate(() => [...document.querySelectorAll('#mlog .ai')].pop().textContent); ok(test(s.m, s.g, was), `chat "${t}": ${a}`); ok(!s.bad.length, `chat "${t}": ${s.bad.join('; ')}`); if (t === 'undo' && was && before) { ok(s.g === before, 'undo does not bring the building back'); before = '' } }
  const C = await state(); await p.reload(); await p.waitForTimeout(600); ok(await p.isVisible('#resume'), 'no way back after a reload'); await p.click('#resume'); await p.waitForTimeout(800); const R = await state(); ok(R.g === C.g && R.s === C.s, 'the building changed over a reload');
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await p.click('#vbtn'); await p.click('dialog.vers .vrow button:has-text("Copy link")'); await p.waitForTimeout(2000);
  let link = await p.evaluate(() => navigator.clipboard.readText()).catch(() => ''); if (!/#h=/.test(link)) link = await p.inputValue('#vurl input').catch(() => '');
  ok(/#h=1\./.test(link), 'no share link');
  if (/#h=1\./.test(link)) { await p.context().close(); const q = await open(); await q.evaluate(c => { location.hash = 'arlotest&' + c }, link.split('#')[1]); await q.waitForTimeout(2000); const g = await q.evaluate(() => __A.S.plan && __A.S.plan.mf ? JSON.stringify(__A.S.plan.gen) : ''); ok(g === C.g, 'a share link does not open the same building'); await q.context().close(); p = await open() }
  // and a house afterwards is a house with the town's own yards
  await p.evaluate(() => { localStorage.clear(); __A.reset('chi', 'sf'); Object.assign(__A.S, { W: 40, D: 125 }); __A.rear(); __A.setSite({ kind: 'flat', rd: [], rdOk: 0 }); __A.fromBrief('craftsman bungalow, 3 bedrooms') });
  ok(await p.evaluate(() => !__A.S.plan.mf && __A.calc().units === 1 && __A.S.fs > 0), 'a house after a building is not a single house');
  er.forEach(e => ok(false, 'script error: ' + e));
  console.log(`apt: ${n} checks, ${bad.length} problems`); await b.close(); process.exit(bad.length ? 1 : 0)
})();
