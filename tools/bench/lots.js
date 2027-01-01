// Lots anywhere in the US: node bench/lots.js   (from tools/)
// No live service is called: every request is answered here with a made-up reply of the service's shape. Leaflet is served from a local copy
// (`npm i leaflet@1.9.4`, or LEAFLET=<folder with leaflet.js and leaflet.css>). BASE=<an older index.html> also checks that a Cook County parcel gives
// the same lot, zoning, mass and plan as it did there. SHOT=<prefix> writes screenshots of the lot check.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),zlib=require('zlib');
const LF=process.env.LEAFLET||(()=>{try{return path.dirname(require.resolve('leaflet/dist/leaflet.js'))}catch(e){console.log('Leaflet is needed: npm i leaflet@1.9.4, or set LEAFLET=<its dist folder>');process.exit(2)}})();
const APP=path.resolve(__dirname,'../../index.html'),FT=3.28084;
/* one plain square for every map tile */
const png=(()=>{const crc=b=>{let c=~0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c>>>1^(0xedb88320&-(c&1))}return ~c>>>0},chunk=(t,d)=>{const h=Buffer.alloc(4),e=Buffer.alloc(4),b=Buffer.concat([Buffer.from(t),d]);h.writeUInt32BE(d.length);e.writeUInt32BE(crc(b));return Buffer.concat([h,b,e])},ih=Buffer.alloc(13);ih.writeUInt32BE(256,0);ih.writeUInt32BE(256,4);ih[8]=8;ih[9]=2;
 const raw=Buffer.alloc(256*769);for(let y=0;y<256;y++)for(let x=0;x<256;x++)raw.set(x<2||y<2?[96,104,90]:[112,122,104],y*769+1+x*3);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])})();
const BOISE={lat:43.6001,lon:-116.2001,address:{house_number:'1420',road:'Test Street',city:'Boise',state:'Idaho'}},COOK={lat:41.9300,lon:-87.7100,address:{house_number:'3100',road:'Test Avenue',city:'Chicago',state:'Illinois'}},COOKGAP={lat:41.7000,lon:-87.7000,address:{house_number:'1',road:'Gap Road',city:'Chicago',state:'Illinois'}};
const PLACES={boise:BOISE,'3100':COOK,'gap road':COOKGAP};
const near=(a,lat,lon)=>Math.hypot(a.lat-lat,a.lon-lon)<.01;
const deg=(o,e,n)=>[o.lon+e/FT/(111320*Math.cos(o.lat*Math.PI/180)),o.lat+n/FT/111320];
const way=(o,tags,pts)=>({type:'way',tags,geometry:pts.map(p=>{const [lon,lat]=deg(o,...p);return{lat,lon}})});
/* a street 70 ft north of the point, a house either side */
const osm=o=>({elements:[way(o,{highway:'residential',name:'Test Street'},[[-500,70],[500,70]]),...[-75,75].map(x=>way(o,{building:'house'},[[x-18,-20],[x+18,-20],[x+18,20],[x-18,20],[x-18,-20]]))]});
/* Cook County parcels, as the county's GeoJSON: 30 x 125 ft lots side by side, street south, an alley north; with corner=true a street west too */
const lot=(pin,x,y,w,d)=>({type:'Feature',properties:{pin10:pin,assessorbldgclass:'100'},geometry:{type:'MultiPolygon',coordinates:[[[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2],[x-w/2,y-d/2]].map(p=>deg(COOK,...p))]]}});
const parcels=(q,corner)=>{const mine=lot('1300000001',0,0,30,125),row=[-2,-1,1,2].filter(k=>!corner||k>0).map(k=>lot('13000001'+(k+5),k*30,0,30,125)),across=[-2,-1,0,1,2].flatMap(k=>[lot('13000002'+(k+5),k*30,-200,30,125),lot('13000003'+(k+5),k*30,141,30,125)]);
 return /intersects/.test(q)?[mine]:[mine,...row,...across]};
const serve=async(page,log,opt)=>page.route(/^https?:/,async r=>{const u=new URL(r.request().url()),q=decodeURIComponent(u.search),h=u.hostname,json=b=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(b)});
 if(h==='cdnjs.cloudflare.com'&&/leaflet\.min\.(js|css)$/.test(u.pathname)){const e=u.pathname.split('.').pop();return r.fulfill({status:200,contentType:e==='js'?'text/javascript':'text/css',body:fs.readFileSync(path.join(LF,'leaflet.'+e))})}
 if(h==='server.arcgisonline.com'||h==='tile.openstreetmap.org')return r.fulfill({status:200,contentType:'image/png',body:png});
 if(h==='nominatim.openstreetmap.org'){log.push({t:Date.now(),what:u.pathname.slice(1),q});
  if(u.pathname==='/reverse'){const o=[BOISE,COOK,COOKGAP].find(a=>near(a,+u.searchParams.get('lat'),+u.searchParams.get('lon')));return json(o?{address:o.address}:{address:{road:'Test Street',city:'Testville'}})}
  const s=(u.searchParams.get('q')||'').toLowerCase();if(/^eugene/.test(s))return json([{lat:'44.05',lon:'-123.09',display_name:'Eugene, Lane County, Oregon, United States',addresstype:'city',boundingbox:['43.98','44.13','-123.21','-123.03'],address:{city:'Eugene',state:'Oregon'}}]);
  const k=Object.keys(PLACES).find(k=>s.includes(k)),o=PLACES[k];return json(o?[{lat:String(o.lat),lon:String(o.lon),display_name:s,addresstype:'place',boundingbox:[o.lat-.001,o.lat+.001,o.lon-.001,o.lon+.001].map(String),address:o.address}]:[])}
 if(h==='photon.komoot.io'){log.push({t:Date.now(),what:'photon',q});return json({features:/\d/.test(u.searchParams.get('q'))?[{geometry:{coordinates:[BOISE.lon,BOISE.lat]},properties:{countrycode:'US',type:'house',housenumber:'1420',street:'Test Street',city:'Boise',state:'Idaho'}}]:[]})}
 if(/overpass/.test(h)){log.push({t:Date.now(),what:'overpass',q});if(opt.noRoads)return r.fulfill({status:500,body:''});if(opt.slow)await new Promise(z=>setTimeout(z,opt.slow));const m=/around:\d+,([-\d.]+),([-\d.]+)/.exec(q);return json(osm({lat:+m[1],lon:+m[2]}))}
 if(h==='hazards.fema.gov')return json({features:[]});
 if(h==='datacatalog.cookcountyil.gov'){log.push({t:Date.now(),what:'parcels',q});return json({type:'FeatureCollection',features:/POINT\(-87\.7 41\.7\)/.test(q)?[]:parcels(q,opt.corner)})}
 r.abort()});
(async()=>{const b=await chromium.launch(),bad=[];let n=0;
const open=async(at,opt={},file=APP,vw=1440,vh=900)=>{const x=await b.newContext({viewport:{width:vw,height:vh},isMobile:vw<600,hasTouch:vw<600}),p=await x.newPage(),log=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>bad.push(at+': error '+e.message));await serve(p,log,opt);await p.goto('file://'+path.resolve(file)+'#arlotest');await p.waitForTimeout(200);
 const ok=(v,m)=>{n++;if(!v)bad.push(at+': '+m)},S=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__A.S))),vis=s=>p.locator(s).isVisible(),val=s=>p.locator(s).inputValue(),text=s=>p.locator(s).textContent();
 const start=async q=>{await p.click('#create');await p.click('#pcards [data-v=sf]');await p.fill('#sq',q);await p.evaluate(()=>document.getElementById('sgo').click())};
 const roads=()=>p.waitForFunction(()=>/Front:|No street|Unavailable/.test(document.getElementById('s-rd').textContent));
 const shot=async name=>{if(process.env.SHOT){await p.waitForTimeout(700);await p.screenshot({path:process.env.SHOT+name+'.png'})}};
 return {p,x,log,ok,S,vis,val,text,start,roads,shot}};
/* the middle of the lot's front edge, and the corners, feet from the searched point */
const front=s=>{const a=s.br*Math.PI/180;return[s.off[0]+Math.sin(a)*s.D/2,s.off[1]+Math.cos(a)*s.D/2]};
const corners=s=>{const a=s.br*Math.PI/180,r=[-Math.cos(a),Math.sin(a)],f=[Math.sin(a),Math.cos(a)];return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[0,1].map(k=>Math.round(s.off[k]+i*r[k]*s.W/2+j*f[k]*s.D/2))).sort().join(' ')};
const spaced=log=>{const t=log.filter(l=>l.what==='search'||l.what==='reverse').map(l=>l.t);return t.every((v,i)=>!i||v-t[i-1]>=1000)};
const T=[
/* an address far from every preset: the whole walk to a house */
async()=>{const {p,x,log,ok,S,vis,val,text,start,roads,shot}=await open('Boise address');await start('1420 Test Street, Boise, ID');await p.waitForSelector('#sitec',{state:'visible'});await roads();await p.waitForTimeout(1500);let s=await S();
 ok(s.city==='us'&&s.W===50&&s.D===120&&!s.parcel,'not the typical lot and generic preset: '+[s.city,s.W,s.D]);ok(await vis('#sced')&&await vis('#scz'),'no controls or no assumed zoning');ok(/^Assumed zoning, check with the town/.test(await text('#scz')),'zoning not labelled');
 ok(Math.abs(front(s)[1]-(70-25))<8&&s.br===0,'the front is not on the street: '+front(s)+' br '+s.br);ok(/1420 Test Street, Boise/.test(await text('#sct')),'address not shown: '+await text('#sct'));await shot('desktop');
 const f0=front(s);await p.fill('#scd','140');await p.press('#scd','Tab');s=await S();ok(s.D===140&&Math.hypot(front(s)[0]-f0[0],front(s)[1]-f0[1])<3,'a deeper lot did not keep its front: '+front(s));
 await p.fill('#scw','60');await p.press('#scw','Tab');s=await S();ok(s.W===60&&await val('#i-W')==='60','width not taken');
 await p.fill('#scw','20');await p.press('#scw','Tab');ok(await p.isDisabled('#scgo')&&/No house fits/.test(await text('#scn')),'a 20 ft lot can be continued');await p.fill('#scw','60');await p.press('#scw','Tab');ok(!await p.isDisabled('#scgo'),'Continue stays off');
 const c0=corners(await S());await p.click('#scturn');s=await S();ok(s.br===90&&s.W===140&&s.D===60&&corners(s)===c0&&!s.auto,'turning the street side moved the ground: '+[s.br,s.W,s.D]);for(let i=0;i<3;i++)await p.click('#scturn');s=await S();ok(s.br===0&&s.W===60&&corners(s)===c0,'four turns do not come back');
 const m=await p.locator('#scmap').boundingBox();await p.mouse.click(m.x+m.width*.5,m.y+m.height*.93);await p.waitForTimeout(100);s=await S();ok(Math.hypot(s.off[0],s.off[1])>60,'a click on the photo did not move the lot: '+s.off);
 const before=log.filter(l=>l.what==='overpass').length,lat0=s.lat;await p.click('#scgo');await p.waitForSelector('#desc',{state:'visible'});s=await S();ok(s.lat!==lat0&&s.off[0]===0&&s.off[1]===0&&s.W===60&&s.D===140,'not read again around the moved lot: '+[s.lat,s.off,s.W]);await p.waitForTimeout(1500);ok(log.filter(l=>l.what==='overpass').length>before,'the site was not read again');
 await p.fill('#dtext','3 bedroom house with 2 baths');await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:120000});await p.waitForTimeout(500);
 const h=await p.evaluate(()=>({bad:__A.bad(),style:__A.S.style,prec:__A.S.plan.prec,W:__A.S.W,D:__A.S.D,cnote:document.getElementById('cnote').textContent}));ok(!h.bad.length,'house: '+h.bad.join(' | '));ok(h.style!=='bungalow'&&!/chicago|vixen|stone-ridge/.test(h.prec),'a Chicago house in Idaho: '+h.style+' '+h.prec);ok(h.W===60&&h.D===140,'the lot changed');ok(/^Assumed values/.test(h.cnote)&&!/Climate/.test(h.cnote),'note: '+h.cnote);
 const say=async t=>{await p.fill('#min',t);await p.click('#mform [type=submit]');await p.waitForTimeout(400);return p.evaluate(()=>[...document.querySelectorAll('#mlog>div')].at(-1).textContent)};
 ok(/assumed/i.test(await say('what are the setbacks?')),'setbacks given as the town\'s');const a=await say('is this legal?');ok(/assumed/.test(a)&&!/Chicago/.test(a),'code answer: '+a);
 await p.evaluate(()=>document.querySelector('#prog [data-v=mf]').click());await p.evaluate(()=>document.querySelector('#prog [data-v=sf]').click());s=await S();ok(s.W===60&&s.D===140,'switching program lost the size: '+[s.W,s.D]);ok(spaced(log),'Nominatim more than once a second');await x.close()},
/* the roads arrive after the person has turned the lot */
async()=>{const {p,x,ok,S,start,roads}=await open('late roads',{slow:3000});await start('1420 Test Street, Boise, ID');await p.waitForSelector('#sitec',{state:'visible'});await p.click('#scturn');await roads();await p.waitForTimeout(300);const s=await S();ok(s.br===90&&s.W===120&&s.D===50,'the late reply undid the turn: '+[s.br,s.W,s.D]);await x.close()},
async()=>{const {p,x,ok,S,vis,start,roads}=await open('no roads',{noRoads:true});await start('1420 Test Street, Boise, ID');await p.waitForSelector('#sitec',{state:'visible'});await roads();ok(await vis('#sced'),'no controls');await p.click('#scturn');ok((await S()).br===90,'cannot turn');ok(await p.isDisabled('#scgo'),'a 50 ft deep lot can be continued');await p.click('#scturn');await p.click('#scgo');ok(await vis('#desc'),'cannot go on');await x.close()},
/* a town outside the county: the map opens, a click places the lot */
async()=>{const {p,x,ok,S,vis,text,start,shot}=await open('town search');await start('Eugene, OR');await p.waitForSelector('#sitec',{state:'visible'});ok(await p.isDisabled('#scgo')&&!await vis('#sced')&&/click your lot/.test(await text('#scn')),'no pick state');await shot('pick');await p.waitForTimeout(500);
 const m=await p.locator('#scmap').boundingBox();for(let i=0;i<3&&!await vis('#sced');i++){await p.mouse.click(m.x+m.width/2,m.y+m.height/2);await p.waitForTimeout(900)}const s=await S();ok(await vis('#sced')&&s.city==='us'&&Math.abs(s.lat-44.05)<.1&&!await p.isDisabled('#scgo'),'no lot placed: '+[s.city,s.lat]);await x.close()},
/* a Cook County parcel, then a lot far away: nothing carries over. Then a point in the county with no parcel */
async()=>{const {p,x,ok,S,vis,start}=await open('Cook then away');await start('3100 Test Avenue, Chicago, IL');await p.waitForSelector('#sitec',{state:'visible'});await p.waitForTimeout(1500);let s=await S();ok(s.parcel&&s.W===30&&s.D===125&&s.city!=='us','parcel not picked: '+[s.city,s.W,s.D]);ok(!await vis('#sced')&&!await vis('#scz'),'controls or a new label on a Cook parcel');
 await p.click('#scx');const q=async t=>{await p.evaluate(t=>{document.getElementById('start').hidden=true;document.getElementById('q').value=t;document.getElementById('srch').requestSubmit()},t);await p.waitForSelector('#sitec',{state:'visible'});await p.waitForTimeout(1500)};
 await q('1420 Test Street, Boise');s=await S();ok(!s.parcel&&s.city==='us'&&s.W===50&&s.D===120&&s.fs===25,'carried over from the Cook lot: '+[s.city,s.W,s.D,s.fs]);
 await p.click('#scx');await q('1 Gap Road');s=await S();ok(!s.parcel&&s.city!=='us'&&await vis('#sced')&&!await vis('#scz'),'Cook point without a parcel: '+[s.city,!!s.parcel]);await x.close()},
/* typing an address in the start box: suggestions include houses, with no Chicago bias */
async()=>{const {p,x,log,ok,vis}=await open('autocomplete');await p.click('#create');await p.fill('#sq','1420 Test');await p.waitForSelector('#sqlist li');const q=log.find(l=>l.what==='photon'&&/1420/.test(l.q)).q;ok(/layer=house/.test(q)&&!/lat=41/.test(q),'query: '+q);ok(/Address.*1420 Test Street.*Boise, ID/.test(await p.locator('#sqlist li').first().textContent()),'house result not listed');ok(!log.some(l=>l.what==='search'),'Nominatim used while typing');await x.close()},
/* phone */
async()=>{const {p,x,ok,start,roads,shot}=await open('phone',{},APP,390,844);await start('1420 Test Street, Boise, ID');await p.waitForSelector('#sitec',{state:'visible'});await roads();await p.waitForTimeout(500);const q=await p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,document.getElementById('scgo').getBoundingClientRect().bottom<=innerHeight,document.getElementById('scmap').clientHeight]);ok(q[0]&&q[1]&&q[2]>250,'does not fit: '+q);await shot('phone');await x.close()},
];
if(process.env.BASE)for(const corner of [false,true])T.push(async()=>{const got=[];for(const file of [process.env.BASE,APP]){const {p,x,ok,S}=await open('Cook parity'+(corner?', corner':''),{corner},file);
 await p.evaluate(()=>{document.getElementById('start').hidden=true;document.getElementById('prog').querySelector('[data-v=sf]').click();document.getElementById('q').value='3100 Test Avenue';document.getElementById('srch').requestSubmit()});await p.waitForSelector('#sitec',{state:'visible'});await p.waitForTimeout(2500);const s=await S();const note=await p.evaluate(()=>[document.getElementById('cnote').textContent,document.getElementById('s-rd').textContent,document.getElementById('scn').textContent]);
 await p.click('#scgo');await p.fill('#dtext','3 bedroom house with a garage');await p.click('#dgo');await p.waitForSelector('#desc',{state:'hidden',timeout:120000});await p.waitForTimeout(500);
 const h=await p.evaluate(()=>{const o=__A.calc();return[__A.S.plan.gen,__A.S.style,__A.S.plan.prec,o.b.map(b=>[b.x,b.y,b.w,b.d,b.h]),o.warn,__A.bad()]});delete s.plan;delete s.lotU;delete s.styleAsk;got.push(JSON.stringify([s,note,h]));
 if(file===APP){ok(got[0]===got[1],'differs from BASE at '+[...got[0]].findIndex((c,i)=>c!==got[1][i])+': '+got[0].slice(Math.max(0,[...got[0]].findIndex((c,i)=>c!==got[1][i])-80)).slice(0,160)+' / '+got[1].slice(Math.max(0,[...got[0]].findIndex((c,i)=>c!==got[1][i])-80)).slice(0,160));ok(s.parcel&&(!corner||/Corner|left|right/.test(JSON.stringify(h[4])+note[1])),'not the lot meant')}await x.close()}});
for(const [i,t] of T.entries()){if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(i)))continue;try{await t()}catch(e){bad.push('stopped in case '+i+': '+e.message.split('\n').slice(0,3).join(' '))}}
console.log(n+' checks, '+bad.length+' problems');bad.forEach(x=>console.log('  '+x));await b.close();process.exit(bad.length?1:0)})();
