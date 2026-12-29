/* ---------- world ---------- */
const THEMES={
 desert:{sky:[0x2f7fc0,0xffd7a3,0xe9c99c],fog:0xf0dcc0,fogN:80,fogF:240,ground:0xe4d0a6,pal:[0xb3bbbe,0x8f999e,0xd6bb8c,0xf2efe6,0xff7a2e,0x2ab3a3,0xc8643a],hemi:[0xe4f2ff,0xc9a173,.82],sun:[0xfff0d8,.95],grav:1,surf:{floor:'sand',wall:'sandstone',cover:'planks'}},
 arctic:{sky:[0x6aa7d8,0xe8f3fa,0xdfe9ef],fog:0xe6eff5,fogN:50,fogF:190,ground:0xf3f7fa,pal:[0xcfdde6,0x9fb4c2,0x6e8797,0xffffff,0x3aa0ff,0xe04f5f,0x2f4858],hemi:[0xffffff,0xb0c4d4,.9],sun:[0xffffff,.8],grav:1,surf:{floor:'snow',wall:'metal',cover:'concrete'}},
 neon:{sky:[0x0b0820,0x3a1f5c,0x120a24],fog:0x1a1030,fogN:40,fogF:170,ground:0x24203a,pal:[0x2e2a48,0x3c3760,0x1d1a30,0x514a7a,0xff2bd6,0x22e6ff,0xfff04a],hemi:[0x8a7cff,0x221a3a,.65],sun:[0xb9a8ff,.55],grav:1,glow:1,surf:{floor:'asphalt',wall:'metal',cover:'metal'}},
 jungle:{sky:[0x4f9bc9,0xd8f0c8,0x9cc48a],fog:0xbfdcb0,fogN:40,fogF:170,ground:0x6f9a4a,pal:[0x5b7f3a,0x8a6a44,0x3e5a2c,0xa8946a,0xe8c547,0x2f8f6a,0x7a4a2a],hemi:[0xe8ffe0,0x5a7a3a,.85],sun:[0xfff6d8,.85],grav:1,surf:{floor:'grass',wall:'moss',cover:'planks'}},
 industrial:{sky:[0x6d8796,0xc9c2b6,0x8f8a80],fog:0xb9b4aa,fogN:50,fogF:200,ground:0x7e8388,pal:[0x5e666c,0x8a9298,0xa0522d,0x44494d,0xf2b134,0xd94f2b,0xc7c9c4],hemi:[0xdde6ee,0x6a645c,.8],sun:[0xfff2e0,.8],grav:1,surf:{floor:'asphalt',wall:'corrugated',cover:'metal'}},
 canyon:{sky:[0x3a6fb0,0xffb380,0xd9845a],fog:0xe9a67c,fogN:60,fogF:220,ground:0xc9774a,pal:[0xb5603a,0xd98d5f,0x8f4a2e,0xe8c39e,0x3b8ea5,0xf4e1c1,0x6b3a24],hemi:[0xffe0c8,0x9a5a3a,.8],sun:[0xffd2a8,1],grav:1,surf:{floor:'sand',wall:'sandstone',cover:'stone'}},
 lunar:{sky:[0x02030a,0x1a1d2a,0x0a0b12],fog:0x14161f,fogN:90,fogF:260,ground:0x8d8f94,pal:[0x6f7277,0xa9abb0,0x55585e,0xd8dadf,0x4ad6ff,0xffffff,0xff6a3a],hemi:[0xc8d4ff,0x303238,.55],sun:[0xffffff,1.15],grav:.55,surf:{floor:'sand',wall:'metal',cover:'concrete'}},
 toxic:{sky:[0x2c3a1e,0x9fbf4a,0x3a4a22],fog:0x8aa84a,fogN:30,fogF:150,ground:0x4d5a32,pal:[0x3e4a2a,0x5c6b3a,0x7a8a4a,0x2a3020,0xb6ff3a,0xffe23a,0x8a3aff],hemi:[0xd8ffb0,0x3a4a22,.75],sun:[0xe8ffc0,.7],grav:1,glow:1,surf:{floor:'concrete',wall:'corrugated',cover:'metal'}},
 ocean:{sky:[0x1d74c7,0xbfe6ff,0x5fb2e0],fog:0xa8d8f0,fogN:70,fogF:230,ground:0x2a8fbf,pal:[0xf2f2ee,0xd8d4c8,0x2f5d7c,0xffd27a,0xff5a4a,0x9fd8e8,0x6a7a84],hemi:[0xffffff,0x3a8fbf,.85],sun:[0xffffff,.95],grav:1,surf:{floor:'concrete',wall:'metal',cover:'corrugated'}},
 volcanic:{sky:[0x1a0a08,0x8a2a12,0x2a0e08],fog:0x4a1a10,fogN:35,fogF:160,ground:0x2a2422,pal:[0x3a3230,0x524640,0x6a3a2a,0x1e1a18,0xff4a12,0xffb02a,0x8a8078],hemi:[0xffb090,0x2a1410,.6],sun:[0xffa070,.8],grav:1,glow:1,surf:{floor:'asphalt',wall:'basalt',cover:'metal'}},
};
const LAYN={classic:'Arena',city:'City blocks',towers:'Towers',maze:'Maze',pyramid:'Ziggurat',docks:'Container yard',islands:'Plateaus',vault:'Rift Vault'};
const MAPS=[['Dune Yard','desert','classic',1],['Frostbite','arctic','maze',2],['Neon Drift','neon','city',3],['Overgrowth','jungle','towers',4],['Foundry','industrial','docks',5],['Red Mesa','canyon','pyramid',6],['Tranquil Base','lunar','islands',7],['Spillway','toxic','maze',8],['Harbor Rigs','ocean','islands',9],['Caldera','volcanic','towers',10],['Sunken Blocks','ocean','city',11],['Glacier Port','arctic','docks',12],['Hex District','neon','maze',13],['Temple Steps','jungle','pyramid',14],['Scrapline','industrial','city',15],['Mesa Spires','canyon','towers',16],['Crater Rim','lunar','classic',17],['Biohazard','toxic','docks',18],['Ashfall','volcanic','city',19],['Sandstorm','desert','towers',20],['Whiteout','arctic','pyramid',21],['Grid Runner','neon','islands',22],['Quarry','canyon','docks',23],['Low G Maze','lunar','maze',24],['Ember Arena','volcanic','classic',25],['Canopy','jungle','islands',26]];
let worldG=new THREE.Group();scene.add(worldG);
let animG=new THREE.Group();scene.add(animG);let animItems=[];
let smallChunks=[],decorSpots={corners:[],walls:[],tops:[],gaps:[],ground:[]};
let TH=THEMES.desert,PAL=TH.pal,GRAV=28,curMap=-1,curStyle=-1;
const pc=i=>PAL[(Math.floor(i)%PAL.length+PAL.length)%PAL.length];
const solids=[];
// 16 m spatial hash grid over solids for fast collision queries. Big boxes live in _gBig and are always checked.
const _GCS=16;
let _gCells=[],_gBig=[],_gMin=0,_gMax=-1,_gSpan=0,_gN=0,_g0=null,_gL=null,_gHalf=0,_gStamp=0;
function _gReset(){
  const r=Math.ceil(((HALF||72)+8)/_GCS);
  _gMin=-r;_gMax=r-1;_gSpan=_gMax-_gMin+1;
  _gCells=new Array(_gSpan*_gSpan);_gBig=[];_gN=0;_g0=null;_gL=null;_gHalf=HALF;
}
function _gAdd(b,idx){
  b._gi=idx;b._gs=0;
  const x0=Math.floor(b.min[0]/_GCS),x1=Math.floor(b.max[0]/_GCS);
  const z0=Math.floor(b.min[2]/_GCS),z1=Math.floor(b.max[2]/_GCS);
  if(x0<_gMin||x1>_gMax||z0<_gMin||z1>_gMax||(x1-x0+1)*(z1-z0+1)>12){_gBig.push(b);return}
  for(let cz=z0;cz<=z1;cz++){
    const row=(cz-_gMin)*_gSpan;
    for(let cx=x0;cx<=x1;cx++){
      const k=row+(cx-_gMin);
      if(!_gCells[k])_gCells[k]=[b];else _gCells[k].push(b);
    }
  }
}
function _gSync(){
  const n=solids.length;
  if(_gHalf!==HALF||n<_gN||(_gN>0&&(solids[0]!==_g0||solids[_gN-1]!==_gL))){
    _gReset();
    for(let i=0;i<n;i++)_gAdd(solids[i],i);
  }else if(n>_gN){
    for(let i=_gN;i<n;i++)_gAdd(solids[i],i);
  }
  _gN=n;_g0=n?solids[0]:null;_gL=n?solids[n-1]:null;
}
function _gEnsure(){const n=solids.length;if(_gHalf!==HALF||n!==_gN||(n&&(solids[0]!==_g0||solids[n-1]!==_gL)))_gSync()}
// Per map: half-width in meters, good loot spots, named regions, fixed extraction points.
let HALF=72,lootPts=[],POIS=[],EXTPTS=[],VEHPTS=[],HOSTPTS=[],HAZARDS=[];
// T vs CT maps also set the two bomb sites and the spawn areas [CT, T].
let SITES=[],ENDS=[];
// 'arena', 'big' or 'bomb'
const mapKind=m=>m[5]||(m[4]?'big':'arena');
const isBig=()=>HALF>72;
const matCache={},vcMatCache={};
function wmat(c,surf,forceGlow){const st=S.style|0;const glow=!!forceGlow||(TH.glow||st===4)&&(c===PAL[4]||c===PAL[5]||c===PAL[6]);const s=st===2?'':(surf||'');const k=st+'|'+c+'|'+s+(forceGlow?'f':glow?'g':'');if(matCache[k])return matCache[k];const tex=st===2?null:(s?surfTex(s):GRID);const em={emissive:glow?c:0,emissiveIntensity:forceGlow?.85:glow?(st===4?.4:.55):0};
  const m=st===1?new THREE.MeshToonMaterial({color:c,map:tex,gradientMap:TOONG,...em}):st===2?new THREE.MeshLambertMaterial({color:c,...em}):new THREE.MeshLambertMaterial({color:c,map:tex,...em});
  m.userData.w={st,s,g:glow};return matCache[k]=m}
// Shared vertex-colored material per (art style, surface) so merged meshes of any color share one draw call.
function wmatVC(st,s){const k=st+'|'+s;if(vcMatCache[k])return vcMatCache[k];const tex=st===2?null:(s?surfTex(s):GRID);
  return vcMatCache[k]=st===1?new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,map:tex,gradientMap:TOONG}):st===2?new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}):new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,map:tex})}
function scaleUV(g,w,h,d){const uv=g.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dims[f][0]/4,uv.getY(k)*dims[f][1]/4)}}
function addBox(x,y,z,w,h,d,col,surf){if(surf===undefined&&TH.surf)surf=y<0||h<=.15?TH.surf.floor:h>=4||w>=HALF||d>=HALF?TH.surf.wall:TH.surf.cover;const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w,h,d);const m=new THREE.Mesh(g,wmat(col,surf));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;worldG.add(m);if(w<170){if(S.style===1){const o=new THREE.Mesh(new THREE.BoxGeometry(w+.16,h+.16,d+.16),OLMAT);o.position.copy(m.position);worldG.add(o)}else if(S.style===2)m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),EDGEMAT))}const b={min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2],col,surf};solids.push(b);return b}
function boxFree(x,y,z,w,h,d,m){
  _gEnsure();
  const minX=x-w/2-m,maxX=x+w/2+m,minY=y,maxY=y+h,minZ=z-d/2-m,maxZ=z+d/2+m;
  for(let i=0;i<_gBig.length;i++){const b=_gBig[i];if(b.max[1]<0.05)continue;if(minX<b.max[0]&&maxX>b.min[0]&&minY<b.max[1]&&maxY>b.min[1]&&minZ<b.max[2]&&maxZ>b.min[2])return false}
  let x0=Math.floor(minX/_GCS),x1=Math.floor(maxX/_GCS),z0=Math.floor(minZ/_GCS),z1=Math.floor(maxZ/_GCS);
  if(x1<_gMin||x0>_gMax||z1<_gMin||z0>_gMax)return true;
  if(x0<_gMin)x0=_gMin;if(x1>_gMax)x1=_gMax;if(z0<_gMin)z0=_gMin;if(z1>_gMax)z1=_gMax;
  const st=++_gStamp;
  for(let cz=z0;cz<=z1;cz++){
    const row=(cz-_gMin)*_gSpan;
    for(let cx=x0;cx<=x1;cx++){
      const c=_gCells[row+(cx-_gMin)];if(!c)continue;
      for(let i=0;i<c.length;i++){
        const b=c[i];if(b._gs===st)continue;b._gs=st;
        if(b.max[1]<0.05)continue;
        if(minX<b.max[0]&&maxX>b.min[0]&&minY<b.max[1]&&maxY>b.min[1]&&minZ<b.max[2]&&maxZ>b.min[2])return false;
      }
    }
  }
  return true;
}
function stairs(x0,z0,dx,dz,n,width,col){for(let i=0;i<n;i++){const h=(i+1)*0.5;if(dx)addBox(x0+dx*(i+0.5),0,z0,1,h,width,col);else addBox(x0,0,z0+dz*(i+0.5),width,h,1,col)}}
function scatter(n){let tries=0,placed=0;while(placed<n&&tries<600){tries++;const x=(srand()*2-1)*62,z=(srand()*2-1)*62;const t=srand();const [w,h,d]=t<.45?[2,2,2]:t<.8?[3.2,1.2,3.2]:[1.6,3.2,1.6];
  if(!boxFree(x,0,z,w,h,d,2.2))continue;addBox(x,0,z,w,h,d,t<.45?pc(4):t<.8?pc(2):pc(1));placed++;
  if(t<.45&&srand()<.4&&boxFree(x,2,z,2,2,2,0))addBox(x+.2,2,z-.2,1.6,1.6,1.6,pc(4))}}
const LAYOUTS={
 classic(){
  addBox(0,0,0,14,9,14,pc(0));addBox(0,9,-6.5,14,1,1,pc(3));addBox(0,9,6.5,14,1,1,pc(3));addBox(6.5,9,-3,1,1,6,pc(3));addBox(1.5,9,1.5,2.5,2.2,2.5,pc(4));
  stairs(-25,-3.5,1,0,18,3,pc(2));stairs(3.5,25,0,-1,18,3,pc(2));
  for(const [sx,sz,ci] of [[1,1,5],[1,-1,0],[-1,1,0],[-1,-1,6]]){addBox(48*sx,0,48*sz,20,12,20,pc(ci));addBox(48*sx,12,48*sz-9.5*sz,20,1.2,1,pc(3));addBox(44*sx,12,44*sz,3,2,3,pc(1));stairs(54*sx,14*sz,0,sz,24,3,pc(2));
   decorSpots.tops.push([53*sx,12,53*sz,8,8]);decorSpots.corners.push([35*sx,60*sz],[60*sx,35*sz])}
  for(const s of [1,-1]){addBox(s*32,0,-16,1,10,20,pc(3));addBox(s*40,0,16,1,10,20,pc(3));addBox(-16,0,s*32,20,10,1,pc(3));addBox(16,0,s*40,20,10,1,pc(3));
   decorSpots.walls.push([s*32-s*.5,0,-16,-s*Math.PI/2,18,10],[s*40-s*.5,0,16,-s*Math.PI/2,18,10],[-16,0,s*32-s*.5,s>0?Math.PI:0,18,10],[16,0,s*40-s*.5,s>0?Math.PI:0,18,10])}
  for(const [x,z] of [[18,18],[-18,18],[18,-18],[-18,-18]])addBox(x,0,z,2,18,2,pc(1));
  addBox(22,7,0,6,.6,6,pc(4));addBox(-22,7,0,6,.6,6,pc(4));addBox(0,7,22,6,.6,6,pc(4));addBox(0,7,-22,6,.6,6,pc(4));addBox(0,14,0,4,.6,4,pc(5));
  decorSpots.walls.push([0,0,7,0,12,9],[0,0,-7,Math.PI,12,9],[7,0,0,Math.PI/2,12,9],[-7,0,0,-Math.PI/2,12,9]);
  decorSpots.gaps.push([18,16,18,-18,16,18],[18,16,-18,-18,16,-18],[18,16,18,18,16,-18],[-18,16,18,-18,16,-18]);
  decorSpots.ground.push([0,-30],[0,30],[-30,0],[30,0]);
  scatter(34)},
 city(){
  for(let gx=-2;gx<=2;gx++)for(let gz=-2;gz<=2;gz++){const cx=gx*26,cz=gz*26;
   if(gx===0&&gz===0){addBox(0,0,0,12,1,12,pc(3));addBox(0,1,0,3,4,3,pc(4));decorSpots.tops.push([0,5,0,3,3]);continue}
   const w=10+Math.round(srand()*6),d=10+Math.round(srand()*6),col=pc(srand()*4);
   if(srand()<.45){const h=w*.5;addBox(cx,0,cz,w,h,d,col);addBox(cx,h,cz-d/2+.5,w,1,1,pc(3));stairs(cx-w/2,cz+d/2+1.6,1,0,w,3,pc(2));
    if(Math.abs(gx)+Math.abs(gz)<=2)decorSpots.walls.push([cx,0,cz+d/2,0,w,h])}
   else{const h=8+Math.round(srand()*16);addBox(cx,0,cz,w,h,d,col);addBox(cx,h,cz,w*.4,1.6,d*.4,pc(1));if(srand()<.5)addBox(cx+w/2+1.5,0,cz,3,Math.round(h*.45),d*.6,pc(srand()*4));
    decorSpots.tops.push([cx-w*.28,h,cz-d*.28,w*.4,d*.4]);decorSpots.walls.push([cx,0,cz+(cz>0?-d/2:d/2),cz>0?Math.PI:0,w,h])}}
  for(let i=0;i<20;i++){const x=(srand()*2-1)*60,z=(srand()*2-1)*60,al=srand()<.5,w=al?4:2,d=al?2:4;if(boxFree(x,0,z,w,1.5,d,1)){addBox(x,0,z,w,1.2,d,pc(4+srand()*3));addBox(x,1.2,z,w*.6,.7,d*.6,pc(1))}}
  for(const s of [-1,1]){decorSpots.gaps.push([s*26,9,-20,s*26,9,20],[-20,9,s*26,20,9,s*26]);decorSpots.ground.push([s*13,s*13],[s*13,-s*13])}
  scatter(10)},
 towers(){
  addBox(0,10,0,16,.8,16,pc(5));for(const [x,z] of [[-7,-7],[7,-7],[-7,7],[7,7]])addBox(x,0,z,1.4,10,1.4,pc(1));
  stairs(-28,0,1,0,20,3,pc(2));stairs(28,0,-1,0,20,3,pc(2));
  const ts=[];
  let n=0,t=0;while(n<24&&t<500){t++;const x=(srand()*2-1)*58,z=(srand()*2-1)*58,s=3+Math.round(srand()*2),h=6+Math.round(srand()*16);if(!boxFree(x,0,z,s+4,h+1,s+4,3))continue;addBox(x,0,z,s,h,s,pc(srand()*3));addBox(x,h,z,s+4,.6,s+4,pc(4+srand()*2));ts.push([x,h,z,s]);n++}
  ts.forEach(([x,h,z,s],i)=>{if(i%3===0)decorSpots.tops.push([x+(s+2)*.3,h+.6,z+(s+2)*.3,s,s]);if(i%2===0)decorSpots.walls.push([x,0,z+s/2,0,s,h]);if(i>0&&i<8)decorSpots.gaps.push([ts[i-1][0],ts[i-1][1],ts[i-1][2],x,h,z])});
  decorSpots.ground.push([0,-18],[0,18],[-18,-18],[18,18],[-18,18],[18,-18]);
  scatter(22)},
 maze(){
  const N=8,cs=16,o=-64;const V=[],H=[];for(let i=0;i<N;i++){V.push(Array(N).fill(true));H.push(Array(N).fill(true))}
  const vis=new Set(['0,0']),st=[[0,0]];
  while(st.length){const [i,j]=st[st.length-1];const nb=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N&&!vis.has(a+','+b));
   if(!nb.length){st.pop();continue}const [a,b]=nb[(srand()*nb.length)|0];if(a!==i)V[Math.min(a,i)][j]=false;else H[i][Math.min(b,j)]=false;vis.add(a+','+b);st.push([a,b])}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const h=6+Math.round(srand()*5);
   if(i<N-1&&V[i][j]&&srand()>.28){const wx=o+(i+1)*cs,wz=o+j*cs+cs/2;addBox(wx,0,wz,1,h,cs-2,pc(srand()<.5?3:0));if((i+j)%3===0)decorSpots.walls.push([wx+.5,0,wz,Math.PI/2,cs-3,h])}
   if(j<N-1&&H[i][j]&&srand()>.28){const wx=o+i*cs+cs/2,wz=o+(j+1)*cs;addBox(wx,0,wz,cs-2,h,1,pc(srand()<.5?3:0));if((i+j)%3===1)decorSpots.walls.push([wx,0,wz+.5,0,cs-3,h])}}
  for(let k=0;k<7;k++){const x=o+((srand()*N)|0)*cs+cs/2,z=o+((srand()*N)|0)*cs+cs/2;if(boxFree(x,0,z,3,14,3,1)){addBox(x,0,z,3,14,3,pc(1));addBox(x,14,z,6,.6,6,pc(4));decorSpots.tops.push([x+1.8,14.6,z+1.8,3,3])}}
  for(const s of [-32,0,32])decorSpots.gaps.push([s,8,-48,s,8,48]);
  decorSpots.ground.push([-40,-40],[40,40],[-40,40],[40,-40]);
  scatter(18)},
 pyramid(){
  for(let k=0;k<10;k++){const s=40-k*3.6;addBox(0,0,0,s,(k+1)*1.2,s,pc(k%2?2:0))}
  addBox(0,12,0,3,3,3,pc(4));decorSpots.tops.push([0,15,0,3,3]);
  for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){addBox(42*sx,0,42*sz,5,22,5,pc(1));addBox(42*sx,22,42*sz,8,.8,8,pc(4));
   decorSpots.tops.push([42*sx,22.8,42*sz,6,6]);decorSpots.gaps.push([42*sx,21,42*sz,0,15,0]);decorSpots.corners.push([58*sx,58*sz])}
  for(const s of [1,-1]){addBox(s*56,0,0,1,10,34,pc(3));addBox(0,0,s*56,34,10,1,pc(3));addBox(s*30,0,s*-34,10,3,1,pc(5));addBox(s*-34,0,s*30,1,3,10,pc(5));
   decorSpots.walls.push([s*55.5,0,0,-s*Math.PI/2,30,10],[0,0,s*55.5,s>0?Math.PI:0,30,10]);decorSpots.ground.push([s*36,0],[0,s*36])}
  scatter(30)},
 docks(){
  for(const x of [-56,-42,-26,26,42,56])for(let z=-60;z<=60;z+=7){if(srand()<.25)continue;const n=1+((srand()*3)|0);const col=pc([0,2,4,5,6][(srand()*5)|0]);for(let k=0;k<n;k++)addBox(x,k*2.6,z,2.6,2.6,6.2,k?pc([0,2,4,5,6][(srand()*5)|0]):col);if(n>1&&srand()<.5&&boxFree(x+2.5,0,z,1.6,1.3,1.6,0))addBox(x+2.5,0,z,1.6,1.3,1.6,pc(1))}
  for(const z of [-34,34]){addBox(-10,0,z,1.6,20,1.6,pc(4));addBox(10,0,z,1.6,20,1.6,pc(4));addBox(0,20,z,22,1.4,2,pc(4));addBox(0,15,z,4,4,3,pc(1));
   decorSpots.gaps.push([-10,18.5,z,10,18.5,z]);decorSpots.tops.push([0,21.4,z,8,2])}
  addBox(0,0,0,14,7,22,pc(1));addBox(0,7,0,14,.6,22,pc(3));stairs(-21,-9,1,0,14,3,pc(2));stairs(21,9,-1,0,14,3,pc(2));
  decorSpots.walls.push([7,0,0,Math.PI/2,18,7],[-7,0,0,-Math.PI/2,18,7],[0,0,11,0,12,7],[0,0,-11,Math.PI,12,7]);
  decorSpots.tops.push([0,7.6,-7,10,6],[0,7.6,7,10,6]);
  decorSpots.ground.push([-16,-48],[16,-48],[-16,48],[16,48]);
  scatter(16)},
 islands(){
  const isl=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=i*40+(srand()-.5)*8,z=j*40+(srand()-.5)*8,s=14+Math.round(srand()*6),h=Math.round((3+srand()*5)*2)/2;
   addBox(x,0,z,s,h,s,pc(srand()*3));stairs(x-s/2,z+s/2+1.6,1,0,h*2,3,pc(2));addBox(x,h,z-s/2+.5,s,1,1,pc(3));
   if(srand()<.6)addBox(x+(srand()-.5)*s*.5,h,z+(srand()-.5)*s*.4,2,10,2,pc(1));isl.push({i,j,x,z,s,h});
   decorSpots.tops.push([x+s/2-2.2,h,z+s/2-2.2,4,4]);decorSpots.walls.push([x,0,z+s/2,0,s-2,h])}
  for(const a of isl)for(const b of isl){if(b.i!==a.i+1||b.j!==a.j)continue;const x0=a.x+a.s/2,x1=b.x-b.s/2,y=Math.min(a.h,b.h);if(x1>x0){addBox((x0+x1)/2,y-.5,(a.z+b.z)/2,x1-x0+.4,.5,3,pc(4));decorSpots.gaps.push([x0,y,(a.z+b.z)/2,x1,y,(a.z+b.z)/2,'bridge'])}}
  decorSpots.ground.push([-20,-20],[20,-20],[-20,20],[20,20]);
  scatter(20)},
 vault(){
  // Central split-level overlook with open ground underpass
  addBox(0,7,0,14,.8,14,pc(5));
  for(const [x,z] of [[-6,-6],[6,-6],[-6,6],[6,6]])addBox(x,0,z,1.4,7,1.4,pc(1));
  addBox(0,7.8,-6.5,14,1,1,pc(3));addBox(0,7.8,6.5,14,1,1,pc(3));
  decorSpots.tops.push([0,7.8,0,8,8]);
  // Tall N/S divider walls separating West and East halves (prime portal surfaces)
  for(const sz of [-1,1]){
   addBox(0,0,sz*22,1.4,11,20,pc(3));
   decorSpots.walls.push([.7,0,sz*22,Math.PI/2,18,11],[-.7,0,sz*22,-Math.PI/2,18,11]);
  }
  // Mid-air portal pads flanking the overlook
  for(const sx of [-1,1])addBox(sx*16,7.2,0,4,.6,4,pc(4));
  // West and East elevated galleries with flat opposing portal walls and dual stairs
  for(const sx of [-1,1]){
   addBox(sx*34,7,0,12,.8,34,pc(0));
   for(const [px,pz] of [[sx*29,-15],[sx*29,15],[sx*39,-15],[sx*39,15]])addBox(px,0,pz,1.4,7,1.4,pc(1));
   addBox(sx*40.5,0,0,1.4,13,24,pc(3));
   stairs(sx*34,32,0,-1,15,3.6,pc(2));stairs(sx*34,-32,0,1,15,3.6,pc(2));
   // Outer side vault bay behind each gallery
   addBox(sx*56,0,0,8,4.5,10,pc(1));stairs(sx*56,14,0,-1,9,3,pc(2));
   decorSpots.walls.push([sx*39.8,0,0,-sx*Math.PI/2,22,13],[sx*41.2,0,0,sx*Math.PI/2,22,13]);
   decorSpots.tops.push([sx*34,7.8,-10,8,8],[sx*34,7.8,10,8,8],[sx*56,4.5,0,6,6]);
   decorSpots.corners.push([sx*56,-46],[sx*56,46]);
   decorSpots.ground.push([sx*18,-22],[sx*18,22]);
  }
  // North and South vault rooms with roof decks and side stairs
  for(const sz of [-1,1]){
   addBox(0,6,sz*50,24,.6,14,pc(6));
   addBox(0,0,sz*57,24,6,1.2,pc(3));
   addBox(-9,0,sz*43,8,6,1.2,pc(3));addBox(9,0,sz*43,8,6,1.2,pc(3));
   addBox(12,0,sz*50,1.2,6,14,pc(3));
   stairs(-24,sz*50,1,0,12,3.4,pc(2));
   decorSpots.walls.push([0,0,sz*56.4,sz>0?Math.PI:0,20,6],[-9,0,sz*42.4,sz>0?Math.PI:0,6,6],[9,0,sz*42.4,sz>0?Math.PI:0,6,6]);
   decorSpots.tops.push([0,6.6,sz*50,14,8]);
  }
  decorSpots.gaps.push([-34,11,0,34,11,0],[-18,10,-22,18,10,-22],[-18,10,22,18,10,22]);
  scatter(16)},
};
let spawnPts=[];
// Joins the map's static meshes into one mesh per surface (using vertex colors), shadow flag, small-prop flag and 80 m chunk.
function mergeWorld(){const sets=new Map(),inst=[],size=isBig()?80:1e4;smallChunks=[];
  const put=(o,at,line)=>{const wm=!line&&o.material.userData&&o.material.userData.w;const vc=wm&&!wm.g;
    const mk=vc?'vc|'+wm.st+'|'+wm.s:o.material.uuid;
    const sm=isBig()&&o.userData&&o.userData.small?1:0;
    const sky=!line&&!sm&&!o.castShadow&&!o.receiveShadow;
    const chunk=sky?'sky':Math.floor(at.x/size+.5)+'|'+Math.floor(at.z/size+.5);
    const key=mk+'|'+(line?'L':(o.castShadow?1:0)+''+(o.receiveShadow?1:0))+'|'+sm+'|'+chunk;
    let s=sets.get(key);if(!s)sets.set(key,s={mat:vc?wmatVC(wm.st,wm.s):o.material,line,cast:o.castShadow,recv:o.receiveShadow,small:!!sm,items:[]});
    s.items.push(vc?{geo:o.geometry,pos:at,col:o.material.color}:{geo:o.geometry,pos:at})};
  for(const o of worldG.children){if(o.isInstancedMesh){inst.push(o);continue}for(const c of o.children)put(c,o.position,true);put(o,o.position,false)}
  scene.remove(worldG);worldG=new THREE.Group();scene.add(worldG);
  for(const im of inst)worldG.add(im);
  for(const s of sets.values()){const g=mergeGeos(s.items,{line:s.line});
    for(const it of s.items)if(!it.geo.userData.shared)it.geo.dispose();
    const m=s.line?new THREE.LineSegments(g,s.mat):new THREE.Mesh(g,s.mat);m.castShadow=s.cast;m.receiveShadow=s.recv;worldG.add(m);
    if(s.small){g.computeBoundingBox();const bb=g.boundingBox;smallChunks.push({m,minX:bb.min.x,maxX:bb.max.x,minZ:bb.min.z,maxZ:bb.max.z})}}}
function loadMap(i){
  i=clamp(i|0,0,MAPS.length-1);const M=MAPS[i];TH=THEMES[M[1]];PAL=TH.pal;GRAV=28*TH.grav;
  worldG.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose()});
  if(typeof clearPortals==='function')clearPortals();
  scene.remove(worldG);freeGeo(worldG);worldG=new THREE.Group();scene.add(worldG);
  scene.remove(animG);freeGeo(animG);animG=new THREE.Group();scene.add(animG);animItems=[];smallChunks=[];
  decorSpots={corners:[],walls:[],tops:[],gaps:[],ground:[]};
  solids.length=0;HALF=M[4]||72;lootPts=[];POIS=[];EXTPTS=[];VEHPTS=[];HOSTPTS=[];HAZARDS=[];SITES=[];ENDS=[];
  seed=M[3]*7919+13;
  addBox(0,-1,0,HALF*2.5,1,HALF*2.5,TH.ground);
  {const L=HALF*2+4,h=mapKind(M)==='bomb'?9:isBig()?24:14;for(const s of [-1,1]){addBox(0,0,s*HALF,L,h,4,pc(1));addBox(s*HALF,0,0,4,h,L,pc(1))}}
  LAYOUTS[M[2]]();if(mapKind(M)==='arena')dressArena(M[1],M[2],M[3]);
  buildSkyline(M[1],HALF);if(TH.grav>=1)buildClouds(HALF);buildWeather(M[1]);mergeWorld();buildNav();
  paintSky(...TH.sky);scene.fog.color.setHex(TH.fog);scene.fog.near=TH.fogN;scene.fog.far=TH.fogF;
  hemi.color.setHex(TH.hemi[0]);hemi.groundColor.setHex(TH.hemi[1]);hemi.intensity=TH.hemi[2];sun.color.setHex(TH.sun[0]);sun.intensity=TH.sun[1];
  sunM.material.color.setHex(TH.grav<1||TH.glow?0xe8ecff:0xfff4d6);
  cv.style.filter=STYLES[S.style|0].f;if(S.style===3){scene.fog.far*=.75;hemi.intensity*=.85}curStyle=S.style|0;
  const lim=HALF-10,step=isBig()?7:4;lootPts=lootPts.filter(p=>!hitsAt(.5,2.1,p[0],p[1]+.03,p[2]));
  spawnPts=[];for(let x=-lim;x<=lim;x+=step)for(let z=-lim;z<=lim;z+=step){if(!hitsAt(0.8,2.2,x,0.05,z))spawnPts.push([x,0.06,z])}
  if(!spawnPts.length)spawnPts.push([0,20,0]);
  curMap=i;
  if(typeof spawnMapVehicles==='function')spawnMapVehicles();
  if(typeof spawnMapHostiles==='function')spawnMapHostiles();
  renderer.compile(scene,camera); // build every world shader now, not on first sight of it mid-match
}

function hitsAt(r,h,x,y,z){
  _gEnsure();
  const minX=x-r,maxX=x+r,minY=y,maxY=y+h,minZ=z-r,maxZ=z+r;
  let best=null,bi=1e9;
  for(let i=0;i<_gBig.length;i++){
    const b=_gBig[i];
    if(minX<b.max[0]&&maxX>b.min[0]&&minY<b.max[1]&&maxY>b.min[1]&&minZ<b.max[2]&&maxZ>b.min[2]){best=b;bi=b._gi;break}
  }
  if(bi===0)return best;
  let x0=Math.floor(minX/_GCS),x1=Math.floor(maxX/_GCS),z0=Math.floor(minZ/_GCS),z1=Math.floor(maxZ/_GCS);
  if(x1<_gMin||x0>_gMax||z1<_gMin||z0>_gMax)return best;
  if(x0<_gMin)x0=_gMin;if(x1>_gMax)x1=_gMax;if(z0<_gMin)z0=_gMin;if(z1>_gMax)z1=_gMax;
  const st=++_gStamp;
  for(let cz=z0;cz<=z1;cz++){
    const row=(cz-_gMin)*_gSpan;
    for(let cx=x0;cx<=x1;cx++){
      const c=_gCells[row+(cx-_gMin)];if(!c)continue;
      for(let i=0;i<c.length;i++){
        const b=c[i];if(b._gi>=bi)break;if(b._gs===st)continue;b._gs=st;
        if(minX<b.max[0]&&maxX>b.min[0]&&minY<b.max[1]&&maxY>b.min[1]&&minZ<b.max[2]&&maxZ>b.min[2]){best=b;bi=b._gi;break}
      }
    }
  }
  return best;
}
function pointSolid(p){
  _gEnsure();
  const px=p[0],py=p[1],pz=p[2];
  let best=null,bi=1e9;
  for(let i=0;i<_gBig.length;i++){
    const b=_gBig[i];
    if(px>b.min[0]&&px<b.max[0]&&py>b.min[1]&&py<b.max[1]&&pz>b.min[2]&&pz<b.max[2]){best=b;bi=b._gi;break}
  }
  if(bi===0)return best;
  const cx=Math.floor(px/_GCS),cz=Math.floor(pz/_GCS);
  if(cx>=_gMin&&cx<=_gMax&&cz>=_gMin&&cz<=_gMax){
    const c=_gCells[(cz-_gMin)*_gSpan+(cx-_gMin)];
    if(c)for(let i=0;i<c.length;i++){
      const b=c[i];if(b._gi>=bi)break;
      if(px>b.min[0]&&px<b.max[0]&&py>b.min[1]&&py<b.max[1]&&pz>b.min[2]&&pz<b.max[2]){best=b;break}
    }
  }
  return best;
}
function rayBox(o,d,b,maxT){let tmin=0,tmax=maxT;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(o[i]<b.min[i]||o[i]>b.max[i])return -1;continue}const inv=1/d[i];let t1=(b.min[i]-o[i])*inv,t2=(b.max[i]-o[i])*inv;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>tmin)tmin=t1;if(t2<tmax)tmax=t2;if(tmax<tmin)return -1}return tmin}
function rayWorld(o,d,maxT){
  _gEnsure();
  let best=maxT,hb=null;
  for(let i=0;i<_gBig.length;i++){
    const b=_gBig[i],t=rayBox(o,d,b,best);
    if(t>=0&&(t<best||(hb&&t===best&&b._gi<hb._gi))){best=t;hb=b}
  }
  // Clip ray in XZ to grid bounds before walking cells with 2D DDA.
  const gx0=_gMin*_GCS,gx1=(_gMax+1)*_GCS,dx=d[0],dz=d[2],ox=o[0],oz=o[2];
  let t0=0,t1=best;
  if(Math.abs(dx)<1e-9){if(ox<gx0||ox>gx1)return hb?{t:best,b:hb}:null}
  else{const inv=1/dx;let a=(gx0-ox)*inv,c=(gx1-ox)*inv;if(a>c){const q=a;a=c;c=q}if(a>t0)t0=a;if(c<t1)t1=c;if(t1<t0)return hb?{t:best,b:hb}:null}
  if(Math.abs(dz)<1e-9){if(oz<gx0||oz>gx1)return hb?{t:best,b:hb}:null}
  else{const inv=1/dz;let a=(gx0-oz)*inv,c=(gx1-oz)*inv;if(a>c){const q=a;a=c;c=q}if(a>t0)t0=a;if(c<t1)t1=c;if(t1<t0)return hb?{t:best,b:hb}:null}
  let cx=clamp(Math.floor((ox+dx*t0)/_GCS),_gMin,_gMax),cz=clamp(Math.floor((oz+dz*t0)/_GCS),_gMin,_gMax);
  let stepX=0,tMaxX=1e30,tDeltaX=1e30,stepZ=0,tMaxZ=1e30,tDeltaZ=1e30;
  if(Math.abs(dx)>=1e-9){if(dx>0){stepX=1;tMaxX=((cx+1)*_GCS-ox)/dx;tDeltaX=_GCS/dx}else{stepX=-1;tMaxX=(cx*_GCS-ox)/dx;tDeltaX=-_GCS/dx}}
  if(Math.abs(dz)>=1e-9){if(dz>0){stepZ=1;tMaxZ=((cz+1)*_GCS-oz)/dz;tDeltaZ=_GCS/dz}else{stepZ=-1;tMaxZ=(cz*_GCS-oz)/dz;tDeltaZ=-_GCS/dz}}
  const st=++_gStamp;
  while(cx>=_gMin&&cx<=_gMax&&cz>=_gMin&&cz<=_gMax){
    const c=_gCells[(cz-_gMin)*_gSpan+(cx-_gMin)];
    if(c)for(let i=0;i<c.length;i++){
      const b=c[i];if(b._gs===st)continue;b._gs=st;
      const t=rayBox(o,d,b,best);
      if(t>=0&&(t<best||(hb&&t===best&&b._gi<hb._gi))){best=t;hb=b}
    }
    let tNext;
    if(tMaxX<tMaxZ){tNext=tMaxX;cx+=stepX;tMaxX+=tDeltaX}
    else{tNext=tMaxZ;cz+=stepZ;tMaxZ+=tDeltaZ}
    if(tNext>best+1e-7||tNext>t1+1e-7)break;
  }
  return hb?{t:best,b:hb}:null;
}
function segSphere(a,b,c,r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1;let t=((c[0]-a[0])*d[0]+(c[1]-a[1])*d[1]+(c[2]-a[2])*d[2])/L;t=clamp(t,0,1);const x=a[0]+d[0]*t-c[0],y=a[1]+d[1]*t-c[1],z=a[2]+d[2]*t-c[2];return x*x+y*y+z*z<r*r}
function los(a,b){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const L=hyp(...d);if(L<0.01)return true;d[0]/=L;d[1]/=L;d[2]/=L;if(rayWorld(a,d,L-0.3))return false;for(const s of smokes)if(segSphere(a,b,s.c,s.r*0.85))return false;return true}
function groundAt(x,z,maxY,r){
  _gEnsure();
  const limY=maxY+0.01,minX=x-r,maxX=x+r,minZ=z-r,maxZ=z+r;
  let g=0;
  for(let i=0;i<_gBig.length;i++){const b=_gBig[i];if(b.max[1]<=limY&&maxX>b.min[0]&&minX<b.max[0]&&maxZ>b.min[2]&&minZ<b.max[2]&&b.max[1]>g)g=b.max[1]}
  let x0=Math.floor(minX/_GCS),x1=Math.floor(maxX/_GCS),z0=Math.floor(minZ/_GCS),z1=Math.floor(maxZ/_GCS);
  if(x1<_gMin||x0>_gMax||z1<_gMin||z0>_gMax)return g;
  if(x0<_gMin)x0=_gMin;if(x1>_gMax)x1=_gMax;if(z0<_gMin)z0=_gMin;if(z1>_gMax)z1=_gMax;
  const st=++_gStamp;
  for(let cz=z0;cz<=z1;cz++){
    const row=(cz-_gMin)*_gSpan;
    for(let cx=x0;cx<=x1;cx++){
      const c=_gCells[row+(cx-_gMin)];if(!c)continue;
      for(let i=0;i<c.length;i++){
        const b=c[i];if(b._gs===st)continue;b._gs=st;
        if(b.max[1]<=limY&&maxX>b.min[0]&&minX<b.max[0]&&maxZ>b.min[2]&&minZ<b.max[2]&&b.max[1]>g)g=b.max[1];
      }
    }
  }
  return g;
}

/* spawn points */
// Roaming non-humanoid hostile patrol anchors [x, z, type] for large (isBig) maps only.
const HOSTILE_SPAWNS={
  valley:[[-62,-62,'stalker'],[66,-64,'stalker'],[-68,66,'stalker'],[68,64,'stalker'],[0,-58,'stalker'],[10,64,'stalker'],[-95,0,'wraith'],[95,0,'wraith'],[0,-108,'behemoth'],[0,108,'behemoth']],
  blacksite:[[-54,-52,'stalker'],[56,-54,'stalker'],[-56,56,'stalker'],[58,54,'stalker'],[0,56,'stalker'],[-84,0,'wraith'],[84,0,'wraith'],[0,-88,'behemoth'],[-34,92,'behemoth']],
  sprawl:[[-88,-84,'stalker'],[92,-86,'stalker'],[-90,90,'stalker'],[90,88,'stalker'],[0,-82,'stalker'],[0,86,'stalker'],[-128,0,'wraith'],[128,0,'wraith'],[-52,-132,'behemoth'],[56,132,'behemoth']],
  sunspire:[[-86,-86,'stalker'],[88,-84,'stalker'],[-88,88,'stalker'],[86,86,'stalker'],[84,0,'stalker'],[-84,0,'stalker'],[0,-124,'wraith'],[0,124,'wraith'],[-126,-44,'behemoth'],[126,44,'behemoth']],
  crossreach:[[-104,-88,'stalker'],[102,-96,'stalker'],[-98,94,'stalker'],[104,96,'stalker'],[164,16,'stalker'],[-154,18,'stalker'],[0,-138,'wraith'],[0,138,'wraith'],[-148,-62,'behemoth'],[148,66,'behemoth']],
  tundra:[[-86,-56,'stalker'],[84,-86,'stalker'],[-84,84,'stalker'],[88,78,'stalker'],[0,-78,'stalker'],[-18,74,'stalker'],[-124,18,'wraith'],[124,-18,'wraith'],[44,-124,'behemoth'],[-58,124,'behemoth']],
  swamp:[[-84,-56,'stalker'],[82,-64,'stalker'],[-86,74,'stalker'],[84,68,'stalker'],[4,-66,'stalker'],[-12,68,'stalker'],[-118,10,'wraith'],[118,-10,'wraith'],[46,-116,'behemoth'],[-48,116,'behemoth']],
  farmland:[[-86,-74,'stalker'],[88,-76,'stalker'],[-88,78,'stalker'],[86,76,'stalker'],[0,-88,'stalker'],[8,88,'stalker'],[-126,0,'wraith'],[126,0,'wraith'],[-52,-124,'behemoth'],[54,124,'behemoth']],
  cinder:[[-64,-92,'stalker'],[86,-86,'stalker'],[-86,86,'stalker'],[72,96,'stalker'],[-22,74,'stalker'],[146,-46,'stalker'],[-122,-18,'wraith'],[116,28,'wraith'],[24,-126,'behemoth'],[-116,118,'behemoth']],
  coastal:[[-148,-98,'stalker'],[104,-118,'stalker'],[-148,118,'stalker'],[126,118,'stalker'],[-18,16,'stalker'],[172,-104,'stalker'],[0,-92,'wraith'],[58,26,'wraith'],[-118,-14,'behemoth'],[134,-116,'behemoth']],
};

