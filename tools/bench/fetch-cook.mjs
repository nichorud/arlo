// Samples Cook County parcels (Socrata 77tz-riq7) and writes bench/parcels.json: [{pin,w,d,area}] in feet.
// usage: node bench/fetch-cook.mjs [count=600]
import fs from 'fs';
const N=+process.argv[2]||600,BASE='https://datacatalog.cookcountyil.gov/resource/77tz-riq7.geojson';
const R=6371000,toFt=m=>m*3.28084;
const obb=(ring)=>{const lat0=ring[0][1]*Math.PI/180,P=ring.map(([x,y])=>[toFt(x*Math.PI/180*R*Math.cos(lat0)),toFt(y*Math.PI/180*R)]);
 let best=null;for(let a=0;a<180;a+=3){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of P){const u=x*c+y*s,v=-x*s+y*c;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}
  const w=x1-x0,d=y1-y0,A=w*d;if(!best||A<best.A)best={A,w:Math.min(w,d),d:Math.max(w,d)}}return best};
const area=ring=>{const lat0=ring[0][1]*Math.PI/180,P=ring.map(([x,y])=>[toFt(x*Math.PI/180*R*Math.cos(lat0)),toFt(y*Math.PI/180*R)]);let a=0;for(let i=0;i<P.length;i++){const [x1,y1]=P[i],[x2,y2]=P[(i+1)%P.length];a+=x1*y2-x2*y1}return Math.abs(a)/2};
const out=[];const seen=new Set();
for(let k=0;out.length<N&&k<40;k++){const off=Math.floor(Math.random()*1500000);
 const r=await fetch(`${BASE}?$limit=300&$offset=${off}`).catch(()=>null);if(!r||!r.ok){console.error('fetch failed',r&&r.status);continue}
 const j=await r.json();for(const f of j.features||[]){const g=f.geometry;if(!g)continue;const ring=(g.type==='Polygon'?g.coordinates[0]:g.type==='MultiPolygon'?g.coordinates[0][0]:null);if(!ring||ring.length<4)continue;
  const A=area(ring),b=obb(ring);if(A<1500||A>40000||b.w<14||b.w>200)continue;const pin=f.properties&&(f.properties.pin||f.properties.pin10)||Math.random();if(seen.has(pin))continue;seen.add(pin);out.push({pin,w:Math.round(b.w),d:Math.round(b.d),area:Math.round(A)})}}
fs.writeFileSync(new URL('./parcels.json',import.meta.url),JSON.stringify(out));console.log('parcels',out.length)
