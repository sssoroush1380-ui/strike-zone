/*
 * Strike Zone :: src/js/21-hud.js
 * HUD rendering: scores, timer, health, ammo, crosshair, radar, kill feed, scoreboard.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= HUD ================= */
function banner(t,s,col,dur){const b=$('banner'),sb=$('subbanner');b.textContent=t;b.style.color=col||'#fff';sb.textContent=s||'';b.style.opacity=1;sb.style.opacity=1;clearTimeout(banner.tm);banner.tm=setTimeout(()=>{b.style.opacity=0;sb.style.opacity=0;},(dur||3)*1000);}
function buildPips(){const mk=t=>chars.filter(c=>c.team===t).map(()=>'<div class="pip"></div>').join('');$('pipsBlue').innerHTML=mk('blue');$('pipsRed').innerHTML=mk('red');}
function updatePips(){for(const t of['blue','red']){const el=$(t==='blue'?'pipsBlue':'pipsRed').children;const n=aliveCount(t);for(let i=0;i<el.length;i++)el[i].classList.toggle('dead',t==='blue'?i>=n:i<el.length-n);}}
function addKillfeed(a,v,wid,head){const div=document.createElement('div');div.className='kf'+((a.isPlayer||v.isPlayer)?' me':'');const c=x=>x.team==='blue'?'b':'r';div.innerHTML=(a===v?'':`<span class="${c(a)}">${a.name}</span>`)+`<span class="w">${WEAPONS[wid].name}</span>`+(head?'<span class="hs">HEADSHOT</span>':'')+`<span class="${c(v)}">${v.name}</span>`;$('killfeed').prepend(div);setTimeout(()=>div.remove(),6500);while($('killfeed').children.length>6)$('killfeed').lastChild.remove();}
function hitMarker(kill){const h=$('hitmarker');h.className=kill?'kill':'';h.style.transition='none';h.style.opacity=1;requestAnimationFrame(()=>{h.style.transition='opacity .35s';h.style.opacity=0;});}
function damageIndicator(src){const ang=Math.atan2(-(src.x-player.pos.x),-(src.z-player.pos.z));const rel=angDiff(player.yaw,ang);const d=document.createElement('div');d.className='di';d.style.transform=`rotate(${-rel}rad)`;$('dmgind').appendChild(d);setTimeout(()=>d.remove(),1400);}
let vigT=0;function flashRed(a){vigT=0.25;$('vignette').style.opacity=Math.min(1,0.4+a);}
function updateSlotsUI(){$('slots').innerHTML=[1,2,3,4].filter(s=>player.inv[s]).map(s=>`<div class="slot ${player.slot===s?'on':''}" data-s="${s}">${MOBILE?'':s+' '}${SHORT[player.inv[s].id]}</div>`).join('');}
const radar=$('radar').getContext('2d');const hudCache={};
function setText(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).textContent=v;}}
function updateHUD(dt){
  if(MOBILE){const W=curW();$('tScope').classList.toggle('hidden',!W.scope||!player.alive);$('tBuy').classList.toggle('hidden',!canBuy());$('tUse').classList.toggle('hidden',!nearestDrop()||!player.alive);$('tReload').classList.toggle('hidden',!W.mag);$('tNade').classList.toggle('hidden',!player.inv[4]||player.slot===4);$('tScope').classList.toggle('on',player.scoped);}
  setText('scoreBlue',String(match.score.blue));setText('scoreRed',String(match.score.red));
  const t=Math.max(0,Math.ceil(match.timer));setText('timer',match.state==='end'?'—':`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`);
  $('timer').classList.toggle('urgent',(match.state==='live'&&match.timer<15)||match.state==='freeze');
  setText('money','$'+player.money);setText('hp',String(Math.max(0,Math.ceil(player.health))));setText('ar',String(Math.ceil(player.armor)));
  $('hpbar').style.width=player.health+'%';$('arbar').style.width=player.armor+'%';$('hpstat').classList.toggle('low',player.health<30);
  const inv=curInv(),W=curW();setText('wname',W.name);
  if(W.mag){setText('ammo',player.reloadT>0?'…':String(inv.mag));setText('reserve','/ '+inv.reserve);$('ammo').classList.toggle('low',inv.mag<=W.mag*0.25);}
  else if(W.grenade){setText('ammo',String(inv.count));setText('reserve','');}else{setText('ammo','∞');setText('reserve','');}
  updatePips();
  const hs=Math.hypot(player.vel.x,player.vel.z);
  const spread=W.mag?(W.spread+(hs>3.2?W.move*(hs/6):W.move*hs/24)+(player.onGround?0:0.09)+player.bloom)*(player.crouch>0.5?0.72:1):0.01;
  const gap=4+spread/Math.tan(camera.fov*Math.PI/360)*innerHeight*0.5;
  $('cht').style.top=(-gap-9)+'px';$('chb').style.top=gap+'px';$('chl').style.left=(-gap-9)+'px';$('chr').style.left=gap+'px';
  $('crosshair').classList.toggle('hidden',!player.alive||player.scoped||!!W.scope);
  $('scope').classList.toggle('hidden',!player.scoped||!player.alive);
  $('buyhint').classList.toggle('hidden',!canBuy()||buyOpen);
  if(buyOpen&&!canBuy())toggleBuy(false);if(buyOpen)setText('buymoney','$'+player.money);
  if(vigT>0){vigT-=dt;}else $('vignette').style.opacity=player.alive&&player.health<30?0.45:0;
  if(hintT>0){hintT-=dt;if(hintT<=0)setText('hint','');}
  if(!player.alive&&deathCamT>2.2){const n=$('deathmsg').dataset.spec;if(n&&!$('deathmsg').innerHTML.includes('Spectating'))$('deathmsg').innerHTML+=`<br><span style="font-size:17px;color:#bbb">Spectating ${n}</span>`;}
  if(showScores)renderScores();drawRadar();
}
function drawRadar(){
  const S=190,sc=2.4,ctx=radar;ctx.clearRect(0,0,S,S);ctx.save();ctx.beginPath();ctx.arc(S/2,S/2,S/2-2,0,7);ctx.clip();
  ctx.fillStyle='rgba(30,36,40,.35)';ctx.fillRect(0,0,S,S);const cx=camera.position.x,cz=camera.position.z;
  ctx.translate(S/2,S/2);ctx.rotate(viewYaw);ctx.scale(sc,sc);ctx.translate(-cx,-cz);
  ctx.fillStyle='rgba(200,190,170,.55)';for(const b of colliders){if(b.mx[1]-b.mn[1]<0.9||b.mn[1]>2.5)continue;ctx.fillRect(b.mn[0],b.mn[2],b.mx[0]-b.mn[0],b.mx[2]-b.mn[2]);}
  ctx.fillStyle='rgba(58,111,192,.25)';ctx.fillRect(-13,28,26,12);ctx.fillStyle='rgba(192,69,58,.25)';ctx.fillRect(-13,-40,26,12);
  for(const c of chars){if(c.isPlayer)continue;const ally=c.team===player.team;if(!ally&&!(c.alive&&spotted.has(c)&&T-spotted.get(c)<1.5))continue;ctx.fillStyle=!c.alive?'rgba(255,255,255,.35)':ally?'#5aa0ff':'#ff4a3a';ctx.beginPath();ctx.arc(c.pos.x,c.pos.z,c.alive?1.1:0.8,0,7);ctx.fill();}
  ctx.restore();if(player.alive){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(S/2,S/2-7);ctx.lineTo(S/2-5,S/2+5);ctx.lineTo(S/2+5,S/2+5);ctx.fill();}
}
function renderScores(){
  const row=c=>`<tr class="${c.team}${c.alive?'':' dead'}${c.isPlayer?' me':''}"><td>${c.name}</td><td>${c.kills}</td><td>${c.deaths}</td><td>${c.kills?Math.round(c.hs/c.kills*100):0}%</td><td>${Math.round(c.dmgDealt||0)}</td><td>${c.isPlayer?'$'+player.money:''}</td></tr>`;
  const sorted=t=>chars.filter(c=>c.team===t).sort((a,b)=>b.kills-a.kills);
  const html=`<h2>${MAPS[cfg.map].name} · Round ${match.round} · First to ${cfg.roundsToWin}</h2><table><tr><th>Player</th><th>K</th><th>D</th><th>HS</th><th>DMG</th><th></th></tr><tr><td colspan="6" class="tt" style="color:#7fb2ff">Blue team · ${match.score.blue}</td></tr>${sorted('blue').map(row).join('')}<tr><td colspan="6" class="tt" style="color:#ff7b6b">Red team · ${match.score.red}</td></tr>${sorted('red').map(row).join('')}</table>`;
  if(renderScores.last!==html){renderScores.last=html;$('scoreboard').innerHTML=html;}
}
