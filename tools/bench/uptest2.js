const RT={'Primary bedroom':[210,'pri'],'Bedroom':[130,'pri'],'Bathroom':[55,'svc'],'Office':[110,'pub'],'Closet':[20,'svc'],'Stair':[45,'cir'],'Hall':[60,'cir']};const MINA={'Primary bedroom':120,'Bedroom':90,'Bathroom':35,'Office':70};const minA=t=>MINA[t]||20;
eval(require('fs').readFileSync('upper.js','utf8').replace('const upperPlan=','globalThis.upperPlan='));
const notes=[],fails=[];const rooms=[{type:'Stair',parts:[{x:0,y:14,w:5,h:10}]}];
const out=upperPlan(27,34,rooms,[{name:'Bedroom',type:'Bedroom',sf:250},{name:'Bedroom 2',type:'Bedroom',sf:160},{name:'Bedroom 3',type:'Bedroom',sf:240},{name:'Bath',type:'Bathroom',sf:60},{name:'Closets',type:'Closet',sf:40}],{floors:[[]]},1,1,false,false,notes,fails);
console.log(fails);out.forEach(o=>console.log(o.name,JSON.stringify(o.parts.map(q=>[q.x,q.y,q.w,q.h].map(v=>+v.toFixed(1))))));
