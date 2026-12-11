const RT={'Primary bedroom':[210,'pri'],'Bedroom':[130,'pri'],'Bathroom':[55,'svc'],'Office':[110,'pub'],'Stair':[45,'cir'],'Hall':[60,'cir']};const MINA={'Primary bedroom':120,'Bedroom':90,'Bathroom':35,'Office':70};const minA=t=>MINA[t]||20;
eval(require('fs').readFileSync('upper.js','utf8').replace('const upperPlan=','globalThis.upperPlan='));
const notes=[],fails=[];const rooms=[{type:'Stair',parts:[{x:0,y:22.5,w:7,h:6.5}]}];
const out=upperPlan(23,47,rooms,[{name:'Study',type:'Office',sf:250},{name:'Bath',type:'Bathroom',sf:40},{name:'Bedroom',type:'Primary bedroom',sf:385},{name:'Bedroom',type:'Bedroom',sf:105},{name:'Bedroom 2',type:'Bedroom',sf:105}],{floors:[[]]},1,1,true,true,notes,fails);
console.log(fails);console.log(JSON.stringify(out&&out.map(o=>o.name+':'+o.parts.map(q=>[q.x,q.y,q.w,q.h].map(v=>+v.toFixed(1))).join(' '))));
