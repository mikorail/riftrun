/* ---------- vehicles ---------- */
// Arcade drivable vehicles for large (isBig) maps. Kept out of solids/nav.js so bot pathing is unaffected.
const VEH={
  buggy:{id:'buggy',name:'Dune Runner',hp:360,spd:26,rev:11,acc:24,brake:34,turn:2.35,r:1.55,h:1.9,eye:[0,1.58,0.22],enclosed:false,ram:45,mass:1.2,col:0xe68a2e,accent:0x2b3238},
  tank:{id:'tank',name:'Ironclad',hp:950,spd:11.5,rev:7,acc:12,brake:22,turn:1.25,r:2.2,h:2.6,eye:[0,2.42,0.18],enclosed:true,ram:95,mass:3.5,col:0x5a6852,accent:0x323830,weapon:{name:'120mm Cannon',proj:'shell',cd:2.2,dmg:140,tdmg:420,recoil:.45}},
  bike:{id:'bike',name:'Volt Bike',hp:220,spd:32,rev:9,acc:32,brake:40,turn:3.1,r:0.9,h:1.5,eye:[0,1.46,0.2],enclosed:false,ram:35,mass:0.7,col:0x22c8e6,accent:0x1e242b},
  hover:{id:'hover',name:'Skiff',hp:560,spd:22,rev:15,acc:20,brake:18,turn:2.2,r:2.1,h:2.2,eye:[0,1.62,-0.55],enclosed:true,hover:true,minAlt:2.0,maxAlt:15.0,climb:10,ram:55,mass:2.0,col:0xd4dde4,accent:0x24d4c8},
  jet:{id:'jet',name:'Kestrel',hp:340,spd:44,minSpd:14,cruise:24,rev:0,acc:28,brake:24,turn:2.0,r:2.0,h:1.8,eye:[0,1.62,-0.78],enclosed:true,air:true,maxAlt:65,climb:16,ram:65,mass:1.4,col:0xc83e2b,accent:0x232930,weapon:{name:'30mm Autocannon',proj:'ac20',fixed:true,cd:0.24,dmg:48,tdmg:115,recoil:.14,sfx:'minigun',twin:1.35}},
  apc:{id:'apc',name:'Bastion',hp:1450,spd:16.5,rev:8,acc:15,brake:26,turn:1.65,r:2.15,h:2.45,eye:[0,2.68,-0.65],enclosed:true,ram:85,mass:4.0,col:0x4a5562,accent:0x252c34,weapon:{name:'12.7mm Heavy MG',proj:'hmg',fixed:true,arc:.38,cd:0.11,dmg:22,tdmg:38,recoil:.08,sfx:'chain'}},
};
const VEH_SPAWNS={
  valley:[[0,-76,'buggy',0],[84,-18,'tank',1.57],[-82,-22,'bike',-1.57],[0,78,'hover',3.14],[84,78,'buggy',-2.4],[-84,-82,'bike',0.8],[84,-82,'hover',-0.8],[-84,78,'tank',2.4],[-120,-96,'jet',0.6],[118,96,'jet',-2.5],[58,-112,'apc',0],[-64,114,'apc',3.14]],
  blacksite:[[78,0,'buggy',1.57],[0,-66,'tank',0],[-72,0,'bike',-1.57],[86,86,'hover',-2.3],[-76,-76,'buggy',0.8],[0,68,'tank',3.14],[76,-68,'bike',-0.8],[-76,72,'hover',2.3],[108,-98,'jet',-0.8],[-104,96,'jet',2.3],[42,92,'apc',3.14],[-46,-94,'apc',0]],
  sprawl:[[0,-96,'buggy',0],[112,-112,'hover',-0.8],[114,24,'tank',1.57],[112,114,'bike',-2.3],[0,104,'buggy',3.14],[-114,114,'tank',2.3],[-114,-18,'bike',-1.57],[-112,-112,'hover',0.8],[152,-148,'jet',-0.8],[-152,148,'jet',2.3],[68,-132,'apc',0],[-72,134,'apc',3.14]],
  sunspire:[[116,116,'hover',-2.3],[0,-96,'buggy',0],[112,-110,'tank',-0.8],[114,16,'bike',1.57],[0,102,'buggy',3.14],[-112,110,'tank',2.3],[-114,-14,'bike',-1.57],[-112,-110,'hover',0.8],[-148,-142,'jet',0.8],[146,144,'jet',-2.3],[-64,-126,'apc',0],[68,128,'apc',3.14]],
  crossreach:[[-68,-52,'buggy',0],[132,-54,'tank',0],[-130,-118,'hover',0.7],[96,-116,'bike',-0.7],[-126,104,'tank',2.4],[122,108,'buggy',-2.4],[176,42,'hover',-1.57],[-24,122,'bike',3.14],[192,-162,'jet',-0.8],[-188,156,'jet',2.3],[54,-146,'apc',0],[-58,148,'apc',3.14]],
  tundra:[[-112,-76,'buggy',0.6],[16,-106,'bike',0],[112,-112,'hover',-0.8],[118,-16,'tank',1.57],[108,108,'buggy',-2.3],[-114,108,'tank',2.3],[48,-52,'bike',-1.2],[-108,-18,'hover',1.57],[146,-142,'jet',-0.8],[-146,142,'jet',2.3],[-56,-124,'apc',0.4],[62,126,'apc',-2.7]],
  swamp:[[-104,-78,'buggy',0.7],[12,-82,'bike',0],[98,-84,'hover',-0.8],[118,24,'tank',1.57],[86,92,'buggy',-2.3],[-108,84,'hover',2.3],[2,-26,'bike',3.14],[-104,-8,'tank',1.57],[138,-132,'jet',-0.8],[-138,126,'jet',2.3],[-48,-116,'apc',0.3],[52,118,'apc',-2.8]],
  farmland:[[-58,-54,'buggy',0.6],[-108,-96,'tank',0.8],[-10,-114,'bike',0],[-112,18,'hover',1.57],[-104,96,'buggy',2.3],[-12,104,'tank',3.14],[108,-84,'bike',-0.8],[112,86,'hover',-2.3],[142,-136,'jet',-0.8],[-142,132,'jet',2.3],[48,-126,'apc',0],[-52,126,'apc',3.14]],
  cinder:[[-56,-68,'buggy',0.5],[82,-82,'tank',-0.7],[-16,44,'bike',3.14],[-94,46,'hover',2.1],[-62,118,'buggy',2.4],[76,66,'tank',-2.4],[152,-68,'bike',-1.2],[-136,-72,'hover',0.8],[142,112,'jet',-2.4],[-132,110,'jet',2.4],[-48,-118,'apc',0],[96,-18,'apc',1.57]],
  coastal:[[-138,-96,'buggy',0.6],[-126,34,'bike',3.14],[116,-64,'hover',-0.9],[128,118,'tank',-2.2],[-134,114,'buggy',2.3],[-144,-146,'tank',0.8],[162,-104,'bike',-0.6],[112,132,'hover',2.5],[156,-128,'jet',-0.7],[-148,86,'jet',2.2],[-118,-118,'apc',0.8],[118,92,'apc',-2.3]],
};
const VEHICLES=[];
const _vehGeoCache={};
function _vWheelGeo(rad,w){
  const k='w|'+rad+'|'+w;if(_vehGeoCache[k])return _vehGeoCache[k];
  const g=new THREE.CylinderGeometry(rad,rad,w,12);g.rotateZ(Math.PI/2);g.userData.shared=true;
  return _vehGeoCache[k]=g;
}
function _vMatVC(){
  const st=S.style|0;
  return st===1?new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:TOONG}):new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
}
function _vBoxItem(w,h,d,x,y,z,col,rx,ry,rz){
  const g=new THREE.BoxGeometry(w,h,d);
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new V3(1,1,1));
  return {geo:g,mat:m,col};
}
function _vCylItem(rt,rb,h,seg,x,y,z,col,rx,ry,rz){
  const g=new THREE.CylinderGeometry(rt,rb,h,seg||10);
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new V3(1,1,1));
  return {geo:g,mat:m,col};
}
function _vMerge(items){
  const g=mergeGeos(items);
  for(const it of items)it.geo.dispose();
  const m=new THREE.Mesh(g,_vMatVC());m.castShadow=m.receiveShadow=true;return m;
}
function buildVehicleMesh(spec){
  const grp=new THREE.Group(),parts=[],wheels=[],u={wheels};
  const c0=spec.col,c1=spec.accent,dk=0x22262a,lt=0x8c969e;
  const glowMat=new THREE.MeshBasicMaterial({color:spec.hover?0x38f2e8:0xffe8a0});
  const tailMat=new THREE.MeshBasicMaterial({color:0xff3b30});
  if(spec.id==='buggy'){
    // Low chassis, sloped hood, open rollcage, rear engine & twin exhausts
    parts.push(_vBoxItem(2.1,.42,3.6,0,.62,0,c1));
    parts.push(_vBoxItem(1.95,.36,1.35,0,.92,-1.05,c0,-.14,0,0));
    parts.push(_vBoxItem(2.2,.24,.32,0,.68,-1.85,dk));
    parts.push(_vBoxItem(1.8,.55,1.0,0,1.02,1.15,c0));
    parts.push(_vBoxItem(1.4,.42,.7,0,1.18,1.25,dk));
    parts.push(_vCylItem(.09,.09,.75,8,-.42,1.28,1.72,lt,.35,0,0));
    parts.push(_vCylItem(.09,.09,.75,8,.42,1.28,1.72,lt,.35,0,0));
    // Rollcage struts (wide enough to keep driver view clear)
    for(const sx of [-.86,.86]){
      parts.push(_vBoxItem(.1,.95,.1,sx,1.38,-.36,dk,.22,0,0));
      parts.push(_vBoxItem(.1,.95,.1,sx,1.38,.78,dk,-.16,0,0));
      parts.push(_vBoxItem(.1,.1,1.22,sx,1.82,.2,dk));
    }
    parts.push(_vBoxItem(1.82,.1,.1,0,1.82,.76,dk));
    // Seat & dash
    parts.push(_vBoxItem(.9,.55,.22,0,1.08,.58,dk));
    parts.push(_vBoxItem(1.6,.22,.28,0,1.12,-.42,dk));
    grp.add(_vMerge(parts));
    const wMat=mLam(0x1b1e22),wg=_vWheelGeo(.48,.38);
    for(const [wx,wz] of [[-1.12,-1.2],[1.12,-1.2],[-1.12,1.15],[1.12,1.15]]){
      const wm=new THREE.Mesh(wg,wMat);wm.position.set(wx,.48,wz);wm.castShadow=true;grp.add(wm);wheels.push(wm);
    }
    bx(grp,.36,.14,.08,-.64,.88,-1.74,glowMat);bx(grp,.36,.14,.08,.64,.88,-1.74,glowMat);
    bx(grp,.32,.14,.08,-.62,1.02,1.68,tailMat);bx(grp,.32,.14,.08,.62,1.02,1.68,tailMat);
  }else if(spec.id==='tank'){
    // Heavy armored hull + track sponsons
    parts.push(_vBoxItem(2.7,.92,4.4,0,1.02,0,c0));
    parts.push(_vBoxItem(2.5,.55,1.2,0,1.18,-2.25,c0,-.36,0,0));
    parts.push(_vBoxItem(2.6,.48,1.1,0,1.28,1.72,c1));
    for(const sx of [-1.58,1.58]){
      parts.push(_vBoxItem(.78,.88,4.9,sx,.48,0,dk));
      parts.push(_vBoxItem(.86,.26,5.0,sx,.96,0,c1));
      for(let rz=-1.9;rz<=1.91;rz+=.95)parts.push(_vCylItem(.32,.32,.84,8,sx,.38,rz,lt,0,0,Math.PI/2));
    }
    grp.add(_vMerge(parts));
    bx(grp,.34,.18,.08,-.95,1.26,-2.45,glowMat);bx(grp,.34,.18,.08,.95,1.26,-2.45,glowMat);
    // Independent rotating turret + pitching barrel
    const turret=new THREE.Group();turret.position.set(0,1.52,-.08);
    const tp=[];
    tp.push(_vBoxItem(2.05,.72,2.35,0,.36,.1,c0));
    tp.push(_vBoxItem(1.6,.52,.85,0,.34,-1.25,c1));
    tp.push(_vCylItem(.46,.5,.26,10,.45,.82,.35,c1));
    tp.push(_vBoxItem(1.7,.34,.62,0,.44,1.35,dk));
    const tMesh=_vMerge(tp);turret.add(tMesh);u.turretMesh=tMesh;
    const barrel=new THREE.Group();barrel.position.set(0,.38,-1.55);
    const bp=[_vCylItem(.16,.2,3.4,10,0,0,-1.7,dk,Math.PI/2,0,0),_vBoxItem(.42,.42,.52,0,0,-3.42,c1)];
    const bMesh=_vMerge(bp);barrel.add(bMesh);
    turret.add(barrel);grp.add(turret);
    u.turret=turret;u.barrel=barrel;u.barrelMesh=bMesh;
  }else if(spec.id==='bike'){
    // Sleek cyber bike: wedge fairing, forks, handlebars, twin thrusters
    parts.push(_vBoxItem(.52,.56,1.65,0,.84,.05,c0));
    parts.push(_vBoxItem(.58,.44,.82,0,1.02,-.78,c0,-.38,0,0));
    parts.push(_vBoxItem(.34,.16,.76,0,1.04,.46,dk));
    parts.push(_vBoxItem(.44,.22,.56,0,.88,.92,c1,.22,0,0));
    parts.push(_vBoxItem(.96,.08,.1,0,1.22,-.62,lt));
    parts.push(_vBoxItem(.12,.68,.12,-.16,.84,-.86,lt,-.32,0,0));
    parts.push(_vBoxItem(.12,.68,.12,.16,.84,-.86,lt,-.32,0,0));
    grp.add(_vMerge(parts));
    const wMat=mLam(0x181b1f),wg=_vWheelGeo(.42,.24);
    for(const wz of [-1.05,.98]){
      const wm=new THREE.Mesh(wg,wMat);wm.position.set(0,.42,wz);wm.castShadow=true;grp.add(wm);wheels.push(wm);
    }
    bx(grp,.28,.12,.08,0,1.06,-1.18,glowMat);
    bx(grp,.24,.1,.08,0,.92,1.18,tailMat);
  }else if(spec.id==='jet'){
    // Kestrel light attack aircraft: needle nose, swept delta wings, twin V-tail, under-wing 30mm pods, rear afterburner
    parts.push(_vBoxItem(1.15,.68,3.6,0,.96,.1,c0));
    parts.push(_vBoxItem(.82,.52,1.55,0,.88,-2.25,c0,-.12,0,0));
    parts.push(_vCylItem(.06,.38,1.15,8,0,.82,-3.42,c1,Math.PI/2,0,0));
    parts.push(_vBoxItem(.98,.46,1.1,0,1.02,2.15,c1));
    parts.push(_vBoxItem(.78,.2,1.35,0,1.32,-.45,dk)); // cockpit coaming
    // Swept attack wings + winglets + twin under-wing 30mm autocannon pods
    for(const sx of [-1,1]){
      parts.push(_vBoxItem(2.35,.14,1.65,sx*1.58,.92,.28,c0,0,-sx*.34,sx*.05));
      parts.push(_vBoxItem(.12,.58,.85,sx*2.68,1.14,.62,c1,0,0,-sx*.18));
      parts.push(_vBoxItem(.28,.24,1.3,sx*1.35,.72,-.35,c1));
      parts.push(_vCylItem(.06,.07,1.45,8,sx*1.35,.72,-1.52,dk,Math.PI/2,0,0));
      // Twin canted V-tail stabilizers
      parts.push(_vBoxItem(.12,1.18,1.05,sx*.72,1.56,1.82,c0,0,0,-sx*.34));
      // Ventral side intakes + landing skids
      parts.push(_vBoxItem(.34,.36,1.25,sx*.72,.78,-.55,dk));
      parts.push(_vBoxItem(.12,.36,.12,sx*.68,.42,.55,lt));
      parts.push(_vBoxItem(.14,.1,1.15,sx*.68,.24,.55,dk));
    }
    parts.push(_vBoxItem(.12,.38,.12,0,.44,-1.85,lt));
    parts.push(_vBoxItem(.16,.1,.75,0,.25,-1.85,dk));
    grp.add(_vMerge(parts));
    // Rear afterburner exhaust cone (scales with throttle)
    const burnMat=new THREE.MeshBasicMaterial({color:0xff9638});
    const burnGeo=new THREE.CylinderGeometry(.28,.08,1.1,10);burnGeo.rotateX(Math.PI/2);
    const burner=new THREE.Mesh(burnGeo,burnMat);burner.position.set(0,.98,2.95);grp.add(burner);
    u.burner=burner;
    bx(grp,.24,.1,.08,-.42,.92,-2.95,glowMat);bx(grp,.24,.1,.08,.42,.92,-2.95,glowMat);
    bx(grp,.12,.1,.18,-2.72,1.38,.62,tailMat);bx(grp,.12,.1,.18,2.72,1.38,.62,new THREE.MeshBasicMaterial({color:0x38ff8a}));
  }else if(spec.id==='apc'){
    // Bastion heavy 8x8 APC: sloped glacis, slab composite armor, rear troop ramp, 8 wheels, low-profile roof pintle MG
    parts.push(_vBoxItem(2.65,1.28,4.65,0,1.38,.08,c0));
    parts.push(_vBoxItem(2.45,.86,1.2,0,1.26,-2.52,c0,-.42,0,0));
    parts.push(_vBoxItem(2.48,.34,3.6,0,2.14,.35,c1));
    parts.push(_vBoxItem(1.9,.22,.92,0,2.24,-.72,dk)); // front hatch rim
    parts.push(_vBoxItem(1.75,.18,1.15,0,2.32,.85,dk)); // troop deck hatch
    parts.push(_vBoxItem(2.1,1.08,.24,0,1.32,2.46,c1,.1,0,0)); // rear boarding ramp
    for(const sx of [-1.42,1.42]){
      parts.push(_vBoxItem(.24,.72,4.7,sx,1.28,.05,c1)); // composite side skirts
      parts.push(_vBoxItem(.12,.22,2.8,sx*1.02,1.72,.25,dk)); // vision slit rail
    }
    parts.push(_vBoxItem(2.75,.28,.34,0,.86,-2.98,dk)); // heavy front ramming bumper
    grp.add(_vMerge(parts));
    const wMat=mLam(0x181b1f),wg=_vWheelGeo(.52,.42);
    for(const wz of [-1.65,-.55,.55,1.65]){
      for(const wx of [-1.44,1.44]){
        const wm=new THREE.Mesh(wg,wMat);wm.position.set(wx,.52,wz);wm.castShadow=true;grp.add(wm);wheels.push(wm);
      }
    }
    bx(grp,.42,.16,.08,-.88,1.44,-2.94,glowMat);bx(grp,.42,.16,.08,.88,1.44,-2.94,glowMat);
    bx(grp,.36,.16,.08,-.96,1.48,2.52,tailMat);bx(grp,.36,.16,.08,.96,1.48,2.52,tailMat);
    // Low-profile forward roof pintle 12.7mm Heavy MG (no tank turret)
    const gun=new THREE.Group();gun.position.set(0,2.42,-.85);
    const gp=[
      _vBoxItem(.34,.28,.62,0,.08,0,dk),
      _vBoxItem(.68,.24,.1,0,.08,-.36,c1),
      _vBoxItem(.22,.22,.28,.24,.04,.06,c0),
      _vCylItem(.055,.065,1.55,8,0,.1,-.98,dk,Math.PI/2,0,0),
    ];
    gun.add(_vMerge(gp));grp.add(gun);
    u.gun=gun;
  }else{
    // Skiff hover transport: wide hull, twin nacelle pods, 4 downward lift thrusters, front console
    parts.push(_vBoxItem(2.6,.52,4.4,0,.78,0,c0));
    parts.push(_vBoxItem(2.3,.46,1.2,0,.96,-2.18,c0,-.24,0,0));
    parts.push(_vBoxItem(2.4,.96,1.4,0,1.38,1.35,c0));
    parts.push(_vBoxItem(2.2,.24,2.6,0,1.88,.2,c1));
    for(const sx of [-1.46,1.46]){
      parts.push(_vBoxItem(.68,.56,3.8,sx,.82,.1,c1));
      parts.push(_vBoxItem(.14,.92,.14,sx*.78,1.42,-1.0,dk,.18,0,0));
    }
    parts.push(_vBoxItem(1.9,.28,.36,0,1.16,-1.18,dk));
    grp.add(_vMerge(parts));
    let padG=_vehGeoCache.pad;if(!padG){padG=new THREE.CylinderGeometry(.42,.48,.14,10);padG.userData.shared=true;_vehGeoCache.pad=padG}
    for(const [px,pz] of [[-1.46,-1.25],[1.46,-1.25],[-1.46,1.35],[1.46,1.35]]){
      const pm=new THREE.Mesh(padG,glowMat);pm.position.set(px,.5,pz);grp.add(pm);
    }
    bx(grp,1.4,.14,.08,0,1.02,-2.72,glowMat);
    bx(grp,.5,.16,.08,-.82,1.15,2.22,tailMat);bx(grp,.5,.16,.08,.82,1.15,2.22,tailMat);
    u.canopy=null;
  }
  if(S.style===1)addOutlines(grp,1.05);
  grp.userData=u;return grp;
}
function vehBox(v){
  const r=v.spec.r,h=v.spec.h;
  return {min:[v.p[0]-r,v.p[1],v.p[2]-r],max:[v.p[0]+r,v.p[1]+h,v.p[2]+r]};
}
// Lightweight windshield / status overlay while driving (separate from Titan #cockpit)
const vehOverlayEl=document.createElement('div');
vehOverlayEl.className='ov';vehOverlayEl.id='vehov';
vehOverlayEl.innerHTML='<div style="position:absolute;inset:0;border:solid rgba(18,24,28,.75);border-width:2vh 1.6vw 3.2vh;box-shadow:inset 0 0 36px rgba(0,0,0,.45)"></div><div id="veh-hint" style="position:absolute;left:50%;bottom:96px;transform:translateX(-50%);padding:4px 12px;border-radius:6px;background:rgba(10,16,20,.65);color:#dfe8ee;font-size:13px;letter-spacing:.04em;white-space:nowrap"></div>';
document.body.appendChild(vehOverlayEl);

function clearVehicles(){
  if(P.veh)exitVehicle(false);
  while(VEHICLES.length){const v=VEHICLES.pop();if(v.mesh){scene.remove(v.mesh);freeGeo(v.mesh)}}
  vehOverlayEl.style.opacity=0;
}
function _findVehSpot(x0,z0,spec){
  const r=spec.r+.25,h=spec.h;
  const lim=HALF-8;
  for(let ring=0;ring<=6;ring++){
    const steps=ring===0?1:8;
    for(let s=0;s<steps;s++){
      const a=s/steps*Math.PI*2,rad=ring*4.5;
      const x=clamp(x0+Math.cos(a)*rad,-lim,lim),z=clamp(z0+Math.sin(a)*rad,-lim,lim);
      const y=groundAt(x,z,32,r);
      if(!hitsAt(r,h,x,y+.12,z))return [x,y+.06,z];
    }
  }
  return [clamp(x0,-lim,lim),groundAt(x0,z0,32,r)+.08,clamp(z0,-lim,lim)];
}
function _spawnOneVehicle(pt){
  const [x,y,z,type,yaw]=pt,spec=VEH[type]||VEH.buggy;
  const mesh=buildVehicleMesh(spec);
  const py=spec.hover?y+.6:y;
  mesh.position.set(x,py,z);mesh.rotation.y=yaw||0;
  scene.add(mesh);
  const v={
    type:spec.id,spec,spawn:[x,y,z,type,yaw||0],
    p:[x,py,z],v:[0,0,0],r:spec.r,h:spec.h,ground:true,
    yaw:yaw||0,tYaw:yaw||0,tPitch:0,spd:0,lean:0,pitchV:0,
    hp:spec.hp,maxHp:spec.hp,alive:true,respawnT:0,
    driver:null,fireCD:0,recoil:0,smokeT:0,ramCD:new Map(),
    mesh,
  };
  VEHICLES.push(v);return v;
}
function spawnMapVehicles(){
  clearVehicles();VEHPTS=[];
  if(!isBig()||curMap<0||!MAPS[curMap])return;
  const lay=MAPS[curMap][2],list=VEH_SPAWNS[lay];
  if(!list||!list.length)return;
  for(const [x,z,type,yaw] of list){
    const spec=VEH[type]||VEH.buggy;
    const p=_findVehSpot(x,z,spec);
    const pt=[p[0],p[1],p[2],spec.id,yaw||0];
    VEHPTS.push(pt);
    _spawnOneVehicle(pt);
  }
}
function resetVehicles(){
  if(!isBig()){clearVehicles();return}
  if(!VEHPTS.length){spawnMapVehicles();return}
  clearVehicles();
  for(const pt of VEHPTS)_spawnOneVehicle(pt);
}
function nearVehicle(){
  if(P.dead||P.titan||P.veh||P.rodeo||!P.inMatch)return null;
  let best=null,bd=4.6;
  for(const v of VEHICLES){
    if(!v.alive||v.driver)continue;
    const d=hyp(v.p[0]-P.p[0],v.p[1]-P.p[1],v.p[2]-P.p[2]);
    if(d<bd){bd=d;best=v}
  }
  return best;
}
function enterVehicle(v){
  if(!v||!v.alive||v.driver||P.dead||P.titan||P.veh||P.rodeo||!P.inMatch||frozen())return false;
  releaseGrapple();
  P.slide=0;P.wr=null;P.reloadT=0;P.burstQ=0;P.ads=0;P.spray=0;P.kick=0;P.kickX=0;P.melT=0;
  P.veh=v;v.driver='p';
  P.yaw=v.spec.weapon?v.tYaw:v.yaw;P.pitch=0;
  v.tYaw=P.yaw;v.tPitch=0;
  P.p=[v.p[0],v.p[1],v.p[2]];P.v=[v.v[0],v.v[1],v.v[2]];
  tone(220,420,.14,.12,'triangle');
  const h=$('veh-hint');
  if(h){
    const ex=kb('KeyU');
    h.innerHTML=v.spec.air?`${esc(v.spec.name)} · Mouse fly/aim · W/S throttle · A/D bank · Space/C lift/dive · LMB cannon · ${ex} exit`:
      v.spec.hover?`${esc(v.spec.name)} · W/A/S/D fly · Space up · C down · ${ex} exit`:
      v.spec.weapon&&v.spec.weapon.fixed?`${esc(v.spec.name)} · W/S drive · A/D steer · Space brake · LMB heavy MG · ${ex} exit`:
      v.spec.weapon?`${esc(v.spec.name)} · W/S drive · A/D hull · Mouse+LMB cannon · ${ex} exit`:
      `${esc(v.spec.name)} · W/S drive · A/D steer · Space brake · ${ex} exit`;
  }
  vehOverlayEl.style.opacity=v.spec.enclosed?1:0.35;
  buildAbil();
  return true;
}
function exitVehicle(ejected){
  const v=P.veh;if(!v)return;
  v.driver=null;P.veh=null;
  P.r=0.4;P.h=1.8;P.eye=1.62;P.roll=0;P.dj=true;
  const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),off=v.spec.r+1.15;
  const cands=[
    [v.p[0]-cy*off,v.p[1]+.15,v.p[2]+sy*off],
    [v.p[0]+cy*off,v.p[1]+.15,v.p[2]-sy*off],
    [v.p[0]+sy*off,v.p[1]+.15,v.p[2]+cy*off],
    [v.p[0]-sy*off,v.p[1]+.15,v.p[2]-cy*off],
    [v.p[0],v.p[1]+v.spec.h+.25,v.p[2]],
  ];
  let chosen=cands[4];
  for(const c of cands){
    const gx=clamp(c[0],3-HALF,HALF-3),gz=clamp(c[2],3-HALF,HALF-3);
    const gy=v.spec.hover||v.spec.air?c[1]:Math.max(c[1],groundAt(gx,gz,c[1]+1.5,.45)+.06);
    if(!hitsAt(.42,1.8,gx,gy,gz)){chosen=[gx,gy,gz];break}
  }
  P.p=chosen.slice();
  if(ejected){P.v=[rnd(-4,4),10.5,rnd(-4,4)];P.ground=false}
  else{P.v=[v.v[0]*.35,Math.max(2,v.v[1]*.3),v.v[2]*.35];P.ground=false;tone(360,200,.12,.1,'triangle')}
  vehOverlayEl.style.opacity=0;
  buildAbil();
}
function damageVehicle(v,dmg,src){
  if(!v||!v.alive||dmg<=0)return;
  v.hp-=dmg;
  if(src==='p')hitmark(false);
  if(v.hp<=0){
    v.hp=0;v.alive=false;v.respawnT=30;
    const at=[v.p[0],v.p[1]+v.spec.h*.5,v.p[2]];
    explosion(at,7);SFX.boom();
    burst(at,0xff7a2e,14,8,.8);burst(at,0x333333,10,5,1.1);
    const wasPlayer=v.driver==='p';
    if(wasPlayer){
      exitVehicle(true);
      P.shake=Math.max(P.shake,.7);
      const edmg=v.spec.enclosed?35:45;
      damagePlayer(edmg,src===undefined?null:src);
    }
    // Splash nearby foes when a vehicle blows up
    for(const b of bots){
      if(!b.alive)continue;
      const d=hyp(b.p[0]-at[0],b.p[1]-at[1],b.p[2]-at[2]);
      if(d<8)damageBot(b,90*(1-d/8*.5),src||null,false,v.spec.name+' blast',undefined,200*(1-d/8*.5));
    }
    if(v.mesh){scene.remove(v.mesh);freeGeo(v.mesh);v.mesh=null}
  }
}
function fireVehicleWeapon(v){
  if(!v||!v.alive||!v.spec.weapon||v.fireCD>0||frozen())return;
  const W=v.spec.weapon;
  v.fireCD=W.cd;v.recoil=W.recoil||.4;
  if(v.spec.air){
    const cp=Math.cos(v.pitchV),dir=[-cp*Math.sin(v.yaw),Math.sin(v.pitchV),-cp*Math.cos(v.yaw)];
    v.gunSide=(v.gunSide||1)*-1;
    const rx=Math.cos(v.yaw)*(W.twin||1.35)*v.gunSide,rz=-Math.sin(v.yaw)*(W.twin||1.35)*v.gunSide;
    const orig=[v.p[0]+rx+dir[0]*2.4,v.p[1]+.72+dir[1]*2.4,v.p[2]+rz+dir[2]*2.4];
    launch(W.proj,'p',orig,dir,{dmg:W.dmg*(P.dmgMul||1),t:W.tdmg*(P.dmgMul||1),name:W.name});
    spawnMuzzleFlash(orig,'rifle',dir);
    (SFX[W.sfx]||SFX.minigun)();P.shake=Math.max(P.shake,.09);
  }else if(W.fixed){
    const cp=Math.cos(v.tPitch),dir=[-cp*Math.sin(v.tYaw),Math.sin(v.tPitch),-cp*Math.cos(v.tYaw)];
    const orig=[v.p[0]+dir[0]*2.5,v.p[1]+2.48+dir[1]*2.5,v.p[2]+dir[2]*2.5];
    launch(W.proj,'p',orig,dir,{dmg:W.dmg*(P.dmgMul||1),t:W.tdmg*(P.dmgMul||1),name:W.name});
    spawnMuzzleFlash(orig,'rifle',dir);
    (SFX[W.sfx]||SFX.chain)();P.shake=Math.max(P.shake,.06);
  }else{
    const cp=Math.cos(v.tPitch),dir=[-cp*Math.sin(v.tYaw),Math.sin(v.tPitch),-cp*Math.cos(v.tYaw)];
    const orig=[v.p[0]+dir[0]*3.4,v.p[1]+1.9+dir[1]*3.4,v.p[2]+dir[2]*3.4];
    launch(W.proj,'p',orig,dir,{dmg:W.dmg*(P.dmgMul||1),t:W.tdmg*(P.dmgMul||1),name:W.name});
    spawnMuzzleFlash(orig,'titan_cannon',dir);
    burst(orig,0xffb84a,8,5,.35);
    SFX.boomlet();P.shake=Math.max(P.shake,.38);
  }
}
function _vehRamBots(v,spd){
  if(spd<7||!v.driver)return;
  const now=perf();
  for(const b of foesOf('p')){
    const d=hyp(b.p[0]-v.p[0],b.p[2]-v.p[2]);
    if(d>v.spec.r+b.r+.55||Math.abs(b.p[1]-v.p[1])>v.spec.h+1.2)continue;
    if((v.ramCD.get(b)||0)>now)continue;
    v.ramCD.set(b,now+.65);
    const dmg=v.spec.ram*clamp(spd/14,.6,2.2);
    const dx=b.p[0]-v.p[0],dz=b.p[2]-v.p[2],L=hyp(dx,dz)||1;
    if(!b.boss&&!b.tit){b.v[0]+=dx/L*spd*.9;b.v[2]+=dz/L*spd*.9;b.v[1]=Math.max(b.v[1],6.5);b.ground=false;b.stun=Math.max(b.stun||0,.6)}
    damageBot(b,dmg,'p',false,v.spec.name,undefined,dmg*1.6);
    burst([b.p[0],b.p[1]+1.1,b.p[2]],b.col,6,5,.4);
    tone(140,60,.16,.22,'sawtooth');
  }
}
function updatePlayerVehicle(dt){
  const v=P.veh;if(!v||!v.alive){P.veh=null;return}
  const S_=v.spec,frz=frozen()||P.susT>0;
  let thr=0,str=0,up=0;
  if(!frz){
    if(keys.KeyW)thr+=1;if(keys.KeyS)thr-=1;
    if(keys.KeyA)str+=1;if(keys.KeyD)str-=1;
    if(keys.Space)up+=1;if(keys.KeyC)up-=1;
  }
  if(S_.hover){
    // Flying golf cart: mouse sets facing, W/S forward/back, A/D strafe, Space/C altitude within [minAlt, maxAlt]
    v.yaw=lerpAng(v.yaw,P.yaw,dt*7);
    const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);
    const wx=-sy*thr-cy*str,wz=-cy*thr+sy*str,wl=hyp(wx,wz)||1;
    const tx=thr||str?wx/wl*S_.spd:0,tz=thr||str?wz/wl*S_.spd:0;
    const k=Math.min(1,dt*(thr||str?3.8:2.6));
    v.v[0]+=(tx-v.v[0])*k;v.v[2]+=(tz-v.v[2])*k;
    const g=groundAt(v.p[0],v.p[2],v.p[1]+1.5,v.r);
    const minY=g+S_.minAlt,maxY=g+S_.maxAlt;
    let vy=up*S_.climb;
    if(v.p[1]<minY)vy=Math.max(vy,(minY-v.p[1])*5);
    else if(v.p[1]>maxY)vy=Math.min(vy,(maxY-v.p[1])*5);
    v.v[1]+=(vy-v.v[1])*Math.min(1,dt*6);
    moveEntity(v,dt);
    v.p[1]=clamp(v.p[1],g+1.2,maxY+1.5);
    v.spd=hyp(v.v[0],v.v[2]);
    v.lean+=(str*.16-v.lean)*Math.min(1,dt*6);
    v.pitchV+=(-thr*.12-v.pitchV)*Math.min(1,dt*6);
  }else if(S_.air){
    // Light attack aircraft: true forward flight with pitch-controlled climb/dive, cruise airspeed, banking turns
    const g=groundAt(v.p[0],v.p[2],v.p[1]+1.5,v.r);
    const alt=Math.max(0,v.p[1]-g),airborne=alt>1.8;
    if(thr>0)v.spd=Math.min(S_.spd,v.spd+S_.acc*dt);
    else if(thr<0)v.spd=Math.max(airborne?S_.minSpd:0,v.spd-S_.brake*dt);
    else if(airborne)v.spd+=(S_.cruise-v.spd)*Math.min(1,dt*.9);
    else v.spd=Math.max(0,v.spd-10*dt);
    if(up>0&&!airborne)v.spd=Math.max(v.spd,Math.min(S_.cruise,v.spd+S_.acc*dt));
    if(str)P.yaw+=str*S_.turn*dt;
    const da=((P.yaw-v.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
    v.yaw=lerpAng(v.yaw,P.yaw,dt*(airborne?4.8:3.5));
    const tp=airborne?clamp(P.pitch,-.68,.72):Math.max(0,clamp(P.pitch,0,.55));
    v.pitchV+=(tp-v.pitchV)*Math.min(1,dt*5.5);
    const leanT=airborne?clamp(str*.48+clamp(da,-.8,.8)*.55,-.68,.68):0;
    v.lean+=(leanT-v.lean)*Math.min(1,dt*6.5);
    const cp=Math.cos(v.pitchV),fx=-cp*Math.sin(v.yaw),fy=Math.sin(v.pitchV),fz=-cp*Math.cos(v.yaw);
    const tvx=fx*v.spd,tvz=fz*v.spd;
    let tvy=fy*v.spd+up*S_.climb;
    if(v.p[1]>g+S_.maxAlt)tvy=Math.min(tvy,(g+S_.maxAlt-v.p[1])*3);
    const k=Math.min(1,dt*5.5);
    v.v[0]+=(tvx-v.v[0])*k;v.v[2]+=(tvz-v.v[2])*k;
    if(!airborne&&up<=0&&fy<=.05)v.v[1]-=GRAV*dt;
    else v.v[1]+=(tvy-v.v[1])*k;
    const res=moveEntity(v,dt);
    if(res.hx||res.hz){
      if(v.spd>14){P.shake=Math.max(P.shake,.26);tone(120,55,.12,.15,'triangle')}
      v.spd*=.45;
    }
    if(v.ground&&v.pitchV<0)v.pitchV*=Math.exp(-dt*8);
    v.tYaw=v.yaw;v.tPitch=v.pitchV;
    if(mouseL&&v.fireCD<=0)fireVehicleWeapon(v);
  }else{
    // Ground vehicles: buggy, bike, tank, apc
    const brk=!frz&&keys.Space;
    if(brk){
      const dec=S_.brake*dt;
      if(Math.abs(v.spd)<=dec)v.spd=0;else v.spd-=Math.sign(v.spd)*dec;
    }else if(thr>0){
      v.spd=Math.min(S_.spd,v.spd+S_.acc*dt);
    }else if(thr<0){
      v.spd=Math.max(-S_.rev,v.spd-(v.spd>0?S_.brake:S_.acc*.85)*dt);
    }else{
      const drag=10*dt;
      if(Math.abs(v.spd)<=drag)v.spd=0;else v.spd-=Math.sign(v.spd)*drag;
    }
    const turnScale=S_.id==='tank'?1:(Math.abs(v.spd)>0.4?clamp(Math.abs(v.spd)/8,.35,1)*(v.spd<0?-1:1):0);
    const dyaw=str*S_.turn*turnScale*dt;
    v.yaw+=dyaw;
    if(!S_.weapon||S_.weapon.fixed)P.yaw+=dyaw;
    const fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw);
    v.v[0]=fx*v.spd;v.v[2]=fz*v.spd;
    v.v[1]-=GRAV*dt;
    const res=moveEntity(v,dt);
    if(res.hx||res.hz){
      if(Math.abs(v.spd)>10){P.shake=Math.max(P.shake,.22);tone(110,55,.12,.14,'triangle')}
      v.spd*=.35;
    }
    const leanT=S_.id==='bike'?str*clamp(Math.abs(v.spd)/14,0,1)*.38:S_.id==='buggy'?str*clamp(Math.abs(v.spd)/18,0,1)*.1:0;
    v.lean+=(leanT-v.lean)*Math.min(1,dt*8);
    v.pitchV+=(0-v.pitchV)*Math.min(1,dt*8);
    if(S_.weapon){
      if(S_.weapon.fixed){
        const da=((P.yaw-v.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
        v.tYaw=v.yaw+clamp(da,-(S_.weapon.arc||0),S_.weapon.arc||0);
        v.tPitch=clamp(P.pitch,-.18,.28);
      }else{
        v.tYaw=lerpAng(v.tYaw,P.yaw,dt*6.5);
        v.tPitch=clamp(P.pitch,-.22,.45);
      }
      if(mouseL&&v.fireCD<=0)fireVehicleWeapon(v);
    }
  }
  v.p[0]=clamp(v.p[0],v.r+3-HALF,HALF-3-v.r);
  v.p[2]=clamp(v.p[2],v.r+3-HALF,HALF-3-v.r);
  // Sync player position & velocity with vehicle
  P.p[0]=v.p[0];P.p[1]=v.p[1];P.p[2]=v.p[2];
  P.v[0]=v.v[0];P.v[1]=v.v[1];P.v[2]=v.v[2];
  P.ground=v.ground;P.roll=v.lean*.45;
  _vehRamBots(v,Math.abs(v.spd));
}
function updateVehicles(dt){
  const now=perf();
  for(const v of VEHICLES){
    if(!v.alive){
      v.respawnT-=dt;
      if(v.respawnT<=0){
        const [x,y,z,type,yaw]=v.spawn;
        v.p=[x,v.spec.hover?y+.6:y,z];v.v=[0,0,0];v.yaw=v.tYaw=yaw;v.tPitch=0;v.spd=0;v.lean=0;v.pitchV=0;
        v.hp=v.maxHp;v.alive=true;v.driver=null;v.fireCD=0;v.recoil=0;
        v.mesh=buildVehicleMesh(v.spec);v.mesh.position.set(v.p[0],v.p[1],v.p[2]);v.mesh.rotation.y=v.yaw;
        scene.add(v.mesh);
      }
      continue;
    }
    if(v.fireCD>0)v.fireCD=Math.max(0,v.fireCD-dt);
    if(v.recoil>0)v.recoil=Math.max(0,v.recoil-dt*2.2);
    // Unmanned coasting & settling
    if(!v.driver){
      if(v.spec.hover){
        v.v[0]*=Math.exp(-dt*3);v.v[2]*=Math.exp(-dt*3);
        const g=groundAt(v.p[0],v.p[2],v.p[1]+1.5,v.r);
        const targetY=g+.65+Math.sin(now*2.4+v.p[0])*.12;
        v.v[1]=(targetY-v.p[1])*3;
        moveEntity(v,dt);
        v.lean*=Math.exp(-dt*5);v.pitchV*=Math.exp(-dt*5);
      }else{
        v.spd*=Math.exp(-dt*4);if(Math.abs(v.spd)<.05)v.spd=0;
        v.v[0]=-Math.sin(v.yaw)*v.spd;v.v[2]=-Math.cos(v.yaw)*v.spd;
        v.v[1]-=GRAV*dt;
        moveEntity(v,dt);
        v.lean*=Math.exp(-dt*6);v.pitchV*=Math.exp(-dt*5);
      }
      v.p[0]=clamp(v.p[0],v.r+3-HALF,HALF-3-v.r);
      v.p[2]=clamp(v.p[2],v.r+3-HALF,HALF-3-v.r);
    }
    // Visual sync
    if(v.mesh){
      v.mesh.position.set(v.p[0],v.p[1]+(v.spec.hover&&v.driver?Math.sin(now*3.5)*.08:0),v.p[2]);
      v.mesh.rotation.set(v.pitchV,v.yaw,v.lean,'YXZ');
      const u=v.mesh.userData;
      if(u.wheels)for(const wm of u.wheels)wm.rotation.x-=v.spd*dt*2.2;
      if(u.turret){
        u.turret.rotation.y=v.tYaw-v.yaw;
        if(u.barrel){u.barrel.rotation.x=v.tPitch;u.barrel.position.z=-1.55+v.recoil}
      }
      if(u.gun){
        u.gun.rotation.y=v.tYaw-v.yaw;
        u.gun.rotation.x=v.tPitch;
        u.gun.position.z=-.85+v.recoil;
      }
      if(u.burner){
        const sc=v.driver?clamp(.6+v.spd/30,.6,2.0):.25;
        u.burner.scale.set(1,1,sc);
      }
      // Low HP smoke FX
      if(v.hp<v.maxHp*.5){
        v.smokeT-=dt;
        if(v.smokeT<=0){
          v.smokeT=v.hp<v.maxHp*.25?.12:.25;
          spawnPart({x:v.p[0]+rnd(-.5,.5),y:v.p[1]+v.spec.h*.75,z:v.p[2]+rnd(-.5,.5),vx:rnd(-.6,.6),vy:rnd(1.5,3),vz:rnd(-.6,.6),g:-.4,s0:.45,s1:1.2,col:v.hp<v.maxHp*.25?0xff6a20:0x44484c,life:.7,a:.55,tile:0,add:false});
        }
      }
    }
  }
}
function vehCameraPos(v){
  const e=v.spec.eye,yaw=v.spec.weapon&&!v.spec.weapon.fixed?v.tYaw:v.yaw;
  const sy=Math.sin(yaw),cy=Math.cos(yaw);
  return [v.p[0]+cy*e[0]+sy*e[2],v.p[1]+e[1],v.p[2]-sy*e[0]+cy*e[2]];
}
