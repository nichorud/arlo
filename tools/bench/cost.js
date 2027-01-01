// The rough cost range: sourced rates by Census division, applied to the house as planned.
//   node bench/cost.js      (from tools/, NODE_PATH = global node_modules)
const { chromium } = require('playwright'), path = require('path');
const PLACES = [['Boston', 42.36, -71.06, 'ne'], ['New York', 40.75, -73.99, 'ma'], ['Chicago', 41.88, -87.63, 'enc'], ['Cincinnati', 39.103, -84.512, 'enc'], ['Covington KY', 39.08, -84.509, 'esc'],
  ['St. Louis', 38.627, -90.2, 'wnc'], ['East St. Louis', 38.624, -90.14, 'enc'], ['Kansas City MO', 39.1, -94.58, 'wnc'], ['Miami Beach', 25.79, -80.13, 'sa'], ['Nashville', 36.16, -86.78, 'esc'],
  ['New Orleans', 29.95, -90.07, 'wsc'], ['Austin', 30.27, -97.74, 'wsc'], ['Denver', 39.74, -104.99, 'mt'], ['Seattle', 47.61, -122.33, 'pac'], ['Honolulu', 21.31, -157.86, 'pac'], ['Anchorage', 61.22, -149.9, 'pac'], ['Key West', 24.555, -81.78, 'sa'], ['Nantucket', 41.28, -70.1, 'ne'], ['Avalon CA', 33.34, -118.33, 'pac'], ['London', 51.5, -.12, null]];
const HOUSES = [['chi', 25, 125], ['chi', 37, 125], ['npv', 70, 130], ['phl', 30, 100]];
(async () => {
  const b = await chromium.launch(), bad = [], ok = (c, t) => { if (!c) bad.push(t) }, got = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 800 } }); p.on('pageerror', e => bad.push('script error ' + e.message)); await p.route(/^https?:/, r => r.abort());
  const url = 'file://' + path.resolve(__dirname, '../../index.html') + '#arlotest';
  const cost = () => p.evaluate(() => __A.costRange()), at = (lat, lon, mode) => p.evaluate(([lat, lon, mode]) => { Object.assign(__A.S, { lat, lon, mode }); return __A.costRange() }, [lat, lon, mode]);
  await p.goto(url); ok(await cost() === null, 'a cost before there is a house');
  for (const [city, W, D] of HOUSES) {
    await p.goto(url); await p.evaluate(([c, W, D]) => { __A.reset(c, 'sf'); Object.assign(__A.S, { W, D }); __A.rear(); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }, [city, W, D]); await p.reload(); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#bFlat'); await p.click('#openplan'); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(400);
    const name = `${W}x${D}`, c = await cost(); if (!c) { bad.push(name + ': no cost'); continue }
    ok(c.low > 0 && c.low < c.high, name + ': low and high'); ok(c.sf > 300 && c.lines.length && c.lines.every(l => typeof l === 'string' && !l.includes('!')), name + ': area and lines'); ok(/Land is not included/.test(c.note) && /not a bid/.test(c.note), name + ': note');
    ok(/national/.test(c.lines.join(' ')), name + ': a flat lot should use the national figure'); got.push(c);
    console.log(`${name}: ${c.sf} sf, $${c.low} to $${c.high}`);
  }
  // the last house, moved about the country
  const nat = await cost(), by = {};
  for (const [n, lat, lon, want] of PLACES) { const k = await p.evaluate(([a, o]) => __A.costDiv(a, o), [lat, lon]); ok(k === want, `${n}: ${k}, not ${want}`); by[n] = await at(lat, lon, 'live') }
  ok(/No US region was found/.test(by.London.lines.join(' ')) && by.London.low === nat.low, 'outside the US: national figure, said truly');
  ok(by.Boston.low > by.Nashville.low && by.Boston.high > by.Nashville.high, 'Boston should cost more than Nashville');
  ok(/New England/.test(by.Boston.lines.join(' ')), 'region named'); ok(by['Kansas City MO'].low === nat.low && /national/.test(by['Kansas City MO'].lines.join(' ')), 'West North Central uses the national figure and says so');
  const left = await at(42.36, -71.06, 'flat'); ok(left.low === nat.low && left.high === nat.high, 'coordinates left over on a flat lot must not count');
  console.log(`Boston $${by.Boston.low} to $${by.Boston.high}; Nashville $${by.Nashville.low} to $${by.Nashville.high}`); by.Boston.lines.forEach(l => console.log('   ' + l));
  // grows with area, and a finished basement counts
  const s = got.slice().sort((a, c) => a.sf - c.sf); ok(s.length > 1 && s[s.length - 1].sf > s[0].sf && s[s.length - 1].low > s[0].low && s[s.length - 1].high > s[0].high, 'a larger house should cost more');
  const base = await cost(), bsm = await p.evaluate(() => { __A.PL.bsm = {}; return __A.costRange() }); console.log(`with a basement: ${base.sf} to ${bsm.sf} sf`); ok(bsm.sf > base.sf && bsm.high > base.high && /basement/.test(bsm.lines[0]), 'a finished basement should add area');
  // every place the old estimate stood shows the range, or nothing
  await p.goto(url); await p.evaluate(() => { __A.reset('chi', 'sf'); localStorage.clear(); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }); await p.reload(); await p.waitForTimeout(150);
  await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#bFlat'); await p.click('#openplan'); await p.waitForTimeout(150);
  await p.evaluate(() => { document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(600);
  const kk = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : '$' + Math.round(n / 1000).toLocaleString('en-US') + 'k', range = c => `${kk(c.low)} to ${kk(c.high)}`;
  const rows = () => p.evaluate(() => [...document.querySelectorAll('#rows .mrow')].map(r => [r.querySelector('.k').textContent, r.querySelector('.v').textContent]));
  const costs = async () => (await rows()).filter(r => /cost/i.test(r[0]));
  const same = async when => { const c = await cost(), r = await costs(); ok(r.length === 1 && /without land/.test(r[0][0]) && r[0][1] === range(c), `${when}: table shows ${JSON.stringify(r)}, not ${range(c)}`); return c };
  const c1 = await same('after generating');
  const say = t => p.evaluate(t => { document.getElementById('min').value = t; document.getElementById('mform').requestSubmit() }, t), last = () => p.evaluate(() => [...document.querySelectorAll('.ai')].pop().textContent);
  await p.evaluate(() => document.querySelector('#stepsP [data-st="2"]').click()); await p.waitForTimeout(300);
  await say('make the house 10% smaller'); await p.waitForTimeout(1500); const c2 = await same('after a change in the chat'); ok(c2.sf !== c1.sf, 'the change should have changed the area');
  await say('how much would it cost'); await p.waitForTimeout(500); const said = await last(); ok(said.includes(range(c2)) && /without land/.test(said), 'chat: ' + said);
  // the site note and the shortlist
  const md = await p.evaluate(async () => { let t = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: x => (t = x, Promise.resolve()) } }); document.getElementById('copy').click(); await new Promise(r => setTimeout(r, 100)); return t });
  ok(md.includes(`cost_low: ${c2.low}\ncost_high: ${c2.high}\n`) && md.includes(range(c2) + ' to build, without land') && !/cost_total|construction \$/.test(md), 'site note: ' + md.split('\n').filter(l => /cost/i.test(l)).join(' | '));
  const list = () => p.evaluate(() => [...document.querySelectorAll('#sl tbody tr')].map(r => r.children[6].textContent));
  await p.evaluate(() => document.getElementById('save').click()); let L = await list(); ok(L[L.length - 1] === range(c2) + ', without land', 'shortlist: ' + L);
  const key = await p.evaluate(() => Object.keys(localStorage).find(k => /"cpu"/.test(localStorage.getItem(k))));
  await p.evaluate(k => { const a = JSON.parse(localStorage.getItem(k)); delete a[0].cost; a[0].cpu = 777000; localStorage.setItem(k, JSON.stringify(a)) }, key); await p.reload(); await p.waitForTimeout(400); L = await list(); ok(L[0] === '–', 'a lot saved before the range should show a dash, not ' + L[0]);
  // a house with a basement keeps one figure after a reload, and after Open from the shortlist
  await p.goto(url); await p.evaluate(() => { __A.reset('chi', 'sf'); localStorage.clear(); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }); await p.reload(); await p.waitForTimeout(150);
  await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#bFlat'); await p.click('#openplan'); await p.waitForTimeout(150);
  await p.evaluate(() => { document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('#stepsP [data-st="2"]').click()); await p.waitForTimeout(300);
  const dry = await cost(); await say('add a basement'); await p.waitForTimeout(2000); const wet = await same('with a basement'); ok(wet.sf > dry.sf, 'the basement asked for in the chat should count');
  await p.evaluate(() => document.getElementById('save').click()); L = await list(); ok(L[L.length - 1] === range(wet) + ', without land', 'saved with a basement: ' + L);
  await p.reload(); await p.waitForTimeout(600); await same('basement, after a reload');
  await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#openplan'); await p.waitForTimeout(150);
  await p.evaluate(() => { delete __A.S.plan.bsm; document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('#sl tbody tr:last-child [data-o]').click()); await p.waitForTimeout(600); await same('basement, after Open from the shortlist');
  ok(await p.evaluate(() => { __A.S.prog = 'mf'; return __A.costRange() }) === null, 'multifamily has no house cost');
  console.log(`cost: problems ${bad.length}`); bad.forEach(x => console.log('   - ' + x)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
