/* ---------- bot navigation ---------- */
// Pilots get a multi-floor grid (ground + tops of solids with 1.95 m headroom); Titans keep one
// ground-level grid. Samples sit 1 m apart and path nodes sit on even samples (every 2 m), so
// the sample between two nodes catches thin walls and forms the step between stair nodes.
let NAV=null,navBudget=0;
let NAVS=[];
const NAVDIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function buildNav(){NAVS=[makePilotNav(.45,1.95),makeNav(1.35,5.9)];NAV=NAVS[0]}
function makeNav(R,tall){
  const F=HALF*2+1,N=HALF+1,bl=new Uint8Array(F*F),at=v=>clamp(v,0,F-1);
  for(const b of solids){if(b.sky||b.max[1]<=.61||b.min[1]>tall)continue; // Titans step over .6
    const x0=at(Math.ceil(b.min[0]-R+HALF)),x1=at(Math.floor(b.max[0]+R+HALF)),z0=at(Math.ceil(b.min[2]-R+HALF)),z1=at(Math.floor(b.max[2]+R+HALF));
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)bl[z*F+x]=1}
  NAV={multi:false,F,N,bl,comp:new Int32Array(N*N),g:new Float32Array(N*N),from:new Int32Array(N*N),seen:new Int32Array(N*N),shut:new Int32Array(N*N),run:0};
  // Label connected areas so a path is only searched for when one exists.
  let label=0;const st=[];
  for(let i=0;i<N*N;i++){if(NAV.comp[i]||!navFree(i%N,(i/N)|0))continue;NAV.comp[i]=++label;st.push(i);
    while(st.length){const n=st.pop(),a=n%N,c=(n/N)|0;for(const [da,dc] of NAVDIR){if(!navStep(a,c,da,dc))continue;const m=(c+dc)*N+a+da;if(!NAV.comp[m]){NAV.comp[m]=label;st.push(m)}}}}
  return NAV
}
function makePilotNav(R,tall){
  const F=HALF*2+1,N=HALF+1,Rs=.1,STEP=.61;
  // Rasterize solids into a flat per-sample linked list so open cells skip all collision checks.
  const bs=[],bx0=[],bx1=[],bz0=[],bz1=[];let tot=0;
  for(const b of solids){
    if(b.sky||b.max[1]<=.01)continue;
    const x0=Math.ceil(b.min[0]-R+HALF),x1=Math.floor(b.max[0]+R+HALF),z0=Math.ceil(b.min[2]-R+HALF),z1=Math.floor(b.max[2]+R+HALF);
    if(x1<0||x0>=F||z1<0||z0>=F)continue;
    const cx0=x0<0?0:x0,cx1=x1>=F?F-1:x1,cz0=z0<0?0:z0,cz1=z1>=F?F-1:z1;
    bs.push(b);bx0.push(cx0);bx1.push(cx1);bz0.push(cz0);bz1.push(cz1);
    tot+=(cx1-cx0+1)*(cz1-cz0+1);
  }
  const head=new Int32Array(F*F);head.fill(-1);
  const eBox=new Int32Array(tot),eNext=new Int32Array(tot);let ep=0;
  for(let i=0;i<bs.length;i++){
    const x0=bx0[i],x1=bx1[i],z0=bz0[i],z1=bz1[i];
    for(let z=z0;z<=z1;z++){const row=z*F;for(let x=x0;x<=x1;x++){const si=row+x;eBox[ep]=i;eNext[ep]=head[si];head[si]=ep++}}
  }
  // Build compact flat arrays of standable floor heights and overhead ceilings per sample.
  const sOff=new Int32Array(F*F+1);
  let cap=F*F+(F*F>>1)+64,sY=new Float32Array(cap),sCeil=new Float32Array(cap),fLen=0;
  const grow=()=>{cap*=2;const ny=new Float32Array(cap),nc=new Float32Array(cap);ny.set(sY);nc.set(sCeil);sY=ny;sCeil=nc};
  const sb=[],cy=[];
  for(let z=0;z<F;z++){
    const wz=z-HALF,row=z*F;
    for(let x=0;x<F;x++){
      const wx=x-HALF,si=row+x;sOff[si]=fLen;
      let e=head[si];
      if(e<0){if(fLen>=cap)grow();sY[fLen]=0;sCeil[fLen]=1e9;fLen++;continue}
      let sbLen=0,cyLen=1;cy[0]=0;
      for(;e>=0;e=eNext[e]){
        const b=bs[eBox[e]];sb[sbLen++]=b;
        if(wx>=b.min[0]-Rs&&wx<=b.max[0]+Rs&&wz>=b.min[2]-Rs&&wz<=b.max[2]+Rs)cy[cyLen++]=b.max[1];
      }
      for(let i=1;i<cyLen;i++){const v=cy[i];let j=i-1;while(j>=0&&cy[j]>v){cy[j+1]=cy[j];j--}cy[j+1]=v}
      for(let k=0;k<cyLen;k++){
        const y=cy[k];if(k>0&&y-cy[k-1]<.01)continue;
        let ok=true,ceil=1e9;
        for(let j=0;j<sbLen;j++){
          const b=sb[j];
          if(b.min[1]<=y+.01&&b.max[1]>y+.01&&wx>=b.min[0]-Rs&&wx<=b.max[0]+Rs&&wz>=b.min[2]-Rs&&wz<=b.max[2]+Rs){ok=false;break}
          if(b.max[1]>y+STEP){if(b.min[1]<y+tall){ok=false;break}if(b.min[1]<ceil)ceil=b.min[1]}
        }
        if(!ok)continue;
        if(fLen>sOff[si]&&y-sY[fLen-1]<.25){sY[fLen-1]=y;sCeil[fLen-1]=ceil}
        else{if(fLen>=cap)grow();sY[fLen]=y;sCeil[fLen]=ceil;fLen++}
      }
    }
  }
  sOff[F*F]=fLen;
  sY=sY.slice(0,fLen);sCeil=sCeil.slice(0,fLen);
  // Build path nodes from even samples.
  const nOff=new Int32Array(N*N+1);let M=0;
  for(let c=0;c<N;c++){const srow=c*2*F,nrow=c*N;for(let a=0;a<N;a++){const si=srow+a*2;nOff[nrow+a]=M;M+=sOff[si+1]-sOff[si]}}
  nOff[N*N]=M;
  const nA=new Uint16Array(M),nC=new Uint16Array(M),nY=new Float32Array(M),nCeil=new Float32Array(M);
  for(let c=0;c<N;c++){
    const srow=c*2*F,nrow=c*N;
    for(let a=0;a<N;a++){
      const si=srow+a*2;let ni=nOff[nrow+a];
      for(let k=sOff[si];k<sOff[si+1];k++){nA[ni]=a;nC[ni]=c;nY[ni]=sY[k];nCeil[ni]=sCeil[k];ni++}
    }
  }
  NAV={multi:true,F,N,M,tall,sOff,sY,sCeil,nOff,nA,nC,nY,nCeil,comp:new Int32Array(M),g:new Float32Array(M),from:new Int32Array(M),seen:new Int32Array(M),shut:new Int32Array(M),run:0,high:null,cOut:null,cIn:null};
  // Two-way connected areas ("can I get there and back").
  let label=0;const st=[],cGround=[0];
  for(let i=0;i<M;i++){
    if(NAV.comp[i])continue;
    NAV.comp[i]=++label;let hasG=nY[i]<STEP?1:0;st.push(i);
    while(st.length){
      const u=st.pop();
      for(let d=0;d<8;d++){const v=_navWalk(u,NAVDIR[d][0],NAVDIR[d][1]);if(v>=0&&!NAV.comp[v]){NAV.comp[v]=label;if(nY[v]<STEP)hasG=1;st.push(v)}}
    }
    cGround.push(hasG);
  }
  const cOut=new Uint8Array(label+1),cIn=new Uint8Array(label+1),high=[];
  for(let u=0;u<M;u++){
    const y=nY[u];
    if(y>STEP){
      const cu=NAV.comp[u];
      for(let d=0;d<4;d++){
        const da=NAVDIR[d][0],dc=NAVDIR[d][1];
        if(_navWalk(u,da,dc)>=0)continue;
        const v=_navDrop(u,da,dc);
        if(v>=0&&NAV.comp[v]!==cu){cOut[cu]=1;cIn[NAV.comp[v]]=1}
      }
    }
    if(y>=1.5&&cGround[NAV.comp[u]]){
      let flat=0;
      for(let d=0;d<4;d++){const v=_navWalk(u,NAVDIR[d][0],NAVDIR[d][1]);if(v>=0&&Math.abs(nY[v]-y)<.25)flat++}
      if(flat>=2)high.push(u);
    }
  }
  // Group high spots into flat tops, so a goal picks a roof first and a spot on it second: a big terrace doesn't crowd out a small platform.
  const isH=new Uint8Array(M),ord=[],cs=[];for(const u of high)isH[u]=1;
  for(const u0 of high){
    if(!isH[u0])continue;cs.push(ord.length);isH[u0]=0;ord.push(u0);
    for(let h=ord.length-1;h<ord.length;h++){const u=ord[h];
      for(let d=0;d<4;d++){const v=_navWalk(u,NAVDIR[d][0],NAVDIR[d][1]);if(v>=0&&isH[v]&&Math.abs(nY[v]-nY[u0])<.5){isH[v]=0;ord.push(v)}}}
  }
  cs.push(ord.length);
  NAV.cOut=cOut;NAV.cIn=cIn;NAV.high=Int32Array.from(ord);NAV.hiCl=Int32Array.from(cs);
  return NAV
}
function _navSF(si,y,up,dn){
  const {sOff,sY}=NAV,i0=sOff[si],i1=sOff[si+1];
  let best=-1,bd=1e9;
  for(let i=i0;i<i1;i++){const dy=sY[i]-y;if(dy<=up&&-dy<=dn){const a=Math.abs(dy);if(a<bd){bd=a;best=i}}}
  return best
}
function _navNode(col,y,up,dn){
  const {nOff,nY}=NAV,i0=nOff[col],i1=nOff[col+1];
  let best=-1,bd=1e9;
  for(let i=i0;i<i1;i++){const dy=nY[i]-y;if(dy<=up&&-dy<=dn){const a=Math.abs(dy);if(a<bd){bd=a;best=i}}}
  return best
}
// Two-way pilot step: middle sample within +-0.61 m of start, target within +-0.61 m of middle.
function _navWalk(u,da,dc){
  const {F,N,nA,nC,nY,sY}=NAV,a=nA[u],c=nC[u],a2=a+da,c2=c+dc;
  if(a2<0||c2<0||a2>=N||c2>=N)return -1;
  const x=a*2,z=c*2,y0=nY[u],mk=_navSF((z+dc)*F+x+da,y0,.61,.61);if(mk<0)return -1;
  const y1=sY[mk],v=_navNode(c2*N+a2,y1,.61,.61);if(v<0)return -1;
  if(da&&dc){
    const ym=(y0+nY[v])*.5;
    if(_navSF(z*F+x+da,ym,.61,.61)<0||_navSF((z+dc)*F+x,ym,.61,.61)<0||_navSF((z+dc)*F+x+2*da,ym,.61,.61)<0||_navSF((z+2*dc)*F+x+da,ym,.61,.61)<0)return -1;
  }
  return v
}
// One-way cardinal drop up to 5 m, verifying ceiling clearance so drops never pass through roofs or parapets.
function _navDrop(u,da,dc){
  const {F,N,tall,nA,nC,nY,nOff,nCeil,sOff,sY,sCeil}=NAV,a=nA[u],c=nC[u],a2=a+da,c2=c+dc;
  if(a2<0||c2<0||a2>=N||c2>=N)return -1;
  const x=a*2,z=c*2,y0=nY[u],ms=(z+dc)*F+x+da;
  let mk=-1,y1=-1e9;
  for(let i=sOff[ms];i<sOff[ms+1];i++){
    const fy=sY[i];if(fy>y0+.61||y0-fy>5.01)continue;
    if(fy<y0-.61&&sCeil[i]<y0+tall)continue;
    if(fy>y1){y1=fy;mk=i}
  }
  if(mk<0)return -1;
  const col=c2*N+a2;let best=-1,y2=-1e9;
  for(let i=nOff[col];i<nOff[col+1];i++){
    const fy=nY[i];if(fy>y1+.61||y0-fy>5.01||y0-fy<=.61)continue;
    if(fy<y1-.61&&nCeil[i]<y1+tall)continue;
    if(fy>y2){y2=fy;best=i}
  }
  return best
}
function navFree(a,c){return a>=0&&c>=0&&a<NAV.N&&c<NAV.N&&!NAV.bl[c*2*NAV.F+a*2]}
function navStep(a,c,da,dc){if(!navFree(a+da,c+dc))return false;const {F,bl}=NAV,x=a*2,z=c*2;if(bl[(z+dc)*F+x+da])return false;
  return !(da&&dc)||!(bl[z*F+x+da]||bl[(z+dc)*F+x]||bl[(z+dc)*F+x+2*da]||bl[(z+2*dc)*F+x+da])}
function navNear(x,z,comp,y){
  const a0=Math.round((x+HALF)/2),c0=Math.round((z+HALF)/2);
  if(!NAV.multi){
    for(let r=0;r<=8;r++){let best=-1,bd=1e9;for(let a=a0-r;a<=a0+r;a++)for(let c=c0-r;c<=c0+r;c++){if(Math.max(Math.abs(a-a0),Math.abs(c-c0))!==r||!navFree(a,c))continue;const i=c*NAV.N+a;if(comp&&NAV.comp[i]!==comp)continue;const d=hyp(a*2-HALF-x,c*2-HALF-z);if(d<bd){bd=d;best=i}}if(best>=0)return best}
    return -1
  }
  const {N,nOff,nY}=NAV,ty=y||0;let best=-1,bd=1e9;
  for(let r=0;r<=8;r++){
    if(best>=0&&r*2-2>bd)break;
    for(let a=a0-r;a<=a0+r;a++){if(a<0||a>=N)continue;for(let c=c0-r;c<=c0+r;c++){
      if(c<0||c>=N||Math.max(Math.abs(a-a0),Math.abs(c-c0))!==r)continue;
      const col=c*N+a,hd=hyp(a*2-HALF-x,c*2-HALF-z);
      if(hd>=bd)continue;
      for(let i=nOff[col];i<nOff[col+1];i++){
        if(comp&&NAV.comp[i]!==comp)continue;
        const d=hd+Math.abs(nY[i]-ty)*3;
        if(d<bd){bd=d;best=i}
      }
    }}
  }
  return best
}
function navClear(p,q){
  const d=hyp(q[0]-p[0],q[2]-p[2]),n=Math.ceil(d/.4)||1;
  if(!NAV.multi){
    for(let i=0;i<=n;i++){const x=Math.round(p[0]+(q[0]-p[0])*i/n+HALF),z=Math.round(p[2]+(q[2]-p[2])*i/n+HALF);if(x<0||z<0||x>=NAV.F||z>=NAV.F||NAV.bl[z*NAV.F+x])return false}
    return true
  }
  const {F,sY}=NAV;
  let px=Math.round(p[0]+HALF),pz=Math.round(p[2]+HALF),cy=p[1];
  if(px<0||pz<0||px>=F||pz>=F)return false;
  const k0=_navSF(pz*F+px,cy,.61,.61);if(k0<0)return false;cy=sY[k0];
  for(let i=1;i<=n;i++){
    const fx=p[0]+(q[0]-p[0])*i/n+HALF,fz=p[2]+(q[2]-p[2])*i/n+HALF,x=Math.round(fx),z=Math.round(fz);
    // A point between samples also needs the samples around it: the bot is .8 m wide, not a dot.
    const xa=Math.floor(fx),xb=Math.ceil(fx),za=Math.floor(fz),zb=Math.ceil(fz);
    if(xa!==xb||za!==zb){
      if(xa<0||za<0||xb>=F||zb>=F)return false;
      if(_navSF(za*F+xa,cy,.61,.61)<0||_navSF(za*F+xb,cy,.61,.61)<0||_navSF(zb*F+xa,cy,.61,.61)<0||_navSF(zb*F+xb,cy,.61,.61)<0)return false;
    }
    if(x===px&&z===pz)continue;
    if(x<0||z<0||x>=F||z>=F)return false;
    const k=_navSF(z*F+x,cy,.61,.61);if(k<0)return false;
    const ny=sY[k];
    if(x!==px&&z!==pz){const ym=(cy+ny)*.5;if(_navSF(pz*F+x,ym,.61,.61)<0||_navSF(z*F+px,ym,.61,.61)<0)return false}
    px=x;pz=z;cy=ny;
  }
  return Math.abs(cy-q[1])<=.61
}
// A* over the nodes. Returns corner points to walk through, or null when the goal can't be reached.
function findPath(from,to){
  const {N,g,seen,shut,comp}=NAV;
  if(!NAV.multi){
    const s=navNear(from[0],from[2]);if(s<0)return null;const e=navNear(to[0],to[2],comp[s]);if(e<0)return null;
    const run=++NAV.run,ea=e%N,ec=(e/N)|0,est=i=>{const a=Math.abs(i%N-ea),c=Math.abs(((i/N)|0)-ec);return Math.max(a,c)+.414*Math.min(a,c)};
    const hn=[s],hf=[est(s)];g[s]=0;seen[s]=run;NAV.from[s]=-1;
    const push=(n,f)=>{let i=hn.length;hn.push(n);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hn[i]=hn[p];hf[i]=hf[p];i=p}hn[i]=n;hf[i]=f};
    const pop=()=>{const top=hn[0],n=hn.pop(),f=hf.pop(),L=hn.length;if(L){let i=0;for(;;){let k=i*2+1;if(k>=L)break;if(k+1<L&&hf[k+1]<hf[k])k++;if(hf[k]>=f)break;hn[i]=hn[k];hf[i]=hf[k];i=k}hn[i]=n;hf[i]=f}return top};
    while(hn.length){const n=pop();if(n===e)break;if(shut[n]===run)continue;shut[n]=run;const a=n%N,c=(n/N)|0;
      for(const [da,dc] of NAVDIR){if(!navStep(a,c,da,dc))continue;const m=(c+dc)*N+a+da,v=g[n]+(da&&dc?1.414:1);if(seen[m]===run&&g[m]<=v)continue;seen[m]=run;g[m]=v;NAV.from[m]=n;push(m,v+est(m))}}
    const pts=[];for(let n=e;n>=0;n=NAV.from[n])pts.push([n%N*2-HALF,0,((n/N)|0)*2-HALF]);pts.reverse();
    const out=[];for(let i=0;i<pts.length-1;){let k=i+1;for(let j=Math.min(pts.length-1,i+24);j>k;j--)if(navClear(pts[i],pts[j])){k=j;break}out.push(pts[k]);i=k}
    return out.length?out:[pts[0]]
  }
  const {nA,nC,nY,cOut,cIn}=NAV;
  const s=navNear(from[0],from[2],0,from[1]);if(s<0)return null;
  let e=navNear(to[0],to[2],0,to[1]);if(e<0)return null;
  if(comp[s]!==comp[e]&&(!cOut[comp[s]]||!cIn[comp[e]])){e=navNear(to[0],to[2],comp[s],to[1]);if(e<0)return null}
  if(s===e)return [[nA[e]*2-HALF,nY[e],nC[e]*2-HALF]];
  const run=++NAV.run,ea=nA[e],ec=nC[e],ey=nY[e];
  const est=i=>{const da=Math.abs(nA[i]-ea),dc=Math.abs(nC[i]-ec),dy=ey-nY[i];return Math.max(Math.max(da,dc)+.414*Math.min(da,dc),dy>0?dy*.8:-dy*.2)};
  const hn=[s],hf=[est(s)];g[s]=0;seen[s]=run;NAV.from[s]=-1;
  const push=(n,f)=>{let i=hn.length;hn.push(n);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hn[i]=hn[p];hf[i]=hf[p];i=p}hn[i]=n;hf[i]=f};
  const pop=()=>{const top=hn[0],n=hn.pop(),f=hf.pop(),L=hn.length;if(L){let i=0;for(;;){let k=i*2+1;if(k>=L)break;if(k+1<L&&hf[k+1]<hf[k])k++;if(hf[k]>=f)break;hn[i]=hn[k];hf[i]=hf[k];i=k}hn[i]=n;hf[i]=f}return top};
  // Same two-way area: a path exists, so search until found. Otherwise it may be an unreachable one-way goal: give up early.
  const cap=comp[s]===comp[e]?1e9:6000;let ok=false,vis=0;
  while(hn.length){
    const n=pop();if(n===e){ok=true;break}
    if(shut[n]===run)continue;shut[n]=run;if(++vis>cap)break;
    for(let d=0;d<8;d++){
      const da=NAVDIR[d][0],dc=NAVDIR[d][1];
      let m=_navWalk(n,da,dc),step=da&&dc?1.414:1;
      if(m<0&&d<4&&nY[n]>.61){m=_navDrop(n,da,dc);if(m>=0)step=1.5+(nY[n]-nY[m])*.25}
      if(m<0)continue;
      const v=g[n]+step;if(seen[m]===run&&g[m]<=v)continue;
      seen[m]=run;g[m]=v;NAV.from[m]=n;push(m,v+est(m));
    }
  }
  if(!ok)return null;
  const pts=[];for(let n=e;n>=0;n=NAV.from[n])pts.push([nA[n]*2-HALF,nY[n],nC[n]*2-HALF]);pts.reverse();
  const out=[];for(let i=0;i<pts.length-1;){let k=i+1;for(let j=Math.min(pts.length-1,i+24);j>k;j--)if(navClear(pts[i],pts[j])){k=j;break}out.push(pts[k]);i=k}
  return out.length?out:[pts[0]]
}

function pickHighGoal(b){
  const {high,hiCl,nA,nC,nY,comp}=NAV;if(!high||!high.length)return null;
  const s=navNear(b.p[0],b.p[2],0,b.p[1]),sc=s>=0?comp[s]:0,nCl=hiCl.length-1;
  let best=null,bd=1e9,got=0;
  for(let k=0;k<28;k++){
    const cl=(Math.random()*nCl)|0,idx=high[hiCl[cl]+((Math.random()*(hiCl[cl+1]-hiCl[cl]))|0)];
    if(sc&&comp[idx]!==sc)continue;
    const x=nA[idx]*2-HALF,y=nY[idx],z=nC[idx]*2-HALF;
    if(STORM.on&&hyp(x-STORM.c[0],z-STORM.c[2])>=STORM.r*.6)continue;
    const d=hyp(x-b.p[0],z-b.p[2]);
    if(d<4&&Math.abs(y-b.p[1])<1.5)continue;
    if(!isBig())return [x,y,z];
    if(d<bd){bd=d;best=[x,y,z]}
    if(++got>=5)break;
  }
  return best
}
function pickGoal(b){
  if(BOMB.on&&state==='play')return bombGoal(b);
  if(PAYLOAD.on&&state==='play')return payloadGoal(b);
  if(modeOf().id==='koth'&&ZONE.p&&state==='play'&&Math.random()<.75)return [ZONE.p[0]+rnd(-5,5),ZONE.p[1]||0,ZONE.p[2]+rnd(-5,5)];
  if(b.home)return [b.home[0]+rnd(-16,16),b.home[1]||0,b.home[2]+rnd(-16,16)];
  const highCh=b.kind==='sniper'||b.kind==='archer'?.65:.25;
  if(NAV.multi&&Math.random()<highCh){const h=pickHighGoal(b);if(h)return h}
  let s=null;for(let k=0;k<(STORM.on?16:1);k++){s=spawnPts[(Math.random()*spawnPts.length)|0];if(STORM.on&&hyp(s[0]-STORM.c[0],s[2]-STORM.c[2])<STORM.r*.6)return s}
  return STORM.on?[STORM.c[0],0,STORM.c[2]]:s}
// Direction for a bot with nobody to shoot. Path searches are capped per frame, so a bot may wait a moment.
function followPath(b,dt){
  if(b.bp>0)return [0,0]; // planting or defusing
  const near=(p,r)=>hyp(p[0]-b.p[0],p[2]-b.p[2])<r&&(!NAV.multi||Math.abs(p[1]-b.p[1])<1.2);
  if(STORM.on&&b.goal&&hyp(b.goal[0]-STORM.c[0],b.goal[2]-STORM.c[2])>STORM.r*.85)b.goal=null;
  if(!b.goal||near(b.goal,2)){b.goal=pickGoal(b);b.path=null;b.wpT=0;b.wpD=1e9}
  if(!b.path){if(navBudget<=0)return [0,0];navBudget--;const fp=findPath(b.p,b.goal);b.noPath=!fp;b.path=fp||[b.goal];b.pi=0;b.wpT=0;b.wpD=1e9}
  const prevPi=b.pi;
  while(b.pi<b.path.length&&near(b.path[b.pi],.9))b.pi++;
  if(b.pi!==prevPi){b.wpT=0;b.wpD=1e9}
  if(b.pi>=b.path.length){b.goal=null;b.wpT=0;return [0,0]}
  const w=b.path[b.pi],dx=w[0]-b.p[0],dz=w[2]-b.p[2],d=hyp(dx,dz)||1;
  // Knocked below a ledge: replan. Stairs rise .5 per m, so only a waypoint steeper than any walkable segment counts.
  {const dy=w[1]-b.p[1];if(NAV.multi&&b.ground&&dy>1.25&&dy>d*1.1){b.path=null;b.wpT=0;return [0,0]}}
  if(dt&&b.stun<=0&&!frozen()){
    const d3=hyp(dx,w[1]-b.p[1],dz);
    if(d3<(b.wpD||1e9)-.5){b.wpD=d3;b.wpT=0}else{b.wpT=(b.wpT||0)+dt;if(b.wpT>2){b.goal=b.path=null;b.wpT=0;return [0,0]}}
  }
  return [dx/d,dz/d]}
// A target on another floor: walk the stairs instead of pushing at the wall under them. Snipers and archers keep their perch.
function chaseDir(b,dt){
  const t=b.target;if(b.tit||t.kind!=='p'&&t.kind!=='b'){b.chase=0;return null}
  const tg=t.kind==='p'?P:t.ref;if(!b.chase&&!(b.ground&&tg.ground))return null;
  // Start at 3 m apart, keep going until on the same floor, so a bot on the last stairs doesn't strafe off the side.
  const dy=tg.p[1]-b.p[1],lim=b.chase?.6:3,hold=b.kind==='sniper'||b.kind==='archer';
  if(!(dy>lim||dy<-lim&&!hold)){b.chase=0;return null}
  if((b.chaseCD||0)>0){b.chaseCD-=dt;return null}
  NAV=NAVS[0];if(!NAV.multi)return null;
  const g=b.goal;if(!b.chase||!g||hyp(g[0]-tg.p[0],g[2]-tg.p[2])>3||Math.abs(g[1]-tg.p[1])>1.5){b.goal=tg.p.slice();b.path=null;b.chase=1}
  const d=followPath(b,dt);
  if(b.noPath){b.chaseCD=3;b.chase=0;b.goal=b.path=null;return null}
  return d}
