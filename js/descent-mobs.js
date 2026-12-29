/* ---------- Rift Descent Frost and Mire: Shard Lancer, Glacier Bulwark, Spore Mortar, Blight Swarmers, the two bosses and the newer relics ---------- */
const _rdl=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
const RD_ICE=_rdl(0x8fd0f0,0x1c4a66),RD_DARKICE=_rdl(0x24466a,0x081420),RD_SPORE=_rdl(0xb048c8,0x3a0e48),RD_HIDE=_rdl(0x4a2a52,0x180a1c),RD_BELLY=_rdl(0xc8c0a0,0x2a2618),
  RD_GHOST=new THREE.MeshLambertMaterial({color:0xbfe4ff,emissive:0x2a4a66,transparent:true,opacity:.5}),RD_CORE=new THREE.MeshBasicMaterial({color:0xff5ad0}),
  RD_BEAM=new THREE.MeshBasicMaterial({color:0xff5a8a,transparent:true,opacity:.85,depthWrite:false}),RD_CLOUD=new THREE.MeshBasicMaterial({color:0xc040e0,transparent:true,opacity:.34,depthWrite:false});
const rdAdd=(g,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};

/* shared movement. Straight at the player over walkable ground, else along the floor path. */
function rdGoto(b,dt,see,dx,dz,d){
  const E=b.rd;NAV=NAVS[0];E.block-=dt;if(see&&!(E.block>0)&&navClear(b.p,P.p)){b.path=null;return [dx/d,dz/d]}
  if(!b.goal||hyp(b.goal[0]-P.p[0],b.goal[2]-P.p[2])>4){b.goal=P.p.slice();b.path=null}
  return followPath(b,dt);
}
function rdDrive(b,dt,wx,wz,grip){
  const E=b.rd;
  for(const o of bots)if(o!==b&&o.alive){const ox=b.p[0]-o.p[0],oz=b.p[2]-o.p[2],od=hyp(ox,oz);if((wx||wz)&&od<1.4&&od>.01){wx+=ox/od;wz+=oz/od}}
  const wl=hyp(wx,wz);if(wl>1){wx/=wl;wz/=wl}
  const sp=E.stag>0?0:RD_FOE[E.type].spd*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45):1);
  if(E.lunge>0){b.v[0]=E.dir[0]*E.ls;b.v[2]=E.dir[1]*E.ls}
  else if(b.susT>0){b.v[0]=0;b.v[2]=0}
  else if(b.ground&&b.stun<=0){const k=Math.min(1,dt*grip);b.v[0]+=(wx*sp-b.v[0])*k;b.v[2]+=(wz*sp-b.v[2])*k}
  b.v[1]-=GRAV*dt;const r=moveEntity(b,dt);
  if(r.hx||r.hz){E.block=1.2;if(E.lunge>0)rdLungeEnd(E);else if((wx||wz)&&b.ground&&b.jumpCD<=0){b.v[1]=9;b.jumpCD=.5}}
  b.fireMark=1;b.yawT=b.yaw;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
}
const rdSight=b=>los(botEye(b),[P.p[0],P.p[1]+1.2,P.p[2]]);

/* lungers: the Lancer skates and thrusts, Swarmers hop in packs. Both show gold and can be parried. */
const RD_LUNGE={lancer:{tell:.6,t:.55,sp:21,dmg:18,range:11,cd:2.4,reach:1.7,grip:2.2,up:1},swarmer:{tell:.35,t:.3,sp:12,dmg:6,range:3.2,cd:1.6,reach:1.2,grip:9,up:4}};
function rdLungeAI(b,dt){
  const E=b.rd,L=RD_LUNGE[E.type],live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],dy=P.p[1]-b.p[1],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b);
  let wx=0,wz=0;const see=live&&rdSight(b);
  if(busy){E.tell=E.lunge=0}
  else if(live){
    if(E.lunge>0){E.lunge-=dt;if(E.lunge<=0){rdLungeEnd(E);E.cd=L.cd}}
    else if(E.rec>0)E.rec-=adt;
    else if(E.tell>0){rdTurn(b,face,6,dt);E.tell-=adt;if(E.tell<=0){E.lunge=L.t;E.ls=L.sp;E.hit=false;E.dir=[-Math.sin(b.yaw),-Math.cos(b.yaw)];b.v[1]=L.up;noise(.25,900,.8,.25)}}
    else{
      E.cd-=adt;b.strafeT-=dt;if(b.strafeT<=0){b.strafe=-b.strafe;b.strafeT=.9+RD.rng()*1.4}
      if(E.cd<=0&&see&&d<L.range&&Math.abs(dy)<2){E.tell=L.tell;if(E.type==='lancer')rdChime();else tone(1560,1560,.1,.07,'sine')}
      else if(E.type==='lancer'&&see&&d<12&&Math.abs(dy)<2){const f=d<6?-1:d>9?1:0;wx=dx/d*f-dz/d*b.strafe;wz=dz/d*f+dx/d*b.strafe}
      else if(d>1.2||!see){[wx,wz]=rdGoto(b,dt,see,dx,dz,d);if(E.type==='swarmer'&&see){const w=Math.sin(RD.t*5+b.i)*.6;wx+=-dz/d*w;wz+=dx/d*w}}
    }
    rdTurn(b,E.tell>0||E.lunge>0?b.yaw:see?face:wx||wz?Math.atan2(-wx,-wz):b.yaw,7,dt);
  }
  rdDrive(b,dt,wx,wz,L.grip);
  if(E.lunge>0&&live){
    const ld=hyp(P.p[0]-b.p[0],P.p[2]-b.p[2]),near=Math.abs(P.p[1]-b.p[1])<2;
    if(!E.hit&&near&&RD.parryT>0&&ld<L.reach+1.1){E.hit=true;rdStagger(b)}
    else if(!E.hit&&near&&ld<L.reach&&RD.inv<=0){E.hit=true;damagePlayer(L.dmg*E.dmg,b);P.v[0]+=E.dir[0]*8;P.v[2]+=E.dir[1]*8;P.v[1]+=3;P.shake=Math.max(P.shake,.3);rdLungeEnd(E);E.cd=L.cd}
  }
  E.glow.visible=E.tell>0||E.lunge>0;
  if(E.type==='swarmer'){b.mesh.position.y=b.p[1]+Math.abs(Math.sin(RD.t*11+b.i))*(b.ground?.12:0);return}
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2])*.4,fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim:0,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:busy,dist:d},dt);
}
// Glacier Bulwark: a slab of ice in front. Up close it slams (red ring, jump or dash), further off it hurls ice (gold, parry).
function rdBulwarkAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],dy=P.p[1]-b.p[1],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b);
  let wx=0,wz=0;const see=live&&rdSight(b);
  if(busy){E.tell=E.warn=0}
  else if(live){
    if(E.warn>0){E.warn-=adt;if(E.warn<=0){E.cd=2.2;noise(.4,200,.7,.5);burst([b.p[0],b.p[1]+.4,b.p[2]],0xd8f0ff,26,9,.5);
      if(d<5.2&&Math.abs(dy)<1.2&&RD.inv<=0){damagePlayer(22*E.dmg,b);P.v[0]+=dx/d*12;P.v[2]+=dz/d*12;P.v[1]+=5}}}
    else if(E.tell>0){rdTurn(b,face,3,dt);E.tell-=adt;if(E.tell<=0){E.cd=2.6+RD.rng();rdShoot(b,[b.p[0]-Math.sin(b.yaw),b.p[1]+2,b.p[2]-Math.cos(b.yaw)],0,15*E.dmg,'Ice boulder')}}
    else{rdTurn(b,face,2,dt);E.cd-=adt;
      if(E.cd<=0&&d<4.5&&Math.abs(dy)<1.2){E.warn=.8;tone(200,80,.5,.18,'sawtooth')}
      else if(E.cd<=0&&see&&d<32&&d>7){E.tell=.7;rdChime()}
      else if(d>3||!see)[wx,wz]=rdGoto(b,dt,see,dx,dz,d);
      if(!see&&(wx||wz))rdTurn(b,Math.atan2(-wx,-wz),6,dt)}
  }
  rdDrive(b,dt,wx,wz,8);
  E.glow.visible=E.tell>0;E.ring.visible=E.warn>0;
  if(E.guard<=0&&!(E.strip>0))E.guard=90;
  E.shield.visible=!(E.stag>0||E.strip>0);
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2]),fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim:0,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:busy,dist:d},dt);
}
// Frontal gunfire wears the ice down instead of the body. Flare melts it twice as fast.
function rdGuard(b,dmg,wname){
  const E=b.rd;if(E.guard===undefined)E.guard=90;
  E.guard-=dmg*(WEAP.some(w=>w.elem==='flare'&&w.name===wname)?2:1);
  burst([b.p[0]-Math.sin(b.yaw),b.p[1]+1.4,b.p[2]-Math.cos(b.yaw)],0xd8f0ff,4,4,.25);
  if(E.guard<=0){E.guard=0;E.strip=8;banner('Ice shield broken');tone(1900,500,.2,.14,'triangle');burst([b.p[0],b.p[1]+1.5,b.p[2]],0xd8f0ff,30,9,.5)}
}
// A parriable bolt from a point, turned by ang from the line to the player.
function rdShoot(b,o,ang,dmg,name){
  const q=[P.p[0]-o[0],P.p[1]+1.1-o[1],P.p[2]-o[2]],L=hyp(...q)||1,c=Math.cos(ang),s=Math.sin(ang);
  const shot=launch('rbolt',b,o,[(q[0]*c-q[2]*s)/L,q[1]/L,(q[0]*s+q[2]*c)/L],{dmg,t:40,name});b.recoilT=1;tone(520,240,.14,.1,'sawtooth');
  return shot;
}

/* hazards on the floor. Red rings warn, the harm is magenta, and neither is ever gold. */
function rdWarn(p,r,t,hit){
  const g=new THREE.Mesh(new THREE.RingGeometry(r-.3,r,32),RD_MARK);g.rotation.x=-Math.PI/2;g.position.set(p[0],p[1]+.07,p[2]);scene.add(g);
  RD.fx.push({k:'warn',g,t,end:hit});
}
function rdBurstAt(p,r,dmg,src,col){
  burst([p[0],p[1]+.6,p[2]],col,24,8,.6);spawnShockRing(p,col,r,.35);SFX.boomlet();
  if(!P.dead&&hyp(P.p[0]-p[0],P.p[2]-p[2])<r&&Math.abs(P.p[1]-p[1])<2.2&&RD.inv<=0)damagePlayer(dmg,src);
}
function rdSporeCloud(p){
  const g=new THREE.Mesh(new THREE.SphereGeometry(2.6,14,8),RD_CLOUD);g.scale.y=.55;g.position.set(p[0],p[1]+.5,p[2]);scene.add(g);
  RD.fx.push({k:'puddle',g,p,t:4.5,tick:.4,r:2.7,h:2,dmg:6});
}
function rdSporeThrow(b){rdMortar(b);const m=RD.fx[RD.fx.length-2];m.land=rdSporeCloud}
// Volatile dead: a room modifier. The corpse marks the floor, then bursts.
function rdCorpse(b){
  if(RD.mod!=='volatile'||b.boss)return;
  const p=[b.p[0],groundAt(b.p[0],b.p[2],b.p[1]+.6,.2),b.p[2]];
  rdWarn(p,3.2,.9,()=>rdBurstAt(p,3.2,16,null,0xff6a3a));
}

/* meshes and foes */
function rdSwarmMesh(){
  const g=new THREE.Group();
  rdAdd(g,new THREE.SphereGeometry(.55,10,8),RD_SPORE,0,.85,.1).scale.set(1,.8,1.3);
  rdAdd(g,new THREE.SphereGeometry(.34,8,6),RD_HIDE,0,1.3,-.55);
  for(const s of [-1,1]){rdAdd(g,new THREE.SphereGeometry(.09,6,5),RD_BELLY,s*.15,1.4,-.86);
    for(const z of [-.45,.05,.55])rdAdd(g,new THREE.CylinderGeometry(.05,.08,1.1,5),RD_HIDE,s*.62,.45,z).rotation.z=s*.7}
  for(let i=0;i<4;i++)rdAdd(g,new THREE.ConeGeometry(.1,.5,5),RD_BELLY,0,1.35-i*.06,-.15+i*.25).rotation.x=.4;
  return g;
}
Object.assign(RD_FOE,{
  lancer:{n:'Shard Lancer',kind:'rusher',gear:'',body:'soldier',hp:70,sc:1.05,spd:9,ai:rdLungeAI,dress(m){
    rdAdd(m,new THREE.ConeGeometry(.09,2.4,6),RD_ICE,.45,1.25,-.8).rotation.x=-Math.PI/2;
    for(const s of [-1,1]){rdAdd(m,new THREE.BoxGeometry(.12,.06,1),RD_ICE,s*.2,.03,0);rdAdd(m,new THREE.ConeGeometry(.12,.7,4),RD_ICE,s*.32,1.85,.15).rotation.z=-s*.6}}},
  bulwark:{n:'Glacier Bulwark',kind:'heavy',gear:'',body:'heavy',hp:190,sc:1.3,spd:2.8,elite:1,ai:rdBulwarkAI,dress(m,rd){
    const sh=rdAdd(m,new THREE.BoxGeometry(1.5,1.6,.18),RD_GHOST,0,1,-.62);
    for(const [x,h] of [[-.55,.5],[0,.8],[.55,.4]])rdAdd(sh,new THREE.ConeGeometry(.2,h,4),RD_ICE,x,.8+h/2,0);
    for(const s of [-1,1])rdAdd(m,new THREE.OctahedronGeometry(.34),RD_DARKICE,s*.55,1.65,.1);
    const ring=rdAdd(m,new THREE.RingGeometry(3.6,4,32),RD_MARK,0,.08,0);ring.rotation.x=-Math.PI/2;ring.scale.setScalar(5.2/4/1.3);ring.visible=false;rd.ring=ring;return sh}},
  mortar:{n:'Spore Mortar',kind:'demo',gear:'demo',body:'heavy',hp:120,sc:1.15,spd:2.8,ai:rdLobberAI,fire:rdSporeThrow,dress(m){
    for(const [x,y,r] of [[0,1.75,.4],[-.3,1.45,.24],[.32,1.5,.2]])rdAdd(m,new THREE.SphereGeometry(r,8,6),RD_SPORE,x,y,.4);
    rdAdd(m,new THREE.CylinderGeometry(.16,.24,.7,8),RD_HIDE,0,2.15,.4)}},
  swarmer:{n:'Swarmer',kind:'rusher',body:'soldier',hp:24,sc:.62,spd:6.6,bare:1,build:rdSwarmMesh,ai:rdLungeAI,souls:2,scrap:6},
});

/* ---------- bosses. Both reuse the Warden's phase floors, stagger bar, armor and death. ---------- */
const rdBossDmg=()=>(1+.2*RD.bi)*rdRiskMult();
function rdBossMake(type,name,mesh,p,hp,sc,r,h,rd){
  const sk=SHOOTERS.find(s=>s.b==='heavy')||SHOOTERS[0];
  const b=rdFoe(type,name,'heavy',sk,mesh,p,Math.round(hp*(1+.3*RD.bi)),sc,{glow:mesh.userData.glow,die:rdWardenDie,ph:1,act:'',t:0,n:0,cd:2.5,open:0,bar:0,...rd});
  b.boss=1;b.r=r;b.h=h;RD.boss=b;banner(name);noise(.9,160,.6,.6);tone(220,110,.9,.2,'triangle');
  return b;
}
const rdPhaseDue=b=>b.rd.ph<3&&b.hp<=b.hpMax*(b.rd.ph===1?.66:.33)+.5;
function rdProps(type){return bots.filter(o=>o.alive&&o.rd&&o.rd.type===type)}
// Clones and pylons: shootable, but not enemies of their own. No loot, no omens, no venom turning them.
function rdProxyFoe(type,name,mesh,p,hp,sc,r,h,rd){
  const k=RD.boss&&RD.boss.rd.k||1,sk=SHOOTERS[0];mesh.scale.setScalar(k);
  const b=rdFoe(type,name,'rifle',sk,mesh,p,hp,sc*k,{prop:1,k,glow:mesh.userData.glow,die:rdPropDie,...rd});
  b.r=r*k;b.h=h*k;burst([p[0],p[1]+2,p[2]],0xd8f0ff,16,6,.5);
  return b;
}
function rdPropDie(b){const u=b.mesh.userData;if(u.beam)u.beam.visible=false;if(u.glow)u.glow.visible=false;b.mesh.scale.y=Math.max(.01,b.dyingT*2*(b.rd.k||1))}

/* Glass Matriarch. The real one has a frost ring at her feet, a solid core and a hum. Clones have none of them. */
function rdMatriarchMesh(clone){
  const g=new THREE.Group(),m=clone?RD_GHOST:RD_ICE,dk=clone?RD_GHOST:RD_DARKICE;
  rdAdd(g,new THREE.ConeGeometry(1.15,2.6,8),dk,0,1.3,0);
  rdAdd(g,new THREE.OctahedronGeometry(.95),m,0,3.3,0).scale.set(1,1.25,.6);
  rdAdd(g,new THREE.OctahedronGeometry(.55),m,0,4.75,0);
  for(const s of [-2,-1,0,1,2])rdAdd(g,new THREE.ConeGeometry(.1,1,4),dk,s*.3,5.45-Math.abs(s)*.14,0).rotation.z=-s*.28;
  const arm=new THREE.Group();arm.position.set(0,3.6,0);g.add(arm);
  for(const s of [-1,1]){rdAdd(arm,new THREE.ConeGeometry(.22,2.2,4),m,s*1.5,-.6,0).rotation.z=s*.55;rdAdd(arm,new THREE.OctahedronGeometry(.3),dk,s*1.05,.4,0)}
  const u=g.userData={arm};
  if(!clone){
    rdAdd(g,new THREE.SphereGeometry(.34,12,10),RD_CORE,0,3.3,-.62);
    const halo=u.halo=new THREE.Group();g.add(halo);
    const r=rdAdd(halo,new THREE.RingGeometry(1.7,2.2,28),new THREE.MeshBasicMaterial({color:0xeafaff,side:THREE.DoubleSide}),0,.07,0);r.rotation.x=-Math.PI/2;
    for(let i=0;i<8;i++){const a=i*Math.PI/4;rdAdd(halo,new THREE.ConeGeometry(.14,.6,4),RD_ICE,Math.sin(a)*1.95,.35,Math.cos(a)*1.95)}
    u.crystal=rdAdd(g,new THREE.OctahedronGeometry(.6),RD_CORE,0,6.4,0);u.crystal.visible=false;
    const ring=u.ring=rdAdd(g,new THREE.RingGeometry(.93,1,48),RD_MARK,0,.12,0);ring.rotation.x=-Math.PI/2;ring.visible=false;
  }
  const glow=u.glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,3.6,-1.1);glow.scale.setScalar(3.6);glow.visible=false;g.add(glow);
  return g;
}
function rdMatriarch(){
  return rdBossMake('matriarch','Glass Matriarch',rdMatriarchMesh(),[0,.06,-8],3600,2.6,1.1,5,{ai:rdMatriarchAI,weak:rdCrystalHit,onHurt:rdMatHurt,cloneT:2,swap:9,hum:0});
}
// The crystal over her head, open in phase 2.
function rdCrystalHit(b,o,d,best,hb){
  if(b.rd.ph!==2||hb&&hb!==b)return null;
  const k=b.rd.k||1,x=b.p[0],y=b.p[1]+6.4*k,z=b.p[2],t=rayBox(o,d,{min:[x-.7*k,y-.7*k,z-.7*k],max:[x+.7*k,y+.7*k,z+.7*k]},hb?best+1.6:best);
  if(t<0)return null;
  b.rd.weakHit=true;burst([o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t],0xff5ad0,6,4,.25);return {b,t,mul:2};
}
function rdMatHurt(b,dmg,wname){
  const E=b.rd;
  if(E.weakHit){E.weakHit=false;rdFill(b,dmg*.6)}
  if(E.act==='nova'&&wname==='Parried bolt'){E.tell=0;rdFill(b,RD_STAG);banner('Nova cancelled')}
}
function rdClones(b){
  const E=b.rd,want=E.ph*(RD.om.swarm?2:1);
  for(let i=rdProps('mclone').length;i<want;i++){
    const a=RD.rng()*6.283;
    rdProxyFoe('mclone','Glass clone',rdMatriarchMesh(true),[Math.sin(a)*12,.06,Math.cos(a)*12],Math.round(60*(1+.3*RD.bi)*(RD.om.swarm?.5:1)),2.6,1,5,{ai:rdCloneAI,a,cd:1.5+RD.rng()*2,badgeY:6.2});
  }
}
function rdCloneAI(b,dt){
  const E=b.rd,boss=RD.boss,u=b.mesh.userData,live=rdLive(),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b);
  if(!boss)return;
  const ph=boss.rd.ph,slow=b.slowT>0?1-(b.slowS||.45):1;
  if(!busy){E.a+=dt*(ph===1?.22:.3)*slow*(E.k<1?1.2:1)}
  // glide to its place on the circle, so it can be followed by eye
  const tx=Math.sin(E.a)*12,tz=Math.cos(E.a)*12,mx=tx-b.p[0],mz=tz-b.p[2],md=hyp(mx,mz),s=Math.min(md,8*slow*dt*(busy?0:1));
  if(md>.01){b.p[0]+=mx/md*s;b.p[2]+=mz/md*s}
  b.yaw=ph===2?Math.atan2(b.p[0],b.p[2]):Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);
  let beam=u.beam;
  if(ph===2){
    if(!beam){beam=u.beam=rdAdd(b.mesh,new THREE.BoxGeometry(.22,.22,1),RD_BEAM,0,0,0);beam.castShadow=false;E.arm2=1.2}
    const len=hyp(b.p[0],b.p[2])/E.k;E.arm2-=dt;const on=E.arm2<=0&&!busy;
    beam.visible=!busy;beam.position.set(0,.9/E.k,-len/2);beam.scale.set(on?1:.25,on?1:.25,len);
    // jump it or dash through it
    const l2=b.p[0]**2+b.p[2]**2||1,j=clamp((P.p[0]*b.p[0]+P.p[2]*b.p[2])/l2,0,1);E.zap-=dt;
    if(on&&live&&!(E.zap>0)&&P.p[1]<1&&RD.inv<=0&&hyp(P.p[0]-b.p[0]*j,P.p[2]-b.p[2]*j)<.55){E.zap=.8;damagePlayer(12*rdBossDmg(),boss)}
  }else{
    if(beam)beam.visible=false;
    if(live&&!busy){
      if(E.tell>0){E.tell-=adt;if(E.tell<=0)for(const a of [-.2,0,.2])rdShoot(b,[b.p[0],b.p[1]+3.3*E.k,b.p[2]],a,5*rdBossDmg(),'Glass shard')}
      else{E.cd-=adt;if(E.cd<=0&&rdSight(b)){E.tell=.7;E.cd=4+RD.rng()*2;rdChime()}}
    }else E.tell=0;
  }
  u.glow.visible=E.tell>0;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
}
function rdMatPhase(b,ph){
  const E=b.rd;E.ph=ph;E.act='';E.tell=0;E.cd=2;E.open=0;E.n=0;E.cloneT=1;clearProjs();tone(900,200,.9,.25,'sawtooth');P.shake=Math.max(P.shake,.4);
  b.mesh.userData.crystal.visible=ph===2;banner(ph===2?'Break her crystal · jump the beams':'Three clones · parry her lance to stop the nova');
}
function rdMatriarchAI(b,dt){
  const E=b.rd,u=b.mesh.userData,live=rdLive(),k=E.k||1;
  if(rdPhaseDue(b))rdMatPhase(b,E.ph+1);
  const dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,slow=b.slowT>0?.75:1,adt=dt*rdAtk(b);
  let arm=0;
  if(E.open>0){E.open-=dt;if(E.act==='nova')E.act=''}
  else if(live){
    rdTurn(b,Math.atan2(-dx,-dz),3,dt);
    E.cloneT-=dt;if(E.cloneT<=0){E.cloneT=11;rdClones(b)}
    // Phase 1: she keeps her distance. Later she holds the middle, where the beams meet.
    const sp=3.4*rdEspd(E)*slow*dt;
    if(E.ph===1){const f=d>18?1:d<10?-1:0;if(f&&E.act==='')rdStep(b,dx/d*f*sp,dz/d*f*sp);
      E.swap-=dt;if(E.swap<=0){E.swap=8+RD.rng()*3;const c=rdProps('mclone')[0];
        if(c){const q=b.p.slice();b.p=c.p.slice();c.p=q;c.rd.a=Math.atan2(q[0],q[2]);burst([b.p[0],3,b.p[2]],0xd8f0ff,20,7,.5);burst([q[0],3,q[2]],0xd8f0ff,20,7,.5);tone(1200,600,.3,.14,'sine')}}}
    else{const l=hyp(b.p[0],b.p[2]);if(l>.3)rdStep(b,-b.p[0]/l*Math.min(l,sp*2),-b.p[2]/l*Math.min(l,sp*2))}
    if(E.act==='fan'){E.tell-=adt;arm=.9;if(E.tell<=0){E.tell=0;E.act='';E.cd=E.ph===3?1.6:2.2;for(const a of [-.34,-.17,0,.17,.34])rdShoot(b,[b.p[0]-Math.sin(b.yaw)*1.4,b.p[1]+3.3*k,b.p[2]-Math.cos(b.yaw)*1.4],a,9*rdBossDmg(),'Glass shard')}}
    else if(E.act==='nova'){
      const was=E.tell;E.tell-=adt;arm=2.4;const j=clamp(1-E.tell/3.2,0,1);u.ring.scale.setScalar((3+j*40)/k);
      for(const at of [2.3,1.2])if(was>at&&E.tell<=at){rdShoot(b,[b.p[0]-Math.sin(b.yaw)*1.6,b.p[1]+3.3*k,b.p[2]-Math.cos(b.yaw)*1.6],0,14*rdBossDmg(),'Glass lance');rdChime()}
      if(E.tell<=0){E.tell=0;E.act='';E.cd=2.5;noise(.8,400,.6,.6);P.shake=Math.max(P.shake,.4);spawnShockRing([b.p[0],.3,b.p[2]],0xd8f0ff,40,.6);
        if(!P.dead&&RD.inv<=0&&los([b.p[0],2,b.p[2]],[P.p[0],P.p[1]+1,P.p[2]]))damagePlayer(32*rdBossDmg(),b)}}
    else{E.cd-=adt;if(E.cd<=0){
      if(E.ph===3&&++E.n%3===0){E.act='nova';E.tell=3.2;banner('Nova · hide or parry the lance');tone(100,800,3,.16,'sawtooth')}
      else{E.act='fan';E.tell=.7;rdChime()}}}
    E.hum-=dt;if(E.hum<=0){E.hum=1.1;tone(150,150,.8,.03+.1*clamp(1-d/40,0,1),'triangle')}
  }
  b.yawT=b.yaw;u.arm.position.y+=(3.6+(arm?.5:0)-u.arm.position.y)*Math.min(1,dt*8);
  u.halo.rotation.y+=dt*.8;u.crystal.rotation.y+=dt*2;
  u.glow.visible=E.act==='fan'||E.act==='nova';u.ring.visible=E.act==='nova';
  b.mesh.position.set(b.p[0],b.p[1]+Math.sin(RD.t*2)*.1,b.p[2]);b.mesh.rotation.set(E.open>0?-.3:0,b.yaw,0,'YXZ');
}

/* Bog Leviathan. In phase 2 it stays under until both pylons are gone, in phase 3 it drags you in until an orb is sent back. */
const RD_SPOTS=[[0,0],[0,-18],[18,0],[-18,0]],RD_PYLONS=[[-16,-16],[16,-16],[-16,16],[16,16]];
function rdLeviathanMesh(){
  const g=new THREE.Group(),head=new THREE.Group();
  for(let i=0;i<6;i++)rdAdd(g,new THREE.SphereGeometry(1.05-i*.07,10,8),i%2?RD_HIDE:RD_SPORE,0,.4+i*.72,.9-Math.sin(i*.55)*1.1);
  for(let i=0;i<5;i++)rdAdd(g,new THREE.SphereGeometry(.5,8,6),RD_BELLY,0,.6+i*.7,.1-Math.sin(i*.6)*.9);
  head.position.set(0,4.6,-.2);g.add(head);
  rdAdd(head,new THREE.BoxGeometry(1.7,.7,1.8),RD_HIDE,0,.25,-.4);rdAdd(head,new THREE.BoxGeometry(1.4,.3,1.6),RD_SPORE,0,-.45,-.45).rotation.x=.25;
  for(const s of [-1,1]){rdAdd(head,new THREE.SphereGeometry(.17,8,6),RD_EYE,s*.65,.5,-1.15);
    rdAdd(head,new THREE.ConeGeometry(.22,1.5,5),RD_BELLY,s*.7,1,.3).rotation.z=-s*.5;
    for(const z of [-1.1,-.7,-.3])rdAdd(head,new THREE.ConeGeometry(.08,.36,4),RD_BELLY,s*.55,-.22,z).rotation.x=Math.PI;
    rdAdd(g,new THREE.ConeGeometry(.5,2.2,4),RD_SPORE,s*1.5,2.4,.3).rotation.z=-s*1.1}
  const u=g.userData={arm:head};
  const ring=u.ring=rdAdd(g,new THREE.RingGeometry(2,9.5,36),RD_MARK,0,.15,0);ring.rotation.x=-Math.PI/2;ring.visible=false;
  const swirl=u.swirl=new THREE.Group();g.add(swirl);swirl.visible=false;
  for(let i=0;i<4;i++){const m=rdAdd(swirl,new THREE.RingGeometry(4+i*3.6,4.4+i*3.6,30,1,i*1.7,4.2),RD_CLOUD,0,.2+i*.02,0);m.rotation.x=-Math.PI/2}
  const glow=u.glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,4.4,-1.8);glow.scale.setScalar(4);glow.visible=false;g.add(glow);
  return g;
}
function rdPylonMesh(){
  const g=new THREE.Group();
  rdAdd(g,new THREE.CylinderGeometry(.4,.7,2.6,7),RD_HIDE,0,1.3,0);
  rdAdd(g,new THREE.SphereGeometry(.75,10,8),RD_CORE,0,3,0);
  for(let i=0;i<5;i++){const a=i*1.257;rdAdd(g,new THREE.ConeGeometry(.18,1.4,5),RD_SPORE,Math.sin(a)*.7,3.3,Math.cos(a)*.7).rotation.set(Math.cos(a)*.7,0,-Math.sin(a)*.7)}
  const tag=nameTag('PYLON',0xff8ae0);tag.position.y=4.4;g.add(tag);
  return g;
}
function rdLeviathan(){
  return rdBossMake('leviathan','Bog Leviathan',rdLeviathanMesh(),[0,.06,-8],3800,2.4,1.3,5.3,{ai:rdLevAI,onHurt:rdLevHurt,dived:false,sink:0,calm:0,gey:1,orb:2,badgeY:6.9});
}
function rdLevHurt(b,dmg,wname){
  const E=b.rd;if(E.ph!==3||wname!=='Parried bolt'||E.calm>0)return;
  E.calm=9;rdFill(b,RD_STAG);banner('Vortex broken');
}
function rdDive(b,t){
  const E=b.rd;E.dived=true;b.phT=1e9;E.act='';E.tell=0;E.t=t;E.gey=1;E.open=0;
  burst([b.p[0],1,b.p[2]],0xc040e0,40,10,.8);noise(.8,240,.7,.5);
}
// Comes up at a spot that is not on top of the player.
function rdSurface(b,at){
  const E=b.rd,far=RD_SPOTS.filter(([x,z])=>hyp(P.p[0]-x,P.p[2]-z)>9&&hyp(b.p[0]-x,b.p[2]-z)>1);
  const [x,z]=at||far[(RD.rng()*far.length)|0]||RD_SPOTS[0];
  b.p=[x,.06,z];E.dived=false;b.phT=0;E.cd=1.2;burst([x,1,z],0xc040e0,40,10,.8);noise(.8,400,.7,.5);P.shake=Math.max(P.shake,.3);
}
function rdPylons(b){
  const pool=RD_PYLONS.slice();
  for(let i=0;i<2;i++){const [x,z]=pool.splice((RD.rng()*pool.length)|0,1)[0];rdProxyFoe('pylon','Pylon',rdPylonMesh(),[x,.06,z],Math.round(260*(1+.3*RD.bi)),2,.9,3.8,{ai:rdPylonAI,badgeY:5.2})}
  banner('It dives · break both pylons');
}
function rdPylonAI(b){b.mesh.position.set(b.p[0],b.p[1],b.p[2])}
function rdLevPhase(b,ph){
  const E=b.rd;E.ph=ph;E.tell=0;E.act='';E.open=0;clearProjs();tone(90,40,1,.3,'sawtooth');P.shake=Math.max(P.shake,.5);
  if(ph===2){rdDive(b,2);rdPylons(b)}
  else{for(const o of rdProps('pylon')){o.alive=false;o.dyingT=.5}if(E.dived)rdSurface(b,[0,0]);else b.p=[0,.06,0];E.calm=0;
    for(let i=RD.om.swarm?8:4;i>0;i--)rdSpawn('swarmer',[(i%2?1:-1)*(10+i),.1,(i%3-1)*9]);rdFeed();banner('Vortex · send an orb back to break it')}
}
function rdLevAI(b,dt){
  const E=b.rd,u=b.mesh.userData,live=rdLive(),k=E.k||1;
  if(rdPhaseDue(b))rdLevPhase(b,E.ph+1);
  const dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,adt=dt*rdAtk(b),mult=rdBossDmg();
  let head=0;E.calm-=dt;const pull=E.ph===3&&!E.dived&&!(E.open>0)&&!(E.calm>0)&&!(b.stun>0);
  if(E.open>0){E.open-=dt;head=-1.2;if(E.open<=0&&E.ph===2){rdDive(b,2);rdPylons(b)}}
  else if(E.dived&&live){
    E.t-=dt;E.gey-=adt;
    if(E.gey<=0){E.gey=2.4;const p=[P.p[0],groundAt(P.p[0],P.p[2],P.p[1]+.6,.2),P.p[2]];rdWarn(p,2.8,.9,()=>rdBurstAt(p,2.8,20*mult,b.alive?b:null,0xc040e0));tone(120,60,.6,.14,'sawtooth')}
    if(E.ph===2){if(E.t<=0&&!rdProps('pylon').length){rdSurface(b);E.open=5;banner('Forced up · hit it now')}}
    else if(E.t<=0)rdSurface(b);
  }else if(live){
    rdTurn(b,Math.atan2(-dx,-dz),2.4,dt);
    if(E.act==='tail'){E.tell-=adt;head=-.5;if(E.tell<=0){E.tell=0;E.act='';E.cd=1.6;E.n++;noise(.4,200,.8,.6);burst([b.p[0],.6,b.p[2]],0xc040e0,30,12,.5);spawnShockRing([b.p[0],.4,b.p[2]],0xc040e0,9.5*k,.35);
      // jump it, or parry it
      if(!P.dead&&d<9.5*k&&P.p[1]<1.3){if(RD.parryT>0){P.hp=Math.min(P.maxHp,P.hp+8);rdFill(b,120);rdParried()}else if(RD.inv<=0){damagePlayer(28*mult,b);P.v[0]+=dx/d*16;P.v[2]+=dz/d*16;P.v[1]+=6}}}}
    else if(E.act==='spit'){E.tell-=adt;head=.5;if(E.tell<=0){E.tell=0;E.act='';E.cd=2.2;E.n++;rdShoot(b,[b.p[0]-Math.sin(b.yaw)*2*k,4.2*k,b.p[2]-Math.cos(b.yaw)*2*k],0,14*mult,'Bog orb')}}
    else{E.cd-=adt;
      if(E.cd<=0){
        if(d<9*k){E.act='tail';E.tell=.8;rdChime()}
        else if(E.ph===3){E.act='spit';E.tell=.6;rdChime()}
        else if(E.n>=3){E.n=0;rdDive(b,1.6)}
        else{E.n++;E.cd=2.8;head=.6;const y=groundAt(P.p[0],P.p[2],P.p[1]+.6,.2);tone(180,90,.3,.14,'sawtooth');
          // one on you, two where a dodge would take you
          for(const s of [0,-1,1]){const p=[P.p[0]-dz/d*s*5,y,P.p[2]+dx/d*s*5];rdWarn(p,2.4,1.1+Math.abs(s)*.2,()=>{rdBurstAt(p,2.4,16*mult,b.alive?b:null,0xc040e0);if(s===0&&RD.on)rdSporeCloud(p)})}}
      }
    }
    if(pull&&d>5&&!P.dead){const s=4.6*dt/d,x=P.p[0]-dx*s,z=P.p[2]-dz*s;if(!hitsAt(P.r,P.h,x,P.p[1]+.05,z)){P.p[0]=x;P.p[2]=z}}
    else if(pull&&!P.dead&&d<=5){E.gnaw-=dt;if(!(E.gnaw>0)){E.gnaw=1;damagePlayer(8*mult,b)}}
  }
  E.sink+=clamp((E.dived?1:0)-E.sink,-dt*3,dt*2.5);
  b.yawT=b.yaw;u.arm.position.y+=(4.6+head-u.arm.position.y)*Math.min(1,dt*7);
  u.glow.visible=E.tell>0;u.ring.visible=E.act==='tail';u.swirl.visible=pull;u.swirl.rotation.y+=dt*3;
  b.mesh.visible=E.sink<.98;b.mesh.position.set(b.p[0],b.p[1]-E.sink*7,b.p[2]);b.mesh.rotation.y=b.yaw;
}

const RD_BOSSES={warden:rdWarden,matriarch:rdMatriarch,leviathan:rdLeviathan};

/* ---------- relics ---------- */
RD_RELICS.push(
  {id:'tape',n:'Slipstream Tape',d:'Faster while wallrunning or airborne',ic:'spd'},
  {id:'sight',n:'Skyline Sight',d:'Gunshots fired from the air can crit',ic:'holo'},
  {id:'prism',n:'Glass Prism',d:'Crits splinter into enemies nearby',ic:'pulse'},
  {id:'siphon',n:'Static Siphon',d:'Your burn, poison and bleed ticks heal you',ic:'life'},
  {id:'vulture',n:'Vulture Tag',d:'More scrap, and a burst of speed on each kill',ic:'spd'},
  {id:'gilded',n:'Gilded Trigger',d:'More damage the more scrap you hold',ic:'dmg'},
  {id:'ledger',n:'Blood Ledger',d:'Getting hurt bursts around you, then your hits heal for 3 s',ic:'mine'},
  {id:'split',n:'Split Chamber',d:'A chance to fire a free second round',ic:'load'},
);
// Chance, speed and drain relics level off, so stacks never break the game.
const rdCap=(id,cap,k)=>cap*(1-1/(1+k*rdN(id)));
const rdSpeed=()=>rdHaste()*(rdN('tape')&&(!P.ground||P.wr)?1+rdCap('tape',.4,.8):1)*(RD.rush>0?1.2:1);
const rdSplit=()=>rdN('split')&&RD.rng()<rdCap('split',.5,.5);
function rdRelicDmg(dmg){
  const g=rdN('gilded');return g?dmg*(1+Math.min(.4,.03*g*((RD.scrap/50)|0))):dmg;
}
// Blood Ledger: hits heal while it is open, a few times a second.
function rdLeech(){
  if(!(RD.leech>0)||RD.t<RD.leechAt)return;
  RD.leechAt=RD.t+.25;P.hp=Math.min(P.maxHp,P.hp+1.5*rdN('ledger'));
}
// Static Siphon, from the status ticks. At most 3 health a second per rank.
function rdSiphon(){
  const n=rdN('siphon');if(!n||RD.t<RD.sipAt||P.dead)return;
  RD.sipAt=RD.t+.33;P.hp=Math.min(P.maxHp,P.hp+n);
}
// From rdTick: what a hit on the player set off.
function rdRelicTick(){
  if(RD.ledgerHit){RD.ledgerHit=false;rdArea([P.p[0],P.p[1]+.2,P.p[2]],5,35*rdN('ledger'),'Blood Ledger',0xff4a6a)}
}
