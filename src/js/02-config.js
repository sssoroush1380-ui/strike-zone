/*
 * Strike Zone :: src/js/02-config.js
 * Player settings (saved in localStorage), mobile detection, campaign progress, bot difficulty table DIFF, active match config cfg.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= SETTINGS ================= */
// Mobile mode: auto-detected, or forced with ?mobile / #mobile in the URL, or by the mobile build (tools/build.mjs sets SZ_FORCE_MOBILE).
const FORCE_MOBILE=(typeof SZ_FORCE_MOBILE!=='undefined'&&SZ_FORCE_MOBILE===true)||/(^|[?#&])mobile\b/.test(location.search+location.hash);
const MOBILE=FORCE_MOBILE||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches);
if(MOBILE)document.body.classList.add('mobile');
const settings={sens:1,volume:0.7,fov:80,difficulty:'normal',teamSize:5,roundsToWin:8,quality:'high',map:'dust'};
let savedS={};try{savedS=JSON.parse(localStorage.getItem('sz_settings')||'{}');Object.assign(settings,savedS);}catch(e){}
if(MOBILE&&!('quality' in savedS))settings.quality='low';
function saveSettings(){try{localStorage.setItem('sz_settings',JSON.stringify(settings));}catch(e){}}
let progress={unlocked:1,best:{}};
try{Object.assign(progress,JSON.parse(localStorage.getItem('sz_progress')||'{}'));}catch(e){}
function saveProgress(){try{localStorage.setItem('sz_progress',JSON.stringify(progress));}catch(e){}}
const DIFF={
  easy:{react:0.85,aim:0.07,head:0.08,turn:4,dmg:0.55,track:1.3,hear:8},
  normal:{react:0.5,aim:0.042,head:0.18,turn:7,dmg:0.8,track:0.9,hear:11},
  hard:{react:0.32,aim:0.026,head:0.3,turn:10,dmg:1,track:0.6,hear:14},
  elite:{react:0.2,aim:0.016,head:0.45,turn:16,dmg:1,track:0.4,hear:16}
};
let cfg={map:'dust',difficulty:'normal',teamSize:5,roundsToWin:8,level:null};
const D_=()=>DIFF[cfg.difficulty];
