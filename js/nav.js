/* ---------- bot navigation ---------- */
// Ground-level grid. Samples sit 1 m apart; path nodes are every second sample, so the samples
// between two nodes catch thin walls. Roofs and hills are not covered: bots walk to the nearest
// reachable ground and then head straight for the goal.
let NAV=null,navBudget=0;
// Two grids: pilots, and Titans, which are wider and can't pass under low ceilings. NAV is the one in use.
let NAVS=[];
function buildNav(){NAVS=[[.45,2],[1.35,5.9]].map(a=>makeNav(...a));NAV=NAVS[0]}
function makeNav(R,tall){
  const F=HALF*2+1,N=HALF+1,bl=new Uint8Array(F*F),at=v=>clamp(v,0,F-1);
  for(const b of solids){if(b.max[1]<=.61||b.min[1]>tall)continue; // bots step over .6
    const x0=at(Math.ceil(b.min[0]-R+HALF)),x1=at(Math.floor(b.max[0]+R+HALF)),z0=at(Math.ceil(b.min[2]-R+HALF)),z1=at(Math.floor(b.max[2]+R+HALF));
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)bl[z*F+x]=1}
  NAV={F,N,bl,comp:new Int32Array(N*N),g:new Float32Array(N*N),from:new Int32Array(N*N),seen:new Int32Array(N*N),shut:new Int32Array(N*N),run:0};
  // Label connected areas so a path is only searched for when one exists.
  let label=0;const st=[];
  for(let i=0;i<N*N;i++){if(NAV.comp[i]||!navFree(i%N,(i/N)|0))continue;NAV.comp[i]=++label;st.push(i);
    while(st.length){const n=st.pop(),a=n%N,c=(n/N)|0;for(const [da,dc] of NAVDIR){if(!navStep(a,c,da,dc))continue;const m=(c+dc)*N+a+da;if(!NAV.comp[m]){NAV.comp[m]=label;st.push(m)}}}}
  return NAV
}
const NAVDIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function navFree(a,c){return a>=0&&c>=0&&a<NAV.N&&c<NAV.N&&!NAV.bl[c*2*NAV.F+a*2]}
function navStep(a,c,da,dc){if(!navFree(a+da,c+dc))return false;const {F,bl}=NAV,x=a*2,z=c*2;if(bl[(z+dc)*F+x+da])return false;
  return !(da&&dc)||!(bl[z*F+x+da]||bl[(z+dc)*F+x]||bl[(z+dc)*F+x+2*da]||bl[(z+2*dc)*F+x+da])}
function navNear(x,z,comp){const a0=Math.round((x+HALF)/2),c0=Math.round((z+HALF)/2);
  for(let r=0;r<=8;r++){let best=-1,bd=1e9;for(let a=a0-r;a<=a0+r;a++)for(let c=c0-r;c<=c0+r;c++){if(Math.max(Math.abs(a-a0),Math.abs(c-c0))!==r||!navFree(a,c))continue;const i=c*NAV.N+a;if(comp&&NAV.comp[i]!==comp)continue;const d=hyp(a*2-HALF-x,c*2-HALF-z);if(d<bd){bd=d;best=i}}if(best>=0)return best}
  return -1}
function navClear(p,q){const d=hyp(q[0]-p[0],q[2]-p[2]),n=Math.ceil(d/.4)||1;for(let i=0;i<=n;i++){const x=Math.round(p[0]+(q[0]-p[0])*i/n+HALF),z=Math.round(p[2]+(q[2]-p[2])*i/n+HALF);if(x<0||z<0||x>=NAV.F||z>=NAV.F||NAV.bl[z*NAV.F+x])return false}return true}
// A* over the nodes. Returns corner points to walk through, or null when the goal can't be reached.
function findPath(from,to){
  const {N,g,seen,shut,comp}=NAV,s=navNear(from[0],from[2]);if(s<0)return null;const e=navNear(to[0],to[2],comp[s]);if(e<0)return null;
  const run=++NAV.run,ea=e%N,ec=(e/N)|0,est=i=>{const a=Math.abs(i%N-ea),c=Math.abs(((i/N)|0)-ec);return Math.max(a,c)+.414*Math.min(a,c)};
  const hn=[s],hf=[est(s)];g[s]=0;seen[s]=run;NAV.from[s]=-1;
  const push=(n,f)=>{let i=hn.length;hn.push(n);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hn[i]=hn[p];hf[i]=hf[p];i=p}hn[i]=n;hf[i]=f};
  const pop=()=>{const top=hn[0],n=hn.pop(),f=hf.pop(),L=hn.length;if(L){let i=0;for(;;){let k=i*2+1;if(k>=L)break;if(k+1<L&&hf[k+1]<hf[k])k++;if(hf[k]>=f)break;hn[i]=hn[k];hf[i]=hf[k];i=k}hn[i]=n;hf[i]=f}return top};
  while(hn.length){const n=pop();if(n===e)break;if(shut[n]===run)continue;shut[n]=run;const a=n%N,c=(n/N)|0;
    for(const [da,dc] of NAVDIR){if(!navStep(a,c,da,dc))continue;const m=(c+dc)*N+a+da,v=g[n]+(da&&dc?1.414:1);if(seen[m]===run&&g[m]<=v)continue;seen[m]=run;g[m]=v;NAV.from[m]=n;push(m,v+est(m))}}
  const pts=[];for(let n=e;n>=0;n=NAV.from[n])pts.push([n%N*2-HALF,0,((n/N)|0)*2-HALF]);pts.reverse();
  const out=[];for(let i=0;i<pts.length-1;){let k=i+1;for(let j=Math.min(pts.length-1,i+24);j>k;j--)if(navClear(pts[i],pts[j])){k=j;break}out.push(pts[k]);i=k}
  return out.length?out:[pts[0]]}

function pickGoal(b){
  if(BOMB.on&&state==='play')return bombGoal(b);
  if(modeOf().id==='koth'&&ZONE.p&&state==='play'&&Math.random()<.75)return [ZONE.p[0]+rnd(-5,5),0,ZONE.p[2]+rnd(-5,5)];
  if(b.home)return [b.home[0]+rnd(-16,16),0,b.home[2]+rnd(-16,16)];
  let s=null;for(let k=0;k<(STORM.on?16:1);k++){s=spawnPts[(Math.random()*spawnPts.length)|0];if(STORM.on&&hyp(s[0]-STORM.c[0],s[2]-STORM.c[2])<STORM.r*.6)return s}
  return STORM.on?[STORM.c[0],0,STORM.c[2]]:s}
// Direction for a bot with nobody to shoot. Path searches are capped per frame, so a bot may wait a moment.
function followPath(b){
  if(b.bp>0)return [0,0]; // planting or defusing
  if(STORM.on&&b.goal&&hyp(b.goal[0]-STORM.c[0],b.goal[2]-STORM.c[2])>STORM.r*.85)b.goal=null;
  if(!b.goal||hyp(b.goal[0]-b.p[0],b.goal[2]-b.p[2])<2){b.goal=pickGoal(b);b.path=null}
  if(!b.path){if(navBudget<=0)return [0,0];navBudget--;b.path=findPath(b.p,b.goal)||[b.goal];b.pi=0}
  while(b.pi<b.path.length&&hyp(b.path[b.pi][0]-b.p[0],b.path[b.pi][2]-b.p[2])<.9)b.pi++;
  if(b.pi>=b.path.length){b.goal=null;return [0,0]}
  const w=b.path[b.pi],dx=w[0]-b.p[0],dz=w[2]-b.p[2],d=hyp(dx,dz)||1;return [dx/d,dz/d]}
