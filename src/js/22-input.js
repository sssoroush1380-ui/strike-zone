/*
 * Strike Zone :: src/js/22-input.js
 * Keyboard and mouse input, pointer lock, pause.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= INPUT ================= */
let mouseL=false,mouseR=false;
function requestLock(){if(MOBILE)return;try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>onLockError());}catch(e){onLockError();}}
function onLockError(){if(!gotLock){lockFailed=true;paused=false;$('pause').classList.add('hidden');}else $('locknote').textContent='Click Resume again to capture the mouse.';}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(locked){gotLock=true;paused=false;$('pause').classList.add('hidden');$('locknote').textContent='';}else if(inGame()&&!lockFailed)pause();});
document.addEventListener('pointerlockerror',onLockError);
function inGame(){return['freeze','live','end'].includes(match.state);}
function pause(){paused=true;mouseL=mouseR=false;if(MOBILE)resetTouch();showScores=false;$('scoreboard').classList.add('hidden');syncSettingsUI();$('pause').classList.remove('hidden');}
canvas.addEventListener('mousedown',e=>{initAudio();if(inGame()&&!locked&&!lockFailed){requestLock();return;}if(e.button===0)mouseL=true;if(e.button===2){mouseR=true;const W=curW();if(W.scope&&player.alive&&player.reloadT<=0){player.scoped=!player.scoped;SFX.sw();}}});
addEventListener('mouseup',e=>{if(e.button===0)mouseL=false;if(e.button===2)mouseR=false;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!inGame()||paused)return;if(!locked&&!lockFailed)return;const s=settings.sens*0.0022*(player.scoped?0.28:1);if(player.alive){player.yaw-=e.movementX*s;player.pitch=clamp(player.pitch-e.movementY*s,-1.5,1.5);vm.swayX=clamp(vm.swayX-e.movementX*0.0001,-0.025,0.025);vm.swayY=clamp(vm.swayY+e.movementY*0.0001,-0.025,0.025);}});
addEventListener('wheel',e=>{if(!inGame()||paused||!player.alive)return;const order=[1,2,3,4].filter(s=>player.inv[s]);let i=order.indexOf(player.slot);i=(i+(e.deltaY>0?1:-1)+order.length)%order.length;switchSlot(order[i]);},{passive:true});
addEventListener('keydown',e=>{
  if(!inGame())return;
  if(['Tab','Space','ControlLeft','KeyB'].includes(e.code)||e.code.startsWith('Digit'))e.preventDefault();
  keys[e.code]=true;if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){if(buyOpen){toggleBuy(false);return;}if(lockFailed){paused?resume():pause();}return;}
  if(paused)return;
  if(e.code==='Tab'){showScores=true;$('scoreboard').classList.remove('hidden');renderScores();}
  if(e.code==='KeyB'){toggleBuy();return;}
  if(buyOpen&&/^Digit[1-6]$/.test(e.code)){buy(e.code.slice(5));return;}
  if(/^Digit[1-4]$/.test(e.code))switchSlot(Number(e.code.slice(5)));
  if(e.code==='KeyQ'&&player.inv[player.lastSlot])switchSlot(player.lastSlot);
  if(e.code==='KeyR'&&player.alive)startReload();
  if(e.code==='KeyE'&&player.alive){const d=nearestDrop();if(d)pickup(d);}
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab'){showScores=false;$('scoreboard').classList.add('hidden');}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseL=mouseR=false;});
