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
  const glCol=0x191e22,knCol=0x2a3138;
  if(isR){
    // Forearm sleeve angling back & right toward shoulder
    B.chamf(arr,.086,.086,.34,gx+.075,gy-.045,gz+.235,slCol,-.06,-.24,0,.018);
    // Wrist armor bracer & character accent strip
    B.chamf(arr,.094,.092,.095,gx+.035,gy-.022,gz+.095,brCol,-.04,-.18,0,.018);
    B.box(arr,.098,.018,.024,gx+.032,gy+.022,gz+.095,viCol,-.04,-.18);
    // Gloved palm & armored knuckle pad
    B.chamf(arr,.078,.076,.092,gx+.014,gy+.004,gz-.002,glCol,-.12,-.08,0,.016);
    B.box(arr,.062,.024,.046,gx+.032,gy+.034,gz-.014,knCol,-.12,-.08);
    // 3 curled lower fingers wrapping grip front
    for(let k=0;k<3;k++){
      const fy=gy-.002-k*.021;
      B.chamf(arr,.064,.017,.034,gx-.006,fy,gz-.034+k*.005,glCol,0,0,.08,.005);
      B.chamf(arr,.02,.016,.042,gx+.032,fy,gz-.016+k*.004,glCol,0,.15,0,.005);
    }
    // Index finger extended forward toward trigger (or wrapped for blade/spear)
    if(mode==='blade'||mode==='spear'){
      B.chamf(arr,.066,.018,.034,gx-.006,gy+.019,gz-.036,glCol,0,0,.06,.005);
    }else{
      B.chamf(arr,.018,.016,.062,gx+.028,gy+.02,gz-.058,glCol,-.05,.18,0,.005);
    }
    // Opposable thumb wrapping left/top of grip
    B.chamf(arr,.026,.024,.056,gx-.034,gy+.022,gz-.008,glCol,.22,-.32,0,.007);
  }else{
    // Left support arm sweeping from lower-left up onto handguard/forend
    B.chamf(arr,.082,.082,.34,gx-.14,gy-.065,gz+.19,slCol,.06,.58,0,.018);
    B.chamf(arr,.09,.088,.09,gx-.055,gy-.025,gz+.078,brCol,.05,.46,0,.018);
    B.box(arr,.094,.018,.024,gx-.052,gy+.018,gz+.078,viCol,.05,.46);
    // Support palm cradling underside of handguard/pistol
    B.chamf(arr,.078,.062,.086,gx-.008,gy-.006,gz,glCol,.08,.22,0,.015);
    B.box(arr,.056,.02,.048,gx-.034,gy+.008,gz-.004,knCol,.08,.22);
    // 4 curled fingers hugging right side of forend
    for(let k=0;k<4;k++){
      B.chamf(arr,.028,.044,.018,gx+.032,gy+.014,gz-.034+k*.022,glCol,0,0,-.22,.005);
    }
    // Thumb resting along left rail
    B.chamf(arr,.024,.022,.058,gx-.04,gy+.03,gz-.018,glCol,-.12,-.18,0,.006);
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
function buildGun(spec,item,sk,arms){
  const A=ARCH[spec.arch],g=new THREE.Group(),B=makeGunBuilder();
  const mk=makerOf(spec);
  const bodyMat=gunBodyMat(spec,item);
  if(item){const tk='i'+item.u;retainItemTex(tk);g.userData.texKey=tk}
  const vcMat=gunVCMat(58),vcHandMat=gunVCMat(28);
  const dk=0x171c20,dk2=0x262d34,mt=0x6b7680,acc=item?new THREE.Color(PALS[skinOf(item).pal][3]).getHex():C.orange;
  const colBody=spec.col;
  const body=[],hw=[],glow=[],lens=[],bolt=[],mag=[],ammo=[],shell=[],rHand=[],lHand=[];
  // For arms=false (loot/preview), fold moving parts into static hw so total draw calls stay <= 4.
  const bDst=arms?bolt:hw,mDst=arms?mag:hw,aDst=arms?ammo:hw;
  let boltRest=[0,0,0],magRest=[0,0,0],ammoRest=[0,0,0],rHandRest=[0,0,0],lHandRest=[0,0,0];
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
      addGlovedHand(B,lHand,false,0,-.05,-.11,sk,'blade');
      addGlovedHand(B,rHand,true,.02,.01,.11,sk,'blade');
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
    if(arms)addGlovedHand(B,rHand,true,.02,-.01,.04,sk,'spear');
  }else{
    // All 12 firearms + bazooka + chain gun
    const pist=!!A.pistol,rl=A.rl,bl=A.bl*spec.bl,z0=.15,rf=z0-rl;
    const rh=A.id==='at'?.15:A.id==='lmg'?.145:A.id==='autosg'?.135:A.id==='chain'?.14:pist?.105:.122;
    const rw=A.id==='at'?.15:A.id==='lmg'?.11:A.id==='chain'?.115:A.id==='autosg'?.096:pist?.072:.086;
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
        if(A.id==='shotgun'){
          // Ribbed pump forend slides back/forward along under-barrel tube!
          boltRest=[0,-.042,rf-.14];
          const py=arms?0:boltRest[1],pz=arms?0:boltRest[2];
          B.cyl(bDst,.044,.044,.18,0,py,pz,isWood?0x6e4120:acc,'z',12);
          for(let k=0;k<5;k++)B.cyl(bDst,.048,.048,.012,0,py,pz+.06-k*.03,dk,'z',12);
        }else if(A.id==='sniper'){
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
      }else if(A.id==='sniper'){
        // Fluted heavy barrel rings + forward rail & folding bipod
        for(let k=0;k<4;k++)B.cyl(hw,.03,.03,.018,0,.012,rf-bl*.25-k*bl*.16,dk,'z',10);
        for(const s of [-1,1])B.cyl(hw,.009,.009,.18,s*.034,-.045,rf-.14,mt,'z',6);
      }else if(A.id==='dmr'){
        // Extended free-float vented handguard & top rail bridge
        const hl=Math.min(bl*.78,.36);
        B.chamf(hw,rw*.88,.092,hl,0,.002,rf-hl/2,dk,0,0,0,.012);
        B.box(hw,.046,.016,hl,0,top+.006,rf-hl/2,dk2);
        for(let k=0;k<4;k++)B.box(hw,rw*.94,.016,.042,0,.006,rf-.05-k*.075,0x0b0e11);
      }
      // Barrel with visible hollow bore
      const br=A.id==='shotgun'?.029:A.id==='autosg'?.028:A.id==='sniper'?.023:pist?.019:.018;
      const by=pist?.026:.014;
      B.barrel(hw,br,bl+.02,0,by,rf-bl/2,mt,0x050607,12);
      if(!pist&&A.id!=='shotgun'&&A.id!=='autosg')B.cyl(hw,.008,.008,bl*.62,0,by+.024,rf-bl*.31,dk2,'z',6); // gas tube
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
      }else if(!pist&&A.id!=='shotgun'&&A.id!=='autosg'){
        B.barrel(hw,br+.009,.052,0,by,mz-.022,dk,0x050607,10);
        for(let k=0;k<4;k++){const an=k*Math.PI/2;B.box(hw,.007,.007,.03,Math.cos(an)*(br+.008),by+Math.sin(an)*(br+.008),mz-.024,0x090b0d)}
        mz-=.045;
      }
    }

    // Magazine
    magRest=addMagazine(B,mDst,hw,spec,A,z0,rf,rl,bl,rw,top,dk,mt,acc,arms);
    // Ergonomic shaped grip + trigger + trigger guard
    B.grip(hw,0,-top-.064,z0-.064,-.32,isWood?0x6e4120:dk,mt,dk2,pist);
    // Stock with cut-outs
    addStock(B,body,hw,spec.stock,z0,rh,rw,colBody,dk,mt,acc,isWood);
    // Sight (exact aimY for crosshair alignment!)
    const sz=A.id==='at'?z0-rl*.42:z0-rl*.44;
    const sy=A.id==='at'?top+.028:A.id==='burst'?top+.044:pist?top+.042:top+.026;
    aimY=addSight(B,hw,glow,lens,spec.sight,sz,sy,mz,rf,z0,dk,mt,acc);
    aimZ=pist?-.44:-.46;
    // Maker signature habits
    addMakerHabit(B,hw,glow,mk,A,rf,z0,rh,rw,bl,mz,dk,mt,acc);
    // Kill tracker LED counter on left side of receiver
    if(item&&item.tr)makeKillCounter(g,B,hw,-(rw/2+.011),.014,z0-rl*.28,item);

    // Reload classification
    if(A.id==='at')relType='at';
    else if(A.id==='chain')relType='chain';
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
      addGlovedHand(B,rHand,true,.004,-top-.066,z0-.06,sk,'gun');
      const lhZ=pist?z0-.085:A.id==='at'?rf-.06:rf-Math.min(bl*.45,.16);
      const lhY=pist?-top-.075:A.id==='at'?-top-.05:-top-.028;
      addGlovedHand(B,lHand,false,pist?-.01:0,lhY,lhZ,sk,'gun');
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
    const shellM=addM(shell,vcMat,[0,-.14,0],true);
    if(shellM)shellM.visible=false;
    const rH=addM(rHand,vcHandMat,rHandRest,true);
    const lH=addM(lHand,vcHandMat,lHandRest,true);
    g.userData.bolt=boltM;g.userData.boltRest=boltRest;
    g.userData.mag=magM;g.userData.magRest=magRest;
    g.userData.ammoMesh=ammoM;g.userData.ammoRest=ammoRest;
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

/* ---------- buildBlade (6 sculpted melee weapons + trails) ---------- */
function buildBlade(i,sk){
  const g=new THREE.Group(),B=makeGunBuilder();
  const vcMat=gunVCMat(75),vcHandMat=gunVCMat(28);
  const dk=0x171c20,dk2=0x2a3138,mt=0xc2cbd2,mt2=0x7c8791,acc=C.orange;
  const hw=[],glow=[],hand=[],trail=[];
  addGlovedHand(B,hand,true,0,0,.02,sk,'blade');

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
