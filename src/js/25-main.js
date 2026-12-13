/*
 * Strike Zone :: src/js/25-main.js
 * Main animation loop (frame) and the window.SZ debug/test API.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= LOOP ================= */
applyQuality();renderLevels();renderMaps();loadMap(CAMPAIGN[selLevel].map);
let menuAng=0,last=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  if(MOBILE){const ig=inGame();document.body.classList.toggle('ingame',ig);$('touch').classList.toggle('hidden',!(ig&&!paused));}
  const dt=Math.min((now-last)/1000,0.05);last=now;
  if(match.state==='menu'||match.state==='over'){
    menuAng+=dt*0.05;T+=dt;camera.position.set(Math.sin(menuAng)*30,13,Math.cos(menuAng)*30);camera.lookAt(0,2,0);viewYaw=0;camera.rotation.z=0;
    if(Math.abs(camera.fov-70)>0.1){camera.fov=70;camera.updateProjectionMatrix();}
    vm.group.visible=false;updateWeather(dt);
  }else if(!paused){
    T+=dt;updateRound(dt);updatePlayer(dt);for(const b of bots)b.update(dt);updateGrenades(dt);
    for(const d of drops)d.mesh.rotation.y+=dt*1.5;
    updateCamera(dt);updateVM(dt);updateHUD(dt);updateWeather(dt);updateBrass(dt);
    boomLight.intensity=Math.max(0,boomLight.intensity-dt*30);
  }
  updateParticles(dt);updatePuffs(dt);updateTracers(dt);updateFlashes(dt);
  renderer.clear();renderer.render(scene,camera);
  if(vm.group.visible){renderer.clearDepth();renderer.render(vmScene,vmCamera);}
}
requestAnimationFrame(frame);
window.SZ={chars:()=>chars,match,player,renderer,loadMap,startMatch,levelCfg,vm,switchSlot,VMPOSE,
  step:n=>{for(let i=0;i<n;i++){const dt=1/30;T+=dt;updateRound(dt);updatePlayer(dt);for(const b of bots)b.update(dt);updateGrenades(dt);}},
  frame:()=>{updateCamera(0.016);updateVM(0.016);updateHUD(0.016);}};
