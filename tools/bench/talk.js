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
 ['swap bedroom 2 and bedroom 3',/same kind/,'same'],['add a roof deck',/can't/,'same'],['add a balcony at the back',/balcony at the back/,'n.size===o.size&&n.names===o.names'],['undo',/Undone/,'back'],
 ['make the front yard bigger',/back from the street/,'n.fs>o.fs'],['start over',/first described/,'first']]],
['npv',60,140,'3 bedrooms, tudor with dormers',[
 ['remove the dormers',/dormers/,'!n.dorm'],['put them back',/Undone/,'n.dorm'],['make the kitchen smaller and paint the front door red',/red/,'n.so.cD&&n.r.Kitchen<o.r.Kitchen'],
 ['make bedroom 2 bigger',/./,"/Nothing|could not/.test(say)||n.name['Bedroom 2']>o.name['Bedroom 2']"],['make the house smaller',/./,"/Nothing|could not/.test(say)||n.area<o.area"],['make the house bigger',/./,"/Nothing|could not/.test(say)||n.area>o.area"],
 ['make it a colonial, with a yellow door and add a porch',/yellow/,"n.style==='colonial'&&n.so.cD!==o.so.cD&&n.porch"],['remove the porch but keep the yellow door',/porch/,'!n.porch&&n.so.cD===o.so.cD'],
 ['make the front black and the sides white',/black.*white/,'n.so.fr&&n.so.cW'],['no garage',/arking|garage/,"n.gar==='none'"],['is there a garage?',/no garage/,'same']]],
['den',60,140,'modern house with 3 bedrooms and a 2 car garage',[
 ['how big is the garage',/two cars/,'same'],['add a second garage',/one garage/,'same'],['make it one floor',/one floor|top floor|Nothing|nothing/,"/othing/.test(say)||n.fl===1"],['add a second floor',/two floors|already|othing/,"/othing/.test(say)||n.fl===2"],
 ['add a second floor',/./,"n.fl===2"],['make it 4 stories tall',/three floors/,'same'],['add a playroom',/playroom|could not|whole house again/,"/could not|othing was changed/.test(say)?n.sig===o.sig:/Playroom/.test(n.names)"],['looks great, thanks',/./,'same']]],
['chi',25,125,'brick greystone with 3 bedrooms',[
 ['add a window to the living room',/./,"/no clear|could not|othing/.test(say)||n.win>o.win"],['is there a fence',/^No/,'same'],['paint it white',/white/,'n.so.cW'],['undo',/Undone/,'back'],['add a mansard roof',/mansard/,'n.so.rf'],['change the mansard to a flat roof',/flat/,"n.so.roof==='flat'&&!n.so.rf"]]],
['evn',45,130,'ranch with 2 bedrooms',[
 ['make the walls stucco',/stucco/,"n.so.wall==='stucco'"],['only on the front',/front/,'n.so.wallS!=="stucco"'],['take off the porch and add shutters',/./,'!n.porch'],['make it look like a barn',/barn/,"n.so.rf==='gambrel'"],['go back',/Undone/,'back'],['make the front door taller',/one height/,'same'],['what did i change?',/Changes so far/,'same']]],
['npv',60,140,'georgian house, 4 bedrooms, family room, office',[
 ['i only need three bedrooms',/3 bedrooms/,"n.names.match(/edroom/g).length===3"],['undo',/Undone/,'back'],['trade the office and the dining room',/Swapped|could not/,"n.style===o.style"],['add french doors between the office and the living room',/door/,'same'],
 ['make the office door a double door',/single doors/,'same'],['add a double vanity to the primary bath',/fixtures/,'same'],['add a primary suite downstairs',/on the first floor now/,"n.sig!==o.sig"],['undo',/Undone/,'back'],['add a bedroom downstairs',/primary suite/,'same'],['bonus room over the garage',/garage/,'same'],['delete all the closets',/closet/,'same'],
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
 ['change the siding to shingles',/shingle/,'n.so.bb===2'],['make the garage one car',/one car/,'n.so.gc===1&&n.size===o.size'],['paint the front door coral',/coral/,'n.so.cD'],['add a black iron fence in front',/fence/,'n.so.xt.fence===2'],['add a pergola in the back',/pergola/,'n.so.xt.perg'],
 ['make it a craftsman, same colors',/[Cc]raftsman/,"n.style==='craftsman'&&n.so.cW===o.so.cW&&n.size===o.size"],['put the chimney on the front',/front/,'same'],['go back to how it was at the beginning',/first described/,'first']]],
['sea',50,120,'four bedroom foursquare, dining room',[
 ['raise the house 3 feet',/raised|ft/,'n.size===o.size'],['add a third floor with a playroom and a bedroom',/third floor|could not/,"/could not/.test(say)||n.fl===3"],['move the office upstairs',/./,"!n.bad.some(x=>!/real|circulation/.test(x))||n.bad.length<=o.bad.length"],['is it still raised?',/^(Yes|No)/,'same']]],
/* round 4 */
['npv',80,150,'two story colonial with 4 bedrooms, vinyl siding, black shutters',[
 ['which side is the garage on?',/right as seen/,'same'],['move the garage to the left side',/left/,'n.size===o.size'],['is the garage on the left or the right?',/left as seen/,'same'],['ditch the garage, the shutters too',/garage[^]*shutters/,"n.gar==='none'&&!n.so.shut"],
 ['paint the front door yellow',/yellow/,'n.so.cD'],["i don't like the yellow, make it red",/red/,'n.so.cD!==o.so.cD&&n.so.cW===o.so.cW'],['add a pergola in the back',/pergola/,'n.so.xt.perg'],['make it a craftsman',/[Cc]raftsman/,'n.so.xt.perg&&n.size===o.size'],
 ['add a second chimney',/chimney/,'n.size===o.size'],['how many chimneys are there?',/two chimneys/,'same'],['get rid of the bay window',/no bay window/,'same'],['add a lamp post by the walk',/lamp posts/,'same'],['make it a split level',/split level/,"n.split||/othing was changed/.test(say)&&n.sig===o.sig"]]],
['kc',90,140,'barndominium, 1 story, 3 beds, red walls with a big porch',[
 ['make the roof pitch lower n the porch deeper',/roof[^]*porch/,'n.so.pitch&&n.so.pd>(o.so.pd||0)&&n.porch'],['nah the red is too dark, one shade lighter',/lighter/,'n.so.cW!==o.so.cW&&n.win===o.win'],['paint just the columns grey',/columns/,'n.so.cCl&&n.so.cW===o.so.cW'],
 ['paint it gray and make the windows black',/black/,'n.so.cF'],['go back to the red but keep the black windows',/red again/,'n.so.cW!==o.so.cW&&n.so.cF===o.so.cF'],['revert to before the wing',/did not ask/,'same'],['what stayed the same when u changed the style',/plan/,'same']]],
['npv',60,140,'dutch colonial, 2 floors, 3 bedrooms',[
 ['add dormers',/comes down over the second floor, with one dormer/,'same'],['make the gambrel green',/green/,'n.so.cR'],['what color is the roof',/green/,'same'],['forget the green',/roof/,'!n.so.cR'],['make it a federal style house',/Georgian/,"n.style==='georgian'&&n.size===o.size"],['make it cape dutch',/nearest/,"n.style==='dutchcol'"]]],
['npv',90,140,'brick colonial, 5 bedrooms, 2 floors, 2 car garage',[
 ['add a sunroom on the back',/sunroom/,"n.so.xt.bp==='g'&&n.names===o.names&&n.r['Living room']===o.r['Living room']"],['undo',/Undone/,'back'],['add a deck behind the house',/deck/,"n.so.deck==='deck'&&n.names===o.names"],['make the front windows arched',/arch/,'n.so.xt.arch'],['i changed my mind about the arches, make them regular',/straight/,'!n.so.xt.arch']]],
['npv',60,140,'colonial, 4 bedrooms, office',[
 ['the office should be as far as possible from the kitchen',/Moved the office/,'n.size===o.size&&n.names===o.names'],['i do want a laundry, upstairs, near the bedrooms, small is fine',/upstairs already/,'/Laundry/.test(n.names)'],['remove the nursery',/no nursery/,'same'],['add an office downstairs',/already/,'same'],['add a laundry chute',/chute/,'same']]],
/* split levels, basements, roof decks, and the parts that give a style its character */
['npv',75,140,'split level house with 3 bedrooms and 2.5 baths',[
 ['is it a split level?',/^Yes/,'same'],['make the kitchen bigger',/up from/,'n.split&&n.r.Kitchen>o.r.Kitchen'],['make the living room smaller',/down from|can't/,'n.split'],['make it a craftsman',/[Cc]raftsman/,"n.split&&n.style==='craftsman'&&n.size===o.size"],['make it modern',/[Mm]odern/,'n.split&&n.size===o.size'],['remove the garage',/bedrooms stand over the garage/,'same'],['add a basement',/basement/,'n.bsm&&n.split'],['no basement',/basement/,'!n.bsm&&n.split'],['move the garage to the left',/left/,'n.split&&n.size===o.size'],['remove the split level',/over each other/,'!n.split&&!n.bad.length'],['make it a split foyer',/split level/,'n.split'],['undo',/Undone/,'back']]],
['evn',60,140,'modern house with 3 bedrooms',[
 ['add a roof deck',/roof deck/i,'n.rdk&&n.size===o.size'],['take off the roof deck',/roof deck/i,'!n.rdk'],['show me another version',/./,"n.sig!==o.sig&&n.size===o.size&&n.style===o.style"],['undo',/Undone/,'back'],['floor to ceiling windows',/floor/,'n.size===o.size&&n.names===o.names'],['metal siding',/metal/,'n.size===o.size'],['add a balcony at the back',/balcony/,'n.size===o.size'],['add a portal around the door',/./,"n.size===o.size&&n.win===o.win"],['add breeze blocks',/block/,'n.size===o.size&&n.win===o.win']]],
['nap',70,140,'spanish house with 4 bedrooms',[
 ['arched windows',/arch/,'n.win===o.win&&n.size===o.size'],['make the front door arched',/arch|already/,'n.win===o.win&&n.size===o.size'],['take off the iron grilles',/grille/,'n.size===o.size'],['add a shaped parapet',/flat roof/,'n.size===o.size'],['make the front door modern',/door/,'n.size===o.size&&n.win===o.win'],['try other colors',/colou?r/,'n.sig!==o.sig&&n.size===o.size'],['undo',/Undone/,'back'],['make the porch posts square',/post|porch|column/,'n.size===o.size'],['carriage garage doors',/garage/,'n.size===o.size'],['what does the front door look like',/door/,'same'],['add gooseneck lights',/no free wall|light/,'n.size===o.size']]],,
/* round 5: rooms, the garage and the outside in everyday words */
['den',80,150,'two story house, 4 bedrooms, playroom',[
 ['remove the playroom',/playroom/,'!/Playroom/.test(n.names)'],['list the rooms',/Floor 1[^]*Floor 2/,'same'],['add a playroom',/playroom/i,'/Playroom/.test(n.names)||n.sig===o.sig'],['study\'s useless. either make it a bedroom or give it to the living room',/study|Study/,'n.bad.length===0'],['make the doors wider',/2 ft 8/,'same']]],
['evn',80,150,'two story house, 3 bedrooms, no garage',[
 ['add a two car garage on the left, attached',/on the left[^]*two cars/,"n.gar!=='none'"],['where is the garage',/on the left/,'same'],['undo',/Undone/,'first'],['add a basement',/rec room/,'n.bsm'],['how big is the house with the basement',/basement of/,'same']]],
['kc',80,150,'split level, 3 bedrooms',[
 ['swap the kitchen and the dining room',/Swapped/,'n.split&&n.size===o.size'],['how many levels does the house have',/[Tt]hree/,'same'],['make the lower level a home theater',/theater/,"/theater/i.test(n.names)&&n.split"],['make it a regular two story house',/over each other/,'!n.split']]],
['npv',80,150,'craftsman bungalow, 3 bedrooms',[
 ['take the braces off but keep the piers',/braces/,'n.size===o.size'],['nix the porch',/porch/,'!n.porch'],['undo everything since the braces',/./,'n.size===o.size'],['no windows on the left side of the living room',/left/,'n.size===o.size']]],
['npv',80,150,'colonial, 4 bedrooms, 2 floors, balcony at the back',[
 ['swap the balcony to the front',/street/,'n.size===o.size&&n.names===o.names'],['make it one floor',/one floor/,'n.fl===1'],['undo',/Undone/,'back'],['make the front door a dutch door',/Dutch/,'n.win===o.win'],['make it a farmhouse',/[Ff]armhouse/,'n.size===o.size&&n.win===o.win']]],
/* round 6: wishes are no orders, what the last change did, one floor, feet */
['npv',70,140,'two story, 4 bedrooms',[
 ["i don't want any noise in bedroom 3",/stays|Nothing/,'same'],['take a little off the living room',/living room/,"!!n.name['Living room']&&n.name['Living room']<=o.name['Living room']"],['what did that change',/last change/,'same'],['give the extra space to bedroom 2',/[Bb]edroom 2/,"!n.name['Bedroom 5']&&n.name['Bedroom 2']>=o.name['Bedroom 2']"],
 ['which room got smaller',/Smaller|No room/,'same'],['is the laundry upstairs',/floor|no laundry/,'same'],['how many square feet is the second floor',/second floor has about/,'same'],['what is the smallest room on the first floor',/first floor/,'same']]],
['evn',60,140,'two story, 3 bedrooms',[
 ['take a little off the living room',/living room/,'n.names===o.names'],['undo',/Undone/,'back'],['make the living room bigger',/living room/,"n.name['Living room']>o.name['Living room']&&n.names===o.names"],['make the study twice as big',/study/,'n.names===o.names'],['do the stairs go up from the entry',/steps/,'same'],['does every bedroom have its own window',/Yes|No/,'same'],['could my parents sleep downstairs',/upstairs/,'same'],["we don't want it over the living room",/living room/,'same']]],
['npv',90,140,'colonial, 5 bedrooms, 3 baths, 2 floors',[
 ['turn bedroom 5 into a gym',/gym/,"!!n.name['Gym']"],['put it in the basement then',/basement/,"!n.name['Gym']&&!!n.bsm&&!!n.name['Bedroom 5']"],['undo',/Undone/,'back']]],
['bwn',50,130,'craftsman, 3 bedrooms, no garage',[
 ['can i walk from the garage into the house',/no garage/,'same'],['put in a garage for one car',/one car/,'n.names===o.names'],['does the garage have a door into the house',/behind the house/,'same'],['will my truck fit in the garage',/20 ft/,'same']]],
['kc',100,160,'two story house with 5 bedrooms, office, library, family room',[
 ['get rid of the library',/library/,"!n.name['Library']&&!!n.name['Office']"],['undo',/Undone/,'back'],['make the kitchen 12 feet deep',/ft|already/,"n.name['Kitchen']>=.75*o.name['Kitchen']"]]],
/* round 6 */
['kc',80,140,'craftsman house, 3 bedrooms, front porch',[
 ['paint the walls sage',/sage/,'n.so.cW'],['make the porch deeper',/deeper/,'n.so.pd>(o.so.pd||0)'],['paint the door red',/red/,'n.so.cD'],
 ['go back to the original color of the walls',/Took back/,'!n.so.cW&&n.so.cD===o.so.cD&&n.so.pd===o.so.pd'],['i take back the red',/Took back/,'!n.so.cD&&n.so.pd===o.so.pd']]],
['sea',80,150,'hamptons style shingle house w/ 4 bedrooms',[
 ['crisp white trim + navy door. and columns, the round kind, in pairs',/navy/,'n.so.cT&&n.so.cD'],['anything but gray for the trim',/Which color/,'same'],['make the gable white',/gables/,'n.so.gsh&&!n.so.cW']]],
['kc',100,160,'modern farmhouse 4 bdrm',[
 ['board and batten in black, windows white not black',/white/,'n.so.bb&&n.so.cW&&n.so.cF&&n.so.cW!==n.so.cF'],['metal roof on the porch only',/porch/,"n.so.prm==='metal'&&!n.so.rm"]]],
['npv',70,140,'colonial, 4 bedrooms, 2 car garage',[
 ['add a trellis over the garage',/trellis/,'n.so.xt.gpr'],['remove the garage trellis',/trellis/,'!n.so.xt.gpr'],['make it 3 dormers',/three/,'n.so.dn===3&&n.dorm'],['only two of them',/two/,'n.so.dn===2']]],
['npv',60,140,'scandinavian house, black, 3 bedrooms',[
 ['wood on the sides, black on the front',/black/,'n.so.fr&&n.sig!==o.sig'],['undo',/Undone/,'back']]],
['nola',30,120,'coastal house',[
 ['add dormers',/no room/,'same'],['gables on the sides',/runs along the street already/,'same']]],
['aus',70,140,'pueblo house, 3 bedrooms',[
 ['remove the roof spouts',/spouts/,'!n.so.xt.spout'],['add canales',/spouts/,'n.so.xt.spout'],['make it a storybook cottage',/English cottage/,"n.style==='englishc'&&n.size===o.size"],['make it tuscan',/Mediterranean/,"n.style==='medit'&&n.size===o.size"],['make it a folk victorian',/Folk Victorian/,"n.style==='folkvic'"],['make it victorian',/Queen Anne/,"n.style==='queenanne'"],['make it georgian',/Georgian/,"n.style==='georgian'&&n.size===o.size"],['make it minimal traditional',/Minimal Traditional/,"n.style==='mintrad'"],['make it lowcountry',/Lowcountry/,"n.style==='lowcountry'"],['make it acadian',/Acadian/,"n.style==='acadian'"]]],
['npv',70,140,'colonial, 4 bedrooms, no garage',[
 ['add log walls',/logs/,'n.so.xt.logs&&n.size===o.size'],['remove the log walls',/log/,'!n.so.xt.logs'],['make it a log cabin',/Log cabin/,"n.style==='logcabin'&&n.size===o.size"],['make it art deco',/Streamline/,"n.style==='moderne'&&n.size===o.size"],['show me other colors',/./,'n.size===o.size'],['make it second empire',/Second Empire/,"n.style==='empire'&&n.size===o.size"],['make it a transitional house',/Transitional/,"n.style==='transit'"],['make it mission style',/Mission/,"n.style==='mission'&&n.size===o.size"],['remove the curved gable',/curved gable/,'!n.so.xt.mgab'],['add speed lines',/bands/,'n.so.xt.spdl']]],
['npv',70,150,'english cottage, two floors, 3 bedrooms',[
 ['put my bedroom on the first floor',/first floor now/,'n.sig!==o.sig'],['can the garage go under the second floor',/primary suite/,'same'],['move the primary suite back up',/upstairs again/,'n.sig!==o.sig']]],
['npv',60,140,'colonial, 4 bedrooms',[['bedroom 2 should be a nursery',/nursery/,'/Nursery/.test(n.names)'],['the dining room should be a bit lighter',/./,'same'],['i really want to paint the house blue',/blue/,'n.so.cW'],['stone on the first floor and siding above',/stone/,'n.sig!==o.sig'],['paint the front door red',/red/,'n.so.cD'],['no stone on the first floor',/as they were before/,'n.so.cD&&n.so.cW']]],
['npv',60,140,'colonial, 4 bedrooms',[['i would like a modern house',/Modern/,"n.style==='modern'&&n.size===o.size"],['i want a red brick farmhouse',/brick/,"n.style==='farmhouse'&&n.so.wall==='brick'"],['i want a black and white farmhouse',/white and the trim black/,"n.style==='farmhouse'"],['we want a white craftsman with a green door',/green/,"n.style==='craftsman'&&n.so.cD"],['i want a modern kitchen',/kitchen/,'same'],['can we have a spanish style home',/Spanish/,"n.style==='spanish'"]]],
['npv',60,140,'colonial, 4 bedrooms',[['two garage doors',/two single/,'n.so.gd===2&&n.size===o.size'],['just one garage door',/one wide/,'n.so.gd===1&&n.size===o.size'],['craftsman garage door',/carriage/,'n.size===o.size&&n.names===o.names'],['a nicer garage door',/Nothing was changed/,'same'],['pretty garage',/Nothing was changed/,'same']]],
['npv',60,140,'dutch colonial',[['add dormers',/comes down over the second floor, with one dormer/,'same']]],
['npv',60,140,'ranch 3 bedrooms',[['add two dormers',/dormers/,'n.dorm'],['remove the dormers',/dormers/,'!n.dorm']]],
/* round 7: rooms and floors */
['kc',80,150,'modern farmhouse, 3 floors, 6 bedrooms',[
 ['i dont need three floors, two is plenty but i do still want the 6 beds',/two floors now/,'n.fl===2&&(n.names.match(/bedroom/gi)||[]).length===6']]],
['bwn',80,140,'2 story farmhouse, 4 bedrooms, 3.5 baths, office, pantry, 3 car garage',[
 ['go from a 3 car garage to a 1 car garage',/one car/,"n.gar!=='none'"],['is it far from the kitchen to the garage?',/ft|beside/,'same']]],
['npv',90,150,'contemporary two story, 3 bedrooms, detached garage',[
 ['remove the window in the powder room',/no window|Nothing was changed|window/,'n.names===o.names'],['make the whole house bigger',/now about/,'n.area>o.area&&!!n.r.Laundry'],['make it a little smaller again',/now about/,'n.area<o.area']]],
['npv',90,150,'modern farmhouse, 4 bedrooms',[
 ['remove the attached garage',/No garage/,"n.gar==='none'&&!!n.r.Laundry"],['how many kitchens are there?',/^One/,'same'],['how many staircases are there',/^One/,'same']]],
['evn',60,140,'colonial, two floors, 4 bedrooms, library, no garage',[
 ['two offices, we both work from home',/office/,'n.sig!==o.sig'],['get the library out of the plan',/library/,'!/library/i.test(n.names)']]],
['den',60,130,'ranch, 2 bedrooms',[
 ['add a door from the primary bedroom to the back yard',/sliding glass door/,'n.size===o.size&&n.names===o.names&&n.sig!==o.sig'],['undo',/Undone/,'back']]],
['npv',80,150,'colonial, two stories, 3 bedrooms, gym',[
 ['the gym shud be in the basement not up here',/basement/,'!!n.bsm'],['how tall is the house?',/ft to the eave/,'same']]],
/* round 7: the outside */
['npv',80,140,'craftsman 4 bedrooms',[
 ['make it an english cottage',/English cottage/,"n.style==='englishc'&&n.size===o.size"],['go back to the craftsman style',/raftsman/,"n.style==='craftsman'&&n.size===o.size"]]],
['npv',80,150,'log cabin, one story, 3 bedrooms',[
 ['white siding instead of logs',/without logs/,'!(n.so.xt||{}).logs&&n.size===o.size'],['make the walls logs again',/logs/,'n.so.xt.logs'],['add a round window near the front door',/don't draw round/,'same']]],
['npv',80,150,'colonial 4 bedrooms',[
 ['add a wing on the right',/wing on the right/,'n.sig!==o.sig'],['put the garage on the left',/on the left/,'n.sig!==o.sig'],['is the wing on the right?',/No, the wing stands on the left/,'same']]],
['npv',80,150,'second empire house, 4 bedrooms',[
 ['paint the walls light yellow',/yellow/,'n.size===o.size&&n.names===o.names'],['are the walls yellow?',/^Yes/,'same'],['no iron cresting',/cresting/,'!(n.so.xt||{}).crst&&n.size===o.size'],['add iron cresting',/cresting/,'n.so.xt.crst']]],
['npv',80,150,'colonial 3 bedrooms, blue',[
 ['paint it all charcoal, not the trim though',/charcoal/,'n.size===o.size&&n.names===o.names'],['a dutch door in sage',/Dutch door/,'n.size===o.size'],['make the walls sage',/sage/,'n.size===o.size'],['undo. also a red door',/red/,'n.size===o.size']]],
/* round 8: rooms and parts that were not drawn before, and the newest styles */
['npv',70,140,'two story colonial with 4 bedrooms',[
 ['add an elevator',/elevator/,"/Elevator/.test(n.names)&&n.fl===2"],['is there an elevator?',/^Yes/,'same'],['take the elevator out',/Took the elevator out/,"!/Elevator/.test(n.names)"],
 ['turn bedroom 2 into a loft',/is a loft now/,"/Loft/.test(n.names)"],['make it smaller',/now about/,"n.area<o.area&&/Loft/.test(n.names)&&!!n.r.Laundry"],['make the loft bigger',/space the rooms upstairs leave/,'same']]],
['npv',70,150,'craftsman with 3 bedrooms',[
 ['add a guest house',/guest house in the back yard/,'n.size===o.size&&n.names===o.names&&n.obj!==o.obj'],['remove the guest house',/./,'n.obj!==o.obj&&n.size===o.size'],['add a courtyard',/courtyard/,'n.size===o.size&&n.names===o.names&&n.obj!==o.obj'],['remove the courtyard',/./,'n.size===o.size&&n.obj!==o.obj']]],
['npv',70,140,'monterey house with 3 bedrooms',[
 ['is there a balcony?',/^Yes/,'same'],['remove the balcony',/Took off/,'n.size===o.size&&!n.so.xt.hbal'],['undo',/Undone/,'back'],['make it an a-frame',/A-frame/,"n.style==='aframe'&&n.size===o.size"],['make it japanese',/Japanese/,"n.style==='japanmod'&&n.size===o.size"],['make it usonian',/Usonian/,"n.style==='usonian'&&n.size===o.size"],['make it french creole',/Creole/,"n.style==='creole'&&n.size===o.size"],['make it modern spanish',/Modern Spanish/,"n.style==='modspan'&&n.size===o.size"]]],
['npv',70,140,'one story modern house',[
 ['raise the roof over the living room',/Raised the roof/,'n.so.xt.hiro&&n.size===o.size&&n.names===o.names'],['no raised roof',/Took off/,'!n.so.xt.hiro'],['paint the balcony green',/no balcony/,'same']]],
['npv',80,150,'victorian with 4 bedrooms',[
 ['add a square tower',/tower/,"n.so.tur==='q'&&n.size===o.size&&n.names===o.names"],['add round windows',/round/,'n.so.xt.ocu&&n.size===o.size']]]
];
(async()=>{const b=await chromium.launch(),bad=[];let N=0;await Promise.all([0,1,2].map(async k=>{const p=await b.newPage({viewport:{width:1200,height:700}});p.on('pageerror',e=>bad.push('PAGE ERROR '+e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&bad.push('CONSOLE '+m.text().slice(0,200)));await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+APP+'#arlotest');
 for(const [i,[c,W,D,d,L]] of T.map((x,i)=>[i,x]).filter(([i])=>!process.env.FROM||i>=+process.env.FROM).filter(([i])=>i%3===k)){await p.evaluate(([c,W,D])=>{localStorage.clear();__A.reset(c,'sf');Object.assign(__A.S,{W,D});__A.rear();localStorage.setItem('siteTest3',JSON.stringify(__A.S))},[c,W,D]);await p.reload();await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('bFlat').click();document.getElementById('openplan').click()});await p.fill('#dtext',d);await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:60000});
  const st=()=>p.evaluate(()=>{const S=__A.S,P=S.plan,o=__A.buildOBJ(),so=Object.assign({},S.so||{}),r={},name={};delete so.ask;P.gen.forEach(g=>g.rooms.forEach(q=>{const a=q.parts.reduce((t,x)=>t+x.w*x.h,0);r[q.type]=Math.max(r[q.type]||0,a);name[q.name]=a}));return{so,r,name,names:Object.keys(name).join(),style:S.style,size:Math.round(P.w)+'x'+Math.round(P.d),area:P.w*P.d*P.gen.length,fl:P.gen.length,fs:S.fs,split:__A.vols().some(v=>v.dz>1),bsm:P.bsm||0,rdk:P.rdk||0,obj:o.split('\n').filter(l=>/^[go] /.test(l)).join(' '),gar:__A.calc(S).gt||'none',win:P.gen.reduce((t,g)=>t+g.wins.length,0),dorm:/^[go] dormers/m.test(o),porch:/^[go] porch_deck/m.test(o),bad:__A.bad(),sig:JSON.stringify([P.gen.map(g=>[g.rooms.map(q=>[q.name,q.parts]),g.wins,g.doors]),so,S.style,S.fs,S.gt,S.fx||0,P.bsm||0,P.rdk||0])}});
  const H=[await st()];for(const [t,re,want] of L){N++;const say=await p.evaluate(t=>{const n=document.querySelectorAll('#mlog>*').length;document.getElementById('min').value=t;document.getElementById('mform').dispatchEvent(new Event('submit',{cancelable:true}));return[...document.querySelectorAll('#mlog>*')].slice(n).filter(e=>e.className==='ai').map(e=>e.textContent).join(' ')},t),n=await st(),o=H[H.length-1],w=[];
   if(!re.test(say))w.push('the answer does not fit');const ok=want==='same'?n.sig===o.sig:want==='back'?n.sig===(H[H.length-2]||o).sig:want==='first'?n.sig===H[0].sig:(()=>{try{return!!new Function('n','o','say','return '+want)(n,o,say)}catch(e){return false}})();if(!ok)w.push('the house is not "'+want+'"');if(n.bad.length>o.bad.length)w.push('breaks '+n.bad[0]);if(process.env.SHOW)console.log(c+W+' '+t+' < '+say.slice(0,160));if(w.length)bad.push(c+W+' "'+t+'": '+w.join('; ')+' ('+say.slice(0,200)+')');H.push(n)}}}));
 await b.close();bad.forEach(x=>console.log('   - '+x));console.log(N+' messages, problems: '+bad.length);process.exit(bad.length?1:0)})();
