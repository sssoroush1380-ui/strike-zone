/*
 * Strike Zone :: src/js/00-boot.js
 * Boot: DOM helper $() and a guard that stops if three.js failed to load.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

const $=id=>document.getElementById(id);
if(!window.THREE){$('loadnote').textContent='Could not load the 3D engine. Check your connection and reload.';throw new Error('no three');}
$('loadnote').textContent=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches?'Play in landscape. Headphones recommended.':'Headphones recommended.';
