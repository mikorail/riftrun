/* ---------- Rift Descent finale: the Echo, a copy of what the run built. Its hall, three phases and the last duel. Nothing is saved ---------- */
const RD_ECHOSOULS=350,RD_ECHOHP=4200,RD_ECHODUEL=.1,RD_ECHOPIPS=3,RD_ECHOORBS=3,RD_ECHOORBHP=150,RD_ECHOORBBACK=12,RD_ECHORING=[34,11,22]; // ring: from, to, seconds
// Relics with an enemy version. It takes the two you hold most of.
const RD_ECHOREL=['coil','anklet','cinder','plate','metro','split','tape'];
const RD_ECHOEL={flare:0xff5a1a,rime:0x8ef4ff,blight:0x7fe04a,edge:0xd81e3c,volt:0x9a7cff,none:0xcfe9ff};
// Blades it swings. reach is how far it starts a lunge from, ring a sweep around itself instead.
const RD_ECHOMEL={
  melee:{tell:.6,sp:20,dmg:18,reach:11},staff:{tell:.8,ring:6.5,dmg:18,reach:5},lance:{tell:.6,sp:27,dmg:22,reach:17},
  excal:{tell:.75,sp:19,dmg:26,reach:11,wave:1},katana:{tell:.45,sp:23,dmg:13,reach:10,twice:1},punch:{tell:1.05,sp:29,dmg:30,reach:13},
};
// Guns: the distance it likes to fight at.
const RD_ECHORANGE={single:15,auto:13,fan:9,line:24,lob:18,spray:6};

/* the hall: a mirrored octagon of steps, galleries at 3 and 6 m, a 5 m stage under the broken glass and four grapple pylons */
THEMES.rdecho={sky:[0x07101c,0x3c5578,0x0c0a18],fog:0x2c3a58,fogN:70,fogF:250,ground:0x8b93ad,pal:[0x737c9e,0x353b56,0x97a0c0,0xb6bfdc,0x8a6bff,0x5ff2ff,0x525a78],hemi:[0xdce6ff,0x2a2438,.85],sun:[0xeef2ff,.75],grav:1,surf:{floor:'cobble',wall:'brick',cover:'metal'}};
const RD_ECHOPYLONS=[[-18,-18],[18,-18],[-18,18],[18,18]];
const RD_ECHOPINS=[...RD_ECHOPYLONS.map(([x,z])=>[x*.85,10,z*.85]),[-36,8,0],[36,8,0],[0,10,-32]];
const RD_PANE=0x6f8fc0,RD_PANELIT=0xbfe0ff;
// A standing shard of mirror in a dark frame.
function rdPane(x,y,z,t,w,h,rand){
  _pbox(x,y,z,t,w+.3,h*.7,.16,0,h*.35,-.06,0x1a1e30,'metal',0,0,0,false,false);
  _pbox(x,y,z,t,w,h*.68,.08,0,h*.35,.06,RD_PANE,'',0,0,0,false,false);
  _pbox(x,y,z,t,.07,h*.55,.02,-w*.22,h*.36,.12,RD_PANELIT,'',0,0,(rand()-.5)*.5,false,false);
  _pcon(x,y,z,t,w*.55,h*.34,3,(rand()-.5)*w*.4,h*.86,0,RD_PANE,'',0,0,(rand()-.5)*.4,false,false);
}
const rdEchoSliver=(x,y,z,a,k,rand)=>_pcon(x,y,z,a,.14*k,.8*k,3,0,.3*k,0,rand()<.5?RD_PANE:RD_PANELIT,'',(rand()-.5)*.9,0,(rand()-.5)*.9,false,false);
RD_BIO.echo={moat:_rdm(0x080a16),hot:_rdm(0x9a7cff),crust:_rdm(0x1e2440),
  wall(x,y,z,t,h){rdPane(x,1.2+Math.abs(x*3+z*7)%3,z,t,1.5,2.6+Math.abs(x+z*5)%3,srng(9700+Math.abs(x*31+z*17)))},
  far(x,z,h){_pcon(x,-8,z,h,h*.1,h*1.3,4,0,h*.65,0,0x34436a,'',0,0,0,false,false)},
  near(x,z,h){for(const [a,b,k] of [[0,0,1],[2.6,.6,.62],[-2.2,-1,.45]]){_pbox(x+a,-8,z+b,h+a,h*.11*k,h*k,h*.04,0,h*k/2,0,0x252c4a,'metal',0,0,0,false,false);_pbox(x+a,-8,z+b,h+a,h*.07*k,h*k*.9,h*.045,0,h*k/2,0,RD_PANE,'',0,0,0,false,false)}},
  cover:[
    // a headless statue on a plinth
    [1.4,3,1.4,(x,z,t,rand)=>{_pbox(x,0,z,t,1.4,.6,1.4,0,.3,0,pc(1),'brick');_pcyl(x,0,z,t,.28,.55,1.5,7,0,1.35,0,pc(3),'stone');_pbox(x,0,z,t,1.1,.3,.45,0,2.2,0,pc(3),'stone');rdEchoSliver(x,2.6,z,t,1.2,rand)}],
    [2.6,2.4,1,(x,z,t,rand)=>{_pbox(x,0,z,t,2.6,.5,1,0,.25,0,pc(1),'stone');rdPane(x,.5,z,t,1.9,2.2,rand)}],
    [1.7,1.6,1.7,(x,z,t,rand)=>rdProp('crate',1,x,0,z,t,1.6,rand()<.5?0x4c4a78:0x3a6070)],
    [2.2,1.6,2.2,(x,z,t,rand)=>{for(let i=0;i<5;i++)_pcon(x,0,z,i*1.3,.25+rand()*.3,1+rand()*1.3,4,i?.6:0,.6,0,i%2?RD_PANE:pc(2),'',(rand()-.5)*.5,0,(rand()-.5)*.5)}],
    [1.3,3,1.3,(x,z,t,rand)=>prop.brokenColumn(x,0,z,rand()*6.28,2.4+rand()*1.6)],
    [1,4,1,(x,z,t,rand)=>{_pcyl(x,0,z,t,.18,.5,3.6,4,0,1.8,0,pc(1),'metal');_psph(x,0,z,t,.34,1,1.3,1,6,0,4,0,0x5ff2ff,'',0,0,0,false,false)}]],
  litter(v,x,z,a,k,rand){
    if(v<3)rdEchoSliver(x,0,z,a,k+v*.2,rand);else if(v===3)rdProp('rubble',k,x,0,z,a);else if(v===4)rdProp('rock',k*.8,x,0,z,a);
    else rdDecal(x,0,z,1.5+rand()*4,.012+rand()*.006,.3+rand()*(v===5?.4:2),rand()<.5?0xaab6d8:0x565f80,a)}};
RDROOM.rdecho={bio:'echo',h:10,floor:[[-20,20,-42,42],[-30,30,-34,34],[-38,38,-24,24],[-44,44,-12,12]],holes:[],start:[0,36],doors:[],stall:[0,24]};
LAYOUTS.rdecho=()=>{const R=RDROOM.rdecho,rand=srng(9719);rdShell(R,rand);
  for(const s of [-1,1]){const xr=(a,b)=>[s*a,s*b].sort((p,q)=>p-q);
    rdDeck(...xr(34,44),-12,12,3);rdStairs(s*28,0,s,0,0,3,6);rdDeck(...xr(38,44),-12,-4,6);rdStairs(s*41,2,0,-1,3,6,3.8);
    for(const t of [-1,1]){rdDeck(...xr(22,30),...[t*24,t*34].sort((p,q)=>p-q),2.5);rdStairs(s*26,t*19,0,t,0,2.5,5)}
    rdStairs(s*18,-38,-s,0,0,5,4)}
  rdDeck(-8,8,-42,-34,5);
  for(const [x,z] of RD_ECHOPYLONS){rdDeck(x-2.5,x+2.5,z-2.5,z+2.5,.5);addBox(x,0,z,2,10,2,pc(0),'brick');addBox(x,10,z,3.6,.5,3.6,pc(3),'metal');rdDecal(x,5,z,2.4,.4,2.4,pc(4));
    _pcon(x,10.5,z,Math.PI/4,1.1,3,4,0,1.5,0,RD_PANE,'')}
  // the broken glass behind the stage, the landmark
  addBox(0,0,-45,24,26,2,pc(1),'metal');_pbox(0,0,-43.9,0,20,22,.1,0,14,0,0x3d527e,'',0,0,0,false,false);
  for(const [x,y,h,t] of [[-4,16,14,.5],[2,12,11,-.7],[5,19,9,.25],[-7,9,8,-.3],[0,21,7,1.2],[7,8,9,.9]])_pbox(x,0,-43.7,0,.18,h,.06,0,y,0,RD_PANELIT,'',0,0,t,false,false);
  for(const s of [-1,1]){addBox(s*13,0,-44,2,30,2,pc(3),'stone');_pcon(s*13,30,-44,0,1.4,5,4,0,2.5,0,RD_PANE,'')}
  _pcon(0,26,-45,0,6,9,3,0,4.5,0,pc(3),'metal',0,0,0,false,false);
  // rings and spokes on the floor, where the last ring closes
  for(const [r,w,c] of [[RD_ECHORING[1],.5,0x8a6bff],[20,.8,0x525a78],[20.8,.25,0x5ff2ff],[4,.4,0xb6bfdc]])for(let i=0;i<16;i++){const a=i*Math.PI/8;rdDecal(Math.sin(a)*r,0,Math.cos(a)*r,r*.4,.018,w,c,a)}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;rdDecal(Math.sin(a)*12,0,Math.cos(a)*12,.35,.014,13,0x6a7398,a)}
  rdClutter(R,rand,22,[R.start,[0,0],[0,14],[0,-14],[14,0],[-14,0],[0,28],[26,19],[-26,19],[26,-19],[-26,-19],[22,0],[-22,0],[22,-38],[-22,-38],[18,-33],[-18,-33],...RD_ECHOPYLONS]);
};
const RD_ECHOMAP=RDMAPS.length;
RDMAPS.push(['The Hall of Echoes','rdecho','rdecho',79,48,'descent']);Object.assign(LAYN,{rdecho:'Rift Descent'});

/* getting in */
function rdEchoEnter(){
  // patched up again if the Magpie came first
  if(RD.finales.nest){P.hp=Math.min(P.maxHp,P.hp+(P.maxHp-P.hp)*.6);RD.tonic=Math.max(RD.tonic,RD_TONICS)}
  RD.mod=null;rdLoad(rdMap(RD_ECHOMAP));RD.phase='echo';rdOmenHud();
  RD.echo={t:2.4,dots:{},ring:null,r:RD_ECHORING[0],ringT:0,tick:0,line:null};
  banner('The Hall of Echoes · it is learning you');tone(110,440,2,.16,'sine');
}
RD_FINALES.push({id:'echo',sign:'ECHO · FINAL',col:0xcfe9ff,ready:()=>true,enter:rdEchoEnter});

/* what it copies */
function rdEchoStyle(w){
  if(w.gauntlet)return 'single';
  if(w.rd)return {kunai:'single',shuriken:'fan',paint:'lob',needler:'auto',bile:'spray'}[w.rd];
  const A=ARCH[w.arch];
  if(A.rail||A.id==='sniper'||A.id==='sniperL')return 'line';
  if(A.flame)return 'spray';
  if(['bazooka','grenade','pmine'].includes(w.proj))return 'lob';
  if(w.pellets>1)return 'fan';
  return w.auto||w.burst||w.energy?'auto':'single';
}
function rdEchoGun(i){const w=WEAP[i];return {lo:LO[i],style:w.melee?'melee':rdEchoStyle(w),el:w.elem||null,n:w.name}}
function rdEchoBlade(){
  if(RD.mel)return {lo:{rd:RD.mel},style:RD.mel,el:RD.melEl,n:`${RD_ELEM[RD.melEl]||''} ${RDW[RD.mel].n}`.trim()};
  const i=MELEES[S.melee|0]?S.melee|0:0;return {lo:{melee:i},style:'melee',el:null,n:MELEES[i].n};
}
// The one in your hand, and for later the next gun or your blade.
function rdEchoCopy(){
  const i=P.wi,j=WEAP.findIndex((w,k)=>k!==i);
  return {one:rdEchoGun(i),two:j<0?rdEchoBlade():rdEchoGun(j),rel:RD_ECHOREL.filter(rdN).sort((a,b)=>rdN(b)-rdN(a)).slice(0,2)};
}

/* the figure: your pilot in dark glass, a broken mirror wheel behind it and your weapon at its side. No gold: that means parry. */
const RD_ECHOSKIN=new THREE.MeshLambertMaterial({color:0x171b30,emissive:0x0c0a24}),RD_ECHOLINE=new THREE.MeshBasicMaterial({color:0xdff6ff}),
  RD_ECHOWHEEL=new THREE.MeshBasicMaterial({color:0x8a6bff}),RD_ECHOSHARD=new THREE.MeshBasicMaterial({color:0xbfe8ff}),
  RD_ECHOORBMAT=new THREE.MeshBasicMaterial({color:0x7fd8ff}),RD_ECHOORBSHELL=new THREE.MeshBasicMaterial({color:0x8a6bff,transparent:true,opacity:.35,depthWrite:false}),
  RD_ECHORINGMAT=new THREE.MeshBasicMaterial({color:0xb44aff,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}),RD_ECHORINGEDGE=new THREE.MeshBasicMaterial({color:0xe0a0ff});
const RD_ECHOAURA={};for(const k in RD_ECHOEL)RD_ECHOAURA[k]=new THREE.SpriteMaterial({map:SOFT,color:RD_ECHOEL[k],transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
function rdEchoHeld(c){
  const l=c.lo,sk=SHOOTERS[S.shooter]||SHOOTERS[0],g=new THREE.Group();
  if(l.gauntlet!==undefined){for(const s of [-1,1])rdAdd(g,new THREE.IcosahedronGeometry(.16),RD_ECHOORBMAT,s*.22,0,0)}
  else g.add(l.rd?rdArmModel(l.rd,sk,true):l.melee!==undefined?buildBlade(l.melee|0,sk):buildGun(l.spec,l.item,sk,false,l.dual));
  const a=new THREE.Sprite(RD_ECHOAURA[c.el||'none']);a.scale.setScalar(1.1);a.position.z=-.25;g.add(a);
  return g;
}
function rdEchoMesh(){
  const g=new THREE.Group(),sk=SHOOTERS[S.shooter]||SHOOTERS[0],h=makeHuman(sk,false,1,{kind:'none',rank:'',pcls:P.pc|0});
  h.traverse(o=>{if(o.isMesh)o.material=o.material===PILOT_GLOW_MAT?RD_ECHOLINE:RD_ECHOSKIN});h.scale.setScalar(1.6);g.add(h);
  const wheel=new THREE.Group();wheel.position.set(0,2.5,.65);g.add(wheel);
  for(let i=0;i<3;i++)rdAdd(wheel,new THREE.TorusGeometry(1.55,.08,5,18,1.55),RD_ECHOWHEEL,0,0,0).rotation.z=i*Math.PI*2/3;
  for(let i=0;i<7;i++){const a=i/7*6.283+.2,r=1.85+(i%3)*.22,s=rdAdd(wheel,new THREE.ConeGeometry(.13,.9+(i%2)*.55,3),RD_ECHOSHARD,Math.cos(a)*r,Math.sin(a)*r,0);s.rotation.z=a-Math.PI/2}
  const hand=new THREE.Group();hand.position.set(.85,1.95,-.45);hand.scale.setScalar(1.7);g.add(hand);
  const glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,2,-.8);glow.scale.setScalar(3.4);glow.visible=false;g.add(glow);
  const ring=rdAdd(g,new THREE.RingGeometry(6,6.5,40),RD_MARK,0,.1,0);ring.rotation.x=-Math.PI/2;ring.visible=false;
  const cone=rdAdd(g,new THREE.RingGeometry(.8,9,16,1,Math.PI/2-.42,.84),RD_ZAPMARK,0,.12,0);cone.rotation.x=-Math.PI/2;cone.visible=false;
  g.userData={human:h,wheel,hand,glow,ring,cone};return g;
}
function rdEchoArm(b,c){
  const E=b.rd,hand=b.mesh.userData.hand;for(const m of hand.children.slice()){hand.remove(m);freeGeo(m)}
  E.W=c;E.act='';E.tell=E.warn=E.lunge=0;E.cd=1.2;hand.add(rdEchoHeld(c));
  burst([b.p[0],b.p[1]+2,b.p[2]],RD_ECHOEL[c.el||'none'],20,7,.5);
}
function rdEchoSpawn(){
  const C=rdEchoCopy(),b=rdBossMake('echo','Your Echo',rdEchoMesh(),[0,.06,-14],RD_ECHOHP,1.6,.55,3.1,
    {ai:rdEchoAI,die:rdEchoDie,cut:rdEchoCut,C,W:C.one,badgeY:5,warn:0,fire:0,shots:0,dashCD:3,dashT:0,dd:[0,0],jumps:0,jumpT:4,grapT:6,pull:null,chain:0,
     duel:false,pips:RD_ECHOPIPS,plate:0,orbT:0,blindT:0,highT:0,waveT:8,novaT:6,leak:0,vec:[0,0,0]});
  rdEchoArm(b,C.one);rdEchoPlate(b);
  const names=C.rel.map(id=>RD_RELICS.find(r=>r.id===id).n);
  banner(`It copies your ${C.one.n}${names.length?' and '+names.join(', '):''}`);
  return b;
}
const rdEchoHas=(b,id)=>b.rd.C.rel.includes(id);
function rdEchoPlate(b){if(rdEchoHas(b,'plate'))b.rd.plate=b.hpMax*.04}

/* damage it takes, from rdBossHurt after armor and the phase floors */
function rdEchoCut(b,dmg){
  const E=b.rd;
  if(E.duel)return E.finish?dmg:0;
  if(rdProps('orb').length){dmg*=.25;if(RD.t>E.leak){E.leak=RD.t+.2;burst([b.p[0],b.p[1]+2,b.p[2]],0x7fd8ff,8,5,.3)}}
  if(E.plate>0){const k=Math.min(E.plate,dmg);E.plate-=k;dmg-=k}
  // the last tenth is only for the duel
  if(E.ph===3)dmg=Math.min(dmg,b.hp-b.hpMax*RD_ECHODUEL);
  return Math.max(0,dmg);
}

/* what its element does to you */
function rdEchoSting(el){
  const X=RD.echo;if(!X||!el||P.dead||RD.inv>0||P.prot>0||P.phT>0||RD.blockT>0)return;
  if(el==='rime'){P.slowT=1.5;P.slowS=.35;return}
  const [n,dmg,gap]={flare:[3,2,.5],blight:[5,1.5,.6],edge:[3,2,.5],volt:[1,5,.45]}[el];X.dots[el]={n,dmg,gap,t:gap};
}
function rdEchoHit(b,dmg,el){
  if(P.dead||RD.inv>0||P.prot>0||P.phT>0)return;
  damagePlayer(dmg,b);rdEchoSting(el);if(rdEchoHas(b,'cinder'))rdEchoSting('flare');
}
function rdEchoBolt(b,ang,dmg){
  const el=b.rd.W.el,o=[b.p[0]-Math.sin(b.yaw)*.9,b.p[1]+2.1,b.p[2]-Math.cos(b.yaw)*.9],q=rdShoot(b,o,ang,dmg,`Echo ${b.rd.W.n}`),cin=rdEchoHas(b,'cinder');
  q.w.onHit=()=>{rdEchoSting(el);if(cin)rdEchoSting('flare')};
  burst(o,RD_ECHOEL[el||'none'],4,3,.25);
}

/* movement: your class speed, dash, double jump and grapple */
// A clear spot about r from the player, at their height, inside the ring.
function rdEchoNear(b,r){
  const lim=RD.echo.ring?RD.echo.r-1:1e9,from=Math.atan2(-P.p[0],-P.p[2]);
  for(const k of [r,r*.6,3])for(let i=0;i<9;i++){
    const a=from+(i?Math.ceil(i/2)*.7*(i%2?1:-1):0),x=P.p[0]+Math.sin(a)*k,z=P.p[2]+Math.cos(a)*k,y=groundAt(x,z,P.p[1]+1,.5);
    if(rdIn(x,z,1)&&hyp(x,z)<lim&&!hitsAt(.55,3.1,x,y+.06,z)&&los([x,y+2,z],[P.p[0],P.p[1]+1.2,P.p[2]]))return [x,y+.06,z];
  }
  return [P.p[0],P.p[1]+.06,P.p[2]];
}
// The duel needs no floor: with no clear one it hangs in the air, never on top of you.
function rdEchoFace(b){
  const p=rdEchoNear(b,9);if(hyp(p[0]-P.p[0],p[2]-P.p[2])>2.5)return p;
  const L=hyp(P.p[0],P.p[2]),x=L>1?-P.p[0]/L:0,z=L>1?-P.p[2]/L:1;return [P.p[0]+x*8,P.p[1],P.p[2]+z*8];
}
function rdEchoBlink(b,p){
  burst([b.p[0],b.p[1]+1.6,b.p[2]],0xbfe8ff,18,7,.4);b.p=p.slice();b.v=[0,0,0];b.rd.pull=null;b.rd.dashT=0;
  burst([b.p[0],b.p[1]+1.6,b.p[2]],0x8a6bff,18,7,.4);tone(1600,500,.2,.12,'triangle');
}
function rdEchoDash(b,dx,dz){
  const E=b.rd,L=hyp(dx,dz)||1;E.dd=[dx/L,dz/L];E.dashT=.24;E.dashCD=(3+RD.rng()*2)*(rdN('anklet')?.9:1);
  burst([b.p[0],b.p[1]+1,b.p[2]],0xbfe8ff,10,5,.3);noise(.12,1800,.8,.2);
  if(rdEchoHas(b,'anklet')){const p=[b.p[0],groundAt(b.p[0],b.p[2],b.p[1]+.6,.2),b.p[2]];rdWarn(p,3,.8,()=>rdBurstAt(p,3,12*rdBossDmg(),b.alive?b:null,0xb27bff))}
}
function rdEchoGrapple(b,to){const E=b.rd;E.pull={to,t:1.3};tone(500,1400,.2,.12,'square')}
// The rope, one box stretched from its hand to the anchor.
function rdEchoRope(b){
  const X=RD.echo,E=b.rd;
  if(!E.pull){if(X.line)X.line.visible=false;return}
  if(!X.line){X.line=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,1),RD_ECHOSHARD);scene.add(X.line)}
  const a=new V3(b.p[0],b.p[1]+2,b.p[2]),c=new V3(...E.pull.to);X.line.visible=true;X.line.position.copy(a).add(c).multiplyScalar(.5);X.line.lookAt(c);X.line.scale.z=a.distanceTo(c)||.01;
}
function rdEchoDrive(b,dt,wx,wz){
  const E=b.rd,sp=8*(pcls().spd||1)*(rdEchoHas(b,'tape')&&!b.ground?1.3:rdEchoHas(b,'tape')?1.08:1)*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45)*.5:1);
  const wl=hyp(wx,wz);if(wl>1){wx/=wl;wz/=wl}
  if(E.pull){
    const g=E.pull,d=[g.to[0]-b.p[0],g.to[1]-b.p[1],g.to[2]-b.p[2]],L=hyp(...d)||1;g.t-=dt;
    b.v=d.map(v=>v/L*26);
    if(L<2.5||g.t<=0){E.pull=null;E.jumps=1;b.v=b.v.map(v=>v*.35);
      // a Rigger chains a second swing
      if(E.chain>0){E.chain--;rdEchoGrapple(b,RD_ECHOPINS[(RD.rng()*RD_ECHOPINS.length)|0])}}
  }else{
    if(E.dashT>0){E.dashT-=dt;b.v[0]=E.dd[0]*22;b.v[2]=E.dd[1]*22;b.v[1]=Math.max(b.v[1],0)}
    else if(b.susT>0){b.v[0]=0;b.v[2]=0}
    else if(b.stun<=0){const k=Math.min(1,dt*(b.ground?8:2.5));b.v[0]+=(wx*sp-b.v[0])*k;b.v[2]+=(wz*sp-b.v[2])*k}
    b.v[1]-=GRAV*dt;
  }
  const r=moveEntity(b,dt);
  if(b.ground)E.jumps=1;
  if((r.hx||r.hz)&&!E.pull){E.block=1.2;if((wx||wz)&&b.ground&&b.jumpCD<=0){b.v[1]=9.2;b.jumpCD=.4}else if(!b.ground&&E.jumps>0&&b.v[1]<2){E.jumps=0;b.v[1]=8.6}}
}
// Where it wants to go this frame, and when it uses your movement to get there.
function rdEchoRoam(b,dt,see,dx,dz,d,range){
  const E=b.rd,dy=P.p[1]-b.p[1];let wx=0,wz=0;
  b.strafeT-=dt;if(b.strafeT<=0){b.strafe=-b.strafe;b.strafeT=.9+RD.rng()*1.6}
  if(!see||d>range+4){[wx,wz]=rdGoto(b,dt,see,dx,dz,d)}
  else{const f=d>range+1.5?1:d<range-2.5?-1:0;wx=dx/d*f-dz/d*b.strafe*.85;wz=dz/d*f+dx/d*b.strafe*.85}
  E.dashCD-=dt;E.jumpT-=dt;E.grapT-=dt;
  if(E.dashCD<=0&&!E.pull){ // mostly sideways, toward its range when far off it
    const f=d>range+4?1:d<range-3?-1:0;rdEchoDash(b,f?dx/d*f:-dz/d*b.strafe,f?dz/d*f:dx/d*b.strafe)}
  if(E.jumpT<=0&&b.ground){E.jumpT=3+RD.rng()*3;b.v[1]=9.2;E.second=.3}
  if(E.second>0){E.second-=dt;if(E.second<=0&&E.jumps>0&&!b.ground){E.jumps=0;b.v[1]=8.6}}
  if(E.grapT<=0&&!E.pull){
    const dual=!!pcls().dualGrap;E.grapT=(dual?5:9)+RD.rng()*3;
    // up to you when you are above it, else to an anchor
    let pins=RD_ECHOPINS.filter(p=>!RD.echo.ring||hyp(p[0],p[2])<RD.echo.r);
    if(dy>2)rdEchoGrapple(b,[P.p[0],P.p[1]+2,P.p[2]]);
    else if(pins.length&&range>7){rdEchoGrapple(b,pins[(RD.rng()*pins.length)|0]);E.chain=dual?1:0}
  }
  return [wx,wz];
}

/* attacks: the copied weapon's kind */
function rdEchoBegin(b,d){
  const E=b.rd,W=E.W,M=RD_ECHOMEL[W.style];
  E.shots++;E.big=rdEchoHas(b,'metro')&&E.shots%4===0?1.5:1;
  if(M){E.act=M.ring?'sweep':'melee';if(M.ring){E.warn=M.tell;tone(200,90,.5,.16,'sawtooth')}else{E.tell=M.tell;E.n=M.twice?2:1;rdChime()}return}
  E.act=W.style;
  if(W.style==='line'){E.warn=.95;E.aim=null;tone(600,1800,.8,.1,'sine')}
  else if(W.style==='lob'){E.warn=.45}
  else if(W.style==='spray'){E.warn=.6;tone(150,300,.5,.16,'sawtooth')}
  else{E.tell=W.style==='single'?.55:.65;rdChime()}
}
function rdEchoDone(b,t){const E=b.rd;E.act='';E.tell=E.warn=E.lunge=0;E.cd=(t??1.3)*(E.ph===3?.7:1)}
function rdEchoAttack(b,dt,adt,see,d){
  const E=b.rd,W=E.W,M=RD_ECHOMEL[W.style],mult=rdBossDmg()*E.big,face=Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);
  if(E.act==='melee'){
    if(E.lunge>0){
      E.lunge-=dt;const x=E.vec;b.v=x.slice();const r=moveEntity(b,dt),ld=hyp(P.p[0]-b.p[0],P.p[2]-b.p[2]),near=Math.abs(P.p[1]-b.p[1])<2.8;
      if(!E.hit&&near&&ld<3.2&&(RD.parryT>0||RD.blockT>0)){E.hit=true;P.hp=Math.min(P.maxHp,P.hp+8);rdFill(b,110);rdParried();b.v=[-x[0]*.25,4,-x[2]*.25];rdEchoDone(b,1.8);return}
      if(!E.hit&&near&&ld<1.8){E.hit=true;rdEchoHit(b,M.dmg*mult,W.el);P.v[0]+=x[0]*.35;P.v[2]+=x[2]*.35;P.v[1]+=4;P.shake=Math.max(P.shake,.4)}
      if(E.lunge<=0||(r.hx||r.hz)){E.lunge=0;b.v=[0,0,0];
        if(--E.n>0){E.tell=M.tell*.7;E.hit=false;rdChime()}else rdEchoDone(b,1.5)}
    }else{
      rdTurn(b,face,8,dt);E.tell-=adt;
      if(E.tell<=0){E.tell=0;const v=[P.p[0]-b.p[0],P.p[1]-b.p[1]+.2,P.p[2]-b.p[2]],L=hyp(...v)||1;E.vec=v.map(n=>n/L*M.sp);E.lunge=Math.min(1,(L+3)/M.sp);E.hit=false;noise(.3,1100,.7,.35);
        if(M.wave)rdEchoBolt(b,0,14*mult)}
    }
  }else if(E.act==='sweep'){
    E.warn-=adt;if(E.warn<=0){noise(.35,240,.8,.6);burst([b.p[0],b.p[1]+1,b.p[2]],RD_ECHOEL[W.el||'none'],30,11,.5);spawnShockRing([b.p[0],b.p[1]+.3,b.p[2]],RD_ECHOEL[W.el||'none'],M.ring,.35);
      // jump it or dash out
      if(d<M.ring&&Math.abs(P.p[1]-b.p[1])<1.4&&RD.inv<=0){rdEchoHit(b,M.dmg*mult,W.el);P.v[1]+=6}rdEchoDone(b,1.4)}
  }else if(E.act==='line'){
    // aims where you are, then fixes the line a moment before firing: move to dodge
    rdTurn(b,face,6,dt);E.warn-=adt;
    const from=[b.p[0],b.p[1]+2.1,b.p[2]];
    if(E.warn>.3||!E.aim){const v=[P.p[0]-from[0],P.p[1]+1-from[1],P.p[2]-from[2]],L=hyp(...v)||1,dir=v.map(n=>n/L),w=rayWorld(from,dir,80);E.aim={dir,len:w?w.t:80}}
    const end=from.map((v,a)=>v+E.aim.dir[a]*E.aim.len);
    if((E.blip=(E.blip||0)-dt)<=0){E.blip=.06;tracer(from,end,0xff3040)}
    if(E.warn<=0){tracer(from,end,RD_ECHOEL[W.el||'none']);tracer(from,end,0xffffff);SFX.sniper();
      const q=[P.p[0]-from[0],P.p[1]+1-from[1],P.p[2]-from[2]],k=clamp(q[0]*E.aim.dir[0]+q[1]*E.aim.dir[1]+q[2]*E.aim.dir[2],0,E.aim.len);
      if(hyp(...q.map((v,a)=>v-E.aim.dir[a]*k))<.9)rdEchoHit(b,24*mult,W.el);
      rdEchoDone(b,1.6)}
  }else if(E.act==='lob'){
    rdTurn(b,face,6,dt);E.warn-=adt;
    if(E.warn<=0){SFX.boomlet();const y=groundAt(P.p[0],P.p[2],P.p[1]+.6,.2),dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2];
      // one on you, two where a dodge would take you
      for(const s of [0,-1,1]){const p=[P.p[0]-dz/d*s*5,y,P.p[2]+dx/d*s*5],t=1+Math.abs(s)*.25,dmg=18*mult;
        rdWarn(p,2.6,t,()=>{const before=P.hp;rdBurstAt(p,2.6,dmg,b.alive?b:null,RD_ECHOEL[W.el||'none']);if(P.hp<before)rdEchoSting(W.el)})}
      rdEchoDone(b,2)}
  }else if(E.act==='spray'){
    if(E.warn>0){rdTurn(b,face,4,dt);E.warn-=adt;if(E.warn<=0){E.fire=1.1;E.tick=0;noise(1,700,.5,.35)}}
    else{rdTurn(b,face,1.3,dt);E.fire-=dt;E.tick-=dt;
      const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw),m=[b.p[0]+fx,b.p[1]+1.8,b.p[2]+fz];
      for(let i=0;i<2;i++){const k=2+Math.random()*7;burst([m[0]+fx*k+(Math.random()-.5)*k*.4,m[1]-Math.random()*1.2,m[2]+fz*k+(Math.random()-.5)*k*.4],RD_ECHOEL[W.el||'none'],3,2,.25)}
      if(E.tick<=0){E.tick=.25;if(d<9&&((P.p[0]-b.p[0])*fx+(P.p[2]-b.p[2])*fz)/d>.9&&Math.abs(P.p[1]-b.p[1])<2.5&&see)rdEchoHit(b,4*mult,W.el)}
      if(E.fire<=0)rdEchoDone(b,1.4)}
  }else if(E.tell>0){ // bolts: all of these can be parried back
    rdTurn(b,face,6,dt);E.tell-=adt;
    if(E.tell<=0){E.tell=0;E.n=W.style==='auto'?6:W.style==='fan'?1:2;E.t=0}
  }else{
    rdTurn(b,face,6,dt);E.t-=adt;
    if(E.t<=0){
      if(W.style==='fan')for(const a of [-.24,-.12,0,.12,.24])rdEchoBolt(b,a,7*mult);
      else if(W.style==='auto')rdEchoBolt(b,(RD.rng()-.5)*.09,6*mult);
      else rdEchoBolt(b,0,13*mult);
      if(rdEchoHas(b,'split')&&RD.rng()<.3)rdEchoBolt(b,.16,6*mult);
      E.t=W.style==='auto'?.12:.45;if(!--E.n)rdEchoDone(b)
    }
  }
}
// The copied Recoil Coil: a shockwave around it now and then.
function rdEchoCoil(b,dt){
  const E=b.rd;E.novaT-=dt;if(E.novaT>0)return;E.novaT=9;
  const p=[b.p[0],groundAt(b.p[0],b.p[2],b.p[1]+.6,.2),b.p[2]];rdWarn(p,6,.9,()=>rdBurstAt(p,6,16*rdBossDmg(),b.alive?b:null,0x7fe8ff));tone(300,900,.8,.1,'sine');
}

/* shield orbs */
function rdEchoOrbMesh(){
  const g=new THREE.Group();rdAdd(g,new THREE.OctahedronGeometry(.32),RD_ECHOORBMAT,0,.5,0);rdAdd(g,new THREE.SphereGeometry(.52,10,8),RD_ECHOORBSHELL,0,.5,0);return g;
}
function rdEchoOrbAI(b){
  const boss=RD.boss;if(!boss||boss.rd.type!=='echo')return;
  const a=b.rd.a+RD.t*1.4,x=boss.p[0]+Math.sin(a)*2.8,z=boss.p[2]+Math.cos(a)*2.8,ok=rdIn(x,z,.3)&&!hitsAt(.4,.9,x,boss.p[1]+.8,z);
  b.p=ok?[x,boss.p[1]+.8,z]:[boss.p[0],boss.p[1]+.8,boss.p[2]];b.mesh.position.set(...b.p);b.mesh.rotation.y=a*2;
}
function rdEchoShield(b){
  const n=RD_ECHOORBS+(RD.om.swarm?1:0);
  for(let i=0;i<n;i++)rdProxyFoe('orb','Shield orb',rdEchoOrbMesh(),[b.p[0],b.p[1]+.8,b.p[2]],Math.round(RD_ECHOORBHP*(RD.om.swarm?.6:1)),1,.45,1,{ai:rdEchoOrbAI,a:i*6.283/n,badgeY:1.5});
}
function rdEchoOrbs(b,dt){
  const E=b.rd,up=rdProps('orb').length;
  if(up){E.had=true;return}
  if(E.had){E.had=false;E.orbT=RD_ECHOORBBACK;rdFill(b,RD_STAG);banner('Shield down · hit it now')}
  E.orbT-=dt;if(E.orbT<=0&&!(E.open>0)){rdEchoShield(b);banner('The orbs are back')}
}
function rdEchoPopOrbs(){for(const o of rdProps('orb')){o.alive=false;o.dyingT=.5;burst(o.p,0x7fd8ff,10,5,.4)}}

/* phases */
function rdEchoPhase(b,ph){
  const E=b.rd;E.ph=ph;E.open=0;E.pull=null;E.chain=0;clearProjs();tone(1200,150,.9,.25,'sawtooth');P.shake=Math.max(P.shake,.4);
  rdEchoArm(b,ph===2?E.C.two:E.C.one);rdEchoPlate(b);E.swapT=8;
  if(ph===2){rdEchoShield(b);E.had=true;banner(`Your ${E.C.two.n} · break the shield orbs`)}
  else{rdEchoPopOrbs();rdEchoRing();banner('The ring closes · stay inside')}
}
function rdEchoRing(){
  const X=RD.echo,g=new THREE.Group();
  rdAdd(g,new THREE.CylinderGeometry(1,1,7,48,1,true),RD_ECHORINGMAT,0,3.5,0).castShadow=false;
  for(const y of [.15,7])rdAdd(g,new THREE.TorusGeometry(1,.006,5,64),RD_ECHORINGEDGE,0,y,0).rotation.x=Math.PI/2;
  g.scale.set(X.r,1,X.r);scene.add(g);X.ring=g;X.ringT=0;
}
function rdEchoRingTick(dt){
  const X=RD.echo;if(!X.ring)return;
  const [a,z,t]=RD_ECHORING;X.ringT+=dt;X.r=Math.max(z,a+(z-a)*X.ringT/t);X.ring.scale.set(X.r,1,X.r);
  X.tick-=dt;if(!P.dead&&P.endT<=0&&hyp(P.p[0],P.p[2])>X.r&&X.tick<=0){X.tick=.5;damagePlayer(7,null);burst([P.p[0],P.p[1]+1,P.p[2]],0xb44aff,10,5,.4);banner('Outside the ring')}
}

/* the last duel: it blinks in front of you and lunges. Three parries end it, nothing else does. */
function rdEchoDuel(b){
  const E=b.rd;E.duel=true;E.open=0;E.act='';E.tell=E.warn=E.lunge=0;E.pull=null;E.cd=1.6;E.pips=RD_ECHOPIPS;clearProjs();rdEchoPopOrbs();rdEchoArm(b,rdEchoBlade());E.cd=1.6;
  b.hp=b.hpMax*RD_ECHODUEL;P.shake=Math.max(P.shake,.5);tone(200,1600,1.2,.22,'sawtooth');banner(`Last duel · parry it ${RD_ECHOPIPS} times (${kb('KeyZ').replace(/<\/?kbd>/g,'')})`);
}
// No collision here: a lunge passes through cover, or a spot behind some crate would leave the duel with no way to end.
function rdEchoDuelAI(b,dt){
  const E=b.rd,face=Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);E.open=0;b.v=[0,0,0];
  if(E.act==='lunge'){
    E.lunge-=dt;for(let a=0;a<3;a++)b.p[a]+=E.vec[a]*dt;
    const d=hyp(P.p[0]-b.p[0],P.p[1]-b.p[1],P.p[2]-b.p[2]);
    if(!E.hit&&d<3.4&&(RD.parryT>0||RD.blockT>0)){
      E.hit=true;E.pips--;rdParried();P.hp=Math.min(P.maxHp,P.hp+12);burst([b.p[0],b.p[1]+2,b.p[2]],0xffffff,30,11,.6);
      for(let a=0;a<3;a+=2)b.p[a]-=E.vec[a]*.12;E.act='';E.lunge=0;E.cd=1.3;
      if(E.pips<=0){E.finish=true;damageBot(b,b.hp+1,'p',false,'Last parry','auto');return}
      b.hp=b.hpMax*RD_ECHODUEL*E.pips/RD_ECHOPIPS;banner(`Parry ${E.pips} more`);return}
    if(!E.hit&&d<1.8){E.hit=true;rdEchoHit(b,18*rdBossDmg(),E.W.el);P.v[0]+=E.vec[0]*.35;P.v[2]+=E.vec[2]*.35;P.v[1]+=4;P.shake=Math.max(P.shake,.4)}
    if(E.lunge<=0){E.act='';E.lunge=0;E.cd=1.1}
    return;
  }
  rdTurn(b,face,10,dt);
  if(E.act==='tell'){E.tell-=dt;if(E.tell<=0){
    E.tell=0;E.act='lunge';E.hit=false;const v=[P.p[0]-b.p[0],P.p[1]-b.p[1]+.1,P.p[2]-b.p[2]],L=hyp(...v)||1;E.vec=v.map(n=>n/L*22);E.lunge=(L+3)/22;noise(.3,1400,.7,.4)}}
  else{E.cd-=dt;if(E.cd<=0){rdEchoBlink(b,rdEchoFace(b));b.yaw=Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);E.act='tell';E.tell=.75+RD.rng()*.35;rdChime();tone(1800,2600,.5,.14,'square')}}
}

function rdEchoAI(b,dt){
  const E=b.rd,u=b.mesh.userData,live=rdLive(),busy=b.stun>0||b.susT>0;
  if(rdPhaseDue(b))rdEchoPhase(b,E.ph+1);
  if(E.ph===3&&!E.duel&&b.hp<=b.hpMax*RD_ECHODUEL+.5)rdEchoDuel(b);
  const dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,adt=dt*rdAtk(b);
  let moving=false;
  if(E.duel){if(live&&!busy)rdEchoDuelAI(b,dt);else{E.act='';E.tell=E.lunge=0;E.cd=Math.max(E.cd,.6);b.v=[0,0,0]}}
  else if(E.open>0){E.open-=dt;rdEchoDone(b,.8);E.pull=null;rdEchoDrive(b,dt,0,0)}
  else if(live){
    const see=rdSight(b),M=RD_ECHOMEL[E.W.style],range=M?(M.ring?M.reach-1.5:M.reach*.6):RD_ECHORANGE[E.W.style];
    if(E.ph===2)rdEchoOrbs(b,dt);
    if(E.ph===3&&!E.act){E.swapT-=dt;if(E.swapT<=0){E.swapT=8;rdEchoArm(b,E.W===E.C.one?E.C.two:E.C.one)}}
    if(rdEchoHas(b,'coil')&&!busy)rdEchoCoil(b,dt);
    if(busy){rdEchoDone(b,.6);rdEchoDrive(b,dt,0,0)}
    else if(E.lunge>0)rdEchoAttack(b,dt,adt,see,d);
    else{
      let [wx,wz]=rdEchoRoam(b,dt,see,dx,dz,d,range);
      if(E.act){rdEchoAttack(b,dt,adt,see,d);wx*=.3;wz*=.3}
      else{E.cd-=adt;if(E.cd<=0&&see&&!E.pull&&(!M||d<M.reach&&Math.abs(P.p[1]-b.p[1])<3))rdEchoBegin(b,d)}
      if(!E.lunge)rdEchoDrive(b,dt,wx,wz);
      moving=true;
    }
    // Never out of reach for long: blind to you, or up where it got stuck, and it steps out in front of you.
    E.blindT=see?0:E.blindT+dt;E.highT=b.p[1]-P.p[1]>4&&!E.pull?E.highT+dt:0;
    if(E.blindT>4||E.highT>4){E.blindT=E.highT=0;rdEchoBlink(b,rdEchoNear(b,range));rdEchoDone(b,1)}
    // and it lives inside the ring
    const R=RD.echo.ring?RD.echo.r-1:0;if(R&&hyp(b.p[0],b.p[2])>R&&!E.lunge){const k=R/hyp(b.p[0],b.p[2]),x=b.p[0]*k,z=b.p[2]*k,y=groundAt(x,z,b.p[1]+1,.5);if(hitsAt(.55,3.1,x,Math.max(y,b.p[1])+.06,z))rdEchoBlink(b,rdEchoNear(b,6));else{b.p[0]=x;b.p[2]=z}}
  }
  if(!E.lunge&&(rdOutside(b.p)||b.p[1]<-2))rdEchoBlink(b,rdEchoNear(b,9));
  if(!b.alive)return;
  // pose
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  animateHuman(u.human,{spd:moving?hyp(b.v[0],b.v[2])*.7:0,fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground||E.duel,vy:b.v[1],aim:0,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:busy||E.open>0,dist:d},dt);
  u.wheel.rotation.z+=dt*(E.ph===3?2.2:E.ph===2?1.1:.5);u.hand.position.y=1.95+Math.sin(RD.t*2.4)*.12+(E.tell>0||E.warn>0?.35:0);
  u.glow.visible=E.tell>0||E.lunge>0;u.ring.visible=E.act==='sweep';u.cone.visible=E.act==='spray';
  b.yawT=b.yaw;b.fireMark=1;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
  rdEchoRope(b);
}

function rdEchoDie(b,dt){
  const m=b.mesh,u=m.userData;
  b.p[1]=Math.max(groundAt(b.p[0],b.p[2],b.p[1]+.3,.6),b.p[1]-dt*9);m.position.y=b.p[1];m.rotation.x=Math.max(-1.3,m.rotation.x-dt*3);u.wheel.rotation.z+=dt*8;
  if(b.rd.ended)return;b.rd.ended=true;u.glow.visible=u.ring.visible=u.cone.visible=false;
  explosion([b.p[0],b.p[1]+2,b.p[2]],6);burst([b.p[0],b.p[1]+2,b.p[2]],0xbfe8ff,50,14,1);SFX.boom();RD.boss=null;RD.queue.length=0;clearProjs();rdEchoClear();
  for(const o of bots)if(o!==b&&o.rd&&o.alive){o.alive=false;o.dyingT=.5;burst([o.p[0],o.p[1]+1,o.p[2]],0x7fd8ff,10,5,.4)}
  if(P.dead||P.endT>0||!RD.echo)return;
  // rdLoot has already paid the usual boss share, so this tops it up to the finale's
  RD.souls+=RD_ECHOSOULS-120;
  const split=RD.sr?rdSpeedSplit():'';tone(392,1568,1.2,.22,'triangle');
  rdRunWon(3.5,`Your Echo is broken · Rift cleared${split}`);
}

/* per frame, from rdTick */
function rdEchoTick(dt){
  const X=RD.echo;if(!X)return;
  if(X.t>0){X.t-=dt;
    if((X.puff=(X.puff||0)-dt)<=0){X.puff=.2;burst([0,1+Math.random()*2.5,-14],0xbfe8ff,8,4,.5)}
    if(X.t<=0)rdEchoSpawn();return}
  rdEchoRingTick(dt);
  for(const el in X.dots){const o=X.dots[el];o.t-=dt;if(o.t>0)continue;
    o.t+=o.gap;o.n--;if(!P.dead&&P.endT<=0){burst([P.p[0],P.p[1]+1,P.p[2]],RD_ECHOEL[el],6,3,.35);damagePlayer(o.dmg*(el==='edge'&&hyp(P.v[0],P.v[2])>3?1.6:1),null)}
    if(o.n<=0)delete X.dots[el]}
}
// The ring, the rope and what is left on you.
function rdEchoClear(){
  const X=RD.echo;if(!X)return;
  for(const k of ['ring','line'])if(X[k]){scene.remove(X[k]);freeGeo(X[k]);X[k]=null}
  X.dots={};
}
function rdEchoFree(){if(!RD.echo)return;rdEchoClear();RD.echo=null}
