/*
 * Strike Zone :: src/js/12-fx.js
 * Particles, smoke puffs, tracers, muzzle flashes, bullet holes, impact and blood effects.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= FX ================= */
const PMAX=900;const pGeo=new THREE.BufferGeometry();const pPos=new Float32Array(PMAX*3),pCol=new Float32Array(PMAX*3);
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const pData=[];for(let i=0;i<PMAX;i++){pData.push({life:0,vx:0,vy:0,vz:0,g:0});pPos[i*3+1]=-999;}
const ptsObj=new THREE.Points(pGeo,new THREE.PointsMaterial({size:0.09,map:softTex,vertexColors:true,transparent:true,depthWrite:false}));ptsObj.frustumCulled=false;scene.add(ptsObj);
let pIdx=0;
function emit(x,y,z,n,col,spd,life,grav,up){const c=new THREE.Color(col);for(let k=0;k<n;k++){const i=pIdx;pIdx=(pIdx+1)%PMAX;const p=pData[i];p.life=life*rand(0.6,1.2);p.vx=gauss()*spd;p.vy=gauss()*spd+(up||0)*rand(0.5,1);p.vz=gauss()*spd;p.g=grav;pPos[i*3]=x;pPos[i*3+1]=y;pPos[i*3+2]=z;const v=rand(0.75,1.1);pCol[i*3]=c.r*v;pCol[i*3+1]=c.g*v;pCol[i*3+2]=c.b*v;}}
function updateParticles(dt){for(let i=0;i<PMAX;i++){const p=pData[i];if(p.life<=0)continue;p.life-=dt;if(p.life<=0){pPos[i*3+1]=-999;continue;}p.vy-=p.g*dt;pPos[i*3]+=p.vx*dt;pPos[i*3+1]+=p.vy*dt;pPos[i*3+2]+=p.vz*dt;if(pPos[i*3+1]<0.02){pPos[i*3+1]=0.02;p.vy*=-0.3;p.vx*=0.6;p.vz*=0.6;}}pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;}
const puffs=[];
function puff(x,y,z,scale,col,life,rise){let s=puffs.find(p=>p.life<=0);if(!s){if(puffs.length>60)return;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,transparent:true,depthWrite:false}));scene.add(m);s={m,life:0};puffs.push(s);}s.m.visible=true;s.m.position.set(x,y,z);s.m.material.color.set(col);s.base=scale;s.life=s.max=life;s.rise=rise||0.4;}
function updatePuffs(dt){for(const s of puffs){if(s.life<=0)continue;s.life-=dt;const t=1-s.life/s.max;s.m.scale.setScalar(s.base*(0.5+t*1.5));s.m.material.opacity=0.55*(1-t);s.m.position.y+=s.rise*dt;if(s.life<=0)s.m.visible=false;}}
const tracers=[];const trGeo=new THREE.BoxGeometry(0.018,0.018,1);
for(let i=0;i<40;i++){const m=new THREE.Mesh(trGeo,new THREE.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);tracers.push({m,life:0});}
let trIdx=0;
function tracer(a,b){const t=tracers[trIdx];trIdx=(trIdx+1)%tracers.length;const len=a.distanceTo(b);if(len<0.5)return;t.m.position.copy(a).lerp(b,0.5);t.m.scale.set(1,1,len);t.m.lookAt(b);t.m.visible=true;t.life=0.06;t.m.material.opacity=0.85;}
function updateTracers(dt){for(const t of tracers){if(t.life<=0)continue;t.life-=dt;t.m.material.opacity=Math.max(0,t.life/0.06)*0.85;if(t.life<=0)t.m.visible=false;}}
const flashes=[];for(let i=0;i<12;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flashTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.visible=false;scene.add(s);flashes.push({s,life:0});}
let flIdx=0;
function worldFlash(p){const f=flashes[flIdx];flIdx=(flIdx+1)%flashes.length;f.s.position.copy(p);f.s.scale.setScalar(rand(0.4,0.6));f.s.material.rotation=Math.random()*6;f.s.visible=true;f.life=0.05;}
function updateFlashes(dt){for(const f of flashes){if(f.life<=0)continue;f.life-=dt;if(f.life<=0)f.s.visible=false;}}
const holes=[];const holeGeo=new THREE.PlaneGeometry(0.13,0.13);const holeMat=new THREE.MeshBasicMaterial({map:holeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
for(let i=0;i<120;i++){const m=new THREE.Mesh(holeGeo,holeMat);m.visible=false;scene.add(m);holes.push(m);}
let hIdx=0;
function bulletHole(p,axis,sign){const m=holes[hIdx];hIdx=(hIdx+1)%holes.length;const n=[0,0,0];n[axis]=sign;m.position.set(p.x+n[0]*0.01,p.y+n[1]*0.01,p.z+n[2]*0.01);m.lookAt(p.x+n[0],p.y+n[1],p.z+n[2]);m.rotation.z=Math.random()*6;m.visible=true;}
function clearFX(){holes.forEach(h=>h.visible=false);pData.forEach((p,i)=>{p.life=0;pPos[i*3+1]=-999;});puffs.forEach(s=>{s.life=0;s.m.visible=false;});}
function impactFX(p,axis,sign){const n=[0,0,0];n[axis]=sign;bulletHole(p,axis,sign);emit(p.x,p.y,p.z,5,0xffd27a,1.6,0.25,9,0);const dust=theme&&theme.ground==='snow'?0xf0f4f8:theme&&theme.ground==='grass'?0x8a7a5a:0xb8a88a;emit(p.x+n[0]*0.05,p.y+n[1]*0.05,p.z+n[2]*0.05,6,dust,0.8,0.6,3,0.6);if(Math.random()<0.5)puff(p.x+n[0]*0.15,p.y+n[1]*0.1,p.z+n[2]*0.15,0.45,dust,0.7,0.3);}
function bloodFX(p){emit(p.x,p.y,p.z,14,0x8a0d0d,1.5,0.6,9,0.5);puff(p.x,p.y,p.z,0.35,0x7a1010,0.35,0);}
