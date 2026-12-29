// node bench/talk.js : conversations on the House screen, message by message. What is checked is the house, not only the words:
// "same" the house did not change, "back" it is as it was before the message before this one, "first" as it was described,
// any other text is a condition on n (the house now) and o (before this message). No message may leave a house that breaks a rule.
// Written from what the testers found (HANDOFF.md, test rounds). Exits 1 when something is wrong.
const {chromium}=require('playwright'),path=require('path');const APP=process.env.IX||path.join(__dirname,'../../index.html');
const T=[
['npv',60,140,'a colonial with 4 bedrooms and shutters',[
 ['is there a deck?',/^No/,'same'],['is there a balcony',/^No/,'same'],['how many bedrooms are there',/4 bedrooms/,'same'],['is the roof metal?',/^No/,'same'],['how steep is the roof',/12 in/,'same'],
 ['is the garage attached',/^(Yes|No)/,'same'],['how many cars fit in the garage',/(one|two) cars?/,'same'],["what's the biggest room",/sf/,'same'],['does the kitchen have a window',/^Yes/,'same'],['what color are the walls',/walls/,'same'],
 ['could the front door be dark green?',/green/,'n.so.cD&&n.so.cD!==o.so.cD'],['put it back',/Undone/,'back'],['redo',/again/,'n.so.cD'],
 ['paint the walls blue',/blue/,'n.so.cW'],['make it a craftsman',/[Cc]raftsman/,"n.style==='craftsman'&&n.so.cW===o.so.cW&&n.size===o.size"],
 ['swap bedroom 2 and bedroom 3',/same kind/,'same'],['add a roof deck',/can't/,'same'],['add a balcony at the back',/street side/,'same'],
 ['make the front yard bigger',/back from the street/,'n.fs>o.fs'],['start over',/first described/,'first']]],
['npv',60,140,'3 bedrooms, tudor with dormers',[
 ['remove the dormers',/dormers/,'!n.dorm'],['put them back',/Undone/,'n.dorm'],['make the kitchen smaller and paint the front door red',/red/,'n.so.cD&&n.r.Kitchen<o.r.Kitchen'],
 ['make bedroom 2 bigger',/./,"/Nothing|could not/.test(say)||n.name['Bedroom 2']>o.name['Bedroom 2']"],['make the house smaller',/./,"/Nothing|could not/.test(say)||n.area<o.area"],['make the house bigger',/./,"/Nothing|could not/.test(say)||n.area>o.area"],
 ['make it a colonial, with a yellow door and add a porch',/yellow/,"n.style==='colonial'&&n.so.cD!==o.so.cD&&n.porch"],['remove the porch but keep the yellow door',/porch/,'!n.porch&&n.so.cD===o.so.cD'],
 ['make the front black and the sides white',/black.*white/,'n.so.fr&&n.so.cW'],['no garage',/arking|garage/,"n.gar==='none'"],['is there a garage?',/no garage/,'same']]],
['den',60,140,'modern house with 3 bedrooms and a 2 car garage',[
 ['how big is the garage',/two cars/,'same'],['add a second garage',/one garage/,'same'],['make it one floor',/one floor|Nothing|nothing/,"/othing/.test(say)||n.fl===1"],['add a second floor',/two floors|already|othing/,"/othing/.test(say)||n.fl===2"],
 ['add a second floor',/./,"n.fl===2"],['make it 4 stories tall',/three floors/,'same'],['add a playroom',/playroom|could not|whole house again/,"/could not|othing was changed/.test(say)?n.sig===o.sig:/Playroom/.test(n.names)"],['looks great, thanks',/./,'same']]],
['chi',25,125,'brick greystone with 3 bedrooms',[
 ['add a window to the living room',/./,"/no clear|could not|othing/.test(say)||n.win>o.win"],['is there a fence',/^No/,'same'],['paint it white',/white/,'n.so.cW'],['undo',/Undone/,'back'],['add a mansard roof',/mansard/,'n.so.rf'],['change the mansard to a flat roof',/flat/,"n.so.roof==='flat'&&!n.so.rf"]]],
['evn',45,130,'ranch with 2 bedrooms',[
 ['make the walls stucco',/stucco/,"n.so.wall==='stucco'"],['only on the front',/front/,'n.so.wallS!=="stucco"'],['take off the porch and add shutters',/./,'!n.porch'],['make it look like a barn',/barn/,"n.so.rf==='gambrel'"],['go back',/Undone/,'back'],['make the front door taller',/one height/,'same'],['what did i change?',/Changes so far/,'same']]],
['npv',60,140,'georgian house, 4 bedrooms, family room, office',[
 ['i only need three bedrooms',/3 bedrooms/,"n.names.match(/edroom/g).length===3"],['undo',/Undone/,'back'],['trade the office and the dining room',/Swapped|could not/,"n.style===o.style"],['add french doors between the office and the living room',/door/,'same'],
 ['make the office door a double door',/single doors/,'same'],['add a double vanity to the primary bath',/fixtures/,'same'],['add a primary suite downstairs',/upstairs/,'same'],['bonus room over the garage',/garage/,'same'],['delete all the closets',/closet/,'same'],
 ['add a breakfast nook',/nook/,'same'],['is there still a pantry?',/^(Yes|No)/,'same'],['what is the biggest bedroom?',/edroom.*sf/,'same'],['do all the bedrooms have closets?',/^Yes/,'same'],['i dont need a mudroom',/mudroom/,"/stays/.test(say)||!/Mudroom/.test(n.names)"],
 ['the kitchen is dark',/window/,'n.style===o.style'],['rename bedroom 2 to nursery',/nursery/,"/Nursery/.test(n.names)"]]],
['nap',80,150,'modern farmhouse, 4 bedrooms',[
 ['make it green with black windows',/green.*black/,'n.so.cW&&n.so.cF'],['make the front door dark green',/green/,"n.style==='farmhouse'&&n.so.cD"],['make the shutters black',/black/,'n.so.cS'],['no wait make them yellow',/yellow/,'n.so.cS!==o.so.cS&&n.so.cW===o.so.cW'],
 ['is the porch still there?',/^Yes/,'same'],['is the front porch screened?',/^No/,'same'],['is the garage on the left or the right?',/(left|right) as seen/,'same'],['make it a side entry garage',/facing/,'same'],['copper gutters',/gutters/,'same'],
 ['would a sunroom fit?',/try/,'same'],['make it a contemporary with a red door',/Contemporary.*red/,"n.style==='contemporary'&&n.size===o.size"],['go back to the modern farmhouse',/farmhouse/,"n.style==='farmhouse'"],['make it greek revival',/Greek/,"n.style==='greek'&&n.size===o.size"],
 ['make it a shingle style house',/Coastal/,"n.style==='coastal'"],['make it scandinavian',/Scandinavian/,"n.style==='scandi'"],['list all my changes',/Changes so far/,'same']]],
['nap',90,140,'colonial with 4 bedrooms',[
 ['add a screened porch',/screened porch behind/,"n.so.xt.bp==='s'&&n.size===o.size"],['how big is the screened porch',/16 ft wide/,'same'],['make the back porch bigger',/now 20 ft/,'n.so.deckW===20'],['remove the screens',/roof stays/,"n.so.xt.bp==='c'"],
 ['take the roof off the deck',/open to the sky/,"!n.so.xt.bp&&n.so.deck==='deck'"],['add a sunroom',/sunroom/,"n.so.xt.bp==='g'"],['remove the sunroom',/off/,'!n.so.xt.bp&&!n.so.deck'],['cover the patio',/covered patio/,"n.so.xt.bp==='c'&&n.so.deck==='patio'"],
 ['make it a modern farmhouse',/Modern farmhouse/,"n.style==='farmhouse'&&n.size===o.size"],['make it mid-century modern',/Mid-century/,"n.style==='midcentury'&&n.size===o.size"],['make it an old farmhouse',/I-house/,"n.style==='ihouse'"],['give it a french country look',/French/,"n.style==='frenchc'"],['make it modern',/Modern infill/,"n.style==='modern'"]]],
['nap',90,140,'ranch with 3 bedrooms',[
 ['add a wraparound porch',/turns the corner/,'n.so.xt.wrap&&n.porch'],['undo',/Undone/,'back'],['add brackets under the eaves',/brackets/,'n.so.xt.brk'],['make it pueblo style',/Pueblo/,"n.style==='pueblo'"],['remove the vigas',/vigas/,'n.so.xt&&!n.so.xt.viga']]],
/* round 3 */
['kc',70,140,'colonial, 3 bedrooms, library',[
 ['turn the library into a playroom',/playroom/i,"/Playroom/.test(n.names)&&!/Library/.test(n.names)"],['make the playroom bigger',/./,"/Playroom/.test(n.names)&&(/could not|othing/.test(say)||n.name.Playroom>=o.name.Playroom)"],['replace bedroom 3 with an office',/office/i,"/could not|othing/.test(say)||n.names.match(/edroom/g).length===2"],
 ['put bedroom 3 back',/./,"n.names.match(/edroom/g).length===3||/othing/.test(say)"],['make the bedrooms bigger',/./,"n.names.match(/edroom/g).length>=o.names.match(/edroom/g).length"],['what did i change?',/hanges/,'same'],['put everything back to how it was at the start',/first described/,'first']]],
['npv',80,150,'two story colonial with 4 bedrooms, shutters and a front porch',[
 ['make the shutters go away',/shutters/,'!n.so.shut'],['paint the house navy',/navy/,'n.so.cW'],['add dormers',/dormer/,'n.dorm'],['take away the dormers',/dormer/,'!n.dorm&&n.so.cW===o.so.cW'],
 ['change the siding to shingles',/shingles/,'n.so.bb===2'],['make the garage one car',/one car/,'n.so.gc===1&&n.size===o.size'],['paint the front door coral',/coral/,'n.so.cD'],['add a black iron fence in front',/fence/,'n.so.xt.fence===2'],['add a pergola in the back',/pergola/,'n.so.xt.perg'],
 ['make it a craftsman, same colors',/[Cc]raftsman/,"n.style==='craftsman'&&n.so.cW===o.so.cW&&n.size===o.size"],['put the chimney on the front',/front/,'same'],['go back to how it was at the beginning',/first described/,'first']]],
['sea',50,120,'four bedroom foursquare, dining room',[
 ['raise the house 3 feet',/raised|ft/,'n.size===o.size'],['add a third floor with a playroom and a bedroom',/third floor|could not/,"/could not/.test(say)||n.fl===3"],['move the office upstairs',/./,"!n.bad.some(x=>!/real|circulation/.test(x))||n.bad.length<=o.bad.length"],['is it still raised?',/^(Yes|No)/,'same']]],
/* round 4 */
['npv',80,150,'two story colonial with 4 bedrooms, vinyl siding, black shutters',[
 ['which side is the garage on?',/right as seen/,'same'],['move the garage to the left side',/left/,'n.size===o.size'],['is the garage on the left or the right?',/left as seen/,'same'],['ditch the garage, the shutters too',/garage[^]*shutters/,"n.gar==='none'&&!n.so.shut"],
 ['paint the front door yellow',/yellow/,'n.so.cD'],["i don't like the yellow, make it red",/red/,'n.so.cD!==o.so.cD&&n.so.cW===o.so.cW'],['add a pergola in the back',/pergola/,'n.so.xt.perg'],['make it a craftsman',/[Cc]raftsman/,'n.so.xt.perg&&n.size===o.size'],
 ['add a second chimney',/chimney/,'n.size===o.size'],['how many chimneys are there?',/two chimneys/,'same'],['get rid of the bay window',/no bay window/,'same'],['add a lamp post by the walk',/lamp posts/,'same'],['make it a split level',/ranch/,'same']]],
['kc',90,140,'barndominium, 1 story, 3 beds, red walls with a big porch',[
 ['make the roof pitch lower n the porch deeper',/roof[^]*porch/,'n.so.pitch&&n.so.pd>(o.so.pd||0)&&n.porch'],['nah the red is too dark, one shade lighter',/lighter/,'n.so.cW!==o.so.cW&&n.win===o.win'],['paint just the columns grey',/columns/,'n.so.cCl&&n.so.cW===o.so.cW'],
 ['paint it gray and make the windows black',/black/,'n.so.cF'],['go back to the red but keep the black windows',/red again/,'n.so.cW!==o.so.cW&&n.so.cF===o.so.cF'],['revert to before the wing',/did not ask/,'same'],['what stayed the same when u changed the style',/plan/,'same']]],
['npv',60,140,'dutch colonial, 2 floors, 3 bedrooms',[
 ['add dormers',/barn roof/,'same'],['make the gambrel green',/green/,'n.so.cR'],['what color is the roof',/green/,'same'],['forget the green',/roof/,'!n.so.cR'],['make it a federal style house',/nearest/,"n.style==='colonial'&&n.size===o.size"],['make it cape dutch',/nearest/,"n.style==='dutchcol'"]]],
['npv',90,140,'brick colonial, 5 bedrooms, 2 floors, 2 car garage',[
 ['add a sunroom on the back',/sunroom/,"n.so.xt.bp==='g'&&n.names===o.names&&n.r['Living room']===o.r['Living room']"],['undo',/Undone/,'back'],['add a deck behind the house',/deck/,"n.so.deck==='deck'&&n.names===o.names"],['make the front windows arched',/arch/,'n.so.xt.arch'],['i changed my mind about the arches, make them regular',/straight/,'!n.so.xt.arch']]],
['npv',60,140,'colonial, 4 bedrooms, office',[
 ['the office should be as far as possible from the kitchen',/office/,'n.size===o.size'],['i do want a laundry, upstairs, near the bedrooms, small is fine',/laundry on floor 2/,'/Laundry/.test(n.names)'],['remove the nursery',/no nursery/,'same'],['add an office downstairs',/already/,'same'],['add a laundry chute',/chute/,'same']]],
];
(async()=>{const b=await chromium.launch(),bad=[];let N=0;await Promise.all([0,1,2].map(async k=>{const p=await b.newPage({viewport:{width:1200,height:700}});p.on('pageerror',e=>bad.push('PAGE ERROR '+e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&bad.push('CONSOLE '+m.text().slice(0,200)));await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+APP+'#arlotest');
 for(const [i,[c,W,D,d,L]] of T.map((x,i)=>[i,x]).filter(([i])=>i%3===k)){await p.evaluate(([c,W,D])=>{localStorage.clear();__A.reset(c,'sf');Object.assign(__A.S,{W,D});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[c,W,D]);await p.reload();await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('bFlat').click();document.getElementById('openplan').click()});await p.fill('#dtext',d);await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:60000});
  const st=()=>p.evaluate(()=>{const S=__A.S,P=S.plan,o=__A.buildOBJ(),so=Object.assign({},S.so||{}),r={},name={};delete so.ask;P.gen.forEach(g=>g.rooms.forEach(q=>{const a=q.parts.reduce((t,x)=>t+x.w*x.h,0);r[q.type]=Math.max(r[q.type]||0,a);name[q.name]=a}));return{so,r,name,names:Object.keys(name).join(),style:S.style,size:Math.round(P.w)+'x'+Math.round(P.d),area:P.w*P.d*P.gen.length,fl:P.gen.length,fs:S.fs,gar:__A.calc(S).gt||'none',win:P.gen.reduce((t,g)=>t+g.wins.length,0),dorm:/^[go] dormers/m.test(o),porch:/^[go] porch_deck/m.test(o),bad:__A.bad(),sig:JSON.stringify([P.gen.map(g=>[g.rooms.map(q=>[q.name,q.parts]),g.wins,g.doors]),so,S.style,S.fs,S.gt,S.fx||0])}});
  const H=[await st()];for(const [t,re,want] of L){N++;const say=await p.evaluate(t=>{const n=document.querySelectorAll('#mlog>*').length;document.getElementById('min').value=t;document.getElementById('mform').dispatchEvent(new Event('submit',{cancelable:true}));return[...document.querySelectorAll('#mlog>*')].slice(n).filter(e=>e.className==='ai').map(e=>e.textContent).join(' ')},t),n=await st(),o=H[H.length-1],w=[];
   if(!re.test(say))w.push('the answer does not fit');const ok=want==='same'?n.sig===o.sig:want==='back'?n.sig===(H[H.length-2]||o).sig:want==='first'?n.sig===H[0].sig:!!new Function('n','o','say','return '+want)(n,o,say);if(!ok)w.push('the house is not "'+want+'"');if(n.bad.length>o.bad.length)w.push('breaks '+n.bad[0]);if(process.env.SHOW)console.log(c+W+' '+t+' < '+say.slice(0,160));if(w.length)bad.push(c+W+' "'+t+'": '+w.join('; ')+' ('+say.slice(0,200)+')');H.push(n)}}}));
 await b.close();bad.forEach(x=>console.log('   - '+x));console.log(N+' messages, problems: '+bad.length);process.exit(bad.length?1:0)})();
