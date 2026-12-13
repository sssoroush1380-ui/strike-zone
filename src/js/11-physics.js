/*
 * Strike Zone :: src/js/11-physics.js
 * Circle-vs-AABB movement collision, ground height, ray-vs-AABB, line of sight, hitboxes, traceShot.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= COLLISION & RAYS ================= */
function collideCircle(p,r,yLo,yHi){for(const b of colliders){if(b.mx[1]<=yLo||b.mn[1]>=yHi)continue;const cx=clamp(p.x,b.mn[0],b.mx[0]),cz=clamp(p.z,b.mn[2],b.mx[2]);const dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;if(d2<r*r){if(d2>1e-9){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d);}else{const pen=[p.x-b.mn[0],b.mx[0]-p.x,p.z-b.mn[2],b.mx[2]-p.z];const k=pen.indexOf(Math.min(...pen));if(k===0)p.x=b.mn[0]-r;else if(k===1)p.x=b.mx[0]+r;else if(k===2)p.z=b.mn[2]-r;else p.z=b.mx[2]+r;}}}}
function groundAt(x,z,r,feet){let g=0;for(const b of colliders){if(b.mx[1]>feet+0.5||b.mx[1]<=g)continue;const cx=clamp(x,b.mn[0],b.mx[0]),cz=clamp(z,b.mn[2],b.mx[2]);if((x-cx)**2+(z-cz)**2<r*r)g=b.mx[1];}return g;}
function rayAABB(o,d,mn,mx,maxT){let tmin=0,tmax=maxT,axis=-1,sign=0;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(o[i]<mn[i]||o[i]>mx[i])return null;continue;}let t1=(mn[i]-o[i])/d[i],t2=(mx[i]-o[i])/d[i],s=-1;if(t1>t2){const tt=t1;t1=t2;t2=tt;s=1;}if(t1>tmin){tmin=t1;axis=i;sign=s;}if(t2<tmax)tmax=t2;if(tmin>tmax)return null;}return{t:tmin,axis,sign};}
function rayWorld(o,d,maxT){let best=maxT,hit=null;for(const b of colliders){const r=rayAABB(o,d,b.mn,b.mx,best);if(r&&r.t<best){best=r.t;hit=r;}}if(d[1]<0){const tg=-o[1]/d[1];if(tg<best){best=tg;hit={t:tg,axis:1,sign:1};}}return{t:best,hit};}
function los(a,b){const d=[b.x-a.x,b.y-a.y,b.z-a.z];const L=Math.hypot(d[0],d[1],d[2]);if(L<0.01)return true;d[0]/=L;d[1]/=L;d[2]/=L;return rayWorld([a.x,a.y,a.z],d,L).hit===null;}
function hitboxes(c){const x=c.pos.x,y=c.pos.y,z=c.pos.z;const top=c.isPlayer?c.eye+0.18:1.88;const hy=top-0.36;return[{part:'head',mn:[x-0.16,y+hy,z-0.16],mx:[x+0.16,y+top,z+0.16]},{part:'body',mn:[x-0.3,y,z-0.3],mx:[x+0.3,y+hy,z+0.3]}];}
function traceShot(o,d,maxT,shooter){let {t:best,hit}=rayWorld(o,d,maxT);let res=hit?{type:'world',axis:hit.axis,sign:hit.sign}:null;for(const c of chars){if(!c.alive||c===shooter||c.team===shooter.team)continue;for(const hb of hitboxes(c)){const r=rayAABB(o,d,hb.mn,hb.mx,best);if(r&&r.t<best){best=r.t;res={type:'char',char:c,part:hb.part};}}}return{t:best,res,point:V3(o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best)};}
