/*
 * Strike Zone :: src/js/15-soldier.js
 * Procedural soldier character model and soldierGun() which attaches a gun and arms.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= SOLDIER MODEL ================= */
const boxCache={};function bg(w,h,d){const k=w+','+h+','+d;return boxCache[k]||(boxCache[k]=new THREE.BoxGeometry(w,h,d));}
function nameTex(name,color){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='700 34px Rajdhani,Arial';g.textAlign='center';g.lineWidth=6;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(name,128,44);g.fillStyle=color;g.fillText(name,128,44);return new THREE.CanvasTexture(c);}
function buildSoldier(team,name){
  const blue=team==='blue';
  const mU=SM({color:blue?0x3a5a7e:0x8a6e4c,roughness:0.95,map:TX.stipple}),mV=SM({color:blue?0x1f2a36:0x4a4032,roughness:0.85}),mS=SM({color:0xc69a78,roughness:0.75});
  const mH=SM({color:blue?0x26344a:0x5a3a26,roughness:0.55,metalness:0.2}),mB=SM({color:0x1c1b19,roughness:0.9}),mP=SM({color:blue?0x2a3a4e:0x6a5236,roughness:0.9});
  const mBand=SM({color:blue?0x4a9cff:0xff4a3a,emissive:blue?0x1a5ad0:0xd01a10,emissiveIntensity:0.8,roughness:0.6});const mDark=SM({color:0x141414,roughness:0.6});
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const bx=(w,h,d,m,x,y,z,p)=>{const me=new THREE.Mesh(bg(w,h,d),m);me.position.set(x,y,z);me.castShadow=true;(p||body).add(me);return me;};
  const cy=(r1,r2,h,m,x,y,z,p,seg)=>{const me=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg||10),m);me.position.set(x,y,z);me.castShadow=true;(p||body).add(me);return me;};
  const legs=[];for(const s of[-1,1]){const L=new THREE.Group();L.position.set(0.12*s,0.93,0);body.add(L);cy(0.095,0.08,0.46,mU,0,-0.22,0,L);cy(0.078,0.065,0.42,mU,0,-0.64,0,L);bx(0.12,0.12,0.06,mP,0,-0.44,-0.075,L);bx(0.13,0.12,0.28,mB,0,-0.87,-0.04,L);bx(0.06,0.14,0.12,mP,0.07*s,-0.2,0,L);legs.push(L);}
  bx(0.4,0.2,0.25,mU,0,0.98,0);bx(0.42,0.06,0.27,mDark,0,1.07,0);
  cy(0.21,0.19,0.5,mU,0,1.32,0,body,12);
  bx(0.46,0.44,0.32,mV,0,1.33,0);[-0.13,0,0.13].forEach(x=>bx(0.1,0.12,0.06,mP,x,1.2,-0.18));bx(0.12,0.08,0.05,mP,-0.12,1.43,-0.17);
  bx(0.32,0.36,0.14,mP,0,1.32,0.22);cy(0.006,0.006,0.5,mDark,0.11,1.7,0.25);
  cy(0.06,0.07,0.1,mS,0,1.6,0);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.125,14,10),mS);head.scale.set(1,1.1,1.05);head.position.set(0,1.73,0);head.castShadow=true;body.add(head);
  const hel=new THREE.Mesh(new THREE.SphereGeometry(0.152,16,8,0,Math.PI*2,0,Math.PI/2),mH);hel.position.set(0,1.75,0.01);hel.castShadow=true;body.add(hel);
  bx(0.31,0.025,0.33,mH,0,1.75,0.01);
  if(blue){cy(0.04,0.04,0.04,mDark,0.13,1.72,0).rotation.z=Math.PI/2;cy(0.04,0.04,0.04,mDark,-0.13,1.72,0).rotation.z=Math.PI/2;bx(0.05,0.05,0.04,mDark,0,1.82,-0.15);}
  else{bx(0.24,0.12,0.06,mDark,0,1.66,-0.1);}
  bx(0.24,0.05,0.04,SM({color:0x101820,metalness:0.8,roughness:0.15}),0,1.77,-0.125);
  root.userData={legs,body,gun:null,arms:null,tip:V3()};
  if(blue&&name){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:nameTex(name,'#8fc0ff'),depthTest:false,transparent:true}));sp.scale.set(1.1,0.28,1);sp.position.y=2.28;sp.renderOrder=5;root.add(sp);root.userData.tag=sp;}
  root.userData.mats={mU,mBand,mS};
  return root;
}
function soldierGun(mesh,id){
  const u=mesh.userData;if(u.gun){u.body.remove(u.gun);u.body.remove(u.arms);}
  const gun=buildGun(id,1);gun.position.set(0.1,1.3,-0.2);u.body.add(gun);u.gun=gun;
  const arms=new THREE.Group();u.body.add(arms);u.arms=arms;const gu=gun.userData;
  const hand=(sh,hp,side)=>{const h=gun.position.clone().add(hp);const el=sh.clone().lerp(h,0.5).add(V3(side*0.1,-0.14,0.06));arms.add(limb(sh,el,0.07,0.06,u.mats.mU));arms.add(limb(el,h,0.06,0.045,u.mats.mU));const g=new THREE.Mesh(bg(0.07,0.08,0.08),SM({color:0x222018,roughness:0.9}));g.position.copy(h);arms.add(g);const band=new THREE.Mesh(bg(0.15,0.06,0.15),u.mats.mBand);band.position.copy(sh.clone().lerp(el,0.35));arms.add(band);};
  hand(V3(0.22,1.5,0.0),gu.hR,1);hand(V3(-0.22,1.5,0.0),gu.hL||V3(-0.03,-0.08,0.03),-1);
  u.tip.copy(gun.position).add(gu.muzzle);
}
