/*
 * Strike Zone :: src/js/23-touch.js
 * Mobile touch controls: joystick, swipe look, buttons, aim assist, fullscreen.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= TOUCH ================= */
const tc={move:null,look:[],fireIds:new Set(),mx:0,mz:0,crouch:false,pressed:new Map()};
function goFull(){if(!MOBILE)return;try{const el=document.documentElement;const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){const r=f.call(el);const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}};if(r&&r.then)r.then(lock).catch(()=>{});else lock();}}catch(e){}}
function cycleWeapon(){const order=[1,2,3,4].filter(s=>player.inv[s]);let i=order.indexOf(player.slot);switchSlot(order[(i+1)%order.length]);}
function touchButton(name,el,t){
  if(!player.alive&&!['pause','score'].includes(name))return;
  if(name==='fire'){tc.fireIds.add(t.identifier);mouseL=true;tc.look.push({id:t.identifier,x:t.clientX,y:t.clientY});}
  else if(name==='jump'){keys.Space=true;setTimeout(()=>keys.Space=false,160);}
  else if(name==='crouch'){tc.crouch=!tc.crouch;el.classList.toggle('on',tc.crouch);}
  else if(name==='reload')startReload();
  else if(name==='scope'){const W=curW();if(W.scope&&player.reloadT<=0){player.scoped=!player.scoped;mouseR=player.scoped;SFX.sw();}}
  else if(name==='swap')cycleWeapon();
  else if(name==='nade'){if(player.inv[4])switchSlot(4);}
  else if(name==='use'){const d=nearestDrop();if(d)pickup(d);}
  else if(name==='buy')toggleBuy();
  else if(name==='score'){showScores=!showScores;$('scoreboard').classList.toggle('hidden',!showScores);if(showScores)renderScores();}
  else if(name==='pause')pause();
}
function lookDelta(dx,dy){if(!player.alive||paused)return;const s=settings.sens*0.0045*(player.scoped?0.3:1);player.yaw-=dx*s;player.pitch=clamp(player.pitch-dy*s,-1.5,1.5);vm.swayX=clamp(vm.swayX-dx*0.0002,-0.025,0.025);vm.swayY=clamp(vm.swayY+dy*0.0002,-0.025,0.025);}
const tl=$('touch'),joy=$('joy'),joyKnob=joy.firstElementChild,JR=58;
tl.addEventListener('touchstart',e=>{e.preventDefault();initAudio();
  for(const t of e.changedTouches){const b=t.target.closest&&t.target.closest('[data-b]');
    if(b){b.classList.add('press');tc.pressed.set(t.identifier,b);touchButton(b.dataset.b,b,t);continue;}
    if(t.clientX<innerWidth*0.42&&!tc.move){tc.move={id:t.identifier,x0:t.clientX,y0:t.clientY};joy.style.left=t.clientX+'px';joy.style.top=t.clientY+'px';joy.style.display='block';$('joyhint').style.display='none';joyKnob.style.transform='';}
    else tc.look.push({id:t.identifier,x:t.clientX,y:t.clientY});}
},{passive:false});
tl.addEventListener('touchmove',e=>{e.preventDefault();
  for(const t of e.changedTouches){
    if(tc.move&&t.identifier===tc.move.id){let dx=t.clientX-tc.move.x0,dy=t.clientY-tc.move.y0;const d=Math.hypot(dx,dy);if(d>JR){dx*=JR/d;dy*=JR/d;}tc.mx=dx/JR;tc.mz=dy/JR;joyKnob.style.transform=`translate(${dx}px,${dy}px)`;continue;}
    const L=tc.look.find(l=>l.id===t.identifier);if(L){lookDelta(t.clientX-L.x,t.clientY-L.y);L.x=t.clientX;L.y=t.clientY;}}
},{passive:false});
function touchEnd(e){e.preventDefault();
  for(const t of e.changedTouches){
    if(tc.move&&t.identifier===tc.move.id){tc.move=null;tc.mx=tc.mz=0;joy.style.display='none';$('joyhint').style.display='';}
    tc.look=tc.look.filter(l=>l.id!==t.identifier);
    if(tc.fireIds.delete(t.identifier)&&!tc.fireIds.size)mouseL=false;
    const b=tc.pressed.get(t.identifier);if(b){b.classList.remove('press');tc.pressed.delete(t.identifier);}}
}
tl.addEventListener('touchend',touchEnd,{passive:false});tl.addEventListener('touchcancel',touchEnd,{passive:false});
$('slots').addEventListener('touchstart',e=>{const s=e.target.closest('.slot');if(s&&s.dataset.s){e.preventDefault();switchSlot(Number(s.dataset.s));}},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&MOBILE&&inGame()&&!paused)pause();});
function resetTouch(){tc.move=null;tc.mx=tc.mz=0;tc.look=[];tc.fireIds.clear();mouseL=false;joy.style.display='none';$('joyhint').style.display='';tc.pressed.forEach(b=>b.classList.remove('press'));tc.pressed.clear();}
function aimAssist(dt){
  if(!tc.look.length&&!mouseL)return;const p=player;let best=null,ba=0.075;
  for(const c of chars){if(!c.alive||c.team===p.team)continue;const dx=c.pos.x-camera.position.x,dz=c.pos.z-camera.position.z,d=Math.hypot(dx,dz);if(d>60||d<1)continue;const ty=c.isPlayer?c.pos.y+c.eye-0.3:1.35;const yA=Math.atan2(-dx,-dz),pA=Math.atan2(ty-camera.position.y,d);const ea=Math.abs(angDiff(p.yaw+p.punchY,yA))+Math.abs(pA-p.pitch-p.punchP)*0.7;if(ea<ba){ba=ea;best={yA,pA,c,ty};}}
  if(!best||!los(camera.position,V3(best.c.pos.x,best.ty,best.c.pos.z)))return;
  const k=Math.min(1,dt*(mouseL?3.2:1.8));p.yaw+=angDiff(p.yaw+p.punchY,best.yA)*k;p.pitch+=(best.pA-p.pitch-p.punchP)*k*0.6;
}
if(MOBILE){
  const ctl=document.querySelector('#t-controls dl');
  ctl.innerHTML=[['Left side','Drag anywhere to move. Push to the edge to run'],['Right side','Swipe to aim'],['Red button','Hold to fire, drag it to aim while firing'],['Arrows','Jump and crouch (crouch toggles)'],['Circle arrow','Reload'],['Swap / HE','Next weapon / grenade'],['Weapon tabs','Tap a weapon at the bottom to equip it'],['SCOPE','Sniper zoom'],['BUY','Buy menu at the start of a round'],['Top right','Scoreboard and pause']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
}
