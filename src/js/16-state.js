/*
 * Strike Zone :: src/js/16-state.js
 * Global game state: player object, chars list, match state machine data, flags.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= GAME STATE ================= */
const chars=[];let bots=[];
const player={isPlayer:true,team:'blue',name:'You',pos:V3(),vel:V3(),yaw:0,pitch:0,eye:1.62,crouch:0,onGround:true,health:100,armor:0,alive:true,money:800,kills:0,deaths:0,hs:0,dmgDealt:0,
  inv:{1:null,2:null,3:{id:'knife'},4:null},slot:2,lastSlot:3,fireCD:0,reloadT:0,bloom:0,punchP:0,punchY:0,shots:0,lastShot:-9,scoped:false,stepT:0,trigger:false,lastHurt:-9};
chars.push(player);
const match={state:'menu',round:0,score:{blue:0,red:0},timer:0,freeze:5,roundTime:115,buyTime:20,endT:0,lossStreak:{blue:0,red:0},playerDiedLast:true};
let paused=false,locked=false,gotLock=false,lockFailed=false,buyOpen=false,showScores=false;
const keys={};let viewYaw=0;
const drops=[],grenades=[];const spotted=new Map();
const BLUE_NAMES=['Viper','Ghost','Raven','Blaze'],RED_NAMES=['Kilo','Hex','Dagger','Wolf','Nomad'];
