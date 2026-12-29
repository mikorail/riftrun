/* ---------- Rift Descent Neon: bouncing discs, Pulse Striker, Null Jammer, Prism Walker and the Signal Tyrant ---------- */
const _rdn=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
const RD_CHASSIS=_rdn(0x39345e,0x100c22),RD_PLASTIC=_rdn(0x7d77a8,0x1a1630),RD_PINKM=_rdn(RD_PINK,0x8a1070),RD_CYANM=_rdn(RD_CYAN,0x0c7890),
  RD_NULLSHELL=new THREE.MeshBasicMaterial({color:0x9fb8ff,wireframe:true}),
  RD_LASER=new THREE.MeshBasicMaterial({color:0xff2a6a,transparent:true,opacity:.85,depthWrite:false}),
  RD_CURTAIN=new THREE.MeshBasicMaterial({color:0xff2bd6,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});

/* discs: gold, so they can be parried, and they bounce off walls a few times first */
PROJ.rdisc={sp:19,hit:1,s:[.4,.4,.1],c:RD_GOLD,n:'Rift disc'};
{const a=new THREE.CylinderGeometry(.34,.34,.07,14),b=new THREE.TorusGeometry(.34,.05,6,18),m=new THREE.Matrix4().makeRotationX(Math.PI/2);
  const geo=mergeGeos([{geo:a,col:RD_GOLD},{geo:b,mat:m,col:0xfff0a0}]);a.dispose();b.dispose();geo.userData.shared=true;_projGeos.rdisc={sGeo:null,gGeo:geo}}
function rdDisc(b,o,ang,dmg,name,ric){
  const q=[P.p[0]-o[0],P.p[1]+1.1-o[1],P.p[2]-o[2]],L=hyp(...q)||1,c=Math.cos(ang),s=Math.sin(ang);
  const d=launch('rdisc',b,o,[(q[0]*c-q[2]*s)/L,q[1]/L,(q[0]*s+q[2]*c)/L],{dmg,t:40,name});d.ric=ric;b.recoilT=1;tone(700,1100,.14,.09,'triangle');
  return d;
}
// From updateProjs, when a disc meets a wall or the floor: turn it off the face it is closest to and moving into.
function rdRicochet(q,box){
  let axis=0,near=1e9;
  for(let a=0;a<3;a++){const gap=Math.abs(q.p[a]-(q.v[a]>0?box.min[a]:box.max[a]));if(q.v[a]&&gap<near){near=gap;axis=a}}
  q.v[axis]*=-1;q.p[axis]+=Math.sign(q.v[axis])*.06;q.ric--;burst(q.p,RD_CYAN,4,3,.2);tone(1300,900,.06,.05,'square');
}

/* Pulse Striker: a skirmisher. One disc at you, and every other throw a second one off the side. */
function rdStrikerAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],dy=P.p[1]-b.p[1],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b);
  let wx=0,wz=0;const see=live&&rdSight(b);
  if(busy)E.tell=0;
  else if(live){
    rdTurn(b,face,7,dt);b.strafeT-=dt;if(b.strafeT<=0){b.strafe=-b.strafe;b.strafeT=.7+RD.rng()}
    if(E.tell>0){E.tell-=adt;if(E.tell<=0){const o=[b.p[0]-Math.sin(b.yaw)*.7,b.p[1]+1.4,b.p[2]-Math.cos(b.yaw)*.7];
      rdDisc(b,o,0,11*E.dmg,'Pulse disc',2);if(++E.n%2===0)rdDisc(b,o,.45*b.strafe,11*E.dmg,'Pulse disc',2);E.cd=2+RD.rng();E.rest=.8}}
    else{E.cd-=adt;E.rest-=adt;if(E.cd<=0&&see&&d<30){E.tell=.6;rdChime()}}
    if(!see||d>17)[wx,wz]=rdGoto(b,dt,see,dx,dz,d);
    else if(!(E.rest>0||E.tell>0)){const f=d<9?-1:0;wx=dx/d*f-dz/d*b.strafe;wz=dz/d*f+dx/d*b.strafe}
  }
  rdDrive(b,dt,wx,wz,8);E.glow.visible=E.tell>0;
  rdNeonPose(b,dt,see?Math.atan2(dy-.4,d):0,busy,d);
}
function rdNeonPose(b,dt,aim,busy,d){
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2]),fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:busy,dist:d},dt);
}

/* Null Jammer: shields the allies round it, and throws an EMP ring that silences grapple and frag. Jump it or dash through it. */
const RD_NULLR=12,RD_EMPR=11,RD_NULLCUT=.25;
function rdJammerAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b);
  let wx=0,wz=0;const see=live&&rdSight(b);
  if(live&&!busy){
    for(const o of bots)if(o!==b&&o.alive&&o.rd&&!o.boss&&!o.rd.prop&&o.rd.type!=='jammer'&&hyp(o.p[0]-b.p[0],o.p[2]-b.p[2])<RD_NULLR)o.rd.nullT=RD.t+.25;
    rdTurn(b,Math.atan2(-dx,-dz),5,dt);E.cd-=adt;E.rest-=adt;
    if(E.cd<=0&&see&&d<RD_EMPR&&Math.abs(P.p[1]-b.p[1])<2){E.cd=5+RD.rng()*2;E.rest=1;const p=[b.p[0],b.p[1],b.p[2]];tone(200,900,.9,.14,'sawtooth');
      rdWarn(p,2.4,.9,()=>{if(b.alive)rdEmpRing(b,p,8*E.dmg)})}
    if(!(E.rest>0)){if(!see||d>16)[wx,wz]=rdGoto(b,dt,see,dx,dz,d);else if(d<8){wx=-dx/d;wz=-dz/d}}
  }
  rdDrive(b,dt,wx,wz,8);E.dish.rotation.z+=dt*3;
  rdNeonPose(b,dt,0,busy,d);
}
function rdEmpRing(b,p,dmg){
  const g=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,48),RD_CYANM);g.rotation.x=Math.PI/2;g.position.set(p[0],p[1]+.35,p[2]);scene.add(g);
  let r=1,hit=false;noise(.4,1600,.6,.4);
  RD.fx.push({k:'emp',g,t:.75,run(dt){
    const was=r;r=Math.min(RD_EMPR,r+dt*16);g.scale.setScalar(r);
    const d=hyp(P.p[0]-p[0],P.p[2]-p[2]);
    if(hit||P.dead||RD.inv>0||d<was-.4||d>r+.4||P.p[1]-p[1]>.8||P.p[1]-p[1]<-2)return;
    hit=true;damagePlayer(dmg,b.alive?b:null);silencePlayer(3);
  }});
}
// From rdTick, through rdNeonTick: the shell on anything a Jammer is covering.
function rdShellTick(){
  for(const b of bots){const E=b.rd;if(!E)continue;const on=b.alive&&RD.t<E.nullT;
    if(on&&!E.shell){E.shell=new THREE.Mesh(new THREE.IcosahedronGeometry(1.2,1),RD_NULLSHELL);E.shell.position.y=1.05;b.mesh.add(E.shell)}
    if(E.shell)E.shell.visible=on}
}

/* Prism Walker: a tripod that draws a laser across you. A thin line shows where the sweep starts. Jump it or dash through it. */
const RD_SWEEP=1.9,RD_SWEEPT=1.3,RD_BEAMR=26;
function rdWalkerMesh(){
  const g=new THREE.Group();
  for(let i=0;i<3;i++){const a=i*2.094+Math.PI/3,leg=rdAdd(g,new THREE.CylinderGeometry(.09,.05,1.7,6),RD_PLASTIC,Math.sin(a)*.55,.75,Math.cos(a)*.55);leg.rotation.set(-Math.cos(a)*.6,0,Math.sin(a)*.6)}
  rdAdd(g,new THREE.CylinderGeometry(.34,.5,.5,3),RD_CHASSIS,0,1.5,0);
  rdAdd(g,new THREE.OctahedronGeometry(.55),RD_CYANM,0,2.15,0).scale.set(.85,1.15,.85);
  rdAdd(g,new THREE.CylinderGeometry(.1,.14,.7,8),RD_CHASSIS,0,.95,-.3);
  rdAdd(g,new THREE.SphereGeometry(.16,8,6),RD_PINKM,0,.9,-.66);
  const beam=rdAdd(g,new THREE.BoxGeometry(.2,.2,1),RD_LASER,0,.8,0);beam.castShadow=false;beam.visible=false;g.userData.beam=beam;
  return g;
}
function rdWalkerAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b),beam=b.mesh.userData.beam;
  let wx=0,wz=0;const see=live&&rdSight(b);
  if(busy){E.tell=E.sweep=0}
  else if(live){
    if(E.warn>0){E.warn-=adt;if(E.warn<=0){E.sweep=RD_SWEEPT;E.hit=false;noise(RD_SWEEPT,2600,2,.14)}}
    else if(E.sweep>0){E.sweep-=adt;b.yaw+=E.side*RD_SWEEP/RD_SWEEPT*adt;if(E.sweep<=0){E.sweep=0;E.cd=2.6+RD.rng()}}
    else{E.cd-=adt;
      if(E.cd<=0&&see&&d<20&&Math.abs(P.p[1]-b.p[1])<2){E.side=RD.rng()<.5?-1:1;b.yaw=face-E.side*RD_SWEEP/2;E.warn=.8;tone(300,1500,.8,.12,'sine')}
      else{rdTurn(b,face,3,dt);if(!see||d>14)[wx,wz]=rdGoto(b,dt,see,dx,dz,d)}}
  }
  if(!(E.warn>0||E.sweep>0))rdDrive(b,dt,wx,wz,6);else rdDrive(b,dt,0,0,12);
  const on=(E.warn>0||E.sweep>0)&&!busy;beam.visible=on;
  if(on){
    const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw),y=b.p[1]+.8*b.sc,w=rayWorld([b.p[0],y,b.p[2]],[fx,0,fz],RD_BEAMR),len=w?w.t:RD_BEAMR,thin=E.warn>0?.25:1;
    beam.position.z=-len/b.sc/2;beam.scale.set(thin,thin,len/b.sc);
    const k=clamp((P.p[0]-b.p[0])*fx+(P.p[2]-b.p[2])*fz,0,len);
    if(E.sweep>0&&!E.hit&&live&&RD.inv<=0&&P.p[1]-b.p[1]<.95&&P.p[1]-b.p[1]>-1.2&&hyp(P.p[0]-b.p[0]-fx*k,P.p[2]-b.p[2]-fz*k)<.6){E.hit=true;damagePlayer(16*E.dmg,b)}
  }
}
function rdWalkerDie(b){b.mesh.userData.beam.visible=false;b.mesh.rotation.x=Math.max(-1.3,b.mesh.rotation.x-.06)}

Object.assign(RD_FOE,{
  striker:{n:'Pulse Striker',kind:'rifle',gear:'',body:'soldier',hp:85,sc:1,spd:5.6,ai:rdStrikerAI,dress(m,rd){
    rd.n=0;rd.rest=0;
    for(const s of [-1,1]){const t=rdAdd(m,new THREE.TorusGeometry(.26,.05,6,16),RD_PINKM,s*.5,1.25,-.05);t.rotation.y=Math.PI/2}
    rdAdd(m,new THREE.BoxGeometry(.36,.08,.1),RD_CYANM,0,1.72,-.22)}},
  jammer:{n:'Null Jammer',kind:'demo',gear:'',body:'heavy',hp:120,sc:1.1,spd:4,ai:rdJammerAI,dress(m,rd){
    const dish=new THREE.Group();dish.position.set(0,2.35,.25);m.add(dish);
    rdAdd(dish,new THREE.TorusGeometry(.42,.05,6,20),RD_CYANM,0,0,0);rdAdd(dish,new THREE.BoxGeometry(.84,.06,.06),RD_CYANM,0,0,0);rdAdd(dish,new THREE.SphereGeometry(.12,8,6),RD_PINKM,0,0,0);
    rdAdd(m,new THREE.BoxGeometry(.6,.8,.35),RD_CHASSIS,0,1.3,.4);rd.dish=dish}},
  walker:{n:'Prism Walker',kind:'heavy',body:'heavy',hp:200,sc:1.15,spd:2.8,elite:1,build:rdWalkerMesh,ai:rdWalkerAI,dress(m,rd){
    rd.sweep=0;rd.warn=0;rd.die=rdWalkerDie;const tag=m.children.find(c=>c.isSprite);if(tag)tag.position.y=3.2}},
});

/* the lights. rdEventDark does the work, so the blackout looks like the event of the same name. */
const RD_NEON={dark:null};
const rdNeonFree=()=>rdEventDark(RD_NEON,false);

/* Signal Tyrant: a walking broadcast mast with a screen for a face and a two-bladed glaive.
   Phase 1 discs and glaive rush. Phase 2 kills the lights until two parries. Phase 3 laser walls and teleport slashes. */
const RD_PARRIES=2;
function rdTyrantMesh(){
  const g=new THREE.Group();
  for(const s of [-1,1]){rdAdd(g,new THREE.BoxGeometry(.36,1.7,.45),RD_CHASSIS,s*.5,.95,0);rdAdd(g,new THREE.BoxGeometry(.6,.3,1),RD_PLASTIC,s*.5,.15,-.15);rdAdd(g,new THREE.ConeGeometry(.45,1.1,4),RD_PLASTIC,s*1.15,3.75,0).rotation.z=-s*1.9}
  rdAdd(g,new THREE.CylinderGeometry(.95,.45,1.8,6),RD_CHASSIS,0,2.75,0);
  rdAdd(g,new THREE.TorusGeometry(.32,.07,6,18),RD_PINKM,0,3,-.82);
  // the screen, and one wide eye on it
  rdAdd(g,new THREE.BoxGeometry(1.5,1.05,.4),RD_PLASTIC,0,4.35,0);rdAdd(g,new THREE.BoxGeometry(1.28,.84,.06),RD_CHASSIS,0,4.35,-.22);
  rdAdd(g,new THREE.BoxGeometry(.8,.14,.05),RD_CYANM,0,4.4,-.27);rdAdd(g,new THREE.BoxGeometry(.2,.3,.05),RD_CYANM,0,4.4,-.27);
  for(const [x,h] of [[-.5,.9],[0,1.5],[.5,.7]]){rdAdd(g,new THREE.CylinderGeometry(.03,.05,h,5),RD_PLASTIC,x,4.85+h/2,0);rdAdd(g,new THREE.SphereGeometry(.1,6,5),RD_PINKM,x,4.9+h,0)}
  const arm=new THREE.Group();arm.position.set(1.35,3.2,0);g.add(arm);
  rdAdd(arm,new THREE.CylinderGeometry(.08,.08,4.2,6),RD_PLASTIC,0,-.3,0);
  for(const s of [-1,1]){const blade=rdAdd(arm,new THREE.ConeGeometry(.34,1.3,4),s>0?RD_PINKM:RD_CYANM,0,-.3+s*2.55,0);blade.scale.z=.18;if(s<0)blade.rotation.x=Math.PI}
  const glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,3.4,-1.2);glow.scale.setScalar(4.2);glow.visible=false;g.add(glow);
  const ring=rdAdd(g,new THREE.RingGeometry(1,4.6,20,1,Math.PI/2-1.05,2.1),RD_MARK,0,.2,0);ring.rotation.x=-Math.PI/2;ring.visible=false;
  g.userData={arm,glow,ring};return g;
}
function rdTyrant(){
  return rdBossMake('tyrant','Signal Tyrant',rdTyrantMesh(),[0,.06,-8],3700,2.4,1.1,4.8,{ai:rdTyrantAI,die:rdTyrantDie,cut:rdTyrantCut,dark:false,lit:false,n:0,need:0,hits:0,vec:[0,0,0],badgeY:6.6});
}
// Nothing hurts it in the dark: only parries bring the lights back.
const rdTyrantCut=(b,dmg)=>b.rd.dark?0:dmg;
// A clear place about r from the player: at ground level, or level with them.
function rdTyrantSpot(r,level){
  const from=Math.atan2(-P.p[0],-P.p[2]);
  for(const k of [r,r*.7,r*1.4])for(let i=0;i<11;i++){
    const a=from+(i?Math.ceil(i/2)*.57*(i%2?1:-1):0),x=P.p[0]+Math.sin(a)*k,z=P.p[2]+Math.cos(a)*k,y=level?groundAt(x,z,P.p[1]+1,.5):0;
    if(rdIn(x,z,1.5)&&!hitsAt(1.2,4.6,x,y+.06,z)&&(!level||Math.abs(y-P.p[1])<2.5)&&los([x,y+2.5,z],[P.p[0],P.p[1]+1.2,P.p[2]]))return [x,y+.06,z];
  }
  return level?rdTyrantSpot(r,false):[0,.06,0]; // no room on the player's level: take the floor, never their own spot
}
function rdBlink(b,p){
  burst([b.p[0],b.p[1]+2,b.p[2]],RD_CYAN,18,7,.4);b.p=p.slice();b.v=[0,0,0];
  burst([b.p[0],b.p[1]+2,b.p[2]],RD_PINK,18,7,.4);tone(1700,400,.2,.12,'triangle');
  b.yaw=Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);
}
const rdFaceP=b=>Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);
function rdTyrantLights(b,on){
  const E=b.rd;E.dark=!on;
  if(!on){releaseGrapple();rdEventDark(RD_NEON,true);tone(900,60,.9,.3,'sawtooth');return}
  rdNeonFree();tone(100,900,.7,.25,'triangle');P.silT=0;
}
function rdTyrantPhase(b,ph){
  const E=b.rd;E.ph=ph;E.act='';E.tell=E.lunge=0;E.open=0;E.cd=1.6;E.n=0;clearProjs();P.shake=Math.max(P.shake,.4);tone(1500,150,.9,.25,'sawtooth');
  if(ph===2){E.lit=true;E.need=RD_PARRIES;rdTyrantLights(b,false);banner(`Blackout · parry it ${RD_PARRIES} times (${kb('KeyZ').replace(/<\/?kbd>/g,'')})`)}
  else{if(E.dark)rdTyrantLights(b,true);banner('Jump the laser walls · parry the slashes')}
}
// A wall of light that crosses the arena. Jump it, dash through it, or be up on a deck.
function rdLaserWall(b,axis,side){
  const g=new THREE.Group();
  for(const y of [.35,.8])rdAdd(g,new THREE.BoxGeometry(84,.1,.1),RD_LASER,0,y,0).castShadow=false;
  rdAdd(g,new THREE.PlaneGeometry(84,1.05),RD_CURTAIN,0,.53,0).castShadow=false;
  if(axis===0)g.rotation.y=Math.PI/2;
  let at=side*34,wait=1,hit=false;g.position.setComponent(axis,at);scene.add(g);tone(500,1700,1,.14,'sawtooth');
  RD.fx.push({k:'wall',g,t:1+68/12,run(dt){
    if(wait>0){wait-=dt;return}
    const was=at;at-=side*12*dt;g.position.setComponent(axis,at);
    const p=P.p[axis===0?0:2];
    if(!hit&&!P.dead&&RD.inv<=0&&P.p[1]<1.05&&p>Math.min(at,was)-.4&&p<Math.max(at,was)+.4){hit=true;damagePlayer(18*rdBossDmg(),b.alive?b:null)}
  }});
}
// Glaive up, a gold tell, then a straight rush.
function rdRushTell(b,t){const E=b.rd;E.act='aim';E.tell=t;rdChime()}
function rdTyrantParried(b,fill){P.hp=Math.min(P.maxHp,P.hp+8);rdFill(b,fill);rdParried()}
// In the dark it lunges straight through cover, so there is no spot where the two parries can't happen.
function rdTyrantDark(b,dt){
  const E=b.rd;E.open=0;E.bar=0;P.silT=Math.max(P.silT,.2); // silenced: no grapple, no frag
  if(E.act==='lunge'){
    E.lunge-=dt;for(let a=0;a<3;a++)b.p[a]+=E.vec[a]*dt;
    const d=hyp(P.p[0]-b.p[0],P.p[1]-b.p[1],P.p[2]-b.p[2]);
    if(!E.hit&&d<3.4&&(RD.parryT>0||RD.blockT>0)){
      E.hit=true;E.act='';E.lunge=0;E.cd=1.2;rdTyrantParried(b,0);burst([b.p[0],b.p[1]+2,b.p[2]],0xffffff,30,11,.6);
      if(--E.need>0){banner(`Parry ${E.need} more`);return}
      rdTyrantLights(b,true);rdBlink(b,rdTyrantSpot(8,false));E.open=3;E.cd=1.4;banner('Lights up · hit it now');return}
    if(!E.hit&&d<1.9){E.hit=true;if(RD.inv<=0){damagePlayer(20*rdBossDmg(),b);P.v[0]+=E.vec[0]*.4;P.v[2]+=E.vec[2]*.4;P.v[1]+=4;P.shake=Math.max(P.shake,.4)}}
    if(E.lunge<=0){E.act='';E.lunge=0;E.cd=1}
    return;
  }
  rdTurn(b,rdFaceP(b),10,dt);
  if(E.act==='aim'){E.tell-=dt;if(E.tell<=0){E.tell=0;E.act='lunge';E.hit=false;const v=[P.p[0]-b.p[0],P.p[1]-b.p[1]+.1,P.p[2]-b.p[2]],L=hyp(...v)||1;E.vec=v.map(n=>n/L*22);E.lunge=(L+3)/22;noise(.3,1400,.7,.4)}}
  else{E.cd-=dt;if(E.cd<=0){rdBlink(b,rdTyrantSpot(10,true));rdRushTell(b,.75+RD.rng()*.35);tone(1800,2600,.5,.14,'square')}}
}
function rdTyrantAI(b,dt){
  const E=b.rd,u=b.mesh.userData,live=rdLive(),k=E.k||1;
  if(rdPhaseDue(b))rdTyrantPhase(b,E.ph+1);
  if(RD_NEON.dark)rdEventDarkTick(RD_NEON,dt);
  const dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b),mult=rdBossDmg(),slow=b.slowT>0?.75:1;
  let arm=.15,walk=false;
  if(E.dark){if(live&&!busy)rdTyrantDark(b,dt);else{E.act='';E.tell=E.lunge=0;E.cd=Math.max(E.cd,.6)}}
  else if(E.open>0){E.open-=dt}
  else if(live&&!busy){
    if(E.act==='aim'){rdTurn(b,face,5,dt);E.tell-=adt;arm=-1;if(E.tell<=0){E.tell=0;E.act='rush';E.lunge=1.3;E.hit=false;E.dir=[-Math.sin(b.yaw),-Math.cos(b.yaw)];noise(.5,500,.7,.45)}}
    else if(E.act==='rush'){
      E.lunge-=dt;arm=1.5;walk=true;
      for(let i=0;i<4&&E.act==='rush';i++){
        if(rdStep(b,E.dir[0]*22*slow*dt/4,E.dir[1]*22*slow*dt/4))E.lunge=0;
        const lx=P.p[0]-b.p[0],lz=P.p[2]-b.p[2],ld=hyp(lx,lz);
        if(!E.hit&&Math.abs(P.p[1]-b.p[1])<3){
          if((RD.parryT>0||RD.blockT>0)&&ld<3.2*k){E.hit=true;E.lunge=0;rdTyrantParried(b,120)}
          else if(ld<2*k&&RD.inv<=0){E.hit=true;damagePlayer(26*mult,b);P.v[0]+=E.dir[0]*14;P.v[2]+=E.dir[1]*14;P.v[1]+=5}
        }
        if(E.lunge<=0&&E.act==='rush'){E.lunge=0;E.act='rest';E.t=1.2}
      }
    }
    else if(E.act==='disc'){rdTurn(b,face,4,dt);E.tell-=adt;arm=1.1;if(E.tell<=0){E.tell=0;
      const o=[b.p[0]-Math.sin(b.yaw)*1.6*k,b.p[1]+2.6*k,b.p[2]-Math.cos(b.yaw)*1.6*k];
      for(const a of [-.32,0,.32])rdDisc(b,o,a,10*mult,'Tyrant disc',3);
      if(E.lit&&E.ph===2&&!E.again){E.again=true;E.act='disc';E.tell=.55;rdChime()}else{E.again=false;E.act='rest';E.t=1}}}
    else if(E.act==='slash'){
      arm=-1.2+Math.max(0,.55-E.tell)*1.4;E.tell-=adt;rdTurn(b,face,3,dt);
      if(E.tell<=0){E.tell=0;E.act='next';E.t=.35;E.swung=.25;noise(.3,900,.8,.4);
        const front=(-Math.sin(b.yaw)*dx-Math.cos(b.yaw)*dz)/d;
        if(!P.dead&&d<4.6*k&&front>.45&&Math.abs(P.p[1]-b.p[1])<3){
          if(RD.parryT>0||RD.blockT>0)rdTyrantParried(b,110);
          else if(RD.inv<=0){damagePlayer(22*mult,b);P.v[0]+=dx/d*9;P.v[2]+=dz/d*9;P.v[1]+=4;P.shake=Math.max(P.shake,.35)}}}
    }
    else if(E.act==='next'){E.t-=adt;if(E.t<=0){
      if(--E.hits>0){rdBlink(b,rdTyrantSpot(3.4*k,true));E.act='slash';E.tell=.55;rdChime()}
      else{rdBlink(b,rdTyrantSpot(11,false));E.act='rest';E.t=2.2}}}
    else if(E.act==='rest'){rdTurn(b,face,2,dt);E.t-=adt;if(E.t<=0){E.act='';E.cd=.6}}
    else{
      // back to the floor after a slash up on a deck
      if(b.p[1]>.1)rdBlink(b,rdTyrantSpot(11,false));
      rdTurn(b,face,3,dt);E.cd-=adt;
      if(E.cd<=0){
        const low=P.p[1]<1.8;
        if(E.ph===3){
          const step=E.n++%3;
          if(step===0){rdLaserWall(b,RD.rng()<.5?0:2,RD.rng()<.5?-1:1);E.act='rest';E.t=2.2}
          else if(step===1){E.hits=3;rdBlink(b,rdTyrantSpot(3.4*k,true));E.act='slash';E.tell=.65;rdChime()}
          else{E.act='disc';E.tell=.6;rdChime()}
        }else if(low&&d<28&&RD.rng()<.5&&los([b.p[0],1.5,b.p[2]],[P.p[0],P.p[1]+1,P.p[2]]))rdRushTell(b,.7);
        else{E.act='disc';E.tell=.65;rdChime()}
      }
      else if(d>12*k){const sp=3.6*rdEspd(E)*slow*dt;walk=!rdStep(b,dx/d*sp,dz/d*sp)}
    }
  }else if(busy){E.tell=E.lunge=0;E.act=''}
  E.swung-=dt;if(E.swung>0)arm=1.6;
  b.yawT=b.yaw;b.fireMark=1;
  u.arm.rotation.x+=(arm-u.arm.rotation.x)*Math.min(1,dt*14);
  u.glow.visible=E.tell>0||E.lunge>0;u.ring.visible=E.act==='slash';
  b.mesh.position.set(b.p[0],b.p[1]+(walk?Math.abs(Math.sin(RD.t*7))*.1:0),b.p[2]);
  b.mesh.rotation.set(E.open>0?-.3:0,b.yaw,0,'YXZ');
}
function rdTyrantDie(b,dt){
  if(!b.rd.ended){b.rd.dark=false;rdNeonFree()}
  rdWardenDie(b,dt);
}
RD_BOSSES.tyrant=rdTyrant;
