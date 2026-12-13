/*
 * Strike Zone :: src/js/24-menus.js
 * Main menu (campaign, quick match, controls), settings UI, start/restart buttons.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= MENUS ================= */
let selLevel=Math.min(progress.unlocked,CAMPAIGN.length)-1;
const lockSvg='<svg class="lock" viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 1112 0v3h1v12H5V10zm2 0h8V7a4 4 0 10-8 0z"/></svg>';
function renderLevels(){
  $('levels').innerHTML=CAMPAIGN.map((L,i)=>{const M=MAPS[L.map];const lockd=i>=progress.unlocked;const best=progress.best[i];
    return `<button class="card${lockd?' locked':''}${i===selLevel?' on':''}" data-i="${i}"${lockd?' aria-disabled="true"':''}><div class="art">${mapArt(L.map)}</div>${lockd?lockSvg:''}<div class="lv">Level ${i+1}</div><h3>${M.name}</h3><p>${L.difficulty[0].toUpperCase()+L.difficulty.slice(1)} bots · ${L.teamSize}v${L.teamSize} · first to ${L.rounds}</p><span class="st${best?' done':''}">${lockd?'Locked':best?`Cleared ${best[0]}:${best[1]}`:'Not cleared'}</span></button>`;}).join('');
  $('lvlbrief').textContent=CAMPAIGN[selLevel].brief;
}
function renderMaps(){$('maps').innerHTML=Object.entries(MAPS).map(([id,M])=>`<button class="card${settings.map===id?' on':''}" data-m="${id}"><div class="art">${mapArt(id)}</div><h3>${M.name}</h3><p>${M.desc}</p></button>`).join('');}
$('levels').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c||c.classList.contains('locked'))return;selLevel=Number(c.dataset.i);renderLevels();previewMap(CAMPAIGN[selLevel].map);});
$('maps').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c)return;settings.map=c.dataset.m;saveSettings();renderMaps();previewMap(settings.map);});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$('tabs').children].forEach(x=>x.classList.toggle('on',x===b));['campaign','quick','controls'].forEach(t=>$('t-'+t).classList.toggle('hidden',t!==b.dataset.t));if(b.dataset.t==='quick')previewMap(settings.map);if(b.dataset.t==='campaign')previewMap(CAMPAIGN[selLevel].map);});
function previewMap(id){if(match.state==='menu'||match.state==='over'){bots.forEach(b=>b.mesh.visible=false);loadMap(id);}}
function seg(id,key,num,cb){const el=$(id);const set=()=>{[...el.children].forEach(b=>b.classList.toggle('on',String(settings[key])===b.dataset.v));};el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;settings[key]=num?Number(b.dataset.v):b.dataset.v;saveSettings();set();if(cb)cb();});set();return set;}
seg('segDiff','difficulty');seg('segSize','teamSize',true);seg('segRounds','roundsToWin',true);
const setQ1=seg('segQ','quality',false,()=>{applyQuality();setQ2();}),setQ2=seg('segQ2','quality',false,()=>{applyQuality();setQ1();});
function applyQuality(){const hi=settings.quality==='high';renderer.setPixelRatio(hi?Math.min(window.devicePixelRatio||1,MOBILE?1.25:1.5):1);renderer.setSize(innerWidth,innerHeight);sun.castShadow=hi;setWeather(theme?theme.weather:null);}
function syncSettingsUI(){$('sens').value=$('sens2').value=settings.sens;$('sensv').textContent=$('sensv2').textContent=Number(settings.sens).toFixed(2);$('vol').value=settings.volume;$('fov').value=settings.fov;$('fovv').textContent=settings.fov;}
syncSettingsUI();
['sens','sens2'].forEach(id=>$(id).addEventListener('input',e=>{settings.sens=Number(e.target.value);saveSettings();syncSettingsUI();}));
$('vol').addEventListener('input',e=>{settings.volume=Number(e.target.value);if(master)master.gain.value=settings.volume;saveSettings();});
$('fov').addEventListener('input',e=>{settings.fov=Number(e.target.value);$('fovv').textContent=settings.fov;saveSettings();});
function levelCfg(i){const L=CAMPAIGN[i];return{map:L.map,difficulty:L.difficulty,teamSize:L.teamSize,roundsToWin:L.rounds,level:i};}
$('playlvl').addEventListener('click',()=>{goFull();startMatch(levelCfg(selLevel));});
$('playquick').addEventListener('click',()=>{goFull();startMatch({map:settings.map,difficulty:settings.difficulty,teamSize:settings.teamSize,roundsToWin:settings.roundsToWin,level:null});});
$('again').addEventListener('click',()=>startMatch(cfg));
$('next').addEventListener('click',()=>{selLevel=cfg.level+1;startMatch(levelCfg(selLevel));});
function resume(){initAudio();if(lockFailed||MOBILE){paused=false;$('pause').classList.add('hidden');}else requestLock();}
$('resume').addEventListener('click',resume);
function toMenu(){match.state='menu';paused=false;lockFailed=false;$('pause').classList.add('hidden');$('over').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');toggleBuy(false);if(document.pointerLockElement)document.exitPointerLock();selLevel=Math.min(selLevel,progress.unlocked-1);renderLevels();renderMaps();}
$('quit').addEventListener('click',toMenu);$('tomenu').addEventListener('click',toMenu);
