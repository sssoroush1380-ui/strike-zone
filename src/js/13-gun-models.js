/*
 * Strike Zone :: src/js/13-gun-models.js
 * Procedural 3D gun models (buildGun) shared by viewmodel, bots and dropped weapons. Gun materials GM.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= GUN MODELS ================= */
const GM={
  metal:SM({color:0x3a3c41,metalness:0.8,roughness:0.38}),dark:SM({color:0x141517,metalness:0.7,roughness:0.42}),
  poly:SM({color:0x222326,metalness:0.05,roughness:0.78,map:TX.stipple}),tan:SM({color:0xa58c64,metalness:0.05,roughness:0.72,map:TX.stipple}),
  wood:SM({map:TX.gunwood,roughness:0.5,metalness:0.02}),steel:SM({color:0xd2d7dc,metalness:1,roughness:0.16}),
  brass:SM({color:0xd8aa4c,metalness:1,roughness:0.25}),glass:SM({color:0x16324a,metalness:1,roughness:0.04,emissive:0x061624}),
  red:new THREE.MeshBasicMaterial({color:0xff2020}),camo:SM({map:TX.camo,roughness:0.82}),olive:SM({color:0x4d5a34,roughness:0.55,metalness:0.25}),
  glove:SM({color:0x2b2824,roughness:0.85,map:TX.stipple}),sleeve:SM({color:0x2c4866,roughness:0.95,map:TX.stipple}),shell:SM({color:0xa82020,roughness:0.5})
};
const ENVMATS=[GM.metal,GM.dark,GM.steel,GM.brass,GM.glass,GM.olive,MAT.barrel,MAT.barrelR,MAT.tank,MAT.yellow,MAT.dark,MAT.water];
function buildGun(id,lod){
  const g=new THREE.Group();const lo=lod>0;
  const add=(geo,mat,x,y,z,rx,ry,rz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;g.add(m);return m;};
  const B=(w,h,d,mat,x,y,z,rx,ry,rz)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,rx,ry,rz);
  const C=(r1,r2,len,mat,x,y,z,seg)=>add(new THREE.CylinderGeometry(r1,r2,len,lo?8:(seg||16)),mat,x,y,z,Math.PI/2,0,0);
  const P=(pts,w,mat,bev)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);s.closePath();const bv=lo?0:(bev===undefined?0.0035:bev);const geo=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.001,w-2*bv),bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv,bevelSegments:2,curveSegments:4});geo.rotateY(Math.PI/2);geo.translate(-(w-2*bv)/2,0,0);return add(geo,mat);};
  const lens=(r,x,y,z,back)=>{const m=add(new THREE.CircleGeometry(r,20),GM.glass,x,y,z);if(!back)m.rotation.y=Math.PI;return m;};
  let muzzle=V3(0,0,-0.6),eject=V3(0.03,0.02,-0.05),hR=V3(0,-0.07,0.01),hL=null;
  if(id==='rifle'){
    P([[-0.1,-0.035],[0.22,-0.035],[0.25,-0.012],[0.25,0.045],[-0.1,0.045]],0.056,GM.metal);
    P([[0.25,-0.03],[0.54,-0.022],[0.54,0.047],[0.25,0.047]],0.066,GM.tan);
    if(!lo)for(let i=0;i<5;i++)B(0.07,0.012,0.028,GM.dark,0,0.008,-(0.3+i*0.045));
    C(0.012,0.012,0.22,GM.dark,0,0.012,-0.65);C(0.019,0.019,0.07,GM.metal,0,0.012,-0.79,10);
    if(!lo){B(0.042,0.006,0.03,GM.dark,0,0.03,-0.79);B(0.042,0.006,0.03,GM.dark,0,-0.006,-0.79);}
    B(0.03,0.012,0.36,GM.dark,0,0.054,-0.07);
    if(!lo)for(let i=0;i<12;i++)B(0.034,0.008,0.011,GM.dark,0,0.063,0.1-i*0.029);
    C(0.022,0.022,0.075,GM.metal,0,0.098,-0.06,18);B(0.03,0.03,0.05,GM.metal,0,0.072,-0.06);
    if(!lo){lens(0.018,0,0.098,-0.022,true);lens(0.018,0,0.098,-0.098);add(new THREE.CircleGeometry(0.0022,8),GM.red,0,0.098,-0.07);}
    B(0.008,0.04,0.008,GM.dark,0,0.075,-0.52);B(0.03,0.012,0.03,GM.dark,0,0.052,-0.52);
    P([[0.12,-0.03],[0.19,-0.03],[0.215,-0.2],[0.14,-0.215]],0.042,GM.dark);
    if(!lo)B(0.044,0.008,0.075,GM.metal,0,-0.21,-0.18,0.2);
    P([[-0.03,-0.03],[0.035,-0.03],[0.005,-0.145],[-0.06,-0.135]],0.04,GM.poly);
    B(0.006,0.006,0.085,GM.dark,0,-0.065,-0.06);B(0.005,0.026,0.006,GM.metal,0,-0.047,-0.05);
    C(0.016,0.016,0.2,GM.dark,0,0.02,0.18);
    P([[-0.18,0.05],[-0.18,-0.025],[-0.385,-0.075],[-0.385,0.055]],0.046,GM.tan);
    B(0.05,0.135,0.016,GM.poly,0,-0.01,0.39);
    if(!lo){B(0.004,0.022,0.06,GM.dark,0.03,0.015,-0.08);B(0.06,0.012,0.02,GM.metal,0,0.05,0.095);B(0.012,0.018,0.03,GM.metal,-0.032,0.0,0.0);}
    muzzle.set(0,0.012,-0.83);eject.set(0.035,0.02,-0.08);hR.set(0,-0.075,0.02);hL=V3(0,-0.04,-0.4);
  }else if(id==='smg'){
    P([[-0.08,-0.03],[0.24,-0.03],[0.26,-0.005],[0.26,0.04],[-0.08,0.045]],0.05,GM.metal);
    C(0.022,0.022,0.12,GM.poly,0,0.005,-0.3);if(!lo)for(let i=0;i<4;i++)C(0.0235,0.0235,0.006,GM.dark,0,0.005,-0.26-i*0.025,12);
    C(0.011,0.011,0.08,GM.dark,0,0.005,-0.4);C(0.016,0.016,0.04,GM.metal,0,0.005,-0.44,10);
    P([[0.07,-0.03],[0.115,-0.03],[0.13,-0.21],[0.085,-0.215]],0.034,GM.dark);
    P([[-0.04,-0.03],[0.02,-0.03],[-0.01,-0.13],[-0.07,-0.12]],0.038,GM.poly);
    P([[0.18,-0.03],[0.22,-0.03],[0.215,-0.12],[0.185,-0.12]],0.03,GM.poly);
    B(0.026,0.01,0.24,GM.dark,0,0.05,-0.08);if(!lo)for(let i=0;i<8;i++)B(0.03,0.007,0.01,GM.dark,0,0.058,0.03-i*0.03);
    B(0.024,0.03,0.02,GM.metal,0,0.07,0.03);B(0.006,0.02,0.006,GM.dark,0,0.068,-0.2);
    B(0.008,0.008,0.22,GM.metal,0.018,0.005,0.18);B(0.008,0.008,0.22,GM.metal,-0.018,0.005,0.18);B(0.052,0.085,0.014,GM.poly,0,-0.01,0.29);
    B(0.006,0.006,0.06,GM.dark,0,-0.06,-0.03);
    muzzle.set(0,0.005,-0.47);eject.set(0.03,0.02,-0.07);hR.set(0,-0.07,0.01);hL=V3(0,-0.08,-0.2);
  }else if(id==='pistol'){
    P([[-0.06,0.0],[0.125,0.0],[0.132,0.01],[0.132,0.03],[0.122,0.036],[-0.055,0.036],[-0.06,0.03]],0.03,GM.metal);
    if(!lo)for(let i=0;i<6;i++)B(0.032,0.024,0.003,GM.dark,0,0.018,0.05-i*0.008);
    P([[-0.05,-0.026],[0.125,-0.026],[0.125,0.0],[-0.05,0.0]],0.028,GM.poly);
    P([[-0.055,-0.026],[0.006,-0.026],[-0.02,-0.135],[-0.075,-0.128]],0.032,GM.poly);
    B(0.024,0.006,0.035,GM.metal,0,-0.135,0.045,0.25);
    C(0.007,0.007,0.012,GM.dark,0,0.02,-0.133,10);
    B(0.006,0.006,0.055,GM.poly,0,-0.052,-0.03);B(0.004,0.02,0.005,GM.metal,0,-0.036,-0.015);
    B(0.006,0.01,0.008,GM.dark,0,0.041,-0.115);B(0.022,0.01,0.008,GM.dark,0,0.041,0.05);
    if(!lo){add(new THREE.CircleGeometry(0.0015,6),SM({color:0xffffff,emissive:0x80ff80}),0,0.043,-0.1105).rotation.y=Math.PI;B(0.004,0.013,0.03,GM.dark,0.0155,0.02,-0.02);}
    muzzle.set(0,0.02,-0.145);eject.set(0.02,0.03,-0.02);hR.set(0,-0.075,0.035);hL=V3(-0.03,-0.085,0.03);
  }else if(id==='shotgun'){
    P([[-0.08,-0.035],[0.22,-0.035],[0.22,0.042],[-0.06,0.048],[-0.08,0.045]],0.055,GM.metal);
    C(0.016,0.016,0.5,GM.dark,0,0.026,-0.47);C(0.014,0.014,0.42,GM.metal,0,-0.014,-0.43);C(0.018,0.018,0.02,GM.metal,0,0.006,-0.64,12);
    P([[0.3,-0.045],[0.5,-0.04],[0.5,0.012],[0.3,0.012]],0.064,GM.wood);if(!lo)for(let i=0;i<6;i++)B(0.066,0.004,0.006,GM.dark,0,-0.03+i*0.007,-0.4);
    B(0.006,0.008,0.006,GM.brass,0,0.046,-0.71);
    P([[-0.08,0.042],[-0.08,-0.035],[-0.12,-0.065],[-0.41,-0.105],[-0.41,0.03],[-0.12,0.048]],0.05,GM.wood);
    B(0.052,0.14,0.02,GM.poly,0,-0.035,0.42);
    B(0.006,0.006,0.08,GM.dark,0,-0.058,-0.03);B(0.005,0.025,0.006,GM.metal,0,-0.045,-0.02);
    if(!lo)B(0.004,0.03,0.07,GM.dark,0.029,0.005,-0.05);
    muzzle.set(0,0.026,-0.73);eject.set(0.035,0.01,-0.05);hR.set(0,-0.07,0.1);hL=V3(0,-0.055,-0.4);
  }else if(id==='sniper'){
    P([[-0.1,-0.03],[0.3,-0.03],[0.3,0.035],[-0.1,0.035]],0.05,GM.metal);
    C(0.013,0.017,0.55,GM.dark,0,0.005,-0.57);if(!lo)for(let i=0;i<4;i++)B(0.004,0.004,0.3,GM.metal,Math.cos(i*1.57)*0.0155,0.005+Math.sin(i*1.57)*0.0155,-0.55);
    C(0.022,0.022,0.065,GM.metal,0,0.005,-0.87,10);if(!lo)for(let i=0;i<3;i++)B(0.046,0.005,0.01,GM.dark,0,0.005,-0.85-i*0.017);
    P([[-0.1,0.035],[-0.1,-0.03],[0.0,-0.03],[0.0,-0.13],[-0.06,-0.13],[-0.12,-0.06],[-0.45,-0.095],[-0.45,0.05],[-0.2,0.06]],0.05,GM.camo);
    P([[0.0,-0.03],[0.44,-0.03],[0.44,0.012],[0.0,0.0]],0.055,GM.camo);
    B(0.055,0.15,0.02,GM.poly,0,-0.025,0.455);B(0.05,0.03,0.12,GM.poly,0,0.068,0.32);
    C(0.021,0.021,0.26,GM.metal,0,0.09,-0.02,20);C(0.024,0.033,0.08,GM.metal,0,0.09,-0.19,20);C(0.027,0.023,0.06,GM.metal,0,0.09,0.13,20);
    lens(0.029,0,0.09,-0.231);lens(0.02,0,0.09,0.161,true);
    add(new THREE.CylinderGeometry(0.012,0.012,0.03,lo?6:12),GM.dark,0,0.122,-0.02);add(new THREE.CylinderGeometry(0.012,0.012,0.03,lo?6:12),GM.dark,0.034,0.09,-0.02,0,0,Math.PI/2);
    B(0.05,0.045,0.016,GM.dark,0,0.06,-0.1);B(0.05,0.045,0.016,GM.dark,0,0.06,0.07);
    add(new THREE.CylinderGeometry(0.006,0.006,0.06,8),GM.steel,0.05,0.02,0.03,0,0,Math.PI/2);add(new THREE.SphereGeometry(0.013,10,8),GM.steel,0.08,0.02,0.03);
    B(0.04,0.06,0.07,GM.dark,0,-0.06,-0.05);
    if(!lo){C(0.006,0.006,0.16,GM.dark,0.015,-0.04,-0.33);C(0.006,0.006,0.16,GM.dark,-0.015,-0.04,-0.33);}
    B(0.006,0.006,0.07,GM.dark,0,-0.06,0.0);
    muzzle.set(0,0.005,-0.91);eject.set(0.04,0.02,0);hR.set(0,-0.08,0.035);hL=V3(0,-0.045,-0.3);
  }else if(id==='knife'){
    C(0.017,0.015,0.11,GM.poly,0,0,0.03,14);if(!lo)for(let i=0;i<5;i++)C(0.0178,0.0178,0.004,GM.dark,0,0,0.0+i*0.02,14);
    add(new THREE.SphereGeometry(0.018,12,8),GM.metal,0,0,0.088);
    B(0.055,0.012,0.014,GM.metal,0,0,-0.03);
    P([[0.03,-0.013],[0.2,-0.009],[0.24,0.012],[0.205,0.017],[0.03,0.017]],0.0055,GM.steel,0.0008);
    if(!lo)B(0.006,0.004,0.16,GM.dark,0,0.016,-0.12);
    muzzle.set(0,0,-0.24);hR.set(0,0,0.03);
  }else if(id==='grenade'){
    const pts=[[0.001,-0.05],[0.028,-0.048],[0.042,-0.032],[0.046,0],[0.042,0.028],[0.03,0.045],[0.001,0.05]].map(p=>new THREE.Vector2(p[0],p[1]));
    add(new THREE.LatheGeometry(pts,18),GM.olive,0,0,-0.03);if(!lo)for(let i=0;i<3;i++)add(new THREE.TorusGeometry(0.044-Math.abs(i-1)*0.004,0.002,6,20),GM.dark,0,-0.02+i*0.02,-0.03,Math.PI/2);
    add(new THREE.CylinderGeometry(0.014,0.016,0.03,12),GM.metal,0,0.06,-0.03);
    B(0.014,0.085,0.006,GM.metal,0.02,0.03,-0.03,0,0,-0.22);
    add(new THREE.TorusGeometry(0.013,0.0022,6,18),GM.steel,-0.022,0.072,-0.03,0,Math.PI/2,0);
    hR.set(0,-0.03,0.0);
  }
  g.userData={muzzle,eject,hR,hL};
  return g;
}
function limb(a,b,rA,rB,mat){const d=V3().subVectors(b,a);const L=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(rB,rA,L,10),mat);m.position.copy(a).addScaledVector(d,0.5);m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());m.castShadow=true;return m;}
