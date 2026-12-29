/* ---------- characters, gear & animation ---------- */
const shTexCache={};
const BODYN={std:'Pilot',heavy:'Heavy',scout:'Scout',mystic:'Mystic',cyber:'Synthetic',soldier:'Soldier'};
const PILOT_GLOW_MAT=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true});
const PILOT_GHOST_MAT=new THREE.MeshLambertMaterial({color:0x7fe8ff,transparent:true,opacity:.5,emissive:0x2299bb});
const _pBodyMat={},_pPatMat={},_pGeoCache={};
const _pmPos=new V3(),_pmQuat=new THREE.Quaternion(),_pmSc=new V3(),_pmEul=new THREE.Euler();

// Unique signature accessory for each of the 40 SHOOTERS
const CHAR_ACC={
  Vanguard:'pauldron_fin',Glacier:'cryo_tank',Viper:'fang_scarf',Crimson:'cape',Phantom:'cloak_shred',
  Solar:'halo',Tide:'dive_tank',Sakura:'ribbon',Basalt:'magma_spikes',Ivory:'wing_fins',
  Monarch:'royal_cape',Nomad:'scarf',Tigerline:'bandolier',Woodland:'ghillie_hood',Mainframe:'dish_ant',
  Nebula:'star_halo',Magma:'furnace_tank',Snowfield:'fur_collar',Bulwark:'shield_plate',Juggernaut:'ram_horns',
  Ironclad:'exhaust_stacks',Drifter:'poncho',Outrider:'antenna_whip',Bandit:'bandolier_belt',Warlock:'tome_chain',
  Dawnblade:'sun_wings',Riftwalker:'rift_halo',Synth:'cyber_halo',Chrome:'blade_fins',Glitchborn:'glitch_shards',
  Ranger:'recon_pack','Night ops':'nvg_ant','Dune patrol':'shemagh',
  Apex:'aero_spoiler',Aegis:'tower_collar',Wraith:'void_scarf',Oracle:'astral_halo',Volt:'tesla_coils',
  Valkyrie:'valk_wings',Sapper:'demo_pack'
};

// Base unit primitives with cached UV variants for solid-strip vs patterned-region atlas mapping
function _remapGeoUV(geo,u0,u1,v0,v1){
  const g=geo.clone(),au=g.attributes.uv;
  if(au){for(let i=0;i<au.count;i++)au.setXY(i,u0+au.getX(i)*(u1-u0),v0+au.getY(i)*(v1-v0));au.needsUpdate=true}
  return g;
}
const _puBox0=new THREE.BoxGeometry(1,1,1);
const _puBoxP=_remapGeoUV(_puBox0,.02,.81,.02,.98);
const _puBoxS=_remapGeoUV(_puBox0,.93,.95,.48,.52);
const _puSph0=new THREE.SphereGeometry(.5,10,8);
const _puSphP=_remapGeoUV(_puSph0,.02,.81,.02,.98);
const _puSphS=_remapGeoUV(_puSph0,.93,.95,.48,.52);
const _puCyl0={},_puCylP={},_puCylS={};
function _pCyl(seg,mode){
  const s=seg||8;
  if(!_puCyl0[s]){
    _puCyl0[s]=new THREE.CylinderGeometry(.5,.5,1,s);
    _puCylP[s]=_remapGeoUV(_puCyl0[s],.02,.81,.02,.98);
    _puCylS[s]=_remapGeoUV(_puCyl0[s],.93,.95,.48,.52);
  }
  return mode===2?_puCylP[s]:mode===1?_puCylS[s]:_puCyl0[s];
}

// 512x256 atlas: left 84% pattern, right 16% pure white so solid vertex-colored parts share 1 draw call
function pilotPatternAtlas(sk){
  const k='pa_'+sk.n;
  if(shTexCache[k])return shTexCache[k];
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const g=cv.getContext('2d');
  const src=patternCanvas(sk.pat,[hx(sk.a),hx(sk.s),hx(sk.v)],7,0,true);
  g.drawImage(src,0,0,src.width,src.height,0,0,432,256);
  g.fillStyle='#ffffff';g.fillRect(432,0,80,256);
  const t=new THREE.CanvasTexture(cv);t.anisotropy=4;
  return shTexCache[k]=t;
}

function pilotBodyMat(sk,ghost){
  if(ghost)return PILOT_GHOST_MAT;
  const st=S.style|0,usePat=!!(sk.pat&&st!==2);
  if(usePat){
    const k=sk.n+'|'+st;
    if(_pPatMat[k])return _pPatMat[k];
    const map=pilotPatternAtlas(sk);
    let m;
    if(st===1)m=new THREE.MeshToonMaterial({color:0xffffff,map,vertexColors:true,gradientMap:TOONG});
    else if(st===3)m=new THREE.MeshLambertMaterial({color:0xffffff,map,vertexColors:true});
    else m=new THREE.MeshPhongMaterial({color:0xffffff,map,vertexColors:true,shininess:st===4?68:36,specular:st===4?0x485260:0x2a3036});
    return _pPatMat[k]=m;
  }
  if(_pBodyMat[st])return _pBodyMat[st];
  let m;
  if(st===1)m=new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:TOONG});
  else if(st===2||st===3)m=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
  else m=new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:st===4?72:38,specular:st===4?0x4a5462:0x2c3238});
  return _pBodyMat[st]=m;
}

// Appends a watertight inverted-hull ink outline directly into a BufferGeometry (0 extra draw calls in Comic mode)
function addInvertedHull(geo,thick){
  const pos=geo.attributes.position,nrm=geo.attributes.normal,uv=geo.attributes.uv,col=geo.attributes.color,idx=geo.index;
  if(!pos||!nrm||!idx)return geo;
  const vc=pos.count,ic=idx.count;
  const avg=new Map();
  for(let i=0;i<vc;i++){
    const k=Math.round(pos.getX(i)*400)+','+Math.round(pos.getY(i)*400)+','+Math.round(pos.getZ(i)*400);
    let a=avg.get(k);
    if(!a){a=[0,0,0];avg.set(k,a)}
    a[0]+=nrm.getX(i);a[1]+=nrm.getY(i);a[2]+=nrm.getZ(i);
  }
  for(const a of avg.values()){const l=Math.hypot(a[0],a[1],a[2])||1;a[0]/=l;a[1]/=l;a[2]/=l}
  const np=new Float32Array(vc*6),nn=new Float32Array(vc*6),nu=new Float32Array(vc*4),nc=new Float32Array(vc*6);
  const ni=(vc*2>65535)?new Uint32Array(ic*2):new Uint16Array(ic*2);
  np.set(pos.array,0);nn.set(nrm.array,0);if(uv)nu.set(uv.array,0);if(col)nc.set(col.array,0);
  for(let i=0;i<vc;i++){
    const k=Math.round(pos.getX(i)*400)+','+Math.round(pos.getY(i)*400)+','+Math.round(pos.getZ(i)*400);
    const a=avg.get(k),o3=(vc+i)*3,o2=(vc+i)*2;
    np[o3]=pos.getX(i)+a[0]*thick;np[o3+1]=pos.getY(i)+a[1]*thick;np[o3+2]=pos.getZ(i)+a[2]*thick;
    nn[o3]=-a[0];nn[o3+1]=-a[1];nn[o3+2]=-a[2];
    nu[o2]=.94;nu[o2+1]=.5;
    nc[o3]=.035;nc[o3+1]=.04;nc[o3+2]=.048;
  }
  for(let i=0;i<ic;i++)ni[i]=idx.getX(i);
  for(let i=0;i<ic;i+=3){ni[ic+i]=vc+idx.getX(i);ni[ic+i+1]=vc+idx.getX(i+2);ni[ic+i+2]=vc+idx.getX(i+1)}
  const out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.BufferAttribute(np,3));
  out.setAttribute('normal',new THREE.BufferAttribute(nn,3));
  out.setAttribute('uv',new THREE.BufferAttribute(nu,2));
  out.setAttribute('color',new THREE.BufferAttribute(nc,3));
  out.setIndex(new THREE.BufferAttribute(ni,1));
  geo.dispose();
  return out;
}

// Sculpted tapered elliptical 8-sided frustum for organic/chunky limbs, torsos & armor
function makeTaperGeo(rxT,rzT,rxB,rzB,h,seg){
  const s=seg||8,g=new THREE.CylinderGeometry(1,1,h,s,1);
  const p=g.attributes.position,hh=h/2;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),t=y>=0?1:0;
    const rx=t?rxT:rxB,rz=t?rzT:rzB;
    p.setX(i,p.getX(i)*rx);p.setZ(i,p.getZ(i)*rz);
  }
  p.needsUpdate=true;g.computeVertexNormals();
  return g;
}

function _tintHex(hex,f){
  const r=clamp(Math.round(((hex>>16)&255)*f),0,255);
  const g=clamp(Math.round(((hex>>8)&255)*f),0,255);
  const b=clamp(Math.round((hex&255)*f),0,255);
  return (r<<16)|(g<<8)|b;
}

function makePilotBuilder(hasPat,isGhost,comic){
  const temps=[];
  const uvMode=pat=>hasPat?(pat?2:1):0;
  const prepUV=(geo,pat)=>{
    if(!hasPat)return geo;
    const au=geo.attributes.uv;
    if(au){
      if(pat){for(let i=0;i<au.count;i++)au.setXY(i,.02+au.getX(i)*.79,.02+au.getY(i)*.96)}
      else{for(let i=0;i<au.count;i++)au.setXY(i,.94,.5)}
      au.needsUpdate=true;
    }
    return geo;
  };
  const push=(arr,geo,x,y,z,sx,sy,sz,rx,ry,rz,col,pat,own)=>{
    const m=new THREE.Matrix4();
    _pmPos.set(x||0,y||0,z||0);
    _pmEul.set(rx||0,ry||0,rz||0);
    _pmQuat.setFromEuler(_pmEul);
    _pmSc.set(sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz);
    m.compose(_pmPos,_pmQuat,_pmSc);
    const c=isGhost?0x7fe8ff:(hasPat&&pat?0xffffff:col);
    arr.push({geo,mat:m,col:c});
    if(own)temps.push(geo);
  };
  return {
    box(arr,w,h,d,x,y,z,col,rx,ry,rz,pat){
      const m=uvMode(pat),g=m===2?_puBoxP:m===1?_puBoxS:_puBox0;
      push(arr,g,x,y,z,w,h,d,rx,ry,rz,col,pat,0);
    },
    chamf(arr,w,h,d,x,y,z,col,rx,ry,rz,pat,bev){
      const g=prepUV(makeChamferGeo(w,h,d,bev),pat);
      push(arr,g,x,y,z,1,1,1,rx,ry,rz,col,pat,1);
    },
    trap(arr,wb,wt,h,d,x,y,z,col,rx,ry,rz,pat){
      const g=prepUV(makeTrapGeo(wb,wt,h,d),pat);
      push(arr,g,x,y,z,1,1,1,rx,ry,rz,col,pat,1);
    },
    taper(arr,rxT,rzT,rxB,rzB,h,x,y,z,col,rx,ry,rz,pat,seg){
      const g=prepUV(makeTaperGeo(rxT,rzT,rxB,rzB,h,seg||8),pat);
      push(arr,g,x,y,z,1,1,1,rx,ry,rz,col,pat,1);
    },
    cyl(arr,rt,rb,h,x,y,z,col,ax,seg,rx,ry,rz,pat){
      const s=seg||8,arx=(ax==='z'?Math.PI/2:0)+(rx||0),ary=ry||0,arz=(ax==='x'?Math.PI/2:0)+(rz||0);
      if(Math.abs(rt-rb)<1e-4){
        const g=_pCyl(s,uvMode(pat));
        push(arr,g,x,y,z,rt*2,h,rt*2,arx,ary,arz,col,pat,0);
      }else{
        const g=prepUV(new THREE.CylinderGeometry(rt,rb,h,s),pat);
        push(arr,g,x,y,z,1,1,1,arx,ary,arz,col,pat,1);
      }
    },
    sph(arr,r,x,y,z,col,sx,sy,sz,pat){
      const m=uvMode(pat),g=m===2?_puSphP:m===1?_puSphS:_puSph0;
      push(arr,g,x,y,z,r*2*(sx||1),r*2*(sy||1),r*2*(sz||1),0,0,0,col,pat,0);
    },
    ring(arr,r,tube,x,y,z,col,ax,seg,rx,ry,rz,pat){
      const g=prepUV(new THREE.TorusGeometry(r,tube,6,seg||12),pat);
      const arx=(ax==='y'?Math.PI/2:0)+(rx||0),ary=(ax==='x'?Math.PI/2:0)+(ry||0),arz=rz||0;
      push(arr,g,x,y,z,1,1,1,arx,ary,arz,col,pat,1);
    },
    finish(arr,outlineThick){
      if(!arr.length)return null;
      let geo=mergeGeos(arr);
      if(comic&&outlineThick)geo=addInvertedHull(geo,outlineThick);
      geo.userData.shared=true;
      return geo;
    },
    disposeTemps(){for(const g of temps)g.dispose();temps.length=0}
  };
}

/* ---------- 3rd-person world weapon models (built in hand space: -Y = barrel fwd, -Z = up) ---------- */
function addPilotWeapon(B,arr,kind,cols,isBow){
  const dk=0x161b20,dk2=0x283038,mt=0x727d86,wd=0x6e4322,acc=cols.glow,arm=cols.arm;
  // Base grip anchor at right hand (0, -0.28, 0), angled slightly (+rz) to counter arm inward cant so barrel aims dead straight -Z
  const gx=isBow?-.01:.0,gy=-.28,gz=0;
  // Helper builds in gun coords (x=right, y=up, z=back/+Z, -z=muzzle) and maps into forearm hand frame
  const qRot=new THREE.Euler(Math.PI/2,0,isBow?-.12:.16,'YXZ');
  const qM=new THREE.Matrix4().makeRotationFromEuler(qRot);
  const tM=new THREE.Matrix4().makeTranslation(gx,gy,gz);
  const baseM=tM.multiply(qM);
  const sub=[];
  const put=(fn)=>{fn(sub)};
  const emit=()=>{
    for(const it of sub){
      const m=baseM.clone().multiply(it.mat);
      arr.push({geo:it.geo,mat:m,col:it.col});
    }
  };

  if(kind==='none')return; // empty hands
  if(kind==='bow'){
    // Compound bow held vertically in left hand
    put(a=>{
      B.chamf(a,.036,.24,.055,0,0,-.04,dk,0,0,0,0,.008);
      B.cyl(a,.014,.012,.14,0,-.05,-.12,mt,'z',6);
      for(const s of [-1,1]){
        B.chamf(a,.032,.36,.04,0,s*.26,0,arm,s*.28,0,0,0,.007);
        B.chamf(a,.026,.26,.032,0,s*.52,.11,arm,s*.72,0,0,0,.006);
        B.cyl(a,.036,.036,.018,0,s*.64,.2,acc,'x',8);
      }
      B.cyl(a,.005,.005,1.22,0,0,.22,mt,'y',5); // bowstring
      B.cyl(a,.009,.009,.82,0,.02,-.22,0x2a323a,'z',6); // arrow shaft
      B.cyl(a,.024,.003,.1,0,.02,-.66,0xdce4ea,'z',4); // broadhead
      for(let k=0;k<3;k++){const an=k*2.094;B.box(a,.005,.03,.08,Math.sin(an)*.015,.02+Math.cos(an)*.015,.14,acc,0,0,-an)}
    });
    emit();return;
  }
  if(kind==='spear'){
    // Long energy throwing spear held at balance point
    put(a=>{
      B.cyl(a,.02,.018,1.85,0,.02,-.35,arm,'z',8);
      B.cyl(a,.026,.026,.16,0,.02,.0,dk,'z',8); // grip wrap
      B.cyl(a,.026,.032,.09,0,.02,-1.22,dk,'z',8);
      B.ring(a,.03,.007,0,.02,-1.2,acc,'z',8);
      B.cyl(a,.048,.004,.34,0,.02,-1.42,0xdce6ee,'z',4); // diamond spearhead
      B.box(a,.085,.012,.22,0,.02,-1.36,acc);
      for(const s of [-1,1]){B.trap(a,.05,.012,.008,.18,0,.02,.52,acc,0,0,s*Math.PI/2);B.trap(a,.05,.012,.008,.18,0,.02,.52,acc)}
    });
    emit();return;
  }
  if(kind==='demo'){
    // Shoulder-fired rocket launcher (bazooka)
    put(a=>{
      B.chamf(a,.055,.15,.068,0,-.06,.02,dk,-.25,0,0,0,.01); // grip
      B.chamf(a,.048,.13,.055,0,-.05,-.28,dk,.15,0,0,0,.008); // foregrip
      B.cyl(a,.092,.092,.96,0,.08,-.12,arm,'z',10); // main tube
      B.cyl(a,.1,.112,.12,0,.08,-.64,dk,'z',10); // front blast collar
      B.ring(a,.105,.012,0,.08,-.69,acc,'z',10);
      B.cyl(a,.135,.095,.26,0,.08,.48,dk,'z',10); // rear exhaust funnel
      B.cyl(a,.074,.016,.18,0,.08,-.78,0xff6424,'z',8); // protruding warhead
      B.cyl(a,.08,.08,.03,0,.08,-.7,0xffd040,'z',8);
      B.chamf(a,.045,.045,.16,-.08,.13,-.22,dk2,0,0,0,0,.008); // side optic
    });
    emit();return;
  }
  if(kind==='sniper'){
    // Long precision marksman rifle with tall scope, cheek stock & bipod
    put(a=>{
      B.chamf(a,.05,.15,.065,0,-.06,.02,dk,-.28,0,0,0,.008);
      B.chamf(a,.082,.11,.46,0,.05,-.12,arm,0,0,0,0,.014); // receiver
      B.chamf(a,.056,.11,.1,0,-.06,-.18,dk,0,0,0,0,.008); // box mag
      B.chamf(a,.062,.1,.34,0,.02,.26,dk2,0,0,0,0,.01); // stock
      B.chamf(a,.066,.035,.16,0,.085,.22,acc,0,0,0,0,.008); // cheek riser
      B.cyl(a,.024,.022,.78,0,.06,-.72,mt,'z',8); // long fluted barrel
      B.chamf(a,.054,.04,.09,0,.06,-1.14,dk,0,0,0,0,.008); // muzzle brake
      B.cyl(a,.038,.048,.42,0,.165,-.16,dk,'z',10); // tall scope
      B.cyl(a,.052,.052,.07,0,.165,-.38,dk2,'z',10);
      B.cyl(a,.036,.036,.01,0,.165,-.42,acc,'z',8); // lens glint tint
      for(const s of [-1,1])B.cyl(a,.01,.01,.24,s*.04,-.02,-.62,mt,'z',6); // folded bipod
    });
    emit();return;
  }
  if(kind==='rusher'){
    // Chunky combat pump shotgun with shell saddle & flared muzzle
    put(a=>{
      B.chamf(a,.054,.14,.068,0,-.06,.02,dk,-.3,0,0,0,.008);
      B.chamf(a,.096,.125,.36,0,.05,-.08,arm,0,0,0,0,.016);
      B.chamf(a,.068,.11,.24,0,.02,.2,dk2,0,0,0,0,.01);
      B.cyl(a,.034,.034,.52,0,.075,-.5,mt,'z',8); // thick barrel
      B.cyl(a,.028,.028,.48,0,.015,-.48,dk,'z',8); // underbarrel tube
      B.cyl(a,.048,.048,.2,0,.015,-.38,acc,'z',10); // pump forend
      for(let k=0;k<4;k++)B.cyl(a,.014,.014,.055,.054,.055,-.02-k*.042,0xc83228,'y',6);
    });
    emit();return;
  }
  if(kind==='heavy'){
    // Heavy LMG with wide box/drum mag, vented shroud & bipod
    put(a=>{
      B.chamf(a,.056,.15,.07,0,-.06,.02,dk,-.25,0,0,0,.008);
      B.chamf(a,.12,.145,.5,0,.06,-.15,arm,0,0,0,0,.018); // heavy chassis
      B.chamf(a,.084,.14,.28,0,.03,.24,dk2,0,0,0,0,.012); // heavy stock
      B.cyl(a,.1,.1,.11,0,-.08,-.18,dk,'z',10); // drum mag
      B.cyl(a,.068,.068,.12,0,-.08,-.18,acc,'z',8);
      B.chamf(a,.1,.105,.38,0,.065,-.58,dk2,0,0,0,0,.014); // vented barrel shroud
      B.cyl(a,.03,.03,.24,0,.07,-.86,mt,'z',8); // heavy muzzle
      B.box(a,.022,.05,.18,.04,.16,-.22,dk); // carry handle
    });
    emit();return;
  }
  if(kind==='warden'){
    // Twin-rail tether chain gun with front grapple claws & glowing rails
    put(a=>{
      B.chamf(a,.054,.15,.07,0,-.06,.02,dk,-.26,0,0,0,.008);
      B.chamf(a,.115,.14,.42,0,.06,-.12,arm,0,0,0,0,.016);
      B.chamf(a,.074,.12,.22,0,.03,.2,dk2,0,0,0,0,.01);
      for(const s of [-1,1]){
        B.chamf(a,.032,.048,.42,s*.055,.07,-.5,dk,0,0,0,0,.007);
        B.box(a,.014,.016,.38,s*.042,.085,-.5,0xffa82a);
        B.trap(a,.026,.008,.06,.1,s*.065,.07,-.74,mt,0,s*.25,0);
      }
      B.cyl(a,.048,.048,.13,.07,.06,-.1,dk2,'x',8); // side winch
      B.cyl(a,.024,.006,.14,0,.07,-.76,acc,'z',6); // anchor bolt
    });
    emit();return;
  }
  if(kind==='pistol'){
    // Compact sidearm pistol held in right hand
    put(a=>{
      B.chamf(a,.044,.13,.058,0,-.05,.01,dk,-.24,0,0,0,.008);
      B.chamf(a,.056,.07,.24,0,.04,-.06,arm,0,0,0,0,.01);
      B.chamf(a,.05,.045,.2,0,.01,-.05,dk2,0,0,0,0,.008);
      B.cyl(a,.016,.016,.07,0,.042,-.21,mt,'z',8);
      B.box(a,.02,.014,.02,0,.082,-.14,acc);
    });
    emit();return;
  }
  // Default: sleek sci-fi assault rifle
  put(a=>{
    B.chamf(a,.05,.145,.064,0,-.06,.02,dk,-.28,0,0,0,.008);
    B.chamf(a,.084,.115,.44,0,.05,-.12,arm,0,0,0,0,.014);
    B.chamf(a,.06,.11,.24,0,.025,.22,dk2,0,0,0,0,.01);
    B.chamf(a,.052,.17,.08,0,-.08,-.18,dk,.2,0,0,0,.008); // curved mag
    B.chamf(a,.076,.092,.26,0,.055,-.46,dk2,0,0,0,0,.012); // handguard
    B.cyl(a,.022,.022,.22,0,.065,-.66,mt,'z',8); // barrel
    B.chamf(a,.056,.06,.09,0,.135,-.12,dk,0,0,0,0,.008); // reflex optic
    B.box(a,.034,.02,.03,0,.135,-.12,acc);
  });
  emit();
}

/* ---------- 40 unique character accessories (built in upper-torso local space, waist y=0) ---------- */
function addCharAccessory(B,arr,glow,accId,W,tw,td,cols,teamCol){
  const a=cols.arm,s=cols.suit,p=cols.plate,dk=cols.blk,mt=cols.metal,gl=teamCol,vis=cols.vis;
  switch(accId){
    case 'pauldron_fin':
      B.trap(arr,.04,.012,.28,.32,-.44*W,.78,-.02,a,0,0,.3,1);
      B.chamf(arr,.32,.56,.04,-.18,.28,td/2+.16,s,.18,0,.12,0,.008); // shoulder half-cape
      break;
    case 'cryo_tank':
      for(const k of [-1,1]){
        B.cyl(arr,.075,.075,.42,k*.14,.48,td/2+.24,p,'y',8);
        B.cyl(glow,.055,.055,.16,k*.14,.48,td/2+.26,vis,'y',8);
        B.cyl(arr,.022,.022,.26,k*.14,.72,td/2+.12,mt,'z',6,.5);
      }break;
    case 'fang_scarf':
      B.taper(arr,.24*W,.24*W,.28*W,.28*W,.14,0,.74,0,s,0,0,0,0,8);
      B.chamf(arr,.18,.52,.035,.14,.44,td/2+.2,a,.22,0,-.15,1,.008);
      for(const k of [-1,1])B.cyl(glow,.024,.024,.12,k*.36,.72,-.05,vis,'y',6);
      break;
    case 'cape':
      B.chamf(arr,.62*W,.92,.04,0,.28,td/2+.18,a,.14,0,0,1,.01);
      B.chamf(arr,.68*W,.1,.14,0,.74,td/2+.06,p,0,0,0,0,.01);
      break;
    case 'cloak_shred':
      for(const k of [-1,0,1])B.trap(arr,.18,.12,.72,.03,k*.18,.32,td/2+.18+Math.abs(k)*.02,s,.16+Math.abs(k)*.05,0,k*.08);
      B.sph(glow,.042,-.32*W,.74,-.06,vis);
      break;
    case 'halo':
      B.ring(glow,.28,.024,0,.92,td/2+.18,vis,'z',16,-.22);
      B.ring(arr,.28,.012,0,.92,td/2+.2,p,'z',12,-.22);
      break;
    case 'dive_tank':
      for(const k of [-1,1]){
        B.cyl(arr,.07,.07,.44,k*.13,.46,td/2+.24,a,'y',8,0,0,0,1);
        B.trap(arr,.03,.01,.28,.22,k*.24,.56,td/2+.24,gl,-.3,0,k*-.25);
      }break;
    case 'ribbon':
      for(const k of [-1,1]){
        B.chamf(arr,.08,.62,.022,k*.22,.42,td/2+.22,a,.24,0,k*.14,1,.005);
        B.box(glow,.084,.08,.026,k*.22,.16,td/2+.28,vis,.24,0,k*.14);
      }break;
    case 'magma_spikes':
      for(const k of [-1,1]){
        B.cyl(arr,.014,.062,.28,k*.42*W,.78,.04,dk,'y',6,-.2,0,k*-.45);
        B.cyl(glow,.012,.036,.16,k*.22,.72,td/2+.14,vis,'y',6,-.4,0,k*-.2);
      }break;
    case 'wing_fins':
      for(const k of [-1,1]){
        B.trap(arr,.03,.012,.44,.22,k*.36,.64,td/2+.18,p,-.25,k*.25,k*-.55);
        B.box(glow,.014,.32,.04,k*.44,.72,td/2+.22,vis,-.25,k*.25,k*-.55);
      }break;
    case 'royal_cape':
      B.chamf(arr,.66*W,.96,.04,0,.26,td/2+.18,a,.15,0,0,1,.01);
      B.chamf(arr,.52*W,.18,.26,0,.78,.06,p,-.18,0,0,0,.012); // high royal collar
      break;
    case 'scarf':
      B.taper(arr,.23*W,.23*W,.27*W,.27*W,.14,0,.74,0,a,0,0,0,1,8);
      B.chamf(arr,.14,.58,.03,-.18,.38,td/2+.18,a,.18,0,.1,1,.006);
      B.cyl(arr,.065,.065,.42,0,.7,td/2+.22,s,'x',8); // rolled bedroll
      break;
    case 'bandolier':
      B.chamf(arr,.09,.78,.04,0,.44,-td/2-.05,dk,0,0,-.58,0,.008);
      for(let k=-2;k<=2;k++)B.cyl(arr,.016,.016,.065,k*.065,.44-k*.095,-td/2-.075,0xd8a83c,'y',6,0,0,-.58);
      break;
    case 'ghillie_hood':
      for(const k of [-1,1])B.chamf(arr,.28,.22,.34,k*.38*W,.68,.06,s,.1,0,k*-.25,0,.03);
      B.chamf(arr,.54,.38,.12,0,.58,td/2+.18,a,.15,0,0,1,.025);
      break;
    case 'dish_ant':
      B.cyl(arr,.16,.04,.06,-.18,.68,td/2+.24,mt,'z',10,-.2);
      B.cyl(arr,.014,.014,.56,.2,.84,td/2+.2,mt,'y',5);
      B.sph(glow,.034,.2,1.12,td/2+.2,vis);
      break;
    case 'star_halo':
      B.ring(glow,.34,.018,0,.72,td/2+.22,vis,'z',16,.35,.2,.35);
      B.sph(glow,.04,.32,.92,td/2+.2,vis);B.sph(glow,.03,-.3,.56,td/2+.24,gl);
      break;
    case 'furnace_tank':
      for(const k of [-1,1]){
        B.cyl(arr,.06,.075,.5,k*.18,.66,td/2+.24,dk,'y',8);
        B.cyl(glow,.046,.046,.08,k*.18,.92,td/2+.24,vis,'y',8);
      }break;
    case 'fur_collar':
      B.taper(arr,.3*W,.26*W,.36*W,.3*W,.18,0,.75,.02,0xeef2f6,0,0,0,0,10);
      B.chamf(arr,.1,.68,.04,.22,.52,td/2+.24,mt,0,0,-.22,0,.008); // arctic pole
      break;
    case 'shield_plate':
      B.chamf(arr,.56,.74,.08,0,.44,td/2+.28,a,0,0,0,1,.018);
      B.box(arr,.44,.14,.095,0,.56,td/2+.29,dk);
      B.box(glow,.3,.04,.1,0,.4,td/2+.29,gl);
      break;
    case 'ram_horns':
      for(const k of [-1,1]){
        B.cyl(arr,.02,.075,.34,k*.52*W,.82,-.04,p,'y',6,.35,0,k*-.5);
        B.cyl(arr,.018,.048,.22,k*.64*W,.92,-.14,p,'y',6,.8,0,k*-.2);
      }break;
    case 'exhaust_stacks':
      for(const k of [-1,1]){
        B.cyl(arr,.058,.066,.58,k*.34,.82,td/2+.22,mt,'y',8);
        B.ring(arr,.068,.014,k*.34,1.1,td/2+.22,dk,'y',8);
        B.cyl(glow,.042,.042,.04,k*.34,1.12,td/2+.22,vis,'y',8);
      }break;
    case 'poncho':
      B.taper(arr,.32*W,.24*W,.54*W,.36*W,.48,0,.52,.04,a,0,0,0,1,8);
      B.chamf(arr,.14,.48,.03,-.24,.34,td/2+.16,s,.2,0,.15,0,.006);
      break;
    case 'antenna_whip':
      B.cyl(arr,.012,.018,.82,.22,.96,td/2+.16,dk,'y',5,-.18);
      B.sph(glow,.028,.22,1.36,td/2+.24,vis);
      for(const k of [-1,1])B.trap(arr,.02,.008,.24,.14,k*.2,.72,td/2+.18,a,-.2,0,k*-.3,1);
      break;
    case 'bandolier_belt':
      for(const k of [-1,1])B.chamf(arr,.07,.72,.04,0,.44,-td/2-.04,dk,0,0,k*.54,0,.006);
      for(const k of [-1,1])B.chamf(arr,.14,.18,.12,k*.32,.04,-.02,s,0,0,0,0,.01);
      break;
    case 'tome_chain':
      B.ring(glow,.34,.02,0,.56,td/2+.24,vis,'z',14);
      B.chamf(arr,.14,.18,.06,.3,.02,-.06,p,0,0,.2,0,.008);
      break;
    case 'sun_wings':
      for(const k of [-1,1]){
        B.trap(arr,.025,.008,.62,.24,k*.44,.72,td/2+.18,0xe8c048,-.18,k*.28,k*-.72);
        B.trap(glow,.018,.006,.44,.12,k*.52,.78,td/2+.2,vis,-.18,k*.28,k*-.78);
      }break;
    case 'rift_halo':
      for(let k=-2;k<=2;k++){
        const an=k*.48;
        B.chamf(glow,.06,.16,.024,Math.sin(an)*.36,.84+Math.cos(an)*.26,td/2+.2,vis,0,0,-an,0,.005);
      }break;
    case 'cyber_halo':
      B.ring(arr,.28,.018,0,.84,td/2+.18,mt,'z',12,-.18);
      B.ring(glow,.22,.014,0,.84,td/2+.2,vis,'z',12,-.18);
      break;
    case 'blade_fins':
      for(const k of [-1,1])for(let j=0;j<2;j++){
        B.trap(arr,.022,.008,.48-j*.12,.14,k*(.28+j*.1),.68-j*.08,td/2+.18,mt,-.2,k*.3,k*(-.55-j*.22));
      }break;
    case 'glitch_shards':
      for(const [sx,sy,sz,rz] of [[-.44,.94,.16,.4],[.46,.88,.14,-.35],[-.36,.68,.24,-.5],[.4,.64,.22,.45]]){
        B.trap(glow,.08,.01,.16,.03,sx,sy,sz,vis,0,0,rz);
      }break;
    case 'recon_pack':
      B.cyl(arr,.07,.07,.44,0,.78,td/2+.22,s,'x',8);
      B.cyl(arr,.012,.012,.68,-.22,.96,td/2+.24,dk,'y',5);
      break;
    case 'nvg_ant':
      B.cyl(arr,.014,.014,.42,-.24,.88,td/2+.22,dk,'y',5);
      B.chamf(arr,.18,.12,.1,-.24,.56,td/2+.26,dk,0,0,0,0,.01);
      B.box(glow,.08,.025,.03,-.24,.58,td/2+.31,vis);
      break;
    case 'shemagh':
      B.taper(arr,.26*W,.26*W,.3*W,.3*W,.16,0,.73,0,a,0,0,0,1,8);
      B.chamf(arr,.26,.22,.05,0,.58,-td/2-.04,a,0,0,0,1,.01);
      break;
    // 7 new characters
    case 'aero_spoiler':
      for(const k of [-1,1])B.trap(arr,.028,.01,.36,.24,k*.26,.74,td/2+.22,a,-.28,0,k*-.25,1);
      B.chamf(arr,.58,.04,.16,0,.88,td/2+.32,p,-.2,0,0,0,.008);
      break;
    case 'tower_collar':
      B.chamf(arr,.76,.22,.12,0,.82,td/2+.06,a,0,0,0,1,.015);
      for(const k of [-1,1])B.chamf(arr,.1,.26,.36,k*.58,.78,0,0xdcb342,0,0,k*-.15,0,.01);
      break;
    case 'void_scarf':
      for(const k of [-1,1]){
        B.chamf(arr,.1,.72,.025,k*.14,.32,td/2+.2,a,.22,0,k*.18,1,.006);
        B.box(glow,.03,.58,.03,k*.14,.32,td/2+.21,vis,.22,0,k*.18);
      }break;
    case 'astral_halo':
      B.ring(glow,.34,.018,0,.86,td/2+.22,vis,'z',16,-.15);
      B.ring(glow,.22,.014,0,.86,td/2+.24,gl,'z',14,.25);
      break;
    case 'tesla_coils':
      for(const k of [-1,1]){
        B.cyl(arr,.045,.055,.32,k*.32,.84,td/2+.16,0xb87333,'y',8);
        B.ring(glow,.06,.012,k*.32,.92,td/2+.16,vis,'y',8);
        B.sph(glow,.042,k*.32,1.02,td/2+.16,vis);
      }break;
    case 'valk_wings':
      for(const k of [-1,1]){
        B.trap(arr,.03,.01,.58,.24,k*.42,.72,td/2+.18,a,-.2,k*.25,k*-.68,1);
        B.trap(arr,.024,.008,.4,.16,k*.56,.8,td/2+.22,0xe8c456,-.2,k*.25,k*-.82);
      }break;
    case 'demo_pack':
      B.chamf(arr,.44,.48,.24,0,.52,td/2+.26,a,0,0,0,1,.018);
      B.box(glow,.36,.06,.26,0,.52,td/2+.26,vis);
      B.cyl(arr,.016,.016,.58,.22,.96,td/2+.28,dk,'y',5);
      break;
  }
}

/* ---------- Far-away readable bot-type silhouette gear ---------- */
function addBotSilhouette(B,arr,glow,kind,W,tw,td,cols,teamCol){
  if(!kind)return;
  const dk=cols.blk,mt=cols.metal,gl=teamCol,a=cols.arm;
  switch(kind){
    case 'sniper': // Tall long spare sniper barrel & recon rod rising prominently over right shoulder
      B.cyl(arr,.028,.034,1.08,.26,.92,td/2+.2,dk,'y',8,-.08,0,-.12);
      B.chamf(arr,.06,.05,.09,.3,1.44,td/2+.16,mt,0,0,-.12,0,.008);
      B.box(glow,.032,.12,.032,.26,1.18,td/2+.22,gl,0,0,-.12);
      break;
    case 'heavy': // Large horizontal cylindrical ammo drum + belt chute on upper back
      B.cyl(arr,.18,.18,.52,0,.72,td/2+.3,dk,'x',12);
      B.cyl(arr,.13,.13,.55,0,.72,td/2+.3,a,'x',10,0,0,0,1);
      B.cyl(glow,.06,.06,.57,0,.72,td/2+.3,gl,'x',8);
      B.chamf(arr,.12,.32,.14,.28,.48,td/2+.22,0xd8a83c,0,0,-.35,0,.01); // brass ammo belt
      break;
    case 'archer': // Tall angled quiver packed with bright fletched arrows rising over left shoulder
      B.cyl(arr,.085,.065,.66,-.14,.62,td/2+.22,0x5a3a20,'y',8,0,0,.38);
      for(let k=-1;k<=1;k++){
        B.cyl(arr,.012,.012,.26,-.26+k*.045,.98+k*.02,td/2+.22,0x2a3038,'y',5,0,0,.38);
        B.box(glow,.042,.09,.014,-.29+k*.048,1.08+k*.02,td/2+.22,gl,0,0,.38);
      }break;
    case 'lancer': // Twin tall spare spears crossed over the back rising well above shoulders
      for(const s of [-1,1]){
        B.cyl(arr,.02,.02,1.26,s*.1,.78,td/2+.22,mt,'y',6,0,0,s*-.24);
        B.cyl(arr,.044,.005,.26,s*.24,1.38,td/2+.22,0xdce4ea,'y',4,0,0,s*-.24);
        B.ring(glow,.032,.008,s*.22,1.24,td/2+.22,gl,'y',6,0,0,s*-.24);
      }break;
    case 'demo': // Twin strapped spare orange-nose rockets + heavy blast collar on back
      for(const s of [-1,1]){
        B.cyl(arr,.068,.068,.56,s*.16,.66,td/2+.26,0x3d4834,'y',8);
        B.cyl(arr,.016,.066,.18,s*.16,1.02,td/2+.26,0xff6424,'y',8);
        B.cyl(glow,.07,.07,.035,s*.16,.9,td/2+.26,0xffd040,'y',8);
      }break;
    case 'rusher': // Angled breach shell rack + compact twin jet-boost fins for aggressive close-quarters look
      for(const s of [-1,1])B.trap(arr,.03,.01,.34,.22,s*.28,.76,td/2+.2,a,-.35,0,s*-.38,1);
      for(let k=0;k<4;k++)B.cyl(arr,.018,.018,.08,-.28+k*.042,.64,-td/2-.06,0xc83228,'y',6);
      break;
    case 'warden': // Twin elevated tether-winch coils + glowing amber anchor spikes above shoulders
      for(const s of [-1,1]){
        B.cyl(arr,.07,.07,.16,s*.28,.86,td/2+.16,dk,'x',8);
        B.ring(glow,.08,.016,s*.28,.86,td/2+.16,0xffa82a,'x',10);
        B.cyl(arr,.014,.044,.22,s*.28,1.04,td/2+.16,mt,'y',6);
      }break;
  }
}

/* ---------- Pilot class marks (shown on player's character in menu & holo) ---------- */
function addClassMark(B,arr,glow,pclsIdx,W,tw,td,cols){
  if(pclsIdx===undefined||pclsIdx===null)return;
  const dk=cols.blk,mt=cols.metal,p=cols.plate,gl=cols.vis;
  switch(pclsIdx|0){
    case 0: // Freelancer: utility belt canisters + shoulder chevron patch
      for(const s of [-1,1])B.cyl(arr,.04,.04,.12,s*.28*W,.02,-.1,mt,'y',6);
      B.trap(glow,.08,.02,.07,.03,.38*W,.62,-.1,gl);
      break;
    case 1: // Ranger: feathered arrow quiver across back
      B.cyl(arr,.075,.058,.62,-.12,.58,td/2+.22,0x6a4424,'y',8,0,0,.38);
      for(let k=-1;k<=1;k++){
        B.cyl(arr,.01,.01,.24,-.24+k*.04,.92+k*.02,td/2+.22,0x2a3038,'y',5,0,0,.38);
        B.box(glow,.038,.08,.012,-.27+k*.042,1.02+k*.02,td/2+.22,0x48ff8a,0,0,.38);
      }break;
    case 2: // Lancer: spare throwing spear + small armored shoulder buckler
      B.cyl(arr,.018,.018,1.2,.08,.74,td/2+.22,mt,'y',6,0,0,-.28);
      B.cyl(arr,.04,.005,.24,.24,1.32,td/2+.22,0xdce4ea,'y',4,0,0,-.28);
      B.chamf(arr,.08,.28,.28,-.46*W,.62,0,p,0,0,.18,0,.012);
      break;
    case 3: // Demolisher: heavy explosives satchel at hip + grenade bandolier
      B.chamf(arr,.24,.24,.14,-.34*W,.02,.04,0x5a5034,0,0,.12,0,.015);
      B.box(arr,.26,.05,.15,-.34*W,.09,.04,dk,0,0,.12);
      for(let k=-1;k<=1;k++){
        B.sph(arr,.045,k*.12,.22,-td/2-.06,0x4f6b2a);
        B.box(glow,.024,.024,.024,k*.12,.27,-td/2-.06,0xff8a2a);
      }break;
    case 4: // Phantom: phase-capacitor prism pod on back + twin smoke canisters on hip
      B.chamf(arr,.18,.26,.14,0,.44,td/2+.24,dk,0,0,0,0,.015);
      B.ring(glow,.09,.016,0,.44,td/2+.32,0x7fe8ff,'z',10);
      for(const s of [-1,1])B.cyl(arr,.036,.036,.15,s*.3*W,.04,.06,0xd8dce0,'y',8);
      break;
    case 5: // Medic: crisp white medkit pack with glowing green cross + stim vials
      B.chamf(arr,.32,.28,.16,0,.34,td/2+.24,0xf2f4f2,0,0,0,0,.016);
      B.box(glow,.16,.045,.02,0,.34,td/2+.33,0x2ecc71);
      B.box(glow,.045,.16,.02,0,.34,td/2+.33,0x2ecc71);
      for(const s of [-1,1])B.cyl(glow,.024,.024,.12,s*.24,.06,-.12,0x3aff8a,'y',6);
      break;
    case 6: // Warden: chain-winch spool & glowing EMP cell on waist/shoulder
      B.cyl(arr,.09,.09,.12,.32*W,.06,.04,dk,'x',10);
      B.ring(arr,.07,.018,.32*W,.06,.04,mt,'x',10);
      B.cyl(glow,.04,.04,.16,-.3*W,.06,.04,0x4ad6ff,'y',8);
      break;
    case 7: // Rigger: crossed climbing harness straps, twin hip grapple winches + rear tensioner pack
      for(const s of [-1,1]){
        B.chamf(arr,.065,.76,.045,0,.42,-td/2-.045,dk,0,0,s*.52,0,.007);
        B.chamf(arr,.065,.76,.045,0,.42,td/2+.045,dk,0,0,s*.52,0,.007);
        B.cyl(arr,.08,.08,.12,s*.34*W,.02,.02,dk,'x',10);
        B.ring(arr,.068,.016,s*.34*W,.02,.02,mt,'x',10);
        B.cyl(glow,.03,.03,.06,s*.36*W,.02,-.07,gl,'z',6);
      }
      B.chamf(arr,.28,.18,.14,0,.28,td/2+.22,p,0,0,0,0,.014);
      B.ring(glow,.055,.012,0,.28,td/2+.3,gl,'z',10);
      break;
  }
}

/* ---------- Elite and Boss armor overhauls (distinct silhouettes, not just larger scale) ---------- */
function addRankArmor(B,arr,glow,rank,W,tw,td,cols,teamCol){
  if(!rank)return;
  const gold=0xe2b644,dk=cols.blk,gl=rank==='boss'?0xff4a3a:0xffd24a;
  if(rank==='elite'){
    // Heavy layered elite shoulder guards, angled gorget, glowing chest core & dorsal fins
    for(const s of [-1,1]){
      B.chamf(arr,.36*W,.26,.44,s*(tw*.62+.06),.68,0,gold,0,0,s*-.32,0,.02);
      B.trap(arr,.04,.012,.26,.3,s*(tw*.68+.08),.84,0,dk,0,0,s*-.2);
      B.box(glow,.04,.18,.06,s*(tw*.66+.08),.72,-.18,gl);
    }
    B.chamf(arr,tw*.84,.16,.24,0,.76,.02,gold,-.12,0,0,0,.014);
    B.ring(glow,.085,.018,0,.52,-td/2-.05,gl,'z',10);
  }else if(rank==='boss'){
    // Dreadnought boss carapace: towering siege pauldrons, armored collar, twin power pylons, dorsal energy crown
    for(const s of [-1,1]){
      B.chamf(arr,.48*W,.38,.56,s*(tw*.66+.1),.72,0,dk,0,0,s*-.24,0,.028);
      B.chamf(arr,.52*W,.14,.58,s*(tw*.68+.1),.88,0,gold,0,0,s*-.24,0,.016);
      B.trap(arr,.08,.02,.44,.42,s*(tw*.72+.12),1.04,.02,dk,0,0,s*-.12);
      B.cyl(arr,.08,.095,.72,s*.28,.88,td/2+.3,dk,'y',8); // twin reactor pylons
      B.cyl(glow,.058,.058,.44,s*.28,.98,td/2+.3,gl,'y',8);
      B.ring(arr,.1,.018,s*.28,1.22,td/2+.3,gold,'y',8);
    }
    B.chamf(arr,tw*1.04,.42,.18,0,.54,-td/2-.06,dk,0,0,0,0,.02); // heavy chest carapace
    B.chamf(arr,tw*.72,.28,.2,0,.54,-td/2-.08,gold,0,0,0,0,.016);
    B.ring(glow,.11,.026,0,.54,-td/2-.18,gl,'z',12);
    B.ring(glow,.46,.024,0,1.08,td/2+.26,gl,'z',16,-.2); // dreadnought halo arc
    // Armored hip tassets
    for(const s of [-1,1])B.chamf(arr,.22,.34,.36,s*.38*W,-.08,0,gold,0,0,s*.16,0,.015);
  }
}

/* ---------- 5 sculpted helmet types + glowing visors (skull fits strictly inside headBox) ---------- */
function addHelmet(B,arr,vis,sk,Btype,cols,teamCol,rank){
  const a=cols.arm,s=cols.suit,p=cols.plate,dk=cols.blk,mt=cols.metal,v=cols.vis,gl=teamCol;
  // Neck column + mechanical collar ring (head group origin at y=1.78, skull spans local y=0.02..0.34 => world 1.80..2.12)
  B.taper(arr,.085,.09,.105,.11,.12,0,.01,0,Btype==='cyber'?mt:s,0,0,0,0,8);
  B.cyl(arr,.125,.135,.045,0,-.02,0,dk,'y',8);

  if(Btype==='cyber'&&sk.h!=='dome'){
    // Sleek angular android head with glowing horizontal sensor band & audio fins
    B.chamf(arr,.31,.29,.34,0,.18,0,a,0,0,0,1,.04);
    B.chamf(arr,.34,.08,.36,0,.07,0,mt,0,0,0,0,.018);
    B.chamf(vis,.32,.062,.05,0,.20,-.165,v,0,0,0,0,.01); // cyclops visor bar
    for(const k of [-1,1])B.trap(arr,.04,.014,.18,.14,k*.18,.22,.02,mt,0,0,k*-.2);
    B.cyl(arr,.01,.014,.24,.12,.42,.08,mt,'y',5);
    B.sph(vis,.026,.12,.54,.08,gl);
  }else if(sk.h==='dome'){
    // Pressurized ovoid EVA dome with sweeping panoramic glowing bubble visor
    B.sph(arr,.195,0,.185,.01,a,1,.92,1.04,1);
    B.cyl(arr,.17,.185,.06,0,.05,0,dk,'y',10);
    B.sph(vis,.178,0,.185,-.045,v,1.02,.72,.82); // curved glowing bubble visor
    B.chamf(arr,.38,.055,.22,0,.28,.02,p,.14,0,0,0,.012); // top brow bar
    for(const k of [-1,1])B.cyl(arr,.04,.04,.045,k*.195,.16,.02,mt,'x',8);
  }else if(sk.h==='hood'){
    // Layered draped hood cowling over dark tactical faceplate & glowing slit visor
    B.chamf(arr,.32,.29,.34,0,.18,.005,dk,0,0,0,0,.04);
    B.taper(arr,.185,.19,.21,.205,.32,0,.185,.02,Btype==='mystic'?a:s,-.06,0,0,Btype==='mystic'?1:0,8);
    B.chamf(arr,.35,.08,.32,0,.31,.015,Btype==='mystic'?a:s,.08,0,0,Btype==='mystic'?1:0,.022); // hood overhang peak
    B.chamf(vis,.26,.07,.045,0,.185,-.165,v,0,0,0,0,.01);
    for(const k of [-1,1])B.box(vis,.07,.032,.048,k*.065,.19,-.17,v,0,0,k*-.14);
  }else{
    // Sculpted angular sci-fi combat helmet (std, crest, horn)
    B.chamf(arr,.33,.29,.35,0,.18,0,a,0,0,0,1,.045);
    B.chamf(arr,.34,.08,.31,0,.30,.01,p,.06,0,0,0,.02); // sculpted crown plate
    B.chamf(arr,.32,.09,.33,0,.07,-.01,dk,0,0,0,0,.02); // jaw chin-guard
    B.chamf(arr,.19,.085,.075,0,.07,-.165,mt,0,0,0,0,.015); // respirator snout
    for(const k of [-1,1])B.cyl(arr,.04,.04,.04,k*.175,.17,.01,dk,'x',8); // ear comms pods
    if(sk.h==='horn'){
      // Fierce angled split visor
      for(const k of [-1,1])B.chamf(vis,.128,.064,.045,k*.078,.19,-.168,v,0,k*-.15,k*-.16,0,.008);
    }else if(sk.h==='crest'){
      // Sharp V-chevron glowing visor
      for(const k of [-1,1])B.chamf(vis,.14,.068,.045,k*.07,.185,-.168,v,0,k*-.18,k*.14,0,.008);
    }else{
      // Tactical T / wrap-around glowing visor
      B.chamf(vis,.28,.08,.048,0,.195,-.168,v,0,0,0,0,.012);
      B.box(vis,.06,.07,.05,0,.15,-.17,v);
    }
  }

  // Helmet silhouettes & ornaments
  if(sk.h==='std'&&Btype!=='cyber'){
    B.chamf(arr,.065,.085,.24,0,.35,.03,dk,0,0,0,0,.012);
    B.cyl(arr,.01,.014,.28,.16,.38,.1,dk,'y',5);
    B.sph(vis,.02,.16,.52,.1,gl);
  }else if(sk.h==='crest'){
    B.trap(arr,.05,.016,.24,.38,0,.4,.06,gl,.24,0,0);
    B.trap(vis,.03,.01,.18,.34,0,.43,.07,gl,.24,0,0);
  }else if(sk.h==='horn'){
    for(const k of [-1,1]){
      B.cyl(arr,.032,.054,.2,k*.19,.35,.01,p,'y',6,-.18,0,k*-.58);
      B.cyl(arr,.008,.032,.18,k*.28,.48,.04,p,'y',6,-.32,0,k*-.25);
    }
  }
  if(Btype==='soldier'){
    // Tactical quad/twin NVG brow unit
    B.chamf(arr,.26,.06,.07,0,.27,-.17,dk,0,0,0,0,.01);
    for(const k of [-1,1])B.cyl(vis,.022,.022,.045,k*.068,.27,-.198,v,'z',8);
  }
  if(Btype==='heavy'){
    // Wide armored cheek plates (still strictly inside ±0.24 < ±0.30 headBox!)
    for(const k of [-1,1])B.chamf(arr,.07,.18,.26,k*.195,.14,-.02,a,0,0,k*.1,1,.015);
  }
  if(rank==='elite'||rank==='boss'){
    const crownCol=rank==='boss'?0xff4a3a:0xe8c048;
    for(const k of [-1,1])B.trap(arr,.04,.012,rank==='boss'?.28:.16,.24,k*.15,.38,-.02,crownCol,.15,0,k*-.3);
    if(rank==='boss')B.trap(vis,.04,.01,.28,.34,0,.45,.02,0xff4a3a,.2);
  }
}

/* ---------- 6 sculpted body types (built in upper-torso space: waist y=0, shoulders y=0.60, neck y=0.82) ---------- */
function addBodyTorso(B,arr,glow,Btype,W,tw,td,cols,teamCol,sk){
  const a=cols.arm,s=cols.suit,p=cols.plate,dk=cols.blk,mt=cols.metal,gl=teamCol,vis=cols.vis;
  // Pelvis / armored belt (centered at waist y=0)
  B.chamf(arr,.5*W,.18,.31*W,0,.01,0,dk,0,0,0,0,.025);
  B.chamf(arr,.14,.1,.06,0,.02,-.16*W,mt,0,0,0,0,.01); // belt buckle
  // Tapered abdomen / obliques
  B.taper(arr,tw*.42,td*.44,.22*W,.15*W,.26,0,.21,0,Btype==='cyber'?mt:s,0,0,0,0,8);
  // Sculpted main chest carapace + beveled pectoral plates
  B.chamf(arr,tw,.38,td,0,.5,0,a,0,0,0,1,.045);
  if(Btype!=='cyber'){
    B.chamf(arr,tw*.78,.24,.06,0,.52,-td/2-.01,p,0,0,0,0,.015);
    for(const k of [-1,1])B.chamf(arr,tw*.34,.18,.06,k*tw*.2,.54,-td/2-.02,a,0,k*-.14,0,1,.014);
  }
  // Glowing team-color chest strip (readable at 40m!)
  B.chamf(glow,tw*.46,.055,.03,0,.42,-td/2-.04,gl,0,0,0,0,.006);
  // Armored collar / gorget
  B.taper(arr,.19*W,.18*W,.26*W,.22*W,.1,0,.73,0,dk,0,0,0,0,8);

  // Body-type distinct silhouettes
  if(Btype==='std'){
    // Twin-thruster pilot jump kit + angled shoulder pauldrons with team light strips
    B.chamf(arr,.44,.48,.2,0,.48,td/2+.11,dk,0,0,0,0,.025);
    B.chamf(arr,.34,.32,.07,0,.52,td/2+.22,a,0,0,0,1,.015);
    for(const k of [-1,1]){
      B.cyl(arr,.062,.085,.28,k*.15,.22,td/2+.16,s,'y',8,.18);
      B.cyl(glow,.055,.055,.035,k*.15,.08,td/2+.19,gl,'y',8,.18);
      B.chamf(arr,.24,.18,.3,k*(tw/2+.1),.65,0,a,0,0,k*-.28,1,.025);
      B.box(glow,.045,.045,.31,k*(tw/2+.22),.61,0,gl);
    }
  }else if(Btype==='heavy'){
    // Hulking hunched gorget, huge layered siege pauldrons, dual-reactor power pack
    B.chamf(arr,.76,.22,.46,0,.74,.05,a,0,0,0,1,.03);
    B.chamf(arr,.66,.64,.3,0,.48,td/2+.18,dk,0,0,0,0,.03);
    for(const k of [-1,1]){
      B.cyl(arr,.085,.085,.56,k*.2,.52,td/2+.36,mt,'y',8);
      B.cyl(glow,.068,.068,.44,k*.2,.52,td/2+.38,gl,'y',8);
      B.chamf(arr,.42,.3,.48,k*(tw/2+.16),.68,0,a,0,0,k*-.32,1,.035);
      B.chamf(arr,.32,.14,.42,k*(tw/2+.2),.54,0,p,0,0,k*-.2,0,.02);
      B.box(glow,.06,.05,.46,k*(tw/2+.34),.64,0,gl);
    }
    B.box(glow,.42,.06,.04,0,.64,-td/2-.04,gl);
  }else if(Btype==='scout'){
    // Lean aero frame, flared collar, sleek single-fin pauldrons, asymmetric half-cloak & jump winglet
    B.chamf(arr,.54,.12,.36,0,.71,0,a,0,0,0,1,.02);
    B.chamf(arr,.32,.36,.15,0,.52,td/2+.1,dk,0,0,0,0,.02);
    B.trap(arr,.16,.05,.44,.05,.12,.46,td/2+.19,a,.32,0,-.12,1);
    B.chamf(arr,.48,.66,.04,-.06,-.2,td/2+.1,s,.12,0,.06,0,.01); // asymmetric hip cloak
    for(const k of [-1,1]){
      B.trap(arr,.22,.12,.14,.24,k*(tw/2+.08),.66,0,a,0,0,k*-.24,1);
      B.box(glow,.03,.03,.24,k*(tw/2+.18),.65,0,gl);
    }
  }else if(Btype==='mystic'){
    // Regal robed mystic: sweeping back cloak, split waist coat panels, flared pauldrons, floating glowing orb!
    B.chamf(arr,.66,.96,.04,0,.22,td/2+.14,a,.1,0,0,1,.012);
    B.chamf(arr,.54,.54,.04,0,-.28,-.17,s,-.08,0,0,0,.01); // front robe tabard
    B.chamf(arr,.56,.54,.04,0,-.28,.17,s,.08,0,0,0,.01); // rear robe
    for(const k of [-1,1]){
      B.chamf(arr,.04,.52,.36,k*.28,-.27,0,s,0,0,k*.08,0,.008);
      B.trap(arr,.28,.16,.18,.32,k*(tw/2+.12),.68,0,a,0,0,k*-.36,1);
      B.box(glow,.04,.04,.3,k*(tw/2+.22),.72,0,gl);
    }
    B.chamf(glow,.46,.07,.05,0,.02,-.2,gl,0,0,0,0,.008);
    // Floating glowing arcane orb + energy ring above right shoulder (in torsoGlow = 0 extra draw calls!)
    B.sph(glow,.085,.54,.96,.08,gl);
    B.ring(glow,.13,.014,.54,.96,.08,vis,'y',12,.45,.2);
  }else if(Btype==='cyber'){
    // Skeletal synthetic chassis: exposed spine glow, segmented ribs, mechanical shoulder spheres
    B.chamf(glow,.055,.58,.04,0,.38,td/2+.03,gl,0,0,0,0,.008);
    for(let k=0;k<3;k++)B.chamf(arr,tw+.06,.045,td+.04,0,.34+k*.12,0,mt,0,0,0,0,.01);
    B.cyl(arr,.04,.04,.32,0,.5,td/2+.08,mt,'y',6);
    for(const k of [-1,1]){
      B.sph(arr,.105,k*(tw/2+.1),.62,0,mt);
      B.ring(glow,.085,.014,k*(tw/2+.1),.62,0,gl,'x',10);
    }
  }else if(Btype==='soldier'){
    // Tactical plate-carrier vest with 3 front mag pouches, rucksack, comms whip antenna & flat pads
    B.chamf(arr,tw+.05,.12,td+.05,0,.64,0,s,0,0,0,0,.018);
    B.chamf(arr,.48,.52,.24,0,.46,td/2+.14,s,0,0,0,0,.025);
    B.chamf(arr,.16,.2,.08,-.18,.34,td/2+.28,dk,0,0,0,0,.012);
    B.cyl(arr,.012,.012,.68,.18,.94,td/2+.2,dk,'y',5);
    for(let k=-1;k<=1;k++)B.chamf(arr,.13,.15,.08,k*.17,.32,-td/2-.05,s,0,0,0,0,.012);
    for(const k of [-1,1]){
      B.chamf(arr,.22,.14,.28,k*(tw/2+.08),.66,0,s,0,0,k*-.15,0,.018);
      B.box(glow,.04,.03,.12,k*(tw/2+.18),.66,-.04,gl);
    }
  }
}

/* ---------- Build & cache the 12-draw-call articulated rig ---------- */
function buildPilotRigGeos(sk,ghost,team,kind,rank,pclsIdx){
  const st=S.style|0,hasPat=!!(sk.pat&&!ghost&&st!==2),comic=(st===1&&!ghost);
  const key=[sk.n,st,ghost?1:0,team===undefined?-1:team,kind||'',rank||'',pclsIdx===undefined?-1:pclsIdx].join('|');
  if(_pGeoCache[key])return _pGeoCache[key];

  const Btype=sk.b||'std';
  const W={std:1,heavy:1.22,scout:.88,mystic:.96,cyber:.84,soldier:1.03}[Btype]||1;
  const tw=Btype==='heavy'?.88:Btype==='scout'?.58:Btype==='cyber'?.52:.68;
  const td=Btype==='heavy'?.48:Btype==='scout'?.34:.4;
  const aw=Btype==='heavy'?1.28:Btype==='cyber'?.76:Btype==='scout'?.88:1;
  const teamCol=team===undefined?sk.v:TEAMC[team];
  const cols={arm:sk.a,suit:sk.s,plate:0xd8dbd4,blk:0x171c1f,metal:0x4a5258,vis:sk.v,glow:teamCol};
  const B=makePilotBuilder(hasPat,ghost,comic);

  // 1-2. Torso + Torso Glow (in upper-body space, waist pivot at y=0.96)
  const torsoA=[],torsoG=[];
  addBodyTorso(B,torsoA,torsoG,Btype,W,tw,td,cols,teamCol,sk);
  addCharAccessory(B,torsoA,torsoG,CHAR_ACC[sk.n],W,tw,td,cols,teamCol);
  addBotSilhouette(B,torsoA,torsoG,kind,W,tw,td,cols,teamCol);
  addClassMark(B,torsoA,torsoG,pclsIdx,W,tw,td,cols);
  addRankArmor(B,torsoA,torsoG,rank,W,tw,td,cols,teamCol);

  // 3-4. Head + Glowing Visor (head pivot at y=1.78 => local 0.82 inside upper)
  const headA=[],visorA=[];
  addHelmet(B,headA,visorA,sk,Btype,cols,teamCol,rank);

  // 5-8. Sculpted Tapered Legs with Real Knee Joints & Armored Boots with Soles
  const mkThigh=s=>{
    const a=[];
    B.sph(a,.11*W,0,0,0,cols.blk); // hip ball
    if(Btype==='cyber'){
      B.cyl(a,.062,.048,.42,0,-.22,0,cols.metal,'y',8);
      B.chamf(a,.17,.2,.2,s*.01,-.14,0,cols.arm,0,0,0,1,.02);
      B.sph(a,.074,0,-.44,0,teamCol); // mechanical knee sphere
    }else{
      B.taper(a,.125*W,.135*W,.088*W,.095*W,.44,0,-.22,0,cols.suit,0,0,0,0,8);
      B.chamf(a,.22*W,.22,.24*W,s*.015,-.14,-.01,cols.arm,0,0,s*-.06,1,.025); // thigh armor plate
      if(Btype==='soldier')B.chamf(a,.085,.15,.14,s*.14,-.2,0,cols.suit,0,0,0,0,.015); // cargo pouch
      B.sph(a,.085*W,0,-.44,0,cols.blk); // knee joint
      B.chamf(a,.16*W,.13,.09,0,-.44,-.095*W,Btype==='soldier'?cols.blk:cols.plate,0,0,0,0,.02); // sculpted kneepad
    }
    return B.finish(a,.014);
  };
  const mkShin=s=>{
    const a=[];
    if(Btype==='cyber'){
      B.cyl(a,.052,.042,.4,0,-.21,0,cols.metal,'y',8);
      B.chamf(a,.13,.24,.09,0,-.18,-.06,cols.arm,0,0,0,1,.015);
      B.chamf(a,.18,.08,.32,0,-.43,-.05,cols.blk,0,0,0,0,.018);
      B.chamf(a,.19,.04,.34,0,-.475,-.055,cols.metal,0,0,0,0,.008); // boot sole
    }else{
      B.taper(a,.092*W,.105*W,.068*W,.076*W,.38,0,-.19,0,cols.suit,0,0,0,0,8);
      B.chamf(a,.17*W,.24,.09,0,-.19,-.09*W,cols.arm,0,0,0,1,.02); // front shin greave
      if(Btype==='heavy')B.chamf(a,.32,.28,.34,0,-.24,0,cols.arm,0,0,0,1,.03);
      if(Btype==='scout')B.trap(a,.025,.01,.24,.12,s*.11,-.2,.04,cols.arm,.15,0,0,1); // speed fin
      if(rank==='boss')B.chamf(a,.28*W,.26,.28*W,0,-.22,-.02,0xe2b644,0,0,0,0,.025);
      // Sculpted armored boot with ankle guard, toe cap & chunky treaded sole
      B.chamf(a,.2*W,.11,.31,0,-.41,-.04,cols.blk,0,0,0,0,.02);
      B.chamf(a,.17*W,.08,.12,0,-.42,-.18,cols.arm,0,0,0,1,.016); // armored toe cap
      B.chamf(a,.22*W,.042,.37,0,-.468,-.055,0x0f1215,0,0,0,0,.01); // distinct chunky boot sole
    }
    return B.finish(a,.014);
  };

  // 9-12. Sculpted Tapered Arms with Real Elbow Joints, Wrist Bracers, Gloved Hands & Weapon
  const mkUpperArm=()=>{
    const a=[];
    B.sph(a,.085*aw,0,0,0,Btype==='cyber'?cols.metal:cols.blk);
    if(Btype==='cyber'){
      B.cyl(a,.048,.042,.29,0,-.15,0,cols.metal,'y',8);
      B.sph(a,.058,0,-.29,0,teamCol);
    }else{
      B.taper(a,.082*aw,.088*aw,.064*aw,.068*aw,.29,0,-.15,0,cols.suit,0,0,0,0,8);
      B.chamf(a,.145*aw,.14,.155*aw,0,-.12,0,cols.arm,0,0,0,1,.02);
      B.sph(a,.068*aw,0,-.29,0,cols.blk); // elbow joint
    }
    return B.finish(a,.012);
  };
  const mkForeArm=isRight=>{
    const a=[];
    const weapKind=kind||(pclsIdx===1?'archer':pclsIdx===2?'lancer':pclsIdx===3?'demo':pclsIdx===6?'warden':'rifle');
    const isBow=(weapKind==='archer'||weapKind==='bow');
    if(Btype==='cyber'){
      B.cyl(a,.044,.038,.25,0,-.13,0,cols.metal,'y',8);
      B.chamf(a,.11,.13,.11,0,-.15,0,cols.arm,0,0,0,1,.015);
    }else{
      B.taper(a,.068*aw,.072*aw,.052*aw,.056*aw,.25,0,-.13,0,cols.suit,0,0,0,0,8);
      B.chamf(a,.13*aw,.14,.135*aw,0,-.14,0,cols.arm,0,0,0,1,.02); // wrist bracer
    }
    // Gloved hand: palm, armored knuckle guard, curled fingers, thumb
    B.chamf(a,.082,.092,.096,0,-.275,0,cols.blk,0,0,0,0,.016);
    B.box(a,.074,.04,.044,isRight?.022:-.022,-.265,-.038,cols.metal); // knuckle plate
    B.chamf(a,.068,.062,.048,0,-.305,-.028,cols.blk,0,0,0,0,.012); // curled fingers
    B.chamf(a,.03,.05,.046,isRight?-.044:.044,-.27,-.02,cols.blk,0,0,isRight?.3:-.3,0,.008); // thumb
    // Attach matching weapon directly into the holding hand (0 extra draw calls!)
    if(isBow&&!isRight)addPilotWeapon(B,a,'bow',cols,true);
    else if(!isBow&&isRight)addPilotWeapon(B,a,weapKind,cols,false);
    return B.finish(a,.012);
  };

  const rig={
    W,Btype,
    torso:B.finish(torsoA,.018),
    torsoGlow:ghost?null:B.finish(torsoG,0),
    head:B.finish(headA,.016),
    visor:ghost?null:B.finish(visorA,0),
    thighL:mkThigh(-1),shinL:mkShin(-1),
    thighR:mkThigh(1),shinR:mkShin(1),
    armL:mkUpperArm(),foreL:mkForeArm(false),
    armR:mkUpperArm(),foreR:mkForeArm(true),
  };
  B.disposeTemps();
  return _pGeoCache[key]=rig;
}

/* ---------- makeHuman (at most 12 draw calls, all 5 styles, cached shared geometries) ---------- */
function makeHuman(sk,ghost,team,opts){
  sk=sk||SHOOTERS[0];opts=opts||{};
  const kind=opts.kind||'';
  const rank=opts.rank||'';
  const pclsIdx=opts.pcls;
  const rig=buildPilotRigGeos(sk,!!ghost,team,kind,rank,pclsIdx);
  const bodyMat=pilotBodyMat(sk,!!ghost);
  const glowMat=ghost?PILOT_GHOST_MAT:PILOT_GLOW_MAT;
  const g=new THREE.Group();
  const mkM=(geo,mat,shadow)=>{
    if(!geo)return null;
    const m=new THREE.Mesh(geo,mat);
    if(shadow)m.castShadow=true;
    m.userData.ol=1; // Comic outlines are baked directly into geometry (0 extra draw calls)
    return m;
  };
  const W=rig.W;

  // Pelvis / Lower legs attached to root (hip pivot at y=0.92, knee at y=-0.44 => sole rests cleanly at y=0)
  const legL=new THREE.Group();legL.position.set(-.17*W,.92,0);g.add(legL);
  legL.add(mkM(rig.thighL,bodyMat,true));
  const shinL=new THREE.Group();shinL.position.set(0,-.44,0);legL.add(shinL);
  shinL.add(mkM(rig.shinL,bodyMat,true));

  const legR=new THREE.Group();legR.position.set(.17*W,.92,0);g.add(legR);
  legR.add(mkM(rig.thighR,bodyMat,true));
  const shinR=new THREE.Group();shinR.position.set(0,-.44,0);legR.add(shinR);
  shinR.add(mkM(rig.shinR,bodyMat,true));

  // Upper body group (pivots at waist y=0.96 for lean, aim, recoil, flinch, stun, blind)
  const upper=new THREE.Group();upper.position.set(0,.96,0);g.add(upper);
  const torsoM=mkM(rig.torso,bodyMat,true);upper.add(torsoM);
  const glowM=mkM(rig.torsoGlow,glowMat,false);if(glowM)upper.add(glowM);

  // Head group (local y=0.82 => world y=1.78, skull strictly inside headBox y=[1.68..2.22])
  const head=new THREE.Group();head.position.set(0,.82,0);upper.add(head);
  head.add(mkM(rig.head,bodyMat,true));
  const visM=mkM(rig.visor,glowMat,false);if(visM)head.add(visM);

  // Articulated arms with real elbow joints (shoulder at local y=0.60 => world y=1.56)
  const shX=.34*W+.05;
  const armL=new THREE.Group();armL.position.set(-shX,.6,0);upper.add(armL);
  armL.add(mkM(rig.armL,bodyMat,true));
  const foreL=new THREE.Group();foreL.position.set(0,-.29,0);armL.add(foreL);
  foreL.add(mkM(rig.foreL,bodyMat,true));

  const armR=new THREE.Group();armR.position.set(shX,.6,0);upper.add(armR);
  armR.add(mkM(rig.armR,bodyMat,true));
  const foreR=new THREE.Group();foreR.position.set(0,-.29,0);armR.add(foreR);
  const foreRM=mkM(rig.foreR,bodyMat,true);foreR.add(foreRM);

  const weapKind=kind||(pclsIdx===1?'archer':pclsIdx===2?'lancer':pclsIdx===3?'demo':pclsIdx===6?'warden':'rifle');
  g.userData.legs=[legL,legR];
  g.userData.shins=[shinL,shinR];
  g.userData.upper=upper;
  g.userData.head=head;
  g.userData.arms=[armL,armR];
  g.userData.fores=[foreL,foreR];
  g.userData.arm=armR;
  g.userData.gun=weapKind==='archer'?foreL:foreR;
  g.userData.weapKind=weapKind;
  g.userData.bodyW=W;
  g.userData.anim={t:Math.random()*6,walk:0,wasG:true,landT:0,aim:0,slide:0,fwd:0,right:0,recoil:0,flinch:0};

  // Apply natural ready stance immediately (so previews & freshly spawned meshes never T-pose)
  animateHuman(g,{ground:true,spd:0,preview:!!opts.preview},0);

  // Gentle idle breathing in menu preview via onBeforeRender (no preview.js changes needed)
  if(opts.preview&&torsoM){
    let lastP=performance.now()*.001;
    torsoM.onBeforeRender=()=>{
      const now=performance.now()*.001,dt=Math.min(.05,Math.max(0,now-lastP));
      lastP=now;if(dt>0)animateHuman(g,{ground:true,spd:0,preview:true},dt);
    };
  }
  return g;
}

/* ---------- Code-driven full-body character animation ---------- */
// Weapon-specific base arm poses [armR_rx, armR_rz, foreR_rx, foreR_rz, armL_rx, armL_rz, foreL_rx, foreL_rz]
const WEAP_POSE={
  rifle:  [.44,-.18,1.13,-.08, .72,.46,.85,.34],
  rusher: [.42,-.16,1.15,-.08, .76,.48,.82,.32],
  sniper: [.48,-.2, 1.09,-.08, .78,.44,.79,.32],
  heavy:  [.22,-.12,1.35,-.06, .52,.38,1.05,.24],
  demo:   [.88,-.18,.69,-.06,  .96,.42,.61,.28],
  warden: [.34,-.15,1.23,-.08, .66,.44,.91,.3],
  archer: [1.18,-.36,1.28,-.22, 1.44,.12,.14,.06],
  lancer: [.92,-.14,.65,-.06,  .46,.16,.58,.12],
  pistol: [.78,-.12,.79,-.06,  .82,.48,.75,.38],
};

function animateHuman(mesh,st,dt){
  const u=mesh.userData;if(!u||!u.upper)return;
  const A=u.anim||(u.anim={t:0,walk:0,wasG:true,landT:0,aim:0,slide:0,fwd:0,right:0,recoil:0,flinch:0});
  const legL=u.legs[0],legR=u.legs[1],shinL=u.shins[0],shinR=u.shins[1];
  const upper=u.upper,head=u.head,armL=u.arms[0],armR=u.arms[1],foreL=u.fores[0],foreR=u.fores[1];
  const W=u.bodyW||1;

  if(st&&st.reset){
    A.walk=0;A.landT=0;A.wasG=true;A.aim=0;A.slide=0;A.fwd=0;A.right=0;A.recoil=0;A.flinch=0;
    mesh.rotation.x=0;mesh.rotation.z=0;
    upper.position.set(0,.96,0);upper.rotation.set(0,0,0);
    head.position.set(0,.82,0);head.rotation.set(0,0,0);
    legL.position.set(-.17*W,.92,0);legR.position.set(.17*W,.92,0);
    legL.rotation.set(0,0,0);legR.rotation.set(0,0,0);
    shinL.rotation.set(0,0,0);shinR.rotation.set(0,0,0);
    return;
  }

  st=st||{};dt=dt||0;A.t+=dt;
  const far=(st.dist||0)>50;
  const P0=WEAP_POSE[u.weapKind]||WEAP_POSE.rifle;

  // --- Death fall away from shot (3 distinct variations) ---
  if(st.dead){
    const p=clamp(st.deathP||0,0,1),e=p*p*(3-2*p),fall=Math.min(1,p*1.25),f2=fall*fall;
    const v=st.deathVar|0;
    // Local direction away from shot: fz>0 = pushed backward, fz<0 = pitched forward, fx = sideways
    let fx=st.deathFx||0,fz=st.deathFz!==undefined?st.deathFz:1;
    const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;
    const pitchDir=fz>=0?1:-1; // +rx tips backward (+Z), -rx tips forward (-Z)
    const rollDir=-fx;

    if(v===0){
      // Variation 0: knees buckle first, then collapses flat away from shot
      const k1=Math.min(1,p*2.6);
      mesh.rotation.x=pitchDir*1.48*f2;
      mesh.rotation.z=rollDir*.75*f2;
      upper.position.set(0,.96-.18*k1,0);
      upper.rotation.set(pitchDir*.28*e,0,rollDir*.2*e);
      head.position.set(0,.82,0);head.rotation.set(pitchDir*.45*e,fx*.3*e,0);
      legL.position.set(-.17*W,.92-.16*k1,0);legR.position.set(.17*W,.92-.16*k1,0);
      legL.rotation.set(.45*k1,0,-.18*e);legR.rotation.set(-.2*k1,0,.22*e);
      shinL.rotation.set(-1.35*k1,0,0);shinR.rotation.set(-1.1*k1,0,0);
      armL.rotation.set(.3-.9*e,0,-.85*e);foreL.rotation.set(.35*(1-e),0,0);
      armR.rotation.set(.4-.7*e,0,.95*e);foreR.rotation.set(.4*(1-e),0,0);
    }else if(v===1){
      // Variation 1: spinning stagger topple away from shot
      const spin=(fx>=0?1:-1)*1.15;
      mesh.rotation.x=pitchDir*1.45*f2;
      mesh.rotation.z=rollDir*.9*f2;
      upper.position.set(0,.96-.12*e,0);
      upper.rotation.set(pitchDir*.15*e,spin*e,rollDir*.3*e);
      head.position.set(0,.82,0);head.rotation.set(-.25*e,-spin*.4*e,.35*e);
      legL.position.set(-.17*W,.92-.1*e,0);legR.position.set(.17*W,.92-.1*e,0);
      legL.rotation.set(-.5*e,0,-.32*e);legR.rotation.set(.65*e,0,.28*e);
      shinL.rotation.set(-.65*e,0,0);shinR.rotation.set(-.95*e,0,0);
      armL.rotation.set(1.1*e,0,.6*e);foreL.rotation.set(1.1*e,0,.4*e);
      armR.rotation.set(-.45*e,0,-.9*e);foreR.rotation.set(.5*e,0,0);
    }else{
      // Variation 2: hard knockback launch & splayed impact
      const bounce=p>.75?Math.sin((p-.75)/.25*Math.PI)*.14:0;
      mesh.rotation.x=pitchDir*(1.52*f2-bounce);
      mesh.rotation.z=rollDir*.55*f2;
      upper.position.set(0,.96-.08*e,0);
      upper.rotation.set(pitchDir*.32*e,0,0);
      head.position.set(0,.82,0);head.rotation.set(pitchDir*.5*e,0,.25*e);
      legL.position.set(-.17*W,.92,0);legR.position.set(.17*W,.92,0);
      legL.rotation.set(.55*e,0,-.35*e);legR.rotation.set(.4*e,0,.35*e);
      shinL.rotation.set(-.85*e,0,0);shinR.rotation.set(-.75*e,0,0);
      armL.rotation.set(-.5*e,0,-1.15*e);foreL.rotation.set(.3*e,0,0);
      armR.rotation.set(-.35*e,0,1.15*e);foreR.rotation.set(.25*e,0,0);
    }
    return;
  }

  mesh.rotation.x=0;mesh.rotation.z=0;

  // Smooth locomotion signals
  const spd=st.spd||0,ground=st.ground!==false,vy=st.vy||0;
  const sm=Math.min(1,dt*12);
  if(!A.wasG&&ground&&vy<-3.5)A.landT=.22;
  A.wasG=ground;
  if(A.landT>0)A.landT=Math.max(0,A.landT-dt);
  const targetAim=clamp(st.aim||0,-.65,.65);
  A.aim+=(targetAim-A.aim)*(dt?sm:1);
  const targetSlide=st.slide?1:0;
  A.slide+=(targetSlide-A.slide)*(dt?Math.min(1,dt*14):1);
  const tFwd=st.fwd!==undefined?st.fwd:spd,tRight=st.right||0;
  A.fwd+=(tFwd-A.fwd)*(dt?sm:1);
  A.right+=(tRight-A.right)*(dt?sm:1);

  const runK=clamp(spd/7,0,1);
  const strafeRatio=clamp(Math.abs(A.right)/(Math.abs(A.fwd)+Math.abs(A.right)+.5),0,1);
  const fwdSign=A.fwd<-.5?-1:1;
  A.walk+=spd*dt*1.75;

  // --- Far LOD (>50 m): skip knees, flinch & fine arm articulation ---
  if(far){
    const sw=ground?Math.sin(A.walk)*.68*runK:0;
    legL.position.set(-.17*W,.92,0);legR.position.set(.17*W,.92,0);
    legL.rotation.set(sw,0,0);legR.rotation.set(-sw,0,0);
    shinL.rotation.set(0,0,0);shinR.rotation.set(0,0,0);
    const fux=clamp(A.aim*.14,-.1,.1),fhx=clamp(A.aim*.35,-.28,.28);
    upper.position.set(0,.96,0);
    upper.rotation.set(fux,0,0);
    const fz=.82*Math.sin(fux)+.19*Math.sin(fux+fhx);
    head.position.set(0,.82,clamp(fz,-.03,.03)-fz);head.rotation.set(fhx,0,0);
    armR.rotation.set(P0[0]+A.aim*.65,0,P0[1]);foreR.rotation.set(P0[2],0,P0[3]);
    armL.rotation.set(P0[4]+A.aim*.55,0,P0[5]);foreL.rotation.set(P0[6],0,P0[7]);
    return;
  }

  // --- Full articulated animation (<50 m) ---
  const landDip=A.landT>0?Math.sin(A.landT/.22*Math.PI)*.09:0;
  const breath=Math.sin(A.t*2.4)*.008*(1-runK*.7);
  const phL=A.walk,phR=A.walk+Math.PI;

  let hipY=breath-landDip;
  let ux=0,uy=0,uz=0;
  let lRx=0,lRz=0,lsRx=0,rRx=0,rRz=0,rsRx=0;

  if(A.slide>.05){
    // Dynamic knee-slide / skid (hip drop capped to keep head strictly inside headBox!)
    const sl=A.slide;
    hipY-=.085*sl;
    ux+=.11*sl; // slight lean back into slide
    uz-=Math.sign(A.right||1)*.05*sl;
    rRx=.92*sl;rsRx=-.22*sl;rRz=.08*sl;
    lRx=-.48*sl;lsRx=-1.18*sl;lRz=-.12*sl;
  }else if(!ground){
    // Jump (rising) vs Fall (descending)
    if(vy>1){
      hipY+=.02;
      ux-=.06;
      lRx=.72;lsRx=-1.12;
      rRx=-.24;rsRx=-.45;
    }else{
      const fallK=clamp(-vy/14,0,1);
      ux+=.04*fallK;
      lRx=.32;lsRx=-.62;lRz=-.1;
      rRx=-.12;rsRx=-.72;rRz=.1;
    }
  }else if(spd>.25){
    // Walk / Run / Strafe with real knee bends, stride lift & lean
    const isRun=spd>4.4;
    const amp=(isRun?.72:.42)*runK*(1-strafeRatio*.45);
    const sAmp=.42*runK*strafeRatio;
    const sL=Math.sin(phL),sR=Math.sin(phR);
    const cL=Math.cos(phL),cR=Math.cos(phR);

    lRx=sL*amp*fwdSign;
    rRx=sR*amp*fwdSign;
    // Knee bends backward (negative rx) on recovery swing & slightly on plant
    lsRx=-clamp((cL*fwdSign*.55+.45)*(isRun?1.08:.62)*runK+landDip*3.5,0,1.3);
    rsRx=-clamp((cR*fwdSign*.55+.45)*(isRun?1.08:.62)*runK+landDip*3.5,0,1.3);

    // Side-step leg swing + subtle lateral lean when strafing
    lRz=-Math.max(0,sL)*sAmp-.04*strafeRatio;
    rRz=Math.max(0,sR)*sAmp+.04*strafeRatio;

    hipY+=Math.abs(Math.sin(phL))*.045*runK-(isRun?.035:.015)*runK;
    ux-=(isRun?.095:.04)*runK*fwdSign*(1-strafeRatio*.6); // slight forward lean when running
    uy=sL*.08*runK;
    uz=-clamp(A.right/8,-1,1)*.08; // lean slightly into strafe
  }else{
    // Idle / menu stance
    lRz=-.04;rRz=.04;
    lsRx=-.06-landDip*4;rsRx=-.06-landDip*4;
    lRx=.03+landDip*2;rRx=-.03+landDip*2;
    uy=st.preview?Math.sin(A.t*.9)*.05:0;
  }

  // Aim pitch on upper torso (clamped so head stays inside headBox) + full pitch on arms/gun
  const aimTorso=clamp(A.aim*.24,-.14,.14);
  const aimArm=A.aim-aimTorso;
  ux+=aimTorso;

  // Weapon recoil kick
  const rec=clamp(st.recoil||0,0,1);
  ux+=rec*.07;

  // Hit flinch (directional jolt away from shot)
  const fl=clamp(st.flinch||0,0,1);
  if(fl>0){
    ux+=(st.flinchZ||1)*.12*fl;
    uz-=(st.flinchX||0)*.14*fl;
    uy+=(st.flinchX||.6)*.22*fl;
  }

  // Base arm angles + aiming + run arm-swing + recoil
  const armSw=ground&&spd>.25?Math.sin(phL)*.18*runK*(1-strafeRatio*.5):0;
  let arX=P0[0]+aimArm+rec*.24+armSw*.45-fl*.18;
  let arZ=P0[1]+fl*.15;
  let frX=P0[2]+rec*.18-armSw*.35;
  let frZ=P0[3];
  let alX=P0[4]+aimArm+rec*.14-armSw*.55-fl*.22;
  let alZ=P0[5]-fl*.15;
  let flX=P0[6]+rec*.12+armSw*.4;
  let flZ=P0[7];

  // Airborne arm balance
  if(!ground&&A.slide<.05){
    alX-=.15;alZ-=.18;arZ+=.12;
  }
  // Head look pitch & natural counter-rotation
  let hx=clamp(A.aim*.55-aimTorso,-.35,.38),hy=-uy*.6,hz=0;

  // --- Stunned pose: slumped, wobbling, drooping head & loose arms ---
  if(st.stun){
    const w=Math.sin(A.t*8);
    ux=-.11+Math.sin(A.t*5)*.04;
    uz=w*.09;
    hx=-.26;hy=w*.22;hz=w*.15;
    arX=.22+w*.08;arZ=-.04;frX=.45;frZ=0;
    alX=.18-w*.08;alZ=.04;flX=.5;flZ=0;
  }

  // --- Blinded pose: left hand raised sharply over visor to shield eyes, head reeling ---
  if(st.blind){
    const sw=Math.sin(A.t*6.5);
    ux=.06;uy=sw*.18;uz=-sw*.06;
    hx=.1;hy=sw*.48;hz=sw*.12;
    // Left arm bends sharply up across face
    alX=1.35;alZ=.45;flX=1.45;flZ=.42;
    // Right arm drops defensively to the side with weapon
    arX=.25;arZ=-.32;frX=.75;frZ=-.1;
  }

  // Apply leg & hip transforms
  hipY=clamp(hipY,-.1,.05);
  legL.position.set(-.17*W,.92+hipY,0);
  legR.position.set(.17*W,.92+hipY,0);
  legL.rotation.set(lRx,0,lRz);
  legR.rotation.set(rRx,0,rRz);
  shinL.rotation.set(lsRx,0,0);
  shinR.rotation.set(rsRx,0,0);

  // Apply upper body transforms
  ux=clamp(ux,-.18,.18);uz=clamp(uz,-.16,.16);
  upper.position.set(0,.96+hipY,0);
  upper.rotation.set(ux,uy,uz);

  // Keep visible helmet skull strictly inside headBox ([-0.30..0.30] x [1.68..2.22] x [-0.30..0.30]) in EVERY alive pose
  const rootHeadZ=.82*Math.sin(ux)+.19*Math.sin(ux+hx);
  const rootHeadX=-.82*Math.sin(uz)-.19*Math.sin(uz+hz);
  const rootHeadY=.96+hipY+.82*Math.cos(ux)*Math.cos(uz)+.19*Math.cos(ux+hx)*Math.cos(uz+hz);
  const compZ=clamp(rootHeadZ,-.02,.02)-rootHeadZ;
  const compX=clamp(rootHeadX,-.02,.02)-rootHeadX;
  const compY=clamp(rootHeadY,1.91,2.0)-rootHeadY;
  head.position.set(compX,.82+compY,compZ);
  head.rotation.set(hx,hy,hz);

  // Apply arm & elbow transforms
  armR.rotation.set(arX,0,arZ);foreR.rotation.set(frX,0,frZ);
  armL.rotation.set(alX,0,alZ);foreL.rotation.set(flX,0,flZ);
}
