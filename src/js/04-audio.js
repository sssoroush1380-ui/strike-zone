/*
 * Strike Zone :: src/js/04-audio.js
 * Procedural WebAudio sound effects (no audio files). SFX.* functions.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= AUDIO ================= */
let AC=null,master=null,noiseBuf=null;
function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return;}
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;
    master=AC.createGain();master.gain.value=settings.volume;master.connect(comp);comp.connect(AC.destination);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch(e){AC=null;}
}
function outNode(vol,pan){const g=AC.createGain();g.gain.value=vol;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(master);}else g.connect(master);return g;}
function nz(dest,dur,freq,q,type,vol,attack,delay){const t0=AC.currentTime+(delay||0);const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+(attack||0.002));g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t0,Math.random()*1.5);s.stop(t0+dur+0.05);}
function tone(dest,f0,f1,dur,type,vol,delay){const t0=AC.currentTime+(delay||0);const o=AC.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t0+dur);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(dest);o.start(t0);o.stop(t0+dur+0.05);}
function spatial(pos){if(!pos)return{vol:1,pan:0,far:0};const dx=pos.x-camera.position.x,dz=pos.z-camera.position.z,d=Math.hypot(dx,dz)+0.001;const rx=Math.cos(viewYaw),rz=-Math.sin(viewYaw);return{vol:1/(1+d*0.07),pan:(dx*rx+dz*rz)/d*0.8,far:clamp(d/60,0,1)};}
const SHOT={pistol:[1900,0.16,150,0.6],smg:[2300,0.12,120,0.5],rifle:[1500,0.22,95,0.75],shotgun:[900,0.42,70,0.95],sniper:[1100,0.75,55,1.05]};
const SFX={
  shot(type,pos){if(!AC)return;const s=SHOT[type];const sp=spatial(pos);const o=outNode(s[3]*sp.vol,sp.pan);const fm=1-sp.far*0.6;nz(o,s[1],s[0]*fm,0.7,'bandpass',1);nz(o,s[1]*1.8,500*fm,0.6,'lowpass',0.7,0.003);tone(o,s[2],28,0.16,'sine',0.9);if(type==='sniper'||type==='shotgun')nz(o,1.1,300,0.5,'lowpass',0.35,0.02,0.05);},
  empty(){if(!AC)return;tone(outNode(0.4,0),1800,1200,0.03,'square',0.3);},
  reload(dur){if(!AC)return;const o=outNode(0.35,0);nz(o,0.06,2500,3,'bandpass',0.8,0.002,0.15);nz(o,0.07,1800,3,'bandpass',0.8,0.002,dur*0.55);nz(o,0.08,3000,4,'bandpass',0.9,0.002,dur*0.9);},
  hit(){if(!AC)return;tone(outNode(0.35,0),1300,900,0.05,'square',0.25);},
  head(){if(!AC)return;const o=outNode(0.5,0);tone(o,2600,2200,0.18,'sine',0.6);nz(o,0.08,5000,2,'bandpass',0.4);},
  kill(){if(!AC)return;const o=outNode(0.45,0);tone(o,600,600,0.08,'triangle',0.5);tone(o,900,900,0.14,'triangle',0.5,0.07);},
  hurt(){if(!AC)return;const o=outNode(0.6,0);nz(o,0.18,350,0.7,'lowpass',1);tone(o,120,60,0.15,'sine',0.6);},
  step(pos,vol){if(!AC)return;const sp=spatial(pos);const o=outNode((vol||0.22)*sp.vol,sp.pan);nz(o,0.09,(theme&&theme.weather==='snow'?520:260)+Math.random()*80,0.8,'lowpass',1,0.004);},
  swing(){if(!AC)return;nz(outNode(0.4,0),0.18,2500,1.5,'bandpass',0.7,0.03);},
  stab(){if(!AC)return;nz(outNode(0.5,0),0.12,700,1,'lowpass',1);},
  boom(pos){if(!AC)return;const sp=spatial(pos);const o=outNode(1.3*Math.max(sp.vol,0.25),sp.pan);nz(o,1.4,400,0.5,'lowpass',1,0.002);tone(o,80,25,0.6,'sine',1);nz(o,0.25,2000,0.5,'bandpass',0.6);},
  bounce(pos){if(!AC)return;const sp=spatial(pos);tone(outNode(0.3*sp.vol,sp.pan),900,700,0.05,'triangle',0.4);},
  beep(){if(!AC)return;const o=outNode(0.35,0);tone(o,880,880,0.12,'sine',0.5);tone(o,1320,1320,0.2,'sine',0.5,0.15);},
  win(good){if(!AC)return;const o=outNode(0.4,0);(good?[523,659,784,1046]:[440,415,392,330]).forEach((f,i)=>tone(o,f,f,0.35,'triangle',0.4,i*0.12));},
  buy(){if(!AC)return;const o=outNode(0.35,0);tone(o,1500,1500,0.05,'square',0.2);tone(o,2000,2000,0.08,'square',0.2,0.06);},
  sw(){if(!AC)return;nz(outNode(0.3,0),0.06,3000,3,'bandpass',0.7);},
  jump(){if(!AC)return;nz(outNode(0.2,0),0.08,400,1,'lowpass',0.8);},
  pin(){if(!AC)return;tone(outNode(0.3,0),3000,2600,0.06,'square',0.2);},
  brass(){if(!AC)return;const o=outNode(0.06,0.5);tone(o,rand(3800,4600),3000,0.05,'sine',0.3,0.25);}
};
