/* ---------- roaming hostiles ---------- */
// Third faction: non-humanoid creatures that roam large (isBig) maps and attack players and bots alike.
// Kept separate from BOTK/BOTMIX and team-based foesOf() so existing bot/team logic stays untouched.
const HOSTILE_TYPES={
  stalker:{
    id:'stalker',name:'Rift Stalker',hp:140,r:.78,h:1.25,
    patrolSpd:4.6,chaseSpd:10.4,detectR:34,loseR:52,loseT:4.5,homeR:24,leashR:75,
    atkRange:2.4,atkCD:1.15,atkDmg:26,atkTdmg:85,lungeSpd:8.5,respawnT:45,
    col:0x8e3238,bodyCol:0x262a34,plateCol:0x7d2d34,jointCol:0x171a20,eyeCol:0xff8a1a,aggroCol:0xff2218,
    rewardCores:35,rewardStash:10,rewardXp:15,
  },
  wraith:{
    id:'wraith',name:'Skywraith',fly:true,hp:115,r:.62,h:.92,eyeY:.45,
    headOff:[.72,.48,.24,.20],
    patrolSpd:7.2,chaseSpd:12.2,detectR:52,loseR:72,loseT:5.5,homeR:34,leashR:92,
    altMin:7.5,altMax:18.5,prefDist:22,
    atkRange:44,atkCD:1.55,atkDmg:20,atkTdmg:65,proj:'wbolt',respawnT:50,
    col:0x2ec8e8,bodyCol:0x1e2536,plateCol:0x2b4a6f,jointCol:0x121824,eyeCol:0x48f0ff,aggroCol:0xff42b8,
    rewardCores:45,rewardStash:14,rewardXp:20,
  },
  behemoth:{
    id:'behemoth',name:'Rift Behemoth',heavy:true,hp:460,r:1.25,h:2.35,eyeY:1.75,
    headOff:[1.22,1.62,.48,.42],
    patrolSpd:2.6,chaseSpd:6.2,detectR:32,loseR:48,loseT:5.0,homeR:20,leashR:68,
    atkRange:3.1,atkCD:1.85,atkDmg:58,atkTdmg:180,slamR:4.6,lungeSpd:4.2,respawnT:65,
    col:0xd85a20,bodyCol:0x2b2628,plateCol:0x5c3424,jointCol:0x181517,eyeCol:0xffaa28,aggroCol:0xff3b18,
    rewardCores:75,rewardStash:24,rewardXp:35,
  },
};
const HOSTILES=[];
const _hostGeoCache={};
const _hostMatCache={};
function _hMatVC(){
  const st=S.style|0;
  if(_hostMatCache[st])return _hostMatCache[st];
  return _hostMatCache[st]=st===1?new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:TOONG}):new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
}
function _hBoxItem(w,h,d,x,y,z,col,rx,ry,rz){
  const g=new THREE.BoxGeometry(w,h,d);
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new V3(1,1,1));
  return {geo:g,mat:m,col};
}
function _hConeItem(r,h,seg,x,y,z,col,rx,ry,rz){
  const g=new THREE.ConeGeometry(r,h,seg||6);
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new V3(1,1,1));
  return {geo:g,mat:m,col};
}
function _hMergeShared(key,items){
  if(_hostGeoCache[key]){for(const it of items)it.geo.dispose();return _hostGeoCache[key]}
  const g=mergeGeos(items);
  for(const it of items)it.geo.dispose();
  g.userData.shared=true;
  return _hostGeoCache[key]=g;
}
function _buildStalkerGeos(spec){
  const k=spec.id;
  if(_hostGeoCache[k+'|body'])return _hostGeoCache[k+'|set'];
  const c0=spec.bodyCol,c1=spec.plateCol,dk=spec.jointCol;
  // Low-slung armored quadruped torso, wide shoulders, tapered waist, and 4 dorsal spine ridges
  const bodyG=_hMergeShared(k+'|body',[
    _hBoxItem(.82,.48,1.35,0,.74,.02,c0),
    _hBoxItem(.98,.42,.62,0,.8,-.42,c1,.12,0,0),
    _hBoxItem(.74,.38,.56,0,.72,.52,c0,-.1,0,0),
    _hBoxItem(.66,.22,1.1,0,.52,.04,dk),
    // Dorsal spine fins along the back for a distinct predator silhouette
    _hConeItem(.11,.36,5,0,1.12,-.42,c1,-.32,0,0),
    _hConeItem(.10,.34,5,0,1.08,-.1,c1,-.38,0,0),
    _hConeItem(.09,.30,5,0,1.02,.22,c1,-.42,0,0),
    _hConeItem(.08,.24,5,0,.95,.5,c1,-.46,0,0),
    // Shoulder armor flares
    _hBoxItem(.24,.28,.46,-.54,.84,-.38,c1,0,0,.22),
    _hBoxItem(.24,.28,.46,.54,.84,-.38,c1,0,0,-.22),
  ]);
  // Armored predator skull with swept horns and split mandibles (pivots at neck)
  const headG=_hMergeShared(k+'|head',[
    _hBoxItem(.54,.34,.58,0,.04,-.24,c0,.08,0,0),
    _hBoxItem(.44,.22,.46,0,-.02,-.56,c1,.14,0,0),
    _hBoxItem(.38,.12,.4,0,-.15,-.48,dk,.05,0,0),
    // Mandible fangs
    _hConeItem(.06,.24,5,-.16,-.14,-.76,dk,Math.PI*.62,0,.18),
    _hConeItem(.06,.24,5,.16,-.14,-.76,dk,Math.PI*.62,0,-.18),
    // Swept head crest horns
    _hConeItem(.08,.36,5,-.2,.22,-.04,c1,-.75,0,.28),
    _hConeItem(.08,.36,5,.2,.22,-.04,c1,-.75,0,-.28),
  ]);
  // Glowing optic slits (merged pair)
  const eyeG=_hMergeShared(k+'|eye',[
    _hBoxItem(.14,.08,.12,-.18,.08,-.52,0xffffff,0,.22,0),
    _hBoxItem(.14,.08,.12,.18,.08,-.52,0xffffff,0,-.22,0),
  ]);
  // Articulated quadruped leg (pivot at hip/shoulder)
  const legG=_hMergeShared(k+'|leg',[
    _hBoxItem(.2,.38,.22,0,-.18,.04,c0,-.22,0,0),
    _hBoxItem(.16,.44,.16,0,-.52,-.06,dk,.28,0,0),
    _hBoxItem(.2,.1,.32,0,-.72,-.16,c1,0,0,0),
  ]);
  // Segmented whip tail (pivot at rump)
  const tailG=_hMergeShared(k+'|tail',[
    _hBoxItem(.28,.24,.46,0,0,.22,c0,.12,0,0),
    _hBoxItem(.2,.18,.52,0,.08,.66,c1,.22,0,0),
    _hBoxItem(.12,.12,.52,0,.22,1.12,dk,.32,0,0),
  ]);
  const tipG=_hMergeShared(k+'|tip',[
    _hConeItem(.1,.32,5,0,.36,1.44,0xffffff,Math.PI*.42,0,0),
  ]);
  return _hostGeoCache[k+'|set']={bodyG,headG,eyeG,legG,tailG,tipG};
}
function _buildWraithGeos(spec){
  const k=spec.id;
  if(_hostGeoCache[k+'|body'])return _hostGeoCache[k+'|set'];
  const c0=spec.bodyCol,c1=spec.plateCol,dk=spec.jointCol;
  // Sleek aerial manta/raptor fuselage with dorsal crest and ventral rift-thruster pod
  const bodyG=_hMergeShared(k+'|body',[
    _hBoxItem(.54,.30,1.26,0,.46,.04,c0),
    _hBoxItem(.74,.22,.56,0,.52,-.22,c1,.08,0,0),
    _hBoxItem(.38,.22,.46,0,.32,.08,dk),
    // Dorsal crest keel
    _hConeItem(.10,.42,5,0,.74,-.04,c1,-.55,0,0),
    _hConeItem(.07,.30,5,0,.66,.34,c1,-.68,0,0),
    // Shoulder wing mounts
    _hBoxItem(.24,.16,.44,-.40,.50,-.12,dk,0,0,.18),
    _hBoxItem(.24,.16,.44,.40,.50,-.12,dk,0,0,-.18),
  ]);
  // Pointed sensor beak & swept brow crest
  const headG=_hMergeShared(k+'|head',[
    _hBoxItem(.38,.22,.46,0,0,-.22,c0,.06,0,0),
    _hConeItem(.14,.46,5,0,-.02,-.58,c1,-Math.PI*.5,0,0),
    _hConeItem(.06,.30,5,-.14,.14,-.04,c1,-.8,0,.32),
    _hConeItem(.06,.30,5,.14,.14,-.04,c1,-.8,0,-.32),
  ]);
  // Glowing visor optics + ventral core strip
  const eyeG=_hMergeShared(k+'|eye',[
    _hBoxItem(.12,.06,.16,-.14,.04,-.42,0xffffff,0,.28,0),
    _hBoxItem(.12,.06,.16,.14,.04,-.42,0xffffff,0,-.28,0),
  ]);
  const coreG=_hMergeShared(k+'|core',[
    _hBoxItem(.24,.08,.56,0,.24,-.04,0xffffff),
    _hConeItem(.08,.24,5,0,.44,.74,0xffffff,Math.PI*.5,0,0),
  ]);
  // Swept crescent left & right wings (pivot at shoulder x=±0.38)
  const wingLG=_hMergeShared(k+'|wingL',[
    _hBoxItem(.82,.09,.56,-.42,0,.04,c0,0,.18,-.06),
    _hBoxItem(.88,.07,.36,-1.12,-.04,.24,c1,0,.34,-.12),
    _hConeItem(.09,.48,4,-1.54,-.06,.42,dk,Math.PI*.48,-.35,Math.PI*.48),
  ]);
  const wingRG=_hMergeShared(k+'|wingR',[
    _hBoxItem(.82,.09,.56,.42,0,.04,c0,0,-.18,.06),
    _hBoxItem(.88,.07,.36,1.12,-.04,.24,c1,0,-.34,.12),
    _hConeItem(.09,.48,4,1.54,-.06,.42,dk,Math.PI*.48,.35,-Math.PI*.48),
  ]);
  // Twin forked tail vanes
  const tailG=_hMergeShared(k+'|tail',[
    _hBoxItem(.14,.08,.76,-.18,.04,.38,c0,.08,-.22,0),
    _hBoxItem(.14,.08,.76,.18,.04,.38,c0,.08,.22,0),
    _hConeItem(.07,.38,4,-.30,.08,.86,c1,Math.PI*.46,-.22,0),
    _hConeItem(.07,.38,4,.30,.08,.86,c1,Math.PI*.46,.22,0),
  ]);
  return _hostGeoCache[k+'|set']={bodyG,headG,eyeG,coreG,wingLG,wingRG,tailG};
}
function _buildBehemothGeos(spec){
  const k=spec.id;
  if(_hostGeoCache[k+'|body'])return _hostGeoCache[k+'|set'];
  const c0=spec.bodyCol,c1=spec.plateCol,dk=spec.jointCol;
  // Hulking armored siege-beast torso with broad hunched shoulders and spiked dorsal carapace
  const bodyG=_hMergeShared(k+'|body',[
    _hBoxItem(1.66,1.10,1.92,0,1.46,.04,c0),
    _hBoxItem(1.94,.96,1.08,0,1.62,-.50,c1,.14,0,0),
    _hBoxItem(1.36,.84,.92,0,1.26,.76,c0,-.16,0,0),
    _hBoxItem(1.28,.44,1.56,0,.92,.06,dk),
    // Massive layered shoulder pauldrons
    _hBoxItem(.52,.72,.96,-1.10,1.76,-.44,c1,0,0,.22),
    _hBoxItem(.52,.72,.96,1.10,1.76,-.44,c1,0,0,-.22),
    // Heavy dorsal volcanic armor spikes
    _hConeItem(.24,.64,5,0,2.28,-.54,c1,-.24,0,0),
    _hConeItem(.22,.58,5,0,2.16,-.02,c1,-.32,0,0),
    _hConeItem(.18,.48,5,0,1.94,.52,c1,-.38,0,0),
    _hConeItem(.16,.44,5,-.64,2.16,-.38,dk,-.2,0,.32),
    _hConeItem(.16,.44,5,.64,2.16,-.38,dk,-.2,0,-.32),
  ]);
  // Lowered heavy battering skull with curved ram horns
  const headG=_hMergeShared(k+'|head',[
    _hBoxItem(.92,.64,.82,0,.04,-.34,c0,.12,0,0),
    _hBoxItem(.82,.42,.62,0,-.06,-.74,c1,.18,0,0),
    _hBoxItem(.68,.24,.56,0,-.28,-.58,dk,.05,0,0),
    // Twin curved ram horns
    _hConeItem(.14,.62,6,-.42,.30,-.22,c1,-.45,0,.52),
    _hConeItem(.14,.62,6,.42,.30,-.22,c1,-.45,0,-.52),
    // Chin tusks
    _hConeItem(.09,.30,5,-.24,-.26,-.92,dk,Math.PI*.6,0,.2),
    _hConeItem(.09,.30,5,.24,-.26,-.92,dk,Math.PI*.6,0,-.2),
  ]);
  // Glowing molten optic slits + dorsal furnace vents
  const eyeG=_hMergeShared(k+'|eye',[
    _hBoxItem(.22,.11,.14,-.26,.10,-.72,0xffffff,0,.22,0),
    _hBoxItem(.22,.11,.14,.26,.10,-.72,0xffffff,0,-.22,0),
  ]);
  const ventG=_hMergeShared(k+'|vent',[
    _hBoxItem(.18,.12,.38,-.72,1.88,.08,0xffffff),
    _hBoxItem(.18,.12,.38,.72,1.88,.08,0xffffff),
    _hBoxItem(.14,.10,.30,-.56,1.68,.56,0xffffff),
    _hBoxItem(.14,.10,.30,.56,1.68,.56,0xffffff),
  ]);
  // Massive knuckle-walking forelimbs (pivot at shoulder)
  const armG=_hMergeShared(k+'|arm',[
    _hBoxItem(.46,.72,.48,0,-.34,.04,c0,-.16,0,0),
    _hBoxItem(.52,.78,.54,0,-.96,-.10,c1,.18,0,0),
    _hBoxItem(.58,.30,.64,0,-1.36,-.16,dk,0,0,0),
  ]);
  // Heavy pillar hind legs (pivot at hip)
  const legG=_hMergeShared(k+'|leg',[
    _hBoxItem(.42,.62,.46,0,-.30,.04,c0,-.18,0,0),
    _hBoxItem(.36,.64,.38,0,-.82,-.06,dk,.22,0,0),
    _hBoxItem(.44,.22,.54,0,-1.12,-.16,c1,0,0,0),
  ]);
  return _hostGeoCache[k+'|set']={bodyG,headG,eyeG,ventG,armG,legG};
}
function buildHostileMesh(spec){
  const mat=_hMatVC(),grp=new THREE.Group(),root=new THREE.Group();grp.add(root);
  const glowMat=new THREE.MeshBasicMaterial({color:spec.eyeCol});
  if(spec.fly){
    const g=_buildWraithGeos(spec);
    const body=new THREE.Mesh(g.bodyG,mat);body.castShadow=body.receiveShadow=true;root.add(body);
    root.add(new THREE.Mesh(g.coreG,glowMat));
    const head=new THREE.Group();head.position.set(0,.48,-.56);
    const hm=new THREE.Mesh(g.headG,mat);hm.castShadow=true;head.add(hm);
    head.add(new THREE.Mesh(g.eyeG,glowMat));
    root.add(head);
    const wingL=new THREE.Group();wingL.position.set(-.38,.50,-.10);
    const wlm=new THREE.Mesh(g.wingLG,mat);wlm.castShadow=true;wingL.add(wlm);root.add(wingL);
    const wingR=new THREE.Group();wingR.position.set(.38,.50,-.10);
    const wrm=new THREE.Mesh(g.wingRG,mat);wrm.castShadow=true;wingR.add(wrm);root.add(wingR);
    const tail=new THREE.Group();tail.position.set(0,.46,.56);
    const tm=new THREE.Mesh(g.tailG,mat);tm.castShadow=true;tail.add(tm);root.add(tail);
    if(S.style===1)addOutlines(root,1.06);
    grp.userData={root,head,wingL,wingR,tail,glowMat};
    return grp;
  }
  if(spec.heavy){
    const g=_buildBehemothGeos(spec);
    const body=new THREE.Mesh(g.bodyG,mat);body.castShadow=body.receiveShadow=true;root.add(body);
    root.add(new THREE.Mesh(g.ventG,glowMat));
    const head=new THREE.Group();head.position.set(0,1.62,-.96);
    const hm=new THREE.Mesh(g.headG,mat);hm.castShadow=true;head.add(hm);
    head.add(new THREE.Mesh(g.eyeG,glowMat));
    root.add(head);
    const legs=[];
    for(const [ax,ay,az] of [[-1.08,1.52,-.56],[1.08,1.52,-.56]]){
      const ap=new THREE.Group();ap.position.set(ax,ay,az);
      const am=new THREE.Mesh(g.armG,mat);am.castShadow=true;ap.add(am);
      root.add(ap);legs.push(ap);
    }
    for(const [lx,ly,lz] of [[-.82,1.22,.74],[.82,1.22,.74]]){
      const lp=new THREE.Group();lp.position.set(lx,ly,lz);
      const lm=new THREE.Mesh(g.legG,mat);lm.castShadow=true;lp.add(lm);
      root.add(lp);legs.push(lp);
    }
    if(S.style===1)addOutlines(root,1.05);
    grp.userData={root,head,legs,glowMat};
    return grp;
  }
  const g=_buildStalkerGeos(spec);
  const body=new THREE.Mesh(g.bodyG,mat);body.castShadow=body.receiveShadow=true;root.add(body);
  const head=new THREE.Group();head.position.set(0,.84,-.66);
  const hm=new THREE.Mesh(g.headG,mat);hm.castShadow=true;head.add(hm);
  const eyes=new THREE.Mesh(g.eyeG,glowMat);head.add(eyes);
  root.add(head);
  const legs=[];
  const legPos=[[-.52,.76,-.44],[.52,.76,-.44],[-.46,.72,.44],[.46,.72,.44]];
  for(const [lx,ly,lz] of legPos){
    const lp=new THREE.Group();lp.position.set(lx,ly,lz);
    const lm=new THREE.Mesh(g.legG,mat);lm.castShadow=true;lp.add(lm);
    root.add(lp);legs.push(lp);
  }
  const tail=new THREE.Group();tail.position.set(0,.76,.74);
  const tm=new THREE.Mesh(g.tailG,mat);tm.castShadow=true;tail.add(tm);
  const tip=new THREE.Mesh(g.tipG,glowMat);tail.add(tip);
  root.add(tail);
  if(S.style===1)addOutlines(root,1.06);
  grp.userData={root,head,legs,tail,glowMat};
  return grp;
}
function hostileBodyBox(h){
  const r=h.spec.r+.08;
  return {min:[h.p[0]-r,h.p[1],h.p[2]-r],max:[h.p[0]+r,h.p[1]+h.spec.h,h.p[2]+r]};
}
function hostileHeadBox(h){
  const o=h.spec.headOff||[.92,.86,.36,.30];
  const x=h.p[0]-Math.sin(h.yaw)*o[0],y=h.p[1]+o[1],z=h.p[2]-Math.cos(h.yaw)*o[0];
  return {min:[x-o[2],y-o[3]+.02,z-o[2]],max:[x+o[2],y+o[3]+.02,z+o[2]]};
}
function _findHostileSpot(x0,z0,spec){
  const r=spec.r+.25,h=spec.h,lim=HALF-10;
  if(spec.fly){
    const x=clamp(x0,-lim,lim),z=clamp(z0,-lim,lim);
    let y=groundAt(x,z,48,r)+(spec.altMin+spec.altMax)*.5;
    for(let tries=0;tries<6&&hitsAt(r,h,x,y,z);tries++)y+=3;
    return [x,Math.min(y,54),z];
  }
  for(let ring=0;ring<=6;ring++){
    const steps=ring===0?1:8;
    for(let s=0;s<steps;s++){
      const a=s/steps*Math.PI*2,rad=ring*5;
      const x=clamp(x0+Math.cos(a)*rad,-lim,lim),z=clamp(z0+Math.sin(a)*rad,-lim,lim);
      const y=groundAt(x,z,36,r);
      if(!hitsAt(r,h,x,y+.12,z))return [x,y+.06,z];
    }
  }
  return [clamp(x0,-lim,lim),groundAt(x0,z0,36,r)+.08,clamp(z0,-lim,lim)];
}
function _hostileSfx(kind,dist,spec){
  const v=clamp(1-dist/(spec&&spec.heavy?85:65),0,1);if(v<.04)return;
  if(spec&&spec.fly){
    if(kind==='aggro'){tone(640,980,.24,.15*v,'triangle');tone(420,260,.2,.10*v,'sine')}
    else if(kind==='atk'){tone(880,320,.14,.18*v,'sawtooth');noise(.08,2400,1.2,.14*v)}
    else if(kind==='die'){tone(560,110,.38,.20*v,'sawtooth');noise(.24,1200,.8,.18*v)}
    return;
  }
  if(spec&&spec.heavy){
    if(kind==='aggro'){tone(110,55,.42,.24*v,'sawtooth');noise(.32,380,.6,.22*v)}
    else if(kind==='atk'){tone(95,38,.30,.32*v,'sawtooth');noise(.26,320,.5,.34*v)}
    else if(kind==='die'){tone(130,36,.52,.28*v,'sawtooth');noise(.40,340,.5,.28*v)}
    return;
  }
  if(kind==='aggro'){tone(210,115,.22,.16*v,'sawtooth');noise(.18,950,.9,.16*v)}
  else if(kind==='atk'){tone(320,90,.14,.2*v,'sawtooth');noise(.12,1800,1,.24*v)}
  else if(kind==='die'){tone(280,65,.34,.22*v,'sawtooth');noise(.26,700,.7,.22*v)}
}
function clearHostiles(){
  while(HOSTILES.length){
    const h=HOSTILES.pop();
    if(h.mesh){scene.remove(h.mesh);freeGeo(h.mesh)}
  }
}
function _spawnOneHostile(pt,idx){
  const [x,y,z,type]=pt,spec=HOSTILE_TYPES[type]||HOSTILE_TYPES.stalker;
  const mesh=buildHostileMesh(spec),yaw=(idx*1.1)%6.283;
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;
  scene.add(mesh);
  const h={
    hostile:true,type:spec.id,spec,name:spec.name,team:-9,col:spec.col,
    home:[x,y,z],p:[x,y,z],v:[0,0,0],r:spec.r,h:spec.h,ground:!spec.fly,
    yaw,yawT:yaw,hp:spec.hp,maxHp:spec.hp,alive:true,dyingT:0,respawnT:0,
    target:null,loseT:0,scanT:(idx%4)*.1,atkCD:0,atkAnim:0,flinchT:0,
    patrolPt:null,waitT:rnd(.6,2.2),stuck:0,jumpCD:0,walk:idx*1.3,
    altT:spec.fly?rnd(spec.altMin,spec.altMax):0,altTimer:rnd(1.5,3.5),
    strafeDir:idx%2?1:-1,strafeT:rnd(1.8,3.2),bank:0,pitch:0,
    slowT:0,slowS:0,susT:0,stun:0,mesh,
  };
  HOSTILES.push(h);return h;
}
function spawnMapHostiles(){
  clearHostiles();HOSTPTS=[];
  if(!isBig()||curMap<0||!MAPS[curMap])return;
  const lay=MAPS[curMap][2],list=HOSTILE_SPAWNS[lay];
  if(!list||!list.length)return;
  for(let i=0;i<list.length;i++){
    const [x,z,type]=list[i],spec=HOSTILE_TYPES[type]||HOSTILE_TYPES.stalker;
    const p=_findHostileSpot(x,z,spec);
    const pt=[p[0],p[1],p[2],spec.id];
    HOSTPTS.push(pt);
    _spawnOneHostile(pt,i);
  }
}
function resetHostiles(){
  if(!isBig()){clearHostiles();return}
  if(!HOSTPTS.length){spawnMapHostiles();return}
  clearHostiles();
  for(let i=0;i<HOSTPTS.length;i++)_spawnOneHostile(HOSTPTS[i],i);
}
function _hostileTargetAlive(t){
  if(!t)return false;
  if(t.kind==='p')return P.inMatch&&!P.dead&&P.phT<=0;
  return !!(t.ref&&t.ref.alive&&!(t.ref.phT>0));
}
function _hostileTargetPos(t){
  if(t.kind==='p')return P.veh?[P.veh.p[0],P.veh.p[1]+P.veh.spec.h*.5,P.veh.p[2]]:[P.p[0],P.p[1]+(P.titan?2.6:1.0),P.p[2]];
  const b=t.ref;
  return [b.p[0],b.p[1]+(b.tit?2.6:1.0),b.p[2]];
}
function _hostileTargetRad(t){
  if(t.kind==='p')return P.veh?P.veh.spec.r:P.titan?1.6:.42;
  return t.ref.tit?1.6:(t.ref.r||.42);
}
function _scanHostileTarget(h){
  const eye=[h.p[0],h.p[1]+(h.spec.eyeY||.9),h.p[2]],maxR=h.spec.detectR;
  let best=null,bd=maxR;
  if(P.inMatch&&!P.dead&&P.phT<=0){
    const tp=_hostileTargetPos({kind:'p',ref:P});
    const d=hyp(tp[0]-eye[0],tp[1]-eye[1],tp[2]-eye[2]);
    if(d<bd&&los(eye,tp)){bd=d;best={kind:'p',ref:P}}
  }
  for(const b of bots){
    if(!b.alive||b.phT>0)continue;
    const tp=[b.p[0],b.p[1]+(b.tit?2.6:1.0),b.p[2]];
    const d=hyp(tp[0]-eye[0],tp[1]-eye[1],tp[2]-eye[2]);
    if(d<bd&&los(eye,tp)){bd=d;best={kind:'b',ref:b}}
  }
  return best;
}
function _grantHostileReward(h,own,head,wname,tag){
  if(own!=='p')return;
  const mo=modeOf(),S_=h.spec;
  SFX.kill();
  killFeed('You',playerIcon(wname,tag),h.name,head,wname);
  if(!modeOf().noTitan&&allowed('p','titan'))P.meter=Math.min(100,P.meter+8*titanChargeMul());
  coreGain(6);
  if(mo.id==='ext'){
    P.cores=(P.cores||0)+S_.rewardCores;
    banner(`${h.name} slain · +${S_.rewardCores} cores`);
  }else if(mo.id==='loot'){
    P.xp=(P.xp||0)+S_.rewardXp;
    const lv=1+Math.floor(Math.sqrt(P.xp/40));
    if(lv>P.lvl){P.offers+=lv-P.lvl;P.lvl=lv;calcMul();offerPerk()}
    banner(`${h.name} slain · +${S_.rewardXp} XP`);
  }else if(mo.id==='br'){
    spawnLoot(Math.random()<.5?'med':'ammo',h.p,0);
    S.stash=(S.stash||0)+S_.rewardStash;
    banner(`${h.name} slain · +${S_.rewardStash} cores`);
  }else{
    S.stash=(S.stash||0)+S_.rewardStash;
    banner(`${h.name} slain · +${S_.rewardStash} cores`);
  }
}
function damageHostile(h,dmg,own,head,wname,tag){
  if(!h||!h.alive||dmg<=0)return;
  h.hp-=dmg;
  if(tag!=='auto')h.flinchT=1;
  if(own==='p'){
    if(tag!=='auto')hitmark(head);
    if(['loot','ext','br'].includes(modeOf().id))dnum([h.p[0],h.p[1]+h.spec.h+.4,h.p[2]],dmg,head);
    P.meter=Math.min(100,P.meter+dmg*.02*titanChargeMul());
    coreGain(dmg*.03);
  }
  // Flying hostiles jink laterally & vertically when taking fire
  if(h.spec.fly&&h.hp>0&&tag!=='auto'){
    h.strafeDir=-h.strafeDir;
    h.altT=clamp(h.altT+(Math.random()<.5?3.6:-3.6),h.spec.altMin,h.spec.altMax);
  }
  // Immediately aggro onto whoever hit it (within 65 m, or 80 m for flyers)
  const aggR=h.spec.fly?80:65;
  if(own==='p'&&P.inMatch&&!P.dead&&P.phT<=0){
    if(hyp(P.p[0]-h.p[0],P.p[2]-h.p[2])<aggR){h.target={kind:'p',ref:P};h.loseT=h.spec.loseT}
  }else if(own&&own!=='p'&&own.alive&&!own.hostile&&own.p){
    if(hyp(own.p[0]-h.p[0],own.p[2]-h.p[2])<aggR){h.target={kind:'b',ref:own};h.loseT=h.spec.loseT}
  }
  if(h.hp<=0){
    h.hp=0;h.alive=false;h.dyingT=.6;h.respawnT=h.spec.respawnT;h.target=null;
    burst([h.p[0],h.p[1]+h.spec.h*.64,h.p[2]],h.col,h.spec.heavy?22:14,h.spec.heavy?7:5.5,.75);
    _hostileSfx('die',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]),h.spec);
    _grantHostileReward(h,own,head,wname,tag);
  }
}
function _hostileAttack(h,t){
  const S_=h.spec;
  h.atkCD=S_.atkCD;h.atkAnim=S_.heavy?.55:.36;
  const tp=_hostileTargetPos(t);
  const dx=tp[0]-h.p[0],dy=tp[1]-(h.p[1]+(S_.eyeY||.9)),dz=tp[2]-h.p[2],L=hyp(dx,dz)||1;
  if(S_.proj){
    // Ranged aerial plasma bolt with light lead and tiny spread
    const dist3=hyp(dx,dy,dz)||1,spd=(PROJ[S_.proj]&&PROJ[S_.proj].sp)||52;
    const tv=t.kind==='p'?(P.veh?P.veh.v:P.v):(t.ref.v||[0,0,0]);
    const lt=Math.min(.65,dist3/spd)*.45;
    const tx=tp[0]+(tv[0]||0)*lt+rnd(-.45,.45),ty=tp[1]+(tv[1]||0)*lt*.35+rnd(-.25,.25),tz=tp[2]+(tv[2]||0)*lt+rnd(-.45,.45);
    const mz=[h.p[0]-Math.sin(h.yaw)*.85,h.p[1]+.42,h.p[2]-Math.cos(h.yaw)*.85];
    const ax=tx-mz[0],ay=ty-mz[1],az=tz-mz[2],al=hyp(ax,ay,az)||1;
    launch(S_.proj,h,mz,[ax/al,ay/al,az/al],{dmg:S_.atkDmg,t:S_.atkTdmg,name:h.name});
    _hostileSfx('atk',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]),S_);
    burst(mz,S_.aggroCol,5,3.2,.24);
    return;
  }
  if(S_.slamR){
    // Heavy ground slam: huge direct hit + short-range seismic shockwave
    if(h.ground&&!(h.susT>0)){h.v[0]+=dx/L*S_.lungeSpd;h.v[2]+=dz/L*S_.lungeSpd;h.v[1]=2.4;h.ground=false}
    const pd=hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]);
    _hostileSfx('atk',pd,S_);
    const impact=[h.p[0]+dx/L*1.3,h.p[1]+.15,h.p[2]+dz/L*1.3];
    if(typeof spawnShockRing==='function')spawnShockRing(impact,S_.aggroCol,S_.slamR,.38);
    burst([impact[0],impact[1]+.4,impact[2]],S_.aggroCol,12,6.5,.45);
    if(pd<24)P.shake=Math.max(P.shake,clamp(1-pd/24,0,1)*.45);
    if(t.kind==='p'){
      if(!P.titan&&!P.veh){P.v[0]+=dx/L*9.5;P.v[2]+=dz/L*9.5;P.v[1]=Math.max(P.v[1],5.2);P.ground=false}
      damagePlayer(S_.atkDmg,h,S_.atkTdmg);
    }else if(t.kind==='b'&&t.ref&&t.ref.alive){
      const b=t.ref;
      if(!b.boss&&!b.tit){b.v[0]+=dx/L*8.5;b.v[2]+=dz/L*8.5;b.v[1]=Math.max(b.v[1],5.0);b.ground=false}
      damageBot(b,S_.atkDmg,b.tit?null:h,false,h.name,undefined,S_.atkTdmg);
    }
    // Splash shockwave hits any other nearby pilots/bots within slamR
    const splashDmg=Math.round(S_.atkDmg*.55),splashTdmg=Math.round(S_.atkTdmg*.55);
    if(t.kind!=='p'&&P.inMatch&&!P.dead&&P.phT<=0){
      const d2=hyp(P.p[0]-impact[0],P.p[1]+.8-impact[1],P.p[2]-impact[2]);
      if(d2<S_.slamR){
        const sx=P.p[0]-impact[0],sz=P.p[2]-impact[2],sl=hyp(sx,sz)||1;
        if(!P.titan&&!P.veh){P.v[0]+=sx/sl*7;P.v[2]+=sz/sl*7;P.v[1]=Math.max(P.v[1],4);P.ground=false}
        damagePlayer(splashDmg,h,splashTdmg);
      }
    }
    for(const b of bots){
      if(!b.alive||b.phT>0||(t.kind==='b'&&t.ref===b))continue;
      const d2=hyp(b.p[0]-impact[0],b.p[1]+.8-impact[1],b.p[2]-impact[2]);
      if(d2<S_.slamR){
        const sx=b.p[0]-impact[0],sz=b.p[2]-impact[2],sl=hyp(sx,sz)||1;
        if(!b.boss&&!b.tit){b.v[0]+=sx/sl*6.5;b.v[2]+=sz/sl*6.5;b.v[1]=Math.max(b.v[1],3.8);b.ground=false}
        damageBot(b,splashDmg,b.tit?null:h,false,h.name,undefined,splashTdmg);
      }
    }
    return;
  }
  if(h.ground&&!(h.susT>0)){h.v[0]+=dx/L*S_.lungeSpd;h.v[2]+=dz/L*S_.lungeSpd;h.v[1]=3.2;h.ground=false}
  _hostileSfx('atk',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]),S_);
  burst([h.p[0]+dx/L*1.0,h.p[1]+.85,h.p[2]+dz/L*1.0],S_.aggroCol,5,3.5,.28);
  if(t.kind==='p'){
    damagePlayer(S_.atkDmg,h,S_.atkTdmg);
  }else if(t.kind==='b'&&t.ref&&t.ref.alive){
    const b=t.ref;
    if(!b.boss&&!b.tit){b.v[0]+=dx/L*5.5;b.v[2]+=dz/L*5.5;b.v[1]=Math.max(b.v[1],3.2);b.ground=false}
    // Pass null for Titan hits so hitTitan never treats a hostile as a bot; pass h for pilot hits.
    damageBot(b,S_.atkDmg,b.tit?null:h,false,h.name,undefined,S_.atkTdmg);
  }
}
function _animateHostile(h,dt,spd,aggro){
  const u=h.mesh.userData;if(!u)return;
  const g=u.root;
  if(!h.alive){
    const k=clamp(1-h.dyingT/.6,0,1);
    if(h.spec.fly){g.position.y=-2.6*k*k;g.rotation.z=3.2*k;g.rotation.x=.9*k;return}
    g.position.y=(h.spec.heavy?-1.0:-.55)*k;g.rotation.z=1.35*k;g.rotation.x=.2*k;
    return;
  }
  if(h.spec.fly){
    const climbK=clamp(h.v[1]/6,-1,1);
    h.walk+=dt*(aggro?9.5:6.2)+(climbK>0?climbK*dt*5:0);
    const ph=h.walk,flap=Math.sin(ph)*(.32+(aggro?.18:0)+(climbK>0?climbK*.2:0));
    const atkP=h.atkAnim>0?Math.sin(clamp(h.atkAnim/.36,0,1)*Math.PI):0;
    const flP=h.flinchT>0?h.flinchT:0;
    g.position.y=Math.sin(ph)*.14;
    g.rotation.z=h.bank+flP*.24;
    g.rotation.x=h.pitch-atkP*.16+flP*.2;
    if(u.wingL)u.wingL.rotation.z=flap;
    if(u.wingR)u.wingR.rotation.z=-flap;
    if(u.head){u.head.rotation.x=atkP*.22-flP*.2;u.head.position.z=-.56+atkP*.14}
    if(u.tail){u.tail.rotation.x=Math.cos(ph)*.14-h.pitch*.4;u.tail.rotation.y=Math.sin(ph*.7)*.12}
    if(u.glowMat)u.glowMat.color.setHex(aggro?h.spec.aggroCol:h.spec.eyeCol);
    return;
  }
  g.rotation.z=0;
  const moveK=clamp(spd/h.spec.chaseSpd,0,1);
  if(h.spec.heavy){
    if(spd>.3)h.walk+=dt*(2.6+spd*.85);
    else h.walk+=dt*1.1;
    const ph=h.walk,amp=spd>.3?(.32+moveK*.36):.03;
    const atkP=h.atkAnim>0?Math.sin(clamp(h.atkAnim/.55,0,1)*Math.PI):0;
    const flP=h.flinchT>0?h.flinchT:0;
    if(u.legs&&u.legs.length===4){
      const slamLift=atkP>0?atkP*1.05:0;
      u.legs[0].rotation.x=Math.sin(ph)*amp-slamLift;
      u.legs[1].rotation.x=-Math.sin(ph)*amp-slamLift;
      u.legs[2].rotation.x=-Math.sin(ph)*amp*.8;
      u.legs[3].rotation.x=Math.sin(ph)*amp*.8;
    }
    g.position.y=(spd>.3?Math.abs(Math.sin(ph))*.14*moveK:Math.sin(ph)*.03)+atkP*.28;
    g.rotation.x=-atkP*.26+flP*.1;
    if(u.head){u.head.rotation.x=atkP*.3-flP*.14+Math.sin(ph*.5)*.05;u.head.rotation.y=Math.sin(ph*.45)*.08*(aggro?1.3:1)}
    if(u.glowMat)u.glowMat.color.setHex(aggro?h.spec.aggroCol:h.spec.eyeCol);
    return;
  }
  if(spd>.4)h.walk+=dt*(4.2+spd*1.25);
  else h.walk+=dt*1.6;
  const ph=h.walk,amp=spd>.4?(.38+moveK*.42):.04;
  // Diagonal quadruped gait: FL+BR in phase, FR+BL opposite
  if(u.legs&&u.legs.length===4){
    u.legs[0].rotation.x=Math.sin(ph)*amp;
    u.legs[3].rotation.x=Math.sin(ph)*amp;
    u.legs[1].rotation.x=-Math.sin(ph)*amp;
    u.legs[2].rotation.x=-Math.sin(ph)*amp;
  }
  const atkP=h.atkAnim>0?Math.sin(clamp(h.atkAnim/.36,0,1)*Math.PI):0;
  const flP=h.flinchT>0?h.flinchT:0;
  g.position.y=(spd>.4?Math.abs(Math.sin(ph))*.1*moveK:Math.sin(ph)*.025)+atkP*.14;
  g.rotation.x=-atkP*.22+flP*.18;
  if(u.head){
    u.head.rotation.x=atkP*.38-flP*.22+Math.sin(ph*.5)*.05;
    u.head.rotation.y=Math.sin(ph*.6)*.08*(aggro?1.4:1);
    u.head.position.z=-.66-atkP*.18;
  }
  if(u.tail){
    u.tail.rotation.y=Math.sin(ph*1.15)*(.28+moveK*.18+atkP*.35);
    u.tail.rotation.x=Math.cos(ph*.8)*.08+atkP*.32;
  }
  if(u.glowMat)u.glowMat.color.setHex(aggro?h.spec.aggroCol:h.spec.eyeCol);
}
function updateHostiles(dt){
  if(!HOSTILES.length)return;
  const active=state==='play'&&!frozen();
  let scanBudget=2;
  for(const h of HOSTILES){
    if(!h.alive){
      if(h.dyingT>0){
        h.dyingT-=dt;
        if(h.mesh)_animateHostile(h,dt,0,false);
        if(h.dyingT<=0&&h.mesh){scene.remove(h.mesh);freeGeo(h.mesh);h.mesh=null}
      }
      if(active){
        h.respawnT-=dt;
        if(h.respawnT<=0){
          const p=_findHostileSpot(h.home[0],h.home[2],h.spec);
          h.p=[p[0],p[1],p[2]];h.v=[0,0,0];h.hp=h.maxHp;h.alive=true;h.dyingT=0;h.ground=!h.spec.fly;
          h.target=null;h.loseT=0;h.atkCD=0;h.atkAnim=0;h.flinchT=0;h.slowT=0;h.slowS=0;h.susT=0;h.stun=0;
          h.patrolPt=null;h.waitT=rnd(.5,1.8);h.bank=0;h.pitch=0;
          if(h.spec.fly)h.altT=rnd(h.spec.altMin,h.spec.altMax);
          h.mesh=buildHostileMesh(h.spec);h.mesh.position.set(h.p[0],h.p[1],h.p[2]);h.mesh.rotation.y=h.yaw;
          scene.add(h.mesh);
        }
      }
      continue;
    }
    h.atkCD=Math.max(0,h.atkCD-dt);
    h.atkAnim=Math.max(0,h.atkAnim-dt);
    h.flinchT=Math.max(0,h.flinchT-dt*4.5);
    h.slowT=Math.max(0,h.slowT-dt);if(h.slowT<=0)h.slowS=0;
    h.susT=Math.max(0,h.susT-dt);
    h.stun=Math.max(0,h.stun-dt);
    h.jumpCD=Math.max(0,h.jumpCD-dt);
    const camD=hyp(h.p[0]-camera.position.x,h.p[2]-camera.position.z);
    if(h.mesh)h.mesh.visible=!isBig()||camD<190;
    // Target validation & budgeted scanning
    if(!active){h.target=null}
    else{
      if(h.target&&!_hostileTargetAlive(h.target)){h.target=null;h.loseT=0}
      h.scanT-=dt;
      if(h.scanT<=0&&scanBudget>0){
        scanBudget--;
        h.scanT=(.28+Math.random()*.14)*(camD>110?2:1);
        const eye=[h.p[0],h.p[1]+(h.spec.eyeY||.9),h.p[2]];
        if(h.target){
          const tp=_hostileTargetPos(h.target);
          const d=hyp(tp[0]-eye[0],tp[1]-eye[1],tp[2]-eye[2]);
          const hd=hyp(h.p[0]-h.home[0],h.p[2]-h.home[2]);
          if(d<h.spec.loseR&&los(eye,tp))h.loseT=h.spec.loseT;
          else if(hd>h.spec.leashR&&d>h.spec.detectR)h.loseT-=1.6;
        }else{
          const found=_scanHostileTarget(h);
          if(found){
            h.target=found;h.loseT=h.spec.loseT;
            _hostileSfx('aggro',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]),h.spec);
          }
        }
      }
      if(h.target){
        h.loseT-=dt;
        if(h.loseT<=0){h.target=null;h.patrolPt=null;h.waitT=.6}
      }
    }
    if(h.spec.fly){
      // 3D aerial patrol & evasive ranged-combat movement
      const S_=h.spec,sp=(h.target&&active?S_.chaseSpd:S_.patrolSpd)*(h.slowT>0?1-(h.slowS||.45):1);
      const floorY=groundAt(h.p[0],h.p[2],h.p[1]+24,h.r);
      let wx=0,wz=0,wantY=floorY+h.altT;
      if(h.target&&active){
        const tp=_hostileTargetPos(h.target);
        const dx=tp[0]-h.p[0],dy=tp[1]-(h.p[1]+S_.eyeY),dz=tp[2]-h.p[2],d=hyp(dx,dz)||1,d3=hyp(dx,dy,dz)||1;
        h.yawT=Math.atan2(-dx,-dz);
        h.strafeT-=dt;
        if(h.strafeT<=0){h.strafeT=rnd(1.8,3.4);h.strafeDir=-h.strafeDir}
        h.altTimer-=dt;
        if(h.altTimer<=0){
          h.altTimer=rnd(2.0,4.2);
          // Alternate between high-angle harassment and aggressive swoop passes
          h.altT=h.altT>11?rnd(S_.altMin-1.5,10.0):rnd(11.5,S_.altMax);
        }
        // Orbit around target at prefDist while weaving laterally
        const sx=-dz/d*h.strafeDir,sz=dx/d*h.strafeDir;
        const radW=d>S_.prefDist+6?.85:d<S_.prefDist-7?-.75:.1;
        wx=dx/d*radW+sx*.88;wz=dz/d*radW+sz*.88;
        const wl=hyp(wx,wz)||1;wx/=wl;wz/=wl;
        wantY=Math.max(floorY+4.2,tp[1]+h.altT+Math.sin(h.walk*.28)*1.6);
        if(d3<=S_.atkRange&&h.atkCD<=0&&h.stun<=0&&h.susT<=0){
          const eye=[h.p[0],h.p[1]+S_.eyeY,h.p[2]];
          if(los(eye,tp))_hostileAttack(h,h.target);
        }
      }else{
        const hd=hyp(h.p[0]-h.home[0],h.p[2]-h.home[2]);
        if(hd>S_.homeR*1.4){h.patrolPt=[h.home[0],groundAt(h.home[0],h.home[2],48,h.r)+rnd(S_.altMin,S_.altMax),h.home[2]];h.waitT=0}
        if(h.waitT>0){
          h.waitT-=dt;
          wantY=floorY+h.altT+Math.sin(h.walk*.25)*1.4;
        }else{
          if(!h.patrolPt){
            const a=Math.random()*Math.PI*2,rad=rnd(10,S_.homeR),lim=HALF-12;
            const px=clamp(h.home[0]+Math.cos(a)*rad,-lim,lim),pz=clamp(h.home[2]+Math.sin(a)*rad,-lim,lim);
            h.altT=rnd(S_.altMin,S_.altMax);
            const py=Math.min(54,groundAt(px,pz,48,h.r)+h.altT);
            h.patrolPt=[px,py,pz];
          }
          const dx=h.patrolPt[0]-h.p[0],dy=h.patrolPt[1]-h.p[1],dz=h.patrolPt[2]-h.p[2],d=hyp(dx,dz);
          if(d<3.5&&Math.abs(dy)<3.0){h.patrolPt=null;h.waitT=rnd(.5,1.5)}
          else{
            const d2=d||1;wx=dx/d2;wz=dz/d2;h.yawT=Math.atan2(-dx,-dz);
            wantY=Math.max(floorY+4.5,h.patrolPt[1]+Math.sin(h.walk*.25)*1.2);
          }
        }
      }
      wantY=clamp(wantY,floorY+3.8,56);
      if(h.susT>0){h.v[0]=0;h.v[1]=0;h.v[2]=0}
      else if(h.stun>0){h.v[0]*=Math.max(0,1-dt*5);h.v[2]*=Math.max(0,1-dt*5);h.v[1]*=Math.max(0,1-dt*5)}
      else{
        h.v[0]+=(wx*sp-h.v[0])*Math.min(1,dt*4.5);
        h.v[2]+=(wz*sp-h.v[2])*Math.min(1,dt*4.5);
        const vyT=clamp((wantY-h.p[1])*2.2,-8.5,8.5);
        h.v[1]+=(vyT-h.v[1])*Math.min(1,dt*4.2);
      }
      const res=moveEntity(h,dt);
      if((res.hx||res.hz)&&h.susT<=0&&h.stun<=0){
        // Climb over obstacles and flip orbit/patrol path
        h.v[1]=Math.max(h.v[1],6.5);
        if(h.target)h.strafeDir=-h.strafeDir;else h.patrolPt=null;
      }
      if(h.p[1]<floorY+3.2&&h.susT<=0){h.p[1]=floorY+3.2;if(h.v[1]<0)h.v[1]=0}
      h.p[0]=clamp(h.p[0],h.r+3-HALF,HALF-3-h.r);
      h.p[2]=clamp(h.p[2],h.r+3-HALF,HALF-3-h.r);
      const prevYaw=h.yaw;
      h.yaw=lerpAng(h.yaw,h.yawT,dt*(h.target?8:4.2));
      const dYaw=Math.atan2(Math.sin(h.yaw-prevYaw),Math.cos(h.yaw-prevYaw))/(dt||.016);
      const latSpd=h.v[0]*Math.cos(h.yaw)-h.v[2]*Math.sin(h.yaw);
      const bankT=clamp(-latSpd*.035+dYaw*.14,-.55,.55);
      h.bank+=(bankT-h.bank)*Math.min(1,dt*6);
      const pitchT=clamp(h.v[1]*.055,-.42,.42);
      h.pitch+=(pitchT-h.pitch)*Math.min(1,dt*6);
      if(h.mesh){
        h.mesh.position.set(h.p[0],h.p[1],h.p[2]);
        h.mesh.rotation.y=h.yaw;
        if(h.mesh.visible)_animateHostile(h,dt,hyp(h.v[0],h.v[1],h.v[2]),!!h.target);
      }
      continue;
    }
    // Steering: chase target or patrol home area
    let wx=0,wz=0,wantSpd=h.spec.patrolSpd;
    if(h.target&&active){
      wantSpd=h.spec.chaseSpd;
      const tp=_hostileTargetPos(h.target);
      const dx=tp[0]-h.p[0],dz=tp[2]-h.p[2],d=hyp(dx,dz)||1;
      const reach=h.spec.atkRange+_hostileTargetRad(h.target);
      h.yawT=Math.atan2(-dx,-dz);
      if(d<=reach&&Math.abs(tp[1]-h.p[1])<(h.spec.heavy?3.8:3.2)){
        if(h.atkCD<=0&&h.stun<=0&&h.susT<=0)_hostileAttack(h,h.target);
      }else{
        wx=dx/d;wz=dz/d;
      }
    }else{
      const hd=hyp(h.p[0]-h.home[0],h.p[2]-h.home[2]);
      if(hd>h.spec.homeR*1.35){
        h.patrolPt=[h.home[0],h.home[2]];h.waitT=0;
      }
      if(h.waitT>0){
        h.waitT-=dt;
      }else{
        if(!h.patrolPt){
          const a=Math.random()*Math.PI*2,rad=rnd(5,h.spec.homeR),lim=HALF-10;
          h.patrolPt=[clamp(h.home[0]+Math.cos(a)*rad,-lim,lim),clamp(h.home[2]+Math.sin(a)*rad,-lim,lim)];
        }
        const dx=h.patrolPt[0]-h.p[0],dz=h.patrolPt[1]-h.p[2],d=hyp(dx,dz);
        if(d<2.4){h.patrolPt=null;h.waitT=rnd(1.0,2.8)}
        else{wx=dx/d;wz=dz/d;h.yawT=Math.atan2(-dx,-dz)}
      }
    }
    if(h.stun>0||h.susT>0){wx=wz=0}
    const sp=wantSpd*(h.slowT>0?1-(h.slowS||.45):1);
    if(h.susT>0){h.v[0]=0;h.v[2]=0}
    else if(h.ground&&h.stun<=0){h.v[0]+=(wx*sp-h.v[0])*Math.min(1,dt*8);h.v[2]+=(wz*sp-h.v[2])*Math.min(1,dt*8)}
    else{h.v[0]+=wx*7*dt;h.v[2]+=wz*7*dt}
    h.v[1]-=GRAV*dt;
    const res=moveEntity(h,dt);
    if((res.hx||res.hz)&&h.ground&&h.jumpCD<=0&&h.susT<=0){
      if(h.target){h.v[1]=8.2;h.jumpCD=.75}
      else{h.patrolPt=null;h.waitT=rnd(.4,1.2)}
    }
    const hs=hyp(h.v[0],h.v[2]);
    if((wx||wz)&&hs<1.0&&h.susT<=0&&h.stun<=0){
      h.stuck+=dt;
      if(h.stuck>1.1){
        h.stuck=0;
        if(h.target){const a=h.yaw+(Math.random()<.5?1.1:-1.1);h.v[0]-=Math.sin(a)*5;h.v[2]-=Math.cos(a)*5}
        else{h.patrolPt=null;h.waitT=.5}
      }
    }else h.stuck=0;
    h.p[0]=clamp(h.p[0],h.r+3-HALF,HALF-3-h.r);
    h.p[2]=clamp(h.p[2],h.r+3-HALF,HALF-3-h.r);
    h.yaw=lerpAng(h.yaw,h.yawT,dt*(h.target?11:5));
    if(h.mesh){
      h.mesh.position.set(h.p[0],h.p[1],h.p[2]);
      h.mesh.rotation.y=h.yaw;
      if(h.mesh.visible)_animateHostile(h,dt,hs,!!h.target);
    }
  }
}
