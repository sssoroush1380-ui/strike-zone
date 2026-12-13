/*
 * Strike Zone :: src/js/14-viewmodel.js
 * First-person weapon + hands (separate vmScene), poses VMPOSE, brass ejection.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= VIEWMODEL ================= */
vmScene.add(new THREE.HemisphereLight(0xfff4e0,0x3a3a40,0.7));
const vmDir=new THREE.DirectionalLight(0xffffff,1.1);vmDir.position.set(1.5,2,1);vmScene.add(vmDir);
const vm={group:new THREE.Group(),models:{},kick:0,bob:0,swayX:0,swayY:0,switchT:0,reloadT:0,reloadDur:1,swingT:0,throwT:0,flashT:0};
vmScene.add(vm.group);
const vmFlash=new THREE.Sprite(new THREE.SpriteMaterial({map:flashTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));vmFlash.visible=false;vmFlash.renderOrder=10;vm.group.add(vmFlash);
const VMPOSE={rifle:[0.2,-0.19,-0.47],smg:[0.19,-0.18,-0.45],pistol:[0.17,-0.165,-0.5],shotgun:[0.2,-0.185,-0.43],sniper:[0.2,-0.195,-0.44],knife:[0.21,-0.19,-0.42],grenade:[0.21,-0.19,-0.45]};
function vmHand(root,hp,anchor,side){
  const h=new THREE.Group();h.position.copy(hp);root.add(h);
  const bx=(w,hh,d,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),GM.glove);m.position.set(x,y,z);if(ry)m.rotation.y=ry;h.add(m);};
  bx(0.05,0.08,0.075,side*0.014,0.005,0.01);bx(0.05,0.07,0.028,-side*0.012,-0.002,-0.03);bx(0.016,0.018,0.05,-side*0.018,0.035,-0.02,side*0.35);
  bx(0.052,0.012,0.07,side*0.014,0.048,0.01);
  const wrist=hp.clone().add(V3(side*0.012,-0.012,0.05));
  root.add(limb(wrist,wrist.clone().add(anchor.clone().sub(wrist).normalize().multiplyScalar(0.05)),0.038,0.041,GM.glove));
  root.add(limb(wrist.clone().add(anchor.clone().sub(wrist).normalize().multiplyScalar(0.045)),anchor,0.044,0.06,GM.sleeve));
}
function buildVM(id){
  const root=new THREE.Group();const gun=buildGun(id,0);root.add(gun);const u=gun.userData;
  vmHand(root,u.hR,V3(0.12,-0.3,0.42),1);
  if(u.hL)vmHand(root,u.hL,id==='pistol'?V3(-0.12,-0.32,0.42):V3(-0.3,-0.34,0.2),-1);
  root.userData={muzzle:u.muzzle,eject:u.eject,base:V3(...VMPOSE[id])};
  root.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  root.visible=false;vm.group.add(root);return root;
}
['rifle','smg','pistol','shotgun','sniper','knife','grenade'].forEach(id=>vm.models[id]=buildVM(id));
// brass
const brass=[];const brassGeo=new THREE.CylinderGeometry(0.0045,0.0045,0.018,8),shellGeo=new THREE.CylinderGeometry(0.008,0.008,0.03,8);
for(let i=0;i<14;i++){const m=new THREE.Mesh(brassGeo,GM.brass);m.visible=false;vmScene.add(m);brass.push({m,life:0,v:V3(),s:V3()});}
let bIdx=0;
function ejectBrass(model,shotgun){const b=brass[bIdx];bIdx=(bIdx+1)%brass.length;b.m.geometry=shotgun?shellGeo:brassGeo;b.m.material=shotgun?GM.shell:GM.brass;const p=model.userData.eject.clone();model.localToWorld(p);b.m.position.copy(p);b.v.set(rand(0.9,1.4),rand(0.7,1.1),rand(-0.05,0.25));b.s.set(rand(10,20),rand(5,15),rand(10,25));b.life=0.6;b.m.visible=true;SFX.brass();}
function updateBrass(dt){for(const b of brass){if(b.life<=0)continue;b.life-=dt;b.v.y-=5*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=b.s.x*dt;b.m.rotation.z+=b.s.z*dt;if(b.life<=0)b.m.visible=false;}}
