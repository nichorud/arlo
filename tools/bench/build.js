// Can it be built? Draws the plans and sections of the 36 benchmark cases and checks them the way a carpenter would.
//   node bench/build.js [part 0-3] [folder for pictures]      (from tools/, NODE_PATH = global node_modules)
// Stairs: foot and head open, 3 ft of clear floor in front of them, risers 7 3/4 in at most, treads 10 in at least, headroom 6 ft 8 in, 36 in wide between the walls.
// Doors: the opening and the open leaf stay clear of the outside wall, and a wall stands on both sides. Windows: no partition runs into one, no stair flight crosses one.
// Rooms: clear sizes between the finished walls (IRC R304: 7 ft and 70 sf for bedrooms and living spaces; R311.6: halls 36 in; closets 22 in deep). Outside steps stay on the lot and clear of the garage.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'bench.js'), 'utf8'), a0 = src.indexOf('const CASES=') + 12, CASES = eval(src.slice(a0, src.indexOf('const only')));
const audit = () => {
  const S = __A.S, pl = S.plan, M = DWG.model(), hb = M.hb, out = [], say = s => out.push(s), IT = .375, OWT = .95, B0 = pl.gen.map(g => DWG.bands(g)), WF = pl.d - B0[0][1][1], WS = B0[0][0][3], W = pl.w, D = pl.d, nF = pl.gen.length, f1 = v => v.toFixed(1);
  pl.gen.forEach((g, f) => {
    const fl = 'floor ' + (f + 1) + ': ', B = B0[f].filter(q => !q.o), at = (x, y) => g.rooms.find(r => r.parts.some(q => x > q.x + .03 && x < q.x + q.w - .03 && y > q.y + .03 && y < q.y + q.h - .03));
    const wg = (x, y) => (pl.vx || []).find(v => f < v.n && x > v.x0 && x < v.x1 && y > v.y0 && y < v.y1 && (x < -.4 || x > W + .4 || y > D + .4))/* the wing a point lies in */, ext = o => wg((o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2) ? false : !o.vert ? (o.y1 < .4 || o.y1 > D - .4) : (o.x1 < .4 || o.x1 > W - .4);
    g.rooms.forEach(r => {
      if (r.type === 'Stair') return r.parts.forEach(p => {
        if (nF < 2) return; const al = p.h >= p.w, c0 = Math.max(al ? p.x + IT / 2 : p.y + IT / 2, WS), c1 = Math.min(al ? p.x + p.w - IT / 2 : p.y + p.h - IT / 2, al ? W - WS : D - WF), cw = r.u ? (c1 - c0 - .12) / 2 : c1 - c0;
        if (cw < 2.99) say(fl + 'the stair is ' + Math.round(cw * 12) + ' in wide between the walls');
        const chk = (sg, a, b, what) => { const e = al ? (sg > 0 ? p.y + p.h : p.y) : (sg > 0 ? p.x + p.w : p.x), lim = al ? D : W, clear = sg > 0 ? lim - (al ? WF : WS) - e : e - WS; if (clear < 2.95) return say(fl + 'only ' + f1(clear) + ' ft of floor at the ' + what + ' of the stair');
          const m = (a + b) / 2; let hit = 9; B.forEach(q => { const across = al ? q[0] < m && q[2] > m && q[2] - q[0] > .6 : q[1] < m && q[3] > m && q[3] - q[1] > .6; if (!across) return; const dist = al ? (sg > 0 ? q[1] - e : e - q[3]) : (sg > 0 ? q[0] - e : e - q[2]); if (dist > -.3) hit = Math.min(hit, Math.max(0, dist)) });
          if (hit < 2.95) { const o = (g.doors || []).some(o => !!o.vert === !al && Math.abs((al ? o.y1 : o.x1) - (e + sg * hit)) < .5 && Math.min(al ? o.x1 : o.y1, al ? o.x2 : o.y2) < m && Math.max(al ? o.x1 : o.y1, al ? o.x2 : o.y2) > m); if (!(o && hit < .3)) say(fl + 'a wall stands ' + f1(hit) + ' ft from the ' + what + ' of the stair') } };
        const q0 = al ? p.x : p.y, q1 = al ? p.x + p.w : p.y + p.h, md = (q0 + q1) / 2; if (f < nF - 1) chk(1, q0, r.u ? md : q1, 'foot'); if (f) r.u ? chk(1, md, q1, 'head') : chk(-1, q0, q1, 'head')
      });
      const cl = r.parts.map(p => { const v = wg(p.x + p.w / 2, p.y + p.h / 2); if (v) { const e = (a, b, t) => Math.abs(a - b) < .1 ? t : IT / 2, X0 = v.s === 'right' && v.k === 'side' ? 0 : WS, X1 = v.s === 'left' && v.k === 'side' ? 0 : WS; return [p.w - e(p.x, v.x0, X0) - e(p.x + p.w, v.x1, X1), p.h - e(p.y, v.y0, v.k === 'front' ? 0 : WS) - e(p.y + p.h, v.y1, WF)] } const x0 = p.x < .1 ? WS : p.x + IT / 2, x1 = p.x + p.w > W - .1 ? W - WS : p.x + p.w - IT / 2, y0 = p.y < .1 ? WS : p.y + IT / 2, y1 = p.y + p.h > D - .1 ? D - WF : p.y + p.h - IT / 2; return [x1 - x0, y1 - y0] }), big = cl.slice().sort((a, b) => b[0] * b[1] - a[0] * a[1])[0], mn = Math.min(...big), ar = cl.reduce((t, q) => t + q[0] * q[1], 0);
      if (/Bedroom|bedroom|Living|Family|Dining/.test(r.type) && r.parts.length === 1) { if (mn < 6.98) say(fl + r.name + ' is ' + f1(mn) + ' ft wide between the walls'); if (ar < 70) say(fl + r.name + ' has ' + Math.round(ar) + ' sf between the walls') }
      if (r.type === 'Hall' && r.parts.length === 1 && mn < 2.98) say(fl + r.name + ' is ' + Math.round(mn * 12) + ' in wide between the walls');
      if (/Closet|closet/.test(r.type) && r.parts.length === 1 && mn < 1.8) say(fl + r.name + ' is ' + Math.round(mn * 12) + ' in deep between the walls');
      if (/^(Bathroom|Primary bath)$/.test(r.type) && r.parts.length === 1 && (mn < 4.24 || mn < 4.95 && Math.max(...big) < 6.9)) say(fl + r.name + ' is ' + f1(mn) + ' ft wide between the walls (a 30 in tub along the wall and 21 in of floor in front of it)');
    });
    (g.doors || []).forEach(o => {
      const nm = [at((o.x1 + o.x2) / 2 - (o.vert ? .5 : 0), (o.y1 + o.y2) / 2 - (o.vert ? 0 : .5)), at((o.x1 + o.x2) / 2 + (o.vert ? .5 : 0), (o.y1 + o.y2) / 2 + (o.vert ? 0 : .5))].map(r => r ? r.name : '?').join(' / ');
      if (ext(o)) { const a = o.vert ? Math.min(o.y1, o.y2) : Math.min(o.x1, o.x2), b = a + o.w, far = o.vert ? o.x1 > 1 : o.y1 > 1; if (o.kind !== 'open'/* the opening into a wing */ && (a < OWT - .05 || b > (o.vert ? D : W) - OWT + .05)) say(fl + 'the ' + o.kind + ' door runs into the corner of the house'); B.forEach(q => { const v = q[3] - q[1] > q[2] - q[0]; if (v === !!o.vert) return; const c = v ? (q[0] + q[2]) / 2 : (q[1] + q[3]) / 2, touch = v ? (far ? q[3] > D - 1.2 : q[1] < 1.2) : (far ? q[2] > W - 1.2 : q[0] < 1.2); if (touch && c + IT / 2 > a + .02 && c - IT / 2 < b - .02) say(fl + 'a wall stands in the ' + o.kind + ' door') }) }
      if (!ext(o)) {
        const a = o.vert ? Math.min(o.y1, o.y2) : Math.min(o.x1, o.x2), b = o.vert ? Math.max(o.y1, o.y2) : Math.max(o.x1, o.x2), v9 = wg((o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2), L0 = v9 ? (o.vert ? v9.y0 : v9.x0) + (v9.k === 'side' && !o.vert && v9.x0 > 0 || v9.k === 'front' && o.vert ? 0 : WS) : WS, L1 = v9 ? (o.vert ? v9.y1 - WF : v9.x1 - (v9.k === 'side' && v9.x1 < .1 ? 0 : WS)) : o.vert ? D - WF : W - WS; if (a < L0 - .02 || b > L1 + .02) say(fl + 'the ' + (o.kind || 'door') + ' ' + nm + ' runs ' + f1(Math.max(L0 - a, b - L1) * 12) + ' in into the outside wall');
        if (o.kind === 'swing' || o.kind === 'door' || !o.kind) { const e = (o.vert ? o.x1 : o.y1) + (o.into || 0) * o.w, l1 = o.vert ? W - WS : D - WF; if (e < WS - .05 || e > l1 + .05) say(fl + 'the open door ' + nm + ' hits the outside wall') }
        if (o.kind !== 'open') { const c = o.vert ? o.x1 : o.y1, on = v => B.some(q => o.vert ? Math.abs((q[0] + q[2]) / 2 - c) < .3 && q[1] < v && q[3] > v : Math.abs((q[1] + q[3]) / 2 - c) < .3 && q[0] < v && q[2] > v); if (!on((a + b) / 2)) say(fl + 'the door ' + nm + ' stands where there is no wall') }
      }
    });
    (g.wins || []).forEach(w => {
      { const mx = (w.x1 + w.x2) / 2, my = (w.y1 + w.y2) / 2; if (mx < -.2 || mx > W + .2 || my > D + .2) return } // the wings hold one room, without partitions
      const a = w.vert ? Math.min(w.y1, w.y2) : Math.min(w.x1, w.x2), b = w.vert ? Math.max(w.y1, w.y2) : Math.max(w.x1, w.x2), side = w.vert ? (w.x1 < 1 ? 0 : 1) : (w.y1 < 1 ? 2 : 3);
      B.forEach(q => { const v = q[3] - q[1] > q[2] - q[0]; if (v === !!w.vert) return; const c = v ? (q[0] + q[2]) / 2 : (q[1] + q[3]) / 2, touch = side === 0 ? q[0] < 1.2 : side === 1 ? q[2] > W - 1.2 : side === 2 ? q[1] < 1.2 : q[3] > D - 1.2; if (touch && c + IT / 2 > a + .05 && c - IT / 2 < b - .05) say(fl + 'a wall runs into the ' + ['left', 'right', 'rear', 'front'][side] + ' window at ' + f1((a + b) / 2) + ' ft') });
      const st = g.rooms.find(r => r.type === 'Stair'); if (st && f < nF - 1) { const r = at(w.vert ? (side ? W - 1.2 : 1.2) : (a + b) / 2, w.vert ? (a + b) / 2 : side === 3 ? D - 1.2 : 1.2); if (r === st) { const p = st.parts[0], al = p.h >= p.w; if (!!w.vert === al) say(fl + 'the stair climbs across the ' + ['left', 'right', 'rear', 'front'][side] + ' window at ' + f1((a + b) / 2) + ' ft') } }
    });
  });
  if (nF > 1) { const s = DWG.stairCut(M); if (!s) say('no stair to draw'); else { if (s.rise * 12 > 7.76) say('risers of ' + (s.rise * 12).toFixed(2) + ' in'); if (s.td * 12 < 9.99) say('treads of ' + (s.td * 12).toFixed(2) + ' in'); if (s.head < 6.66) say('headroom ' + s.head.toFixed(2) + ' ft') } }
  const st = M.own.filter(q => /^(steps|wood_steps|step_carriages)$/.test(q.g)).flatMap(q => q.p), gb = M.gar.length ? M.gar.flatMap(q => q.p) : null; if (st.length) { const mm = (P, i) => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))], X = mm(st, 0), Y = mm(st, 1); if (X[0] < -.05 || X[1] > S.W + .05 || Y[0] < 0 || Y[1] > (S.D - hb.y - hb.d < 3.2 ? hb.y + hb.d + 3.8 : S.D + .05)) say('outside steps cross the lot line (x ' + X.map(f1) + ', y ' + Y.map(f1) + ', lot ' + S.W + ' x ' + S.D + ')'); if (gb) { const G = [mm(gb, 0), mm(gb, 1)]; if (st.some(p => p[0] > G[0][0] + .3 && p[0] < G[0][1] - .3 && p[1] > G[1][0] + .3 && p[1] < G[1][1] - .3)) say('outside steps run into the garage') } }
  return out;
};
(async () => {
  const part = process.argv[2] === undefined || process.argv[2] === '' ? null : +process.argv[2], dir = process.argv[3], b = await chromium.launch(); let bad = 0, n = 0;
  for (const [i, [city, W, D, style, add]] of CASES.entries()) {
    if (part !== null && i % 4 !== part) continue; const p = await b.newPage({ viewport: { width: 1600, height: 1000 } }), er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '#arlotest'); await p.evaluate(([c, W, D]) => { __A.reset(c, 'sf'); Object.assign(__A.S, { W, D }); __A.rear(); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }, [city, W, D]); await p.reload(); await p.waitForTimeout(200);
    await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#bFlat'); await p.waitForTimeout(100); await p.click('#openplan'); await p.waitForTimeout(150); await p.evaluate(() => document.getElementById('preset').click()); await p.waitForTimeout(100);
    if (style !== 'auto') await p.selectOption('#pstyle', style, { timeout: 1000 }).catch(() => { });
    for (const t of add) await p.evaluate(t => { const PL = __A.PL, up = t === 'Bedroom' && PL.floors.length > 1 ? 1 : 0; PL.floors[up].push({ id: 9000 + Math.random() * 1000 | 0, name: t, type: t, sf: t === 'Office' ? 100 : 130, x: PL.w * .5, y: PL.d * .5 }) }, t);
    await p.evaluate(() => document.getElementById('pgen').click()); await p.waitForTimeout(300); await p.click('#pback', { timeout: 400 }).catch(() => { }); await p.waitForTimeout(100);
    const r = await p.evaluate(audit).catch(e => ['script error ' + e.message.slice(0, 200)]); r.push(...er.map(e => 'script error ' + e)); n++; bad += r.length; console.log(`#${i + 1} ${city} ${W}x${D} ${style}${r.length ? '' : ' OK'}`); r.forEach(x => console.log('   - ' + x));
    if (dir) { const S = await p.evaluate(() => { const M = DWG.model(), o = {}; for (const [id] of DWG.NAMES(M.nF)) if (/^(p-|s-|e-front|e-rear)/.test(id)) o[id] = DWG.svgOf(DWG.build(M, id)); return o }); for (const id in S) { await p.setContent('<body style="margin:0">' + S[id].replace('width="17in" height="11in"', 'style="width:1100px;height:712px"')); await p.setViewportSize({ width: 1100, height: 712 }); await p.screenshot({ path: `${dir}/${String(i + 1).padStart(2, '0')}-${id}.png` }) } }
    await p.close();
  }
  console.log(`part ${part === null ? 'all' : part}: ${n} houses, problems: ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
})();
