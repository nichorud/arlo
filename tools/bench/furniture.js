// A tight room the person asked for (a bedroom more, one story) only passes when the chat's reply names it.
// Puts furniture in the plans of many lots and checks that every room works with it.
//   node bench/furniture.js [part 0-3]      (from tools/, NODE_PATH = global node_modules)
// Every bedroom takes a bed (queen or larger in the primary) whose head is not under a window; every full bath takes a toilet, a sink and a
// tub or shower; every kitchen a sink, range and fridge; nothing overlaps a wall, a door, its swing or another piece.
const { chromium } = require('playwright'), path = require('path');
const LOTS = []; for (const w of [25, 27, 30, 33, 35, 37, 40, 42, 45, 48, 50, 55, 60, 66, 75, 100]) for (const d of [100, 125, 150]) LOTS.push([w, d]);
(async () => {
  const part = +(process.argv[2] || 0), b = await chromium.launch(), bad = [], told = []; let n = 0, beds = 0, baths = 0;
  const p = await b.newPage({ viewport: { width: 1100, height: 760 } }), er = []; p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && er.push(m.text().slice(0, 200)));
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '#arlotest');
  for (const [W, D] of LOTS.filter((_, i) => i % 4 === part)) for (const say of ['', 'add a bedroom upstairs', 'make it one story']) {
    if (!say) { await p.evaluate(([W, D]) => { __A.reset('chi', 'sf'); Object.assign(__A.S, { W, D }); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }, [W, D]); await p.reload(); await p.waitForTimeout(100);
      await p.evaluate(() => { document.getElementById('start').hidden = true; document.getElementById('bFlat').click(); document.getElementById('openplan').click(); document.getElementById('preset').click(); document.getElementById('pgen').click() }) }
    else await p.evaluate(t => { const i = document.getElementById('cin'); i.value = t; document.getElementById('cform').requestSubmit() }, say);
    await p.waitForTimeout(60);
    const r = await p.evaluate(() => {
      const G = __A.S.plan.gen, F = __A.furn(), out = []; let beds = 0, baths = 0;
      G.forEach((g, i) => { const { o, Z } = F[i];
        g.rooms.forEach(r => { const it = o.filter(x => x.rm === r.name), k = t => it.find(x => x.k === t), q = r.parts.slice().sort((a, b) => b.w * b.h - a.w * a.h)[0], sz = `floor ${i + 1} ${r.name} ${q.w.toFixed(1)} x ${q.h.toFixed(1)}`;
          if (/bedroom/i.test(r.type)) { beds++; const b = k('bed'); if (!b) out.push('no bed: ' + sz); else { const w = Math.max(b.b[2] - b.b[0], b.b[3] - b.b[1]) > 6.9 ? Math.min(b.b[2] - b.b[0], b.b[3] - b.b[1]) : 0; if (b.win > .3) out.push('bed under a window: ' + sz); const s = Math.min(...b.P[0].map(v => v[0])), e = Math.max(...b.P[0].map(v => v[0])), s2 = Math.min(...b.P[0].map(v => v[1])), e2 = Math.max(...b.P[0].map(v => v[1])), bw = Math.min(e - s, e2 - s2); if (/Primary/.test(r.type) && bw < 4.9) out.push('no queen bed: ' + sz); else if (bw < 4.4 && r.parts.reduce((t, q) => t + q.w * q.h, 0) > 95) out.push('only a twin bed: ' + sz) } }
          if (/^(Bathroom|Primary bath)$/.test(r.type)) { baths++; const m = [['toilet'], ['vanity'], ['tub', 'shower']].filter(a => !a.some(k)).map(a => a.join(' or ')); if (m.length) out.push('no ' + m.join(', no ') + ': ' + sz) }
          if (r.type === 'Powder room') { const m = ['toilet', 'vanity'].filter(a => !k(a)); if (m.length) out.push('no ' + m.join(', no ') + ': ' + sz) }
          if (r.type === 'Kitchen') { const m = ['sink', 'range', 'fridge'].filter(a => !k(a)); if (m.length) out.push('no ' + m.join(', no ') + ': ' + sz) }
        });
        const ov = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > .26 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > .26, fr = o.filter(x => !x.on);
        fr.forEach((a, j) => { fr.slice(j + 1).forEach(c => { if (ov(a.b, c.b) && !(a.k === 'counter' && c.k === 'counter')) out.push(`overlap: ${a.rm} ${a.k} and ${c.k}: ${a.b.map(v => v.toFixed(1))} / ${c.b.map(v => v.toFixed(1))}`) }); const hit = Z.find(z => z.rm === a.rm && Math.min(a.b[2], z[2]) - Math.max(a.b[0], z[0]) > .3 && Math.min(a.b[3], z[3]) - Math.max(a.b[1], z[1]) > .3); if (hit) out.push(`in the way of a door: ${a.rm} ${a.k}: ${a.b.map(v => v.toFixed(1))} / ${hit.map(v => v.toFixed(1))}`) });
      });
      return { out, beds, baths, said: ([...document.querySelectorAll((document.body.classList.contains('massview') ? '#mlog' : '#clog') + ' .ai')].pop() || {}).textContent || '' }
    });
    n++; beds += r.beds; baths += r.baths; r.out.forEach(x => (say && !/^(overlap|in the way)/.test(x) && r.said.toLowerCase().includes(x.replace(/^.*floor \d /, '').replace(/ [\d.]+ x .*/, '').toLowerCase()) ? told : bad).push(`${W}x${D}${say ? ' ' + say : ''}: ${x}`)); if (er.length) bad.push(`${W}x${D}: script error ${er.splice(0).join('; ')}`);
  }
  if (process.argv[3]) require('fs').writeFileSync(process.argv[3], bad.join('\n'));
  const t = {}; bad.forEach(x => { const k = x.replace(/^[^:]*: /, '').replace(/:.*/, ''); t[k] = (t[k] || 0) + 1 }); if (bad.length) console.log(JSON.stringify(t)); bad.slice(0, 40).forEach(x => console.log('   - ' + x)); console.log(`part ${part}: ${n} plans, ${beds} bedrooms, ${baths} baths, tight rooms the chat named: ${told.length}, problems: ${bad.length}`); await b.close(); process.exit(bad.length ? 1 : 0);
})();
