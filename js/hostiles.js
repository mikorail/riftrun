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
function buildHostileMesh(spec){
  const g=_buildStalkerGeos(spec),mat=_hMatVC();
  const grp=new THREE.Group();
  const root=new THREE.Group();grp.add(root);
  const body=new THREE.Mesh(g.bodyG,mat);body.castShadow=body.receiveShadow=true;root.add(body);
  const head=new THREE.Group();head.position.set(0,.84,-.66);
  const hm=new THREE.Mesh(g.headG,mat);hm.castShadow=true;head.add(hm);
  const glowMat=new THREE.MeshBasicMaterial({color:spec.eyeCol});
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
  const x=h.p[0]-Math.sin(h.yaw)*.92,y=h.p[1]+.86,z=h.p[2]-Math.cos(h.yaw)*.92;
  return {min:[x-.36,y-.28,z-.36],max:[x+.36,y+.32,z+.36]};
}
function _findHostileSpot(x0,z0,spec){
  const r=spec.r+.25,h=spec.h,lim=HALF-10;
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
function _hostileSfx(kind,dist){
  const v=clamp(1-dist/65,0,1);if(v<.04)return;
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
    home:[x,y,z],p:[x,y,z],v:[0,0,0],r:spec.r,h:spec.h,ground:true,
    yaw,yawT:yaw,hp:spec.hp,maxHp:spec.hp,alive:true,dyingT:0,respawnT:0,
    target:null,loseT:0,scanT:(idx%4)*.1,atkCD:0,atkAnim:0,flinchT:0,
    patrolPt:null,waitT:rnd(.6,2.2),stuck:0,jumpCD:0,walk:idx*1.3,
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
  const eye=[h.p[0],h.p[1]+.9,h.p[2]],maxR=h.spec.detectR;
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
    if(['loot','ext','br'].includes(modeOf().id))dnum([h.p[0],h.p[1]+1.65,h.p[2]],dmg,head);
    P.meter=Math.min(100,P.meter+dmg*.02*titanChargeMul());
    coreGain(dmg*.03);
  }
  // Immediately aggro onto whoever hit it (within 65 m)
  if(own==='p'&&P.inMatch&&!P.dead&&P.phT<=0){
    if(hyp(P.p[0]-h.p[0],P.p[2]-h.p[2])<65){h.target={kind:'p',ref:P};h.loseT=h.spec.loseT}
  }else if(own&&own!=='p'&&own.alive&&!own.hostile&&own.p){
    if(hyp(own.p[0]-h.p[0],own.p[2]-h.p[2])<65){h.target={kind:'b',ref:own};h.loseT=h.spec.loseT}
  }
  if(h.hp<=0){
    h.hp=0;h.alive=false;h.dyingT=.6;h.respawnT=h.spec.respawnT;h.target=null;
    burst([h.p[0],h.p[1]+.8,h.p[2]],h.col,14,5.5,.75);
    _hostileSfx('die',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]));
    _grantHostileReward(h,own,head,wname,tag);
  }
}
function _hostileAttack(h,t){
  const S_=h.spec;
  h.atkCD=S_.atkCD;h.atkAnim=.36;
  const tp=_hostileTargetPos(t);
  const dx=tp[0]-h.p[0],dz=tp[2]-h.p[2],L=hyp(dx,dz)||1;
  if(h.ground&&!(h.susT>0)){h.v[0]+=dx/L*S_.lungeSpd;h.v[2]+=dz/L*S_.lungeSpd;h.v[1]=3.2;h.ground=false}
  _hostileSfx('atk',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]));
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
    g.position.y=-.55*k;g.rotation.z=1.35*k;g.rotation.x=.2*k;
    return;
  }
  g.rotation.z=0;
  const moveK=clamp(spd/h.spec.chaseSpd,0,1);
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
          h.p=[p[0],p[1],p[2]];h.v=[0,0,0];h.hp=h.maxHp;h.alive=true;h.dyingT=0;
          h.target=null;h.loseT=0;h.atkCD=0;h.atkAnim=0;h.flinchT=0;h.slowT=0;h.slowS=0;h.susT=0;h.stun=0;
          h.patrolPt=null;h.waitT=rnd(.5,1.8);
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
        const eye=[h.p[0],h.p[1]+.9,h.p[2]];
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
            _hostileSfx('aggro',hyp(h.p[0]-P.p[0],h.p[2]-P.p[2]));
          }
        }
      }
      if(h.target){
        h.loseT-=dt;
        if(h.loseT<=0){h.target=null;h.patrolPt=null;h.waitT=.6}
      }
    }
    // Steering: chase target or patrol home area
    let wx=0,wz=0,wantSpd=h.spec.patrolSpd;
    if(h.target&&active){
      wantSpd=h.spec.chaseSpd;
      const tp=_hostileTargetPos(h.target);
      const dx=tp[0]-h.p[0],dz=tp[2]-h.p[2],d=hyp(dx,dz)||1;
      const reach=h.spec.atkRange+_hostileTargetRad(h.target);
      h.yawT=Math.atan2(-dx,-dz);
      if(d<=reach&&Math.abs(tp[1]-h.p[1])<3.2){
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
