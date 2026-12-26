// Types requests into the chat on the mass screen and checks what changed.
//   node bench/chat.js [lot 0-2] [part, such as 0/4]      (from tools/, NODE_PATH = global node_modules)
// Each case: [request, what must change, words the answer must contain]
//   P the plan   F the whole house turned round, rooms and all   S the look or size   - nothing   * any of these (the lot decides), but the answer must be true
// After every request: no script error, the mass is the size of the plan, a reply was given, a plan change breaks no
// more rules than before when a room was only moved, and "undo" restores the plan and the look exactly.
const { chromium } = require('playwright'); const path = require('path');
const LOTS = [[50, 125], [25, 125], [37, 125]];
const C = [
  ['paint the house white', 'S', /walls white/], ['gray house with black trim and a red door', 'S', /walls gray, the trim black and the front door red/],
  ['paint the walls sage green and the trim cream', 'S', /walls sage/], ['black windows', 'S', /window frames black/], ['make the garage door brown', 'S', /garage door brown/], ['put the garage under the second floor', '*', /under the second floor/],
  ['three-car garage', '*', /three-car|third garage bay|no garage|face the street/], ['two garage doors', '*', /two single|no garage|face the street/], ['one wide garage door', '*', /one wide|undo|garage|did not|.+/], ['put the garage on the left', '*', /garage|left/i], ['put the garage on the right', '*', /garage|right/i], ['flip the house', 'F', /Flipped/],
  ['red brick', 'S', /walls red/], ['cedar siding', 'S', /cedar/], ['make it stucco', 'S', /stucco/], ['use stone on the front', 'S', /front is now/], ['metal roof', '*', /metal|flat/], ['make the porch roof metal', '*', /metal|not show/],
  ['make the walls darker', 'S', /darker/], ['add shutters', 'S', /shutters/i], ['no chimney', '*', /chimney/], ['chimney on the left', '*', /chimney/], ['modern farmhouse look', 'S', /farmhouse/],
  ['add a window to the front', '*', /street side/], ['bigger windows on the street side', '*', /window/], ['add two windows to the kitchen', '*', /window|kitchen/i],
  ['flip the plan', 'F', /Flipped/], ['move the primary bedroom to the front', '*', /primary/i], ['move the primary bedroom to the rear', '*', /primary/i], ['move the kitchen to the left', '*', /kitchen/i], ['move the kitchen to the front', '*', /kitchen/i],
  ['move the living room to the rear', '*', /living|parlor/i], ['move the stairs to the left', '*', /stair/i], ['move the stairs to the right', '*', /stair/i], ['move the office upstairs', '*', /office/i],
  ['swap the living room and the dining room', '*', /living|rooms|could not swap the parlor/i], ['swap bedroom 2 and the primary bedroom', '*', /bedroom/i], ['swap bedroom 2 and bedroom 3', '-', /same kind|both rooms|two rooms|primary/i],
  ['make the kitchen 300 sf', '*', /sf/], ['make bedroom 2 bigger', '*', /bedroom 2|bedroom/i], ['make the dining room smaller', '*', /dining/i],
  ['another layout', '*', /layout/], ['turn bedroom 2 into an office', '*', /office|bedroom/i], ['add a bedroom upstairs', '*', /bedroom/i], ['add a half bath downstairs', '*', /powder/i],
  ['full porch', 'S', /porch/], ['hip roof', '*', /hip|not show/], ['flat roof', '*', /flat/], ['add dormers', '*', /dormer|not show/], ['make the ceilings 10 feet', 'S', /10 ft/], ['make the house narrower', '*', /wide/],
  ['add a deck', 'S', /deck behind the house/], ['add a 20 x 10 patio', 'S', /patio behind/], ['double front door', '*', /pair of doors|can't fit/], ['add sidelights', '*', /sidelight|can't fit/], ['how much will it cost', '-', /price/], ['is it legal', '-', /permit/], ['how many square feet is it', '-', /sf/], ['what style is this', '-', /drawn as/],
  ['add a pantry', '*', /pantry/i], ['add an office downstairs', '*', /office/i], ['remove the walk-in closet', '*', /closet/i], ['make the family room bigger', '*', /family|no family/i], ['make the entry bigger', '*', /entry|vestibule|foyer/i], ['add a third floor', '*', /floor/i], ['make it one story', '*', /floor|stor/i],
  ['the roof is too steep', 'S', /lower/], ['the living room feels too small', '*', /went from|could not make|bigger/], ['can we get another bathroom on the second floor', '*', /bath/i], ['i have 3 kids', '*', /4 bedrooms/], ['4 bed 3 bath', '*', /4 bedrooms/], ['i want lots of natural light', 'P', /windows bigger/],
  ['put a wall between the kitchen and the dining room', '*', /wall/], ['combine the kitchen and dining room', '*', /Opened|share a wall/], ['make the living room 300 sf and paint the house blue', '*', /blue/], ['floor to ceiling windows in the living room', '*', /window/], ['stucco with a flat roof', 'S', /flat/],
  ['raise the house 3 feet', 'S', /3 ft/], ['make it look like a beach house', 'S', /white/], ['what are the setbacks', '-', /setbacks are/], ['is the primary bath next to the primary bedroom', '-', /^(Yes|No)/], ['turn the garage into a room', '-', /can't/], ['how wide is the lot', '-', /ft wide/], ['my mom can\'t climb stairs', '-', /one/],
  ['make it a victorian', 'S', /Queen Anne/], ['i want a black and white farmhouse', 'S', /farmhouse/], ['make it 2000 square feet', '*', /sf on/], ['cut the size by 10%', '*', /sf on/], ['make the house 5,000 sf', '*', /sf/], ['i have a family of six', '*', /5 bedrooms/],
  ['move the house back 5 feet', '*', /street|garage|rear/], ['move the house closer to the street', '-', /setback/], ['how far is the house from the street', '-', /at the front/], ['which way does the house face', '-', /faces/],
  ['how wide is the living room', '-', /wide|no living/i], ['how many windows does it have', '-', /windows/], ['which rooms are upstairs', '-', /Floor 2|has 1 floor/], ['do i have a pantry', '-', /Yes|No/], ['how long is the hall', '-', /hall/], ['why did you put the bath there', '-', /bath/i], ['how old is this style', '-', /19|18/],
  ['fewer windows on the left side', '*', /window/], ['bigger windows on the second floor', '*', /floor 2|no/], ['i like big front windows', '*', /window/], ['put the laundry upstairs next to the bedrooms', '*', /laundry/i], ['combine bedroom 2 and bedroom 3', '*', /bedroom/i], ['make bedroom 2 and bedroom 3 the same size', '*', /bedroom/i],
  ['add french doors to the family room', '*', /door|family/i], ['add a guest suite on the first floor', '*', /./], ['take the porch off and make the roof flat', 'S', /flat/], ['dark roof', '*', /roof/], ['make it all white', 'S', /white/], ['where do i park', '-', /garage|street/],
  ['show the rear elevation', '-', /rear elevation/], ['cut the section through the kitchen', '*', /cuts through the kitchen/], ['section 12 ft from the left', '*', /12 ft from the left|miss/], ['cut through the kitchen', '*', /cuts through the kitchen/], ['show the stair section', '*', /cuts through the stair|no stair/], ['axon from the other side', '*', /axonometric/], ['street view from the right', '*', /right of the house/], ['show me the site plan', '-', /site plan/], ['color the drawings', '*', /colors/], ['add a window to the front elevation', '*', /street side/],
  ['what drawings are there', '-', /four elevations/], ['show the front elevation and add a porch', '*', /porch/],
  ['add a turret', 'S', /tower/],
  // the smaller parts and roof shapes (xtOf): a look only, or a true reason why not
  ['barn roof', 'S', /barn roof/], ['mansard roof', 'S', /mansard/], ['single slope roof', 'S', /sloping/], ['make it an a-frame', 'S', /upright walls/], ['stone base', '*', /stone|leave no wall/], ['arched windows', '*', /arch/], ['gable vents', '*', /vent/], ['gable truss', '*', /truss/],
  ['add a cupola', '*', /cupola/], ['add a pergola', '*', /pergola/], ['add a carport', '*', /carport/], ['picket fence', '*', /fence/], ['add solar panels', '*', /solar|roof/i], ['add skylights', '*', /skylight|roof/i], ['flower boxes', '*', /flower box/], ['add awnings', '*', /awning|porch/], ['juliet balconies', '*', /balcony|second floor/],
  ['diamond panes', '*', /diamond|window/], ['door lanterns', '*', /lantern/], ['fanlight over the door', '*', /fan|not enough wall/], ['add a portico', 'S', /portico/], ['two-story porch', '*', /porch/], ['add a pent roof', '*', /narrow roof|no place/], ['no cupola', '-', /There is no/], ['garage door windows', '*', /garage door/],
  ['make it a tudor', 'S', /Tudor/], ['add half-timbering', 'S', /timber/], ['add a balcony', '*', /balcon/i], ['thick flat roof', '*', /roof/], ['glass front', '*', /glass|wide window/i], ['front deck', '*', /deck/], ['add a chimney on the side', '*', /chimney/], ['two heights', '*', /height/],
  ['thanks', '-', /./], ['hello', '-', /Hello/], ['what can you do', '-', /Try/], ['make the hallway wider', '-', /3\.5 ft/], ['white kitchen', '-', /floors/], ['paint the house white and add a bedroom upstairs', '*', /white/],
];
(async () => {
  const [W, D] = LOTS[+(process.argv[2] || 0)], b = await chromium.launch(), bad = [], PT = process.argv[3] && process.argv[3].split('/').map(Number); let n = 0;
  const work = async k => {
    const p = await b.newPage({ viewport: { width: 1000, height: 760 } }), er = []; p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && er.push(m.text().slice(0, 160)));
    await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '#arlotest');
    await p.evaluate(([W, D]) => { __A.reset('chi', 'sf'); Object.assign(__A.S, { W, D }); localStorage.setItem('siteTest3', JSON.stringify(__A.S)) }, [W, D]); await p.reload(); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('start').hidden = true }); await p.click('#bFlat'); await p.click('#openplan'); await p.waitForTimeout(200);
    await p.evaluate(() => { document.getElementById('preset').click(); document.getElementById('pgen').click() }); await p.waitForTimeout(400); await p.click('#pback', { timeout: 300 }).catch(() => {});
    const say = t => p.evaluate(t => { const L = document.getElementById('mlog'), n = L.children.length, i = document.getElementById('min'); i.value = t; document.getElementById('mform').requestSubmit(); return [...L.children].slice(n).filter(d => /ai/.test(d.className)).map(d => d.textContent).join(' | ') }, t);
    const st = () => p.evaluate(() => { const s = __A.S, m = __A.calc().b.find(q => q.main); return { plan: JSON.stringify(s.plan.gen.map(g => [g.rooms.map(r => [r.name, r.type, r.parts]), g.wins, g.doors])), look: JSON.stringify(s.so || {}) + s.style + (s.uw || 0) + (s.ud || 0) + [s.fs, JSON.stringify(s.dw || {})], fx: +!!s.fx, fails: s.plan.gen.reduce((a, g) => a + (g.fails || []).length, 0), fit: Math.abs(m.w - s.plan.w) < .01 && Math.abs(m.d - s.plan.d) < .01 } });
    await say('add a window to the kitchen'); await say('undo'); /* the first request pins the house plan the layout came from */
    for (let i = k; i < C.length; i += 3) {
      if (PT && i % PT[1] !== PT[0]) continue; const [t, want, re] = C[i], a = await st(), r = await say(t); await p.waitForTimeout(30); const z = await st(), ch = (a.plan !== z.plan ? 'P' : '') + (a.look !== z.look ? 'S' : '') + (a.fx !== z.fx ? 'F' : ''), f = x => bad.push(`${W}x${D} "${t}": ${x} (${r.slice(0, 140)})`); n++;
      if (er.length) f('script error ' + er.splice(0).join('; ')); if (!r) f('no answer'); else if (!re.test(r)) f('the answer does not fit');
      if (want === '-' && ch) f('changed ' + ch); if (want === 'S' && !ch.includes('S')) f('the look did not change'); if (want === 'F' && ch !== 'F') f('the house did not just turn round: ' + ch); if (want === 'P' && !ch.includes('P')) f('the plan did not change');
      if (!z.fit) f('the mass is not the size of the plan'); if (/^(move|swap|flip)/.test(t) && z.fails > a.fails) f('breaks ' + (z.fails - a.fails) + ' more rules');
      if (/^(Moved|Swapped|Flipped|Mirrored|Set the|Added an? )/.test(r) && !ch && !/came out the same/.test(r)) f('claims a change that is not there');
      if (/did not understand|did not work/.test(r)) f('not understood');
      await p.evaluate(() => { if (document.body.classList.contains('drawview')) document.getElementById('mass2').click() });
      if (ch) { await say('undo'); const u = await st(); if (u.plan !== a.plan) f('undo did not restore the plan'); if (u.look !== a.look) f('undo did not restore the look'); if (u.fx !== a.fx) f('undo did not turn the house back') }
    }
    await p.close();
  };
  await Promise.all([0, 1, 2].map(work)); console.log(`${W}x${D} chat requests: ${n}, problems: ${bad.length}`); bad.forEach(x => console.log('   - ' + x)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
