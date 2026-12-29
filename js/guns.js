/* ---------- guns & melee ---------- */
const GUN_FX_U={uTime:{value:0}};
const _gVCMat={};
const GUN_GLOW_MAT=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true});
const GUN_LENS_MAT=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.52,side:THREE.DoubleSide,depthWrite:false});
const GUN_TRAIL_MAT=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.65,side:THREE.DoubleSide,depthWrite:false});
const GUN_LINE_PATS=new Set(['circuit','web','flames','goldleaf','plasma','topo','hex','glitch']);

function gunVCMat(sh){
  const st=S.style|0,k=st+'|'+(sh||55);
  if(_gVCMat[k])return _gVCMat[k];
  if(st===1)return _gVCMat[k]=new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:TOONG});
  if(st===2)return _gVCMat[k]=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
  return _gVCMat[k]=new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:st===3?18:(sh||55),specular:st===3?0x1a1c1e:0x424a52});
}

function gunBodyMat(spec,item){
  const st=S.style|0;
  if(!item){
    if(st===1)return new THREE.MeshToonMaterial({color:spec.col,gradientMap:TOONG});
    if(st===2)return new THREE.MeshLambertMaterial({color:spec.col});
    return new THREE.MeshPhongMaterial({color:spec.col,shininess:st===3?20:38,specular:st===3?0x1a1a1a:0x363b42});
  }
  const sk=skinOf(item),tier=sk.tier,pal=PALS[sk.pal],tex=itemTex(item);
  const acc=new THREE.Color(pal[3]),alt=new THREE.Color(pal[1]);
  const fxMode=tier>=5?4:tier===4?(GUN_LINE_PATS.has(sk.pat)?2:3):tier===3?1:0;
  let mat;
  if(st===1)mat=new THREE.MeshToonMaterial({map:tex,gradientMap:TOONG});
  else if(st===2)mat=new THREE.MeshLambertMaterial({map:tex});
  else mat=new THREE.MeshPhongMaterial({
    map:tex,
    shininess:tier>=3?(tier>=4?115:88):(st===3?20:42),
    specular:tier>=3?acc.clone().lerp(new THREE.Color(0xffffff),.45):(st===3?0x1c1c1e:0x3a3f46)
  });
  if(st===4&&tier>=2){mat.emissive=acc.clone();mat.emissiveIntensity=.14}
  // Epic+: metallic sheen (1), moving glow along lines (2), angle color shift (3), Mythic slow drift + shift (4)
  if(fxMode>0&&st!==2){
    mat.customProgramCacheKey=()=>'gunfx_'+st+'_'+fxMode;
    mat.onBeforeCompile=sh=>{
      sh.uniforms.uTime=GUN_FX_U.uTime;
      sh.uniforms.uAcc={value:acc};
      sh.uniforms.uAlt={value:alt};
      sh.uniforms.uMode={value:fxMode};
      sh.fragmentShader=sh.fragmentShader
        .replace('void main() {','uniform float uTime;uniform vec3 uAcc;uniform vec3 uAlt;uniform float uMode;\nvoid main() {')
        .replace('#include <dithering_fragment>',`{
          vec3 _vn=normalize(normal);vec3 _vv=normalize(vViewPosition);
          float _fr=pow(1.0-clamp(abs(dot(_vn,_vv)),0.0,1.0),2.2);
          float _lum=dot(diffuseColor.rgb,vec3(0.299,0.587,0.114));
          if(uMode>0.5&&uMode<1.5){
            gl_FragColor.rgb+=mix(vec3(1.0),uAcc,0.55)*_fr*0.42;
          }else if(uMode>1.5&&uMode<2.5){
            float _w=0.5+0.5*sin((vUv.x*10.0+vUv.y*8.0)-uTime*2.8);
            float _m=smoothstep(0.38,0.82,_lum);
            gl_FragColor.rgb+=uAcc*_m*(0.22+0.52*_w)+uAcc*_fr*0.24;
          }else if(uMode>2.5&&uMode<3.5){
            vec3 _sh=mix(uAlt,uAcc,clamp(_fr*1.45,0.0,1.0));
            gl_FragColor.rgb=mix(gl_FragColor.rgb,_sh,_fr*0.58)+uAcc*_fr*0.22;
          }else if(uMode>3.5){
            float _p=0.5+0.5*sin(uTime*1.1+vUv.x*6.283+vUv.y*4.0);
            vec3 _sh=mix(uAlt,uAcc,0.5+0.5*sin(_fr*3.14+uTime*0.6));
            gl_FragColor.rgb=mix(gl_FragColor.rgb,_sh,_fr*0.48)+uAcc*(0.12+0.26*_p)*smoothstep(0.3,0.85,_lum)+uAcc*_fr*0.3;
          }
        }\n#include <dithering_fragment>`);
    };
  }
  mat.userData.fxTier=tier;mat.userData.fxTex=tex;
  return mat;
}

function updateGunFinishRender(){
  const t=performance.now()*.001;
  GUN_FX_U.uTime.value=t;
  const m=this.material;
  if(m&&m.userData&&m.userData.fxTier>=5&&m.userData.fxTex){
    m.userData.fxTex.offset.set((t*.032)%1,(t*.018)%1);
  }
}

/* ---------- sculpted geometry primitives ---------- */
const _gmMat=new THREE.Matrix4(),_gmPos=new V3(),_gmQuat=new THREE.Quaternion(),_gmSc=new V3(),_gmEul=new THREE.Euler();
const _unitBox=new THREE.BoxGeometry(1,1,1);
const _unitCyl={};
const _unitSph=new THREE.SphereGeometry(.5,8,6);
function unitCyl(seg,open){
  const k=seg+(open?'o':'');
  return _unitCyl[k]||(_unitCyl[k]=new THREE.CylinderGeometry(.5,.5,1,seg,1,!!open));
}

// Chamfered 8-sided prism along Z with bevelled front/back caps and edge-aligned UVs.
function makeChamferGeo(w,h,d,bev){
  const hw=w/2,hh=h/2,hd=d/2,b=Math.min(bev||Math.min(w,h)*.18,hw*.42,hh*.42),bz=Math.min(b*.7,hd*.35);
  const ring=[[hw-b,hh],[-hw+b,hh],[-hw,hh-b],[-hw,-hh+b],[-hw+b,-hh],[hw-b,-hh],[hw,-hh+b],[hw,hh-b]];
  const inS=1-Math.min(.22,b/Math.max(.005,Math.min(hw,hh))*.55);
  const z0=-hd,z1=-hd+bz,z2=hd-bz,z3=hd;
  const pos=[],uv=[],idx=[];
  let vc=0;
  const quad=(a,b_,c,d_,u0,v0,u1,v1)=>{
    pos.push(a[0],a[1],a[2],b_[0],b_[1],b_[2],c[0],c[1],c[2],d_[0],d_[1],d_[2]);
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1);
    idx.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4;
  };
  for(let i=0;i<8;i++){
    const p0=ring[i],p1=ring[(i+1)&7],isBev=i&1;
    const v0=isBev?.01:.06,v1=isBev?.05:.94;
    // Main side face (zFront=z2, zBack=z1)
    quad([p0[0],p0[1],z2],[p0[0],p0[1],z1],[p1[0],p1[1],z1],[p1[0],p1[1],z2],.05,v0,.95,v1);
    // Front bevel (z3 -> z2)
    quad([p0[0]*inS,p0[1]*inS,z3],[p0[0],p0[1],z2],[p1[0],p1[1],z2],[p1[0]*inS,p1[1]*inS,z3],0,0,.05,1);
    // Back bevel (z1 -> z0)
    quad([p0[0],p0[1],z1],[p0[0]*inS,p0[1]*inS,z0],[p1[0]*inS,p1[1]*inS,z0],[p1[0],p1[1],z1],.95,0,1,1);
  }
  // Front cap (+Z)
  const fc=vc;pos.push(0,0,z3);uv.push(.5,.5);vc++;
  for(let i=0;i<8;i++){const p=ring[i];pos.push(p[0]*inS,p[1]*inS,z3);uv.push(.5+p[0]/w*.86,.5+p[1]/h*.86);vc++}
  for(let i=0;i<8;i++)idx.push(fc,fc+1+i,fc+1+((i+1)&7));
  // Back cap (-Z)
  const bc=vc;pos.push(0,0,z0);uv.push(.5,.5);vc++;
  for(let i=0;i<8;i++){const p=ring[i];pos.push(p[0]*inS,p[1]*inS,z0);uv.push(.5-p[0]/w*.86,.5+p[1]/h*.86);vc++}
  for(let i=0;i<8;i++)idx.push(bc,bc+1+((i+1)&7),bc+1+i);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

// Trapezoid prism (different top/bottom widths in X, extruded along Z).
function makeTrapGeo(wb,wt,h,d){
  const hwb=wb/2,hwt=wt/2,hh=h/2,hd=d/2;
  const r=[[hwt,hh],[-hwt,hh],[-hwb,-hh],[hwb,-hh]];
  const pos=[],uv=[],idx=[];let vc=0;
  const quad=(a,b,c,d_,u0,v0,u1,v1)=>{
    pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d_[0],d_[1],d_[2]);
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4;
  };
  for(let i=0;i<4;i++){const p0=r[i],p1=r[(i+1)&3];quad([p0[0],p0[1],hd],[p0[0],p0[1],-hd],[p1[0],p1[1],-hd],[p1[0],p1[1],hd],0,0,1,1)}
  quad([r[0][0],r[0][1],hd],[r[1][0],r[1][1],hd],[r[2][0],r[2][1],hd],[r[3][0],r[3][1],hd],0,0,1,1);
  quad([r[1][0],r[1][1],-hd],[r[0][0],r[0][1],-hd],[r[3][0],r[3][1],-hd],[r[2][0],r[2][1],-hd],0,0,1,1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

function makeGunBuilder(){
  const temps=[];
  const push=(arr,geo,x,y,z,sx,sy,sz,rx,ry,rz,col,own)=>{
    const m=new THREE.Matrix4();
    _gmPos.set(x||0,y||0,z||0);
    _gmEul.set(rx||0,ry||0,rz||0);
    _gmQuat.setFromEuler(_gmEul);
    _gmSc.set(sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz);
    m.compose(_gmPos,_gmQuat,_gmSc);
    arr.push(col!==undefined?{geo,mat:m,col}:{geo,mat:m});
    if(own)temps.push(geo);
  };
  return {
    box(arr,w,h,d,x,y,z,col,rx,ry,rz){push(arr,_unitBox,x,y,z,w,h,d,rx,ry,rz,col)},
    chamf(arr,w,h,d,x,y,z,col,rx,ry,rz,bev){push(arr,makeChamferGeo(w,h,d,bev),x,y,z,1,1,1,rx,ry,rz,col,1)},
    trap(arr,wb,wt,h,d,x,y,z,col,rx,ry,rz){push(arr,makeTrapGeo(wb,wt,h,d),x,y,z,1,1,1,rx,ry,rz,col,1)},
    cyl(arr,rt,rb,h,x,y,z,col,ax,seg,rx,ry,rz){
      const s=seg||10,arx=(ax==='z'?Math.PI/2:0)+(rx||0),ary=ry||0,arz=(ax==='x'?Math.PI/2:0)+(rz||0);
      if(Math.abs(rt-rb)<1e-4)push(arr,unitCyl(s),x,y,z,rt*2,h,rt*2,arx,ary,arz,col);
      else push(arr,new THREE.CylinderGeometry(rt,rb,h,s),x,y,z,1,1,1,arx,ary,arz,col,1);
    },
    sph(arr,r,x,y,z,col,sx,sy,sz){push(arr,_unitSph,x,y,z,r*2*(sx||1),r*2*(sy||1),r*2*(sz||1),0,0,0,col)},
    ring(arr,r,tube,x,y,z,col,ax,seg){
      const g=new THREE.TorusGeometry(r,tube,6,seg||12);
      const rx=ax==='y'?Math.PI/2:0,ry=ax==='x'?Math.PI/2:0;
      push(arr,g,x,y,z,1,1,1,rx,ry,0,col,1);
    },
    // Barrel with visible hollow dark bore at muzzle end (-Z)
    barrel(arr,r,len,x,y,z,colOut,colBore,seg){
      const s=seg||12;
      this.cyl(arr,r,r,len,x,y,z,colOut,'z',s);
      // Crown lip & recessed black bore disc
      this.ring(arr,r*.82,r*.2,x,y,z-len/2+.001,colOut,'z',s);
      this.cyl(arr,r*.64,r*.64,.012,x,y,z-len/2+.005,colBore||0x060708,'z',s);
    },
    // Ergonomic shaped grip with trigger guard and curved trigger
    grip(arr,x,y,z,ang,colGrip,colTrig,colGuard,pist){
      const a=ang||-.32;
      this.chamf(arr,pist?.056:.052,pist?.145:.155,pist?.074:.068,x,y,z,colGrip,a,0,0,.012);
      // Palm swell & rear beavertail
      this.chamf(arr,pist?.06:.056,.075,.04,x,y-.01,z+.024,colGrip,a-.1,0,0,.01);
      this.box(arr,pist?.062:.058,.018,.082,x,y-.072,z+.02,colGuard||0x1d2328,a*.5);
      // Front finger grooves
      for(let k=0;k<3;k++)this.box(arr,pist?.054:.05,.011,.012,x,y+.02-k*.028,z-.036+k*.009,0x0e1114,a);
      // Trigger guard loop (bottom bar + front angled strut)
      const gy=y+.056,gz=z-.068;
      this.box(arr,.014,.01,.072,x,gy-.042,gz,colGuard||0x1b2024);
      this.box(arr,.014,.044,.01,x,gy-.02,gz-.034,colGuard||0x1b2024,-.22);
      // Curved trigger blade inside guard
      this.box(arr,.009,.036,.011,x,gy-.016,gz+.006,colTrig||0x88929a,.32);
    },
    finish(arr,mat,olSkip){
      if(!arr.length)return null;
      const geo=mergeGeos(arr);
      const m=new THREE.Mesh(geo,mat);
      if(olSkip)m.userData.ol=1;
      return m;
    },
    disposeTemps(){for(const g of temps)g.dispose();temps.length=0}
  };
}

/* ---------- gloved hands & character sleeves ---------- */
function addGlovedHand(B,arr,isR,gx,gy,gz,sk,mode){
  const slCol=sk?sk.a:0x4a555e,brCol=sk?sk.s:0x242a2e,viCol=sk?sk.v:0xff7a2e;
  const glCol=0x2c343c,padCol=0x414b56,knCol=0x55606c,wrCol=0x1e242a;
  const _up=new V3(0,1,0),_dv=new V3(),_dq=new THREE.Quaternion(),_de=new THREE.Euler();
  // Point-to-point tapered limb segment (guarantees exact joint alignment with no Euler sign flips)
  const seg=(p0,p1,r0,r1,col,n)=>{
    const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2],l=Math.hypot(dx,dy,dz);
    if(l<1e-4)return;
    _dv.set(dx/l,dy/l,dz/l);_dq.setFromUnitVectors(_up,_dv);_de.setFromQuaternion(_dq,'XYZ');
    B.cyl(arr,r1,r0,l,(p0[0]+p1[0])*.5,(p0[1]+p1[1])*.5,(p0[2]+p1[2])*.5,col,'y',n||8,_de.x,_de.y,_de.z);
  };
  const pt=(x,y,z)=>[gx+x,gy+y,gz+z];
  const jnt=(p,r,col)=>B.sph(arr,r,p[0],p[1],p[2],col);
  // Articulated finger chain with knuckle bump, contrasting distal pad & rounded tip
  const finger=(pts,r0,r1)=>{
    jnt(pts[0],r0*1.12,knCol);
    for(let i=0;i<pts.length-1;i++){
      const t0=i/(pts.length-1),t1=(i+1)/(pts.length-1);
      const ra=r0+(r1-r0)*t0,rb=r0+(r1-r0)*t1;
      seg(pts[i],pts[i+1],ra,rb,i===0?glCol:padCol,7);
      jnt(pts[i+1],rb*(i===pts.length-2?1.0:1.04),i===0?padCol:padCol);
    }
  };
  // Slim anatomical wrist -> armored cuff with flush accent band -> tapered forearm sleeve
  const addArm=(w0,w1,w2,w3)=>{
    jnt(w0,.024,glCol);
    seg(w0,w1,.024,.022,wrCol,10); // narrow wrist transition
    jnt(w1,.023,wrCol);
    const band=[w1[0]+(w2[0]-w1[0])*.24,w1[1]+(w2[1]-w1[1])*.24,w1[2]+(w2[2]-w1[2])*.24];
    seg(w1,band,.027,.0295,viCol,10); // slim cuff accent trim
    seg(band,w2,.0295,.034,brCol,10); // compact flared wrist cuff lip
    // Forearm sleeve tucks cleanly inside the cuff lip (no z-fighting seam) and tapers toward elbow
    const s0=[w2[0]-(w2[0]-w1[0])*.12,w2[1]-(w2[1]-w1[1])*.12,w2[2]-(w2[2]-w1[2])*.12];
    seg(s0,w3,.0305,.046,slCol,10);
    // Flush dark outer armor plate along forearm so sleeve doesn't read as one flat tube
    const a0=[w2[0]+(w3[0]-w2[0])*.04,w2[1]+(w3[1]-w2[1])*.04,w2[2]+(w3[2]-w2[2])*.04];
    const a1=[w2[0]+(w3[0]-w2[0])*.62,w2[1]+(w3[1]-w2[1])*.62,w2[2]+(w3[2]-w2[2])*.62];
    const side=isR?.014:-.014;
    seg([a0[0]+side,a0[1]+.011,a0[2]],[a1[0]+side*1.25,a1[1]+.015,a1[2]],.014,.018,brCol,8);
  };

  if(isR){
    if(mode==='spear'||mode==='blade'){
      // Horizontal shaft/hilt grip (shaft along Z): fingers wrap up left side & over top, wrist drops under-right
      B.chamf(arr,.026,.042,.082,gx+.024,gy-.006,gz+.002,glCol,-.06,-.08,0,.008);
      B.chamf(arr,.016,.032,.058,gx+.034,gy+.004,gz-.004,knCol,-.06,-.08,0,.005);
      for(let k=0;k<4;k++){
        const dz=-.029+k*.0195,r=.0084-k*.0004;
        finger([pt(.018,-.021,dz),pt(-.018,-.021,dz),pt(-.029,.004,dz),pt(-.008,.027,dz)],r,r*.78);
      }
      finger([pt(.024,.014,.016),pt(.016,.028,-.008),pt(-.010,.028,-.034)],.0096,.008);
      const drop=mode==='spear'?-.024:0;
      addArm(pt(.026,-.016,.040),pt(.046,-.042+drop*.5,.084),pt(.072,-.072+drop,.136),pt(.215,-.225+drop*1.4,.445));
    }else if(mode==='bow'){
      // Bowstring draw hand: fingers hook bowstring/arrow nock at gz+.01, wrist trails cleanly back-right
      B.chamf(arr,.024,.064,.058,gx+.018,gy-.004,gz+.014,glCol,-.08,-.14,0,.008);
      B.chamf(arr,.012,.046,.036,gx+.030,gy+.002,gz+.010,knCol,-.08,-.14,0,.005);
      for(let k=0;k<4;k++){
        const dy=.022-k*.0175,r=.0082-k*.0004;
        finger([pt(.014,dy,-.012),pt(-.008,dy,-.020),pt(-.016,dy,.006),pt(.002,dy,.014)],r,r*.78);
      }
      finger([pt(.008,.024,.020),pt(-.014,.026,.002),pt(-.014,.014,-.018)],.0092,.0078);
      addArm(pt(.022,-.008,.044),pt(.042,-.024,.090),pt(.068,-.048,.144),pt(.205,-.175,.455));
    }else{
      // Firearm / shield vertical grip (gun, pistol, shield)
      const pist=mode==='pistol',shld=mode==='shield';
      const hwG=shld?.018:pist?.029:.027,dG=shld?.022:pist?.037:.034,rk=shld?0:.31;
      // Contoured gloved palm hugging backstrap & right side of grip + web at top tang
      B.chamf(arr,.024,.072,.062,gx+hwG+.006,gy+.004,gz+.016,glCol,-rk,-.10,0,.009);
      B.chamf(arr,.044,.024,.026,gx+.002,gy+.034,gz+.028,glCol,-rk,0,0,.007); // thumb-index web
      B.chamf(arr,.012,.048,.038,gx+hwG+.017,gy+.008,gz+.010,knCol,-rk,-.10,0,.005); // knuckle armor
      // 3 lower fingers wrapping cleanly around front of grip following grip rake
      for(let k=0;k<3;k++){
        const dy=.008-k*.0205,dz=(.008-dy)*rk,r=.0086-k*.0005;
        finger([
          pt(hwG+.010,dy,-.006+dz),
          pt(hwG+.002,dy-.002,-dG-.008+dz),
          pt(-hwG+.001,dy-.003,-dG-.007+dz),
          pt(-hwG-.008,dy-.002,-.014+dz)
        ],r,r*.78);
      }
      // Index finger: curved onto trigger for firearms, wrapped for shield grip
      if(shld){
        finger([pt(hwG+.010,.028,-.006),pt(hwG+.002,.028,-dG-.008),pt(-hwG,.028,-dG-.007),pt(-hwG-.008,.028,-.014)],.0086,.0072);
      }else{
        finger([pt(hwG+.011,.032,-.008),pt(hwG+.008,.037,-.042),pt(.004,.037,-.061)],.0084,.0070);
      }
      // Opposable thumb wrapping left/top of grip
      finger([pt(.002,.029,.026),pt(-hwG-.008,.032,.008),pt(-hwG-.007,.038,-.024)],.0096,.0080);
      addArm(pt(hwG-.002,-.002,.048),pt(hwG+.014,-.018,.094),pt(hwG+.036,-.040,.146),pt(hwG+.155,-.165,.465));
    }
  }else{
    if(mode==='pistolL'){
      // Left-hand single-pistol grip (mirrored X from right pistol hand, for dual pistols)
      const hwG=.029,dG=.037,rk=.31;
      B.chamf(arr,.024,.072,.062,gx-hwG-.006,gy+.004,gz+.016,glCol,-rk,.10,0,.009);
      B.chamf(arr,.044,.024,.026,gx-.002,gy+.034,gz+.028,glCol,-rk,0,0,.007);
      B.chamf(arr,.012,.048,.038,gx-hwG-.017,gy+.008,gz+.010,knCol,-rk,.10,0,.005);
      for(let k=0;k<3;k++){
        const dy=.008-k*.0205,dz=(.008-dy)*rk,r=.0086-k*.0005;
        finger([pt(-hwG-.010,dy,-.006+dz),pt(-hwG-.002,dy-.002,-dG-.008+dz),pt(hwG-.001,dy-.003,-dG-.007+dz),pt(hwG+.008,dy-.002,-.014+dz)],r,r*.78);
      }
      finger([pt(-hwG-.011,.032,-.008),pt(-hwG-.008,.037,-.042),pt(-.004,.037,-.061)],.0084,.0070);
      finger([pt(-.002,.029,.026),pt(hwG+.008,.032,.008),pt(hwG+.007,.038,-.024)],.0096,.0080);
      addArm(pt(-hwG+.002,-.002,.048),pt(-hwG-.014,-.018,.094),pt(-hwG-.036,-.040,.146),pt(-hwG-.155,-.165,.465));
    }else if(mode==='pistol'){
      // Two-handed thumbs-forward pistol support grip wrapping cleanly over right hand's fingers
      const hwG=.031,rk=.31;
      B.chamf(arr,.020,.066,.058,gx-hwG-.008,gy-.002,gz+.010,glCol,-rk,.12,0,.008);
      B.chamf(arr,.011,.044,.034,gx-hwG-.018,gy+.002,gz+.006,knCol,-rk,.12,0,.005);
      for(let k=0;k<4;k++){
        const dy=.012-k*.0185,dz=(.012-dy)*rk,r=.0082-k*.0004;
        finger([
          pt(-hwG-.008,dy,-.010+dz),
          pt(-hwG+.002,dy-.002,-.054+dz),
          pt(hwG+.004,dy-.003,-.054+dz),
          pt(hwG+.014,dy-.002,-.024+dz)
        ],r,r*.78);
      }
      // Left thumb pointing forward along left side of frame
      finger([pt(-hwG-.007,.024,.014),pt(-hwG-.009,.034,-.018),pt(-hwG-.005,.041,-.056)],.0094,.0078);
      addArm(pt(-hwG-.011,-.004,.044),pt(-hwG-.036,-.026,.092),pt(-hwG-.070,-.054,.144),pt(-hwG-.275,-.210,.455));
    }else if(mode==='vfg'){
      // Vertical foregrip / bow riser grip for left hand
      const hwG=.024,dG=.032;
      B.chamf(arr,.022,.068,.056,gx-hwG-.006,gy,gz+.012,glCol,0,.14,0,.008);
      B.chamf(arr,.011,.044,.034,gx-hwG-.016,gy+.004,gz+.008,knCol,0,.14,0,.005);
      for(let k=0;k<4;k++){
        const dy=.025-k*.0185,r=.0083-k*.0004;
        finger([
          pt(-hwG-.008,dy,-.008),
          pt(-hwG+.002,dy,-dG-.008),
          pt(hwG+.002,dy,-dG-.008),
          pt(hwG+.010,dy,-.010)
        ],r,r*.78);
      }
      // Thumb wrapping rear-top of riser/foregrip
      finger([pt(-hwG+.002,.030,.024),pt(.012,.034,.024),pt(hwG+.009,.032,-.004)],.0094,.0078);
      addArm(pt(-hwG-.006,-.004,.044),pt(-hwG-.038,-.024,.086),pt(-hwG-.078,-.050,.136),pt(-hwG-.310,-.195,.435));
    }else{
      // Rifle / energy / shotgun / LMG cradled C-clamp support hand hugging underside & sides of forend
      B.chamf(arr,.064,.022,.076,gx-.004,gy-.010,gz+.004,glCol,.08,.14,-.14,.008);
      B.chamf(arr,.038,.014,.052,gx-.026,gy-.016,gz+.006,knCol,.08,.14,-.32,.005);
      // 4 fingers cradling underside and curling up right side of forend
      for(let k=0;k<4;k++){
        const dz=-.029+k*.0195,r=.0084-k*.0004;
        finger([
          pt(-.014,-.017,dz),
          pt(.028,-.014,dz),
          pt(.045,.012,dz),
          pt(.041,.040,dz)
        ],r,r*.78);
      }
      // Thumb curving up & forward along left side of handguard (clearly visible in first person!)
      finger([pt(-.030,-.004,.022),pt(-.045,.022,.002),pt(-.042,.040,-.034)],.0096,.0080);
      addArm(pt(-.026,-.014,.036),pt(-.060,-.036,.076),pt(-.102,-.064,.126),pt(-.355,-.230,.430));
    }
  }
}

/* ---------- 11 maker habits ---------- */
// Returns maker index 0..10 from first word of catalog name, or -1 for custom weapons.
function makerOf(spec){
  if(!spec||!spec.name)return -1;
  return MAKERS.indexOf(spec.name.split(' ')[0]);
}

function addMakerHabit(B,hw,glow,mk,A,rf,z0,rh,rw,bl,mz,dk,mt,acc){
  if(mk<0)return;
  const top=rh/2,pist=!!A.pistol,hl=A.hg?Math.min(bl*.75,.34):Math.min(bl*.5,.22);
  const fz=rf-hl*.5,midZ=z0-A.rl*.5;
  if(A.id==='bow'||A.id==='spear'){
    // Subtle maker trims for bow & spear
    const zRef=A.id==='bow'?-.1:-.2;
    if(mk===2)for(const s of [-1,1])B.ring(glow,.024,.005,0,A.id==='bow'?s*.15:.04,zRef-(A.id==='bow'?0:s*.12),0x3ef0ff,'z',8);
    else if(mk===4)B.chamf(hw,.052,.11,.064,0,A.id==='bow'?0:.04,zRef,0x6e4220,0,0,0,.008);
    else if(mk===10)for(const s of [-1,1])B.box(hw,.056,.016,.024,0,A.id==='bow'?s*.11:.04,zRef-(A.id==='bow'?0:s*.2),0xd8af42);
    else if(mk===5)for(const s of [-1,1])B.trap(hw,.016,.004,.04,.07,s*.026,A.id==='bow'?0:.05,zRef-.06,mt);
    else if(mk===7)B.box(glow,.008,.04,.06,0,A.id==='bow'?.06:.055,zRef,0x6ff5ff);
    return;
  }
  switch(mk){
    case 0: // Vanta: angular stealth louver vents along receiver/handguard sides
      for(const s of [-1,1]){
        B.trap(hw,.012,.006,.042,A.rl*.55,s*(rw/2+.006),0,midZ,dk,0,0,s*.15);
        for(let k=0;k<4;k++)B.box(hw,.016,.008,.026,s*(rw/2+.007),-.005,z0-.08-k*(A.rl*.14),0x0c0f12,.45,0,0);
      }break;
    case 1: // Kestrel: rounded aero barrel shroud collar + sleek side winglets
      B.cyl(hw,rw*.54,rw*.54,Math.min(hl,.18),0,.012,rf-Math.min(hl,.18)*.55,mt,'z',12);
      for(const s of [-1,1])B.trap(hw,.018,.006,.026,.11,s*(rw/2+.01),top-.01,rf-.03,acc,0,0,s*-.55);
      break;
    case 2: // Halcyon: exposed copper/cyan accelerator coils + glowing capacitor strip
      for(let k=0;k<3;k++){
        const cz=rf-.035-k*Math.min(.045,hl*.28);
        B.ring(hw,rw*.52,.007,0,.01,cz,0xb87333,'z',10);
        B.box(glow,rw+.016,.01,.014,0,.01,cz,0x48f2ff);
      }break;
    case 3: // Brakk: heavy bolted armor cheek plates + roll-cage bars
      for(const s of [-1,1]){
        B.chamf(hw,.018,.065,A.rl*.62,s*(rw/2+.009),-.008,midZ,0x2e353a,0,0,0,.005);
        for(let k=0;k<3;k++)B.cyl(hw,.006,.006,.024,s*(rw/2+.014),-.008,z0-.07-k*(A.rl*.22),mt,'x',6);
        if(!pist)B.cyl(hw,.007,.007,hl*.85,s*(rw/2+.018),top-.012,fz,0xc9962c,'z',6);
      }break;
    case 4: // Orrin: rich warm wood furniture (forend panels, grip inlay, receiver trim)
      for(const s of [-1,1]){
        B.chamf(hw,.014,.058,hl*.78,s*(rw/2+.006),-.005,fz,0x6e4120,0,0,0,.005);
        B.chamf(hw,.012,.085,.046,s*.029,-top-.058,z0-.062,0x7d4c26,-.32,0,0,.004);
      }
      B.box(hw,rw*.8,.014,hl*.7,0,-.054,fz,0x5a3418);
      break;
    case 5: // Talon: serrated dorsal fin ridges + angled forward fang shroud
      for(let k=0;k<4;k++)B.trap(hw,.026,.008,.024,.028,0,top+.022,z0-.04-k*(A.rl*.18),dk);
      for(const s of [-1,1])B.trap(hw,.014,.005,.042,.11,s*(rw*.42),.006,rf-hl-.02,mt,.25,0,0);
      break;
    case 6: // Mire: field cloth wrap bands around forend + side tactical sling loop
      for(let k=0;k<4;k++)B.chamf(hw,rw+.016,.094,.024,0,-.006,fz+.06-k*.036,k%2?0x6e6a4a:0x545238,0,0,.08*(k%2?1:-1),.006);
      B.ring(hw,.018,.004,-(rw/2+.014),-.01,z0-.06,mt,'x',8);
      break;
    case 7: // Solace: sleek white-ceramic fairings + thin cyan diagnostic strip
      for(const s of [-1,1]){
        B.chamf(hw,.014,.048,A.rl*.68,s*(rw/2+.007),.012,midZ,0xe6ebe8,0,0,0,.006);
        B.box(glow,.006,.008,A.rl*.5,s*(rw/2+.015),.012,midZ,0x52f2ea);
      }break;
    case 8: // Ruck: external twin steel recoil/gas piston rods + rugged frame clamp
      for(const s of [-1,1])B.cyl(hw,.008,.008,A.rl*.72+hl*.5,s*(rw/2+.014),.024,rf+.04,0x8a949c,'z',6);
      B.chamf(hw,rw+.036,.032,.034,0,.024,rf-.02,dk,0,0,0,.006);
      break;
    case 9: // Quill: precision longitudinal cooling flutes + twin rear stabilizer spines
      for(const s of [-1,1]){
        for(let k=0;k<3;k++)B.cyl(hw,.005,.005,hl*.9,s*(rw*.48),-.022+k*.022,fz,0x9aa4ac,'z',6);
        B.trap(hw,.01,.004,.024,.12,s*(rw*.44),top+.016,z0-.05,mt);
      }break;
    case 10: // Ivory: gilded brass/gold bevel trim strips + inlaid receiver medallion
      for(const s of [-1,1]){
        B.box(hw,.008,.012,A.rl*.84,s*(rw/2+.004),top-.01,midZ,0xdcb342);
        B.cyl(hw,.018,.018,.01,s*(rw/2+.005),0,midZ,0xe8c456,'x',8);
      }
      B.box(hw,rw+.008,.012,.024,0,.012,rf-.02,0xdcb342);
      break;
  }
}

/* ---------- stocks with cut-outs ---------- */
function addStock(B,body,hw,st,z0,rh,rw,colBody,dk,mt,acc,wood){
  if(st==='none'){
    B.chamf(hw,rw*.88,rh*.82,.026,0,-.004,z0+.014,dk,0,0,0,.008);
    B.ring(hw,.016,.004,0,-.01,z0+.032,mt,'x',8);
    return;
  }
  const stCol=wood?0x6e4120:null;
  const put=(arr,w,h,d,x,y,z,c,rx,ry,rz,bev)=>{
    if(stCol)B.chamf(hw,w,h,d,x,y,z,stCol,rx,ry,rz,bev);
    else B.chamf(arr,w,h,d,x,y,z,c,rx,ry,rz,bev);
  };
  if(st==='wire'){
    for(const s of [-1,1]){
      B.cyl(hw,.008,.008,.25,s*.028,.016,z0+.125,mt,'z',6);
      B.cyl(hw,.007,.007,.24,s*.024,-.032,z0+.12,mt,'z',6);
    }
    B.chamf(hw,.068,.03,.028,0,.01,z0+.02,dk,0,0,0,.006);
    B.chamf(hw,.068,.115,.032,0,-.018,z0+.255,dk,0,0,0,.008);
    for(let k=0;k<4;k++)B.box(hw,.066,.009,.008,0,-.055+k*.024,z0+.272,0x0c0e10);
  }else if(st==='solid'){
    // Contoured stock with triangular lightening cut-out
    put(body,.058,.04,.26,0,.016,z0+.13,colBody,0,0,0,.01);
    put(body,.05,.028,.24,0,-.056,z0+.125,colBody,.16,0,0,.008);
    put(body,.056,.11,.045,0,-.022,z0+.24,colBody,0,0,0,.008);
    B.chamf(hw,.064,.13,.028,0,-.024,z0+.274,dk,0,0,0,.008);
    B.ring(hw,.014,.0035,-.034,-.04,z0+.21,mt,'x',8);
  }else if(st==='cheek'){
    // Precision marksman skeleton stock with open frame cut-out & raised cheek rest
    put(body,.06,.038,.29,0,.012,z0+.145,colBody,0,0,0,.01);
    B.chamf(hw,.042,.024,.27,0,-.068,z0+.14,dk,.18,0,0,.006);
    B.chamf(hw,.054,.13,.04,0,-.028,z0+.275,dk,0,0,0,.008);
    // Adjustable cheek riser on twin steel posts
    B.chamf(hw,.056,.032,.16,0,.064,z0+.14,acc,0,0,0,.01);
    B.cyl(hw,.007,.007,.045,0,.036,z0+.1,mt,'y',6);
    B.cyl(hw,.007,.007,.045,0,.036,z0+.18,mt,'y',6);
    B.chamf(hw,.068,.155,.034,0,-.032,z0+.308,0x111518,0,0,0,.008);
  }else if(st==='heavy'){
    // Heavy reinforced LMG stock with open oval/trapezoid cut-out & shoulder hook
    put(body,.074,.048,.31,0,.016,z0+.155,colBody,0,0,0,.012);
    put(body,.068,.034,.28,0,-.068,z0+.15,colBody,.14,0,0,.01);
    put(body,.074,.145,.055,0,-.028,z0+.29,colBody,0,0,0,.01);
    B.box(hw,.078,.02,.24,0,.044,z0+.15,acc);
    B.chamf(hw,.082,.17,.036,0,-.032,z0+.332,dk,0,0,0,.01);
  }
}

/* ---------- magazines with ribs & top brass round ---------- */
function addMagazine(B,magArr,hwArr,spec,A,z0,rf,rl,bl,rw,top,dk,mt,acc,arms){
  const ms=Math.sqrt(spec.magM||1);
  const brass=0xd8a83c,copper=0xc46b38;
  const topRound=(arr,x,y,z,len)=>{
    B.cyl(arr,.009,.009,len||.055,x,y,z,brass,'z',6);
    B.cyl(arr,.009,.003,.018,x,y,z-(len||.055)/2-.008,copper,'z',6);
  };
  let rest=[0,0,0];
  switch(spec.magT){
    case 'curve':{
      const mz=z0-rl*.54,h=.115*ms;
      B.chamf(magArr,.054,h,.086,0,-top-h*.42,mz,dk,.18,0,0,.008);
      B.chamf(magArr,.052,h*.95,.082,0,-top-h*1.25,mz-.032*ms,dk,.38,0,0,.008);
      // Reinforcing ribs & baseplate
      for(let k=0;k<3;k++)B.box(magArr,.06,.012,.088,0,-top-h*(.35+k*.42),mz-.01*k,0x252c32,.25);
      B.box(magArr,.06,.018,.092,0,-top-h*1.72,mz-.052*ms,acc,.38);
      topRound(magArr,0,-top+.008,mz+.004,.056);
      rest=[0,0,0];break;
    }
    case 'box':{
      const mz=z0-rl*.5,h=.145*ms;
      B.chamf(magArr,.056,h,.092,0,-top-h*.5,mz,dk,.05,0,0,.008);
      for(let k=0;k<3;k++)B.box(magArr,.061,h*.78,.012,0,-top-h*.5,mz-.028+k*.028,0x242b31,.05);
      B.chamf(magArr,.064,.02,.1,0,-top-h-.004,mz-.004,mt,.05,0,0,.004);
      topRound(magArr,0,-top+.006,mz,.062);
      break;
    }
    case 'long':{
      const mz=z0-rl*.58,h=.25*ms;
      B.chamf(magArr,.044,h,.058,0,-top-h*.48,mz,dk,.14,0,0,.007);
      for(let k=0;k<4;k++)B.box(magArr,.05,.01,.062,0,-top-h*(.2+k*.22),mz-.006*k,0x262d34,.14);
      B.chamf(magArr,.052,.022,.068,0,-top-h*.98,mz-.022*ms,acc,.14,0,0,.005);
      topRound(magArr,0,-top+.008,mz+.004,.04);
      break;
    }
    case 'drum':{
      const mz=z0-rl*.48,dr=.088*Math.min(1.25,Math.max(.85,ms));
      B.chamf(magArr,.056,.07,.074,0,-top-.03,mz,dk,0,0,0,.007);
      B.cyl(magArr,dr,dr,.086,0,-top-dr-.015,mz,dk,'z',14);
      B.cyl(magArr,dr*.66,dr*.66,.092,0,-top-dr-.015,mz,acc,'z',12);
      B.cyl(magArr,dr*.26,dr*.26,.098,0,-top-dr-.015,mz,mt,'z',8);
      for(let k=0;k<6;k++){const an=k/6*Math.PI*2;B.box(magArr,.012,dr*.95,.09,Math.cos(an)*dr*.48,-top-dr-.015+Math.sin(an)*dr*.48,mz,0x252c32,0,0,an)}
      topRound(magArr,0,-top+.006,mz,.052);
      break;
    }
    case 'grip':{
      // Pistol magazine tucked inside grip, drops out on reload
      B.chamf(magArr,.044,.135,.058,0,-top-.066,z0-.064,0x22282e,-.32,0,0,.005);
      B.chamf(magArr,.054,.018,.072,0,-top-.132,z0-.042,acc,-.2,0,0,.004);
      topRound(magArr,0,-top-.004,z0-.084,.036);
      break;
    }
    case 'tube':{
      // Under-barrel tube magazine + side saddle shells (static hw); pump forend goes in bolt!
      const tl=bl*.82;
      B.cyl(hwArr,.023,.023,tl,0,-.042,rf-tl/2,dk,'z',10);
      B.cyl(hwArr,.027,.027,.03,0,-.042,rf-tl,mt,'z',10);
      B.box(hwArr,.04,.044,.018,0,-.016,rf-tl*.82,mt); // barrel clamp
      for(let k=0;k<4;k++){
        const sz=z0-.07-k*.044;
        B.cyl(hwArr,.015,.015,.064,rw/2+.014,.008,sz,0xc03228,'y',8);
        B.cyl(hwArr,.016,.016,.018,rw/2+.014,-.03,sz,brass,'y',8);
      }
      break;
    }
    case 'cyl':{
      // Fluted 6-shot revolver cylinder with visible brass cartridge rims
      const cz=rf+.058,oy=arms?0:.008,oz=arms?0:cz;
      rest=[0,.008,cz];
      B.cyl(magArr,.048,.048,.092,0,oy,oz,mt,'z',14);
      for(let k=0;k<6;k++){
        const an=k/6*Math.PI*2,cx=Math.cos(an)*.029,cy=Math.sin(an)*.029;
        B.cyl(magArr,.012,.012,.094,cx,oy+cy,oz,0x111417,'z',6);
        B.cyl(magArr,.011,.011,.008,cx,oy+cy,oz+.046,brass,'z',6);
        // Outer flute groove
        B.cyl(magArr,.009,.009,.068,Math.cos(an+.52)*.047,oy+Math.sin(an+.52)*.047,oz,dk,'z',6);
      }
      B.cyl(magArr,.012,.012,.11,0,oy,oz,dk,'z',8);
      break;
    }
  }
  return rest;
}

/* ---------- proper sights with glass & dot, exact aimY ---------- */
function addSight(B,hw,glow,lens,sight,sz,sy,mz,rf,z0,dk,mt,acc){
  const red=0xff342a,cyn=0x58f2e4,grn=0x48ff7a;
  let aimY=sy+.03;
  switch(sight){
    case 'iron':{
      const fz=Math.min(rf-.04,mz+.045);
      // Rear peep/U-notch sight with protective side ears
      B.chamf(hw,.052,.014,.034,0,sy+.007,z0-.035,dk,0,0,0,.003);
      for(const s of [-1,1])B.trap(hw,.012,.007,.028,.026,s*.017,sy+.022,z0-.035,dk);
      B.box(glow,.005,.005,.006,-.014,sy+.028,z0-.022,grn);
      B.box(glow,.005,.005,.006,.014,sy+.028,z0-.022,grn);
      // Front hooded sight post with glowing fiber tip
      B.chamf(hw,.026,.012,.028,0,sy+.006,fz,dk,0,0,0,.003);
      B.box(hw,.006,.024,.008,0,sy+.018,fz,dk);
      B.ring(hw,.016,.003,0,sy+.026,fz,dk,'z',10);
      B.box(glow,.006,.007,.008,0,sy+.028,fz,red);
      aimY=sy+.028;break;
    }
    case 'bead':{
      // Ventilated rib along barrel + glowing front bead
      const rl=Math.max(.12,rf-mz-.04);
      B.box(hw,.016,.008,rl,0,sy+.004,rf-rl/2,dk);
      B.cyl(hw,.008,.01,.014,0,sy+.014,mz+.028,mt,'y',8);
      B.sph(glow,.0065,0,sy+.022,mz+.028,red);
      aimY=sy+.022;break;
    }
    case 'dot':{
      // Sculpted reflex red-dot housing with QD rail base, glass & red dot
      B.chamf(hw,.052,.018,.082,0,sy+.009,sz,dk,0,0,0,.004);
      B.box(hw,.06,.01,.02,0,sy+.008,sz-.01,mt);
      // Angled open reflex hood
      B.chamf(hw,.064,.01,.056,0,sy+.084,sz,dk,0,0,0,.004);
      for(const s of [-1,1])B.trap(hw,.011,.008,.07,.056,s*.029,sy+.05,sz,dk,0,0,s*-.08);
      // Rear glass + crisp glowing red dot right at aimY
      B.box(lens,.048,.058,.003,0,sy+.052,sz+.01,cyn);
      B.sph(glow,.0042,0,sy+.052,sz,red);
      aimY=sy+.052;break;
    }
    case 'holo':{
      // Wide boxy sci-fi holographic shroud with dual armor wings & ring reticle
      B.chamf(hw,.066,.022,.088,0,sy+.011,sz,dk,0,0,0,.005);
      B.chamf(hw,.056,.02,.038,0,sy+.028,sz-.026,acc,0,0,0,.005); // battery hump
      B.chamf(hw,.082,.011,.062,0,sy+.088,sz+.008,dk,0,0,0,.004);
      for(const s of [-1,1]){
        B.chamf(hw,.012,.068,.062,s*.036,sy+.055,sz+.008,dk,0,0,0,.003);
        B.box(hw,.006,.042,.042,s*.042,sy+.054,sz+.008,mt);
      }
      B.box(lens,.062,.058,.003,0,sy+.056,sz+.02,cyn);
      B.ring(glow,.013,.0022,0,sy+.056,sz+.008,red,'z',12);
      B.sph(glow,.0036,0,sy+.056,sz+.008,red);
      aimY=sy+.056;break;
    }
    case 'scope2':{
      // Compact 2x ACOG prism scope with stepped bell, backup iron & glass
      const cy=sy+.058;
      B.chamf(hw,.034,.024,.12,0,sy+.012,sz,dk,0,0,0,.004);
      for(const oz of [-.045,.045])B.chamf(hw,.046,.044,.024,0,sy+.032,sz+oz,mt,0,0,0,.005);
      B.cyl(hw,.03,.03,.2,0,cy,sz,dk,'z',12);
      B.cyl(hw,.031,.039,.058,0,cy,sz-.12,dk,'z',12);
      B.cyl(hw,.034,.03,.046,0,cy,sz+.11,dk,'z',12);
      B.cyl(hw,.014,.014,.024,0,cy+.032,sz,acc,'y',8);
      B.cyl(lens,.029,.029,.004,0,cy,sz+.132,cyn,'z',12);
      B.cyl(lens,.034,.034,.004,0,cy,sz-.148,cyn,'z',12);
      B.sph(glow,.0045,0,cy,sz+.128,red);
      aimY=cy;break;
    }
    case 'scope':{
      // Long 4x variable sniper scope with sunshade, dual rings, turrets & lenses
      const cy=sy+.07;
      for(const oz of [-.085,.085]){
        B.chamf(hw,.036,.04,.026,0,sy+.022,sz+oz,dk,0,0,0,.004);
        B.ring(hw,.038,.007,0,cy,sz+oz,mt,'z',12);
      }
      B.cyl(hw,.033,.033,.32,0,cy,sz,dk,'z',12);
      B.cyl(hw,.036,.052,.09,0,cy,sz-.19,dk,'z',12); // objective bell
      B.cyl(hw,.054,.054,.045,0,cy,sz-.25,0x1d2328,'z',12); // sunshade
      B.cyl(hw,.044,.034,.065,0,cy,sz+.18,dk,'z',12); // ocular bell
      // Elevation & windage turrets + zoom lever
      B.cyl(hw,.017,.017,.034,0,cy+.042,sz,acc,'y',8);
      B.cyl(hw,.016,.016,.034,.042,cy,sz,acc,'x',8);
      B.box(hw,.008,.032,.01,.028,cy+.03,sz+.12,mt,0,0,-.45);
      B.cyl(lens,.039,.039,.004,0,cy,sz+.212,cyn,'z',12);
      B.cyl(lens,.048,.048,.004,0,cy,sz-.268,cyn,'z',12);
      aimY=cy;break;
    }
  }
  return aimY;
}

/* ---------- kill tracker LED display ---------- */
function drawKillCounter(cv,val,accent){
  const g=cv.getContext('2d');
  g.fillStyle='#080d10';g.fillRect(0,0,128,64);
  g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=4;g.strokeRect(2,2,124,60);
  g.fillStyle='rgba(255,255,255,.06)';for(let y=6;y<60;y+=6)g.fillRect(4,y,120,2);
  g.fillStyle=accent||'#ff8a2a';g.font='700 38px monospace';g.textAlign='center';g.textBaseline='middle';
  g.fillText(String(Math.max(0,val|0)).padStart(5,'0').slice(-5),64,35);
}
function makeKillCounter(g,B,hw,x,y,z,item){
  // Angled metal bezel merged into hw (0 extra draw calls)
  B.chamf(hw,.018,.044,.076,x,y,z,0x1a1f24,0,.22,0,.004);
  const cv=document.createElement('canvas');cv.width=128;cv.height=64;
  const accent=PALS[skinOf(item).pal][3];
  drawKillCounter(cv,item.k|0,accent);
  const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.066,.034),new THREE.MeshBasicMaterial({map:tex}));
  m.position.set(x-.0105,y,z);m.rotation.y=-Math.PI/2+.22;
  m.userData.ownMap=1;m.userData.ol=1;
  g.add(m);
  g.userData.counter=m;g.userData.counterCv=cv;g.userData.counterTex=tex;
  g.userData.counterItem=item;g.userData.counterVal=item.k|0;g.userData.counterCol=accent;
}

/* ---------- buildGun ---------- */
function buildGun(spec,item,sk,arms,dual,handMode){
  const A=ARCH[spec.arch];
  if(dual&&A.pistol&&!A.energy){
    const dg=new THREE.Group();
    const rGun=buildGun(spec,item,sk,arms,false,1);
    const lGun=buildGun(spec,item,sk,arms,false,-1);
    const ox=arms?.34:.14;
    rGun.position.x=ox;lGun.position.x=-ox;
    if(!arms){rGun.rotation.y=-.14;lGun.rotation.y=.14}
    dg.add(rGun);dg.add(lGun);
    dg.userData={dual:true,rGun,lGun,flash:rGun.userData.flash,mz:rGun.userData.mz,aimX:0,aimY:.1,aimZ:-.46,relType:rGun.userData.relType};
    return dg;
  }
  const g=new THREE.Group(),B=makeGunBuilder();
  const mk=makerOf(spec);
  const bodyMat=gunBodyMat(spec,item);
  if(item){const tk='i'+item.u;retainItemTex(tk);g.userData.texKey=tk}
  const vcMat=gunVCMat(58),vcHandMat=gunVCMat(28);
  const dk=0x171c20,dk2=0x262d34,mt=0x6b7680,acc=item?new THREE.Color(PALS[skinOf(item).pal][3]).getHex():C.orange;
  const colBody=spec.col;
  const body=[],hw=[],glow=[],lens=[],bolt=[],mag=[],ammo=[],shell=[],spin=[],rHand=[],lHand=[];
  // For arms=false (loot/preview), fold moving parts into static hw so total draw calls stay <= 4.
  const bDst=arms?bolt:hw,mDst=arms?mag:hw,aDst=arms?ammo:hw,spDst=arms?spin:hw;
  let boltRest=[0,0,0],magRest=[0,0,0],ammoRest=[0,0,0],spinRest=[0,0,0],rHandRest=[0,0,0],lHandRest=[0,0,0];
  let aimX=0,aimY=.12,aimZ=-.46,mz=-.8,relType='mag';

  if(A.id==='bow'){
    relType='bow';aimZ=-.42;mz=-.75;
    // Sculpted machined compound riser with open sight window
    B.chamf(hw,.042,.24,.062,0,-.01,-.11,dk,0,0,0,.008);
    B.chamf(hw,.036,.12,.042,0,.04,-.15,dk2,0,0,0,.006); // arrow shelf & stabilizer boss
    B.cyl(hw,.016,.012,.14,0,-.06,-.2,mt,'z',8); // front stabilizer rod
    B.cyl(hw,.022,.022,.026,0,-.06,-.28,acc,'z',8);
    // Swept bevelled bow limbs + cam pulleys at tips
    for(const s of [-1,1]){
      B.chamf(body,.038,.34,.044,0,s*.24,-.07,colBody,s*.28,0,0,.008);
      B.chamf(body,.03,.24,.034,0,s*.48,.03,colBody,s*.72,0,0,.007);
      B.cyl(hw,.036,.036,.018,0,s*.58,.11,acc,'x',10);
      B.cyl(hw,.014,.014,.024,0,s*.58,.11,mt,'x',8);
    }
    // Bowstring (animates back/forward on shot & draw)
    boltRest=[0,0,.135];
    B.cyl(bDst,.004,.004,1.14,0,0,arms?0:.135,mt,'y',6);
    B.box(bDst,.012,.024,.012,0,.02,arms?0:.135,acc); // nock point
    // Loaded arrow (hidden when empty!)
    ammoRest=[0,.02,-.24];
    const ay=arms?0:.02,az=arms?0:-.24;
    B.cyl(aDst,.0075,.0075,.78,0,ay,az,0x283038,'z',8);
    // Broadhead blade tip pointing toward -Z
    B.cyl(aDst,.022,.002,.095,0,ay,az-.43,mt,'z',4);
    B.box(aDst,.032,.004,.07,0,ay,az-.41,0xd8e2ea);
    B.box(aDst,.004,.032,.07,0,ay,az-.41,0xd8e2ea);
    // Triple fletching vanes
    for(let k=0;k<3;k++){const an=k*2.094;B.box(aDst,.004,.028,.08,Math.sin(an)*.014,ay+Math.cos(an)*.014,az+.31,acc,0,0,-an)}
    // Bow sight
    if(spec.sight==='scope2'||spec.sight==='scope')aimY=addSight(B,hw,glow,lens,spec.sight,-.14,.065,-.2,-.14,-.08,dk,mt,acc);
    else if(spec.sight!=='iron'){
      B.ring(hw,.028,.005,0,.088,-.15,dk,'z',12);B.box(hw,.012,.04,.012,0,.056,-.15,mt);
      B.box(lens,.042,.042,.003,0,.088,-.15,0x58f2e4);B.sph(glow,.0045,0,.088,-.15,0xff342a);
      aimY=.088;
    }else{B.ring(hw,.022,.004,0,.055,-.15,dk,'z',10);B.sph(glow,.004,0,.055,-.15,0x48ff7a);aimY=.055}
    addMakerHabit(B,hw,glow,mk,A,-.14,.05,.2,.045,.15,-.3,dk,mt,acc);
    if(item&&item.tr)makeKillCounter(g,B,hw,-.028,.01,-.11,item);
    if(arms){
      addGlovedHand(B,lHand,false,-.004,-.045,-.11,sk,'vfg');
      addGlovedHand(B,rHand,true,.014,.016,.125,sk,'bow');
    }
  }else if(A.id==='spear'){
    relType='spear';aimZ=-.46;mz=-1.05;
    // Spear shaft uses finish bodyMat; hardware/head uses vcMat. Both toggle visibility together when empty!
    ammoRest=[0,0,0];
    B.cyl(body,.018,.016,1.42,0,.03,-.24,colBody,'z',10);
    for(let k=0;k<6;k++)B.cyl(aDst,.021,.021,.022,0,.03,-.05+k*.032,k%2?dk:acc,'z',8);
    // Glowing energy collar behind spearhead
    B.cyl(aDst,.02,.026,.07,0,.03,-.95,dk,'z',8);
    B.ring(glow,.024,.005,0,.03,-.94,0x58f2e4,'z',10);
    // Razor diamond-profile twin-edged spearhead pointing toward -Z
    B.cyl(aDst,.038,.003,.26,0,.03,-1.12,mt,'z',4);
    B.box(aDst,.068,.008,.18,0,.03,-1.08,0xdce4ea);
    B.cyl(aDst,.022,.003,.24,0,.03,-1.1,dk2,'z',4);
    // Rear stabilizer fins
    for(const s of [-1,1]){B.trap(aDst,.044,.01,.006,.16,0,.03,.42,acc,0,0,s*Math.PI/2);B.trap(aDst,.044,.01,.006,.16,0,.03,.42,acc)}
    if(spec.sight==='dot'){B.ring(aDst,.02,.004,0,.068,-.35,dk,'z',10);B.sph(glow,.004,0,.068,-.35,0xff342a);aimY=.068}
    else aimY=.038;
    addMakerHabit(B,aDst,glow,mk,A,-.3,.1,.08,.04,.4,-.9,dk,mt,acc);
    if(item&&item.tr)makeKillCounter(g,B,aDst,-.022,.038,-.06,item);
    if(arms)addGlovedHand(B,rHand,true,0,.03,.03,sk,'spear');
  }else if(A.id==='crossbow'){
    relType='bow';aimZ=-.46;mz=-.74;
    const rl=A.rl,z0=.14,rf=z0-rl,rh=.10,rw=.074,top=rh/2,isWood=mk===4;
    // Grooved crossbow stock chassis & forward bolt flight rail
    B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.014);
    B.chamf(hw,.054,.026,rl+.30,0,top+.008,z0-(rl+.30)/2,dk,0,0,0,.005); // grooved flight deck
    B.box(hw,.016,.012,rl+.28,0,top+.020,z0-(rl+.28)/2,0x0b0e11); // bolt channel
    // Horizontal swept prod limbs + compound cams + foot stirrup
    for(const s of [-1,1]){
      B.chamf(body,.30,.028,.052,s*.16,.016,rf-.10,colBody,0,s*-.34,0,.006);
      B.chamf(body,.16,.024,.038,s*.34,.016,rf-.01,colBody,0,s*-.62,0,.005);
      B.cyl(hw,.030,.030,.022,s*.40,.016,rf+.06,acc,'y',10);
      B.cyl(hw,.012,.012,.028,s*.40,.016,rf+.06,mt,'y',8);
    }
    B.ring(hw,.068,.009,0,-.01,rf-.32,dk,'y',12); // front stirrup
    // Horizontal bowstring (animates on shot in bolt)
    boltRest=[0,.018,rf+.05];
    B.cyl(bDst,.004,.004,.78,0,arms?0:boltRest[1],arms?0:boltRest[2],mt,'x',6);
    // Loaded tactical crossbow bolt (hidden when empty!)
    ammoRest=[0,top+.022,rf-.08];
    const ay=arms?0:ammoRest[1],az=arms?0:ammoRest[2];
    B.cyl(aDst,.008,.008,.56,0,ay,az,0x283038,'z',8);
    B.cyl(aDst,.020,.002,.085,0,ay,az-.31,mt,'z',4);
    for(let k=0;k<3;k++){const an=k*2.094;B.box(aDst,.004,.022,.06,Math.sin(an)*.012,ay+Math.cos(an)*.012,az+.22,acc,0,0,-an)}
    B.grip(hw,0,-top-.064,z0-.064,-.32,isWood?0x6e4120:dk,mt,dk2,false);
    addStock(B,body,hw,spec.stock,z0,rh,rw,colBody,dk,mt,acc,isWood);
    aimY=addSight(B,hw,glow,lens,spec.sight,z0-rl*.4,top+.028,mz,rf,z0,dk,mt,acc);
    addMakerHabit(B,hw,glow,mk,A,rf,z0,rh,rw,.28,mz,dk,mt,acc);
    if(item&&item.tr)makeKillCounter(g,B,hw,-(rw/2+.011),.012,z0-rl*.28,item);
    if(arms){
      addGlovedHand(B,rHand,true,0,-top-.064,z0-.064,sk,'gun');
      addGlovedHand(B,lHand,false,0,-top-.012,rf+.04,sk,'gun');
    }
  }else{
    // All firearms + bazooka + chain gun + T19 new guns
    const pist=!!A.pistol,rl=A.rl,bl=A.bl*spec.bl,z0=.15,rf=z0-rl;
    const rh=A.id==='at'?.15:A.id==='lmg'||A.id==='minigun'?.155:A.id==='flame'?.145:A.id==='railgun'?.14:A.id==='autosg'||A.id==='launcher'||A.id==='minegun'?.138:A.id==='chain'?.14:A.id==='energy'||A.id==='lightning'||A.id==='ice'||A.id==='laser'?.126:A.id==='compact'?.115:pist?.105:.122;
    const rw=A.id==='at'||A.id==='minigun'?.15:A.id==='lmg'||A.id==='flame'||A.id==='minegun'?.115:A.id==='chain'||A.id==='railgun'?.115:A.id==='autosg'||A.id==='sawnoff'||A.id==='launcher'?.102:A.id==='energy'||A.id==='lightning'||A.id==='ice'||A.id==='laser'?.094:A.id==='compact'?.074:pist?.072:.086;
    const top=rh/2;
    const isWood=mk===4;
    mz=rf-bl;

    if(A.id==='at'){
      relType='at';aimZ=-.48;
      // Heavy octagonal/cylindrical shoulder-fired launcher tube
      B.cyl(body,.078,.078,rl+bl*.55,0,.01,z0-(rl+bl*.55)/2,colBody,'z',12);
      // Front blast collar & rear flared venturi exhaust cone
      B.cyl(hw,.082,.092,.09,0,.01,mz+.06,dk,'z',12);
      B.ring(hw,.086,.01,0,.01,mz+.015,acc,'z',12);
      B.cyl(hw,.068,.068,.02,0,.01,mz+.04,0x060708,'z',12); // hollow bore
      B.cyl(hw,.115,.08,.22,0,.01,z0+.11,dk,'z',12); // rear exhaust funnel
      B.cyl(hw,.095,.095,.02,0,.01,z0+.21,0x090b0d,'z',12);
      // Side reinforcing bands & top optic rail
      for(let k=0;k<3;k++)B.cyl(hw,.083,.083,.022,0,.01,z0-.12-k*.24,dk2,'z',12);
      B.chamf(hw,.046,.022,.28,0,top+.018,z0-rl*.45,dk,0,0,0,.005);
      // Forward support grip
      B.chamf(hw,.044,.12,.048,0,-top-.05,rf-.06,dk,.18,0,0,.008);
      // Loaded finned rocket warhead protruding from front bore (hidden when empty!)
      ammoRest=[0,.01,mz-.03];
      const ry=arms?0:.01,rz=arms?0:mz-.03;
      B.cyl(aDst,.062,.054,.16,0,ry,rz,0x3d4834,'z',10);
      B.cyl(aDst,.054,.012,.11,0,ry,rz-.13,0xff6424,'z',10); // orange warhead nose
      B.cyl(aDst,.058,.058,.022,0,ry,rz-.04,0xffd040,'z',10); // hazard band
      for(let k=0;k<4;k++){const an=k*Math.PI/2+.785;B.box(aDst,.008,.07,.06,Math.cos(an)*.045,ry+Math.sin(an)*.045,rz+.06,mt,0,0,an)}
    }else if(A.id==='chain'){
      relType='chain';aimZ=-.47;
      // Industrial twin-rail tether launcher chassis
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.016);
      // Twin magnetic launch rails extending forward
      for(const s of [-1,1]){
        B.chamf(hw,.026,.042,bl+.08,s*.044,.012,rf-bl/2-.02,dk,0,0,0,.006);
        B.box(hw,.008,.014,bl,s*.032,.012,rf-bl/2,mt);
        B.box(glow,.006,.008,bl*.85,s*.028,.022,rf-bl/2,0xffa82a);
      }
      // Front grapple spreader claws (recoil in bolt)
      boltRest=[0,.012,mz];
      for(const s of [-1,1]){
        B.trap(bDst,.022,.008,.055,.09,s*.054,arms?0:.012,arms?0:mz,mt,0,s*.25,0);
      }
      // Side winch motor housing + tension gauge
      B.cyl(hw,.042,.042,.12,rw/2+.028,.005,z0-rl*.4,dk2,'x',10);
      B.box(glow,.01,.026,.055,-(rw/2+.008),.02,z0-rl*.35,0x48f2ff);
      // Loaded barbed chain-anchor bolt seated between rails (hidden when empty!)
      ammoRest=[0,.012,rf-bl*.45];
      const ay=arms?0:.012,az=arms?0:rf-bl*.45;
      B.cyl(aDst,.018,.018,bl*.95,0,ay,az,mt,'z',8);
      B.cyl(aDst,.034,.004,.11,0,ay,az-bl*.52,acc,'z',6);
      for(const s of [-1,1])B.trap(aDst,.036,.008,.012,.07,s*.022,ay,az-bl*.42,mt,0,s*-.45,0);
      // Chain links looping into winch
      for(let k=0;k<4;k++)B.ring(aDst,.014,.004,0,ay-.025-k*.012,az+bl*.25,0x8a949e,k%2?'x':'y',6);
    }else if(A.id==='energy'){
      relType='energy';aimZ=-.46;
      // Sleek chamfered pulse receiver + upper/lower emitter cowls framing the glowing core
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.018);
      B.chamf(body,rw*.86,.032,bl*.74,0,top+.002,rf-bl*.37,colBody,0,0,0,.009);
      B.chamf(body,rw*.8,.028,bl*.68,0,-top+.008,rf-bl*.34,colBody,0,0,0,.008);
      // Glowing cyan plasma core & front emitter lens (replaces hollow ballistic barrel bore)
      B.cyl(glow,.021,.021,bl+.04,0,.008,rf-bl/2,0x48f2ff,'z',10);
      B.cyl(glow,.015,.015,.024,0,.008,mz-.008,0xc8ffff,'z',10);
      B.ring(glow,.029,.0045,0,.008,mz-.008,0x48f2ff,'z',12);
      for(const s of [-1,1])B.box(glow,.008,.018,rl*.46,s*(rw/2+.005),.006,z0-rl*.48,0x48f2ff);
      // 4 magnetic accelerator coils + twin side rail struts + emitter focus prongs
      for(let k=0;k<4;k++)B.ring(hw,.042,.0085,0,.008,rf-.04-k*(bl*.22),k%2?mt:0xb87333,'z',12);
      for(const s of [-1,1]){
        B.chamf(hw,.016,.034,bl*.92,s*.048,.008,rf-bl*.46,dk,0,0,0,.005);
        B.trap(hw,.034,.012,.018,.075,0,.008+s*.036,mz-.025,dk2);
      }
      // Top optic rail & angled thermal cooling louver vents
      B.chamf(hw,.048,.018,rl*.9,0,top+.01,z0-rl/2,dk,0,0,0,.004);
      for(let k=0;k<5;k++)B.box(hw,rw+.012,.014,.018,0,.024,z0-rl*.22-k*.042,dk2,.4,0,0);
      // Underslung capacitor cell pack (static; heat-based weapon has no removable mag)
      B.chamf(hw,.062,.076,.16,0,-top-.034,z0-rl*.52,dk,0,0,0,.01);
      B.box(glow,.066,.014,.11,0,-top-.034,z0-rl*.52,0x48f2ff);
      // Sliding thermal vent fins (recoil & open with heat in updateVM)
      boltRest=[0,.008,rf-bl*.28];
      for(const s of [-1,1])B.chamf(bDst,.014,.046,.13,s*(rw/2+.01),arms?0:boltRest[1],arms?0:boltRest[2],acc,0,0,0,.004);
      mz-=.045;
    }else if(A.id==='sawnoff'){
      relType='break';aimZ=-.44;
      // Chunky break-action receiver + twin side-by-side sawn-off barrels + exposed hammers
      B.chamf(body,rw,rh*.82,rl,0,-.01,z0-rl/2,colBody,0,0,0,.014);
      B.chamf(hw,rw*.92,.056,bl*.78,0,-.038,rf-bl*.39,0x6e4120,0,0,0,.01); // wood forend
      for(const s of [-1,1])B.barrel(hw,.028,bl+.04,s*.029,.022,rf-bl/2,mt,0x050607,10);
      B.box(hw,.022,.014,bl*.9,0,.042,rf-bl*.45,dk); // center rib
      // Twin exposed hammers (in bolt)
      boltRest=[0,top+.005,z0-.04];
      for(const s of [-1,1])B.chamf(bDst,.014,.04,.022,s*.024,arms?0:boltRest[1],arms?0:boltRest[2],mt,.45,0,0,.003);
      // Loaded twin red shotgun shells visible during break-action reload
      ammoRest=[0,.022,rf+.02];
      for(const s of [-1,1]){B.cyl(aDst,.015,.015,.06,s*.029,arms?0:ammoRest[1],arms?0:ammoRest[2],0xc03228,'z',8);B.cyl(aDst,.016,.016,.016,s*.029,arms?0:ammoRest[1],(arms?0:ammoRest[2])+.032,0xd8a83c,'z',8)}
    }else if(A.id==='launcher'){
      relType='break';aimZ=-.46;
      // Heavy break-action 40mm grenade launcher with wide barrel, hinge latch & ladder sight
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.016);
      B.barrel(hw,.050,bl+.06,0,.024,rf-bl/2,dk2,0x060708,14);
      B.ring(hw,.054,.008,0,.024,mz+.02,acc,'z',14);
      B.chamf(hw,.076,.056,bl*.74,0,-.042,rf-bl*.37,dk,0,0,0,.01); // ribbed forend
      for(let k=0;k<4;k++)B.box(hw,.082,.012,.018,0,-.042,rf-.04-k*.045,dk2);
      B.chamf(hw,.042,.042,.034,0,top+.02,rf+.02,mt,0,0,0,.005); // breech latch
      // Loaded 40mm gold-nosed grenade shell (visible on reload)
      ammoRest=[0,.024,rf+.03];
      B.cyl(aDst,.040,.040,.08,0,arms?0:ammoRest[1],arms?0:ammoRest[2],0x485c2a,'z',10);
      B.cyl(aDst,.036,.012,.05,0,arms?0:ammoRest[1],(arms?0:ammoRest[2])-.06,0xd8a83c,'z',10);
    }else if(A.id==='flame'){
      relType='energy';aimZ=-.48;
      // Heavy industrial flamethrower: armored chassis, perforated heat shield, pilot flame & twin pressurized tanks
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.018);
      B.barrel(hw,.034,bl+.08,0,.012,rf-bl/2-.02,dk2,0x100806,12);
      // Perforated barrel heat shroud + nozzle flange
      B.cyl(hw,.046,.046,bl*.72,0,.012,rf-bl*.36,dk,'z',12);
      for(let k=0;k<4;k++)B.ring(hw,.050,.006,0,.012,rf-.05-k*.07,mt,'z',10);
      B.cyl(hw,.048,.038,.055,0,.012,mz-.04,acc,'z',10);
      // Glowing pilot-light igniter flame beneath nozzle
      B.cyl(hw,.008,.008,.10,0,-.038,mz-.02,mt,'z',6);
      B.sph(glow,.018,0,-.022,mz-.075,0xff8a24);
      B.sph(glow,.010,0,-.016,mz-.078,0xfff0a0);
      // Twin underslung pressurized orange/red fuel tanks + pressure gauge
      for(const s of [-1,1]){
        B.cyl(hw,.044,.044,.28,s*.048,-top-.038,z0-rl*.52,0xc83a24,'z',12);
        B.cyl(hw,.046,.046,.024,s*.048,-top-.038,z0-rl*.32,0xe8a832,'z',12);
        B.cyl(hw,.046,.046,.024,s*.048,-top-.038,z0-rl*.72,0xe8a832,'z',12);
      }
      B.cyl(glow,.022,.022,.016,-(rw/2+.012),.02,z0-rl*.4,0xffa838,'x',10); // pressure dial
      boltRest=[0,.012,rf-.06];
      for(const s of [-1,1])B.chamf(bDst,.014,.04,.09,s*(rw/2+.012),arms?0:boltRest[1],arms?0:boltRest[2],acc,0,0,0,.004);
      mz-=.07;
    }else if(A.id==='minigun'){
      relType='mag';aimZ=-.50;
      // Heavy electric rotary mini-gun: motor housing, top chainsaw carry handle & 6-barrel rotating cluster (in spin!)
      B.chamf(body,rw,rh,rl,0,-.01,z0-rl/2,colBody,0,0,0,.022);
      // Top chainsaw-style carry bar & rear motor vents
      B.chamf(hw,.032,.024,.30,0,top+.068,z0-rl*.48,dk,0,0,0,.006);
      B.box(hw,.032,.07,.026,0,top+.032,z0-rl*.18,dk2);
      B.box(hw,.032,.07,.026,0,top+.032,z0-rl*.78,dk2);
      for(let k=0;k<4;k++)B.box(hw,rw+.012,.016,.022,0,.01,z0-.08-k*.065,0x0c0f12);
      // Rotating 6-barrel cluster + 2 clamp discs (in spin sub-mesh so updateVM spins it!)
      spinRest=[0,.008,rf-bl/2];
      const sy_=arms?0:spinRest[1],sz_=arms?0:spinRest[2];
      for(let k=0;k<6;k++){
        const an=k/6*Math.PI*2;
        B.barrel(spDst,.013,bl+.04,Math.cos(an)*.042,sy_+Math.sin(an)*.042,sz_,mt,0x050607,8);
      }
      B.cyl(spDst,.060,.060,.026,0,sy_,sz_-bl*.36,dk,'z',12);
      B.cyl(spDst,.060,.060,.026,0,sy_,sz_+bl*.18,dk2,'z',12);
      B.cyl(spDst,.020,.020,bl+.02,0,sy_,sz_,dk,'z',8);
      // Side ammo feed chute
      B.chamf(hw,.042,.08,.12,rw/2+.02,-.04,z0-rl*.5,dk2,0,0,0,.006);
    }else if(A.id==='lightning'){
      relType='energy';aimZ=-.46;
      // Tesla arc emitter: copper coil rings, ceramic insulators, 3-prong arc fork & glowing blue-white core
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.018);
      B.cyl(glow,.018,.018,bl+.04,0,.01,rf-bl/2,0x8cf4ff,'z',10);
      for(let k=0;k<5;k++){
        const cz=rf-.03-k*(bl*.18);
        B.ring(hw,.046,.009,0,.01,cz,k%2?0xc87832:0xd8dfe4,'z',12);
      }
      // 3-prong Tesla focus fork at muzzle + glowing arc core
      for(let k=0;k<3;k++){
        const an=k*2.094+.52;
        B.chamf(hw,.016,.016,.12,Math.cos(an)*.046,.01+Math.sin(an)*.046,mz-.04,mt,0,0,0,.004);
        B.sph(glow,.012,Math.cos(an)*.044,.01+Math.sin(an)*.044,mz-.10,0xffffff);
      }
      B.sph(glow,.020,0,.01,mz-.03,0x8cf4ff);
      // Side capacitor tubes & sliding thermal vents
      for(const s of [-1,1]){
        B.cyl(glow,.016,.016,rl*.6,s*(rw/2+.016),.005,z0-rl*.5,0x66e6ff,'z',8);
        B.ring(hw,.020,.005,s*(rw/2+.016),.005,z0-rl*.32,dk,'z',8);
        B.ring(hw,.020,.005,s*(rw/2+.016),.005,z0-rl*.68,dk,'z',8);
      }
      B.chamf(hw,.048,.018,rl*.88,0,top+.01,z0-rl/2,dk,0,0,0,.004);
      boltRest=[0,.01,rf-bl*.24];
      for(const s of [-1,1])B.chamf(bDst,.014,.044,.12,s*(rw/2+.014),arms?0:boltRest[1],arms?0:boltRest[2],0xc87832,0,0,0,.004);
      mz-=.08;
    }else if(A.id==='ice'){
      relType='mag';aimZ=-.46;
      // Cryo projector rifle: frosted shroud, triple radiator fins, glowing cryo core & crystalline muzzle diffuser
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.016);
      B.chamf(hw,rw*.94,.10,bl*.78,0,.004,rf-bl*.39,0x2a3c48,0,0,0,.012);
      // Triple frosted radiator fins along barrel
      for(let k=0;k<4;k++)B.chamf(hw,rw+.022,.02,.032,0,.012,rf-.05-k*.065,0x9ad8ee,0,0,0,.004);
      // Glowing cryo conduit & crystalline muzzle nozzle
      B.cyl(glow,.020,.020,bl+.04,0,.012,rf-bl/2,0x7ae8ff,'z',8);
      B.cyl(glow,.030,.018,.07,0,.012,mz-.03,0xc8f8ff,'z',6);
      for(const s of [-1,1])B.trap(glow,.012,.004,.024,.09,s*.036,.012,mz-.03,0x8ef4ff);
      B.chamf(hw,.048,.018,rl*.9,0,top+.01,z0-rl/2,dk,0,0,0,.004);
      boltRest=[0,.02,z0-rl*.38];
      B.box(bDst,rw+.006,.02,.05,0,arms?0:boltRest[1],arms?0:boltRest[2],0x8ef4ff);
      mz-=.05;
    }else if(A.id==='minegun'){
      relType='mag';aimZ=-.46;
      // Industrial magnetic mine-layer: flat wide launch chute, amber arming strips & visible loaded proximity mine
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.018);
      // Flat wide twin-plate magnetic launch chute
      B.chamf(hw,.13,.026,bl+.08,0,.042,rf-bl/2-.02,dk,0,0,0,.006);
      B.chamf(hw,.13,.026,bl+.08,0,-.022,rf-bl/2-.02,dk,0,0,0,.006);
      for(const s of [-1,1]){
        B.box(hw,.016,.056,bl+.04,s*.062,.01,rf-bl/2,dk2);
        B.box(glow,.010,.016,rl*.55,s*(rw/2+.008),.015,z0-rl*.5,0xff942e);
      }
      B.chamf(hw,.052,.02,rl*.85,0,top+.01,z0-rl/2,dk,0,0,0,.004);
      // Visible proximity mine seated in launch chute (hides when empty!)
      ammoRest=[0,.01,rf-bl*.55];
      const ay_=arms?0:ammoRest[1],az_=arms?0:ammoRest[2];
      B.cyl(aDst,.046,.046,.024,0,ay_,az_,0x2a3238,'y',6);
      B.cyl(aDst,.030,.030,.028,0,ay_+.004,az_,0xff942e,'y',6);
      boltRest=[0,.01,rf-.02];
      B.box(bDst,.09,.018,.04,0,arms?0:boltRest[1],arms?0:boltRest[2],mt);
      mz-=.04;
    }else if(A.id==='railgun'){
      relType='mag';aimZ=-.48;
      // Heavy twin-rail electromagnetic accelerator with glowing cyan core channel & induction ribs
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.018);
      B.chamf(hw,.054,.02,rl*.94,0,top+.01,z0-rl/2,dk,0,0,0,.004);
      // Twin upper & lower magnetic rails with visible open core gap
      for(const s of [-1,1]){
        B.chamf(hw,.068,.034,bl+.08,0,.014+s*.036,rf-bl/2-.02,dk,0,0,0,.006);
        B.box(hw,.074,.010,bl*.92,0,.014+s*.024,rf-bl/2,mt);
        B.box(glow,.014,.012,bl+.02,s*.022,.014,rf-bl/2,0x48f2ff);
      }
      B.cyl(glow,.012,.012,bl+.04,0,.014,rf-bl/2,0xd8ffff,'z',8);
      // Induction coils & copper capacitor banks along receiver/rails
      for(let k=0;k<5;k++){
        const cz=rf-.05-k*(bl*.18);
        B.chamf(hw,.094,.098,.024,0,.014,cz,k%2?0xb87333:dk2,0,0,0,.005);
        B.box(glow,.098,.012,.012,0,.014,cz,0x7ae8ff);
      }
      for(const s of [-1,1])B.cyl(glow,.016,.016,rl*.48,s*(rw/2+.012),.012,z0-rl*.5,0x48f2ff,'z',8);
      boltRest=[0,.014,rf-bl*.22];
      for(const s of [-1,1])B.chamf(bDst,.014,.052,.14,s*(rw/2+.014),arms?0:boltRest[1],arms?0:boltRest[2],acc,0,0,0,.004);
      mz-=.06;
    }else if(A.id==='laser'){
      relType='energy';aimZ=-.46;
      // Sleek precision optical laser rifle: dorsal heatsink fins, crimson prism core & focusing lens nose
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,.018);
      B.chamf(body,rw*.82,.030,bl*.72,0,top+.004,rf-bl*.36,colBody,0,0,0,.008);
      B.chamf(hw,rw*.88,.082,bl*.74,0,-.006,rf-bl*.37,dk,0,0,0,.01);
      // Crimson-magenta glowing optical emitter core & focusing prism lens
      B.cyl(glow,.018,.018,bl+.05,0,.012,rf-bl/2,0xff385c,'z',10);
      B.cyl(glow,.024,.014,.065,0,.012,mz-.03,0xff8aa0,'z',8);
      B.ring(glow,.028,.0045,0,.012,mz-.015,0xff385c,'z',12);
      // Dorsal radiator heatsink fins & side optical conduits
      for(let k=0;k<6;k++)B.box(hw,rw+.018,.014,.014,0,.028,rf-.03-k*(bl*.13),mt);
      for(const s of [-1,1])B.box(glow,.008,.014,rl*.58,s*(rw/2+.006),.008,z0-rl*.5,0xff385c);
      B.chamf(hw,.048,.018,rl*.9,0,top+.01,z0-rl/2,dk,0,0,0,.004);
      // Underslung battery cell pack
      B.chamf(hw,.058,.068,.15,0,-top-.03,z0-rl*.52,dk,0,0,0,.009);
      B.box(glow,.062,.014,.10,0,-top-.03,z0-rl*.52,0xff385c);
      boltRest=[0,.012,rf-bl*.26];
      for(const s of [-1,1])B.chamf(bDst,.012,.042,.12,s*(rw/2+.01),arms?0:boltRest[1],arms?0:boltRest[2],acc,0,0,0,.004);
      mz-=.06;
    }else{
      // Core bevelled receiver tailored per firearm archetype
      B.chamf(body,rw,rh,rl,0,0,z0-rl/2,colBody,0,0,0,pist?.012:.016);
      // Lower receiver / magwell flare
      if(!pist){
        B.chamf(hw,rw*.88,.048,rl*.52,0,-top+.006,z0-rl*.46,dk,0,0,0,.008);
        B.trap(hw,rw*.94,rw*.82,.042,.11,0,-top-.012,z0-rl*.54,dk2); // bevelled magwell funnel
      }
      // Top rail / pistol slide / archetype signature features
      if(pist&&A.magT!=='cyl'){
        // Reciprocating pistol slide with serrations & ejection port (in bolt!)
        boltRest=[0,top+.016,z0-rl/2-.012];
        const by=arms?0:boltRest[1],bz=arms?0:boltRest[2];
        B.chamf(bDst,rw+.008,.052,rl+.04,0,by,bz,mt,0,0,0,.01);
        B.box(bDst,rw+.012,.024,.045,0,by+.008,bz-.01,0x0b0e11); // ejection port
        for(let k=0;k<5;k++)B.box(bDst,rw+.014,.034,.007,0,by,bz+rl*.36-k*.014,dk);
        // Under-barrel accessory rail
        B.box(hw,rw*.72,.018,rl*.42,0,-.042,rf+.04,dk);
      }else if(A.magT==='cyl'){
        // Revolver sculpted frame, top rib, underlug & exposed hammer (hammer in bolt!)
        B.chamf(body,rw*.86,.038,rl+bl*.85,0,top+.018,z0-(rl+bl*.85)/2,colBody,0,0,0,.008);
        B.chamf(hw,rw*.74,.05,bl*.78,0,-.024,rf-bl*.39,dk2,0,0,0,.008); // underlug
        for(let k=0;k<4;k++)B.box(hw,rw*.9,.012,.022,0,top+.018,rf-.04-k*(bl*.2),0x0c0e11); // vent rib slots
        boltRest=[0,top+.015,z0-.012];
        B.chamf(bDst,.018,.044,.024,0,arms?0:boltRest[1],arms?0:boltRest[2],mt,.45,0,0,.004); // hammer
      }else{
        // Rifle/SMG/Shotgun/LMG/DMR/Burst/AutoSG top picatinny rail
        B.chamf(hw,.05,.02,rl*.94,0,top+.01,z0-rl/2,dk,0,0,0,.004);
        for(let k=0;k<Math.floor(rl/.048);k++)B.box(hw,.058,.009,.018,0,top+.022,z0-.03-k*.048,dk2);
        // Side ejection port
        B.box(hw,.008,.026,.068,rw/2+.001,.018,z0-rl*.38,0x0b0d10);
        // Reciprocating bolt / charging handle / pump
        if(A.id==='shotgun'||A.id==='slugsg'){
          // Ribbed pump forend slides back/forward along under-barrel tube!
          boltRest=[0,-.042,rf-.14];
          const py=arms?0:boltRest[1],pz=arms?0:boltRest[2];
          B.cyl(bDst,.044,.044,.18,0,py,pz,A.id==='slugsg'?dk2:isWood?0x6e4120:acc,'z',12);
          for(let k=0;k<5;k++)B.cyl(bDst,.048,.048,.012,0,py,pz+.06-k*.03,A.id==='slugsg'?acc:dk,'z',12);
        }else if(A.id==='sniper'||A.id==='sniperL'){
          // Prominent side sniper bolt handle + bolt carrier
          boltRest=[0,.022,z0-.08];
          const by=arms?0:boltRest[1],bz=arms?0:boltRest[2];
          B.cyl(bDst,.018,.018,.09,0,by,bz,mt,'z',8);
          B.cyl(bDst,.01,.01,.085,.058,by-.008,bz,mt,'x',8,0,0,-.22);
          B.sph(bDst,.021,.102,by-.02,bz,dk2);
        }else{
          // Charging handle / bolt carrier
          boltRest=[0,.02,z0-rl*.38];
          const by=arms?0:boltRest[1],bz=arms?0:boltRest[2];
          B.box(bDst,rw+.006,.02,.052,0,by,bz,mt);
          B.chamf(bDst,.036,.016,.022,rw/2+.018,by,bz,dk2,0,0,0,.004);
        }
      }
      // Archetype signature geometry
      if(A.id==='burst'){
        // Futuristic shrouded carry-bridge & forward cheek angle
        B.chamf(body,rw+.01,.045,rl*.72,0,top+.022,z0-rl*.45,colBody,0,0,0,.01);
        for(let k=0;k<3;k++)B.box(hw,rw+.016,.016,.032,0,top+.022,z0-rl*.25-k*.07,0x0c0f12);
      }else if(A.id==='lmg'){
        // Heavy hinged feed tray cover + carry handle + twin bipod legs
        B.chamf(hw,.096,.042,.18,0,top+.024,z0-rl*.62,dk2,0,0,0,.008);
        B.box(hw,.016,.045,.12,.045,top+.045,rf-.06,dk);
        for(const s of [-1,1]){
          B.cyl(hw,.011,.011,.2,s*.038,-.09,mz+.11,mt,'y',6,.12,0,s*.16);
          B.chamf(hw,.028,.018,.034,s*.054,-.185,mz+.12,dk,0,0,0,.004);
        }
      }else if(A.id==='autosg'){
        // Chunky rectangular vented combat shotgun shroud
        const hl=Math.min(bl*.85,.34);
        B.chamf(hw,rw+.006,.11,hl,0,.002,rf-hl/2,dk,0,0,0,.012);
        for(let k=0;k<4;k++)B.box(hw,rw+.012,.022,.034,0,.018,rf-.05-k*.07,0x0c0e11);
      }else if(A.id==='smg'){
        // Compact angled front handstop & stubby nose shroud
        B.chamf(hw,rw*.9,.088,.08,0,-.006,rf-.04,dk2,0,0,0,.01);
        B.trap(hw,.036,.024,.048,.045,0,-.068,rf-.05,acc);
      }else if(A.id==='compact'){
        // Ultra-compact machine-pistol PDW with integrated front knuckle-guard foregrip
        B.chamf(hw,rw*.94,.082,.07,0,-.004,rf-.035,dk,0,0,0,.008);
        B.chamf(hw,.032,.11,.026,0,-.075,rf-.035,dk2,.12,0,0,.005);
        B.box(hw,.022,.014,.08,0,-.122,rf+.005,dk);
      }else if(A.id==='sniper'||A.id==='sniperL'){
        // Fluted heavy barrel rings + forward rail & folding bipod (sleeker on light sniper)
        const nr=A.id==='sniperL'?3:4,rr=A.id==='sniperL'?.024:.03;
        for(let k=0;k<nr;k++)B.cyl(hw,rr,rr,.016,0,.012,rf-bl*.25-k*bl*.16,dk,'z',10);
        if(A.id==='sniper')for(const s of [-1,1])B.cyl(hw,.009,.009,.18,s*.034,-.045,rf-.14,mt,'z',6);
      }else if(A.id==='dmr'){
        // Extended free-float vented handguard & top rail bridge
        const hl=Math.min(bl*.78,.36);
        B.chamf(hw,rw*.88,.092,hl,0,.002,rf-hl/2,dk,0,0,0,.012);
        B.box(hw,.046,.016,hl,0,top+.006,rf-hl/2,dk2);
        for(let k=0;k<4;k++)B.box(hw,rw*.94,.016,.042,0,.006,rf-.05-k*.075,0x0b0e11);
      }else if(A.id==='slugsg'){
        // Heavy tactical ventilated heat shield over rifled barrel
        const hl=Math.min(bl*.72,.38);
        B.chamf(hw,.064,.042,hl,0,.032,rf-hl/2,dk,0,0,0,.008);
        for(let k=0;k<5;k++)B.box(hw,.068,.014,.026,0,.034,rf-.05-k*.065,0x0b0e11);
      }else if(A.id==='autopistol'){
        // Extended stick magazine base (ported compensator added in muzzle block when muzzle==='none')
        B.chamf(mDst,.042,.085,.054,0,-top-.168,z0-.034,dk,-.32,0,0,.005);
      }
      // Barrel with visible hollow bore
      const br=A.id==='shotgun'||A.id==='slugsg'?.029:A.id==='autosg'?.028:A.id==='sniper'?.023:A.id==='sniperL'?.019:pist?.019:.018;
      const by=pist?.026:.014;
      B.barrel(hw,br,bl+.02,0,by,rf-bl/2,mt,0x050607,12);
      if(!pist&&A.id!=='shotgun'&&A.id!=='slugsg'&&A.id!=='autosg')B.cyl(hw,.008,.008,bl*.62,0,by+.024,rf-bl*.31,dk2,'z',6); // gas tube
      // Standard vented handguard for rifles/LMGs
      if(A.hg&&A.id!=='dmr'&&A.id!=='autosg'){
        const hl=Math.min(bl*.75,.33);
        B.chamf(hw,rw*.94,.098,hl,0,-.004,rf-hl/2,dk,0,0,0,.012);
        for(let k=0;k<Math.floor(hl/.065);k++)B.box(hw,rw+.004,.022,.032,0,.002,rf-.04-k*.065,mt);
        B.chamf(hw,rw*.68,.02,hl*.88,0,-.056,rf-hl/2,acc,0,0,0,.005);
      }
      // Muzzle attachments (all show hollow bore!)
      if(spec.muzzle==='brake'){
        B.chamf(hw,.054,.044,.082,0,by,mz-.04,dk,0,0,0,.008);
        for(let k=0;k<3;k++)B.box(hw,.06,.024,.012,0,by,mz-.018-k*.024,0x090b0d);
        B.cyl(hw,br*.72,br*.72,.012,0,by,mz-.078,0x050607,'z',10);
        mz-=.082;
      }else if(spec.muzzle==='supp'){
        B.barrel(hw,.034,.24,0,by,mz-.12,dk,0x050607,12);
        B.cyl(hw,.038,.038,.024,0,by,mz-.018,mt,'z',12);
        for(let k=0;k<3;k++)B.ring(hw,.035,.003,0,by,mz-.06-k*.055,dk2,'z',12);
        mz-=.24;
      }else if(A.id==='slugsg'){
        B.chamf(hw,.066,.056,.07,0,by,mz-.032,dk2,0,0,0,.008);
        B.cyl(hw,br*.74,br*.74,.012,0,by,mz-.064,0x050607,'z',10);
        mz-=.068;
      }else if(A.id==='autopistol'){
        B.chamf(hw,rw*.86,.064,.075,0,.016,mz-.032,dk2,0,0,0,.008);
        for(let k=0;k<2;k++)B.box(hw,rw*.92,.018,.014,0,.034,mz-.018-k*.024,0x0a0c0f);
        mz-=.072;
      }else if(!pist&&A.id!=='shotgun'&&A.id!=='autosg'){
        B.barrel(hw,br+.009,.052,0,by,mz-.022,dk,0x050607,10);
        for(let k=0;k<4;k++){const an=k*Math.PI/2;B.box(hw,.007,.007,.03,Math.cos(an)*(br+.008),by+Math.sin(an)*(br+.008),mz-.024,0x090b0d)}
        mz-=.045;
      }
    }

    // Magazine (energy weapons use an integrated capacitor pack)
    if(!A.energy)magRest=addMagazine(B,mDst,hw,spec,A,z0,rf,rl,bl,rw,top,dk,mt,acc,arms);
    // Ergonomic shaped grip + trigger + trigger guard
    B.grip(hw,0,-top-.064,z0-.064,-.32,isWood?0x6e4120:dk,mt,dk2,pist);
    // Stock with cut-outs
    addStock(B,body,hw,spec.stock,z0,rh,rw,colBody,dk,mt,acc,isWood);
    // Sight (exact aimY for crosshair alignment!)
    const sz=A.id==='at'?z0-rl*.42:z0-rl*.44;
    const sy=A.id==='at'||A.id==='energy'?top+.028:A.id==='burst'?top+.044:pist?top+.042:top+.026;
    aimY=addSight(B,hw,glow,lens,spec.sight,sz,sy,mz,rf,z0,dk,mt,acc);
    aimZ=pist?-.44:-.46;
    // Maker signature habits
    addMakerHabit(B,hw,glow,mk,A,rf,z0,rh,rw,bl,mz,dk,mt,acc);
    // Kill tracker LED counter on left side of receiver
    if(item&&item.tr)makeKillCounter(g,B,hw,-(rw/2+.011),.014,z0-rl*.28,item);

    // Reload classification
    if(A.id==='at')relType='at';
    else if(A.id==='chain')relType='chain';
    else if(A.id==='sawnoff'||A.id==='launcher')relType='break';
    else if(A.energy)relType='energy';
    else if(spec.magT==='tube')relType='tube';
    else if(spec.magT==='cyl')relType='cyl';
    else if(spec.magT==='grip')relType='grip';
    else relType='mag';

    // Animated shotgun shell for tube reload
    if(arms&&spec.magT==='tube'){
      B.cyl(shell,.015,.015,.058,0,0,0,0xc03228,'z',8);
      B.cyl(shell,.016,.016,.018,0,0,.032,0xd8a83c,'z',8);
    }

    // Proper gloved hands + character sleeves
    if(arms){
      if(handMode===-1){
        addGlovedHand(B,lHand,false,0,-top-.064,z0-.064,sk,'pistolL');
      }else if(handMode===1){
        addGlovedHand(B,rHand,true,0,-top-.064,z0-.064,sk,'pistol');
      }else{
        const rMode=pist?'pistol':'gun';
        addGlovedHand(B,rHand,true,0,-top-.064,z0-.064,sk,rMode);
        if(pist){
          addGlovedHand(B,lHand,false,0,-top-.064,z0-.064,sk,'pistol');
        }else if(A.id==='at'||A.id==='compact'||A.id==='minegun'){
          addGlovedHand(B,lHand,false,0,-top-.05,rf-.04,sk,'vfg');
        }else if(A.id==='minigun'){
          addGlovedHand(B,lHand,false,0,top+.052,z0-rl*.52,sk,'gun');
        }else{
          const lhZ=A.id==='shotgun'||A.id==='slugsg'?rf-.14:A.id==='sniper'||A.id==='sniperL'||A.id==='railgun'?rf-.06:A.id==='chain'?rf+.02:A.id==='smg'?rf-.05:A.id==='energy'||A.id==='lightning'||A.id==='ice'||A.id==='laser'?rf-.10:rf-Math.min(bl*.45,.15);
          const lhY=A.id==='shotgun'||A.id==='slugsg'?-.076:A.id==='dmr'?-.050:A.id==='autosg'?-.056:A.id==='smg'?-.058:A.id==='sniper'||A.id==='sniperL'||A.id==='railgun'?-.056:A.id==='chain'?-.068:A.id==='energy'||A.id==='lightning'||A.id==='ice'||A.id==='laser'?-top-.012:-top-.008;
          addGlovedHand(B,lHand,false,0,lhY,lhZ,sk,'gun');
        }
      }
    }
  }

  // Merge buckets into minimal draw calls
  const addM=(arr,mat,pos,olSkip,parent)=>{
    const m=B.finish(arr,mat,olSkip);
    if(!m)return null;
    if(pos)m.position.set(pos[0],pos[1],pos[2]);
    (parent||g).add(m);return m;
  };
  if(!arms){
    const bodyM=addM(body,bodyMat);
    if(bodyM&&item&&skinOf(item).tier>=3)bodyM.onBeforeRender=updateGunFinishRender;
    addM(hw,vcMat);
    // Merge lens + glow into 1 mesh when arms=false so loot/preview stays <= 4 draw calls!
    const lg=lens.concat(glow);
    addM(lg,lens.length?GUN_LENS_MAT:GUN_GLOW_MAT,null,true);
  }else if(A.id==='spear'){
    // Group spear shaft + head + collar + counter inside ammoMesh so the entire spear hides when empty and animates on reload
    const spG=new THREE.Group();spG.position.set(ammoRest[0],ammoRest[1],ammoRest[2]);g.add(spG);
    const bodyM=addM(body,bodyMat,null,false,spG);
    if(bodyM&&item&&skinOf(item).tier>=3)bodyM.onBeforeRender=updateGunFinishRender;
    addM(ammo,vcMat,null,false,spG);
    addM(glow,GUN_GLOW_MAT,null,true,spG);
    if(g.userData.counter)spG.add(g.userData.counter);
    const rH=addM(rHand,vcHandMat,rHandRest,true);
    g.userData.ammoMesh=spG;g.userData.ammoRest=ammoRest;
    g.userData.rHand=rH;g.userData.cylAngle=0;
  }else{
    const bodyM=addM(body,bodyMat);
    if(bodyM&&item&&skinOf(item).tier>=3)bodyM.onBeforeRender=updateGunFinishRender;
    addM(hw,vcMat);
    addM(glow,GUN_GLOW_MAT,null,true);
    addM(lens,GUN_LENS_MAT,null,true);
    const boltM=addM(bolt,vcMat,boltRest,true);
    const magM=addM(mag,vcMat,magRest,true);
    const ammoM=addM(ammo,vcMat,ammoRest,true);
    const spinM=addM(spin,vcMat,spinRest,true);
    const shellM=addM(shell,vcMat,[0,-.14,0],true);
    if(shellM)shellM.visible=false;
    const rH=addM(rHand,vcHandMat,rHandRest,true);
    const lH=addM(lHand,vcHandMat,lHandRest,true);
    g.userData.bolt=boltM;g.userData.boltRest=boltRest;
    g.userData.mag=magM;g.userData.magRest=magRest;
    g.userData.ammoMesh=ammoM;g.userData.ammoRest=ammoRest;
    g.userData.spin=spinM;
    g.userData.shell=shellM;
    g.userData.rHand=rH;g.userData.lHand=lH;
    g.userData.cylAngle=0;
  }
  B.disposeTemps();

  const f=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),flashMat);
  f.position.set(0,.014,mz-.02);f.visible=false;f.userData.ol=1;
  g.add(f);
  g.userData.flash=f;g.userData.mz=mz;
  g.userData.aimX=aimX;g.userData.aimY=aimY;g.userData.aimZ=aimZ;
  g.userData.relType=relType;
  return g;
}

/* ---------- buildBlade (10 sculpted melee weapons + trails) ---------- */
function buildBlade(i,sk){
  const g=new THREE.Group(),B=makeGunBuilder();
  const vcMat=gunVCMat(75),vcHandMat=gunVCMat(28);
  const dk=0x171c20,dk2=0x2a3138,mt=0xc2cbd2,mt2=0x7c8791,acc=C.orange;
  const hw=[],glow=[],hand=[],trail=[];
  addGlovedHand(B,hand,true,i===5?-.02:0,0,i===5?-.12:i===9?.05:.01,sk,i===5?'shield':'blade');
  if(i===8)addGlovedHand(B,hand,false,0,-.01,.16,sk,'gun');

  let trCol=0xe8f4ff,trZ=-.35,trLen=.42,trW=.14;
  if(i===1){
    // Rift blade: sleek sci-fi energy katana with bevelled spine & glowing plasma edge
    B.chamf(hw,.034,.042,.24,0,0,0,dk,0,0,0,.008);
    for(let k=0;k<5;k++)B.box(hw,.038,.044,.014,0,0,.08-k*.04,dk2);
    B.chamf(hw,.11,.028,.034,0,0,-.13,acc,0,0,0,.007); // emitter tsuba guard
    B.chamf(hw,.016,.024,.76,0,-.024,-.52,dk,0,0,0,.004); // dark reinforced spine
    B.trap(glow,.014,.003,.046,.78,0,.006,-.54,0x6cf5e6); // glowing plasma edge
    B.trap(glow,.012,.003,.036,.12,0,-.006,-.96,0x9ffff5,-.25); // angled katana tip
    trCol=0x5ff5e6;trZ=-.56;trLen=.62;trW=.18;
  }else if(i===2){
    // Breach hammer: heavy sci-fi gravity sledge with chamfered face plates & pistons
    B.cyl(hw,.019,.021,.76,0,0,-.24,dk,'z',10);
    B.cyl(hw,.026,.024,.06,0,0,.12,mt2,'z',8); // pommel cap
    B.chamf(hw,.34,.15,.16,0,0,-.6,mt2,0,0,0,.022);
    for(const s of [-1,1]){
      B.chamf(hw,.04,.175,.185,s*.165,0,-.6,acc,0,0,0,.014); // impact face plates
      B.cyl(hw,.016,.016,.14,s*.08,.07,-.52,mt,'z',8); // hydraulic pistons
      B.box(glow,.02,.04,.09,s*.1,0,-.6,0xffa83a); // kinetic vents
    }
    trCol=0xffa83a;trZ=-.6;trLen=.36;trW=.24;
  }else if(i===3){
    // Battle axe: double-bevelled heavy tactical cleaver with cut-out blade & back spike
    B.cyl(hw,.018,.02,.76,0,0,-.25,dk,'z',10);
    B.chamf(hw,.054,.07,.12,0,0,-.56,dk2,0,0,0,.01); // head collar
    // Heavy main cleaver blade (two-part cut-out shape)
    B.trap(hw,.022,.006,.16,.24,0,-.11,-.56,mt);
    B.trap(hw,.016,.004,.24,.07,0,-.15,-.67,0xe0e8ee,.14); // gleaming bevelled edge
    B.box(hw,.024,.03,.12,0,-.06,-.55,acc);
    // Rear armor-piercing spike
    B.trap(hw,.024,.005,.09,.12,0,.07,-.55,mt2,-.3);
    B.box(glow,.028,.014,.08,0,-.02,-.56,0xff7a2e);
    trCol=0xff9044;trZ=-.6;trLen=.44;trW=.22;
  }else if(i===4){
    // Plasma saber: machined emitter hilt, shroud fins, inner white core + outer glow sheath
    B.cyl(hw,.022,.024,.26,0,0,-.01,mt,'z',12);
    for(let k=0;k<4;k++)B.cyl(hw,.025,.025,.018,0,0,.06-k*.042,dk,'z',12);
    B.cyl(hw,.024,.03,.045,0,0,-.14,acc,'z',12); // emitter bell
    for(const s of [-1,1])B.trap(hw,.012,.006,.024,.08,s*.022,0,-.18,dk2); // emitter prongs
    B.cyl(glow,.015,.014,.88,0,0,-.59,0xffffff,'z',10);
    B.cyl(trail,.033,.026,.9,0,0,-.59,0x4ad6ff,'z',10);
    trCol=0x4ad6ff;trZ=-.6;trLen=.72;trW=.18;
  }else if(i===5){
    // Riot shield: angled ballistic armor plate, reinforced ribs, armored viewport & stripe
    B.chamf(hw,.48,.68,.034,-.11,.04,-.18,0x2b3540,0,.1,0,.014);
    B.chamf(hw,.52,.06,.042,-.11,-.12,-.19,acc,0,.1,0,.008); // hazard/accent bar
    B.chamf(hw,.52,.04,.042,-.11,.34,-.19,dk,0,.1,0,.006); // top rim
    for(const s of [-1,1])B.box(hw,.028,.64,.042,-.11+s*.22,.04,-.18,dk2,0,.1); // side armor rails
    B.box(hw,.03,.2,.03,-.02,.02,-.13,dk,0,.1); // rear grip bar
    // Armored viewport window (transparent)
    B.box(trail,.34,.12,.038,-.11,.22,-.18,0x9fd8ff,0,.1);
    trCol=0x8ee2ff;trZ=-.22;trLen=.42;trW=.36;
  }else if(i===6){
    // Katana: wrapped tsuka hilt, circular brass tsuba, slender curved steel blade
    // Rift Descent keeps gold for parry tells, so its guard is plain steel there
    const gold=rdOn()&&state!=='menu'?0x66737f:0xd4a843,crm=0x8f2424,stl=0xe2e8ee;
    B.chamf(hw,.028,.036,.28,0,0,.02,dk,0,0,0,.007);
    for(let k=0;k<6;k++)B.box(hw,.032,.038,.014,0,0,.12-k*.04,k%2?crm:dk2);
    B.chamf(hw,.032,.038,.024,0,0,.16,gold,0,0,0,.005); // kashira pommel
    B.cyl(hw,.054,.054,.014,0,0,-.125,gold,'z',14); // circular tsuba guard
    B.ring(hw,.052,.005,0,0,-.125,dk,'z',14);
    B.chamf(hw,.022,.032,.034,0,0,-.15,gold,0,0,0,.004); // habaki collar
    // Slight two-segment upward-curved slender blade + darker mune spine
    B.trap(hw,.012,.003,.034,.48,0,.004,-.40,stl);
    B.box(hw,.014,.012,.48,0,-.012,-.40,mt2);
    B.trap(hw,.011,.003,.032,.42,0,.016,-.84,stl,.055);
    B.box(hw,.012,.01,.42,0,-.002,-.84,mt2,.055);
    B.trap(hw,.009,.002,.024,.11,0,.024,-1.08,0xf2f6fa,-.22); // kissaki tip
    trCol=0xeaf4ff;trZ=-.60;trLen=.68;trW=.15;
  }else if(i===7){
    // Storm katana: energy-blade katana with arc emitter tsuba, white-hot core & storm plasma sheath
    const elB=0x4ec8ff,elV=0x7c6cff;
    B.chamf(hw,.03,.038,.28,0,0,.02,dk,0,0,0,.007);
    for(let k=0;k<5;k++)B.box(hw,.034,.04,.012,0,0,.10-k*.042,dk2);
    for(let k=0;k<3;k++)B.ring(glow,.024,.0035,0,0,.06-k*.065,elB,'z',10);
    B.cyl(hw,.056,.056,.018,0,0,-.125,dk2,'z',12); // emitter tsuba
    B.ring(glow,.058,.006,0,0,-.125,elB,'z',12);
    for(const s of [-1,1])B.trap(hw,.014,.004,.026,.09,s*.028,0,-.17,mt2); // focus prongs
    // Glowing white core + translucent electric blue-violet blade sheath
    B.trap(glow,.011,.003,.026,.48,0,.004,-.40,0xffffff);
    B.trap(glow,.010,.002,.024,.44,0,.017,-.85,0xffffff,.055);
    B.trap(glow,.008,.002,.018,.11,0,.026,-1.10,0xd8f4ff,-.22);
    B.trap(trail,.024,.008,.044,.50,0,.004,-.41,elB);
    B.trap(trail,.022,.007,.042,.46,0,.017,-.86,elV,.055);
    B.trap(trail,.018,.005,.032,.13,0,.027,-1.12,elB,-.22);
    trCol=0x6ab8ff;trZ=-.66;trLen=.92;trW=.24;
  }else if(i===8){
    // Relic blade: two-handed ceremonial greatsword with winged crossguard, inlaid rune fuller & gold trim
    const gold=0xd4a843,stl=0xd8e0e6;
    B.cyl(hw,.020,.022,.40,0,0,.06,dk,'z',10); // extended two-hand grip
    for(let k=0;k<6;k++)B.cyl(hw,.023,.023,.014,0,0,.20-k*.055,k%2?gold:dk2,'z',10);
    B.chamf(hw,.068,.068,.052,0,0,.27,gold,0,0,0,.014); // ceremonial pommel
    B.sph(glow,.018,0,0,.29,0xffc84a);
    // Wide winged ceremonial crossguard
    B.chamf(hw,.28,.042,.056,0,0,-.15,dk2,0,0,0,.008);
    B.chamf(hw,.22,.024,.064,0,0,-.15,gold,0,0,0,.006);
    for(const s of [-1,1])B.trap(hw,.036,.010,.075,.11,s*.16,0,-.19,gold,.25,s*-.2,0);
    // Broad double-edged greatsword blade + central rune fuller
    B.trap(hw,.026,.008,.115,.88,0,0,-.61,stl);
    B.chamf(hw,.028,.048,.76,0,0,-.58,dk2,0,0,0,.005); // dark central fuller
    B.box(glow,.031,.014,.68,0,0,-.58,0xffcc52); // glowing ceremonial rune strip
    B.trap(hw,.022,.004,.095,.22,0,0,-1.14,0xeef4f8,.18); // heavy tapered point
    trCol=0xffd26a;trZ=-.66;trLen=.86;trW=.32;
  }else if(i===9){
    // Overdrive gauntlet: heavy armored anti-Titan power fist with pistons, knuckle ram & overdrive core
    const arm=0x2c343c,gld=0xffb838;
    // Heavy forearm armor cuff & dorsal carapace encasing the hand
    B.chamf(hw,.135,.125,.16,0,0,.07,arm,0,0,0,.02);
    B.chamf(hw,.148,.132,.17,0,.006,-.07,dk2,0,0,0,.022);
    B.chamf(hw,.152,.038,.12,0,.068,-.06,acc,0,0,0,.01); // dorsal hazard plate
    // Oversized reinforced knuckle-ram impact block + 4 heavy strike studs
    B.chamf(hw,.164,.128,.075,0,.002,-.185,mt2,0,0,0,.018);
    for(let k=0;k<4;k++)B.chamf(hw,.030,.042,.036,-.051+k*.034,.012,-.225,mt,0,0,0,.006);
    B.chamf(hw,.054,.058,.085,-.085,-.022,-.11,arm,0,.35,0,.012); // armored thumb guard
    // Twin hydraulic drive pistons along sides
    for(const s of [-1,1]){
      B.cyl(hw,.016,.016,.20,s*.082,.02,-.03,mt,'z',8);
      B.cyl(hw,.022,.022,.07,s*.082,.02,.04,dk,'z',8);
      B.box(glow,.014,.026,.09,s*.078,-.018,-.08,0xff8828); // side vents
    }
    // Glowing overdrive core & knuckle capacitor bar
    B.cyl(glow,.034,.034,.022,0,.078,-.06,gld,'y',10);
    B.ring(hw,.038,.007,0,.076,-.06,dk,'y',10);
    B.box(glow,.125,.018,.024,0,.052,-.195,0xff942e);
    trCol=0xff8a2a;trZ=-.24;trLen=.28;trW=.28;
  }else{
    // Combat knife: tactical bevelled Bowie/tanto blade with fuller, guard & ribbed grip
    B.chamf(hw,.034,.042,.15,0,0,-.01,dk,0,0,0,.008);
    for(let k=0;k<4;k++)B.box(hw,.037,.044,.012,0,0,.04-k*.028,dk2);
    B.chamf(hw,.026,.032,.024,0,0,.075,mt2,0,0,0,.006); // strike pommel
    B.chamf(hw,.086,.024,.024,0,0,-.095,mt2,0,0,0,.005); // crossguard
    B.trap(hw,.014,.003,.046,.22,0,.002,-.21,mt); // main bevelled blade
    B.box(hw,.016,.01,.15,0,.014,-.2,dk2); // fuller groove
    B.trap(hw,.012,.003,.036,.09,0,.004,-.35,0xdce4ea,.36); // tanto/clip tip
    trCol=0xdceeff;trZ=-.24;trLen=.26;trW=.12;
  }

  const hwM=B.finish(hw,vcMat);if(hwM)g.add(hwM);
  const glM=B.finish(glow,GUN_GLOW_MAT,true);if(glM)g.add(glM);
  const hdM=B.finish(hand,vcHandMat);if(hdM)g.add(hdM);
  // Saber outer sheath / shield viewport (always visible transparent part)
  if(trail.length){
    const shM=B.finish(trail,GUN_LENS_MAT,true);
    if(shM)g.add(shM);
  }
  // Dedicated swing motion trail (hidden when idle, revealed & faded during melee swing)
  const trArr=[];
  B.trap(trArr,trW,.01,.008,trLen,0,0,trZ,trCol);
  B.trap(trArr,trW*.5,.006,.006,trLen*.85,0,.015,trZ+.04,0xffffff);
  const trM=B.finish(trArr,GUN_TRAIL_MAT.clone(),true);
  if(trM){trM.visible=false;g.add(trM);g.userData.trail=trM}
  B.disposeTemps();
  return g;
}

// Elemental gauntlets: pair of armored casting gloves reusing T18's articulated hand/arm construction.
// Left gauntlet = Fire (orange/gold core & vents), Right gauntlet = Frost (cyan/ice crystal & prongs).
function buildGauntlets(idx,sk){
  const g=new THREE.Group();
  const vcMat=gunVCMat(58),vcHandMat=gunVCMat(26);
  const slCol=sk?sk.a:0x4a555e,brCol=sk?sk.s:0x242a2e,viCol=sk?sk.v:0xff7a2e;
  const _up=new V3(0,1,0),_dv=new V3(),_dq=new THREE.Quaternion(),_de=new THREE.Euler();

  function buildOne(isR){
    const B=makeGunBuilder(),hw=[],glow=[];
    const side=isR?1:-1;
    const armCol=isR?0x26323c:0x322824,plateCol=isR?0x3a4a58:0x46362e;
    const trimCol=isR?0xa8c8dc:0xd49c3c,coreCol=isR?0x5ee8ff:0xff6a1a,hiCol=isR?0xc8f8ff:0xffb848;
    const glCol=0x262d34,padCol=0x3b444e,knCol=isR?0x6a8092:0x6e5646,wrCol=0x1c2228;
    const seg=(arr,p0,p1,r0,r1,col,n)=>{
      const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2],l=Math.hypot(dx,dy,dz);
      if(l<1e-4)return;
      _dv.set(dx/l,dy/l,dz/l);_dq.setFromUnitVectors(_up,_dv);_de.setFromQuaternion(_dq,'XYZ');
      B.cyl(arr,r1,r0,l,(p0[0]+p1[0])*.5,(p0[1]+p1[1])*.5,(p0[2]+p1[2])*.5,col,'y',n||8,_de.x,_de.y,_de.z);
    };
    const jnt=(p,r,col)=>B.sph(hw,r,p[0],p[1],p[2],col);
    const finger=(pts,r0,r1)=>{
      jnt(pts[0],r0*1.16,knCol);
      for(let i=0;i<pts.length-1;i++){
        const t0=i/(pts.length-1),t1=(i+1)/(pts.length-1);
        const ra=r0+(r1-r0)*t0,rb=r0+(r1-r0)*t1;
        seg(hw,pts[i],pts[i+1],ra,rb,i===0?glCol:padCol,7);
        jnt(pts[i+1],rb*1.02,padCol);
      }
      // Subtle glowing elemental fingertip energy node
      const tip=pts[pts.length-1];
      B.sph(glow,r1*.72,tip[0],tip[1],tip[2],hiCol);
    };
    // Palm & dorsal gauntlet carapace (slightly pitched & canted inward in open casting pose)
    B.chamf(hw,.092,.042,.108,0,0,0,armCol,0,0,side*-.22,.012);
    B.chamf(hw,.082,.024,.092,0,.024,-.006,plateCol,0,0,side*-.22,.009); // dorsal armor plate
    B.chamf(hw,.096,.020,.028,0,.022,-.054,trimCol,0,0,side*-.22,.006); // knuckle guard bar
    // Four articulated fingers curled forward in a ready casting pose
    for(let k=0;k<4;k++){
      const fx=(k-1.5)*.0225*side,r=.0092-Math.abs(k-1.5)*.0006;
      const curl=.012+k*.003;
      finger([
        [fx,.004,-.054],
        [fx*1.06,.014,-.094],
        [fx*1.08,.006-curl,-.124],
        [fx*1.04,-.014-curl,-.136]
      ],r,r*.78);
    }
    // Opposable thumb on the inner side
    finger([
      [-side*.044,-.004,-.014],
      [-side*.066,.004,-.052],
      [-side*.058,.014,-.086]
    ],.0105,.0084);
    // Elemental dorsal rune core & distinctive silhouette accents
    if(isR){
      // Frost: hexagonal ice crystal core + swept crystalline back prongs
      B.cyl(glow,.018,.026,.032,0,.042,-.008,coreCol,'y',6);
      B.cyl(glow,.006,.016,.028,0,.064,-.008,hiCol,'y',6);
      B.ring(hw,.030,.006,0,.034,-.008,trimCol,'y',6);
      for(const s of [-1,1])B.trap(glow,.012,.003,.022,.068,s*.042,.034,.024,hiCol,.32,0,s*-.28);
      B.box(glow,.064,.008,.014,0,.034,-.056,coreCol); // knuckle frost bar
    }else{
      // Fire: glowing ember furnace orb + twin golden heat-sink vanes & side vents
      B.sph(glow,.024,0,.042,-.008,coreCol);
      B.ring(hw,.030,.007,0,.034,-.008,trimCol,'y',10);
      for(const s of [-1,1]){
        B.chamf(hw,.016,.024,.068,s*.046,.028,.018,trimCol,.18,0,s*.22,.004);
        B.box(glow,.010,.016,.056,s*.048,.016,-.010,hiCol);
      }
      B.box(glow,.064,.009,.015,0,.034,-.056,coreCol); // knuckle ember bar
    }
    // Armored wrist bracer & tapered character sleeve (T18 point-to-point limb construction)
    const w0=[0,-.006,.056],w1=[side*.010,-.016,.106],w2=[side*.024,-.032,.174],w3=[side*.095,-.130,.460];
    jnt(w0,.028,glCol);
    seg(hw,w0,w1,.028,.026,wrCol,10);
    // Flared arcane gauntlet bracer cuff with glowing ring trim
    const band=[w1[0]+(w2[0]-w1[0])*.26,w1[1]+(w2[1]-w1[1])*.26,w1[2]+(w2[2]-w1[2])*.26];
    seg(glow,w1,band,.036,.038,coreCol,10);
    seg(hw,band,w2,.039,.044,armCol,10);
    // Sleeve tucked cleanly inside cuff lip
    const s0=[w2[0]-(w2[0]-w1[0])*.12,w2[1]-(w2[1]-w1[1])*.12,w2[2]-(w2[2]-w1[2])*.12];
    seg(hw,s0,w3,.034,.048,slCol,10);
    // Outer forearm armor plate
    const a0=[w2[0]+(w3[0]-w2[0])*.04,w2[1]+(w3[1]-w2[1])*.04,w2[2]+(w3[2]-w2[2])*.04];
    const a1=[w2[0]+(w3[0]-w2[0])*.62,w2[1]+(w3[1]-w2[1])*.62,w2[2]+(w3[2]-w2[2])*.62];
    seg(hw,[a0[0]+side*.016,a0[1]+.012,a0[2]],[a1[0]+side*.020,a1[1]+.016,a1[2]],.016,.020,brCol,8);
    // Character accent cuff stripe
    seg(hw,[w2[0]-side*.004,w2[1]+.004,w2[2]],[w2[0]+(w3[0]-w2[0])*.14,w2[1]+(w3[1]-w2[1])*.14,w2[2]+(w3[2]-w2[2])*.14],.038,.037,viCol,10);

    const grp=new THREE.Group();
    const hm=B.finish(hw,vcMat);if(hm)grp.add(hm);
    const gm=B.finish(glow,GUN_GLOW_MAT,true);if(gm)grp.add(gm);
    B.disposeTemps();
    grp.userData.glow=gm;
    return grp;
  }

  const lHand=buildOne(false),rHand=buildOne(true);
  lHand.position.set(-.25,-.22,-.44);lHand.rotation.set(.16,-.18,.26);
  rHand.position.set(.25,-.22,-.44);rHand.rotation.set(.16,.18,-.26);
  g.add(lHand);g.add(rHand);
  g.userData={lHand,rHand,lGlow:lHand.userData.glow,rGlow:rHand.userData.glow};
  return g;
}
