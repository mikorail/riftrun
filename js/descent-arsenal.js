/* ---------- Rift Descent arsenal: weapons that exist only for one run. Nothing here goes into ARCH, MELEES or a save ---------- */
// melee ones replace the quick melee, the rest replace the gun in your hands. pose picks an existing swing in poseBladeSwing.
const RDW={
  staff:{n:'Staff',d:'Wide sweep that knocks a group back',ic:'me8',melee:1,pose:1,dmg:38,rate:.62,swing:.32,range:4.2,arc:-.25,hits:6,push:16},
  lance:{n:'Lance',d:'Long thrust, much stronger just after a dash',ic:'me5',melee:1,pose:9,dmg:55,rate:.7,swing:.32,range:6,arc:.9,hits:3,push:4},
  excal:{n:'Excalibur',d:'Slow and heavy. Every third swing sends a light wave',ic:'me8',melee:1,pose:2,dmg:95,rate:.95,swing:.46,range:4.4,arc:.35,hits:3,push:6},
  katana:{n:'Katana',d:'Fast. A kill gives back a dash',ic:'me6',melee:1,pose:6,dmg:46,rate:.34,swing:.22,range:3.6,arc:.55,hits:1,push:2},
  punch:{n:'Super punch',d:'Hold to charge, then launch one enemy into the others',ic:'me9',melee:1,pose:9,dmg:30,rate:.6,swing:.34,range:3.8,arc:.65,hits:1,push:3,charge:.9},
  kunai:{n:'Kunai',d:'Accurate, sticks where it lands. Parry calls them back',ic:'me0',mag:5,rel:2.2,rate:.34,dmg:34,head:1.8,spread:.002,ads:.001,zoom:1.3},
  shuriken:{n:'Shuriken',d:'A fan of three that bounce once',ic:'me0',mag:8,rel:1.6,rate:.45,dmg:18,head:1.5,spread:.006,ads:.004},
  paint:{n:'Paint cannon',d:'Coat an enemy fully to finish it. Big ones lose a slice of health',ic:'frag',mag:6,rel:2,rate:.45,dmg:5,auto:1,spread:.008,ads:.004},
  needler:{n:'Shard needler',d:'Seven needles in one enemy burst and hurt its neighbours',ic:'pulse',mag:30,rel:1.6,rate:.09,dmg:6,head:1.3,auto:1,spread:.02,ads:.012},
  bile:{n:'Bile spray',d:'Short cone that leaves a slowing puddle',ic:'mine',mag:70,rel:2.2,rate:.07,dmg:3.5,auto:1,spread:.02,ads:.02},
};
const RDW_NEEDLES=7,RDW_MAXNEEDLES=40,RDW_MAXPUDDLES=6,RDW_MAXSPLATS=14;
// Shared once, so freeGeo leaves them alone.
const RDW_GEO=(()=>{const g={
  blob:new THREE.SphereGeometry(.22,10,8),splat:new THREE.SphereGeometry(.17,8,6),needle:new THREE.ConeGeometry(.04,.5,6).rotateX(-Math.PI/2),
  kunai:new THREE.ConeGeometry(.09,.55,4).rotateX(-Math.PI/2),star:new THREE.OctahedronGeometry(.26).scale(1,.18,1),
  puddle:new THREE.CylinderGeometry(1.8,1.8,.06,22),wave:new THREE.TorusGeometry(1.7,.12,6,24,Math.PI*.7).rotateZ(Math.PI*.15).rotateX(-Math.PI/2)};
  for(const k in g)g[k].userData.shared=true;return g})();
const RDW_MAT=(()=>{const m=(color,o)=>new THREE.MeshBasicMaterial({color,...(o!==undefined?{transparent:true,opacity:o,depthWrite:false}:{})});
  return {paint:m(0xff3fa4),needle:m(0xc77bff),kunai:m(0x9aa8b8),star:m(0xdfe8f2),wave:m(0xbfe4ff,.85),puddle:m(0x5fdd2c,.6)}})();
const RDW_SHOTS=[],RDW_STUCK=[],RDW_PUDDLES=[],RDW_NEEDLED=[],RDW_FLUNG=[];
let RDW_MMB=false,rdwPud=0;
addEventListener('mousedown',e=>{if(e.button===1)RDW_MMB=true});
addEventListener('mouseup',e=>{if(e.button===1)RDW_MMB=false});
addEventListener('blur',()=>RDW_MMB=false);

// The WEAP entry. arch only feeds the shared muzzle and kill icon code.
function rdWeapOf(id,el){
  const W=RDW[id];
  return {rd:id,elem:el,name:el?`${RD_ELEM[el]} ${W.n}`:W.n,arch:ARCH.findIndex(a=>a.id==='pistol'),mag:W.mag,rel:W.rel,rate:W.rate,dmg:W.dmg,head:W.head||1,spread:W.spread,ads:W.ads,zoom:W.zoom||1.15,auto:W.auto||0,pellets:1,
    energy:false,heat:0,cool:0,quiet:id==='kunai'||id==='shuriken',sfx:'smg',kick:.006,rvert:0,rhoriz:0,pattern:[],tier:0};
}

/* models. bare leaves the hands off, for the market counter. Gold is left out: it means parry. */
function rdArmModel(id,sk,bare){
  if(id==='katana'&&!bare)return buildBlade(6,sk); // the existing model
  const g=new THREE.Group(),B=makeGunBuilder(),hw=[],glow=[],hand=[],ammo=[],ag=[],W=RDW[id];
  const dk=0x1c2228,mt=0xc2cbd2,mt2=0x7c8791;
  if(!bare){addGlovedHand(B,hand,true,0,id==='paint'||id==='needler'||id==='bile'?-.05:0,.04,sk,W.melee?'blade':'gun');
    if(id==='staff'||id==='lance'||id==='excal')addGlovedHand(B,hand,false,0,-.01,.2,sk,'gun')}
  if(id==='staff'){
    B.cyl(hw,.022,.022,1.5,0,0,-.3,0x6b4a32,'z',10);
    for(const z of [-1.02,.42]){B.cyl(hw,.034,.034,.14,0,0,z,dk,'z',10);B.cyl(glow,.036,.036,.03,0,0,z,0x7fe8ff,'z',10)}
    for(let k=0;k<4;k++)B.cyl(hw,.027,.027,.025,0,0,.02+k*.06,0x8c2f2f,'z',10);
  }else if(id==='lance'){
    B.cyl(hw,.02,.024,1.1,0,0,-.2,dk,'z',10);B.cyl(hw,.065,.028,.14,0,0,-.2,mt2,'z',14);
    B.cyl(hw,.008,.05,.72,0,0,-1.06,mt,'z',8);B.cyl(glow,.052,.052,.03,0,0,-.72,0x5ff2ff,'z',10);
  }else if(id==='excal'){
    B.cyl(hw,.022,.022,.36,0,0,.06,0x24365c,'z',10);B.sph(hw,.042,0,0,.27,mt);B.sph(glow,.022,0,0,.3,0x6fb4ff);
    B.chamf(hw,.34,.044,.056,0,0,-.15,mt,0,0,0,.01);for(const s of [-1,1])B.sph(glow,.024,s*.17,0,-.15,0x6fb4ff);
    B.trap(hw,.026,.01,.085,.9,0,0,-.63,0xeef4ff);B.box(glow,.03,.018,.82,0,0,-.6,0x6fb4ff);B.trap(hw,.022,.004,.066,.22,0,0,-1.17,0xffffff,.18);
  }else if(id==='punch'){
    B.chamf(hw,.14,.13,.18,0,0,.06,dk,0,0,0,.02);B.chamf(hw,.24,.2,.22,0,.01,-.14,0xd43a3a,0,0,0,.05);
    for(let k=0;k<4;k++)B.chamf(hw,.05,.08,.07,-.084+k*.056,.04,-.27,0xf2f2f2,0,0,0,.014);
    B.chamf(hw,.07,.07,.13,-.13,-.04,-.14,0xd43a3a,0,.3,0,.02);B.cyl(glow,.09,.09,.03,0,.01,-.02,0x7fe8ff,'z',14);
  }else if(id==='katana'){
    B.cyl(hw,.02,.02,.26,0,0,.02,dk,'z',8);B.cyl(hw,.05,.05,.014,0,0,-.12,mt2,'z',12);B.trap(hw,.012,.003,.034,.9,0,0,-.58,mt);
  }else if(id==='kunai'){
    B.cyl(ammo,.014,.014,.13,0,0,.01,dk,'z',8);B.ring(ammo,.028,.006,0,0,.1,mt2,'y',12);
    B.trap(ammo,.014,.003,.09,.2,0,0,-.16,mt);B.trap(ammo,.012,.002,.09,.09,0,0,-.3,0xe8eef4,0);B.box(ag,.018,.012,.18,0,0,-.16,0x5ff2ff);
  }else if(id==='shuriken'){
    for(let k=0;k<4;k++){const a=k*Math.PI/2;B.trap(ammo,.062,.003,.01,.1,-Math.sin(a)*.055,.02,-.12-Math.cos(a)*.055,mt,0,a)}
    B.cyl(ammo,.032,.032,.016,0,.02,-.12,mt2,'y',12);B.cyl(ag,.013,.013,.02,0,.02,-.12,0x5ff2ff,'y',8);
  }else if(id==='paint'){
    B.chamf(hw,.1,.12,.34,0,.02,-.12,0x3b4a66,0,0,0,.02);B.cyl(hw,.075,.062,.3,0,.03,-.4,mt2,'z',14);B.cyl(hw,.09,.09,.04,0,.03,-.55,dk,'z',14);
    B.sph(glow,.1,0,.16,-.08,0xff3fa4);B.cyl(hw,.04,.04,.04,0,.1,-.08,dk,'y',10);B.chamf(hw,.05,.12,.06,0,-.08,.02,dk,.25,0,0,.012);
  }else if(id==='needler'){
    B.chamf(hw,.09,.09,.36,0,.01,-.14,0x46306a,0,0,0,.022);B.chamf(hw,.05,.12,.06,0,-.08,.02,dk,.25,0,0,.012);
    for(let k=0;k<7;k++)B.cyl(glow,.001,.016,.16,(k%2?.02:-.02),.1,-.28+k*.045,0xc77bff,'y',6,.45);
    B.cyl(hw,.026,.03,.12,0,.01,-.37,dk,'z',10);B.sph(glow,.022,0,.01,-.44,0xe8c8ff);
  }else{
    B.chamf(hw,.08,.09,.26,0,0,-.1,0x3c5a30,0,0,0,.02);B.cyl(hw,.09,.09,.22,0,-.1,-.14,0x2c3830,'z',12);B.cyl(glow,.093,.093,.06,0,-.1,-.14,0x5fdd2c,'z',12);
    B.cyl(hw,.028,.036,.18,0,.02,-.31,mt2,'z',10);B.cyl(hw,.062,.03,.09,0,.02,-.43,dk,'z',12);B.sph(glow,.028,0,.02,-.46,0x5fdd2c);B.chamf(hw,.045,.11,.055,0,-.07,.03,dk,.25,0,0,.01);
  }
  const vc=gunVCMat(75);
  for(const [a,m,flat] of [[hw,vc],[glow,GUN_GLOW_MAT,true],[hand,gunVCMat(28)]]){const o=B.finish(a,m,flat);if(o)g.add(o)}
  // The thrown blade itself hides when you have none left.
  if(ammo.length){const prop=new THREE.Group();for(const [a,m,flat] of [[ammo,vc],[ag,GUN_GLOW_MAT,true]]){const o=B.finish(a,m,flat);if(o)prop.add(o)}g.add(prop);g.userData.prop=prop}
  if(W.melee&&!bare&&id!=='punch'){const tr=[],col={staff:0x7fe8ff,lance:0x5ff2ff}[id]||0xbfe4ff;
    B.trap(tr,id==='excal'?.16:.09,.01,.008,.7,0,0,-.7,col);const m=B.finish(tr,GUN_TRAIL_MAT.clone(),true);if(m){m.visible=false;g.add(m);g.userData.trail=m}}
  B.disposeTemps();
  if(id==='punch'&&!bare){const fist=new THREE.Group();for(const o of g.children.slice())fist.add(o);fist.position.set(-.1,.02,-.4);fist.scale.setScalar(.85);g.add(fist)} // the wind-up pose sits close to the eye
  if(!W.melee){const f=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),flashMat);f.visible=false;f.userData.ol=1;g.add(f);
    Object.assign(g.userData,{flash:f,aimX:0,aimY:.2,aimZ:-.5})}
  return g;
}
// The quick melee model while a descent melee is held.
const rdBlade=sk=>RD.on&&RD.mel?rdArmModel(RD.mel,sk):null;
const rdPose=i=>RD.on&&RD.mel?RDW[RD.mel].pose:i;

/* melee. rdParry has already opened the parry window. */
function rdMelee(){
  if(P.dead||!P.inMatch||P.phT>0||P.melCD>0||RD.charge>=0)return;
  if(RDW[RD.mel].charge){RD.charge=0;return}
  rdSwing(RDW[RD.mel],0);
}
function rdSwing(M,c){
  const id=RD.mel,dashed=id==='lance'&&RD.lance>0;
  P.melCD=M.rate;P.melT=P.melS=M.swing;P.melSlot=-1;P.fireCD=Math.max(P.fireCD,M.swing);P.burstQ=0;SFX.swing();
  const o=eyePos(),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
  const near=foesOf('p').map(b=>{const dx=b.p[0]-P.p[0],dz=b.p[2]-P.p[2];return {b,dx,dz,d:hyp(dx,dz)||.01}})
    .filter(t=>t.d<M.range+t.b.r&&Math.abs(t.b.p[1]-P.p[1])<(id==='lance'||id==='staff'?3.8:2.6)&&(t.d<.8+t.b.r||(t.dx*fx+t.dz*fz)/t.d>M.arc)&&los(o,tCenter({kind:'b',ref:t.b}))).sort((a,b)=>a.d-b.d).slice(0,M.hits);
  for(const {b,dx,dz,d} of near){
    const back=(dx*-Math.sin(b.yaw)+dz*-Math.cos(b.yaw))/d>.5,launched=M.charge&&c>.35&&!b.boss;
    if(!b.boss){b.v[0]+=dx/d*M.push;b.v[2]+=dz/d*M.push;
      if(id==='staff'){b.v[1]=5;b.ground=false;b.stun=.6}
      if(launched){const sp=14+18*c;b.v=[fx*sp,6,fz*sp];b.ground=false;b.stun=1.2;RDW_FLUNG.push({b,t:.8,seen:new Set([b]),dmg:25+45*c})}}
    burst([b.p[0],b.p[1]+1.2,b.p[2]],dashed?0x5ff2ff:0xffffff,dashed?16:6,dashed?8:4,.4);
    damageBot(b,(M.dmg+(M.charge?90*c:0))*(dashed?2.2:1)*(back?1.5:1)*(P.dmgMul||1),'p',false,M.n,back?'back':'melee');
    if(id==='katana'&&!b.alive&&RD.ch<rdMaxCh()){RD.ch++;banner('Dash back')}
  }
  if(dashed&&near.length){RD.lance=0;banner('Dash thrust')}
  if(near.length){SFX.cut();P.shake=Math.max(P.shake,M.charge?.2+c*.4:.12)}
  if(id==='excal'&&++RD.swings%3===0){rdShot('wave',[P.p[0],P.p[1]+1.1,P.p[2]],[fx,0,fz],{sp:30,life:1.1,dmg:70*(P.dmgMul||1),name:'Light wave'});tone(700,1400,.35,.2,'sine');noise(.3,2600,.8,.4)}
}
// Hold to wind up, let go to punch.
function rdChargeTick(dt){
  if(RD.charge<0)return;
  const M=RDW[RD.mel];if(!M||!M.charge){RD.charge=-1;return}
  if((keys.KeyZ||RDW_MMB)&&!P.dead){
    const was=RD.charge;RD.charge=Math.min(M.charge,was+dt);const k=RD.charge/M.charge;
    P.melSlot=-1;P.melS=1;P.melT=1-.38*k;P.fireCD=Math.max(P.fireCD,.1); // holds the wind-up part of the swing
    if(was<M.charge&&RD.charge>=M.charge){tone(880,1320,.15,.14,'square')}
    return;
  }
  const c=RD.charge/M.charge;RD.charge=-1;rdSwing(M,c);P.melT=P.melS*.62;
}

/* shots */
function rdShot(k,p,d,o){
  const g=new THREE.Mesh(RDW_GEO[k==='wave'?'wave':k==='paint'?'blob':k==='needle'?'needle':k==='shuriken'?'star':'kunai'],RDW_MAT[k==='needle'?'needle':k==='shuriken'?'star':k==='recall'?'kunai':k]);
  g.position.set(...p);g.lookAt(p[0]+d[0],p[1]+d[1],p[2]+d[2]);if(k==='wave')g.rotateY(Math.PI);scene.add(g);
  RDW_SHOTS.push({k,g,p:p.slice(),v:d.map(x=>x*o.sp),g_:o.g||0,t:0,life:o.life||2,dmg:o.dmg,head:o.head||1,name:o.name,bounce:o.bounce||0,hops:o.hops||0,bounced:false,seen:new Set()});
}
// From shot() in combat.js, once per round.
function rdFire(w,o,d,mz){
  const dmg=w.dmg*(P.dmgMul||1),at=[o[0]+d[0]*.6,o[1]+d[1]*.6-.1,o[2]+d[2]*.6],base={dmg,head:w.head,name:w.name};
  if(w.rd==='kunai'){rdShot('kunai',at,d,{...base,sp:52,g:3,bounce:1,hops:1});noise(.09,2400,1.2,.25)}
  else if(w.rd==='shuriken'){for(const a of [-.11,0,.11]){const c=Math.cos(a),s=Math.sin(a);rdShot('shuriken',at,[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c],{...base,sp:40,g:2,bounce:1,hops:2})}noise(.12,3200,1.4,.25)}
  else if(w.rd==='paint'){rdShot('paint',at,d,{...base,sp:34,g:8});tone(260,90,.16,.18,'sine')}
  else if(w.rd==='needler')rdShot('needle',at,d,{...base,sp:60});
  else rdSpray(w,o,d,mz,dmg);
}
function rdSpray(w,o,d,mz,dmg){
  const R=8,wall=rayWorld(o,d,R),len=wall?wall.t:R;
  for(const b of foesOf('p')){const c=tCenter({kind:'b',ref:b}),v=[c[0]-o[0],c[1]-o[1],c[2]-o[2]],L=hyp(...v)||1;
    if(L-b.r<R&&(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/L>.87-b.r*.06&&los(o,c))damageBot(b,dmg,'p',false,w.name)}
  for(let i=0;i<3;i++){const k=Math.random()*len,j=()=>(Math.random()-.5)*k*.35;burst([mz[0]+d[0]*k+j(),mz[1]+d[1]*k+j(),mz[2]+d[2]*k+j()],0x5fdd2c,2,1.5,.25)}
  if(Math.abs(RD.t-rdwPud)>.4){rdwPud=RD.t; // game time, so pause and replays do not skew it
    const p=[o[0]+d[0]*(len-.4),o[1]+d[1]*(len-.4),o[2]+d[2]*(len-.4)];rdPud([p[0],groundAt(p[0],p[2],p[1]+.3,.2),p[2]]);noise(.3,500,.7,.2)}
}
function rdPud(p){
  const near=RDW_PUDDLES.find(q=>hyp(q.p[0]-p[0],q.p[2]-p[2])<1.4&&Math.abs(q.p[1]-p[1])<.5);if(near){near.t=4;return}
  if(RDW_PUDDLES.length>=RDW_MAXPUDDLES)scene.remove(RDW_PUDDLES.shift().g);
  const g=new THREE.Mesh(RDW_GEO.puddle,RDW_MAT.puddle);g.position.set(p[0],p[1]+.05+RDW_PUDDLES.length*.004,p[2]);scene.add(g);RDW_PUDDLES.push({g,p,t:4});
}
// Coverage shows as splats on the body. A full coat finishes a normal enemy, and takes a slice off an elite or a boss.
function rdCoat(b,n){
  const E=b.rd;if(!b.alive)return;E.coat=Math.min(1,(E.coat||0)+n);E.coatT=6;
  const big=E.type==='warden',splats=E.splats||(E.splats=[]);
  while(splats.length<Math.ceil(E.coat*RDW_MAXSPLATS)){const s=new THREE.Mesh(RDW_GEO.splat,RDW_MAT.paint),a=Math.random()*6.283;
    const r=big?1.15:E.type==='drone'?.45:.32,y=big?.6+Math.random()*4.6:E.type==='drone'?.55+Math.random()*.55:.35+Math.random()*1.55;
    s.scale.set((big?2.6:1)*(.7+Math.random()*.9),(big?2.6:1)*(.6+Math.random()*.8),.35);
    // Every other one lands on a Charger's shield, which would otherwise hide the coat from the front.
    if(E.shield&&E.shield.visible&&splats.length%2)s.position.set((Math.random()-.5)*.8,1+(Math.random()-.5)*1.1,-.66);
    else{s.position.set(Math.sin(a)*r,y,Math.cos(a)*r);s.rotation.y=a}
    b.mesh.add(s);splats.push(s)}
  if(E.coat<.999)return;
  rdUncoat(b);const elite=E.elite||RD_FOE[E.type]&&RD_FOE[E.type].elite;
  burst([b.p[0],b.p[1]+1.3*(b.sc||1),b.p[2]],0xff3fa4,26,9,.6);tone(900,200,.3,.2,'sine');banner(big?'Coat burst · 8%':elite?'Coat burst · 30%':'Painted out');
  damageBot(b,big?b.hpMax*.08/(E.open>0?1.6:1):elite?b.hpMax*.3:b.hp+1,'p',false,'Paint burst');
}
function rdUncoat(b){const E=b.rd;E.coat=0;for(const s of E.splats||[])b.mesh.remove(s);E.splats=[]}
function rdNeedle(b,hp,d){
  const E=b.rd,list=E.needles||(E.needles=[]);if(!RDW_NEEDLED.includes(b))RDW_NEEDLED.push(b);
  const m=new THREE.Mesh(RDW_GEO.needle,RDW_MAT.needle);
  b.mesh.updateMatrixWorld();const at=b.mesh.worldToLocal(new V3(...hp)),to=b.mesh.worldToLocal(new V3(hp[0]+d[0],hp[1]+d[1],hp[2]+d[2]));
  at.x*=.75;at.z*=.75;m.position.copy(at);b.mesh.add(m);m.lookAt(b.mesh.localToWorld(to));list.push({m,t:5});
  let total=0;for(const e of RDW_NEEDLED)total+=e.rd.needles.length;
  if(total>RDW_MAXNEEDLES){const e=RDW_NEEDLED.find(e=>e.rd.needles.length);e.mesh.remove(e.rd.needles.shift().m)}
  if(list.length>=RDW_NEEDLES){rdUnpin(b);rdArea([b.p[0],b.p[1]+1,b.p[2]],3.8,45*(P.dmgMul||1),'Needle burst',0xc77bff)}
}
function rdUnpin(b){for(const n of b.rd.needles||[])b.mesh.remove(n.m);if(b.rd.needles)b.rd.needles.length=0}
// A kunai that landed stays there, riding along when it is in an enemy.
function rdStick(s,p,host){
  s.g.position.set(...p);if(RDW_STUCK.length>=10)scene.remove(RDW_STUCK.shift().g);
  RDW_STUCK.push({g:s.g,p:p.slice(),host,off:host?[p[0]-host.p[0],p[1]-host.p[1],p[2]-host.p[2]]:null});
}
function rdRecall(){
  const held=WEAP.find(w=>w.rd==='kunai');if(!RDW_STUCK.length||!held)return;
  for(const k of RDW_STUCK){scene.remove(k.g);rdShot('recall',k.p,[0,1,0],{sp:46,life:4,dmg:20*(P.dmgMul||1),name:held.name})}
  RDW_STUCK.length=0;tone(500,1500,.18,.14,'triangle');
}
// A thrown blade's bounce turns to the nearest enemy in sight within 12 m that it hasn't touched, and loses a fifth of its damage.
function rdRico(s,at){
  let to=null,best=12;
  for(const b of foesOf('p')){if(s.seen.has(b))continue;const c=tCenter({kind:'b',ref:b}),d=hyp(c[0]-at[0],c[1]-at[1],c[2]-at[2]);if(d<best&&los(at,c)){best=d;to=c}}
  if(!to)return false;
  const sp=hyp(...s.v);s.v=to.map((v,a)=>(v-at[a])/best*sp);s.p=at.slice();s.g_=0;s.t=0;s.life=.8;s.dmg*=.8;s.bounced=true;
  s.g.lookAt(...to);tracer(at,to,0xdfe8f2);tone(1700,1100,.06,.08,'triangle');return true;
}
function rdShots(dt){
  for(let i=RDW_SHOTS.length-1;i>=0;i--){
    const s=RDW_SHOTS[i];s.t+=dt;s.v[1]-=s.g_*dt;
    let dead=s.t>s.life,stuck=false;
    if(s.k==='recall'){const to=[P.p[0],P.p[1]+1.1,P.p[2]],q=to.map((v,a)=>v-s.p[a]),L=hyp(...q)||1;s.v=q.map(v=>v/L*46);
      if(L<1.3){dead=true;WEAP.forEach((w,j)=>{if(w.rd==='kunai')P.ammo[j]=Math.min(w.mag,P.ammo[j]+1)})}}
    const sp=hyp(...s.v)||1,d=s.v.map(v=>v/sp),L=sp*dt;
    if(s.k==='wave'){ // passes through everyone once, stops at walls
      for(const b of foesOf('p'))if(!s.seen.has(b)&&hyp(b.p[0]-s.p[0],b.p[2]-s.p[2])<2+b.r&&s.p[1]>b.p[1]-1.5&&s.p[1]<b.p[1]+b.h+1.5){s.seen.add(b);burst([b.p[0],b.p[1]+1.2,b.p[2]],0xbfe4ff,12,6,.4);damageBot(b,s.dmg,'p',false,s.name)}
      if(rayWorld(s.p,d,L))dead=true;else for(let a=0;a<3;a++)s.p[a]+=d[a]*L;
    }else if(s.k==='recall'){ // flies home through walls, cutting whoever is in the way
      for(const b of foesOf('p'))if(!s.seen.has(b)&&segSphere(s.p,s.p.map((v,a)=>v+d[a]*L),[b.p[0],b.p[1]+1.1*(b.sc||1),b.p[2]],.6+b.r)){s.seen.add(b);damageBot(b,s.dmg,'p',false,s.name)}
      for(let a=0;a<3;a++)s.p[a]+=d[a]*L;
    }else{
      const w=rayWorld(s.p,d,L);let best=w?w.t:L,hb=null,head=false;
      for(const b of foesOf('p')){if(s.seen.has(b))continue;const bb=bodyBox(b);let t=rayBox(s.p,d,{min:bb.min.map(v=>v-.12),max:bb.max.map(v=>v+.12)},best);if(t>=0){best=t;hb=b;head=false}t=rayBox(s.p,d,headBox(b),best);if(t>=0&&t<=best){best=t;hb=b;head=true}}
      const wk=RD.boss&&rdWeak(s.p,d,best,hb);if(wk){best=wk.t;hb=wk.b;head=false}
      const at=s.p.map((v,a)=>v+d[a]*best);
      if(hb){
        const hp=hb.hp;RDS.noChain=s.bounced;damageBot(hb,s.dmg*(wk?wk.mul:1)*(head?s.head:1),'p',head&&s.k!=='paint',s.name);RDS.noChain=false;
        s.seen.add(hb);
        // hops is only set on thrown blades. A blocked hit does not ricochet.
        const back=at.map((v,a)=>v-d[a]*.1),on=s.hops>0&&(!hb.alive||hb.hp<hp)&&rdRico(s,back);
        if(on){s.hops--;burst(at,0xdfe8f2,5,4,.2)}
        else if(s.k==='paint'){rdCoat(hb,.25);burst(at,0xff3fa4,10,5,.35)}
        else if(hb.alive&&hb.hp<hp){if(s.k==='needle')rdNeedle(hb,at,d);else if(s.k==='kunai'){rdStick(s,at,hb);stuck=true}}
        else if(s.k==='kunai'){rdStick(s,[at[0],hb.p[1]+.15,at[2]],null);stuck=true} // blocked, or the enemy died
        dead=!on;
      }else if(w){
        if(s.bounce){s.bounce--;const bx=w.b;let n=1;if(bx)for(let a=0;a<3;a++)if(Math.abs(at[a]-bx.min[a])<.03||Math.abs(at[a]-bx.max[a])<.03){n=a;break}
          const off=at.map((v,a)=>v-d[a]*.05);
          if(!rdRico(s,off)){s.v[n]*=-1;s.p=off;s.dmg*=.8;s.bounced=true;tone(1500,900,.05,.08,'triangle')}}
        else{dead=true;if(s.k==='kunai'){rdStick(s,at.map((v,a)=>v-d[a]*.2),null);stuck=true}else if(s.k==='paint')burst(at,0xff3fa4,10,5,.35)}
      }else s.p=at;
      if(s.k==='paint'&&dead&&(hb||w))for(const b of foesOf('p'))if(b!==hb&&bdist(b,at)<1.8+b.r)rdCoat(b,.15);
    }
    if(!stuck){s.g.position.set(...s.p);if(s.k==='shuriken')s.g.rotation.y+=dt*30;else if(s.k==='recall')s.g.rotation.x+=dt*20}
    if(dead){if(!stuck)scene.remove(s.g);RDW_SHOTS.splice(i,1)}
  }
}

/* per frame, from rdTick */
function rdArmsTick(dt){
  rdChargeTick(dt);rdShots(dt);
  for(const k of RDW_STUCK)if(k.host){if(k.host.alive)k.p=k.host.p.map((v,a)=>v+k.off[a]);else{k.p=[k.p[0],k.host.p[1]+.15,k.p[2]];k.host=null}k.g.position.set(...k.p)}
  for(let i=RDW_PUDDLES.length-1;i>=0;i--){const q=RDW_PUDDLES[i];q.t-=dt;if(q.t<=0){scene.remove(q.g);RDW_PUDDLES.splice(i,1);continue}
    for(const b of foesOf('p'))if(hyp(b.p[0]-q.p[0],b.p[2]-q.p[2])<1.8+b.r&&b.p[1]-q.p[1]<1&&b.p[1]-q.p[1]>-.5){b.slowT=Math.max(b.slowT,.25);b.slowS=Math.max(b.slowS||0,.55)}}
  for(const b of bots){const E=b.rd;if(!E)continue;
    if(E.coat>0){E.coatT-=dt;if(E.coatT<=0||!b.alive)rdUncoat(b)}
    if(E.needles&&E.needles.length){for(let i=E.needles.length-1;i>=0;i--){const n=E.needles[i];n.t-=dt;if(n.t<=0||!b.alive){b.mesh.remove(n.m);E.needles.splice(i,1)}}}}
  for(let i=RDW_FLUNG.length-1;i>=0;i--){const f=RDW_FLUNG[i];f.t-=dt;
    for(const o of foesOf('p'))if(!f.seen.has(o)&&hyp(o.p[0]-f.b.p[0],o.p[2]-f.b.p[2])<1.3+o.r+f.b.r&&Math.abs(o.p[1]-f.b.p[1])<2.2){f.seen.add(o);
      if(!o.boss){o.v=[f.b.v[0]*.6,5,f.b.v[2]*.6];o.ground=false;o.stun=.8}
      SFX.cut();burst([o.p[0],o.p[1]+1.2,o.p[2]],0xffffff,12,7,.4);damageBot(o,f.dmg,'p',false,'Super punch','melee');if(f.b.alive)damageBot(f.b,f.dmg*.5,'p',false,'Super punch','melee')}
    if(f.t<=0)RDW_FLUNG.splice(i,1)}
  for(let j=0;j<WEAP.length;j++){const u=WEAP[j].rd&&guns[j]&&guns[j].userData;if(u&&u.prop)u.prop.visible=P.ammo[j]>0}
  rdStallTick();
}
// Shared geometry and materials, so removing from the scene is enough. Splats and needles go with their enemy.
function rdArmsClear(){
  for(const list of [RDW_SHOTS,RDW_STUCK,RDW_PUDDLES]){for(const o of list)scene.remove(o.g);list.length=0}
  for(const b of RDW_NEEDLED)rdUnpin(b);RDW_NEEDLED.length=0;RDW_FLUNG.length=0;RD.charge=-1;RD.lance=0;
}

/* getting one: the weapon door and the market stall */
function rdStock(){
  const held=[RD.mel,...WEAP.map(w=>w.rd)],pool=Object.keys(RDW).filter(k=>!held.includes(k));
  const els=Object.keys(RD_ELEM);
  return [0,1,2].map(()=>{const id=pool.splice((RD.rng()*pool.length)|0,1)[0];return {arm:1,id,el:els[(RD.rng()*els.length)|0]}});
}
function rdArmPanel(title,last){
  panel(`<h4 class="phead">${title}</h4>`+RD.offer.map((o,i)=>{const W=RDW[o.id];return `<div class="prow"><kbd>${i+1}</kbd>${uiIcon(W.ic,'pic')}<span><b>${RD_ELEM[o.el]} ${W.n}</b><small>${W.d} · ${RD_ELEM_D[o.el]} · replaces ${W.melee?'your melee':esc(WEAP[P.wi].name)}</small></span></div>`}).join('')+last);
}
function rdOfferArms(){RD.offer=rdStock();RD.phase='pick';rdArmPanel('Pick a weapon','<div class="prow"><kbd>4</kbd><span><b>Keep what you have</b></span></div>')}
function rdEquip(id,el){
  const W=RDW[id];
  if(W.melee){RD.mel=id;RD.melEl=el;RD.swings=0;RD.charge=-1;P.melT=0}
  else{const i=P.wi;LO[i]={rd:id,el,item:null,rar:0};WEAP[i]=weapOf(LO[i]);P.ammo[i]=W.mag;P.heat[i]=0;P.overheat[i]=false;P.res[i]=startRes(WEAP[i]);P.reloadT=0;P.burstQ=0;P.spin=0;
    if(!WEAP.some(w=>w.rd==='kunai')){for(const k of RDW_STUCK)scene.remove(k.g);RDW_STUCK.length=0}}
  rebuildGuns();buildAbil();vmSwap=1;tone(500,1000,.2,.14,'triangle');
  const name=el?`${RD_ELEM[el]} ${W.n}`:W.n;banner(W.melee?`${name} · ${kb('KeyZ').replace(/<\/?kbd>/g,'')} to swing`:name);
}
function rdPickArm(n){
  const stall=RD.phase==='doors',o=RD.offer[n];
  if(o){RD.offer=null;panel('');rdEquip(o.id,o.el);if(stall){RD.sold=true;rdStallEmpty()}
    if(o.el==='blight'&&!Object.keys(RD.strain).length)rdOfferStrain(stall?'doors':'go');else if(!stall)RD.go=true}
  else if(n===3&&!stall){RD.offer=null;panel('');RD.go=true}
}
function rdStallEmpty(){const s=RD.fx.find(o=>o.k==='stall');if(!s)return;for(const m of s.g.children.slice())if(m.userData.arm){s.g.remove(m);freeGeo(m)}}
// Stand at the counter to choose. Walking off closes the list.
function rdStallTick(){
  const s=RD.seq[RD.room];if(!s||s.k!=='market'||RD.sold||RD.phase!=='doors'||!RD.stock)return;
  const [x,z]=rdRoomNow().stall,near=hyp(P.p[0]-x,P.p[2]-z)<4&&P.p[1]<2;
  if(near&&(!RD.offer||RD.stallWi!==P.wi)){RD.offer=RD.stock;RD.stallWi=P.wi;rdArmPanel('Armoury · take one, free','')}
  else if(!near&&RD.offer===RD.stock){RD.offer=null;panel('')}
}
