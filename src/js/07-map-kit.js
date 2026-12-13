/*
 * Strike Zone :: src/js/07-map-kit.js
 * Map construction kit: addBox, house, wallLine, container, crate, tree, lamp, stairs... Every solid object pushes an AABB into colliders.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= MAP BUILDING ================= */
const colliders=[];
const mapGroup=new THREE.Group();scene.add(mapGroup);
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(120,120),MAT.ground);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;scene.add(gnd);
function boxGeo(w,h,d,sc){const g=new THREE.BoxGeometry(w,h,d);if(!sc)return g;const uv=g.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/sc,uv.getY(i)*dims[f][1]/sc);}return g;}
function addMesh(m,cast){m.castShadow=cast!==false;m.receiveShadow=true;mapGroup.add(m);return m;}
function addBox(x,z,w,d,h,y0,mat,o){o=o||{};const m=new THREE.Mesh(boxGeo(w,h,d,o.crate?0:(o.uv||2.5)),mat);m.position.set(x,y0+h/2,z);addMesh(m,o.shadow!==false);if(!o.nocol)colliders.push({mn:[x-w/2,y0,z-d/2],mx:[x+w/2,y0+h,z+d/2]});return m;}
function collide(x,z,w,d,h,y0){colliders.push({mn:[x-w/2,y0||0,z-d/2],mx:[x+w/2,(y0||0)+h,z+d/2]});}
function crate(x,z,s,y0){s=s||1.2;return addBox(x,z,s,s,s,y0||0,MAT.crate,{crate:true});}
function stack(x,z,n,s){s=s||1.2;for(let i=0;i<n;i++)crate(x+(i%2?0.05:0),z,s,i*s);}
const barrelGeo=new THREE.CylinderGeometry(0.33,0.33,1,18);
function barrel(x,z,red){const m=new THREE.Mesh(barrelGeo,red?MAT.barrelR:MAT.barrel);m.position.set(x,0.5,z);addMesh(m);for(const y of[0.25,0.75]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.335,0.02,6,18),MAT.dark);r.rotation.x=Math.PI/2;r.position.set(x,y,z);mapGroup.add(r);}collide(x,z,0.66,0.66,1);}
function sandbags(x,z,w,d){addBox(x,z,w,d,1.0,0,MAT.sandbag,{uv:1.2});}
function container(x,z,ax,mat,y0){const w=ax==='x'?6.5:2.6,d=ax==='x'?2.6:6.5;addBox(x,z,w,d,2.8,y0||0,mat,{uv:2.8});const ax2=ax==='x';addBox(x+(ax2?w/2+0.01:0),z+(ax2?0:d/2+0.01),ax2?0.04:2.4,ax2?2.4:0.04,2.6,(y0||0)+0.1,MAT.dark,{nocol:true});}
function decal(x,z,w,d,color,op){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),SM({color,transparent:true,opacity:op,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(x,0.01,z);m.receiveShadow=true;mapGroup.add(m);}
function floorAt(x,z,w,d,mat){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,0.015,z);m.receiveShadow=true;mapGroup.add(m);if(mat.map){m.geometry.attributes.uv.array.forEach((v,i,a)=>{a[i]=v*(i%2?d:w)/3;});}}
function outer(mat,h){h=h||7;addBox(0,-41.5,86,3,h,0,mat);addBox(0,41.5,86,3,h,0,mat);addBox(-41.5,0,3,80,h,0,mat);addBox(41.5,0,3,80,h,0,mat);[[0,-41.5,86.4,3.4],[0,41.5,86.4,3.4],[-41.5,0,3.4,80],[41.5,0,3.4,80]].forEach(([x,z,w,d])=>addBox(x,z,w,d,0.35,h,MAT.trim,{nocol:true}));}
const DR=(c,w)=>({c,w:w||2.4,type:'door'}),WN=(c,w)=>({c,w:w||1.6,type:'win'});
function wallLine(ax,a0,a1,fixed,h,t,mat,opens,center){
  opens=(opens||[]).map(o=>({...o,c:o.c+center})).sort((p,q)=>p.c-q.c);
  let cur=a0;
  const seg=(s,e,y0,y1)=>{if(e-s<0.05||y1-y0<0.05)return;const len=e-s,mid=(s+e)/2;if(ax==='x')addBox(mid,fixed,len,t,y1-y0,y0,mat);else addBox(fixed,mid,t,len,y1-y0,y0,mat);};
  for(const o of opens){const s=o.c-o.w/2,e=o.c+o.w/2;seg(cur,s,0,h);if(o.type==='door')seg(s,e,2.7,h);else{seg(s,e,0,1.0);seg(s,e,2.1,h);}cur=e;}
  seg(cur,a1,0,h);
}
function house(cx,cz,w,d,h,mat,o){
  o=o||{};const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,t=0.5;
  wallLine('x',x0-t/2,x1+t/2,z0,h,t,mat,o.n,cx);wallLine('x',x0-t/2,x1+t/2,z1,h,t,mat,o.s,cx);
  wallLine('z',z0+t/2,z1-t/2,x0,h,t,mat,o.w,cz);wallLine('z',z0+t/2,z1-t/2,x1,h,t,mat,o.e,cz);
  if(o.roof)addBox(cx,cz,w+0.8,d+0.8,0.35,h,o.roof);
  if(o.pitched)pitchedRoof(cx,cz,w,d,h,o.pitched,mat);
  if(o.floor)floorAt(cx,cz,w-0.5,d-0.5,o.floor);
}
function pitchedRoof(cx,cz,w,d,h,mat,gmat){
  const half=d/2+0.5,r=Math.min(2.6,d*0.3),L=Math.hypot(half,r),a=Math.atan2(r,half);
  for(const s of[-1,1]){const m=new THREE.Mesh(boxGeo(w+1,0.2,L,2.5),mat);m.position.set(cx,h+r/2,cz+s*half/2);m.rotation.x=s*a;addMesh(m);}
  const sh=new THREE.Shape();sh.moveTo(-d/2,0);sh.lineTo(d/2,0);sh.lineTo(0,r);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:0.4,bevelEnabled:false});geo.rotateY(Math.PI/2);
  for(const sx of[-1,1]){const m=new THREE.Mesh(geo,gmat);m.position.set(cx+sx*w/2-0.2,h,cz);addMesh(m);}
}
function stairs(x,edgeZ,dir,n,rise,run,width,mat){for(let i=0;i<n;i++)addBox(x,edgeZ+dir*(i+0.5)*run,width,run,(n-i)*rise,0,mat);}
function cyl(x,y,z,r1,r2,h,mat,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg||16),mat);m.position.set(x,y,z);return addMesh(m);}
function lamp(x,z,col,light){cyl(x,2.6,z,0.08,0.12,5.2,MAT.dark,8);collide(x,z,0.3,0.3,5);const head=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.18,0.5),MAT.lampHead);head.position.set(x,5.25,z);mapGroup.add(head);if(light){const L=new THREE.PointLight(col,2.4,22,2);L.position.set(x,4.8,z);mapGroup.add(L);}}
function tree(x,z,s){s=s||1;cyl(x,2.5*s,z,0.22*s,0.38*s,5*s,MAT.trunk,8);collide(x,z,0.7*s,0.7*s,5*s);for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.IcosahedronGeometry(rand(1.6,2.4)*s,1),i%2?MAT.leaf:MAT.leaf2);f.position.set(x+rand(-1.1,1.1)*s,(5+rand(-0.3,1.2))*s,z+rand(-1.1,1.1)*s);f.rotation.set(rand(0,3),rand(0,3),0);addMesh(f);}}
function bush(x,z){const f=new THREE.Mesh(new THREE.IcosahedronGeometry(0.8,1),MAT.leaf2);f.scale.set(1.2,0.6,1);f.position.set(x,0.35,z);addMesh(f);}
function pillar(x,z,h,mat,y0){cyl(x,(y0||0)+h/2,z,0.42,0.48,h,mat,12);collide(x,z,0.9,0.9,h,y0||0);}
function stall(x,z,cm){addBox(x,z,2.6,1.1,0.9,0,MAT.planks);[[-1.2,-0.5],[1.2,-0.5],[-1.2,0.5],[1.2,0.5]].forEach(([a,b])=>addBox(x+a,z+b,0.1,0.1,2.3,0,MAT.trunk,{nocol:true}));const c=new THREE.Mesh(new THREE.BoxGeometry(3,0.06,1.7),cm);c.position.set(x,2.33,z);c.rotation.x=0.12;addMesh(c);for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(0.12,8,6),SM({color:pick([0xd8402a,0xe8a030,0x8ab040,0xe8d040])}));f.position.set(x-0.9+i*0.6,1.02,z);mapGroup.add(f);}}
function snowpile(x,z,r){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),MAT.snowpile);m.scale.y=0.45;m.position.set(x,0,z);addMesh(m);collide(x,z,r*1.3,r*1.3,r*0.42);}
function tank(x,z){cyl(x,2.6,z,2.2,2.2,5.2,MAT.tank,28);const t=new THREE.Mesh(new THREE.SphereGeometry(2.2,24,10,0,Math.PI*2,0,Math.PI/2),MAT.tank);t.scale.y=0.3;t.position.set(x,5.2,z);addMesh(t);for(const y of[1.2,2.6,4])cyl(x,y,z,2.24,2.24,0.08,MAT.dark,28);collide(x,z,4.4,4.4,5.5);}
function pipeRun(x,z0,z1,y){const len=z1-z0;const p=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,len,14),MAT.tank);p.rotation.x=Math.PI/2;p.position.set(x,y,(z0+z1)/2);addMesh(p);collide(x,(z0+z1)/2,0.64,len,0.64,y-0.32);for(let z=z0+2;z<z1;z+=8)addBox(x,z,0.3,0.3,y-0.3,0,MAT.dark);}
function neon(x,y,z,w,h,ax,mat){addBox(x,z,ax==='x'?w:0.08,ax==='x'?0.08:w,h,y,mat,{nocol:true,shadow:false});}
