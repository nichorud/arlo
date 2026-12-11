// side-by-side SVG: generated plan vs the real plan it came from, same scale (px per ft)
const COL={Bedroom:'#e9e1f5','Primary bedroom':'#dcd0f0',Bathroom:'#d6ecf3','Primary bath':'#d6ecf3','Powder room':'#d6ecf3',Kitchen:'#fde3cf',Dining:'#fdeccb','Living room':'#fff4c2','Family room':'#fff4c2',Office:'#e3f0d9',Hall:'#eeeeee',Stair:'#dddddd',Entry:'#eeeeee',Mudroom:'#eeeeee',Closet:'#f3f3f3','Walk-in closet':'#f3f3f3',Pantry:'#f3f3f3',Laundry:'#e6eef0','Flex room':'#ffd6d6'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function floorSVG(rooms,W,D,sc,doors){const pad=6;let h=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*sc+2*pad}" height="${D*sc+2*pad+14}" viewBox="0 0 ${W*sc+2*pad} ${D*sc+2*pad+14}" font-family="IBM Plex Sans,Arial" >`;
 const X=x=>pad+x*sc,Y=y=>pad+y*sc; // y: rear 0 (top) -> front D (bottom, street)
 rooms.forEach(r=>r.parts.forEach(q=>{h+=`<rect x="${X(q.x)}" y="${Y(q.y)}" width="${q.w*sc}" height="${q.h*sc}" fill="${COL[r.type]||'#f6f6f6'}" stroke="#333" stroke-width="1.2"/>`}));
 rooms.forEach(r=>{if(r.parts.length<2)return;const c=COL[r.type]||'#f6f6f6',E=0.05;for(let i=0;i<r.parts.length;i++)for(let j=i+1;j<r.parts.length;j++){const p=r.parts[i],q=r.parts[j];
  if(Math.abs(p.x+p.w-q.x)<E||Math.abs(q.x+q.w-p.x)<E){const xx=Math.abs(p.x+p.w-q.x)<E?q.x:p.x,a0=Math.max(p.y,q.y),a1=Math.min(p.y+p.h,q.y+q.h);if(a1-a0>E)h+=`<line x1="${X(xx)}" y1="${Y(a0)+1}" x2="${X(xx)}" y2="${Y(a1)-1}" stroke="${c}" stroke-width="2.4"/>`}
  if(Math.abs(p.y+p.h-q.y)<E||Math.abs(q.y+q.h-p.y)<E){const yy=Math.abs(p.y+p.h-q.y)<E?q.y:p.y,a0=Math.max(p.x,q.x),a1=Math.min(p.x+p.w,q.x+q.w);if(a1-a0>E)h+=`<line x1="${X(a0)+1}" y1="${Y(yy)}" x2="${X(a1)-1}" y2="${Y(yy)}" stroke="${c}" stroke-width="2.4"/>`}}});
 rooms.forEach(r=>{const q=r.parts.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];const A=Math.round(r.parts.reduce((a,q)=>a+q.w*q.h,0));if(q.w*sc<26||q.h*sc<16)return;const fs=Math.max(7,Math.min(10,q.w*sc/9));
  h+=`<text x="${X(q.x+q.w/2)}" y="${Y(q.y+q.h/2)}" font-size="${fs}" text-anchor="middle" fill="#222">${esc(r.name.slice(0,16))}</text><text x="${X(q.x+q.w/2)}" y="${Y(q.y+q.h/2)+fs+1}" font-size="${fs-1}" text-anchor="middle" fill="#666">${A} sf</text>`});
 (doors||[]).filter(d=>/front|rear|side/.test(d.kind)).forEach(d=>{h+=`<line x1="${X(d.x1)}" y1="${Y(d.y1)}" x2="${X(d.x2)}" y2="${Y(d.y2)}" stroke="#ff6a1a" stroke-width="4"/>`});
 h+=`<text x="${X(W/2)}" y="${Y(0)+8}" font-size="8" text-anchor="middle" fill="#999"></text><text x="${X(W/2)}" y="${pad+D*sc+12}" font-size="8" text-anchor="middle" fill="#999">street</text></svg>`;return h}
function planHTML(floors,W,D,sc,doorsByFloor){return floors.map((f,i)=>`<figure><figcaption>Floor ${i+1}</figcaption>${floorSVG(f,W,D,sc,doorsByFloor?doorsByFloor[i]:null)}</figure>`).join('')}
module.exports={floorSVG,planHTML,COL};
