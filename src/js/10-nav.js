/*
 * Strike Zone :: src/js/10-nav.js
 * 84x84 navigation grid (1 m cells) built from colliders, A* pathfinding with path smoothing.
 * Loaded as a classic script; shares the global scope with the other src/js files (load order matters, see index.html).
 */
'use strict';

/* ================= NAV GRID ================= */
const N=84,OFF=42;
const grid=new Uint8Array(N*N);
const gS=new Float32Array(N*N),came=new Int32Array(N*N),closedSet=new Uint8Array(N*N);
function buildNav(){const inf=0.55;for(const b of colliders){if(b.mn[1]>1.7||b.mx[1]<0.2)continue;const x0=Math.ceil(b.mn[0]-inf+OFF-0.5),x1=Math.floor(b.mx[0]+inf+OFF-0.5),z0=Math.ceil(b.mn[2]-inf+OFF-0.5),z1=Math.floor(b.mx[2]+inf+OFF-0.5);for(let i=Math.max(0,x0);i<=Math.min(N-1,x1);i++)for(let j=Math.max(0,z0);j<=Math.min(N-1,z1);j++)grid[j*N+i]=1;}}
const cellX=x=>clamp(Math.floor(x+OFF),0,N-1);
const free=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&!grid[j*N+i];
function nearestFree(i,j){if(free(i,j))return[i,j];for(let r=1;r<10;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.abs(a)!==r&&Math.abs(b)!==r)continue;if(free(i+a,j+b))return[i+a,j+b];}return[i,j];}
function lineFree(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/0.3);for(let k=0;k<=n;k++){const t=k/n;if(!free(cellX(lerp(x0,x1,t)),cellX(lerp(z0,z1,t))))return false;}return true;}
function findPath(sx,sz,gx,gz){
  const [ax,az]=nearestFree(cellX(sx),cellX(sz)),[bx,bz]=nearestFree(cellX(gx),cellX(gz));
  const start=az*N+ax,goal=bz*N+bx;gS.fill(1e9);came.fill(-1);closedSet.fill(0);
  const heap=[];const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m;}}return top;};
  const h=i=>{const dx=Math.abs(i%N-bx),dz=Math.abs(((i/N)|0)-bz);return dx+dz+(1.414-2)*Math.min(dx,dz);};
  gS[start]=0;push(h(start),start);let found=false,iter=0;
  while(heap.length&&iter++<9000){const [,c]=pop();if(c===goal){found=true;break;}if(closedSet[c])continue;closedSet[c]=1;const cx=c%N,cz=(c/N)|0;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const nx=cx+dx,nz2=cz+dz;if(!free(nx,nz2))continue;if(dx&&dz&&(!free(cx+dx,cz)||!free(cx,cz+dz)))continue;const ni=nz2*N+nx;if(closedSet[ni])continue;const g=gS[c]+(dx&&dz?1.414:1);if(g<gS[ni]){gS[ni]=g;came[ni]=c;push(g+h(ni),ni);}}}
  if(!found)return[];
  const cells=[];for(let c=goal;c!==-1;c=came[c])cells.push(c);cells.reverse();
  const pts=cells.map(c=>({x:c%N-OFF+0.5,z:((c/N)|0)-OFF+0.5}));pts[0]={x:sx,z:sz};
  if(free(cellX(gx),cellX(gz)))pts[pts.length-1]={x:gx,z:gz};
  const out=[];let i=0;while(i<pts.length-1){let j=Math.min(pts.length-1,i+40);while(j>i+1&&!lineFree(pts[i].x,pts[i].z,pts[j].x,pts[j].z))j--;out.push(pts[j]);i=j;}
  return out;
}
function randomOpen(cx,cz,r){for(let k=0;k<30;k++){const x=cx+rand(-r,r),z=cz+rand(-r,r);if(free(cellX(x),cellX(z))&&Math.abs(x)<39&&Math.abs(z)<39)return{x,z};}return{x:cx,z:cz};}
