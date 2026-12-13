/*
 * Strike Zone :: src/js/19-player.js
 * Player movement/physics, shooting, recoil, reload, weapon switching, camera and spectator, viewmodel animation.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= PLAYER ================= */
function dirFrom(yaw,pitch){return[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];}
function curInv(){return player.inv[player.slot];}
function curW(){const i=curInv();return i?WEAPONS[i.id]:WEAPONS.knife;}
function switchSlot(s,force){
  if(!player.alive||!player.inv[s])return;if(s===player.slot&&!force)return;
  if(s!==player.slot)player.lastSlot=player.slot;
  player.slot=s;player.reloadT=0;player.scoped=false;vm.switchT=1;player.fireCD=Math.max(player.fireCD,0.35);
  for(const k in vm.models)vm.models[k].visible=false;vm.models[curInv().id].visible=true;SFX.sw();updateSlotsUI();
}
function startReload(){const inv=curInv(),W=curW();if(!W.mag||player.reloadT>0||inv.mag>=W.mag||inv.reserve<=0)return;player.reloadT=W.reload;vm.reloadDur=W.reload;player.scoped=false;SFX.reload(W.reload);}
function finishReload(){const inv=curInv(),W=curW();const take=Math.min(W.mag-inv.mag,inv.reserve);inv.mag+=take;inv.reserve-=take;}
function playerFire(){
  const p=player,inv=curInv(),W=curW();
  if(p.fireCD>0||vm.switchT>0.3)return;
  if(W.melee){
    p.fireCD=W.rate;vm.swingT=0.32;SFX.swing();
    const fwd=dirFrom(viewYaw,p.pitch);let best=null,bd=W.range;
    for(const c of chars){if(!c.alive||c.team===p.team)continue;const dx=c.pos.x-p.pos.x,dz=c.pos.z-p.pos.z,d=Math.hypot(dx,dz);if(d>bd||Math.abs(c.pos.y-p.pos.y)>1.2)continue;const dot=(dx*fwd[0]+dz*fwd[2])/(d*Math.hypot(fwd[0],fwd[2])+1e-6);if(dot<0.82)continue;best=c;bd=d;}
    if(best){const behind=(-Math.sin(best.yaw)*(p.pos.x-best.pos.x)+-Math.cos(best.yaw)*(p.pos.z-best.pos.z))<-0.3*bd;SFX.stab();bloodFX(V3(best.pos.x,1.2,best.pos.z));damage(best,p,behind?150:W.dmg,'knife',false);}
    else{const tr=rayWorld([camera.position.x,camera.position.y,camera.position.z],fwd,W.range);if(tr.hit)impactFX(V3(camera.position.x+fwd[0]*tr.t,camera.position.y+fwd[1]*tr.t,camera.position.z+fwd[2]*tr.t),tr.hit.axis,tr.hit.sign);}
    return;
  }
  if(W.grenade){if(!p.trigger){p.fireCD=1.0;SFX.pin();throwGrenade();}return;}
  if(p.reloadT>0)return;if(!W.auto&&p.trigger)return;
  if(inv.mag<=0){SFX.empty();p.fireCD=0.25;if(inv.reserve>0)startReload();return;}
  inv.mag--;p.fireCD=W.rate;
  const hs=Math.hypot(p.vel.x,p.vel.z);
  let spread=W.spread+(hs>3.2?W.move*(hs/6):W.move*hs/6*0.25)+(p.onGround?0:0.09)+p.bloom;if(p.crouch>0.5)spread*=0.72;
  if(W.scope)spread=p.scoped?W.scoped+(hs>1.2?W.move*0.8:0)+(p.onGround?0:0.1):W.spread+(hs>1.2?0.05:0);
  p.bloom=Math.min(p.bloom+W.bloom,0.07);
  const o=[camera.position.x,camera.position.y,camera.position.z];
  const muzzleW=camera.position.clone().add(V3(Math.cos(viewYaw)*0.15,-0.11,-Math.sin(viewYaw)*0.15)).add(V3(...dirFrom(viewYaw,p.pitch)).multiplyScalar(0.7));
  const pel=W.pellets||1;
  for(let i=0;i<pel;i++){const a=Math.random()*6.283,r=spread*Math.sqrt(Math.random());const d=dirFrom(viewYaw+p.punchY+Math.cos(a)*r,p.pitch+p.punchP+Math.sin(a)*r);const tr=traceShot(o,d,W.range||150,p);handleHit(tr,p,W,i===0||Math.random()<0.4);if(i<3&&(p.shots%2===0||pel>1)&&!p.scoped)tracer(muzzleW,tr.point);}
  const climb=W.auto?1+Math.min(p.shots,10)*0.07:1;
  p.punchP=Math.min(p.punchP+W.punch*rand(0.8,1.2)*climb,0.32);p.punchY+=(Math.random()-0.5)*W.punch*(p.shots>4?1.6:0.5);
  p.shots++;p.lastShot=T;
  vm.kick=1;vm.flashT=0.05;muzzleLight.intensity=4;muzzleLight.position.copy(muzzleW);
  if(W.id!=='sniper')ejectBrass(vm.models[W.id],W.id==='shotgun');else setTimeout(()=>{if(curW().id==='sniper')ejectBrass(vm.models.sniper,false);},500);
  SFX.shot(W.snd,null);soundAlert(p,38);
  if(W.scope&&p.scoped){p.scoped=false;p.rescope=T+W.rate*0.9;}
}
function updatePlayer(dt){
  const p=player;if(!p.alive)return;
  const frozen=match.state==='freeze',W=curW();
  p.fireCD-=dt;if(p.reloadT>0){p.reloadT-=dt;if(p.reloadT<=0)finishReload();}
  if(T-p.lastShot>0.35)p.shots=0;p.bloom=Math.max(0,p.bloom-dt*0.12);
  if(T-p.lastShot>0.1){const k=Math.min(1,dt*(p.shots?3:6));p.punchP-=p.punchP*k;p.punchY-=p.punchY*k;}
  if(p.rescope&&T>p.rescope){p.rescope=0;if(mouseR&&curW().scope&&p.reloadT<=0)p.scoped=true;}
  const wantC=keys.ControlLeft||keys.KeyC||keys.ControlRight||tc.crouch;p.crouch=clamp(p.crouch+(wantC?1:-1)*dt*7,0,1);p.eye=lerp(1.62,1.08,p.crouch);
  let fx=0,fz=0;if(!frozen){if(keys.KeyW)fz-=1;if(keys.KeyS)fz+=1;if(keys.KeyA)fx-=1;if(keys.KeyD)fx+=1;}
  let jl=0;if(MOBILE&&!frozen&&tc.move){fx+=tc.mx;fz+=tc.mz;jl=Math.min(1,Math.hypot(tc.mx,tc.mz));}
  const fl=Math.hypot(fx,fz);if(fl>0){fx/=fl;fz/=fl;}
  const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw);const wx=cy*fx+sy*fz,wz=-sy*fx+cy*fz;
  let max=6.1*W.speed;if(jl>0&&jl<0.85)max*=Math.max(0.42,jl/0.85);if(keys.ShiftLeft||keys.ShiftRight)max=2.9;if(p.crouch>0.5)max=2.3;if(p.scoped)max*=0.55;
  const k=p.onGround?Math.min(1,12*dt):Math.min(1,1.6*dt);p.vel.x+=(wx*max-p.vel.x)*k;p.vel.z+=(wz*max-p.vel.z)*k;
  if(keys.Space&&p.onGround&&!frozen){p.vel.y=6.4;p.onGround=false;SFX.jump();}
  const height=p.eye+0.16;
  p.pos.x+=p.vel.x*dt;p.pos.z+=p.vel.z*dt;collideCircle(p.pos,0.35,p.pos.y+0.45,p.pos.y+height);
  p.vel.y-=20*dt;let ny=p.pos.y+p.vel.y*dt;const gh=groundAt(p.pos.x,p.pos.z,0.3,p.pos.y);
  if(ny<=gh){if(!p.onGround&&p.vel.y<-6)SFX.step(null,0.4);ny=gh;p.vel.y=0;p.onGround=true;}else p.onGround=ny-gh<0.03;
  p.pos.y=ny;
  const hs=Math.hypot(p.vel.x,p.vel.z);if(p.onGround&&hs>3.6){p.stepT-=dt;if(p.stepT<=0){p.stepT=0.36;SFX.step(null,0.2);}}
  if(MOBILE)aimAssist(dt);
  if(mouseL&&(locked||lockFailed||MOBILE)&&!buyOpen)playerFire();p.trigger=mouseL;
  const inv=curInv();if(inv&&W.mag&&inv.mag===0&&inv.reserve>0&&p.reloadT<=0&&p.fireCD<=0)startReload();
  if(hintT<=0){const d=nearestDrop();setText('hint',d&&!MOBILE?`Press E to pick up ${WEAPONS[d.id].name}`:'');}
}

/* ================= CAMERA ================= */
let specTarget=null,deathCamT=0,deathPos=null,shake=0;
function updateCamera(dt){
  let fov=settings.fov;
  if(player.alive){camera.position.set(player.pos.x,player.pos.y+player.eye,player.pos.z);viewYaw=player.yaw;camera.rotation.set(player.pitch+player.punchP,player.yaw+player.punchY,0);if(player.scoped)fov=20;}
  else{deathCamT+=dt;
    if(deathCamT<2.2&&deathPos){camera.position.lerp(V3(deathPos.x,Math.max(deathPos.y-1.2,0.35),deathPos.z),Math.min(1,dt*4));camera.rotation.z=lerp(camera.rotation.z,0.5,dt*3);}
    else{if(!specTarget||!specTarget.alive)specTarget=bots.find(b=>b.alive&&b.team===player.team)||bots.find(b=>b.alive)||null;
      if(specTarget){const t=specTarget;const back=V3(t.pos.x+Math.sin(t.yaw)*2.6,2.5,t.pos.z+Math.cos(t.yaw)*2.6);const o=V3(t.pos.x,1.7,t.pos.z);const dd=back.clone().sub(o);const L=dd.length();dd.normalize();const tr=rayWorld([o.x,o.y,o.z],[dd.x,dd.y,dd.z],L);if(tr.hit)back.copy(o).addScaledVector(dd,Math.max(0.3,tr.t-0.3));camera.position.lerp(back,Math.min(1,dt*6));camera.lookAt(t.pos.x,1.5,t.pos.z);viewYaw=t.yaw;$('deathmsg').dataset.spec=t.name;}
      else{camera.position.lerp(V3(0,48,34),dt*2);camera.lookAt(0,0,0);}}
  }
  if(shake>0){camera.rotation.x+=gauss()*shake*0.05;camera.rotation.y+=gauss()*shake*0.05;shake=Math.max(0,shake-dt*1.5);}
  if(Math.abs(camera.fov-fov)>0.1){camera.fov=fov;camera.updateProjectionMatrix();}
}
function updateVM(dt){
  const p=player,inv=curInv();vm.group.visible=p.alive&&!p.scoped&&inv;if(!inv)return;
  const m=vm.models[inv.id];if(!m)return;
  const hs=Math.hypot(p.vel.x,p.vel.z),sf=p.onGround?Math.min(hs/6,1):0.2;
  vm.bob+=dt*(4+hs*1.6);vm.kick=Math.max(0,vm.kick-dt*14);vm.switchT=Math.max(0,vm.switchT-dt*3.2);vm.swingT=Math.max(0,vm.swingT-dt);vm.throwT=Math.max(0,vm.throwT-dt);
  vm.swayX*=Math.pow(0.0005,dt);vm.swayY*=Math.pow(0.0005,dt);
  const b=m.userData.base;
  let x=b.x+Math.sin(vm.bob)*0.01*sf+vm.swayX,y=b.y-Math.abs(Math.cos(vm.bob))*0.01*sf+vm.swayY-p.crouch*0.008+Math.sin(T*1.6)*0.002,z=b.z+vm.kick*0.045;
  let rx=vm.kick*0.1,ry=0.02,rz=0;
  if(inv.id==='knife'){rx+=0.25;ry+=0.35;rz+=-0.25;}
  if(p.reloadT>0){const t=1-p.reloadT/vm.reloadDur;const dip=Math.sin(Math.PI*clamp(t*1.1,0,1));y-=dip*0.1;rx-=dip*0.5;rz+=dip*0.45;}
  y-=vm.switchT*0.3;rx-=vm.switchT*0.6;
  if(vm.swingT>0){const t=1-vm.swingT/0.32;const s=Math.sin(t*Math.PI);x-=s*0.12;z-=s*0.16;ry+=s*0.9;rx-=s*0.3;}
  if(vm.throwT>0){const t=1-vm.throwT/0.45;const s=Math.sin(t*Math.PI);y+=s*0.12;z-=s*0.25;rx+=s*1.2;}
  if(!p.onGround)y+=0.012;
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz);
  vm.flashT-=dt;
  if(vm.flashT>0){vmFlash.visible=true;const mz=m.userData.muzzle.clone();m.localToWorld(mz);vmFlash.position.copy(mz);vmFlash.scale.setScalar(rand(0.13,0.2));vmFlash.material.rotation=Math.random()*6;}else vmFlash.visible=false;
  muzzleLight.intensity=Math.max(0,muzzleLight.intensity-dt*80);
}
