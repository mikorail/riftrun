/* ---------- effects: pooled sprites, tracers, decals, models, world fx ---------- */
const _rmMQ=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
let _rmOn=_rmMQ?_rmMQ.matches:false;
if(_rmMQ&&_rmMQ.addEventListener)_rmMQ.addEventListener('change',e=>{_rmOn=e.matches});
function reducedMotion(){return _rmOn}

const FX_TEX={};
function _mkCanvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}

// 4x2 soft procedural sprite atlas (512x256): 0 puff, 1 glow, 2 flame, 3 spark, 4 shard, 5 ring, 6 star, 7 arc
function _buildFxAtlas(){
  const c=_mkCanvas(512,256,(g)=>{
    const cell=(idx,fn)=>{const cx=(idx&3)*128,cy=(idx>>2)*128;g.save();g.translate(cx,cy);fn(g);g.restore()};
    // 0: layered cloud puff (smoke / dust)
    cell(0,g=>{
      const pts=[[64,64,46,.52],[46,56,34,.42],[82,58,34,.42],[54,78,32,.38],[76,76,30,.36],[64,44,30,.35]];
      for(const [x,y,r,a] of pts){
        const gr=g.createRadialGradient(x,y,2,x,y,r);
        gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(.55,`rgba(255,255,255,${a*.55})`);gr.addColorStop(1,'rgba(255,255,255,0)');
        g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
      }
    });
    // 1: soft radial glow (flash / fire core / shimmer)
    cell(1,g=>{
      const gr=g.createRadialGradient(64,64,0,64,64,60);
      gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.28,'rgba(255,255,255,.85)');gr.addColorStop(.65,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;g.fillRect(0,0,128,128);
    });
    // 2: flame tongue (sculpted teardrop with hot core)
    cell(2,g=>{
      const gr=g.createRadialGradient(64,84,6,64,72,56);
      gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.88)');gr.addColorStop(.78,'rgba(255,255,255,.32)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;
      g.beginPath();g.moveTo(64,10);g.bezierCurveTo(96,42,108,82,92,108);g.quadraticCurveTo(64,124,36,108);g.bezierCurveTo(20,82,32,42,64,10);g.closePath();g.fill();
      const c2=g.createRadialGradient(64,88,2,64,82,28);
      c2.addColorStop(0,'rgba(255,255,255,1)');c2.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=c2;g.beginPath();g.arc(64,84,28,0,7);g.fill();
    });
    // 3: elongated hot spark streak
    cell(3,g=>{
      const gr=g.createRadialGradient(64,64,1,64,64,54);
      gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.78)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.save();g.translate(64,64);g.scale(.32,1);g.translate(-64,-64);
      g.fillStyle=gr;g.beginPath();g.arc(64,64,54,0,7);g.fill();g.restore();
    });
    // 4: chunky angular debris / wood splinter / rock chip
    cell(4,g=>{
      g.fillStyle='#fff';g.beginPath();
      g.moveTo(62,16);g.lineTo(96,44);g.lineTo(86,104);g.lineTo(42,110);g.lineTo(28,58);g.closePath();g.fill();
      g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.moveTo(62,16);g.lineTo(96,44);g.lineTo(86,104);g.lineTo(64,70);g.closePath();g.fill();
    });
    // 5: sharp glowing shock ring
    cell(5,g=>{
      const gr=g.createRadialGradient(64,64,34,64,64,60);
      gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.45,'rgba(255,255,255,.95)');gr.addColorStop(.72,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;g.beginPath();g.arc(64,64,60,0,7);g.fill();
    });
    // 6: multi-ray starburst flare (muzzle / impact / glint)
    cell(6,g=>{
      const gr=g.createRadialGradient(64,64,2,64,64,56);
      gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;g.fillRect(0,0,128,128);
      g.fillStyle='rgba(255,255,255,.95)';
      for(let i=0;i<6;i++){
        g.save();g.translate(64,64);g.rotate(i*Math.PI/3);
        g.beginPath();g.moveTo(0,-58);g.lineTo(7,-8);g.lineTo(0,58);g.lineTo(-7,-8);g.closePath();g.fill();
        g.restore();
      }
    });
    // 7: electric arc crackle wisp
    cell(7,g=>{
      g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=10;g.lineCap='round';g.lineJoin='round';
      const drawBolt=()=>{g.beginPath();g.moveTo(22,102);g.lineTo(50,74);g.lineTo(42,58);g.lineTo(78,46);g.lineTo(70,32);g.lineTo(106,18);g.stroke();
        g.beginPath();g.moveTo(50,74);g.lineTo(84,84);g.stroke()};
      drawBolt();g.strokeStyle='#fff';g.lineWidth=4;drawBolt();
    });
  });
  const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
  return FX_TEX.atlas=t;
}

// Weapon-type muzzle flash textures (cached once)
function _buildMuzzleTex(kind){
  if(FX_TEX['mz_'+kind])return FX_TEX['mz_'+kind];
  const c=_mkCanvas(128,128,(g)=>{
    const ray=(ang,len,w,col)=>{
      g.save();g.translate(64,64);g.rotate(ang);
      const gr=g.createLinearGradient(0,0,0,-len);
      gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.38,col);gr.addColorStop(1,'rgba(255,140,20,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(w,-len*.35,0,-len);g.quadraticCurveTo(-w,-len*.35,0,4);g.closePath();g.fill();
      g.restore();
    };
    const core=(r,c0,c1)=>{
      const gr=g.createRadialGradient(64,64,2,64,64,r);
      gr.addColorStop(0,c0);gr.addColorStop(.45,c1);gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;g.beginPath();g.arc(64,64,r,0,7);g.fill();
    };
    if(kind==='supp'){
      core(26,'rgba(255,245,210,.8)','rgba(255,200,120,.25)');
      for(let i=0;i<4;i++)ray(i*Math.PI/2+.4,32,6,'rgba(255,220,160,.45)');
    }else if(kind==='sniper'||kind==='titan_rail'){
      const cyan=kind==='titan_rail';
      core(42,'rgba(255,255,255,1)',cyan?'rgba(120,235,255,.75)':'rgba(255,225,130,.7)');
      ray(0,62,10,cyan?'rgba(95,230,255,.9)':'rgba(255,190,80,.9)');
      ray(Math.PI,62,10,cyan?'rgba(95,230,255,.9)':'rgba(255,190,80,.9)');
      ray(Math.PI/2,54,8,cyan?'rgba(140,245,255,.8)':'rgba(255,165,60,.85)');
      ray(-Math.PI/2,54,8,cyan?'rgba(140,245,255,.8)':'rgba(255,165,60,.85)');
      for(let i=0;i<4;i++)ray(i*Math.PI/2+Math.PI/4,34,5,cyan?'rgba(180,250,255,.65)':'rgba(255,230,150,.65)');
    }else if(kind==='shotgun'||kind==='titan_scatter'){
      core(54,'rgba(255,250,220,1)','rgba(255,130,30,.75)');
      for(let i=0;i<9;i++)ray(i*Math.PI*2/9+.15,52+(i%2)*10,12,'rgba(255,120,30,.85)');
    }else if(kind==='smg'){
      core(34,'rgba(255,252,225,1)','rgba(255,195,70,.65)');
      for(let i=0;i<6;i++)ray(i*Math.PI/3,44+(i%2)*6,7,'rgba(255,175,55,.85)');
    }else if(kind==='launcher'||kind==='titan_siege'){
      core(58,'rgba(255,255,230,1)','rgba(255,115,24,.8)');
      for(let i=0;i<8;i++)ray(i*Math.PI/4,58,14,'rgba(255,100,20,.85)');
    }else if(kind==='titan_flame'){
      core(60,'rgba(255,248,180,1)','rgba(255,100,15,.78)');
      for(let i=0;i<7;i++)ray(i*Math.PI*2/7,56,16,'rgba(255,130,25,.8)');
    }else if(kind==='titan_pulse'){
      core(44,'rgba(230,255,250,1)','rgba(66,245,197,.78)');
      for(let i=0;i<6;i++)ray(i*Math.PI/3,52,9,'rgba(80,245,215,.88)');
    }else{
      // rifle / lmg / burst / dmr / titan_chain
      core(40,'rgba(255,255,235,1)','rgba(255,180,55,.7)');
      for(let i=0;i<4;i++)ray(i*Math.PI/2,58,10,'rgba(255,155,40,.9)');
      for(let i=0;i<4;i++)ray(i*Math.PI/2+Math.PI/4,34,6,'rgba(255,210,100,.75)');
    }
  });
  return FX_TEX['mz_'+kind]=new THREE.CanvasTexture(c);
}

const _mzMats={};
function muzzleFlashMat(kind){
  if(_mzMats[kind])return _mzMats[kind];
  return _mzMats[kind]=new THREE.MeshBasicMaterial({map:_buildMuzzleTex(kind),transparent:true,opacity:.96,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
}
function muzzleKindOf(w){
  if(!w)return 'rifle';
  if(w.quiet)return 'supp';
  const id=ARCH[w.arch]?ARCH[w.arch].id:'ar';
  if(id==='shotgun'||id==='autosg'||id==='sawnoff'||id==='slugsg')return 'shotgun';
  if(id==='sniper'||id==='sniperL'||id==='dmr')return 'sniper';
  if(id==='smg'||id==='compact'||id==='pistol'||id==='autopistol')return 'smg';
  if(id==='at'||id==='chain'||id==='launcher'||id==='minegun')return 'launcher';
  if(id==='flame'||id==='laser')return 'titan_flame';
  if(id==='lightning'||id==='ice'||id==='railgun')return 'titan_rail';
  return 'rifle';
}
function applyWeaponFlash(gunMesh,w){
  if(!gunMesh||!gunMesh.userData||!gunMesh.userData.flash)return;
  const k=muzzleKindOf(w),f=gunMesh.userData.flash;
  f.material=muzzleFlashMat(k);
  const sc=k==='supp'?.7:k==='shotgun'||k==='launcher'?1.65:k==='sniper'?1.55:k==='smg'?.95:1.25;
  f.scale.setScalar(sc);
}
function applyTitanFlash(cls){
  if(typeof titanArm==='undefined'||!titanArm||!titanArm.userData.flash)return;
  const map=['titan_chain','titan_flame','titan_rail','titan_scatter','titan_siege','titan_pulse'];
  const k=map[cls|0]||'titan_chain',f=titanArm.userData.flash;
  f.material=muzzleFlashMat(k);
  f.scale.setScalar(cls===4?1.6:cls===3||cls===1?1.45:cls===2?1.5:cls===5?.95:1.15);
}

// Decal & world canvas textures (cached once)
function _buildDecalTextures(){
  // Bullet impact crater
  FX_TEX.bullet=new THREE.CanvasTexture(_mkCanvas(64,64,g=>{
    const gr=g.createRadialGradient(32,32,2,32,32,28);
    gr.addColorStop(0,'rgba(8,8,10,.95)');gr.addColorStop(.32,'rgba(22,20,18,.82)');gr.addColorStop(.68,'rgba(55,50,45,.32)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(32,32,28,0,7);g.fill();
    g.strokeStyle='rgba(15,14,12,.75)';g.lineWidth=1.8;
    for(let i=0;i<6;i++){const a=i*1.05+.2;g.beginPath();g.moveTo(32+Math.cos(a)*6,32+Math.sin(a)*6);g.lineTo(32+Math.cos(a)*23,32+Math.sin(a)*23);g.stroke()}
  }));
  // Blast scorch mark
  FX_TEX.scorch=new THREE.CanvasTexture(_mkCanvas(128,128,g=>{
    const gr=g.createRadialGradient(64,64,4,64,64,60);
    gr.addColorStop(0,'rgba(8,6,5,.92)');gr.addColorStop(.45,'rgba(20,16,13,.68)');gr.addColorStop(.78,'rgba(36,28,22,.24)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(64,64,60,0,7);g.fill();
    g.strokeStyle='rgba(12,10,8,.55)';g.lineWidth=3.5;
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2+(i%3)*.12,l=36+(i%4)*7;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*l,64+Math.sin(a)*l);g.stroke()}
  }));
  // Volumetric smoke puff for smoke grenades
  FX_TEX.smoke=new THREE.CanvasTexture(_mkCanvas(128,128,g=>{
    const lobes=[[64,64,44,.65],[44,54,32,.48],[84,56,32,.48],[52,82,30,.45],[78,80,28,.45],[64,40,28,.42]];
    for(const [x,y,r,a] of lobes){
      const gr=g.createRadialGradient(x,y-4,2,x,y,r);
      gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(.6,`rgba(232,236,240,${a*.55})`);gr.addColorStop(1,'rgba(200,206,214,0)');
      g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
    }
  }));
  // Storm energy curtain
  const stT=new THREE.CanvasTexture(_mkCanvas(256,256,(g,W,H)=>{
    const bg=g.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'rgba(140,55,245,.04)');bg.addColorStop(.55,'rgba(175,70,255,.32)');bg.addColorStop(.92,'rgba(210,100,255,.68)');bg.addColorStop(1,'rgba(255,180,255,.95)');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=16){
      const gr=g.createLinearGradient(x,0,x+12,0);
      gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(235,175,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;g.fillRect(x,0,12,H);
    }
    g.strokeStyle='rgba(240,190,255,.55)';g.lineWidth=2;
    for(let k=0;k<4;k++){let x=k*64+24;g.beginPath();g.moveTo(x,H);for(let y=H;y>=0;y-=24){x+=((y*13+k*31)%21)-10;g.lineTo(x,y)}g.stroke()}
  }));
  stT.wrapS=stT.wrapT=THREE.RepeatWrapping;stT.repeat.set(16,1);
  FX_TEX.storm=stT;
  // Extraction & Hill zone upward chevron curtain
  const znT=new THREE.CanvasTexture(_mkCanvas(128,256,(g,W,H)=>{
    const bg=g.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'rgba(255,255,255,0)');bg.addColorStop(.55,'rgba(255,255,255,.22)');bg.addColorStop(.92,'rgba(255,255,255,.58)');bg.addColorStop(1,'rgba(255,255,255,.95)');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=4;
    for(let y=24;y<H;y+=48){g.beginPath();g.moveTo(12,y+18);g.lineTo(64,y);g.lineTo(116,y+18);g.stroke()}
  }));
  znT.wrapS=znT.wrapT=THREE.RepeatWrapping;znT.repeat.set(8,1);
  FX_TEX.zone=znT;
  // Swirling rift portal energy disc
  FX_TEX.portal=new THREE.CanvasTexture(_mkCanvas(128,128,g=>{
    const gr=g.createRadialGradient(64,64,4,64,64,60);
    gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.32,'rgba(235,248,255,.72)');gr.addColorStop(.72,'rgba(180,225,255,.38)');gr.addColorStop(.92,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.beginPath();g.arc(64,64,60,0,7);g.fill();
    g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=3.5;
    for(let k=0;k<3;k++){
      g.beginPath();
      for(let i=0;i<=28;i++){const t=i/28,a=k*2.094+t*4.2,r=6+t*48;const x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}
      g.stroke();
    }
  }));
}
_buildFxAtlas();
_buildDecalTextures();

/* ---------- pooled instanced billboard particles (<= 800 alive total) ---------- */
const FX_MAX_NORM=440,FX_MAX_ADD=360; // 440 + 360 = 800 max alive, reused
const _fxStyleU={value:0};
function _makeParticleLayer(cap,additive){
  const base=new THREE.PlaneGeometry(1,1);
  const geo=new THREE.InstancedBufferGeometry();
  geo.index=base.index;geo.attributes.position=base.attributes.position;geo.attributes.uv=base.attributes.uv;
  base.dispose();
  const aPos=new Float32Array(cap*3),aCol=new Float32Array(cap*4),aGeo=new Float32Array(cap*4);
  const bPos=new THREE.InstancedBufferAttribute(aPos,3).setUsage(THREE.DynamicDrawUsage);
  const bCol=new THREE.InstancedBufferAttribute(aCol,4).setUsage(THREE.DynamicDrawUsage);
  const bGeo=new THREE.InstancedBufferAttribute(aGeo,4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aPos',bPos);geo.setAttribute('aCol',bCol);geo.setAttribute('aGeo',bGeo);
  geo.instanceCount=0;
  const mat=new THREE.ShaderMaterial({
    uniforms:{uMap:{value:FX_TEX.atlas},uStyle:_fxStyleU},
    vertexShader:`
      attribute vec3 aPos;attribute vec4 aCol;attribute vec4 aGeo;
      varying vec2 vUv;varying vec4 vCol;
      void main(){
        vCol=aCol;
        float ti=floor(aGeo.w+0.5);
        float tx=mod(ti,4.0)*0.25;
        float ty=1.0-(floor(ti*0.25)+1.0)*0.5;
        vUv=vec2(tx+uv.x*0.25,ty+uv.y*0.5);
        vec4 mv=modelViewMatrix*vec4(aPos,1.0);
        float c=cos(aGeo.z),s=sin(aGeo.z);
        vec2 rp=vec2(position.x*c-position.y*s,position.x*s+position.y*c);
        mv.xy+=rp*aGeo.xy;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform sampler2D uMap;uniform float uStyle;
      varying vec2 vUv;varying vec4 vCol;
      void main(){
        vec4 t=texture2D(uMap,vUv);
        float a=t.a*vCol.a;
        if(uStyle>1.5&&uStyle<2.5){a=step(0.32,t.a)*vCol.a;}
        else if(uStyle>0.5&&uStyle<1.5){a=smoothstep(0.18,0.48,t.a)*vCol.a;}
        if(a<0.015)discard;
        vec3 col=t.rgb*vCol.rgb;
        if(uStyle>3.5)col*=1.18;
        gl_FragColor=vec4(col,a);
      }`,
    transparent:true,depthWrite:false,
    blending:additive?THREE.AdditiveBlending:THREE.NormalBlending
  });
  const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=additive?6:4;scene.add(mesh);
  const items=new Array(cap);
  for(let i=0;i<cap;i++)items[i]={x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,dr:0,t:0,l:1,s0:.3,s1:.1,sx:1,sy:1,rot:0,vr:0,r:1,gc:1,b:1,a0:1,tile:0,fi:0};
  return {cap,n:0,items,aPos,aCol,aGeo,bPos,bCol,bGeo,geo,mesh};
}
const _fxNorm=_makeParticleLayer(FX_MAX_NORM,false);
const _fxAdd=_makeParticleLayer(FX_MAX_ADD,true);
const _fxTmpCol=new THREE.Color();

function spawnPart(opts){
  const L=opts.add?_fxAdd:_fxNorm;
  let idx;
  if(L.n<L.cap){idx=L.n++}
  else{
    // Recycle the oldest particle (lowest remaining life ratio) so fresh effects always show.
    let best=0,br=2;
    for(let i=0;i<L.cap;i++){const r=L.items[i].t/L.items[i].l;if(r<br){br=r;best=i}}
    idx=best;
  }
  const p=L.items[idx];
  _fxTmpCol.setHex(opts.col!==undefined?opts.col:0xffffff);
  p.x=opts.x;p.y=opts.y;p.z=opts.z;
  p.vx=opts.vx||0;p.vy=opts.vy||0;p.vz=opts.vz||0;
  p.g=opts.g!==undefined?opts.g:14;p.dr=opts.dr||0;
  p.l=Math.max(.04,opts.life||.45);p.t=p.l;
  p.s0=opts.s0!==undefined?opts.s0:.35;p.s1=opts.s1!==undefined?opts.s1:.05;
  p.sx=opts.sx||1;p.sy=opts.sy||1;
  p.rot=opts.rot!==undefined?opts.rot:rnd(0,6.283);p.vr=opts.vr||0;
  p.r=_fxTmpCol.r;p.gc=_fxTmpCol.g;p.b=_fxTmpCol.b;
  p.a0=opts.a!==undefined?opts.a:.92;
  p.tile=opts.tile|0;p.fi=opts.fi||0;
}

function _stepLayer(L,d){
  let i=0;
  while(i<L.n){
    const p=L.items[i];p.t-=d;
    if(p.t<=0){
      L.n--;
      if(i<L.n){const tmp=L.items[i];L.items[i]=L.items[L.n];L.items[L.n]=tmp}
      continue;
    }
    if(p.dr){const f=Math.max(0,1-p.dr*d);p.vx*=f;p.vy*=f;p.vz*=f}
    p.vy-=p.g*d;
    p.x+=p.vx*d;p.y+=p.vy*d;p.z+=p.vz*d;
    p.rot+=p.vr*d;
    const k=1-p.t/p.l;
    const s=p.s0+(p.s1-p.s0)*k;
    let a=p.a0*(1-k);
    if(p.fi>0&&k<p.fi)a*=k/p.fi;
    const o3=i*3,o4=i*4;
    L.aPos[o3]=p.x;L.aPos[o3+1]=p.y;L.aPos[o3+2]=p.z;
    L.aCol[o4]=p.r;L.aCol[o4+1]=p.gc;L.aCol[o4+2]=p.b;L.aCol[o4+3]=clamp(a,0,1);
    L.aGeo[o4]=s*p.sx;L.aGeo[o4+1]=s*p.sy;L.aGeo[o4+2]=p.rot;L.aGeo[o4+3]=p.tile;
    i++;
  }
  L.geo.instanceCount=L.n;
  if(L.n>0){L.bPos.needsUpdate=true;L.bCol.needsUpdate=true;L.bGeo.needsUpdate=true}
}

/* ---------- pooled tracers (96 max, 1 LineSegments draw call) ---------- */
const FX_MAX_TR=96;
const _trPos=new Float32Array(FX_MAX_TR*6),_trCol=new Float32Array(FX_MAX_TR*6);
const _trGeo=new THREE.BufferGeometry();
_trGeo.setAttribute('position',new THREE.BufferAttribute(_trPos,3).setUsage(THREE.DynamicDrawUsage));
_trGeo.setAttribute('color',new THREE.BufferAttribute(_trCol,3).setUsage(THREE.DynamicDrawUsage));
_trGeo.setDrawRange(0,0);
const _trMesh=new THREE.LineSegments(_trGeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));
_trMesh.frustumCulled=false;scene.add(_trMesh);
const _trPool=[];for(let i=0;i<FX_MAX_TR;i++)_trPool.push({ax:0,ay:0,az:0,bx:0,by:0,bz:0,r:1,g:.95,b:.7,t:0,l:.09});
let _trN=0;

function spawnTracer(a,b,col){
  let idx=_trN<FX_MAX_TR?_trN++:0;
  const q=_trPool[idx];
  _fxTmpCol.setHex(col!==undefined?col:0xfff2b0);
  q.ax=a[0];q.ay=a[1];q.az=a[2];q.bx=b[0];q.by=b[1];q.bz=b[2];
  q.r=_fxTmpCol.r;q.g=_fxTmpCol.g;q.b=_fxTmpCol.b;q.t=q.l=.09;
}
function _stepTracers(dt){
  let i=0;
  while(i<_trN){
    const q=_trPool[i];q.t-=dt;
    if(q.t<=0){
      _trN--;
      if(i<_trN){const tmp=_trPool[i];_trPool[i]=_trPool[_trN];_trPool[_trN]=tmp}
      continue;
    }
    const k=clamp(q.t/q.l,0,1),o=i*6;
    _trPos[o]=q.ax;_trPos[o+1]=q.ay;_trPos[o+2]=q.az;
    _trPos[o+3]=q.bx;_trPos[o+4]=q.by;_trPos[o+5]=q.bz;
    // Tail dimmer, head bright white-hot
    _trCol[o]=q.r*k*.45;_trCol[o+1]=q.g*k*.45;_trCol[o+2]=q.b*k*.45;
    _trCol[o+3]=Math.min(1,(q.r*.5+.5)*k);_trCol[o+4]=Math.min(1,(q.g*.5+.5)*k);_trCol[o+5]=Math.min(1,(q.b*.5+.5)*k);
    i++;
  }
  _trGeo.setDrawRange(0,_trN*2);
  if(_trN>0){_trGeo.attributes.position.needsUpdate=true;_trGeo.attributes.color.needsUpdate=true}
}

/* ---------- pooled lightning arcs (32 arcs x 5 segments = 1 draw call) ---------- */
const FX_MAX_ARC=32,FX_ARC_SEGS=5;
const _arcPos=new Float32Array(FX_MAX_ARC*FX_ARC_SEGS*6),_arcCol=new Float32Array(FX_MAX_ARC*FX_ARC_SEGS*6);
const _arcGeo=new THREE.BufferGeometry();
_arcGeo.setAttribute('position',new THREE.BufferAttribute(_arcPos,3).setUsage(THREE.DynamicDrawUsage));
_arcGeo.setAttribute('color',new THREE.BufferAttribute(_arcCol,3).setUsage(THREE.DynamicDrawUsage));
_arcGeo.setDrawRange(0,0);
const _arcMesh=new THREE.LineSegments(_arcGeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));
_arcMesh.frustumCulled=false;scene.add(_arcMesh);
const _arcPool=[];for(let i=0;i<FX_MAX_ARC;i++)_arcPool.push({pts:new Float32Array((FX_ARC_SEGS+1)*3),r:.5,g:.9,b:1,t:0,l:.25});
let _arcN=0;

function spawnArc(a,b,col,life,jitter){
  const idx=_arcN<FX_MAX_ARC?_arcN++:0;
  const q=_arcPool[idx];
  _fxTmpCol.setHex(col!==undefined?col:0x88f0ff);
  q.r=_fxTmpCol.r;q.g=_fxTmpCol.g;q.b=_fxTmpCol.b;
  q.l=Math.max(.08,life||.28);q.t=q.l;
  const jit=jitter!==undefined?jitter:Math.min(1.1,hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2])*.16);
  for(let s=0;s<=FX_ARC_SEGS;s++){
    const f=s/FX_ARC_SEGS,j=s===0||s===FX_ARC_SEGS?0:jit*(1-Math.abs(f-.5)*1.4);
    q.pts[s*3]=a[0]+(b[0]-a[0])*f+rnd(-j,j);
    q.pts[s*3+1]=a[1]+(b[1]-a[1])*f+rnd(-j,j);
    q.pts[s*3+2]=a[2]+(b[2]-a[2])*f+rnd(-j,j);
  }
}
function spawnEmpArcs(p,r){
  const rm=reducedMotion(),cnt=rm?4:10,rad=r||8;
  for(let i=0;i<cnt;i++){
    const a=i/cnt*Math.PI*2+rnd(-.2,.2),el=rnd(-.15,.65),d=rad*rnd(.55,1.05);
    const to=[p[0]+Math.cos(a)*Math.cos(el)*d,Math.max(.1,p[1]+Math.sin(el)*d),p[2]+Math.sin(a)*Math.cos(el)*d];
    spawnArc([p[0],p[1]+.2,p[2]],to,i%2?0x66e6ff:0xd8faff,rm?.42:.36,rad*.1);
  }
  spawnShockRing(p,0x4ad6ff,rad*1.1,.42);
  for(let i=0;i<(rm?4:10);i++)spawnPart({x:p[0],y:p[1]+.3,z:p[2],vx:rnd(-1,1)*9,vy:rnd(.5,6),vz:rnd(-1,1)*9,g:10,s0:.9,s1:.2,col:i%2?0x66e6ff:0xffffff,life:.38,tile:7,add:true});
}
function _stepArcs(dt){
  let i=0;
  while(i<_arcN){
    const q=_arcPool[i];q.t-=dt;
    if(q.t<=0){
      _arcN--;
      if(i<_arcN){const tmp=_arcPool[i];_arcPool[i]=_arcPool[_arcN];_arcPool[_arcN]=tmp}
      continue;
    }
    const k=clamp(q.t/q.l,0,1);
    for(let s=0;s<FX_ARC_SEGS;s++){
      const o=(i*FX_ARC_SEGS+s)*6;
      _arcPos[o]=q.pts[s*3];_arcPos[o+1]=q.pts[s*3+1];_arcPos[o+2]=q.pts[s*3+2];
      _arcPos[o+3]=q.pts[(s+1)*3];_arcPos[o+4]=q.pts[(s+1)*3+1];_arcPos[o+5]=q.pts[(s+1)*3+2];
      _arcCol[o]=q.r*k;_arcCol[o+1]=q.g*k;_arcCol[o+2]=q.b*k;
      _arcCol[o+3]=Math.min(1,(q.r*.5+.5)*k);_arcCol[o+4]=Math.min(1,(q.g*.5+.5)*k);_arcCol[o+5]=Math.min(1,(q.b*.5+.5)*k);
    }
    i++;
  }
  _arcGeo.setDrawRange(0,_arcN*FX_ARC_SEGS*2);
  if(_arcN>0){_arcGeo.attributes.position.needsUpdate=true;_arcGeo.attributes.color.needsUpdate=true}
}

/* ---------- pooled shell casings (64 max, 1 InstancedMesh draw call) ---------- */
const FX_MAX_SHELL=64;
const _shGeo=new THREE.CylinderGeometry(.016,.016,.056,6);_shGeo.userData.shared=true;
const _shMesh=new THREE.InstancedMesh(_shGeo,new THREE.MeshLambertMaterial({color:0xffffff}),FX_MAX_SHELL);
_shMesh.frustumCulled=false;_shMesh.count=0;scene.add(_shMesh);
const _shPool=[];for(let i=0;i<FX_MAX_SHELL;i++)_shPool.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,vrx:0,vry:0,t:0,b:0,col:0xe2b84a});
let _shN=0;
const _fxM4=new THREE.Matrix4(),_fxQ=new THREE.Quaternion(),_fxE=new THREE.Euler(),_fxP=new V3(),_fxS=new V3();

function ejectCasing(w){
  if(reducedMotion()||!w||w.proj)return;
  const id=ARCH[w.arch]?ARCH[w.arch].id:'ar';
  if(id==='revolver'||id==='bow'||id==='spear'||id==='at'||id==='chain'||id==='sawnoff'||id==='flame'||id==='lightning'||id==='ice'||id==='crossbow'||id==='launcher'||id==='minegun'||id==='railgun'||id==='laser')return;
  const idx=_shN<FX_MAX_SHELL?_shN++:0;
  const q=_shPool[idx];
  const orig=camera.localToWorld(new V3(.24,-.16,-.44));
  const rt=new V3(1,0,0).applyQuaternion(camera.quaternion);
  const up=new V3(0,1,0).applyQuaternion(camera.quaternion);
  const fw=new V3(0,0,-1).applyQuaternion(camera.quaternion);
  q.x=orig.x;q.y=orig.y;q.z=orig.z;
  const rs=rnd(2.1,3.3),us=rnd(1.3,2.2),fs=rnd(-.4,.5);
  q.vx=(typeof P!=='undefined'?P.v[0]*.4:0)+rt.x*rs+up.x*us+fw.x*fs;
  q.vy=(typeof P!=='undefined'?P.v[1]*.3:0)+rt.y*rs+up.y*us+fw.y*fs;
  q.vz=(typeof P!=='undefined'?P.v[2]*.4:0)+rt.z*rs+up.z*us+fw.z*fs;
  q.rx=rnd(0,6);q.ry=rnd(0,6);q.rz=rnd(0,6);q.vrx=rnd(-18,18);q.vry=rnd(-18,18);
  q.t=1.6;q.b=0;q.col=id==='shotgun'||id==='autosg'||id==='slugsg'?0xd43b2c:0xe2b84a;
}
function _stepShells(dt){
  let i=0;
  while(i<_shN){
    const q=_shPool[i];q.t-=dt;
    if(q.t<=0){
      _shN--;
      if(i<_shN){const tmp=_shPool[i];_shPool[i]=_shPool[_shN];_shPool[_shN]=tmp}
      continue;
    }
    q.vy-=22*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
    q.rx+=q.vrx*dt;q.ry+=q.vry*dt;
    const gy=groundAt(q.x,q.z,q.y+.2,.05)+.02;
    if(q.y<gy){q.y=gy;if(!q.b){q.b=1;q.vy=Math.abs(q.vy)*.36;q.vx*=.5;q.vz*=.5;q.vrx*=.4;q.vry*=.4}else{q.vy=0;q.vx*=.85;q.vz*=.85;q.vrx*=.8;q.vry*=.8}}
    const sc=q.t<.25?q.t/.25:1;
    _fxP.set(q.x,q.y,q.z);_fxE.set(q.rx,q.ry,q.rz);_fxQ.setFromEuler(_fxE);_fxS.set(sc,sc,sc);
    _fxM4.compose(_fxP,_fxQ,_fxS);_shMesh.setMatrixAt(i,_fxM4);
    _fxTmpCol.setHex(q.col);_shMesh.setColorAt(i,_fxTmpCol);
    i++;
  }
  _shMesh.count=_shN;
  if(_shN>0){_shMesh.instanceMatrix.needsUpdate=true;if(_shMesh.instanceColor)_shMesh.instanceColor.needsUpdate=true}
}

/* ---------- pooled decals: bullet marks (64) & scorch marks (24) ---------- */
const _decGeo=new THREE.PlaneGeometry(1,1);_decGeo.userData.shared=true;
function _makeDecalPool(cap,tex){
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const mesh=new THREE.InstancedMesh(_decGeo,mat,cap);mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=2;scene.add(mesh);
  const mats=[];for(let i=0;i<cap;i++)mats.push(new THREE.Matrix4());
  return {cap,head:0,n:0,mesh,mats};
}
const _decBul=_makeDecalPool(64,FX_TEX.bullet);
const _decScr=_makeDecalPool(24,FX_TEX.scorch);
const _decUp=new V3(0,0,1),_decN=new V3(),_decSpin=new THREE.Quaternion();

function spawnDecal(kind,pos,normal,size){
  const P_=kind==='scorch'?_decScr:_decBul;
  const idx=P_.head;P_.head=(P_.head+1)%P_.cap;if(P_.n<P_.cap)P_.n++;
  _decN.set(normal[0],normal[1],normal[2]).normalize();
  _fxP.set(pos[0]+_decN.x*.028,pos[1]+_decN.y*.028,pos[2]+_decN.z*.028);
  _fxQ.setFromUnitVectors(_decUp,_decN);
  _decSpin.setFromAxisAngle(_decN,rnd(0,6.283));
  _fxQ.premultiply(_decSpin);
  _fxS.set(size,size,1);
  P_.mats[idx].compose(_fxP,_fxQ,_fxS);
  P_.mesh.setMatrixAt(idx,P_.mats[idx]);
  P_.mesh.count=P_.n;P_.mesh.instanceMatrix.needsUpdate=true;
}

/* ---------- pooled shock rings (20) & blast core flashes (12) & pulse domes (8) ---------- */
const _fxRingGeo=new THREE.RingGeometry(.68,1,28);_fxRingGeo.rotateX(-Math.PI/2);_fxRingGeo.userData.shared=true;
const _fxPerimGeo=new THREE.RingGeometry(.94,1,48);_fxPerimGeo.rotateX(-Math.PI/2);_fxPerimGeo.userData.shared=true;
const _fxFlashGeo=new THREE.SphereGeometry(1,14,10);_fxFlashGeo.userData.shared=true;
const _fxDomeGeo=new THREE.SphereGeometry(1,22,12);_fxDomeGeo.userData.shared=true;

const _shRings=[];
for(let i=0;i<20;i++){
  const mat=new THREE.MeshBasicMaterial({color:0xffb04a,transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const m=new THREE.Mesh(_fxRingGeo,mat);m.visible=false;scene.add(m);
  _shRings.push({m,mat,on:false,t:0,l:.35,r0:.3,r1:5});
}
const _blFlashes=[];
for(let i=0;i<12;i++){
  const mat=new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const m=new THREE.Mesh(_fxFlashGeo,mat);m.visible=false;scene.add(m);
  _blFlashes.push({m,mat,on:false,t:0,l:.22,r:4});
}
const _pulseDomes=[];
for(let i=0;i<8;i++){
  const g=new THREE.Group();
  const dMat=new THREE.MeshBasicMaterial({color:0x19c2b0,transparent:true,opacity:0,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const rMat=new THREE.MeshBasicMaterial({color:0x7fffe8,transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const dm=new THREE.Mesh(_fxDomeGeo,dMat),eq=new THREE.Mesh(_fxRingGeo,rMat),gr=new THREE.Mesh(_fxRingGeo,rMat);
  eq.scale.setScalar(1.02);g.add(dm);g.add(eq);g.add(gr);g.visible=false;scene.add(g);
  _pulseDomes.push({g,dMat,rMat,dm,eq,gr,on:false,t:0,l:.85,r:32});
}

function spawnShockRing(p,col,r,life){
  let q=_shRings.find(x=>!x.on)||_shRings[0];
  q.on=true;q.t=0;q.l=life||.34;q.r0=Math.max(.3,r*.14);q.r1=r;
  q.mat.color.setHex(col!==undefined?col:0xffb04a);q.mat.opacity=.88;
  const gy=groundAt(p[0],p[2],p[1]+1.5,.2);
  q.m.position.set(p[0],Math.abs(p[1]-gy)<2.2?gy+.08:p[1],p[2]);
  q.m.scale.setScalar(q.r0);q.m.visible=true;
}
function spawnPulseWave(p,col,maxR){
  let q=_pulseDomes.find(x=>!x.on)||_pulseDomes[0];
  q.on=true;q.t=0;q.l=.85;q.r=maxR||32;
  q.dMat.color.setHex(col||0x19c2b0);q.rMat.color.setHex(col===0x4ad6ff?0x9ff3ff:col===0xa86bff?0xd8b4ff:0x7fffe8);
  q.g.position.set(p[0],p[1],p[2]);
  const gy=groundAt(p[0],p[2],p[1]+2,.2);
  q.gr.position.y=gy-p[1]+.1;
  q.g.scale.setScalar(.8);q.g.visible=true;
}
function spawnGravPulse(p,r){
  const rad=r||6.5;
  spawnPulseWave(p,0xa86bff,rad);
  spawnShockRing(p,0xc89aff,rad,.48);
  const cnt=reducedMotion()?10:26;
  for(let i=0;i<cnt;i++){
    const a=Math.random()*Math.PI*2,d=rad*rnd(.25,.95),y=rnd(-.4,2.2);
    const sx=p[0]+Math.cos(a)*d,sy=p[1]+y,sz=p[2]+Math.sin(a)*d;
    spawnPart({x:sx,y:sy,z:sz,vx:-Math.cos(a)*d*1.6,vy:-y*.8+rnd(-.6,.6),vz:-Math.sin(a)*d*1.6,g:0,dr:2.4,
      s0:.42,s1:.06,col:i%2?0xd8b4ff:0x8c52ff,life:rnd(.32,.55),a:.9,tile:2,add:true});
  }
}

/* ---------- core effect emitters: burst, blast, impact, flame, powers ---------- */
function spawnBurst(p,col,n,spd,life){
  const rm=reducedMotion(),cnt=rm?Math.max(1,Math.ceil(n*.35)):n;
  _fxTmpCol.setHex(col!==undefined?col:0xffffff);
  const lum=_fxTmpCol.r*.3+_fxTmpCol.g*.59+_fxTmpCol.b*.11;
  const bright=lum>.45&&col!==0x555555&&col!==0x999999&&col!==0x9a8f80;
  for(let i=0;i<cnt;i++){
    const tile=bright?(i%3===0?3:1):(i%2?4:0);
    spawnPart({x:p[0],y:p[1],z:p[2],vx:rnd(-1,1)*spd,vy:rnd(-.2,1.2)*spd,vz:rnd(-1,1)*spd,g:bright?14:16,dr:bright?.8:1.4,
      s0:bright?.34:.32,s1:bright?.06:.52,sx:tile===3?2.2:1,sy:1,col,life:life*rnd(.6,1),a:bright?.9:.65,tile,add:bright});
  }
}

// Blasts: flash, fireball, wispy smoke, shock ring, debris, and scorch mark, sized to r.
// Keeps core flash & fireball <= 0.34s so enemies are never obscured > 1/3 second.
function spawnBlast(p,r){
  const rm=reducedMotion(),sc=Math.max(1.2,r||3.5);
  // 1. Core flash sphere (brief, <= 0.2s)
  const fl=_blFlashes.find(x=>!x.on)||_blFlashes[0];
  fl.on=true;fl.t=0;fl.l=.2;fl.r=sc*.62;fl.m.position.set(p[0],p[1],p[2]);fl.m.scale.setScalar(.25);fl.mat.opacity=rm?.5:.92;fl.m.visible=true;
  // 2. Central bright starburst flash sprite
  spawnPart({x:p[0],y:p[1],z:p[2],g:0,s0:sc*.7,s1:sc*1.5,col:0xfff2c2,life:.16,a:rm?.6:.95,tile:6,add:true});
  // 3. Fireball tongues (fade out by ~0.32s so never hides foes)
  const fn=rm?4:10;
  for(let i=0;i<fn;i++){
    const a=rnd(0,6.283),sp=rnd(.6,2.2)*sc;
    spawnPart({x:p[0]+rnd(-.3,.3)*sc,y:p[1]+rnd(-.15,.3)*sc,z:p[2]+rnd(-.3,.3)*sc,
      vx:Math.cos(a)*sp,vy:rnd(.4,2.4)*sc*.55,vz:Math.sin(a)*sp,g:-2,dr:3.5,
      s0:sc*.42,s1:sc*.88,col:i%2?0xff7a22:0xffc844,life:rnd(.22,.33),a:.9,tile:2,add:true});
  }
  // 4. Wispy rising smoke (low alpha so sightlines stay readable)
  const sn=rm?3:8;
  for(let i=0;i<sn;i++){
    const a=rnd(0,6.283),sp=rnd(.4,1.3)*sc;
    spawnPart({x:p[0]+rnd(-.25,.25)*sc,y:p[1]+.2,z:p[2]+rnd(-.25,.25)*sc,
      vx:Math.cos(a)*sp,vy:rnd(1.5,3.5)+sc*.3,vz:Math.sin(a)*sp,g:-1.2,dr:2.2,
      s0:sc*.38,s1:sc*1.05,col:0x3c3a38,life:rnd(.55,.95),a:.34,tile:0,add:false,fi:.18});
  }
  // 5. Shockwave ring
  spawnShockRing(p,0xffa840,sc*1.65,.32);
  // 6. Debris shards + hot sparks
  const dn=rm?4:12;
  for(let i=0;i<dn;i++){
    const a=rnd(0,6.283),sp=rnd(3.5,9.5)+sc*1.1;
    spawnPart({x:p[0],y:p[1]+.15,z:p[2],vx:Math.cos(a)*sp,vy:rnd(3,9)+sc*.6,vz:Math.sin(a)*sp,g:22,dr:.3,
      s0:.22+sc*.02,s1:.06,vr:rnd(-12,12),col:i%3?0x2b2826:0xffa030,life:rnd(.4,.8),a:.9,tile:i%3?4:3,sx:i%3?1:2.2,add:i%3===0});
  }
  // 7. Scorch mark on nearest floor below blast
  const gy=groundAt(p[0],p[2],p[1]+1.2,.2);
  if(Math.abs(p[1]-gy)<sc*1.2)spawnDecal('scorch',[p[0],gy,p[2]],[0,1,0],clamp(sc*1.4,1.2,7.5));
}

// Surface-matched bullet / hit impacts (T10 surfaces: metal/corrugated -> sparks, planks/roof -> splinters, snow/ice -> crystals, else dust)
function _boxNormal(p,b){
  if(!b)return [0,1,0];
  const d0=Math.abs(p[0]-b.min[0]),d1=Math.abs(p[0]-b.max[0]),d2=Math.abs(p[1]-b.min[1]),d3=Math.abs(p[1]-b.max[1]),d4=Math.abs(p[2]-b.min[2]),d5=Math.abs(p[2]-b.max[2]);
  const m=Math.min(d0,d1,d2,d3,d4,d5);
  return m===d0?[-1,0,0]:m===d1?[1,0,0]:m===d2?[0,-1,0]:m===d3?[0,1,0]:m===d4?[0,0,-1]:[0,0,1];
}
function _surfaceOf(b){
  if(!b)return 'stone';
  if(b.surf)return b.surf;
  if(typeof TRUNK!=='undefined'&&b.col===TRUNK)return 'planks';
  if(TH&&TH.surf){if(b.max[1]<=.15)return TH.surf.floor;if(b.max[1]>=4)return TH.surf.wall;return TH.surf.cover}
  return 'stone';
}
function spawnImpact(pos,box,dir,isMetalTarget){
  const rm=reducedMotion();
  const n=box?_boxNormal(pos,box):(dir?[-dir[0],-dir[1],-dir[2]]:[0,1,0]);
  const sf=isMetalTarget?'metal':_surfaceOf(box);
  const bcol=box&&box.col!==undefined?box.col:0x9a8f80;
  if(box&&!box.sky&&sf!=='snow'&&sf!=='grass'&&sf!=='sand')spawnDecal('bullet',pos,n,sf==='metal'||sf==='corrugated'?.22:.28);
  if(sf==='metal'||sf==='corrugated'){
    // Hot metallic sparks
    const cnt=rm?3:8;
    spawnPart({x:pos[0]+n[0]*.06,y:pos[1]+n[1]*.06,z:pos[2]+n[2]*.06,g:0,s0:.45,s1:.06,col:0xfff0b0,life:.12,tile:6,add:true});
    for(let i=0;i<cnt;i++){
      const sp=rnd(3.5,8.5);
      spawnPart({x:pos[0],y:pos[1],z:pos[2],vx:n[0]*sp+rnd(-2.8,2.8),vy:n[1]*sp+rnd(.5,3.5),vz:n[2]*sp+rnd(-2.8,2.8),g:18,dr:.4,
        s0:.24,s1:.04,sx:.45,sy:2.2,col:i%2?0xffb83a:0xfff2b0,life:rnd(.2,.42),a:.95,tile:3,add:true});
    }
  }else if(sf==='planks'||sf==='roof'){
    // Wood splinters + fine sawdust
    const cnt=rm?3:7;
    for(let i=0;i<cnt;i++){
      const sp=rnd(2.2,5.5);
      spawnPart({x:pos[0],y:pos[1],z:pos[2],vx:n[0]*sp+rnd(-2,2),vy:n[1]*sp+rnd(.8,3),vz:n[2]*sp+rnd(-2,2),g:18,vr:rnd(-14,14),
        s0:.24,s1:.08,sx:.45,sy:1.9,col:i%2?0xb88652:0x7a502c,life:rnd(.3,.55),a:.92,tile:4,add:false});
    }
    spawnPart({x:pos[0]+n[0]*.1,y:pos[1]+n[1]*.1,z:pos[2]+n[2]*.1,vx:n[0]*1.2,vy:.6,vz:n[2]*1.2,g:1,dr:3,s0:.35,s1:.8,col:0xc8ad82,life:.42,a:.45,tile:0,add:false});
  }else if(sf==='snow'||sf==='ice'){
    const cnt=rm?3:6;
    for(let i=0;i<cnt;i++){
      const sp=rnd(1.8,4.8);
      spawnPart({x:pos[0],y:pos[1],z:pos[2],vx:n[0]*sp+rnd(-1.6,1.6),vy:n[1]*sp+rnd(.6,2.8),vz:n[2]*sp+rnd(-1.6,1.6),g:14,dr:1.5,
        s0:.28,s1:sf==='ice'?.08:.65,col:sf==='ice'?0xbfe8ff:0xf2f8ff,life:rnd(.3,.55),a:.72,tile:sf==='ice'&&i%2?4:0,add:false});
    }
  }else if(sf==='grass'||sf==='moss'){
    const cnt=rm?3:6;
    for(let i=0;i<cnt;i++){
      const sp=rnd(1.8,4.6);
      spawnPart({x:pos[0],y:pos[1],z:pos[2],vx:n[0]*sp+rnd(-1.8,1.8),vy:n[1]*sp+rnd(1,3.2),vz:n[2]*sp+rnd(-1.8,1.8),g:18,vr:rnd(-10,10),
        s0:.22,s1:.12,col:i%2?0x4f6b2a:0x6e5438,life:rnd(.28,.5),a:.85,tile:i%2?4:0,add:false});
    }
  }else{
    // Stone / sand / concrete / brick / asphalt / plaster: dust puff + chips
    const cnt=rm?2:5;
    for(let i=0;i<cnt;i++){
      const sp=rnd(1.2,3.4);
      spawnPart({x:pos[0]+n[0]*.08,y:pos[1]+n[1]*.08,z:pos[2]+n[2]*.08,vx:n[0]*sp+rnd(-1.2,1.2),vy:n[1]*sp+rnd(.4,1.8),vz:n[2]*sp+rnd(-1.2,1.2),g:2,dr:2.6,
        s0:.34,s1:.95,col:bcol,life:rnd(.35,.6),a:.52,tile:0,add:false});
    }
    if(!rm)for(let i=0;i<3;i++){
      const sp=rnd(2.8,6);
      spawnPart({x:pos[0],y:pos[1],z:pos[2],vx:n[0]*sp+rnd(-2,2),vy:n[1]*sp+rnd(.6,3),vz:n[2]*sp+rnd(-2,2),g:20,vr:rnd(-12,12),
        s0:.16,s1:.05,col:bcol,life:rnd(.25,.45),a:.88,tile:4,add:false});
    }
  }
}

// World-space muzzle puff/flash at mz
function spawnMuzzleFlash(mz,kind,dir){
  const rm=reducedMotion(),d=dir||[0,0,-1];
  const col=kind==='titan_rail'?0x88f0ff:kind==='supp'?0xffe4aa:0xffcc66;
  const sc=kind==='titan_siege'||kind==='launcher'?1.15:kind==='shotgun'||kind==='titan_scatter'?.95:kind==='supp'?.3:.58;
  spawnPart({x:mz[0],y:mz[1],z:mz[2],vx:d[0]*1.5,vy:d[1]*1.5,vz:d[2]*1.5,g:0,s0:sc,s1:sc*.2,col,life:.07,a:rm?.5:.92,tile:6,add:true});
  if(!rm&&kind!=='titan_rail')spawnPart({x:mz[0]+d[0]*.2,y:mz[1]+d[1]*.2,z:mz[2]+d[2]*.2,vx:d[0]*2+rnd(-.4,.4),vy:.7,vz:d[2]*2+rnd(-.4,.4),g:-1,dr:3,s0:.25,s1:.7,col:0xc8c4be,life:.32,a:.26,tile:0,add:false});
}

// Real flames (fire wall & flame cannon)
function spawnFlame(p,sc,rise){
  const rm=reducedMotion(),s=sc||1,r=rise||3.2;
  spawnPart({x:p[0]+rnd(-.5,.5)*s,y:p[1]+.18,z:p[2]+rnd(-.5,.5)*s,vx:rnd(-.8,.8),vy:rnd(r*.7,r*1.25),vz:rnd(-.8,.8),g:-2.2,dr:1.4,
    s0:.65*s,s1:1.15*s,sx:.78,sy:1.35,rot:rnd(-.25,.25),vr:rnd(-1,1),col:Math.random()<.45?0xffcc38:0xff5a14,life:rnd(.32,.52),a:.88,tile:2,add:true,fi:.15});
  if(!rm&&Math.random()<.55)spawnPart({x:p[0]+rnd(-.4,.4)*s,y:p[1]+.35,z:p[2]+rnd(-.4,.4)*s,vx:rnd(-1.4,1.4),vy:rnd(r*1.1,r*1.8),vz:rnd(-1.4,1.4),g:2,dr:.8,
    s0:.16*s,s1:.04,col:0xffe470,life:rnd(.35,.65),a:.95,tile:3,add:true});
  if(!rm&&Math.random()<.3)spawnPart({x:p[0]+rnd(-.4,.4)*s,y:p[1]+.65*s,z:p[2]+rnd(-.4,.4)*s,vx:rnd(-.5,.5),vy:rnd(2.2,3.6),vz:rnd(-.5,.5),g:-.8,dr:1.5,
    s0:.55*s,s1:1.25*s,col:0x33302e,life:rnd(.55,.85),a:.26,tile:0,add:false,fi:.2});
}
function spawnFlameJet(mz,e,best,maxR){
  const rm=reducedMotion(),steps=rm?3:6,len=Math.min(best,maxR||18);
  const dx=(e[0]-mz[0])/(best||1),dy=(e[1]-mz[1])/(best||1),dz=(e[2]-mz[2])/(best||1);
  for(let i=0;i<steps;i++){
    const f=(i+.3+Math.random()*.6)/steps,d=f*len;
    const col=f<.25?0xfff0a0:f<.62?0xff9422:0xe83b12;
    spawnPart({x:mz[0]+dx*d,y:mz[1]+dy*d,z:mz[2]+dz*d,vx:dx*9+rnd(-1,1),vy:dy*9+rnd(.4,2.2),vz:dz*9+rnd(-1,1),g:-1.8,dr:2.4,
      s0:.38+f*.55,s1:.75+f*1.1,sx:.85,sy:1.25,rot:rnd(-.4,.4),col,life:.22+f*.16,a:.86,tile:2,add:true,fi:.12});
  }
}

function spawnPhaseShimmer(p,n){
  const cnt=reducedMotion()?3:(n||8);
  for(let i=0;i<cnt;i++)spawnPart({x:p[0]+rnd(-.5,.5),y:p[1]+rnd(.2,1.8),z:p[2]+rnd(-.5,.5),vx:rnd(-1.5,1.5),vy:rnd(.5,2.5),vz:rnd(-1.5,1.5),g:-1,dr:2,
    s0:.45,s1:.1,col:i%2?0xb866ff:0x6ef2ff,life:rnd(.3,.55),a:.82,tile:i%2?6:1,add:true});
}

/* ---------- 3D models for thrown & fired projectiles (cached, shared geometry) ---------- */
const _projGeos={};
const _projMat=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
const _projGlowMat=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true});
const _projToneMat={};
function _pMat(glow){
  if(glow)return _projGlowMat;
  const st=S.style|0;
  if(_projToneMat[st])return _projToneMat[st];
  return _projToneMat[st]=st===1?new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:TOONG}):_projMat;
}
function _buildProjData(type){
  if(_projGeos[type])return _projGeos[type];
  const solid=[],glow=[];
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),sc=new V3(1,1,1),ps=new V3();
  const push=(arr,g,x,y,z,col,rx,ry,rz)=>{
    ps.set(x||0,y||0,z||0);eu.set(rx||0,ry||0,rz||0);q.setFromEuler(eu);m4.compose(ps,q,sc);
    arr.push({geo:g,mat:m4.clone(),col});
  };
  const bx=(a,w,h,d,x,y,z,c,rx,ry,rz)=>push(a,new THREE.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz);
  const cy=(a,rt,rb,h,sg,x,y,z,c,rx,ry,rz)=>push(a,new THREE.CylinderGeometry(rt,rb,h,sg||10),x,y,z,c,rx,ry,rz);
  const sp=(a,r,x,y,z,c)=>push(a,new THREE.SphereGeometry(r,10,8),x,y,z,c);

  if(type==='frag'){
    // Olive pineapple frag grenade + dark spoon lever + brass safety ring
    cy(solid,.10,.12,.14,8,0,.05,0,0x4c682b);cy(solid,.12,.09,.12,8,0,-.07,0,0x3f5724);
    cy(solid,.13,.13,.04,8,0,0,0,0x2e401a); // ribbed belt
    cy(solid,.045,.055,.07,8,0,.15,0,0x2a2f34); // fuse cap
    bx(solid,.035,.18,.04,.095,.05,0,0x22262a,0,0,-.22); // spoon lever
    cy(glow,.05,.05,.018,10,-.07,.16,0,0xe8c547,Math.PI/2,0,0); // safety pin ring
  }else if(type==='smoke'){
    // Tall smoke canister with teal band & top vents
    cy(solid,.095,.095,.32,10,0,0,0,0xc8cdd2);
    cy(solid,.102,.102,.07,10,0,.02,0,0x19c2b0);
    cy(solid,.08,.095,.05,10,0,.18,0,0x343a40);cy(solid,.095,.08,.04,10,0,-.18,0,0x343a40);
  }else if(type==='flash'){
    // Stun flashbang: fluted hex canister with bright yellow hazard stripe & emitter ports
    cy(solid,.085,.085,.3,6,0,0,0,0xdce0e4);
    cy(glow,.092,.092,.06,6,0,0,0,0xffe23a);
    cy(solid,.095,.095,.045,6,0,.14,0,0x252a30);cy(solid,.095,.095,.045,6,0,-.14,0,0x252a30);
    bx(solid,.03,.14,.03,.085,.04,0,0x252a30);
  }else if(type==='emp'){
    // Faceted EMP orb with glowing cyan equator & 4 prongs
    sp(solid,.14,0,0,0,0x253240);
    cy(glow,.165,.165,.045,12,0,0,0,0x4ad6ff);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;bx(solid,.05,.05,.08,Math.cos(a)*.14,0,Math.sin(a)*.14,0x8ea4b8,0,a,0)}
    sp(glow,.055,0,.15,0,0x9ff3ff);
  }else if(type==='grav'){
    // Gravity singularity orb with crossed violet rings and glowing core
    sp(solid,.13,0,0,0,0x241e36);
    cy(glow,.175,.175,.032,12,0,0,0,0xa86bff);
    cy(glow,.175,.175,.032,12,0,0,0,0xd8b4ff,Math.PI/2,0,0);
    sp(glow,.06,0,.14,0,0xd8b4ff);
  }else if(type==='mine'){
    // Octagonal arc mine disc + 3 stabilizing prongs + glowing cyan proximity dome
    cy(solid,.28,.32,.11,8,0,.05,0,0x2d353c);
    cy(solid,.20,.24,.05,8,0,.12,0,0x4a555e);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;bx(solid,.07,.06,.16,Math.cos(a)*.3,0.04,Math.sin(a)*.3,0x1d2328,0,-a,0)}
    sp(glow,.11,0,.14,0,0x7fe8ff);
  }else if(type==='arrow'){
    // Slender shaft + steel broadhead + 3 bright fletching vanes (+Z forward for lookAt)
    cy(solid,.016,.016,.95,6,0,0,0,0xcbb894,Math.PI/2,0,0);
    cy(solid,.002,.055,.16,4,0,0,.54,0xd8e0e6,Math.PI/2,0,0);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;bx(glow,.008,.075,.18,Math.cos(a)*.03,Math.sin(a)*.03,-.38,0xff6a1a,0,0,a)}
  }else if(type==='spear'){
    // Long metallic lance + flanged broadhead + orange grip collar + tail fins
    cy(solid,.028,.024,1.55,8,0,0,0,0x98a4ae,Math.PI/2,0,0);
    cy(solid,.004,.095,.36,4,0,0,.92,0xdce4ea,Math.PI/2,0,0);
    cy(glow,.042,.042,.18,8,0,0,.22,0xff7a2e,Math.PI/2,0,0);
    bx(solid,.12,.016,.24,0,0,-.66,0x2c343c);bx(solid,.016,.12,.24,0,0,-.66,0x2c343c);
  }else if(type==='harpoon'){
    // Barbed heavy harpoon bolt + orange collar + rear eye
    cy(solid,.032,.028,1.05,8,0,0,0,0x7e8a94,Math.PI/2,0,0);
    cy(solid,.005,.085,.28,4,0,0,.64,0xd4dde4,Math.PI/2,0,0);
    bx(solid,.22,.022,.16,0,0,.42,0xc2ccd4,0,0,0); // swept barb crossbar
    cy(glow,.048,.048,.14,8,0,0,.18,0xff9a4a,Math.PI/2,0,0);
    cy(solid,.05,.05,.03,8,0,0,-.52,0x2a3036,0,0,Math.PI/2);
  }else if(type==='chain'){
    // Heavy chain-gun grapple bolas head + amber core
    cy(solid,.08,.06,.38,8,0,0,0,0x454e56,Math.PI/2,0,0);
    cy(solid,.01,.095,.18,6,0,0,.26,0xcad2d8,Math.PI/2,0,0);
    cy(glow,.092,.092,.06,8,0,0,-.04,0xffb03a,Math.PI/2,0,0);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;bx(solid,.03,.09,.12,Math.cos(a)*.09,Math.sin(a)*.09,-.16,0x252a30,0,0,a)}
  }else if(type==='pulse'){
    // Sleek glowing teal pulse blade kunai
    cy(solid,.004,.075,.34,4,0,0,.18,0x2c3840,Math.PI/2,0,0);
    cy(glow,.055,.055,.16,6,0,0,-.05,0x19c2b0,Math.PI/2,0,0);
    bx(solid,.16,.02,.08,0,0,.02,0x3a4852);
    cy(glow,.05,.05,.02,8,0,0,-.22,0x7fffe8,Math.PI/2,0,0);
  }else if(type==='wave'){
    // Curved glowing cyan electric arc blade wave
    for(let k=-2;k<=2;k++){
      const x=k*.58,z=-Math.abs(k)*.18;
      bx(glow,.64,.42-Math.abs(k)*.05,.18,x,.24,z,k===0?0xd8fbff:0x4ad6ff,0,k*-.22,0);
    }
    bx(solid,2.8,.12,.22,0,.06,-.15,0x2298c8);
  }else if(type==='bomb'){
    // Cluster submunition bomblet
    sp(solid,.14,0,0,0,0x3a4d5c);
    cy(glow,.16,.16,.04,8,0,0,0,0x9fe0ff);
    bx(solid,.24,.02,.12,0,.12,0,0x26323c);bx(solid,.12,.02,.24,0,.12,0,0x26323c);
  }else if(type==='firebolt'){
    // Glowing ember fireball core + swept magma fins (+Z forward for lookAt)
    sp(solid,.09,0,0,.04,0x3a1408);
    sp(glow,.14,0,0,.05,0xff6a1a);
    cy(glow,.02,.12,.36,6,0,0,-.14,0xffa838,Math.PI/2,0,0);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;bx(glow,.025,.12,.22,Math.cos(a)*.06,Math.sin(a)*.06,-.08,0xffd066,0,0,a)}
  }else if(type==='frostbolt'){
    // Faceted crystalline ice lance + cyan halo shards (+Z forward for lookAt)
    cy(solid,.006,.09,.44,6,0,0,.10,0xa8e8ff,Math.PI/2,0,0);
    cy(glow,.01,.12,.50,6,0,0,.06,0x5ee8ff,Math.PI/2,0,0);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;bx(glow,.02,.11,.20,Math.cos(a)*.07,Math.sin(a)*.07,-.10,0xd8fbff,0,0,a)}
  }else if(type==='grenade'){
    // Stubby 40mm olive/gold grenade launcher shell (+Z forward for lookAt)
    cy(solid,.095,.095,.22,10,0,0,-.02,0x485c2a,Math.PI/2,0,0);
    cy(solid,.02,.095,.14,10,0,0,.16,0xd8a83c,Math.PI/2,0,0);
    cy(glow,.098,.098,.03,10,0,0,.06,0xffa838,Math.PI/2,0,0);
  }else if(type==='bolt'){
    // Compact dark steel crossbow bolt with broadhead & orange fletching
    cy(solid,.015,.015,.64,6,0,0,0,0x2a3238,Math.PI/2,0,0);
    cy(solid,.002,.048,.14,4,0,0,.38,0xdce4ea,Math.PI/2,0,0);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;bx(glow,.007,.055,.14,Math.cos(a)*.024,Math.sin(a)*.024,-.24,0xff7a2e,0,0,a)}
  }else if(type==='pmine'){
    // Compact sticky proximity mine puck with amber sensor ring & core
    cy(solid,.18,.21,.08,6,0,.04,0,0x2a3238);
    cy(glow,.14,.14,.03,6,0,.09,0,0xff942e);
    sp(glow,.065,0,.10,0,0xffd066);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;bx(solid,.045,.045,.11,Math.cos(a)*.19,.03,Math.sin(a)*.19,0x1d2328,0,-a,0)}
  }else if(type==='ac20'){
    // 30mm autocannon shell with bright amber-gold tracer tail (+Z forward for lookAt)
    cy(solid,.048,.052,.28,8,0,0,.06,0x3a4046,Math.PI/2,0,0);
    cy(glow,.012,.048,.16,8,0,0,.26,0xffe07a,Math.PI/2,0,0);
    cy(glow,.036,.042,.26,8,0,0,-.18,0xff9838,Math.PI/2,0,0);
  }else if(type==='hmg'){
    // High-velocity 12.7mm heavy MG tracer slug (+Z forward for lookAt)
    cy(glow,.024,.03,.42,6,0,0,0,0xffdc78,Math.PI/2,0,0);
    cy(glow,.008,.024,.1,6,0,0,.24,0xfff6cc,Math.PI/2,0,0);
  }else if(type==='wbolt'){
    // Skywraith rift plasma bolt: bright cyan lance core + magenta swept fins (+Z forward for lookAt)
    cy(glow,.01,.08,.48,6,0,0,.06,0x48f0ff,Math.PI/2,0,0);
    sp(glow,.09,0,0,.04,0xffffff);
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3;bx(glow,.024,.13,.24,Math.cos(a)*.07,Math.sin(a)*.07,-.10,0xff42b8,0,0,a)}
  }else{
    // rocket / bazooka / cluster / shell
    const big=type==='cluster'||type==='shell',scR=type==='bazooka'?.82:big?1.18:1;
    const bodyCol=type==='shell'?0xb89638:type==='cluster'?0x3d5a7a:0x3c444a;
    const tipCol=type==='shell'?0xe8c547:type==='cluster'?0x9fe0ff:0xff7a2e;
    cy(solid,.11*scR,.11*scR,.52*scR,10,0,0,0,bodyCol,Math.PI/2,0,0);
    cy(solid,.01,.11*scR,.24*scR,10,0,0,.38*scR,tipCol,Math.PI/2,0,0);
    cy(glow,.075*scR,.095*scR,.08*scR,8,0,0,-.30*scR,type==='cluster'?0x9fe0ff:0xffc84a,Math.PI/2,0,0);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;bx(solid,.02*scR,.16*scR,.18*scR,Math.cos(a)*.12*scR,Math.sin(a)*.12*scR,-.22*scR,0x22272c,0,0,a)}
  }
  const sGeo=solid.length?mergeGeos(solid):null,gGeo=glow.length?mergeGeos(glow):null;
  for(const it of solid)it.geo.dispose();for(const it of glow)it.geo.dispose();
  if(sGeo)sGeo.userData.shared=true;if(gGeo)gGeo.userData.shared=true;
  return _projGeos[type]={sGeo,gGeo};
}

function makeProjMesh(type){
  const d=_buildProjData(type);
  const g=new THREE.Group();
  if(d.sGeo)g.add(new THREE.Mesh(d.sGeo,_pMat(false)));
  if(d.gGeo)g.add(new THREE.Mesh(d.gGeo,_pMat(true)));
  return g;
}

/* ---------- 3D grapple cable + hook ---------- */
const _grapGrp=new THREE.Group();
const _grapCylGeo=new THREE.CylinderGeometry(.024,.024,1,6);_grapCylGeo.userData.shared=true;
const _grapCable=new THREE.Mesh(_grapCylGeo,new THREE.MeshLambertMaterial({color:0x22282d}));
const _grapHook=(()=>{
  const arr=[];const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),ps=new V3(),sc=new V3(1,1,1);
  const put=(g,x,y,z,col,rx,ry,rz)=>{ps.set(x,y,z);eu.set(rx||0,ry||0,rz||0);q.setFromEuler(eu);m4.compose(ps,q,sc);arr.push({geo:g,mat:m4.clone(),col})};
  put(new THREE.CylinderGeometry(.06,.04,.22,8),0,0,0,0x48525a,Math.PI/2);
  put(new THREE.CylinderGeometry(.075,.075,.06,8),0,0,-.06,0xff7a2e,Math.PI/2);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;put(new THREE.BoxGeometry(.035,.18,.045),Math.cos(a)*.09,Math.sin(a)*.09,.04,0xcad2d8,.45,0,a-Math.PI/2)}
  const g=mergeGeos(arr);for(const it of arr)it.geo.dispose();g.userData.shared=true;
  return new THREE.Mesh(g,_projMat);
})();
_grapGrp.add(_grapCable);_grapGrp.add(_grapHook);_grapGrp.visible=false;scene.add(_grapGrp);
const _upY=new V3(0,1,0),_gpA=new V3(),_gpB=new V3(),_gpD=new V3();
let _wasGrap=false;

/* ---------- 3D chain links & harpoon line visuals for ties.js ---------- */
const _chainLinkGeo=(()=>{
  const arr=[];const m4=new THREE.Matrix4();
  const add=(w,h,d,x,y,z)=>{m4.makeTranslation(x,y,z);arr.push({geo:new THREE.BoxGeometry(w,h,d),mat:m4.clone(),col:0xbac4cc})};
  add(.038,.26,.038,-.06,0,0);add(.038,.26,.038,.06,0,0);
  add(.16,.042,.042,0,.12,0);add(.16,.042,.042,0,-.12,0);
  const g=mergeGeos(arr);for(const it of arr)it.geo.dispose();g.userData.shared=true;return g;
})();
const _anchorGeo=(()=>{
  const arr=[];const m4=new THREE.Matrix4();
  m4.makeTranslation(0,.18,0);arr.push({geo:new THREE.CylinderGeometry(.14,.22,.36,8),mat:m4.clone(),col:0x363e45});
  m4.makeTranslation(0,.38,0);arr.push({geo:new THREE.CylinderGeometry(.16,.16,.07,8),mat:m4.clone(),col:0xffb03a});
  const g=mergeGeos(arr);for(const it of arr)it.geo.dispose();g.userData.shared=true;return g;
})();
const _harpCableMat=new THREE.MeshBasicMaterial({color:0xff9a4a});
const _chainMat=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});

function makeTieVisual(k){
  const g=new THREE.Group();
  if(k==='chain'){
    const anc=new THREE.Mesh(_anchorGeo,_chainMat);g.add(anc);
    const links=[];
    for(let i=0;i<11;i++){const l=new THREE.Mesh(_chainLinkGeo,_chainMat);g.add(l);links.push(l)}
    g.userData={k,anc,links};
  }else{
    const cable=new THREE.Mesh(_grapCylGeo,_harpCableMat);
    const head=makeProjMesh('harpoon');
    g.add(cable);g.add(head);
    g.userData={k,cable,head};
  }
  scene.add(g);return g;
}
const _tieDir=new V3(),_tieQ=new THREE.Quaternion(),_tieTw=new THREE.Quaternion().setFromAxisAngle(_upY,Math.PI/2);
function updateTieVisual(g,a,b){
  if(!g)return;
  const u=g.userData;_gpA.set(a[0],a[1],a[2]);_gpB.set(b[0],b[1],b[2]);
  _gpD.subVectors(_gpB,_gpA);const L=_gpD.length()||.01;
  _tieDir.copy(_gpD).divideScalar(L);
  if(u.k==='chain'){
    u.anc.position.copy(_gpA);
    _tieQ.setFromUnitVectors(_upY,_tieDir);
    const sag=Math.min(.6,L*.08);
    for(let i=0;i<u.links.length;i++){
      const f=(i+.5)/u.links.length,l=u.links[i];
      l.position.lerpVectors(_gpA,_gpB,f);l.position.y-=Math.sin(f*Math.PI)*sag;
      l.quaternion.copy(_tieQ);if(i&1)l.quaternion.multiply(_tieTw);
      const step=L/u.links.length;l.scale.set(1,clamp(step/.22,.7,2.4),1);
    }
  }else{
    u.cable.position.lerpVectors(_gpA,_gpB,.5);
    u.cable.scale.set(1.1,L,1.1);
    u.cable.quaternion.setFromUnitVectors(_upY,_tieDir);
    u.head.position.copy(_gpB);u.head.lookAt(_gpA.x,_gpA.y,_gpA.z);
  }
}
function dropTieVisual(g){if(!g)return;scene.remove(g)}

/* ---------- world visuals: bomb, loot pedestals, storm, extraction, hill zone ---------- */
const _bombLedGeo=new THREE.SphereGeometry(.055,8,6);_bombLedGeo.userData.shared=true;
const _bombLedMat=new THREE.MeshBasicMaterial({color:0xff3b30});
const _bombHaloMat=new THREE.SpriteMaterial({map:SOFT,color:0xff3b30,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
let _bombBodyGeo=null;
function makeBombModel(){
  const g=new THREE.Group();
  if(!_bombBodyGeo){
    const body=[];const m4=new THREE.Matrix4();
    const add=(geo,x,y,z,col)=>{m4.makeTranslation(x,y,z);body.push({geo,mat:m4.clone(),col})};
    add(new THREE.BoxGeometry(.58,.2,.38),0,.1,0,0x272c30);
    add(new THREE.BoxGeometry(.52,.04,.32),0,.21,0,0x3a4248);
    add(new THREE.CylinderGeometry(.07,.07,.44,8).rotateZ(Math.PI/2),0,.13,.19,0x7c6a42);
    add(new THREE.CylinderGeometry(.07,.07,.44,8).rotateZ(Math.PI/2),0,.13,-.19,0x7c6a42);
    add(new THREE.BoxGeometry(.18,.03,.12),-.12,.235,0,0x19c2b0);
    add(new THREE.CylinderGeometry(.012,.012,.26,6),.22,.32,-.12,0x181c20);
    _bombBodyGeo=mergeGeos(body);for(const it of body)it.geo.dispose();_bombBodyGeo.userData.shared=true;
  }
  g.add(new THREE.Mesh(_bombBodyGeo,_projMat));
  const led=new THREE.Mesh(_bombLedGeo,_bombLedMat);led.position.set(.14,.25,0);g.add(led);
  const halo=new THREE.Sprite(_bombHaloMat);halo.position.set(.14,.28,0);halo.scale.set(.75,.75,1);g.add(halo);
  g.userData.led=led;g.userData.ledMat=_bombLedMat;g.userData.halo=halo;g.userData.haloMat=_bombHaloMat;g.userData.blinkT=0;
  return g;
}

// Shared geometries for loot pedestals & crates (zero GPU leak across matches)
const _lootRingGeo=new THREE.RingGeometry(.42,.56,22);_lootRingGeo.rotateX(-Math.PI/2);_lootRingGeo.userData.shared=true;
const _lootBeamGeo=new THREE.CylinderGeometry(.06,.16,1,10,1,true);_lootBeamGeo.translate(0,.5,0);_lootBeamGeo.userData.shared=true;
const _lootHaloGeo=new THREE.TorusGeometry(.52,.03,6,20);_lootHaloGeo.rotateX(Math.PI/2);_lootHaloGeo.userData.shared=true;
const _lootCoreGeo=new THREE.OctahedronGeometry(.32,0);_lootCoreGeo.userData.shared=true;
const _lootCageGeo=new THREE.OctahedronGeometry(.42,0);_lootCageGeo.userData.shared=true;
const _lootMats={};
function _lMat(k,col,op,add){
  const key=k+'|'+col;if(_lootMats[key])return _lootMats[key];
  return _lootMats[key]=new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,side:THREE.DoubleSide,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
}
function addLootRarityFX(g,kind,tier){
  const col=kind==='med'?0x2ecc71:kind==='ammo'?0xffc23a:new THREE.Color(RAR[tier][1]).getHex();
  const t=kind==='med'||kind==='ammo'?0:(tier|0);
  const bh=kind==='med'||kind==='ammo'?1.8:2.2+t*.85;
  const bw=kind==='med'||kind==='ammo'?.75:.75+t*.18;
  // Ground rarity ring
  const ring=new THREE.Mesh(_lootRingGeo,_lMat('r',col,.75,true));ring.position.y=-.64;ring.scale.setScalar(.85+t*.14);g.add(ring);
  // Light pillar sized by rarity
  const beam=new THREE.Mesh(_lootBeamGeo,_lMat('b',col,.32+t*.07,true));beam.position.y=-.64;beam.scale.set(bw,bh,bw);g.add(beam);
  // Epic+ (tier >= 3): orbiting halo ring
  if(t>=3){
    const halo=new THREE.Mesh(_lootHaloGeo,_lMat('h',col,.85,true));halo.position.y=.1;g.add(halo);
    g.userData.halo=halo;
  }
  g.userData.lootCol=col;g.userData.lootTier=t;
}

function upgradeStormMesh(){
  if(typeof STORM==='undefined'||!STORM.mesh||STORM.mesh.userData.up)return;
  STORM.mesh.userData.up=1;
  STORM.mesh.material.map=FX_TEX.storm;STORM.mesh.material.opacity=.55;STORM.mesh.material.color.setHex(0xffffff);
  STORM.mesh.material.blending=THREE.AdditiveBlending;STORM.mesh.material.needsUpdate=true;
  const ring=new THREE.Mesh(_fxPerimGeo,new THREE.MeshBasicMaterial({color:0xd070ff,transparent:true,opacity:.85,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  ring.position.y=-29.85;ring.scale.setScalar(1.005);STORM.mesh.add(ring);
}
function upgradeExtMesh(){
  if(typeof EXT==='undefined'||!EXT.mesh||EXT.mesh.userData.up)return;
  EXT.mesh.userData.up=1;
  EXT.mesh.material.map=FX_TEX.zone;EXT.mesh.material.opacity=.42;EXT.mesh.material.color.setHex(0x3aff8a);
  EXT.mesh.material.blending=THREE.AdditiveBlending;EXT.mesh.material.needsUpdate=true;
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.55,.85,60,12,1,true),new THREE.MeshBasicMaterial({color:0x9effc4,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  EXT.mesh.add(core);
  const ring=new THREE.Mesh(_fxPerimGeo,new THREE.MeshBasicMaterial({color:0x3aff8a,transparent:true,opacity:.9,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  ring.position.y=-29.85;ring.scale.setScalar(6);EXT.mesh.add(ring);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.7,.35,12),new THREE.MeshLambertMaterial({color:0x24342c}));
  pad.position.y=-29.82;EXT.mesh.add(pad);
  EXT.mesh.userData.core=core;EXT.mesh.userData.ring=ring;
}
function upgradeZoneMesh(){
  if(typeof ZONE==='undefined'||!ZONE.mesh||ZONE.mesh.userData.up)return;
  ZONE.mesh.userData.up=1;
  ZONE.mesh.material.map=FX_TEX.zone;ZONE.mesh.material.opacity=.44;ZONE.mesh.material.blending=THREE.AdditiveBlending;ZONE.mesh.material.needsUpdate=true;
  const rMat=new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.88,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const ring=new THREE.Mesh(_fxPerimGeo,rMat);ring.position.y=-2.9;ring.scale.setScalar(8);ZONE.mesh.add(ring);
  const pGeo=new THREE.BoxGeometry(.22,2.2,.22);pGeo.userData.shared=true;
  const pylons=[];
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const pm=new THREE.Mesh(pGeo,rMat);pm.position.set(Math.cos(a)*7.9,-1.9,Math.sin(a)*7.9);ZONE.mesh.add(pm);pylons.push(pm)}
  ZONE.mesh.userData.rMat=rMat;
}

/* ---------- main per-frame effects update & reset ---------- */
let _fxClock=0,_silTick=0,_tbMoteT=0;
function updateEffects(dt,ts){
  _fxClock+=dt;
  _fxStyleU.value=S.style|0;
  const rm=reducedMotion();
  // Reduced motion: disable camera shake cleanly before updateCamera runs.
  if(rm&&typeof P!=='undefined')P.shake=0;

  _stepLayer(_fxNorm,dt*ts);
  _stepLayer(_fxAdd,dt*ts);
  _stepTracers(dt);
  _stepArcs(dt);
  _stepShells(dt);

  for(const q of _shRings){
    if(!q.on)continue;q.t+=dt;const k=clamp(q.t/q.l,0,1);
    q.m.scale.setScalar(q.r0+(q.r1-q.r0)*(1-(1-k)*(1-k)));
    q.mat.opacity=.88*(1-k);
    if(k>=1){q.on=false;q.m.visible=false}
  }
  for(const q of _blFlashes){
    if(!q.on)continue;q.t+=dt;const k=clamp(q.t/q.l,0,1);
    q.m.scale.setScalar(q.r*(.25+k*1.15));
    q.mat.opacity=(rm?.5:.92)*(1-k)*(1-k);
    if(k>=1){q.on=false;q.m.visible=false}
  }
  for(const q of _pulseDomes){
    if(!q.on)continue;q.t+=dt;const k=clamp(q.t/q.l,0,1);
    const s=1+k*q.r;q.dm.scale.setScalar(s);q.eq.scale.setScalar(s);q.gr.scale.setScalar(s);
    q.dMat.opacity=.22*(1-k);q.rMat.opacity=.85*(1-k);
    if(k>=1){q.on=false;q.g.visible=false}
  }

  // 3D grapple cable + hook + latch sparks
  if(typeof P!=='undefined'){
    if(typeof rope!=='undefined')rope.visible=false;
    if(P.grap&&typeof state!=='undefined'&&state==='play'){
      const s=camera.localToWorld(new V3(.24*(P.grap.side||1),-.26,-.56));
      _gpA.copy(s);_gpB.set(P.grap.pt[0],P.grap.pt[1],P.grap.pt[2]);
      _gpD.subVectors(_gpB,_gpA);const L=_gpD.length()||.01;
      _grapCable.position.lerpVectors(_gpA,_gpB,.5);
      _grapCable.scale.set(1,L,1);
      _grapCable.quaternion.setFromUnitVectors(_upY,_gpD.clone().divideScalar(L));
      _grapHook.position.copy(_gpB);_grapHook.lookAt(_gpA.x,_gpA.y,_gpA.z);
      _grapGrp.visible=true;
      const gid=P.grap.id||1;
      if(_wasGrap!==gid){_wasGrap=gid;spawnImpact(P.grap.pt,null,null,true)}
    }else{_grapGrp.visible=false;_wasGrap=false}

    // Stim streaks overlay
    const stEl=$('stim');if(stEl)stEl.classList.toggle('on',state==='play'&&!P.dead&&P.stimT>0);

    // Time bend floating motes
    if(state==='play'&&P.tbT>0&&!rm){
      _tbMoteT-=dt;
      if(_tbMoteT<=0){_tbMoteT=.09;spawnPart({x:P.p[0]+rnd(-9,9),y:P.p[1]+rnd(.6,4.5),z:P.p[2]+rnd(-9,9),vx:rnd(-.3,.3),vy:rnd(.1,.5),vz:rnd(-.3,.3),g:0,s0:.14,s1:.04,col:0x88ccff,life:1.1,a:.6,tile:1,add:true,fi:.2})}
    }

    // Silenced & stimmed bot subtle world cues (max 2.5 Hz)
    _silTick-=dt;
    if(_silTick<=0&&typeof bots!=='undefined'){
      _silTick=.42;
      for(const b of bots){
        if(!b.alive)continue;
        if(b.silT>0)spawnArc([b.p[0]+rnd(-.5,.5),b.p[1]+.6,b.p[2]+rnd(-.5,.5)],[b.p[0]+rnd(-.5,.5),b.p[1]+(b.tit?4.2:1.9),b.p[2]+rnd(-.5,.5)],0x7fe8ff,.24,.28);
        if(b.slowT>0&&!rm)spawnPart({x:b.p[0]+rnd(-.45,.45),y:b.p[1]+rnd(.4,b.tit?3.8:1.6),z:b.p[2]+rnd(-.45,.45),vy:-.55,g:0,s0:.3,s1:.06,col:0x88eeff,life:.55,a:.78,tile:6,add:true});
        if(b.stimT>0&&!rm)spawnPart({x:b.p[0],y:b.p[1]+1.1,z:b.p[2],vx:-b.v[0]*.15,vy:.4,vz:-b.v[2]*.15,g:0,s0:.4,s1:.1,col:0x22f0d4,life:.32,a:.65,tile:3,sx:2,add:true});
      }
    }
  }

  // World animations: storm wall, extraction beacon, hill zone, bomb blinking light (<= 2.5 Hz)
  if(!rm){FX_TEX.storm.offset.y=(FX_TEX.storm.offset.y+dt*.22)%1;FX_TEX.storm.offset.x=(FX_TEX.storm.offset.x+dt*.04)%1;FX_TEX.zone.offset.y=(FX_TEX.zone.offset.y-dt*.45+1)%1}
  upgradeStormMesh();upgradeExtMesh();upgradeZoneMesh();
  if(typeof ZONE!=='undefined'&&ZONE.mesh&&ZONE.mesh.userData.rMat&&ZONE.mesh.visible){
    ZONE.mesh.userData.rMat.color.copy(ZONE.mesh.material.color);
  }
  if(typeof EXT!=='undefined'&&EXT.mesh&&EXT.mesh.visible&&EXT.mesh.userData.core){
    const k=clamp((EXT.hold||0)/8,0,1);
    EXT.mesh.userData.core.scale.set(1+k*.8,1,1+k*.8);
    EXT.mesh.userData.core.material.opacity=.45+k*.45;
  }
  if(typeof BOMB!=='undefined'&&BOMB.mesh&&BOMB.mesh.visible&&BOMB.mesh.userData.ledMat){
    const u=BOMB.mesh.userData;
    // Clamp visual blink frequency to <= 2.5 Hz (period >= 0.40s) so nothing flashes > 3 times/sec.
    const freq=rm?.6:clamp(1+(40-Math.max(0,BOMB.t))/30,1,2.5);
    u.blinkT+=dt*freq;
    const pulse=rm?(.55+.35*Math.sin(u.blinkT*Math.PI*2)):((u.blinkT%1)<.32?1:.12);
    u.ledMat.color.setHex(pulse>.5?0xff4030:0x440c0a);
    u.haloMat.opacity=pulse*.9;u.halo.scale.setScalar(.55+pulse*.45);
  }
}

function clearEffects(){
  _fxNorm.n=_fxAdd.n=_trN=_arcN=_shN=0;
  _fxNorm.geo.instanceCount=_fxAdd.geo.instanceCount=0;
  _trGeo.setDrawRange(0,0);_arcGeo.setDrawRange(0,0);_shMesh.count=0;
  _decBul.head=_decBul.n=_decBul.mesh.count=0;
  _decScr.head=_decScr.n=_decScr.mesh.count=0;
  for(const q of _shRings){q.on=false;q.m.visible=false}
  for(const q of _blFlashes){q.on=false;q.m.visible=false}
  for(const q of _pulseDomes){q.on=false;q.g.visible=false}
  _grapGrp.visible=false;_wasGrap=false;
  const stEl=$('stim');if(stEl)stEl.classList.remove('on');
}

/* ---------- portal visuals ---------- */
const _portRingGeo=new THREE.TorusGeometry(.95,.11,8,20);_portRingGeo.userData.shared=true;
const _portOuterGeo=new THREE.TorusGeometry(1.12,.06,6,20);_portOuterGeo.userData.shared=true;
const _portDiscGeo=new THREE.CircleGeometry(.94,20);_portDiscGeo.userData.shared=true;
const _portFrameMat=new THREE.MeshLambertMaterial({color:0x222832});
function makePortalMesh(col,floor){
  const g=new THREE.Group();
  const sy=floor?1:1.28;
  const frame=new THREE.Mesh(_portOuterGeo,_portFrameMat);frame.scale.set(1,sy,1);g.add(frame);
  const rimMat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.92,blending:THREE.AdditiveBlending,depthWrite:false});
  const rim=new THREE.Mesh(_portRingGeo,rimMat);rim.scale.set(1,sy,1);g.add(rim);
  const discMat=new THREE.MeshBasicMaterial({map:FX_TEX.portal,color:col,transparent:true,opacity:.68,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const disc=new THREE.Mesh(_portDiscGeo,discMat);disc.scale.set(1,sy,1);disc.position.z=.02;g.add(disc);
  g.userData={rim,disc,rimMat,discMat,sy};
  return g;
}
function disposePortalMesh(m){
  if(!m)return;
  if(m.userData.rimMat)m.userData.rimMat.dispose();
  if(m.userData.discMat)m.userData.discMat.dispose();
  freeGeo(m);
}
function spawnPortalBurst(p,col){
  const n=reducedMotion()?6:14;
  for(let i=0;i<n;i++){
    const a=Math.random()*6.283,e=rnd(-.6,.6),sp=rnd(2.5,6.5);
    spawnPart({x:p[0],y:p[1],z:p[2],vx:Math.cos(a)*sp,vy:e*sp+1.2,vz:Math.sin(a)*sp,g:0,dr:3.5,s0:.36,s1:.04,col,life:rnd(.24,.48),a:.9,tile:2,add:true});
  }
}
function spawnPortalThread(a,b,colA,colB){
  if(reducedMotion())return;
  const t=Math.random(),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=hyp(dx,dy,dz)||1;
  const arch=Math.min(6,L*.12)*Math.sin(t*Math.PI);
  const px=a[0]+dx*t+rnd(-.18,.18),py=a[1]+dy*t+arch+rnd(-.18,.18),pz=a[2]+dz*t+rnd(-.18,.18);
  const spd=Math.min(18,Math.max(4,L*.35));
  spawnPart({x:px,y:py,z:pz,vx:dx/L*spd,vy:dy/L*spd+.4,vz:dz/L*spd,g:0,dr:1.2,s0:.26,s1:.04,col:t<.5?colA:colB,life:.55,a:.72,tile:1,add:true,fi:.2});
}
