/*
 * Strike Zone :: src/js/09-world.js
 * Backdrop (mountains, skyline, clouds, stars), weather particles and loadMap(id) which swaps maps.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ---- backdrop & weather ---- */
let theme=null;
function buildBackdrop(th){
  if(th.night){
    for(let i=0;i<46;i++){const a=i/46*Math.PI*2+rand(-0.05,0.05),r=rand(90,130),w=rand(8,18),h=rand(12,55);const t=TX.windows.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,w/6),Math.max(1,h/8));const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),SM({color:0x0a0d14,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.9,roughness:0.9}));m.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);m.lookAt(0,h/2,0);mapGroup.add(m);}
    const n=900,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const th2=Math.random()*Math.PI*2,ph=Math.random()*1.3;pos[i*3]=Math.cos(th2)*Math.cos(ph)*350;pos[i*3+1]=Math.sin(ph)*350+20;pos[i*3+2]=Math.sin(th2)*Math.cos(ph)*350;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));mapGroup.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})));
    const moon=new THREE.Mesh(new THREE.SphereGeometry(9,20,12),new THREE.MeshBasicMaterial({color:0xe8eeff,fog:false}));moon.position.copy(V3(...th.sunPos).normalize().multiplyScalar(320));mapGroup.add(moon);
    return;
  }
  const mm=SM({color:th.mount,roughness:1,flatShading:true});const cap=SM({color:0xf4f8fb,roughness:0.9,flatShading:true});
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2+rand(-0.08,0.08),r=rand(105,150),h=rand(16,48),rad=rand(16,32);const m=new THREE.Mesh(new THREE.ConeGeometry(rad,h,7),mm);m.position.set(Math.cos(a)*r,h/2-2,Math.sin(a)*r);m.rotation.y=rand(0,3);mapGroup.add(m);if(th.snowcap||h>40){const c=new THREE.Mesh(new THREE.ConeGeometry(rad*0.36,h*0.36,7),cap);c.position.set(m.position.x,h-2-h*0.18+0.3,m.position.z);c.rotation.y=m.rotation.y;mapGroup.add(c);}}
  if(th.weather!=='snow')for(let i=0;i<12;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,opacity:rand(0.5,0.85),fog:false,depthWrite:false}));const a=rand(0,6.28),r=rand(120,260);s.position.set(Math.cos(a)*r,rand(60,110),Math.sin(a)*r);s.scale.set(rand(80,140),rand(30,50),1);mapGroup.add(s);}
}
const weather={pts:null,type:null,vel:null};
function setWeather(type){
  if(weather.pts){scene.remove(weather.pts);weather.pts.geometry.dispose();weather.pts=null;}
  weather.type=type;if(!type||settings.quality==='low')return;
  const n={snow:1800,rain:2600,dust:500,spores:350}[type];const pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=rand(-30,30);pos[i*3+1]=rand(0,26);pos[i*3+2]=rand(-30,30);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const o={snow:{size:0.11,color:0xffffff,opacity:0.9},rain:{size:0.06,color:0xa8c0e0,opacity:0.55},dust:{size:0.05,color:0xe0d0b0,opacity:0.5},spores:{size:0.09,color:0xe8ffb0,opacity:0.8}}[type];
  weather.pts=new THREE.Points(g,new THREE.PointsMaterial({size:o.size,color:o.color,map:softTex,transparent:true,opacity:o.opacity,depthWrite:false,blending:type==='spores'?THREE.AdditiveBlending:THREE.NormalBlending}));
  weather.pts.frustumCulled=false;scene.add(weather.pts);
}
function updateWeather(dt){
  if(!weather.pts)return;const p=weather.pts.geometry.attributes.position.array,cx=camera.position.x,cz=camera.position.z;
  const fall={snow:1.6,rain:16,dust:0.15,spores:0.1}[weather.type];
  for(let i=0;i<p.length;i+=3){
    p[i+1]-=fall*dt;
    if(weather.type==='snow'){p[i]+=Math.sin(T*0.8+i)*0.4*dt+0.5*dt;}
    else if(weather.type!=='rain'){p[i]+=Math.sin(T*0.3+i)*0.3*dt;p[i+1]+=Math.cos(T*0.4+i*0.7)*0.25*dt;}
    if(p[i+1]<0)p[i+1]+=26;if(p[i+1]>26)p[i+1]-=26;
    if(p[i]-cx>30)p[i]-=60;if(p[i]-cx<-30)p[i]+=60;if(p[i+2]-cz>30)p[i+2]-=60;if(p[i+2]-cz<-30)p[i+2]+=60;
  }
  weather.pts.geometry.attributes.position.needsUpdate=true;
}
// Frees GPU memory for an object tree, skipping shared materials, textures and cached geometries.
function disposeTree(root){
  const sharedMats=new Set([...Object.values(MAT),...Object.values(GM)]),sharedTex=new Set(Object.values(TX)),sharedGeo=new Set([barrelGeo,...Object.values(boxCache)]);
  root.traverse(o=>{
    if(o.geometry&&!sharedGeo.has(o.geometry))o.geometry.dispose();
    const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    for(const m of ms){if(sharedMats.has(m))continue;for(const k of['map','emissiveMap'])if(m[k]&&!sharedTex.has(m[k]))m[k].dispose();m.dispose();}
  });
  if(root.parent)root.parent.remove(root);
}
let loadedMap=null;
function loadMap(id){
  if(loadedMap===id)return;loadedMap=id;
  while(mapGroup.children.length)disposeTree(mapGroup.children.pop());
  colliders.length=0;grid.fill(0);
  const M=MAPS[id];theme=THEMES[M.theme];const th=theme;
  const u=skyMat.uniforms;u.top.value.setHex(th.sky[0]);u.mid.value.setHex(th.sky[1]);u.bot.value.setHex(th.sky[2]);u.sun.value.set(...th.sunPos).normalize();u.sunInt.value=th.night?0.25:1;
  scene.fog.color.setHex(th.fog[0]);scene.fog.near=th.fog[1];scene.fog.far=th.fog[2];
  hemi.color.setHex(th.hemi[0]);hemi.groundColor.setHex(th.hemi[1]);hemi.intensity=th.hemi[2];
  sun.color.setHex(th.sun[0]);sun.intensity=th.sun[1];sun.position.set(...th.sunPos);
  renderer.toneMappingExposure=th.exp||1.05;
  MAT.ground.map=TX[th.ground];MAT.ground.roughness=th.ground==='asphalt'?0.55:1;MAT.ground.metalness=th.ground==='asphalt'?0.15:0;MAT.ground.needsUpdate=true;
  M.build();buildBackdrop(th);buildNav();makeEnv();setWeather(th.weather);
}
