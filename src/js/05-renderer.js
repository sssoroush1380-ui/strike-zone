/*
 * Strike Zone :: src/js/05-renderer.js
 * three.js renderer, scene, cameras, sky shader, lights, environment reflection cube (makeEnv).
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= RENDERER ================= */
const canvas=$('game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.autoClear=false;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xd9d2c3,45,170);
const camera=new THREE.PerspectiveCamera(settings.fov,innerWidth/innerHeight,0.05,500);
camera.rotation.order='YXZ';
const vmScene=new THREE.Scene();
const vmCamera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.01,10);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=vmCamera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();vmCamera.updateProjectionMatrix();});

const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color()},mid:{value:new THREE.Color()},bot:{value:new THREE.Color()},sun:{value:V3(0.45,0.55,0.3).normalize()},sunInt:{value:1}},
  vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;uniform vec3 sun;uniform float sunInt;varying vec3 vp;void main(){float h=vp.y;vec3 c=mix(mid,top,pow(clamp(h*1.6,0.0,1.0),0.6));c=mix(bot,c,smoothstep(-0.08,0.14,h));float s=max(dot(vp,sun),0.0);c+=vec3(1.0,0.92,0.75)*(pow(s,700.0)*3.0+pow(s,10.0)*0.22)*sunInt;gl_FragColor=vec4(c,1.0);}'});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(400,32,16),skyMat));
const hemi=new THREE.HemisphereLight(0xdfe9ff,0x7a6347,0.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,1.75);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:180});
sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.04;
scene.add(sun);
const muzzleLight=new THREE.PointLight(0xffb060,0,9,2);scene.add(muzzleLight);
const boomLight=new THREE.PointLight(0xff8a3a,0,22,2);scene.add(boomLight);
const hex=n=>'#'+n.toString(16).padStart(6,'0');
let envCube=null;
function makeEnv(){
  const th=theme;const top=hex(th.sky[0]),mid=hex(th.sky[1]),bot=hex(th.night?0x05070a:th.hemi[1]);
  const faces=[];for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    if(i===2)g.fillStyle=top;else if(i===3)g.fillStyle=bot;else{const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,top);gr.addColorStop(0.48,mid);gr.addColorStop(0.52,bot);gr.addColorStop(1,bot);g.fillStyle=gr;}
    g.fillRect(0,0,64,64);if(i===4||i===0){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(8,6,48,10);}faces.push(c);}
  const t=new THREE.CubeTexture(faces);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;
  for(const m of ENVMATS){m.envMap=t;m.envMapIntensity=(th.night?0.35:0.55)*(m===GM.glass||m===MAT.water?1.6:1);m.needsUpdate=true;}
  if(envCube)envCube.dispose();envCube=t;
}
