/*
 * Strike Zone :: src/js/20-rounds.js
 * Match and round flow (freeze, live, end, over), economy, campaign unlocks, buy menu.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= ROUNDS ================= */
const SPAWN=[[-6,35],[-3,36.8],[0,35],[3,36.8],[6,35]];
function botLoadout(team){if(match.round===1)return 'pistol';if(match.lossStreak[team]===1&&Math.random()<0.35)return Math.random()<0.5?'pistol':'smg';const r=Math.random();return r<0.6?'rifle':r<0.75?'smg':r<0.87?'sniper':'shotgun';}
function startMatch(c){
  initAudio();cfg=c;loadMap(cfg.map);
  bots.forEach(b=>disposeTree(b.mesh));bots=[];chars.length=0;chars.push(player);
  for(let i=0;i<cfg.teamSize-1;i++)bots.push(new Bot('blue',BLUE_NAMES[i]));
  for(let i=0;i<cfg.teamSize;i++)bots.push(new Bot('red',RED_NAMES[i]));
  chars.push(...bots);
  Object.assign(match,{round:0,score:{blue:0,red:0},lossStreak:{blue:0,red:0},playerDiedLast:true});
  Object.assign(player,{money:800,kills:0,deaths:0,hs:0,dmgDealt:0});
  buildPips();
  setText('mapname',(cfg.level!==null?`Level ${cfg.level+1} · `:'')+MAPS[cfg.map].name);
  $('menu').classList.add('hidden');$('over').classList.add('hidden');$('hud').classList.remove('hidden');
  startRound();requestLock();
}
function startRound(){
  match.round++;match.state='freeze';match.timer=match.freeze;
  clearFX();clearDrops();grenades.forEach(g=>disposeTree(g.m));grenades.length=0;spotted.clear();
  const bs=SPAWN.slice().sort(()=>Math.random()-0.5),rs=SPAWN.slice().sort(()=>Math.random()-0.5);
  const ps=bs.pop();
  if(match.playerDiedLast){player.inv={1:null,2:{id:'pistol',mag:12,reserve:48},3:{id:'knife'},4:null};player.armor=0;}
  else{for(const s of[1,2]){const i=player.inv[s];if(i){i.mag=WEAPONS[i.id].mag;i.reserve=WEAPONS[i.id].reserve;}}}
  Object.assign(player,{alive:true,health:100,yaw:0,pitch:0,punchP:0,punchY:0,bloom:0,reloadT:0,scoped:false,crouch:0,fireCD:0.3});
  player.pos.set(ps[0],0,ps[1]);player.vel.set(0,0,0);camera.rotation.z=0;
  switchSlot(player.inv[1]?1:2,true);
  for(const b of bots){if(b.team==='blue'){const s=bs.pop();b.spawn(s[0],s[1],0,botLoadout('blue'));}else{const s=rs.pop();b.spawn(-s[0],-s[1],Math.PI,botLoadout('red'));}}
  $('deathmsg').innerHTML='';
  const intro=match.round===1?(cfg.level!==null?`LEVEL ${cfg.level+1} · ${MAPS[cfg.map].name.toUpperCase()}`:MAPS[cfg.map].name.toUpperCase()):`ROUND ${match.round}`;
  banner(intro,match.round===1?'Pistol round. Press B to buy.':'Buy phase. Press B to buy.','#fff');
  SFX.beep();updateSlotsUI();
}
function aliveCount(team){return chars.filter(c=>c.team===team&&c.alive).length;}
function checkRoundEnd(){if(match.state!=='live'&&match.state!=='freeze')return;const b=aliveCount('blue'),r=aliveCount('red');if(r===0)endRound('blue','All enemies eliminated');else if(b===0)endRound('red','Your team was eliminated');}
function endRound(w,reason){
  match.state='end';match.endT=5.5;
  if(w){match.score[w]++;const l=w==='blue'?'red':'blue';match.lossStreak[w]=0;match.lossStreak[l]=Math.min(4,match.lossStreak[l]+1);}
  const good=w==='blue';
  player.money=Math.min(16000,player.money+(good?3250:w?1400+500*(match.lossStreak.blue-1):1900));
  match.playerDiedLast=!player.alive;if(!player.alive)player.armor=0;
  banner(w?(good?'BLUE TEAM WINS':'RED TEAM WINS'):'ROUND DRAW',reason,w?(good?'#7fb2ff':'#ff7b6b'):'#ddd');
  SFX.win(good);toggleBuy(false);
}
function updateRound(dt){
  if(match.state==='freeze'){match.timer-=dt;if(match.timer<=0){match.state='live';match.timer=match.roundTime;banner('GO GO GO','','#e8b13a',1.2);SFX.beep();}}
  else if(match.state==='live'){match.timer-=dt;if(match.timer<=0){match.timer=0;const b=aliveCount('blue'),r=aliveCount('red');endRound(b>r?'blue':r>b?'red':null,'Time ran out');}}
  else if(match.state==='end'){match.endT-=dt;if(match.endT<=0){if(match.score.blue>=cfg.roundsToWin||match.score.red>=cfg.roundsToWin)matchOver();else startRound();}}
}
function matchOver(){
  match.state='over';const win=match.score.blue>match.score.red;
  if(document.pointerLockElement)document.exitPointerLock();
  let sub=`Final score ${match.score.blue} : ${match.score.red} on ${MAPS[cfg.map].name}`;
  const hasNext=cfg.level!==null&&cfg.level<CAMPAIGN.length-1;
  if(cfg.level!==null&&win){progress.unlocked=Math.max(progress.unlocked,cfg.level+2);const prev=progress.best[cfg.level];if(!prev||match.score.blue-match.score.red>prev[0]-prev[1])progress.best[cfg.level]=[match.score.blue,match.score.red];saveProgress();sub=cfg.level===CAMPAIGN.length-1?'Campaign complete. Every map cleared.':`Level ${cfg.level+1} complete. Level ${cfg.level+2} unlocked.`;}
  $('overtitle').textContent=win?'VICTORY':'DEFEAT';$('overtitle').style.color=win?'#e8b13a':'#ff7b6b';$('oversub').textContent=sub;
  const all=chars.slice().sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths);const hsr=player.kills?Math.round(player.hs/player.kills*100):0;
  $('overstats').innerHTML=[[player.kills,'Kills'],[player.deaths,'Deaths'],[hsr+'%','Headshots'],[all[0].name,'Match MVP']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
  $('next').classList.toggle('hidden',!(win&&hasNext));$('again').textContent=cfg.level!==null?(win?'REPLAY':'RETRY'):'PLAY AGAIN';
  $('over').classList.remove('hidden');$('hud').classList.add('hidden');SFX.win(win);
}
function inBuyZone(){return player.pos.z>26;}
function canBuy(){return player.alive&&(match.state==='freeze'||(match.state==='live'&&match.roundTime-match.timer<match.buyTime))&&inBuyZone();}

/* ================= BUY ================= */
const BUYS=[{k:'1',id:'smg',d:'Fast fire, cheap'},{k:'2',id:'shotgun',d:'Devastating up close'},{k:'3',id:'rifle',d:'All-round workhorse'},{k:'4',id:'sniper',d:'One-shot, scoped'},{k:'5',id:'armor',name:'Kevlar + Helmet',price:650,d:'Halves bullet damage'},{k:'6',id:'grenade',d:'Area damage, bounces'}];
function itemPrice(b){return b.price||WEAPONS[b.id].price;}
function owns(b){if(b.id==='armor')return player.armor>=100;if(b.id==='grenade')return !!player.inv[4];return player.inv[1]&&player.inv[1].id===b.id;}
function renderBuy(){setText('buymoney','$'+player.money);$('buygrid').innerHTML=BUYS.map(b=>{const pr=itemPrice(b),o=owns(b);return `<button class="buy ${o?'own':pr>player.money?'no':''}" data-k="${b.k}"><span><kbd>${b.k}</kbd>${b.name||WEAPONS[b.id].name}<small>${b.d}</small></span><span class="p">${o?'Owned':'$'+pr}</span></button>`;}).join('');}
function buy(k){const b=BUYS.find(x=>x.k===k);if(!b||!canBuy())return;const pr=itemPrice(b);if(owns(b)||player.money<pr){SFX.empty();return;}player.money-=pr;SFX.buy();if(b.id==='armor')player.armor=100;else if(b.id==='grenade')player.inv[4]={id:'grenade',count:1};else{const W=WEAPONS[b.id];player.inv[1]={id:b.id,mag:W.mag,reserve:W.reserve};switchSlot(1,true);}renderBuy();updateSlotsUI();}
function toggleBuy(open){if(open===undefined)open=!buyOpen;if(open&&!canBuy()){if(player.alive)flashHint(inBuyZone()?'Buy time is over':'You must be in your spawn to buy');return;}buyOpen=open;$('buymenu').classList.toggle('hidden',!open);if(open)renderBuy();}
$('buygrid').addEventListener('click',e=>{const b=e.target.closest('.buy');if(b)buy(b.dataset.k);});
let hintT=0;function flashHint(t){setText('hint',t);hintT=1.5;}
