/*
 * Strike Zone :: src/js/08-maps.js
 * The five map builders, MAPS (name, routes), THEMES (sky, fog, light, weather), CAMPAIGN levels and menu art.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ---- maps ---- */
function buildDust(){
  outer(MAT.concrete);
  [[-14,-18,16],[-14,18,16],[14,-19,14],[14,0,10],[14,19,14]].forEach(([x,z,l])=>{addBox(x,z,1,l,5,0,MAT.concrete);addBox(x,z,1.3,l+0.3,0.3,5,MAT.trim,{nocol:true});});
  house(0,0,14,10,4.5,MAT.brick,{n:[DR(0,3),WN(-4.3),WN(4.3)],s:[DR(0,3),WN(-4.3),WN(4.3)],w:[DR(0,3)],e:[DR(0,3)],roof:MAT.roof,floor:MAT.floor});
  addBox(0,0,1.6,1.6,4.5,0,MAT.concrete);
  crate(-5.3,-3.3);crate(5.3,3.3);crate(5.3,-3.4);barrel(-5.6,3.5);
  crate(-6,12);stack(6,14,2);addBox(0,20,6,0.5,1.1,0,MAT.low);crate(-10,24);crate(10,22);crate(11.2,22);barrel(-8,18);barrel(4.3,24,true);
  crate(6,-12);stack(-6,-14,2);addBox(0,-20,6,0.5,1.1,0,MAT.low);crate(10,-24);crate(-10,-22);crate(-11.2,-22);barrel(8,-18);barrel(-4.3,-24,true);
  container(-30,-4,'z',MAT.contR);container(-22,7,'z',MAT.contG);container(-33,15,'x',MAT.contB);container(-33,15,'x',MAT.contY,2.8);
  crate(-20,-16);stack(-36,-20,2);crate(-25,23);crate(-18,-28);crate(-37,-6);crate(-37,-7.2);
  sandbags(-27,-20,6,0.8);sandbags(-27,20,6,0.8);barrel(-17,-8);barrel(-24,28);barrel(-17,8,true);
  [[22,-10],[32,-10],[22,10],[32,10]].forEach(([x,z])=>addBox(x,z,1,1,5,0,MAT.concrete));
  addBox(27,-10,11,1.2,0.5,5,MAT.planks,{nocol:true});addBox(27,10,11,1.2,0.5,5,MAT.planks,{nocol:true});
  addBox(27,0,8,0.5,1.1,0,MAT.low);container(34,-20,'z',MAT.contB);container(20,22,'x',MAT.contR);
  stack(26,-26,2);crate(30,26);crate(19,-4);crate(36,4);crate(37.2,4);barrel(24,-28);barrel(17,8);barrel(36,-4,true);
  stack(-11,33,2);crate(11,32);crate(12.2,32);crate(4,29.5);sandbags(-4,29,3,0.8);
  stack(11,-33,2);crate(-11,-32);crate(-12.2,-32);crate(-4,-29.5);sandbags(4,-29,3,0.8);
  decal(0,34.5,26,10,0x3a6fc0,0.16);decal(0,-34.5,26,10,0xc0453a,0.16);
}
function buildTown(){
  outer(MAT.stone);
  const P=MAT.plaster;
  house(-22,-14,12,10,5,P,{e:[DR(0),WN(-3.2)],s:[DR(0),WN(-3.5),WN(3.5)],n:[WN(-3),WN(3)],w:[WN(0)],pitched:MAT.tiles,floor:MAT.planks});
  house(-22,14,12,10,5,P,{e:[DR(0),WN(3.2)],n:[DR(0),WN(-3.5),WN(3.5)],s:[WN(-3),WN(3)],w:[WN(0)],pitched:MAT.tiles,floor:MAT.planks});
  house(22,-14,12,10,5,P,{w:[DR(0),WN(-3.2)],s:[DR(0),WN(-3.5),WN(3.5)],n:[WN(-3),WN(3)],e:[WN(0)],pitched:MAT.tiles,floor:MAT.planks});
  house(22,14,12,10,5,P,{w:[DR(0),WN(3.2)],n:[DR(0),WN(-3.5),WN(3.5)],s:[WN(-3),WN(3)],e:[WN(0)],pitched:MAT.tiles,floor:MAT.planks});
  crate(-25,-16);crate(-18,-11);crate(25,16);crate(18,11);addBox(-26,12,1,4,1,0,MAT.planks);addBox(26,-12,1,4,1,0,MAT.planks);
  for(const sx of[-1,1])for(const sz of[-1,1])house(sx*24,sz*33,10,6,4.5,P,{pitched:MAT.tiles});
  // fountain
  cyl(0,0.35,0,2.3,2.4,0.7,MAT.stone,28);const w=new THREE.Mesh(new THREE.CylinderGeometry(2.05,2.05,0.05,28),MAT.water);w.position.set(0,0.62,0);mapGroup.add(w);
  cyl(0,1.2,0,0.28,0.38,1.8,MAT.stone,12);cyl(0,2.15,0,0.95,0.4,0.35,MAT.stone,18);collide(0,0,4.6,4.6,0.7);collide(0,0,0.8,0.8,2.4);
  // arches
  for(const z of[-23,23]){addBox(-4.5,z,1.2,1.2,5,0,MAT.stone);addBox(4.5,z,1.2,1.2,5,0,MAT.stone);addBox(0,z,10.2,1.2,1.2,4,MAT.stone);}
  stall(-8,-9,MAT.canvasR);stall(8,9,MAT.canvasB);stall(8,-10,MAT.canvasG);stall(-8,10,MAT.canvasG);
  crate(-6,16);stack(6,17,2);crate(-10,-19);barrel(-10.5,-17.6);barrel(10,19,true);crate(4,-17);
  addBox(-8,26,6,0.5,1.1,0,MAT.stone);addBox(8,-26,6,0.5,1.1,0,MAT.stone);
  tree(-11,3,0.7);tree(11,-3,0.7);tree(-34,-2,0.8);tree(34,2,0.8);
  lamp(-5,5,0xffd090);lamp(5,-5,0xffd090);lamp(-30,20,0);lamp(30,-20,0);
  crate(-34,-30);crate(34,30);barrel(-36,10);barrel(36,-10);sandbags(-31,0,0.8,4);sandbags(31,0,0.8,4);
}
function buildFrost(){
  outer(MAT.concrete);
  house(-20,0,14,22,7,MAT.metal,{e:[DR(-6,3),DR(6,3)],n:[DR(0,3)],s:[DR(0,3)],w:[WN(-5),WN(5)],roof:MAT.roofMetal,floor:MAT.floor});
  house(20,0,14,22,7,MAT.metal,{w:[DR(-6,3),DR(6,3)],n:[DR(0,3)],s:[DR(0,3)],e:[WN(-5),WN(5)],roof:MAT.roofMetal,floor:MAT.floor});
  stack(-23.5,-7,2);crate(-16.5,-3);addBox(-24,4,1.2,5,2.4,0,MAT.planks);crate(-16,7);stack(-24,-1,1);
  stack(23.5,7,2);crate(16.5,3);addBox(24,-4,1.2,5,2.4,0,MAT.planks);crate(16,-7);
  container(0,-10,'x',MAT.contB);container(0,-10,'x',MAT.contR,2.8);container(0,10,'x',MAT.contR);container(0,10,'x',MAT.contG,2.8);container(-6,0,'z',MAT.contG);container(6,3,'z',MAT.contY);
  pipeRun(-11,-22,22,3.2);pipeRun(11,-22,22,3.2);
  tank(-34,-33);tank(34,33);
  snowpile(-8,-22,1.6);snowpile(8,22,1.6);snowpile(-30,10,1.4);snowpile(30,-10,1.4);snowpile(-36,-12,1.2);snowpile(36,14,1.2);
  crate(-34,-14);stack(-36,14,2);barrel(-30,24);barrel(30,-24,true);crate(34,-20);stack(37,0,2);crate(-37,2);
  sandbags(-4,28,3,0.8);sandbags(4,-28,3,0.8);crate(9,31);crate(-9,-31);lamp(-12,-28,0);lamp(12,28,0);
}
function buildDocks(){
  outer(MAT.concrete);
  house(0,0,10,8,4,MAT.metal,{n:[DR(0),WN(-3)],s:[DR(0),WN(3)],e:[DR(0)],w:[DR(0)],roof:MAT.roofMetal,floor:MAT.floor});
  neon(0,3.2,-4.3,5,0.35,'x',MAT.neonP);neon(0,3.2,4.3,5,0.35,'x',MAT.neonC);neon(-5.3,3.2,0,3,0.3,'z',MAT.neonC);neon(5.3,3.2,0,3,0.3,'z',MAT.neonP);
  container(-30,-18,'x',MAT.contR);container(-30,-18,'x',MAT.contB,2.8);container(-22,-8,'z',MAT.contB);container(-32,4,'x',MAT.contG);
  container(-20,14,'z',MAT.contY);container(-20,14,'z',MAT.contR,2.8);container(-30,24,'x',MAT.contB);
  container(-8,-16,'z',MAT.contG);container(8,16,'z',MAT.contR);container(9,-14,'x',MAT.contB);container(-9,14,'x',MAT.contY);
  container(26,-20,'z',MAT.contG);container(34,-10,'z',MAT.contR);container(26,0,'x',MAT.contB);container(26,0,'x',MAT.contY,2.8);
  container(20,20,'x',MAT.contR);container(20,20,'x',MAT.contG,2.8);container(34,14,'z',MAT.contY);
  [[22,-6],[30,-6],[22,6],[30,6]].forEach(([x,z])=>addBox(x,z,0.9,0.9,13,0,MAT.yellow));
  addBox(26,-6,9,0.9,0.9,12.5,MAT.yellow,{nocol:true});addBox(26,6,9,0.9,0.9,12.5,MAT.yellow,{nocol:true});addBox(26,0,1.2,14,1,13.4,MAT.yellow,{nocol:true});addBox(26,-3,2.5,2.5,2,11,MAT.dark,{nocol:true});
  neon(-26.75,1.6,-18,6.3,0.25,'x',MAT.neonC);neon(-18.6,1.8,14,0.25,5,'z',MAT.neonP);neon(29.3,4,0,0.25,4,'z',MAT.neonP);
  lamp(-14,-24,0xffc070,true);lamp(14,24,0xffc070,true);lamp(-14,22,0x70d0ff,true);lamp(14,-22,0x70d0ff,true);lamp(-3,-11,0xff80c0,true);lamp(3,11,0x80f0ff,true);
  crate(-12,4);crate(12,-4);stack(-36,-30,2);stack(36,30,2);barrel(-24,-30);barrel(24,30,true);barrel(-36,10);barrel(36,-24);crate(-4,28);crate(4,-28);
  for(let x=-36;x<=36;x+=8){cyl(x,0.35,-39.6,0.18,0.22,0.7,MAT.yellow,10);cyl(x,0.35,39.6,0.18,0.22,0.7,MAT.yellow,10);}
  decal(0,34.5,26,10,0x3a6fc0,0.14);decal(0,-34.5,26,10,0xc0453a,0.14);
}
function buildRuins(){
  outer(MAT.stone);
  addBox(0,0,10,10,2.4,0,MAT.stone);stairs(0,-5,-1,5,0.4,0.5,4,MAT.stone);stairs(0,5,1,5,0.4,0.5,4,MAT.stone);
  [[-4.3,-4.3],[4.3,-4.3],[-4.3,4.3],[4.3,4.3]].forEach(([x,z])=>pillar(x,z,3.4,MAT.stone,2.4));
  addBox(-2.6,0,0.6,3,1.0,2.4,MAT.stone);addBox(2.6,0,0.6,3,1.0,2.4,MAT.stone);
  addBox(0,0,10.4,10.4,0.4,5.8,MAT.stone,{nocol:true});
  const S=MAT.stone;
  house(-24,-12,10,8,3.5,S,{e:[DR(0)],s:[DR(0)],n:[WN(-2),WN(2)],w:[WN(0)]});
  house(-24,14,8,8,3.5,S,{e:[DR(0)],n:[DR(0)],w:[WN(0)],s:[WN(0)]});
  house(24,12,10,8,3.5,S,{w:[DR(0)],n:[DR(0)],s:[WN(-2),WN(2)],e:[WN(0)]});
  house(24,-14,8,8,3.5,S,{w:[DR(0)],s:[DR(0)],e:[WN(0)],n:[WN(0)]});
  addBox(-10,-20,6,0.6,1.2,0,S);addBox(10,20,6,0.6,1.2,0,S);addBox(-12,10,0.6,5,2.5,0,S);addBox(12,-10,0.6,5,2.5,0,S);addBox(-34,0,6,0.6,2,0,S);addBox(34,0,6,0.6,2,0,S);
  for(const [x,z] of[[6,-15],[-6,15]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,4,12),S);m.rotation.z=Math.PI/2;m.position.set(x,0.5,z);addMesh(m);collide(x,z,4,1,1);}
  pillar(-6,-26,4,S);pillar(6,26,4,S);pillar(-17,0,4,S);pillar(17,0,4,S);pillar(-17,-4,2.2,S);pillar(17,4,1.6,S);
  [[-30,30],[-18,31],[30,30],[18,31],[-30,-30],[30,-30],[-18,-31],[18,-31],[-36,12],[36,-12],[-36,-20],[36,20],[12,36],[-12,-36]].forEach(([x,z])=>tree(x,z,rand(0.85,1.15)));
  [[-8,-6],[8,6],[-30,-8],[30,8],[-14,24],[14,-24],[-3,30],[3,-30]].forEach(([x,z])=>bush(x,z));
  crate(-9,28);crate(9,-28);barrel(-20,-28);barrel(20,28);
}
const MAPS={
  dust:{name:'Dust Yard',theme:'dust',desc:'Sun-baked compound with a brick hall at its heart.',build:buildDust,
    routes:[[[-10,30],[-24,28],[-26,10],[-27,-4],[-25,-24],[-8,-33]],[[0,26],[-2,12],[0,6],[-2.5,0],[0,-7],[2,-14],[0,-27],[0,-34]],[[10,30],[24,28],[27,12],[27,-10],[24,-26],[8,-33]],[[-6,24],[-8,10],[-17,0],[-26,-6],[-22,-24],[-6,-32]],[[6,24],[8,10],[13,8.5],[24,6],[22,-14],[6,-31]]]},
  town:{name:'Old Town',theme:'town',desc:'Golden-hour plaza, narrow lanes and houses with windows.',build:buildTown,
    routes:[[[-8,28],[-34,24],[-34,0],[-34,-24],[-8,-30]],[[0,26],[-4,8],[3.5,0],[0,-8],[0,-28]],[[8,28],[34,24],[34,0],[34,-24],[8,-30]],[[-10,22],[-14,14],[-22,14],[-22,6],[-22,-6],[-22,-14],[-14,-14],[-8,-26]],[[10,22],[14,14],[22,14],[22,6],[22,-6],[22,-14],[14,-14],[8,-26]]]},
  frost:{name:'Frostbite',theme:'frost',desc:'Snowbound warehouses and stacked containers in a whiteout.',build:buildFrost,
    routes:[[[-8,28],[-34,26],[-34,0],[-34,-26],[-8,-30]],[[-4,24],[-20,16],[-20,0],[-20,-16],[-6,-26]],[[0,24],[3,16],[10,0],[3,-16],[0,-28]],[[4,24],[20,16],[20,0],[20,-16],[6,-26]],[[8,28],[34,26],[34,0],[34,-26],[8,-30]]]},
  docks:{name:'Neon Docks',theme:'docks',desc:'Night raid on a rainy harbor full of containers.',build:buildDocks,
    routes:[[[-10,30],[-36,28],[-27,2],[-36,-26],[-10,-31]],[[0,26],[0,7],[0,-7],[0,-26]],[[10,30],[36,24],[33,0],[36,-24],[10,-31]],[[-5,24],[-14,6],[-14,-6],[-5,-24]],[[5,24],[14,6],[14,-6],[5,-24]]]},
  ruins:{name:'Jungle Ruins',theme:'ruins',desc:'Overgrown temple with a raised platform you can climb.',build:buildRuins,
    routes:[[[-10,30],[-34,24],[-30,0],[-34,-24],[-10,-31]],[[-4,22],[-10,4],[-8,-10],[-4,-22]],[[4,22],[9,8],[10,-4],[4,-22]],[[-8,26],[-18,14],[-24,14],[-24,8],[-24,-6],[-24,-12],[-17,-12],[-6,-30]],[[8,26],[17,12],[24,12],[24,6],[24,-8],[24,-14],[18,-14],[6,-30]]]}
};
const THEMES={
  dust:{sky:[0x2f6fb8,0x9cc3e4,0xe8dcc4],fog:[0xd9d2c3,50,190],hemi:[0xdfe9ff,0x7a6347,0.6],sun:[0xfff0d8,1.8],sunPos:[36,60,24],ground:'sand',mount:0xb39a74,weather:'dust',exp:1.05},
  town:{sky:[0x4570b0,0xf0c49c,0xf4d4b4],fog:[0xe8c8a8,45,170],hemi:[0xffe8d0,0x6a5040,0.6],sun:[0xffcf98,2.0],sunPos:[-42,28,30],ground:'cobble',mount:0x7d8a6a,exp:1.05},
  frost:{sky:[0x8ea2b8,0xc8d4de,0xe4ebf0],fog:[0xdfe6ec,18,105],hemi:[0xe8f0ff,0x8090a0,0.75],sun:[0xe8f0ff,1.0],sunPos:[20,40,-30],ground:'snow',weather:'snow',mount:0xd8e2ea,snowcap:true,exp:0.95},
  docks:{sky:[0x04060c,0x0c1428,0x182238],fog:[0x0c1220,25,120],hemi:[0x5068a0,0x101418,0.45],sun:[0x8aa8ff,0.55],sunPos:[-30,50,20],ground:'asphalt',weather:'rain',night:true,exp:1.25},
  ruins:{sky:[0x4a8ac0,0xb8d8c8,0xc8d8b8],fog:[0xa8c0a0,30,130],hemi:[0xe0ffe0,0x4a5a30,0.65],sun:[0xfff4d0,1.6],sunPos:[30,55,-10],ground:'grass',mount:0x4e6a48,weather:'spores',exp:1.05}
};
const CAMPAIGN=[
  {map:'dust',difficulty:'easy',teamSize:3,rounds:3,brief:'Basic training. Clear the compound and learn the buy menu.'},
  {map:'town',difficulty:'normal',teamSize:3,rounds:4,brief:'Street fights around the plaza. Enemies can shoot from the windows.'},
  {map:'frost',difficulty:'normal',teamSize:5,rounds:5,brief:'Full squads in a whiteout. Visibility is short, so listen for footsteps.'},
  {map:'docks',difficulty:'hard',teamSize:5,rounds:5,brief:'Night raid on the harbor. Containers hide everything; check every corner.'},
  {map:'ruins',difficulty:'elite',teamSize:5,rounds:6,brief:'Final mission against elite bots. Take the temple high ground.'}
];
// menu art (svg)
let artN=0;
function mapArt(id){const gid='ga'+(artN++);
  const A={
    dust:['#4f8fd6','#d4c19a','#b9986a',`<rect x="60" y="48" width="80" height="34" fill="#8a5a44"/><rect x="92" y="62" width="14" height="20" fill="#3a2a22"/><rect x="0" y="54" width="44" height="28" fill="#cfc4b0"/><rect x="156" y="56" width="44" height="26" fill="#cfc4b0"/><rect x="40" y="76" width="14" height="10" fill="#a37845"/><rect x="146" y="74" width="12" height="12" fill="#a37845"/><circle cx="170" cy="20" r="9" fill="#fff4d0"/>`],
    town:['#f0a878','#f6d6b0','#6a645a',`<rect x="14" y="44" width="50" height="40" fill="#dcc8a2"/><polygon points="10,44 39,24 68,44" fill="#a63a24"/><rect x="136" y="44" width="50" height="40" fill="#dcc8a2"/><polygon points="132,44 161,24 190,44" fill="#a63a24"/><rect x="28" y="56" width="9" height="11" fill="#3a2a1a"/><rect x="150" y="56" width="9" height="11" fill="#3a2a1a"/><ellipse cx="100" cy="82" rx="22" ry="6" fill="#8a8578"/><rect x="97" y="62" width="6" height="18" fill="#8a8578"/><circle cx="40" cy="14" r="10" fill="#ffe0a0"/>`],
    frost:['#9aaabd','#dde4ea','#eef2f6',`<rect x="10" y="36" width="64" height="48" fill="#8b949a"/><rect x="126" y="36" width="64" height="48" fill="#8b949a"/><rect x="84" y="58" width="32" height="14" fill="#2f5a7e"/><rect x="84" y="44" width="32" height="14" fill="#8e3a2c"/><rect x="0" y="34" width="200" height="3" fill="#d8dde0"/><circle cx="30" cy="20" r="1.5" fill="#fff"/><circle cx="120" cy="14" r="1.5" fill="#fff"/><circle cx="170" cy="26" r="1.5" fill="#fff"/><circle cx="70" cy="10" r="1.5" fill="#fff"/>`],
    docks:['#05070f','#141e36','#24272d',`<rect x="10" y="52" width="40" height="18" fill="#2f5a7e"/><rect x="10" y="34" width="40" height="18" fill="#8e3a2c"/><rect x="150" y="50" width="44" height="20" fill="#b8742a"/><rect x="80" y="54" width="40" height="28" fill="#5a6066"/><rect x="82" y="50" width="36" height="3" fill="#ff3fa8"/><rect x="150" y="8" width="5" height="62" fill="#d8a020"/><rect x="150" y="8" width="46" height="5" fill="#d8a020"/><circle cx="66" cy="40" r="10" fill="#ffc070" opacity=".35"/><circle cx="66" cy="40" r="3" fill="#ffe0a0"/>`],
    ruins:['#5a9ac8','#c0dcc8','#4a6a2e',`<rect x="60" y="56" width="80" height="26" fill="#7a786c"/><rect x="66" y="30" width="8" height="26" fill="#8a887c"/><rect x="126" y="30" width="8" height="26" fill="#8a887c"/><rect x="62" y="26" width="76" height="6" fill="#8a887c"/><circle cx="24" cy="38" r="20" fill="#3a6626"/><rect x="21" y="50" width="6" height="34" fill="#5a4030"/><circle cx="176" cy="34" r="22" fill="#52802e"/><rect x="173" y="48" width="6" height="36" fill="#5a4030"/>`]
  }[id];
  return `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A[0]}"/><stop offset="1" stop-color="${A[1]}"/></linearGradient></defs><rect width="200" height="100" fill="url(#${gid})"/><rect y="78" width="200" height="22" fill="${A[2]}"/>${A[3]}</svg>`;
}
