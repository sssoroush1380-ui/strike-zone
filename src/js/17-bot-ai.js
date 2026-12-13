/*
 * Strike Zone :: src/js/17-bot-ai.js
 * Bot class: perception, reaction time, routes, combat movement, shooting accuracy.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= BOT ================= */
class Bot{
  constructor(team,name){this.team=team;this.name=name;this.isPlayer=false;this.mesh=buildSoldier(team,name);scene.add(this.mesh);this.pos=V3();this.vel=V3();this.kills=0;this.deaths=0;this.hs=0;this.dmgDealt=0;this.alive=false;this.agg=rand(0.2,1);this.gunId=null;}
  spawn(x,z,yaw,weapon){
    this.pos.set(x,0,z);this.vel.set(0,0,0);this.yaw=yaw;this.health=100;this.alive=true;this.armor=match.round>1?100:(Math.random()<0.3?100:0);
    this.weapon=weapon;this.mag=WEAPONS[weapon].mag;this.fireCD=0;this.reloadT=0;
    this.target=null;this.vis=false;this.react=0;this.track=0;this.lastKnown=null;this.lastKnownT=-99;
    this.path=[];this.pi=0;this.repathT=0;this.thinkT=Math.random()*0.2;this.holdT=0;this.holdFace=null;this.pendHold=0;
    let r=pick(MAPS[cfg.map].routes).map(([a,b])=>({x:a+rand(-1.2,1.2),z:b+rand(-1.2,1.2)}));if(this.team==='red')r.reverse();
    this.route=r;this.ri=1;this.startDelay=rand(0,1.2)*(1.2-this.agg);
    this.strafe=0;this.strafeT=0;this.lookAt=null;this.stuckT=0;this.lastP={x,z};this.deathT=0;this.anim=0;this.stepT=0;this.burst=0;
    if(this.gunId!==weapon){soldierGun(this.mesh,weapon);this.gunId=weapon;}
    this.mesh.visible=true;this.mesh.position.copy(this.pos);this.mesh.rotation.set(0,yaw,0);const u=this.mesh.userData;u.body.rotation.set(0,0,0);u.body.position.y=0;if(u.tag)u.tag.visible=true;
  }
  eyePos(){return V3(this.pos.x,1.64,this.pos.z);}
  hear(p,strength){if(!this.alive||this.vis)return;if(this.pos.distanceTo(p)<strength){this.lastKnown=p.clone();this.lastKnownT=T;this.path=[];}}
  alert(att){if(!att||!this.alive)return;this.lastKnown=att.pos.clone();this.lastKnownT=T;this.lookAt=att.pos.clone();this.path=[];this.holdT=0;}
  perceive(D){
    const eye=this.eyePos();let best=null,bd=1e9;
    for(const c of chars){
      if(!c.alive||c.team===this.team)continue;
      const dx=c.pos.x-this.pos.x,dz=c.pos.z-this.pos.z,d=Math.hypot(dx,dz);if(d>(theme&&theme.weather==='snow'?60:85))continue;
      const ang=Math.abs(angDiff(this.yaw,Math.atan2(-dx,-dz)));
      if(!(ang<1.2||d<3.5||(c===this.target&&this.vis)))continue;
      const top=c.isPlayer?c.pos.y+c.eye:1.7;
      if(los(eye,V3(c.pos.x,top,c.pos.z))||los(eye,V3(c.pos.x,c.pos.y+(c.isPlayer?c.eye*0.6:1.1),c.pos.z))){if(d<bd){bd=d;best=c;}}
      else if(c.isPlayer&&d<D.hear&&Math.hypot(c.vel.x,c.vel.z)>3.6&&c.onGround){this.lookAt=c.pos.clone();if(!this.lastKnown||T-this.lastKnownT>2){this.lastKnown=c.pos.clone();this.lastKnownT=T;this.path=[];}}
    }
    if(best){if(best!==this.target||!this.vis){const ang=Math.abs(angDiff(this.yaw,Math.atan2(-(best.pos.x-this.pos.x),-(best.pos.z-this.pos.z))));this.react=D.react*rand(0.7,1.3)*(ang>0.7?1.4:1);this.track=0;}this.target=best;this.vis=true;this.lastKnown=best.pos.clone();this.lastKnownT=T;spotted.set(best,T);this.holdT=0;}
    else{if(this.vis){this.vis=false;this.path=[];}this.target=null;}
  }
  setPath(x,z){this.path=findPath(this.pos.x,this.pos.z,x,z);this.pi=0;this.repathT=0.8;}
  update(dt){
    const u=this.mesh.userData;
    if(!this.alive){if(this.deathT<1){this.deathT+=dt;const t=Math.min(this.deathT/0.5,1),e=1-(1-t)*(1-t);u.body.rotation.x=this.fallDir*e*1.5;u.body.position.y=-e*0.12+Math.sin(t*Math.PI)*0.15;}return;}
    if(match.state==='freeze'||match.state==='menu'){this.animate(dt,0);return;}
    const D=D_(),W=WEAPONS[this.weapon];
    this.fireCD-=dt;this.thinkT-=dt;this.repathT-=dt;
    if(this.reloadT>0){this.reloadT-=dt;if(this.reloadT<=0)this.mag=W.mag;}
    if(this.thinkT<=0){this.thinkT=rand(0.1,0.17);this.perceive(D);}
    let mx=0,mz=0,spd=5.1*W.speed,faceYaw=null,turn=5;
    if(this.target&&this.vis&&this.target.alive){
      const tp=this.target.pos,dx=tp.x-this.pos.x,dz=tp.z-this.pos.z,d=Math.hypot(dx,dz);
      faceYaw=Math.atan2(-dx,-dz);turn=D.turn;this.react-=dt;this.track+=dt;
      this.strafeT-=dt;if(this.strafeT<=0){this.strafeT=rand(0.35,1.1);const r=Math.random();this.strafe=r<0.35?-1:r<0.7?1:0;if(W.id==='sniper'&&Math.random()<0.7)this.strafe=0;}
      mx=-dz/d*this.strafe;mz=dx/d*this.strafe;spd=W.id==='sniper'?1.5:2.6;
      if((W.id==='shotgun'&&d>5)||(this.agg>0.75&&d>14&&W.id!=='sniper')){mx+=dx/d;mz+=dz/d;spd=4.2;}
      if(this.react<=0&&Math.abs(angDiff(this.yaw,faceYaw))<0.2)this.tryFire(D,W,d);
    }else{
      if(this.mag<W.mag*0.4&&this.reloadT<=0&&W.mag)this.reloadT=W.reload;
      if(this.lastKnown&&T-this.lastKnownT<8){
        if((!this.path.length||this.pi>=this.path.length)&&this.repathT<=0)this.setPath(this.lastKnown.x,this.lastKnown.z);
        if(this.pos.distanceTo(this.lastKnown)<1.5){this.lastKnown=null;this.path=[];}
        spd*=0.85;
      }else if(this.startDelay>0){this.startDelay-=dt;}
      else if(!this.path.length||this.pi>=this.path.length){
        if(this.pendHold>0){this.holdT=this.pendHold;this.pendHold=0;const nx=this.route[Math.min(this.ri,this.route.length-1)];this.holdFace=Math.atan2(-(nx.x-this.pos.x),-(nx.z-this.pos.z))+rand(-0.4,0.4);}
        if(this.holdT>0){this.holdT-=dt;faceYaw=this.holdFace;if(Math.random()<dt*0.7)this.holdFace+=rand(-0.6,0.6);}
        else if(this.repathT<=0){let g;if(this.ri<this.route.length){g=this.route[this.ri++];if(Math.random()<0.45*(1.1-this.agg))this.pendHold=rand(1.5,5);}else g=randomOpen(rand(-30,30),rand(-30,30),2);this.setPath(g.x,g.z);}
      }
      if(this.path.length&&this.pi<this.path.length){const wp=this.path[this.pi],dx=wp.x-this.pos.x,dz=wp.z-this.pos.z,d=Math.hypot(dx,dz);if(d<0.6)this.pi++;else{mx=dx/d;mz=dz/d;}}
      if(this.lookAt){faceYaw=Math.atan2(-(this.lookAt.x-this.pos.x),-(this.lookAt.z-this.pos.z));turn=D.turn*0.8;if(Math.random()<dt*0.5)this.lookAt=null;}
      else if(faceYaw===null&&(mx||mz))faceYaw=Math.atan2(-mx,-mz);
    }
    if(faceYaw!==null){const df=angDiff(this.yaw,faceYaw);this.yaw+=clamp(df,-turn*dt,turn*dt);}
    const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
    const k=Math.min(1,10*dt);this.vel.x+=(mx*spd-this.vel.x)*k;this.vel.z+=(mz*spd-this.vel.z)*k;
    this.pos.x+=this.vel.x*dt;this.pos.z+=this.vel.z*dt;
    for(const c of chars){if(c===this||!c.alive)continue;const dx=this.pos.x-c.pos.x,dz=this.pos.z-c.pos.z,d=Math.hypot(dx,dz);if(d<0.7&&d>0.001&&Math.abs(c.pos.y-this.pos.y)<1.5){const push=(0.7-d)*0.5;this.pos.x+=dx/d*push;this.pos.z+=dz/d*push;}}
    collideCircle(this.pos,0.35,0.45,1.8);
    this.stuckT+=dt;if(this.stuckT>1){const moved=Math.hypot(this.pos.x-this.lastP.x,this.pos.z-this.lastP.z);if(ml>0.5&&moved<0.6){this.path=[];this.repathT=0;this.pos.x+=rand(-0.3,0.3);this.pos.z+=rand(-0.3,0.3);if(this.lastKnown&&moved<0.2)this.lastKnown=null;}this.stuckT=0;this.lastP={x:this.pos.x,z:this.pos.z};}
    const sp=Math.hypot(this.vel.x,this.vel.z);
    if(sp>3.5){this.stepT-=dt;if(this.stepT<=0){this.stepT=0.38;if(this.team!==player.team&&this.pos.distanceTo(camera.position)<22)SFX.step(this.pos,0.32);}}
    this.animate(dt,sp);
  }
  animate(dt,sp){const u=this.mesh.userData;this.anim+=dt*sp*1.9;const f=Math.min(sp/4,1),a=Math.sin(this.anim)*f*0.65;u.legs[0].rotation.x=a;u.legs[1].rotation.x=-a;u.body.position.y=Math.abs(Math.cos(this.anim))*0.03*f;u.body.rotation.z=Math.sin(this.anim)*0.03*f;this.mesh.position.copy(this.pos);this.mesh.rotation.y=this.yaw;}
  tryFire(D,W,dist){
    if(this.reloadT>0||this.fireCD>0)return;
    if(this.mag<=0){this.reloadT=W.reload;return;}
    this.mag--;
    if(W.auto){this.burst++;this.fireCD=W.rate*1.05;if(dist>18&&this.burst>=(dist>30?3:5)){this.fireCD=rand(0.25,0.45);this.burst=0;}}
    else this.fireCD=W.id==='sniper'?W.rate*rand(1,1.4):W.rate*rand(1.4,2.4);
    const tgt=this.target,eye=this.eyePos();
    const tf=clamp(1-this.track/(D.track*2.5),0.25,1),moving=Math.hypot(this.vel.x,this.vel.z)>2;
    let err=D.aim*(0.5+tf)*(moving?1.5:1)+(W.id==='sniper'?0:W.spread*0.6);if(W.id==='sniper')err*=0.7;
    if(theme&&theme.night)err*=1.12;
    const head=Math.random()<D.head;
    const ty=tgt.isPlayer?(head?tgt.pos.y+tgt.eye:tgt.pos.y+tgt.eye*0.6):(head?1.72:1.15);
    const dx=tgt.pos.x-eye.x,dy=ty-eye.y,dz=tgt.pos.z-eye.z;const yaw=Math.atan2(-dx,-dz),pitch=Math.atan2(dy,Math.hypot(dx,dz));
    this.mesh.updateMatrixWorld();const tip=this.mesh.localToWorld(this.mesh.userData.tip.clone());
    const pel=W.pellets||1;
    for(let i=0;i<pel;i++){const e=pel>1?W.spread:err;const a=Math.random()*6.283,r=e*Math.sqrt(Math.random())*(pel>1?1:1.3);const y2=yaw+Math.cos(a)*r+(pel>1?(Math.random()-0.5)*err:0),p2=pitch+Math.sin(a)*r;const d=[-Math.sin(y2)*Math.cos(p2),Math.sin(p2),-Math.cos(y2)*Math.cos(p2)];const tr=traceShot([eye.x,eye.y,eye.z],d,W.range||150,this);handleHit(tr,this,W,i===0);if(i<2)tracer(tip,tr.point);}
    worldFlash(tip);SFX.shot(W.snd,this.pos);soundAlert(this,26);
  }
  die(dir){this.alive=false;this.fallDir=dir;this.deathT=0;if(this.mesh.userData.tag)this.mesh.userData.tag.visible=false;}
}
