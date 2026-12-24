/* ---------- payload mode: escort cart & repairable turrets ---------- */
// Two halves (swap at halftime): Half 1 Blue attacks, Half 2 Red attacks.
// Cart advances when 1+ attacker and 0 defenders are within PAY_R, stops when contested, retreats slowly when idle.
const PAY_R=7.5,PAY_REPAIR=3.5,PAY_HALF_T=180;
const PAYLOAD={
  on:false,half:1,atk:0,def:1,t:PAY_HALF_T,wait:0,st:'live',done:false,
  pts:[],segs:[],totalLen:1,dist:0,prog:0,maxProg:0,target:0,
  p:[0,0,0],yaw:0,atkN:0,defN:0,state:'idle',idleT:0,
  timeLeft:[0,0],repairProg:0,repairIdx:-1,
  cart:null,ring:null,tag:null,tagTxt:'',marks:[],turrets:[],spawns:null
};
const PAYLOAD_TRACKS={
  'Rift Valley':{
    pts:[[0,-124],[0,-46],[26,-40],[30,-14],[34,0],[146,0]],
    turrets:[[10,-78],[38,-22],[96,10]],
    spawns:{atk:[[0,-142],[-10,-134],[10,-134]],def:[[138,14],[138,-14],[124,0]]}
  },
  'Blacksite':{
    pts:[[0,-124],[0,-62],[0,-34],[30,-28],[30,0],[62,0],[128,0]],
    turrets:[[-10,-72],[38,-14],[88,10]],
    spawns:{atk:[[0,-132],[-12,-128],[12,-128]],def:[[124,14],[124,-14],[110,0]]}
  }
};

function _payTrackData(){
  const mp=MAPS[curMap],name=mp?mp[0]:'';
  if(PAYLOAD_TRACKS[name])return PAYLOAD_TRACKS[name];
  const r=Math.max(28,HALF*.58);
  return {pts:[[0,-r],[0,r]],turrets:[[10,-r*.35],[-10,r*.35]],spawns:{atk:[[0,-r-8],[-8,-r-6],[8,-r-6]],def:[[0,r+8],[-8,r+6],[8,r+6]]}};
}

function payloadPosAt(d){
  const pts=PAYLOAD.pts,segs=PAYLOAD.segs;
  if(!pts.length)return {p:[0,0,0],yaw:0};
  const cl=clamp(d,0,PAYLOAD.totalLen);
  let i=0;while(i<segs.length-1&&segs[i+1]<cl)i++;
  const s0=segs[i],s1=segs[i+1]||s0+1,f=clamp((cl-s0)/Math.max(.001,s1-s0),0,1);
  const a=pts[i],b=pts[Math.min(i+1,pts.length-1)];
  const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
  const y=groundAt(x,z,4,.2);
  const yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));
  return {p:[x,y,z],yaw};
}

function _payLabel(sp,txt,col){
  const c=sp.material.map.image,g=c.getContext('2d');
  g.clearRect(0,0,c.width,c.height);
  g.font='700 24px "Chakra Petch",sans-serif';g.textAlign='center';
  g.fillStyle='rgba(0,0,0,.6)';g.fillText(txt,c.width/2+1,42);
  g.fillStyle='#'+col.toString(16).padStart(6,'0');g.fillText(txt,c.width/2,40);
  sp.material.map.needsUpdate=true;
}

function _payMakeSprite(txt,col,w,h){
  const c=document.createElement('canvas');c.width=320;c.height=64;
  const tex=new THREE.CanvasTexture(c);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));
  sp.userData.ownMap=true;sp.scale.set(w||4.2,h||.84,1);
  _payLabel(sp,txt,col);return sp;
}

function _payCartMesh(atkCol){
  const g=new THREE.Group();
  const hull=mLam(0x2c343b),trim=mLam(atkCol),dark=mLam(0x181d22),glow=new THREE.MeshBasicMaterial({color:0x48f2ff});
  // Armored chassis bed + angled nose & rear bumper
  bx(g,2.3,.65,3.5,0,.65,0,hull);
  bx(g,2.5,.22,3.7,0,.45,0,trim);
  bx(g,2.1,.45,.5,0,.62,-1.9,dark);
  bx(g,2.1,.45,.4,0,.62,1.85,dark);
  // Four chunky wheel / hover pods
  const pods=[];
  for(const sx of [-1.22,1.22])for(const sz of [-1.15,1.15]){
    const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.36,10),dark);
    w.rotation.z=Math.PI/2;w.position.set(sx,.44,sz);g.add(w);pods.push(w);
  }
  // Glowing payload energy core + protective roll cage
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.56,.56,1.35,12),glow);
  core.position.set(0,1.58,.15);g.add(core);
  bx(g,1.5,.18,1.9,0,2.32,.15,hull);
  for(const sx of [-.68,.68])for(const sz of [-.72,1.02])bx(g,.14,1.35,.14,sx,1.62,sz,dark);
  // Push-radius perimeter ring on the ground
  const ring=new THREE.Mesh(_fxPerimGeo,new THREE.MeshBasicMaterial({color:atkCol,transparent:true,opacity:.72,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  ring.position.y=.12;ring.scale.setScalar(PAY_R);g.add(ring);
  const tag=_payMakeSprite('PAYLOAD 0%',atkCol,4.8,.96);
  tag.position.y=3.6;g.add(tag);
  g.userData={core,pods,ring,tag,trim};
  return g;
}

function _payTurretMesh(defCol,idx){
  const g=new THREE.Group();
  const base=mLam(0x2a3036),armor=mLam(0x46505a),accent=mLam(defCol),dark=mLam(0x161a1e);
  // Heavy pedestal & tripod legs
  const ped=new THREE.Mesh(new THREE.CylinderGeometry(.48,.78,1.15,8),base);
  ped.position.y=.58;g.add(ped);
  for(let k=0;k<3;k++){
    const a=k*Math.PI*2/3,leg=new THREE.Mesh(new THREE.BoxGeometry(.24,.32,1.2),dark);
    leg.position.set(Math.sin(a)*.62,.18,Math.cos(a)*.62);leg.rotation.y=a;g.add(leg);
  }
  // Rotating turret head + twin barrels + glowing sensor eye
  const head=new THREE.Group();head.position.y=1.35;
  bx(head,.92,.62,1.05,0,0,0,armor);
  bx(head,.96,.18,.62,0,.22,.05,accent);
  const eyeMat=new THREE.MeshBasicMaterial({color:defCol});
  const eye=new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.12),eyeMat);
  eye.position.set(0,.05,-.56);head.add(eye);
  for(const sx of [-.24,.24]){
    const br=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,1.05,7),dark);
    br.rotation.x=Math.PI/2;br.position.set(sx,-.02,-.92);head.add(br);
  }
  g.add(head);
  const tag=_payMakeSprite('TURRET '+(idx+1),defCol,3.4,.68);
  tag.position.y=2.65;g.add(tag);
  g.userData={head,accent,eyeMat,tag};
  return g;
}

function clearPayload(){
  PAYLOAD.on=false;PAYLOAD.done=false;PAYLOAD.repairProg=0;PAYLOAD.repairIdx=-1;
  if(PAYLOAD.cart){scene.remove(PAYLOAD.cart);freeGeo(PAYLOAD.cart);PAYLOAD.cart=null}
  for(const m of PAYLOAD.marks){scene.remove(m);freeGeo(m)}PAYLOAD.marks=[];
  for(const t of PAYLOAD.turrets){if(t.mesh){scene.remove(t.mesh);freeGeo(t.mesh)}}PAYLOAD.turrets=[];
}

function payloadSpawn(team){
  const isAtk=team===PAYLOAD.atk,sp=PAYLOAD.spawns;
  // Mid-match attackers spawn behind the cart when pushed far enough; defenders spawn ahead of it.
  if(PAYLOAD.pts.length&&PAYLOAD.totalLen>40){
    const off=isAtk?Math.max(4,PAYLOAD.dist-28):Math.min(PAYLOAD.totalLen-4,PAYLOAD.dist+44);
    const base=payloadPosAt(off);
    const sx=-Math.cos(base.yaw),sz=Math.sin(base.yaw);
    for(let k=0;k<8;k++){
      const side=rnd(-10,10),x=clamp(base.p[0]+sx*side,8-HALF,HALF-8),z=clamp(base.p[2]+sz*side,8-HALF,HALF-8);
      const y=groundAt(x,z,4,.2);
      if(boxFree(x,y+.1,z,1.2,2.2,1.2,.4))return [x,y+.08,z];
    }
  }
  if(sp){
    const list=isAtk?sp.atk:sp.def,s=list[(Math.random()*list.length)|0];
    const y=groundAt(s[0],s[1],4,.2);
    return [s[0]+rnd(-2,2),y+.08,s[1]+rnd(-2,2)];
  }
  return pickSpawn();
}

function initPayload(){
  clearPayload();
  const td=_payTrackData();
  PAYLOAD.on=true;PAYLOAD.half=1;PAYLOAD.done=false;PAYLOAD.timeLeft=[0,0];PAYLOAD.target=0;
  PAYLOAD.pts=td.pts.map(p=>p.slice());PAYLOAD.spawns=td.spawns;
  PAYLOAD.segs=[0];let tot=0;
  for(let i=1;i<PAYLOAD.pts.length;i++){
    const a=PAYLOAD.pts[i-1],b=PAYLOAD.pts[i];tot+=hyp(b[0]-a[0],b[1]-a[1]);PAYLOAD.segs.push(tot);
  }
  PAYLOAD.totalLen=Math.max(1,tot);
  // Ground guide markers along the track + destination beacon ring at the end
  const mkMat=new THREE.MeshBasicMaterial({color:0xffb02a,transparent:true,opacity:.65,side:THREE.DoubleSide,depthWrite:false});
  for(let d=0;d<=PAYLOAD.totalLen;d+=14){
    const pos=payloadPosAt(d);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.6),mkMat);
    m.rotation.x=-Math.PI/2;m.rotation.z=pos.yaw;
    m.position.set(pos.p[0],pos.p[1]+.09,pos.p[2]);
    scene.add(m);PAYLOAD.marks.push(m);
  }
  const endPos=payloadPosAt(PAYLOAD.totalLen);
  const gRing=new THREE.Mesh(_fxPerimGeo,new THREE.MeshBasicMaterial({color:0xffb02a,transparent:true,opacity:.85,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  gRing.position.set(endPos.p[0],endPos.p[1]+.12,endPos.p[2]);gRing.scale.setScalar(PAY_R);
  scene.add(gRing);PAYLOAD.marks.push(gRing);
  const gTag=_payMakeSprite('DESTINATION',0xffb02a,4.4,.88);
  gTag.position.set(endPos.p[0],endPos.p[1]+4.2,endPos.p[2]);
  scene.add(gTag);PAYLOAD.marks.push(gTag);
  // Build cart & turrets
  PAYLOAD.cart=_payCartMesh(TEAMC[0]);scene.add(PAYLOAD.cart);
  PAYLOAD.turrets=td.turrets.map((tp,i)=>{
    const y=groundAt(tp[0],tp[1],4,.2);
    const mesh=_payTurretMesh(TEAMC[1],i);
    mesh.position.set(tp[0],y,tp[1]);scene.add(mesh);
    return {
      i,p:[tp[0],y,tp[1]],hp:220,maxHp:220,alive:true,yaw:0,fireCD:rnd(.2,.6),smokeT:0,
      mesh,tagTxt:'',own:{team:1,p:[tp[0],y,tp[1]],name:'Turret '+(i+1),kind:'heavy',isTurret:true}
    };
  });
  startPayloadHalf(1);
}

function startPayloadHalf(half){
  clearProjs();
  PAYLOAD.half=half;PAYLOAD.atk=half===1?0:1;PAYLOAD.def=1-PAYLOAD.atk;
  PAYLOAD.t=PAY_HALF_T;PAYLOAD.st='live';PAYLOAD.wait=0;
  PAYLOAD.dist=0;PAYLOAD.prog=0;PAYLOAD.maxProg=0;PAYLOAD.idleT=0;
  PAYLOAD.atkN=0;PAYLOAD.defN=0;PAYLOAD.state='idle';PAYLOAD.repairProg=0;PAYLOAD.repairIdx=-1;
  const pos=payloadPosAt(0);PAYLOAD.p=pos.p.slice();PAYLOAD.yaw=pos.yaw;
  const atkCol=TEAMC[PAYLOAD.atk],defCol=TEAMC[PAYLOAD.def];
  if(PAYLOAD.cart){
    PAYLOAD.cart.position.set(...PAYLOAD.p);PAYLOAD.cart.rotation.y=PAYLOAD.yaw;
    PAYLOAD.cart.userData.trim.color.setHex(atkCol);
    PAYLOAD.cart.userData.ring.material.color.setHex(atkCol);
    PAYLOAD.tagTxt='';
  }
  for(const tur of PAYLOAD.turrets){
    tur.hp=tur.maxHp;tur.alive=true;tur.fireCD=rnd(.3,.8);tur.own.team=PAYLOAD.def;tur.tagTxt='';
    tur.mesh.userData.accent.color.setHex(defCol);
    tur.mesh.userData.eyeMat.color.setHex(defCol);
    tur.mesh.userData.head.rotation.x=0;
    _payLabel(tur.mesh.userData.tag,'TURRET '+(tur.i+1),defCol);
  }
  for(const b of bots){b.noResp=0;b.dyingT=0;spawnBot(b);b.p=payloadSpawn(b.team);b.goal=b.path=null;b.bp=0}
  respawnPlayer();P.p=payloadSpawn(0);P.yaw=Math.atan2(-(PAYLOAD.p[0]-P.p[0]),-(PAYLOAD.p[2]-P.p[2]));P.prot=2.5;
  banner(half===1?'Half 1: push the payload cart!':'Half 2: defend the track and repair turrets!');
  tone(half===1?420:520,half===1?760:340,.4,.12,'triangle');
}

function turretBox(tur){
  return {min:[tur.p[0]-.85,tur.p[1],tur.p[2]-.85],max:[tur.p[0]+.85,tur.p[1]+1.95,tur.p[2]+.85]};
}

function damageTurret(tur,dmg,att){
  if(!PAYLOAD.on||!tur||!tur.alive)return;
  const attTeam=att==='p'?0:att&&att.team!==undefined?att.team:-9;
  if(attTeam===tur.own.team)return; // friendly fire off
  tur.hp=Math.max(0,tur.hp-dmg);
  if(att==='p')hitmark(false);
  burst([tur.p[0],tur.p[1]+1.35,tur.p[2]],0xffb04a,4,3,.25);
  if(tur.hp<=0){
    tur.alive=false;tur.hp=0;tur.mesh.userData.head.rotation.x=.55;
    tur.mesh.userData.eyeMat.color.setHex(0x2a2a2a);
    explosion([tur.p[0],tur.p[1]+1.2,tur.p[2]],4.5);SFX.boom();
    const who=att==='p'?'You':att&&att.name?att.name:'Attackers';
    killFeed(who,'blast','Turret '+(tur.i+1),false,'destroyed');
    if(att==='p')P.meter=Math.min(100,P.meter+10*titanChargeMul());
    _payLabel(tur.mesh.userData.tag,'OFFLINE · TURRET '+(tur.i+1),0xff6a4a);
  }else{
    _payLabel(tur.mesh.userData.tag,'TURRET '+(tur.i+1)+' · '+Math.ceil(tur.hp/tur.maxHp*100)+'%',TEAMC[tur.own.team]);
  }
}

function _payFinishRepair(tur,who){
  tur.alive=true;tur.hp=tur.maxHp;tur.fireCD=.4;
  tur.mesh.userData.head.rotation.x=0;
  tur.mesh.userData.eyeMat.color.setHex(TEAMC[tur.own.team]);
  _payLabel(tur.mesh.userData.tag,'TURRET '+(tur.i+1),TEAMC[tur.own.team]);
  burst([tur.p[0],tur.p[1]+1.3,tur.p[2]],TEAMC[tur.own.team],12,4,.5);
  tone(520,980,.28,.12,'triangle');
  banner((who==='p'?'You repaired ':who.name+' repaired ')+'Turret '+(tur.i+1));
}

// Returns the nearest damaged or destroyed friendly turret within repair range for the player, or null.
function payloadAction(){
  if(!PAYLOAD.on||PAYLOAD.st!=='live'||P.dead||P.team!==PAYLOAD.def)return null;
  let best=null,bd=3.8;
  for(const tur of PAYLOAD.turrets){
    if(tur.alive&&tur.hp>=tur.maxHp)continue;
    const d=hyp(tur.p[0]-P.p[0],tur.p[1]-P.p[1],tur.p[2]-P.p[2]);
    if(d<bd){bd=d;best=tur}
  }
  return best;
}

function _payEndHalf(reason){
  teamScore[PAYLOAD.atk]=Math.round(PAYLOAD.maxProg*100);
  PAYLOAD.timeLeft[PAYLOAD.atk]=Math.max(0,PAYLOAD.t);
  if(PAYLOAD.half===1){
    PAYLOAD.target=PAYLOAD.maxProg;
    PAYLOAD.st='half';PAYLOAD.wait=3.5;
    banner(reason+': halftime, swapping sides');
    tone(480,720,.45,.12,'triangle');
  }else{
    PAYLOAD.done=true;
    checkEnd();
  }
}

function updatePayload(dt){
  if(!PAYLOAD.on||state!=='play')return;
  if(PAYLOAD.st==='half'){
    PAYLOAD.wait-=dt;
    if(PAYLOAD.wait<=0)startPayloadHalf(2);
    return;
  }
  PAYLOAD.t=Math.max(0,PAYLOAD.t-dt);
  // Count attackers and defenders inside the cart radius
  const ins=p=>hyp(p[0]-PAYLOAD.p[0],p[2]-PAYLOAD.p[2])<=PAY_R&&Math.abs(p[1]-PAYLOAD.p[1])<4.5;
  let atkN=0,defN=0;
  if(!P.dead&&P.inMatch&&P.phT<=0&&ins(P.p)){if(P.team===PAYLOAD.atk)atkN++;else defN++}
  for(const b of bots)if(b.alive&&!(b.phT>0)&&ins(b.p)){if(b.team===PAYLOAD.atk)atkN++;else defN++}
  PAYLOAD.atkN=atkN;PAYLOAD.defN=defN;

  let spd=0,st='idle';
  if(atkN>0&&defN===0){
    spd=4.2*(1+Math.min(2,atkN-1)*.2);
    st='push';PAYLOAD.idleT=0;
  }else if(atkN>0&&defN>0){
    st='contest';PAYLOAD.idleT=0;
  }else{
    PAYLOAD.idleT+=dt;
    if(PAYLOAD.dist>0&&PAYLOAD.idleT>(defN>0?4:10)){spd=-1.2;st='retreat'}
  }
  PAYLOAD.state=st;
  if(spd!==0){
    PAYLOAD.dist=clamp(PAYLOAD.dist+spd*dt,0,PAYLOAD.totalLen);
    PAYLOAD.prog=PAYLOAD.dist/PAYLOAD.totalLen;
    if(PAYLOAD.prog>PAYLOAD.maxProg)PAYLOAD.maxProg=PAYLOAD.prog;
  }
  teamScore[PAYLOAD.atk]=Math.round(PAYLOAD.maxProg*100);

  const pos=payloadPosAt(PAYLOAD.dist);
  PAYLOAD.p=pos.p;PAYLOAD.yaw=pos.yaw;
  if(PAYLOAD.cart){
    PAYLOAD.cart.position.set(pos.p[0],pos.p[1],pos.p[2]);
    PAYLOAD.cart.rotation.y=pos.yaw;
    const u=PAYLOAD.cart.userData;
    if(spd!==0)for(const w of u.pods)w.rotation.x-=spd*dt*1.8;
    u.core.rotation.y+=dt*(st==='push'?2.4:st==='contest'?4.5:.8);
    const col=st==='push'?TEAMC[PAYLOAD.atk]:st==='contest'?0xffd24a:st==='retreat'?TEAMC[PAYLOAD.def]:0x9aa4ac;
    u.ring.material.color.setHex(col);
    const pct=Math.round(PAYLOAD.prog*100);
    const lbl='PAYLOAD '+pct+'%'+(st==='push'?' · PUSHING':st==='contest'?' · CONTESTED':st==='retreat'?' · RETREATING':'');
    if(lbl!==PAYLOAD.tagTxt){PAYLOAD.tagTxt=lbl;_payLabel(u.tag,lbl,col)}
  }

  // Check half end conditions
  if(PAYLOAD.prog>=1){_payEndHalf('Payload delivered!');return}
  if(PAYLOAD.half===2&&PAYLOAD.target<1&&PAYLOAD.maxProg>PAYLOAD.target+.005){_payEndHalf('Red team passed the mark!');return}
  if(PAYLOAD.t<=0){_payEndHalf('Time expired');return}

  // Player turret repair (hold KeyT, matching bomb.js hold-progress pattern)
  const act=payloadAction();
  if(act&&keys.KeyT){
    if(PAYLOAD.repairIdx!==act.i){PAYLOAD.repairIdx=act.i;PAYLOAD.repairProg=0}
    const need=act.alive?PAY_REPAIR*(1-act.hp/act.maxHp):PAY_REPAIR;
    PAYLOAD.repairProg+=dt;
    if(PAYLOAD.repairProg>=Math.max(.5,need)){
      PAYLOAD.repairProg=0;PAYLOAD.repairIdx=-1;
      _payFinishRepair(act,'p');
    }
  }else{PAYLOAD.repairProg=0;PAYLOAD.repairIdx=-1}

  // Automated turrets: acquire & shoot attackers using foesOf / hitsPlayer
  const defCol=TEAMC[PAYLOAD.def];
  for(const tur of PAYLOAD.turrets){
    if(!tur.alive){
      tur.smokeT-=dt;
      if(tur.smokeT<=0&&!reducedMotion()){
        tur.smokeT=.35;
        spawnPart({x:tur.p[0]+rnd(-.2,.2),y:tur.p[1]+1.4,z:tur.p[2]+rnd(-.2,.2),vx:rnd(-.3,.3),vy:rnd(.8,1.5),vz:rnd(-.3,.3),g:-.2,s0:.35,s1:.9,col:0x44484c,life:.7,a:.45,tile:0,add:false});
      }
      continue;
    }
    const eye=[tur.p[0],tur.p[1]+1.5,tur.p[2]];
    let best=null,bd=36;
    if(hitsPlayer(tur.own)){
      const c=tCenter({kind:'p',ref:P}),d=hyp(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]);
      if(d<bd&&los(eye,c)){bd=d;best={kind:'p',ref:P,c}}
    }
    for(const b of foesOf(tur.own)){
      const c=tCenter({kind:'b',ref:b}),d=hyp(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]);
      if(d<bd&&los(eye,c)){bd=d;best={kind:'b',ref:b,c}}
    }
    if(best){
      const dx=best.c[0]-eye[0],dz=best.c[2]-eye[2];
      tur.yaw=lerpAng(tur.yaw,Math.atan2(-dx,-dz),dt*9);
      tur.mesh.userData.head.rotation.y=tur.yaw;
      tur.fireCD-=dt;
      if(tur.fireCD<=0){
        tur.fireCD=.42;
        const mz=[eye[0]-Math.sin(tur.yaw)*1.05,eye[1]-.05,eye[2]-Math.cos(tur.yaw)*1.05];
        tracer(mz,best.c,defCol);
        botShotSfx(hyp(eye[0]-P.p[0],eye[2]-P.p[2]),{hz:1050,len:.07,vol:.22});
        if(best.kind==='p')damagePlayer(8,tur.own,24);
        else damageBot(best.ref,10,tur.own,false,'Turret',undefined,26);
      }
    }else{
      tur.yaw+=dt*.45;tur.mesh.userData.head.rotation.y=tur.yaw;
      tur.fireCD=Math.max(0,tur.fireCD-dt);
    }
  }

  // Defender bots repair destroyed turrets when nearby and not fighting
  for(const b of bots){
    if(!b.alive||b.team!==PAYLOAD.def)continue;
    if(b.target||b.stun>0||b.blind>0){b.bp=0;continue}
    const down=PAYLOAD.turrets.find(t=>!t.alive&&hyp(t.p[0]-b.p[0],t.p[2]-b.p[2])<3.2);
    if(down){
      b.bp+=dt;
      if(b.bp>=PAY_REPAIR){b.bp=0;_payFinishRepair(down,b)}
    }else b.bp=0;
  }
}

function payloadGoal(b){
  const j=r=>rnd(-r,r),at=(p,r)=>[p[0]+j(r),p[1]||0,p[2]+j(r)];
  if(b.team===PAYLOAD.atk)return at(PAYLOAD.p,4.2);
  // Defenders prioritize repairing a nearby destroyed turret, otherwise contest the cart.
  const down=PAYLOAD.turrets.filter(t=>!t.alive);
  if(down.length&&(b.i%2===0||Math.random()<.45)){
    let near=down[0],nd=1e9;
    for(const t of down){const d=hyp(t.p[0]-b.p[0],t.p[2]-b.p[2]);if(d<nd){nd=d;near=t}}
    return [near.p[0]+j(1.2),near.p[1],near.p[2]+j(1.2)];
  }
  return at(PAYLOAD.p,5.5);
}
