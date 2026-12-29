/* ---------- Rift Descent events: one optional happening per biome, in a wing you have cleared or the market. Nothing is saved ---------- */
// Walk up to its marker and press a number to take it on. The doors stay open: leaving the room gives it up.
const RD_EVENTS={
  rival:{n:'Rival Pilot',col:0xff5a7a,d:'Another pilot, carrying two of your relics',w:'A relic'},
  courier:{n:'Courier',col:0x6ad0ff,d:'A loot carrier bolts. Reach it or shoot it down in 20 s',w:'90 scrap and a tonic'},
  wager:{n:'Wager',col:0x7fffd4,d:'One fight on your terms',w:'Two relics'},
  blackout:{n:'Blackout',col:0x8a6bff,d:'Fight in the dark. Only muzzle flashes and tells show',w:'A relic and 60 scrap'},
  tinker:{n:'Wandering Tinker',col:0x9be87a,d:'Moves a trait from one gun to another',w:''},
};
const RD_COURIERT=20,RD_TINKER=50;
Object.assign(RD_FOE,{
  rival:{n:'Rival Pilot',hp:520,sc:1.08,spd:6.4,elite:1,souls:20,scrap:40},
  courier:{n:'Courier',hp:240,sc:.9,spd:8.6},
});
const RD_EVWAVE={ // ground enemies only: a blade has to reach them
  melee:{cinder:['grunt','grunt','charger'],frost:['grunt','lancer','bulwark'],mire:['grunt','swarmer','swarmer','swarmer']},
  nohit:{cinder:['grunt','grunt','drone'],frost:['grunt','grunt','lancer'],mire:['grunt','swarmer','swarmer','swarmer']},
  blackout:{cinder:['grunt','grunt','charger'],frost:['grunt','grunt','lancer'],mire:['grunt','grunt','swarmer','swarmer']},
};

/* one per biome, three different kinds, kept on the node. From rdStart. */
function rdEventRoll(){
  const rand=rdGen('events'),kinds=rdShuffle(Object.keys(RD_EVENTS),rand);
  for(let bi=0;bi<RD.seq.length/RD_PER;bi++)RD.seq[bi*RD_PER+1+((rand()*3)|0)].ev={kind:kinds[bi],state:'open',at:null};
}
// A clear floor spot away from the doors, the counter and the start. Picked once and kept.
function rdEventSpot(){
  const R=rdRoomNow(),rand=rdGen('evspot:'+RD.room),keep=[R.start,R.stall,R.secret,...R.doors].filter(Boolean);
  NAV=NAVS[0];const me=navNear(R.start[0],R.start[1],0,0),comp=me>=0?NAV.comp[me]:0;
  for(let k=0;k<600;k++){const x=(rand()*2-1)*HALF,z=(rand()*2-1)*HALF;
    if(!rdIn(x,z,2,R)||keep.some(([a,b])=>hyp(x-a,z-b)<9)||hitsAt(1.2,2.6,x,.06,z))continue;
    const n=navNear(x,z,0,0);if(n<0||NAV.nY[n]>.3||comp&&NAV.comp[n]!==comp)continue;
    return [x,z]}
  return [R.start[0],R.start[1]];
}
const RD_EVPOST=new THREE.MeshLambertMaterial({color:0x56626e,emissive:0x10141a}),RD_EVMATS={};
const rdEvMat=k=>RD_EVMATS[k]||(RD_EVMATS[k]=new THREE.MeshBasicMaterial({color:RD_EVENTS[k].col}));
function rdEventMesh(kind){
  const g=new THREE.Group(),m=rdEvMat(kind),P_=RD_EVPOST,box=(w,h,d,x,y,z,mat)=>rdAdd(g,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  const ring=rdAdd(g,new THREE.RingGeometry(1.5,1.7,28),m,0,.05,0);ring.rotation.x=-Math.PI/2;
  if(kind==='tinker'){
    const sk=SHOOTERS[1]||SHOOTERS[0],man=makeHuman(sk,false,0,{kind:'rifle',rank:''});man.position.set(0,0,-.5);man.rotation.y=Math.PI;g.add(man);
    box(1.9,.14,.8,0,.95,.35,P_);for(const s of [-1,1])box(.14,.9,.6,s*.8,.45,.35,P_);
    for(const [r,x,z,n] of [[.16,-.55,.35,8],[.11,-.15,.5,6]])rdAdd(g,new THREE.TorusGeometry(r,.045,5,n),m,x,1.07,z).rotation.x=Math.PI/2;box(.45,.1,.14,.5,1.07,.35,m);
  }else{
    rdAdd(g,new THREE.CylinderGeometry(.09,.16,1.5,6),P_,0,.75,0);
    if(kind==='rival')for(const s of [-1,1]){box(.09,1.5,.04,0,1.9,0,m).rotation.z=s*.6;box(.4,.07,.08,s*.3,1.46,0,P_).rotation.z=s*.6}
    else if(kind==='courier'){box(.7,.55,.4,0,1.75,0,P_);box(.74,.14,.44,0,1.9,0,m);rdAdd(g,new THREE.TorusGeometry(.28,.04,5,14,Math.PI),m,0,2.02,0)}
    else if(kind==='wager'){box(1.5,.07,.07,0,1.6,0,P_).rotation.z=.16;for(const s of [-1,1])rdAdd(g,new THREE.OctahedronGeometry(.24),m,s*.7,1.3+s*.11,0)}
    else{rdAdd(g,new THREE.IcosahedronGeometry(.38),P_,0,1.95,0);rdAdd(g,new THREE.TorusGeometry(.6,.035,5,28),m,0,1.95,0)}
  }
  const tag=nameTag(RD_EVENTS[kind].n.toUpperCase(),RD_EVENTS[kind].col);tag.position.y=3.2;tag.scale.set(4,1,1);g.add(tag);
  return g;
}
// From rdRoom, and from rdOnward when a wing is finished.
function rdEventPlace(s){
  const ev=s.ev;if(!ev||ev.state!=='open'||RD.ev||s.k==='fight'&&!s.done)return;
  const [x,z]=ev.at||(ev.at=rdEventSpot()),g=rdEventMesh(ev.kind);g.position.set(x,0,z);scene.add(g);
  RD.ev={ev,g,x,z,rows:[{ev:ev.kind}],live:false,failed:false,t:0,due:null,wait:0,dark:null,dots:[],hint:0};
}
function rdEventUnmark(E){if(!E.g)return;scene.remove(E.g);freeGeo(E.g);E.g=null}
// From rdFreeRoom: the room is going, by a door, a restart or the end of the match.
function rdEventFree(){
  const E=RD.ev;RD.side=false;if(!E)return;RD.ev=null;
  rdEventDark(E,false);rdEventUnmark(E);
  if(E.ev.state==='live')E.ev.state='lost';
  if(RD.offer===E.rows){RD.offer=null;panel('')}
}
// For testing from the console: put any event in the room you stand in.
function rdEventForce(kind){
  const s=RD.seq[RD.room];if(!RD.on||!RD_EVENTS[kind]||RD.trap||RD.nest||RD.echo||RD.phase!=='doors')return false;
  rdFreeFoes();rdEventFree();s.ev={kind,state:'open',at:null};const done=s.done;s.done=true;rdEventPlace(s);s.done=done;return !!RD.ev;
}

/* the offer */
const rdGunList=()=>WEAP.map((w,i)=>i).filter(i=>!WEAP[i].melee&&!WEAP[i].gauntlet);
const rdPlainName=w=>w.plain?w.plain.name:w.rd?RDW[w.rd].n:w.name;
// A trait moves over. One already there goes back the other way, so nothing is lost.
const rdTinkerMoves=()=>rdGunList().flatMap(a=>rdGunList().filter(b=>a!==b&&WEAP[a].trait&&WEAP[b].trait!==WEAP[a].trait).map(b=>[a,b]));
function rdEventPanel(){
  const E=RD.ev,kind=E.ev.kind,K=RD_EVENTS[kind];
  const row=(i,n,d,side,no)=>`<div class="prow${no?' no':''}"><kbd>${i+1}</kbd><span><b>${n}</b><small>${d}</small></span>${side?`<small>${side}</small>`:''}</div>`;
  let html;
  if(kind==='tinker'){
    const moves=rdTinkerMoves();
    html=`<h4 class="phead">${K.n} · ${RD.scrap} scrap</h4>`+(moves.length?moves.map(([a,b],i)=>row(i,`${RD_TRAIT[WEAP[a].trait]} to ${esc(rdPlainName(WEAP[b]))}`,`from ${esc(rdPlainName(WEAP[a]))}${WEAP[b].trait?`, which takes ${RD_TRAIT[WEAP[b].trait]}`:''}`,RD_TINKER,RD.scrap<RD_TINKER)).join(''):'<small class="pnote">No trait to move. You need two guns and a trait.</small>');
  }else if(kind==='wager')html=`<h4 class="phead">${K.n}</h4>`+row(0,'No hit',`Clear the fight without taking damage. ${K.w}`)+row(1,'Melee only',`Guns and frags do nothing. ${K.w}`);
  else html=`<h4 class="phead">${K.n}</h4>`+row(0,'Take it on',`${K.d}<br>Reward: ${K.w}`);
  panel(html+'<small class="pnote">Walk away to leave it</small>');
}
function rdEventPick(n){
  const E=RD.ev;if(!E||RD.armT>0||RD.phase!=='doors'||E.ev.state!=='open')return;
  const kind=E.ev.kind;
  if(kind==='tinker'){
    const move=rdTinkerMoves()[n];if(!move)return;
    if(RD.scrap<RD_TINKER){tone(180,120,.12,.1,'square');return}
    const [a,b]=move.map(i=>WEAP[i]),t=a.trait,back=b.trait;
    RD.scrap-=RD_TINKER;rdMod(a,a.elem,back);rdMod(b,b.elem,t);buildAbil();
    E.ev.state='won';RD.offer=null;panel('');rdEventUnmark(E);banner(`${RD_TRAIT[t]} moved to ${rdPlainName(b)}`);tone(500,1300,.35,.16,'triangle');
    return;
  }
  if(n>(kind==='wager'?1:0))return;
  RD.offer=null;panel('');rdEventBegin(kind==='wager'?(n?'melee':'nohit'):kind);
}
function rdEventBegin(mode){
  const E=RD.ev,s=RD.seq[RD.room],kind=E.ev.kind;
  E.ev.state='live';E.live=true;E.mode=mode;E.wait=.6;rdEventUnmark(E);clearProjs();
  tone(300,900,.4,.18,'sawtooth');
  if(kind==='rival')rdRival();
  else if(kind==='courier'){rdCourier();E.t=RD_COURIERT}
  else{rdWave(RD_EVWAVE[mode][s.bio]);if(kind==='blackout')rdEventDark(E,true);banner(mode==='melee'?'Wager · melee only':mode==='nohit'?'Wager · take no hit':'Blackout')}
}

/* the darkness. Two lights of its own carry the muzzle flashes, and are gone with it. */
function rdEventDark(E,on){
  if(!on){
    const D=E.dark;if(!D)return;E.dark=null;
    scene.remove(D.mine);scene.remove(D.theirs);
    hemi.intensity=D.hemi;sun.intensity=D.sun;scene.fog.color.setHex(D.fog);scene.fog.near=D.near;scene.fog.far=D.far;sunM.visible=D.disc;paintSky(...TH.sky);
    return;
  }
  const D=E.dark={hemi:hemi.intensity,sun:sun.intensity,fog:scene.fog.color.getHex(),near:scene.fog.near,far:scene.fog.far,disc:sunM.visible,
    mine:new THREE.PointLight(0xffd8a0,0,30,1.5),theirs:new THREE.PointLight(0xff8a6a,0,24,1.5),shot:P.sprayT,mel:P.melT};
  scene.add(D.mine);scene.add(D.theirs);paintSky(0,0,0);sunM.visible=false;rdEventDarkTick(E,0);
}
function rdEventDarkTick(E,dt){
  const D=E.dark;
  hemi.intensity=.05;sun.intensity=0;scene.fog.color.setHex(0);scene.fog.near=6;scene.fog.far=38;
  D.mine.intensity=Math.max(0,D.mine.intensity-dt*14);D.theirs.intensity=Math.max(0,D.theirs.intensity-dt*9);
  if(P.sprayT!==D.shot||P.melT>D.mel+.01){D.mine.intensity=P.sprayT!==D.shot?2.4:1.2;const d=viewDir(),o=eyePos();D.mine.position.set(o[0]+d[0]*1.5,o[1]+d[1]*1.5,o[2]+d[2]*1.5)}
  D.shot=P.sprayT;D.mel=P.melT;
  for(const b of bots){if(!b.rd||!b.alive)continue;
    if(b.recoilT>.8){D.theirs.intensity=2.2;D.theirs.position.set(b.p[0]-Math.sin(b.yaw),b.p[1]+1.5,b.p[2]-Math.cos(b.yaw))}
    // name tags, status chips and lit eyes would give them away: only the tell's glow stays
    b.mesh.traverse(o=>{if(o.isSprite){if(o!==b.rd.glow)o.visible=false}else if(o.isMesh&&o.material.isMeshBasicMaterial)o.visible=false});
  }
}

/* the Rival: a pilot with a rifle, a dash and two of your relics, each turned into something it does to you */
function rdEventMan(type,name,sk,p,hp,rd){
  const F=RD_FOE[type],mesh=makeHuman(sk,false,1,{kind:'rifle',rank:''});mesh.add(nameTag(name,TEAMC[1]));
  const glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,1.3,-.35);glow.scale.setScalar(2.4);glow.visible=false;mesh.add(glow);
  const b=rdFoe(type,name,'rifle',sk,mesh,p,Math.round(hp),F.sc,{glow,...rd});
  mesh.scale.setScalar(F.sc);botSize(b);b.r=Math.min(b.r,.44);animateHuman(mesh,{reset:true},0);
  burst([p[0],p[1]+1.2,p[2]],0xbfe8ff,18,6,.5);
  return b;
}
function rdRival(){
  const rand=rdGen('rival:'+RD.room),mine=rdShuffle(RD_RELICS.filter(r=>rdN(r.id)),rand),kit=[...mine,...rdShuffle(RD_RELICS.filter(r=>!rdN(r.id)),rand)].slice(0,2);
  const b=rdEventMan('rival','Rival Pilot',SHOOTERS[2]||SHOOTERS[0],rdSpot(false),RD_FOE.rival.hp*(1+.35*RD.bi)*(1+.1*(RD.depth%4)),
    {ai:rdRivalAI,cut:rdRivalCut,kit:kit.map(r=>r.id),cd:1.5,dashCD:2.5,dash:0,dd:[0,0],guardCD:4,guard:0,power:1,ledger:0,vol:0,shots:0,burst:0,age:0,rush:0});
  const E=b.rd;E.last=b.hp;E.plate=E.kit.includes('plate')?b.hpMax*.25:0;
  E.gems=E.kit.map((id,i)=>rdAdd(b.mesh,new THREE.OctahedronGeometry(.14),rdEvMat(i?'courier':'rival'),i?.6:-.6,2.1,0));
  E.buckle=rdAdd(b.mesh,new THREE.IcosahedronGeometry(1.15,1),new THREE.MeshBasicMaterial({color:0x9fe8ff,wireframe:true}),0,1.1,0);E.buckle.visible=false;
  banner(`It carries ${kit.map(r=>r.n).join(' and ')}`);
}
// From rdHurt, after armor.
function rdRivalCut(b,dmg){
  const E=b.rd;if(E.guard>0){dmg*=.2;tone(700,500,.05,.07,'triangle')}
  const a=Math.min(E.plate,dmg);E.plate-=a;return dmg-a;
}
const rdRivalHas=(b,id)=>b.rd.kit.includes(id);
function rdRivalRing(b,r,dmg,col,follow){
  const p=[b.p[0],groundAt(b.p[0],b.p[2],b.p[1]+.6,.2),b.p[2]];
  rdWarn(p,r,.8,()=>{if(!follow||b.alive)rdBurstAt(p,r,dmg,b.alive?b:null,col)});
}
function rdRivalHit(b){
  const E=b.rd,X=RD.ev;if(!X||P.dead||RD.inv>0||P.prot>0)return;
  if(rdRivalHas(b,'cinder'))X.dots=[{n:3,dmg:2*E.dmg,t:.5,own:b}];
  if(rdRivalHas(b,'vial')){P.slowT=1.5;P.slowS=.35}
  if(rdRivalHas(b,'siphon')&&b.alive)b.hp=Math.min(b.hpMax,b.hp+b.hpMax*.02);
  if(rdRivalHas(b,'vulture'))E.rush=2;
}
function rdRivalShot(b){
  const E=b.rd,has=id=>rdRivalHas(b,id);E.shots++;
  let dmg=8*E.dmg*E.power;
  if(has('metro')&&E.shots%4===0)dmg*=1.7;
  if(has('gilded'))dmg*=1+Math.min(.5,E.age*.012);
  if(has('sight')&&!b.ground)dmg*=1.4;
  const fan=has('funnel')||has('prism')&&E.vol%3===2?[-.14,0,.14]:[0];if(fan.length>1)dmg*=.7;
  if(has('split')&&RD.rng()<.35)fan.push(.05);
  for(const a of fan){const q=rdShoot(b,[b.p[0]-Math.sin(b.yaw)*.7,b.p[1]+1.5,b.p[2]-Math.cos(b.yaw)*.7],a,dmg,'Rival rifle');q.w.onHit=()=>rdRivalHit(b)}
}
// Shared by the Rival and the Courier: push along the floor, then pose.
function rdEventMove(b,dt,wx,wz,sp,aim){
  const E=b.rd,wl=hyp(wx,wz);if(wl>1){wx/=wl;wz/=wl}
  if(b.susT>0){b.v[0]=0;b.v[2]=0}
  else if(E.dash>0){b.v[0]=E.dd[0]*17;b.v[2]=E.dd[1]*17}
  else if(b.ground&&b.stun<=0){b.v[0]+=(wx*sp-b.v[0])*Math.min(1,dt*8);b.v[2]+=(wz*sp-b.v[2])*Math.min(1,dt*8)}
  b.v[1]-=GRAV*dt;const r=moveEntity(b,dt);
  if(r.hx||r.hz){E.block=1.2;if((wx||wz)&&b.ground&&b.jumpCD<=0){b.v[1]=9;b.jumpCD=.5}}
  b.fireMark=1;b.yawT=b.yaw;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2]),fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:b.stun>0,dist:hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])},dt);
}
function rdRivalAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b),see=live&&rdSight(b),has=id=>rdRivalHas(b,id);
  let wx=0,wz=0;
  E.dash-=dt;E.guard-=dt;E.rush-=dt;E.ledger-=dt;
  if(busy){E.tell=E.burst=0;E.dash=0}
  else if(live){
    E.age+=dt;rdTurn(b,Math.atan2(-dx,-dz),7,dt);
    if(E.tell>0){E.tell-=adt;if(E.tell<=0){E.burst=3;E.shotT=0}}
    else if(E.burst>0){E.shotT-=adt;if(E.shotT<=0){rdRivalShot(b);E.burst--;E.shotT=.16;
      if(!E.burst){E.cd=1.2+RD.rng()*.9;E.vol++;E.power=1;if(has('coil')&&E.vol%3===0)rdRivalRing(b,5,14*E.dmg,0x7fe8ff,true)}}}
    else{E.cd-=adt;if(E.cd<=0&&see&&d<34){E.tell=.6;rdChime();if(has('sight')&&b.ground)b.v[1]=9}}
    b.strafeT-=dt;if(b.strafeT<=0){b.strafe=-b.strafe;b.strafeT=.8+RD.rng()*1.4}
    if(!see||d>18)[wx,wz]=rdGoto(b,dt,see,dx,dz,d);
    else{const f=d<9?-1:0;wx=dx/d*f-dz/d*b.strafe*.8;wz=dz/d*f+dx/d*b.strafe*.8}
    E.dashCD-=dt;
    if(E.dashCD<=0&&b.ground){E.dashCD=3.5+RD.rng()*2;E.dash=.22;E.dd=[-dz/d*b.strafe,dx/d*b.strafe];noise(.12,1800,.8,.2);if(has('anklet'))rdRivalRing(b,3,12*E.dmg,0xb27bff)}
    // the Buckle: a guard, then a harder volley
    if(has('buckle')){E.guardCD-=dt;if(E.guardCD<=0){E.guardCD=6;E.guard=.9;E.power=1.35}}
    if(has('ledger')&&b.hp<E.last&&E.ledger<=0){E.ledger=6;rdRivalRing(b,3.5,12*E.dmg,0xd81e3c,true)}
  }
  E.last=b.hp;
  const sp=RD_FOE.rival.spd*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45):1)*(E.rush>0?1.3:1)*(has('tape')?1.2:1);
  E.buckle.visible=E.guard>0;E.glow.visible=E.tell>0;E.gems.forEach((g,i)=>{g.rotation.y+=dt*3;g.position.y=2.1+Math.sin(E.age*3+i*3)*.08});
  rdEventMove(b,dt,wx,wz,sp,see?Math.atan2(P.p[1]-b.p[1]-.4,d):0);
}

/* the Courier: never attacks, only runs. A prop, so it drops nothing of its own and no omen or venom touches it. */
function rdCourier(){
  const b=rdEventMan('courier','Courier',SHOOTERS[3]||SHOOTERS[0],rdSpot(false),RD_FOE.courier.hp*(1+.35*RD.bi),{ai:rdCourierAI,prop:1,dash:0,dashCD:2,dd:[0,0],repath:0});
  const pack=new THREE.Group();b.mesh.add(pack);
  rdAdd(pack,new THREE.BoxGeometry(.6,.7,.4),RD_EVPOST,0,1.25,.38);rdAdd(pack,new THREE.BoxGeometry(.64,.16,.44),rdEvMat('courier'),0,1.45,.38);
  rdAdd(pack,new THREE.OctahedronGeometry(.2),rdEvMat('courier'),0,1.85,.38);
  banner(`Catch the Courier · ${RD_COURIERT} s`);
}
// The floor spot furthest from you that is not through you.
function rdCourierGoal(b){
  let best=null,most=-1e9;NAV=NAVS[0];const me=navNear(b.p[0],b.p[2],0,b.p[1]),comp=me>=0?NAV.comp[me]:0;
  for(let k=0;k<60;k++){const x=(RD.rng()*2-1)*HALF,z=(RD.rng()*2-1)*HALF;if(!rdIn(x,z,1.5))continue;
    const n=navNear(x,z,0,0);if(n<0||NAV.nY[n]>.3||comp&&NAV.comp[n]!==comp)continue;
    const away=hyp(x-P.p[0],z-P.p[2]),run=hyp(x-b.p[0],z-b.p[2]),toward=((x-b.p[0])*(P.p[0]-b.p[0])+(z-b.p[2])*(P.p[2]-b.p[2]))/((run||1)*(hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])||1));
    const score=away-run*.4-toward*14;if(score>most){most=score;best=[x,0,z]}}
  return best;
}
function rdCourierAI(b,dt){
  const E=b.rd,live=rdLive(),busy=b.stun>0||b.susT>0,d=hyp(P.p[0]-b.p[0],P.p[2]-b.p[2]);
  let wx=0,wz=0;E.dash-=dt;E.dashCD-=dt;E.repath-=dt;
  if(live&&!busy){
    if(E.repath<=0||!b.goal||hyp(b.goal[0]-b.p[0],b.goal[2]-b.p[2])<3){E.repath=2;b.goal=rdCourierGoal(b);b.path=null}
    NAV=NAVS[0];if(b.goal)[wx,wz]=followPath(b,dt);
    if(d<6&&E.dashCD<=0&&b.ground&&(wx||wz)){const l=hyp(wx,wz);E.dashCD=4;E.dash=.25;E.dd=[wx/l,wz/l];noise(.12,1800,.8,.2)}
    if(wx||wz)rdTurn(b,Math.atan2(-wx,-wz),10,dt);
  }
  E.glow.visible=false;
  rdEventMove(b,dt,wx,wz,RD_FOE.courier.spd*(b.slowT>0?1-(b.slowS||.45):1),0);
}

/* hooks */
// From rdHurt: in a melee-only wager nothing else bites. A parried bolt is a blade's work too.
function rdEventBlocks(tag,wname){
  const E=RD.ev;if(!E||!E.live||E.mode!=='melee'||tag==='melee'||tag==='back'||tag==='auto'||wname==='Parried bolt'||wname==='Light wave')return false;
  if(RD.t>E.hint){E.hint=RD.t+2.5;banner('Melee only')}
  return true;
}
// From rdPlate, so every real hit passes here.
function rdEventHurt(dmg){const E=RD.ev;if(dmg>0&&E&&E.live&&E.mode==='nohit'&&!E.failed){E.failed=true;banner('Wager lost');tone(400,120,.4,.18,'sawtooth')}}
const rdEventHud=()=>{const E=RD.ev;if(!E||!E.live)return '';
  return `<span><b>${E.mode==='courier'?`Courier ${Math.ceil(E.t)} s`:E.mode==='nohit'?E.failed?'Wager lost':'Wager · no hit':E.mode==='melee'?'Wager · melee only':RD_EVENTS[E.ev.kind].n}</b></span>`};
// The line under the title of the Descent map.
function rdEventMapLine(nodes){
  const i=nodes.findIndex(s=>s.ev);if(i<0)return null;
  const ev=nodes[i].ev,where=['Hub','Wing A','Wing B','Market'][i];
  const t=ev.state==='won'?'done':ev.state==='lost'?'missed':ev.state==='live'?'on now':nodes[i].k==='fight'&&!nodes[i].done?'after the clear':'waiting';
  return {i,text:`Event: ${RD_EVENTS[ev.kind].n} · ${where} · ${t}`,col:'#'+(ev.state==='open'||ev.state==='live'?RD_EVENTS[ev.kind].col:0x8b9bb4).toString(16).padStart(6,'0')};
}

/* the end of it */
function rdEventEnd(E,won){
  E.live=false;E.ev.state=won?'won':'lost';E.dots=[];rdEventDark(E,false);
  if(!won)return;
  const kind=E.ev.kind;tone(400,1200,.35,.16,'triangle');
  if(kind==='courier'){RD.scrap+=90;RD.tonic=Math.min(RD_TONICS+1,RD.tonic+1);banner('Courier caught · 90 scrap and a tonic');return}
  if(kind==='blackout')RD.scrap+=60;
  E.due=kind;banner(kind==='rival'?'Rival beaten · take a relic':kind==='wager'?'Wager won · two relics':'Lights up · 60 scrap and a relic');
}
// From rdTick.
function rdEventTick(dt){
  const E=RD.ev;if(!E)return;
  if(E.g){
    E.g.children[0].rotation.z+=dt*.6;
    const near=RD.phase==='doors'&&E.ev.state==='open'&&hyp(P.p[0]-E.x,P.p[2]-E.z)<2.6&&P.p[1]<2,mine=RD.offer===E.rows;
    if(near&&!RD.offer){RD.offer=E.rows;RD.armT=.6;rdEventPanel()}
    else if(!near&&mine){RD.offer=null;panel('')}
    return;
  }
  if(E.live){
    for(const o of E.dots){o.t-=dt;if(o.t<=0){o.t=.5;o.n--;damagePlayer(o.dmg,o.own.alive?o.own:null)}}
    E.dots=E.dots.filter(o=>o.n>0);
    if(E.dark)rdEventDarkTick(E,dt);
    rdFeed();
    if(E.mode==='courier'){
      const b=bots.find(o=>o.rd&&o.rd.type==='courier');E.t-=dt;
      const reach=b&&b.alive&&hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])<1.8&&Math.abs(P.p[1]-b.p[1])<2.2;
      if(reach){b.alive=false;b.dyingT=.4;burst([b.p[0],b.p[1]+1.3,b.p[2]],0x6ad0ff,24,7,.6)}
      if(!b||!b.alive){rdEventEnd(E,true);return}
      if(E.t<=0){burst([b.p[0],b.p[1]+1.3,b.p[2]],0x6ad0ff,20,5,.5);b.alive=false;b.dyingT=0;b.mesh.visible=false;rdEventEnd(E,false);banner('The Courier got away')}
      return;
    }
    if(RD.queue.length||bots.some(b=>b.rd&&b.alive)){E.wait=.6;return}
    E.wait-=dt;if(E.wait<=0){const won=!E.failed;rdEventEnd(E,won);clearProjs();if(!won)banner('Cleared · the wager was lost')}
    return;
  }
  // A reward waits for any other choice on screen to be made first.
  if(E.due&&RD.phase==='doors'&&(!RD.offer||RD.offer===RD.stock)){
    const kind=E.due;E.due=null;rdOffer('event:');RD.side=true;
    if(kind==='wager'){RD.picks=Math.min(RD.offer.length,2*RD.picks);rdRelicPanel()}
  }
}
