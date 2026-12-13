/*
 * Strike Zone :: src/js/01-util.js
 * Small math/random helpers and the global game clock T.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= UTIL ================= */
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const pick=a=>a[(Math.random()*a.length)|0];
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function angDiff(a,b){let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
function gauss(){return (Math.random()+Math.random()+Math.random()-1.5)/1.5;}
let T=0;
