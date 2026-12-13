/*
 * Strike Zone :: src/js/18-combat.js
 * Hit handling, damage/armor, kills, sound alerts, weapon drops and grenades.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= COMBAT ================= */
function handleHit(tr,shooter,W,fx){
  const r=tr.res;if(!r)return;
  if(r.type==='world'){if(fx||Math.random()<0.4)impactFX(tr.point,r.axis,r.sign);return;}
  const v=r.char;let dmg=W.dmg;
  if(W.pellets)dmg*=clamp(1-tr.t/32,0.25,1);else if(W.id==='smg'||W.id==='pistol')dmg*=clamp(1-(tr.t-15)/120,0.7,1);
  const head=r.part==='head';if(head)dmg*=W.head;
  if(!shooter.isPlayer&&v.isPlayer)dmg*=D_().dmg;
  bloodFX(tr.point);damage(v,shooter,dmg,W.id,head);
}
function damage(v,att,amount,wid,head){
  if(!v.alive)return;let hp=amount;
  if(v.armor>0){hp=amount*(wid==='sniper'?0.95:0.55);v.armor=Math.max(0,v.armor-amount*0.4);}
  hp=Math.round(hp);v.health-=hp;
  if(att&&att!==v)att.dmgDealt=(att.dmgDealt||0)+Math.min(hp,v.health+hp);
  if(v.isPlayer){v.lastHurt=T;SFX.hurt();if(MOBILE)try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}if(att&&att!==v)damageIndicator(att.pos);flashRed(Math.min(0.5,hp/80));}
  else if(att&&att!==v)v.alert(att);
  if(att&&att.isPlayer&&v!==att){hitMarker(v.health<=0);if(head)SFX.head();else SFX.hit();}
  if(v.health<=0){v.health=0;kill(v,att,wid,head);}
}
function kill(v,att,wid,head){
  v.alive=false;v.deaths++;const self=att===v||!att;
  if(!self&&att.team!==v.team){att.kills++;if(head)att.hs++;if(att.isPlayer){player.money=Math.min(16000,player.money+(WEAPONS[wid].kill||300));SFX.kill();}}
  addKillfeed(att||v,v,wid,head);
  if(v.isPlayer){player.scoped=false;$('deathmsg').innerHTML=self?'You were killed by your own grenade':`Killed by <b>${att.name}</b> with ${WEAPONS[wid].name}${head?' (headshot)':''}`;specTarget=null;deathCamT=0;deathPos=camera.position.clone();}
  else{const dx=v.pos.x-(att?att.pos.x:v.pos.x),dz=v.pos.z-(att?att.pos.z:v.pos.z);v.die((dx*-Math.sin(v.yaw)+dz*-Math.cos(v.yaw))>0?-1:1);const W=WEAPONS[v.weapon];if(W.slot===1)spawnDrop(v.weapon,v.pos.x,v.pos.z,Math.max(v.mag,W.mag),W.reserve);}
  checkRoundEnd();
}
function soundAlert(src,radius){for(const b of bots){if(b.team!==src.team)b.hear(src.pos,radius);}}

/* ================= DROPS ================= */
const ringMat=new THREE.MeshBasicMaterial({color:0xe8b13a,transparent:true,opacity:0.5,side:THREE.DoubleSide});
function spawnDrop(id,x,z,mag,reserve){const g=new THREE.Group();const gun=buildGun(id,1);gun.rotation.z=Math.PI/2*0.9;g.add(gun);const ring=new THREE.Mesh(new THREE.RingGeometry(0.45,0.55,24),ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=-0.2;g.add(ring);g.position.set(x,0.25,z);scene.add(g);drops.push({id,mag,reserve,mesh:g,x,z});}
function clearDrops(){drops.forEach(d=>disposeTree(d.mesh));drops.length=0;}
function nearestDrop(){let best=null,bd=1.8;for(const d of drops){const dist=Math.hypot(d.x-player.pos.x,d.z-player.pos.z);if(dist<bd&&Math.abs(player.pos.y)<1){bd=dist;best=d;}}return best;}
function pickup(d){const cur=player.inv[1];if(cur)spawnDrop(cur.id,player.pos.x+rand(-0.3,0.3),player.pos.z+rand(-0.3,0.3),cur.mag,cur.reserve);player.inv[1]={id:d.id,mag:d.mag,reserve:d.reserve};scene.remove(d.mesh);drops.splice(drops.indexOf(d),1);switchSlot(1,true);}

/* ================= GRENADES ================= */
const nadeModel=()=>{const g=buildGun('grenade',1);g.scale.setScalar(1.3);return g;};
function throwGrenade(){
  const inv=player.inv[4];if(!inv||inv.count<=0)return;
  inv.count--;SFX.swing();vm.throwT=0.45;
  const d=dirFrom(viewYaw,player.pitch+player.punchP+0.08);const m=nadeModel();scene.add(m);
  const p=camera.position.clone().add(V3(d[0]*0.5,d[1]*0.5-0.1,d[2]*0.5));
  grenades.push({m,p,v:V3(d[0]*17+player.vel.x*0.6,d[1]*17+2.5,d[2]*17+player.vel.z*0.6),t:1.7,owner:player,lastB:0});
  if(inv.count<=0){player.inv[4]=null;setTimeout(()=>{if(player.slot===4)switchSlot(player.inv[1]?1:2);},450);}
}
function insideAny(x,y,z,r){if(y<r)return true;for(const b of colliders){if(x>b.mn[0]-r&&x<b.mx[0]+r&&y>b.mn[1]-r&&y<b.mx[1]+r&&z>b.mn[2]-r&&z<b.mx[2]+r)return true;}return false;}
function updateGrenades(dt){
  for(let i=grenades.length-1;i>=0;i--){const g=grenades[i];g.v.y-=18*dt;
    for(let s=0;s<3;s++){const h=dt/3;for(let ax=0;ax<3;ax++){const key='xyz'[ax];const old=g.p[key];g.p[key]+=g.v[key]*h;if(insideAny(g.p.x,g.p.y,g.p.z,0.07)){g.p[key]=old;g.v[key]*=-0.42;g.v['xyz'[(ax+1)%3]]*=0.75;g.v['xyz'[(ax+2)%3]]*=0.75;if(Math.abs(g.v[key])>1.5&&T-g.lastB>0.08){SFX.bounce(g.p);g.lastB=T;}}}}
    g.m.position.copy(g.p);g.m.rotation.x+=dt*8;g.t-=dt;if(g.t<=0){explode(g.p,g.owner);disposeTree(g.m);grenades.splice(i,1);}}
}
function explode(p,owner){
  SFX.boom(p);boomLight.position.copy(p).y+=0.5;boomLight.intensity=12;
  emit(p.x,p.y+0.2,p.z,70,0xffb347,6,0.5,6,2);emit(p.x,p.y+0.2,p.z,40,0x3a3530,3,1.2,1,1.5);
  for(let k=0;k<7;k++)puff(p.x+rand(-1,1),p.y+rand(0.2,1.2),p.z+rand(-1,1),rand(1.8,3),k<2?0xffa040:0x5a5248,rand(0.8,1.6),0.8);
  for(const c of chars){if(!c.alive)continue;if(c.team===owner.team&&c!==owner)continue;const cp=V3(c.pos.x,c.pos.y+1,c.pos.z),d=cp.distanceTo(p);if(d>7.5)continue;if(!los(V3(p.x,p.y+0.15,p.z),cp))continue;const dmg=110*Math.pow(1-d/7.5,1.3);if(dmg>2)damage(c,owner,dmg,'grenade',false);}
  const pd=camera.position.distanceTo(p);if(pd<14)shake=Math.max(shake,(1-pd/14)*0.6);soundAlert(owner,40);
}
