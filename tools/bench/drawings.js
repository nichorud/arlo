// Draws every sheet for many lots and styles and checks them against the plan.
//   node bench/drawings.js [part 0-3]      (from tools/, NODE_PATH = global node_modules)
// For each house: every sheet is drawn without an error and without a broken number; every window and outside door of the
// plan shows on its elevation; the ridge, floors and house fit on the sheet; the sections cut walls, floors and roof and name
// only rooms the cut passes through; the house stands clear in the street view; the PDF has one page per sheet; the set follows a chat change.
const { chromium } = require('playwright'), path = require('path');
const LOTS = [[50, 125], [25, 125], [37, 125], [70, 150], [30, 100], [60, 90], [100, 200], [40, 132]], ST = ['', 'craftsman', 'prairie', 'greystone', 'victorian', 'colonial', 'modern', 'spanish', 'ranch', 'foursquare'];
(async () => {
  const part = +(process.argv[2] || 0), b = await chromium.launch(), bad = []; let n = 0, sheets = 0;
  const one = async ([W, D], hill, k) => {
    const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), er = []; p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && er.push(m.text().slice(0, 200)));
    await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '#arlotest');
    await p.evaluate(([W, D]) => { __A.reset('chi', 'sf'); Object.assign(__A.S, { W, D }); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }, [W, D]); await p.reload(); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click(hill ? '#bSample' : '#bFlat'); await p.click('#openplan'); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(300); await p.click('#pback', { timeout: 300 }).catch(() => {});
     await p.evaluate(() => 0);
    const say = t => p.evaluate(t => { const i = document.getElementById('min'); i.value = t; document.getElementById('mform').requestSubmit() }, t);
    for (const s of k) {
      if (s) await say(s); await p.waitForTimeout(60);
      const r = await p.evaluate(() => {
        const S = __A.S, out = [], M = DWG.model(), pl = S.plan, hb = M.hb; let c = 0; const kinds = {};
        /* the stair can be walked onto and off: no wall across its foot or its head */
        pl.gen.forEach((g, f) => g.rooms.filter(r => r.type === 'Stair').forEach(r => r.parts.forEach(p => {
          if (pl.gen.length < 2) return; const al = p.h >= p.w, B = DWG.bands(g).slice(4), chk = (sg, a, b, what) => { const c = al ? (sg > 0 ? p.y + p.h : p.y) : (sg > 0 ? p.x + p.w : p.x), m = (a + b) / 2; if (c < .3 || c > (al ? pl.d : pl.w) - .3) return out.push('floor ' + (f + 1) + ': the ' + what + ' of the stair is at an outside wall'); const wall = B.some(q => al ? q[1] < c + .25 && q[3] > c - .25 && q[0] < m - .8 && q[2] > m + .8 : q[0] < c + .25 && q[2] > c - .25 && q[1] < m - .8 && q[3] > m + .8), door = (g.doors || []).some(o => !!o.vert === !al && Math.abs((al ? o.y1 : o.x1) - c) < .4 && Math.min(al ? o.x1 : o.y1, al ? o.x2 : o.y2) < m && Math.max(al ? o.x1 : o.y1, al ? o.x2 : o.y2) > m); if (wall && !door) out.push('floor ' + (f + 1) + ': a wall closes the ' + what + ' of the stair') };
          const q0 = al ? p.x : p.y, q1 = al ? p.x + p.w : p.y + p.h, md = (q0 + q1) / 2; if (f < pl.gen.length - 1) chk(1, q0, r.u ? md : q1, 'foot'); if (f) r.u ? chk(1, md, q1, 'head') : chk(-1, q0, q1, 'head')
        })));
        for (const [id] of DWG.NAMES(pl.gen.length)) {
          let d; try { d = DWG.build(M, id) } catch (x) { out.push(id + ': ' + x.message); continue } c++;
          if (id[0] === 'e' && id[1] === '-') {
            const v = id.slice(2), sx = p => d.vw.s(p)[0], fr = d.fr, a = sx([hb.x, hb.y, 0]), z = sx([hb.x + hb.w, hb.y + hb.d, 0]);
            if (Math.min(a, z) < fr[0] || Math.max(a, z) > fr[2] || M.bx[5] > fr[3]) out.push(id + ': the house runs off the sheet');
            pl.gen.forEach((g, f) => (g.wins || []).map(w => [w, 'window']).concat((g.doors || []).filter(q => q.kind !== 'open').map(w => [w, 'door'])).forEach(([w, what]) => {
              const on = v === 'front' ? !w.vert && Math.abs(w.y1 - pl.d) < .3 : v === 'rear' ? !w.vert && w.y1 < .3 : v === 'left' ? w.vert && w.x1 < .3 : w.vert && Math.abs(w.x1 - pl.w) < .3; if (!on) return;
              let hit = 0; for (let i = 1; i < 12; i++) for (let j = 1; j < 24; j++) { const t = i / 12, x = hb.x + w.x1 + (w.x2 - w.x1) * t, y = hb.y + w.y1 + (w.y2 - w.y1) * t, q = d.vw.s([x, y, M.zF + f * M.fl + j * M.fl / 25]); const g = d.at(q[0], q[1]); if (what === 'window' ? /^(windows|frosted_glass)$/.test(g) : /^(front_door|doors|windows)$/.test(g)) hit++ }
              if (!hit) out.push(id + ': a ' + what + ' of floor ' + (f + 1) + ' at ' + w.x1.toFixed(1) + ',' + w.y1.toFixed(1) + ' does not show');
            }));
          }
          if (id[0] === 's' && id[1] === '-') {
            const top = d.top; if (!top || top.F.length < 30) out.push(id + ': the cut shows no construction');
            if (d.walls < 2) out.push(id + ': only ' + d.walls + ' cut walls');
            const A = d.long, cc = d.cut - (A ? hb.x : hb.y); if (cc < 1 || cc > (A ? hb.w : hb.d) - 1) out.push(id + ': the cut misses the house');
            /* a cut that runs along inside a wall fills whole rooms with grey */ top.F.filter(q => q[0] === '#cfcfcc').forEach(q => { const xs = q[1].map(p => p[0]), zs = q[1].map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...zs) - Math.min(...zs), ar = Math.abs(q[1].reduce((t, p, i, A) => { const n = A[(i + 1) % A.length]; return t + p[0] * n[1] - n[0] * p[1] }, 0)) / 2; if (w > 2.4 && h > 5 && ar > w * h * .5/* a thin sloping roof is not a filled room */ && Math.min(...zs) > M.zF - .4 && Math.max(...zs) < M.H + .2) out.push(id + ': the cut runs along inside a wall') });
            if (!top.O.some(q => q[0] === '#ff6a1a')) out.push(id + ': no orange figure');
            if (!d.room.length) out.push(id + ': no room is named');
          }
          if (id === 'street') { let o = 0, c2 = 0; for (let i = 0; i <= 10; i++)for (let j = 0; j < 6; j++) { const q = d.vw.s([hb.x + hb.w * (i + .5) / 11, hb.y + hb.d, M.zF + 1 + j * (M.H - M.zF - 1.5) / 5]); const g = d.at(q[0], q[1]); c2++; if (/^context/.test(g)) o++ } if (o / c2 > .25) out.push('street: neighbors hide ' + Math.round(o / c2 * 100) + '% of the front') }
          (kinds[id.replace(/-.*/, '')] = kinds[id.replace(/-.*/, '')] || new Set()).add(d.k);
          const s = DWG.svgOf(d).replace(/base64,[^"]*/, ''); if (/NaN|undefined|Infinity/.test(s)) out.push(id + ': broken numbers'); if (s.length < 8000) out.push(id + ': nearly empty');
          d.T.forEach(t => { const x = DWG.X(d, t.x), y = DWG.Y(d, t.y); if (x < 2 || x > DWG.PW - 2 || y < 2 || y > DWG.PH - 24) out.push(id + ': "' + t.s + '" is off the sheet') });
        }
        /* drawings of one kind share a scale */ for (const k of ['p', 'e', 's']) if (kinds[k].size > 1) out.push('the sheets ' + k + '- have ' + kinds[k].size + ' scales');
        if (M.nF > 1) { const s = DWG.stairCut(M); if (!s) out.push('no stair to cut'); else { if (s.str < 3) out.push('the stringer is not cut'); if (s.rise * 12 > 7.76) out.push('risers of ' + (s.rise * 12).toFixed(2) + ' in'); if (s.td * 12 < 9.99) out.push('treads of ' + (s.td * 12).toFixed(2) + ' in'); if (s.head < 6.66) out.push('headroom ' + s.head.toFixed(2) + ' ft') } }
        return { out, c, st: S.style }
      });
      n++; sheets += r.c; r.out.forEach(x => bad.push(`${W}x${D}${hill ? ' hill' : ''} ${s || 'as generated'} (${r.st}): ${x}`)); if (er.length) bad.push(`${W}x${D} ${s}: script error ${er.splice(0).join('; ')}`);
    }
    /* the screen itself */
    await p.evaluate(() => document.getElementById('dwg2').click()); await p.waitForSelector('#dwg[data-done="1"]', { timeout: 60000 });
    const f = await p.evaluate(() => { const L = DWG.all(), u = DWG.pdf(L); let s = ''; for (let i = 0; i < u.length; i += 1) if (u[i] === 47 && u[i + 1] === 80 && u[i + 2] === 97 && u[i + 3] === 103 && u[i + 4] === 101 && u[i + 5] === 47) s += 'x'; return { pages: s.length, L: L.length, dxf: DWG.dxf(L).split('\nLINE\n').length, thumbs: document.querySelectorAll('#dwmain .dws svg').length, over: document.documentElement.scrollHeight - innerHeight, a: DWG.get('e-front').svg } });
    if (f.pages !== f.L) bad.push(`${W}x${D}: the PDF has ${f.pages} pages for ${f.L} sheets`); if (f.dxf < 500) bad.push(`${W}x${D}: the DXF has only ${f.dxf} lines`); if (f.thumbs !== f.L) bad.push(`${W}x${D}: ${f.thumbs} of ${f.L} sheets on the page`); if (f.over > 2) bad.push(`${W}x${D}: the page scrolls by ${f.over}px`);
    await say('flat roof'); await say('add a window to the front'); await p.waitForTimeout(150); await p.waitForSelector('#dwg[data-done="1"]', { timeout: 60000 }); if (await p.evaluate(a => DWG.get('e-front').svg.replace(/id="[^"]*"|url\([^)]*\)/g, '') === a.replace(/id="[^"]*"|url\([^)]*\)/g, ''), f.a)) bad.push(`${W}x${D}: the drawings did not follow a change`);
    if (er.length) bad.push(`${W}x${D}: script error ${er.join('; ')}`); await p.close();
  };
  const L = LOTS.filter((_, i) => i % 4 === part), S1 = ['', 'make it a craftsman', 'make it a prairie house', 'full porch'], S2 = ['make it a victorian', 'make it a greystone', 'make it modern', 'make it a ranch'];
  await Promise.all(L.map((l, i) => one(l, (part + i) % 2 === 1, (part + i) % 2 ? S2 : S1)));
  console.log(`part ${part}: ${n} houses, ${sheets} sheets, problems: ${bad.length}`); bad.slice(0, 60).forEach(x => console.log('   - ' + x)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
