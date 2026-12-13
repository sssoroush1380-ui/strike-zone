/*
 * Strike Zone :: src/js/03-weapons.js
 * Weapon stat table WEAPONS. Tune damage, fire rate, recoil, spread, price here.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= WEAPONS ================= */
const WEAPONS={
  knife:{id:'knife',name:'Combat Knife',slot:3,melee:true,dmg:50,rate:0.42,range:2.1,speed:1.05,price:0,kill:1500},
  pistol:{id:'pistol',name:'P9 Sidearm',slot:2,dmg:30,rate:0.14,mag:12,reserve:48,reload:1.7,spread:0.006,move:0.03,bloom:0.009,punch:0.022,auto:false,head:3.8,speed:1,price:200,snd:'pistol',kill:300,range:120},
  smg:{id:'smg',name:'Vex-9 SMG',slot:1,dmg:25,rate:0.072,mag:30,reserve:120,reload:2.1,spread:0.011,move:0.02,bloom:0.004,punch:0.008,auto:true,head:3.5,speed:1,price:1250,snd:'smg',kill:600,range:90},
  shotgun:{id:'shotgun',name:'Breacher-12',slot:1,dmg:17,pellets:9,rate:0.9,mag:7,reserve:28,reload:2.8,spread:0.065,move:0.02,bloom:0,punch:0.06,auto:false,head:2,speed:0.95,price:1800,snd:'shotgun',kill:900,range:40},
  rifle:{id:'rifle',name:'AR-7 Rifle',slot:1,dmg:34,rate:0.1,mag:30,reserve:90,reload:2.4,spread:0.004,move:0.06,bloom:0.0055,punch:0.012,auto:true,head:4,speed:0.9,price:2700,snd:'rifle',kill:300,range:150},
  sniper:{id:'sniper',name:'Longshot .338',slot:1,dmg:115,rate:1.45,mag:5,reserve:20,reload:3.4,spread:0.07,scoped:0.0006,move:0.12,bloom:0,punch:0.07,auto:false,head:2,speed:0.82,price:4750,snd:'sniper',kill:100,range:200,scope:true},
  grenade:{id:'grenade',name:'HE Grenade',slot:4,grenade:true,price:300,speed:1,kill:300}
};
const SHORT={knife:'Knife',pistol:'Pistol',smg:'SMG',shotgun:'Shotgun',rifle:'Rifle',sniper:'Sniper',grenade:'HE'};
