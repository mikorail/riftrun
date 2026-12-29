/* ---------- Rift Descent: Slag Lobber, Vent Drone, their hazards, and gun elements and traits ---------- */
Object.assign(RD_FOE,{
  lobber:{n:'Slag Lobber',kind:'demo',gear:'demo',body:'heavy',hp:110,sc:1.1,spd:3.6,ai:rdLobberAI},
  drone:{n:'Vent Drone',kind:'rifle',body:'soldier',hp:45,sc:.9,spd:6,fly:1,build:rdDroneMesh,ai:rdDroneAI},
});
const RD_HULL=new THREE.MeshLambertMaterial({color:0x4a4f55,emissive:0x101214}),RD_EYE=new THREE.MeshBasicMaterial({color:0xff4a3a}),RD_SLAG=new THREE.MeshBasicMaterial({color:0xff5a1a}),
  RD_MARK=new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}),RD_PUDDLE=new THREE.MeshBasicMaterial({color:0xd8300a,transparent:true,opacity:.8,depthWrite:false});

/* enemies */
function rdDroneMesh(){
  const g=new THREE.Group(),add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
  add(new THREE.SphereGeometry(.45,12,8),RD_HULL,0,.8,0).scale.y=.75;
  add(new THREE.TorusGeometry(.62,.07,6,16),RD_HULL,0,.8,0).rotation.x=Math.PI/2;
  add(new THREE.SphereGeometry(.14,8,6),RD_EYE,0,.8,-.4);
  add(new THREE.ConeGeometry(.1,.45,6),RD_HULL,0,1.35,0);
  return g;
}
const rdLive=()=>state==='play'&&P.inMatch&&!P.dead;
function rdDroneAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,busy=b.stun>0||b.susT>0;
  let wx=0,wy=0,wz=0;
  if(busy)E.tell=0;
  else if(live){
    rdTurn(b,Math.atan2(-dx,-dz),6,dt);
    b.strafeT-=dt;if(b.strafeT<=0){b.strafe=-b.strafe;b.strafeT=1.2+RD.rng()*1.6}
    const see=los(botEye(b),[P.p[0],P.p[1]+1.2,P.p[2]]);
    const f=d>16?1:d<9?-1:0;wx=dx/d*f-dz/d*b.strafe*.7;wz=dz/d*f+dx/d*b.strafe*.7;
    // Out of sight round a corner: follow the floor path instead of pushing at the wall.
    if(!see){E.repath=(E.repath||0)-dt;if(E.repath<=0){NAV=NAVS[0];E.repath=.7;E.path=findPath([b.p[0],0,b.p[2]],P.p)}
      const w=E.path&&E.path.find(q=>hyp(q[0]-b.p[0],q[2]-b.p[2])>1.5);if(w){const l=hyp(w[0]-b.p[0],w[2]-b.p[2]);wx=(w[0]-b.p[0])/l;wz=(w[2]-b.p[2])/l}}
    wy=clamp(P.p[1]+3.2+Math.sin(perf()*2+b.i)-b.p[1],-1,1);
    if(E.tell>0){E.tell-=dt*rdAtk(b);wx*=.25;wz*=.25;if(E.tell<=0){rdBolt(b,b.p[1]+.8);E.cd=2.6+RD.rng()*1.4}}
    else{E.cd-=dt*rdAtk(b);if(E.cd<=0&&d<34&&see){E.tell=.6;rdChime()}}
  }
  const sp=RD_FOE.drone.spd*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45):1),k=Math.min(1,dt*4);
  b.v[0]+=(wx*sp-b.v[0])*k;b.v[1]+=(wy*3-b.v[1])*k;b.v[2]+=(wz*sp-b.v[2])*k;
  moveEntity(b,dt);
  E.glow.visible=E.tell>0;b.yawT=b.yaw;
  b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.set(0,b.yaw,-b.strafe*.12);
}
// The mortar is not parriable, so it warns with a red floor marker and never with gold.
function rdLobberAI(b,dt){
  const E=b.rd,live=rdLive(),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,busy=b.stun>0||b.susT>0;
  let wx=0,wz=0;
  if(busy)E.warn=0;
  else if(live){
    rdTurn(b,Math.atan2(-dx,-dz),5,dt);
    if(E.warn>0){E.warn-=dt*rdAtk(b);if(E.warn<=0){(RD_FOE[E.type].fire||rdMortar)(b);E.cd=2.8+RD.rng()}}
    else{E.cd-=dt*rdAtk(b);if(E.cd<=0&&d<40){E.warn=.6;tone(180,90,.3,.14,'sawtooth')}
      const f=d>24?1:d<13?-1:0;if(f){wx=dx/d*f;wz=dz/d*f}}
  }
  const sp=RD_FOE[E.type].spd*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45):1);
  if(b.susT>0){b.v[0]=0;b.v[2]=0}else if(b.ground&&b.stun<=0){b.v[0]+=(wx*sp-b.v[0])*Math.min(1,dt*8);b.v[2]+=(wz*sp-b.v[2])*Math.min(1,dt*8)}
  b.v[1]-=GRAV*dt;const r=moveEntity(b,dt);
  if((r.hx||r.hz)&&b.ground&&b.jumpCD<=0){b.v[1]=9;b.jumpCD=.5}
  b.fireMark=1;b.yawT=b.yaw;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  if(b.mesh.userData.crawl)rdaCrawl(b,dt);
  animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2]),fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim:E.warn>0?.7:0,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:busy,dist:d},dt);
}
function rdMortar(b){
  const to=[P.p[0],groundAt(P.p[0],P.p[2],P.p[1]+.6,.2),P.p[2]];
  const g=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),RD_SLAG),mark=new THREE.Mesh(new THREE.RingGeometry(2.2,2.5,24),RD_MARK);
  mark.rotation.x=-Math.PI/2;mark.position.set(to[0],to[1]+.06,to[2]);scene.add(g);scene.add(mark);
  RD.fx.push({k:'mortar',g,from:[b.p[0],b.p[1]+2,b.p[2]],to,t:0,own:b},{k:'mark',g:mark,t:1.2});
  b.recoilT=1;noise(.25,300,.7,.35);
}
function rdPuddle(p){
  const g=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.08,20),RD_PUDDLE);g.position.set(p[0],p[1]+.04,p[2]);scene.add(g);
  RD.fx.push({k:'puddle',g,p,t:3,tick:.3});
}
const rdDrop=o=>{const i=RD.fx.indexOf(o);if(i<0)return;scene.remove(o.g);freeGeo(o.g);RD.fx.splice(i,1)};
// Mortars in flight, their markers and the lava puddles they leave.
function rdHazards(dt){
  for(const o of RD.fx.slice()){
    if(o.k==='stall')continue;
    if(o.k==='mortar'){o.t+=dt;const k=Math.min(1,o.t/1.2);o.g.position.set(o.from[0]+(o.to[0]-o.from[0])*k,o.from[1]+(o.to[1]-o.from[1])*k+Math.sin(k*Math.PI)*7,o.from[2]+(o.to[2]-o.from[2])*k);
      if(k>=1){const p=o.to;rdDrop(o);(o.land||rdPuddle)(p);burst([p[0],p[1]+.4,p[2]],0xff5a1a,16,7,.5);SFX.boomlet();if(hyp(P.p[0]-p[0],P.p[2]-p[2])<2.5&&Math.abs(P.p[1]-p[1])<2)damagePlayer(18*o.own.rd.dmg,o.own)}}
    else{o.t-=dt;if(o.t<=0){rdDrop(o);if(o.end)o.end();continue}
      if(o.run)o.run(dt);
      if(o.k==='puddle'){o.tick-=dt;if(o.tick<=0){o.tick=.5;if(hyp(P.p[0]-o.p[0],P.p[2]-o.p[2])<(o.r||2.3)&&Math.abs(P.p[1]-o.p[1])<(o.h||.5))damagePlayer(o.dmg||5,null)}}}
  }
}
function rdStall(){
  const g=new THREE.Group(),wood=new THREE.MeshLambertMaterial({color:0x4a3428}),cloth=new THREE.MeshLambertMaterial({color:0x2a5a66});
  bx(g,5,1,1.4,0,.5,0,wood);for(const s of [-1,1])bx(g,.2,3,.2,s*2.4,1.5,0,wood);bx(g,5.6,.3,2.4,0,3.1,0,cloth);
  const tag=nameTag('MARKET',0x9fe0ff);tag.position.y=4.3;tag.scale.set(3.6,.9,1);g.add(tag);
  const [x,z]=rdRoomNow().stall;g.position.set(x,0,z);scene.add(g);
  // the gun for sale in the middle of the counter, the relics as gems beside it
  const s=RD.seq[RD.room];RD.stock=s.stock||(s.stock=rdShopStock()); // kept: a second visit sells the same, less what you bought
  for(const o of RD.stock)if(o.shop==='gun'&&!o.sold){const m=rdArmModel(o.id,null,true),box=new THREE.Box3();m.userData.arm=1;
    // stood on end and scaled to one size, so a kunai reads as well as a lance
    m.rotation.x=Math.PI/2;m.updateMatrixWorld(true);box.setFromObject(m);const k=1.6/(box.max.y-box.min.y),c=box.getCenter(new V3());
    m.scale.setScalar(k);m.position.set(-c.x*k,1.95-c.y*k,-c.z*k);g.add(m)}
  for(const gx of [-2,-1.55,-1.1]){const m=new THREE.Mesh(RDT_GEO.gem,RDT_MAT.gem);m.scale.setScalar(.5);m.position.set(gx,1.2,.2);g.add(m)}
  cy(g,.16,.2,.45,1.6,1.23,.2,new THREE.MeshLambertMaterial({color:0x46d07a,emissive:0x0e3a22}));
  const keeper=rdaMerchant();keeper.position.z=-1.1;g.add(keeper);
  RD.fx.push({k:'stall',g});
}

/* gun elements (statuses are in descent-status.js) and traits: rolled onto this run's WEAP only, never onto CAT or the saved loadout */
const RD_TRAIT={quick:'Quick Snap',twin:'Twin-Tap',exec:'Executioner',vol:'Volatile'};
function rdMod(w,elem,trait){
  if(!w.plain)w.plain={name:w.rd?RDW[w.rd].n:w.name,rel:w.rel,cool:w.cool};
  w.elem=elem;w.trait=trait;w.name=`${RD_ELEM[elem]} ${w.plain.name}${trait?' · '+RD_TRAIT[trait]:''}`;
  const k=trait==='quick'?.65:1;w.rel=w.plain.rel*k;w.cool=w.plain.cool*k;
}
// One gun gets Flare and the other Rime, so switching guns can Shatter.
function rdRollGuns(){
  const rand=rdGen('guns'),e=rand()<.5?['flare','rime']:['rime','flare'],t=Object.keys(RD_TRAIT);
  WEAP.forEach((w,i)=>rdMod(w,e[i%2],t.splice((rand()*t.length)|0,1)[0]));
}
// Volatile: the kill bursts once.
function rdDead(b,dt){
  if(!b.rd.counted){b.rd.counted=true;if(!b.rd.prop){rdLoot(b);rdOmenDead(b);rdPearlDead(b);rdDeathBurst(b);rdCorpse(b)}}
  if(b.rd.vol){b.rd.vol=false;rdArea([b.p[0],b.p[1]+1,b.p[2]],4,45,'Volatile',0xff8a5a)}
  if(b.rd.die)b.rd.die(b,dt);
}
