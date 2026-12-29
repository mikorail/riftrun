/* ---------- Rift Descent secret stage: the hidden ledge that opens it, and the trap gauntlet ---------- */
// One ledge per fight room, behind a landmark: [x, top, z, width, depth], indexed like the room's RDMAPS entry.
const RD_LEDGES=[[14,10.5,-23.3,6,2.6],[-20.75,9.5,0,2.5,4],[0,11.5,-7.3,6,2.6]];
// Blade, crusher, dart and jet positions. Every trap runs off the stage clock alone, so its timing can be learned.
const RDT={pend:[[40,0],[31,.9],[22,1.8]],crush:[[12,0],[5,1.1],[-2,2.2]],darts:[-9,-11,-13,-15,-17,-19],jets:[[-30,0],[-22,.9],[-14,1.8]],
  gap:[-8,12,-36,-28],beam:[22,-32],shaft:[46,-32],lava:[2.5,1],
  // [dx, dz, top] from the middle of the shaft; the last one is the prize dais
  pads:[[-7.5,-7.5,2],[0,-7.5,4],[7.5,-7.5,6],[7.5,0,8],[7.5,7.5,10],[0,7.5,12],[-7.5,7.5,14],[-7.5,0,16],[-7.5,-7.5,18],[0,-7.5,20],[0,0,22]],
  cps:[[-47,52,0],[-47,-32,-Math.PI/2],[33,-32,-Math.PI/2]],skip:[-47,57]};
const RDT_GEO=(()=>{const g={tile:new THREE.BoxGeometry(1.9,.5,1.9),flame:new THREE.ConeGeometry(.55,3,7).translate(0,1.5,0),dart:new THREE.CylinderGeometry(.03,.09,.8,6).rotateZ(-Math.PI/2),
  gem:new THREE.OctahedronGeometry(.35)};for(const k in g)g[k].userData.shared=true;return g})();
const RDT_MAT=(()=>{const l=(color,emissive)=>new THREE.MeshLambertMaterial({color,emissive}),b=(color,o)=>new THREE.MeshBasicMaterial({color,transparent:o<1,opacity:o,depthWrite:o>=1});
  const mats={iron:l(0x3a3f4a,0x0c0e12),blade:l(0x7d8798,0x10141a),block:l(0x5a4650,0x180c10),tile:l(0x6e5c58,0x0c0808),crack:l(0xd8503a,0x5a1408),red:b(0xff3a2a,1),mark:b(0xff2a2a,.4),
    flame:b(0xff6a1a,.75),gold:b(RD_GOLD,1),off:l(0x2a2e36,0x000000),pad:b(0x5ff2ff,.55),gem:b(0xd9a8ff,1),lamp:b(0x9fe0ff,1),lava:b(0xd8300a,.9)};
  mats.flame.blending=THREE.AdditiveBlending;return mats})();
const rdtBox=(g,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
const rdtNear=(x,z)=>hyp(P.p[0]-x,P.p[2]-z)<18;

/* the secret: reach the ledge in one of the two fight rooms */
// The ledges are in the Cinder rooms, wherever that biome fell in the order. A run without Cinder has no secret stage.
function rdSecretRoll(){const a=RD.seq.findIndex(s=>s.bio==='cinder'&&s.k==='fight'),n=rdGen('secret')()<.5?0:1;RD.sec={i:a<0?-1:a+n,found:false,used:false,o:null}}
function rdSecretPlace(i){
  if(!RD.sec||i!==RD.sec.i||RD.sec.found)return;
  const [lx,y,z,w,d]=RD_LEDGES[RD.seq[i].m],x=RD.mod==='mirror'?-lx:lx,g=new THREE.Group();
  rdtBox(g,w,.5,d,x,y-.25,z,RDT_MAT.iron);for(const s of [-1,1])rdtBox(g,w,.06,.12,x,y,z+s*(d/2-.06),RDT_MAT.gem);
  const gem=new THREE.Mesh(RDT_GEO.gem,RDT_MAT.gem);gem.position.set(x,y+1.1,z);g.add(gem);scene.add(g);
  const box={min:[x-w/2,y-.5,z-d/2],max:[x+w/2,y,z+d/2],col:0x3a3f4a,surf:''};solids.push(box);
  RD.sec.o={g,gem,box,hum:1.5};
}
function rdSecretFree(){
  const o=RD.sec&&RD.sec.o;if(!o)return;RD.sec.o=null;scene.remove(o.g);freeGeo(o.g);
  const k=solids.indexOf(o.box);if(k>=0)solids.splice(k,1);
}
function rdSecretTick(dt){
  const o=RD.sec&&RD.sec.o;if(!o||RD.sec.found)return;
  o.gem.rotation.y+=dt*2;
  const b=o.box,[x,,z]=o.gem.position.toArray();
  // the hint: a faint chime that grows as you get close
  o.hum-=dt;if(o.hum<=0){o.hum=3.5;const v=.012+.05*clamp(1-hyp(P.p[0]-x,P.p[1]-b.max[1],P.p[2]-z)/45,0,1);tone(2093,2093,.5,v,'sine');tone(3136,3136,.7,v*.6,'sine')}
  if(P.ground&&Math.abs(P.p[1]-b.max[1])<.2&&P.p[0]>b.min[0]-.3&&P.p[0]<b.max[0]+.3&&P.p[2]>b.min[2]-.3&&P.p[2]<b.max[2]+.3){
    RD.sec.found=true;o.gem.visible=false;burst(o.gem.position.toArray(),0xd9a8ff,20,6,.6);tone(523,1568,.6,.18,'triangle');
    banner(RD.phase==='fight'||RD.phase==='omen'?'Secret found · a third door opens after the clear':'Secret found · a third door opened');
    if(RD.phase==='doors'&&RD.doors.length)rdSecretDoor();
  }
}
// Called once the other two doors stand.
function rdSecretDoor(){if(RD.sec&&RD.sec.found&&!RD.sec.used&&RD.sec.i===RD.room&&!RD.doors.some(d=>d.kind==='trap'))rdDoor(rdRoomNow().secret,'trap')}

/* the stage: a gallery north, a run east, then a shaft. Static stone is built here, moving parts in rdTrapBuild. */
RDROOM.rdtrap={h:9,floor:[[-52,-42,-26,60],[-52,-36,-40,-24],[-36,36,-36,-28],[14,30,-40,-24],[36,56,-42,-22]],gaps:[RDT.gap],holes:[],start:RDT.cps[0],doors:[],stall:[-47,52]};
LAYOUTS.rdtrap=()=>{const R=RDROOM.rdtrap,rand=srng(6401);rdShell(R,rand,0x6a3a8a);
  const [bx0,bz0]=RDT.beam,[sx,sz]=RDT.shaft;
  // shaft walls carry on far above the corridor's
  for(const [x,z,w,d] of [[35,-32,2,24],[57,-32,2,24],[46,-43,24,2],[46,-21,24,2]]){addBox(x,9,z,w,21,d,pc(1),'brick');rdDecal(x,30,z,w+.4,.5,d+.4,pc(3));rdDecal(x,19,z,w+.1,.5,d+.1,pc(3))}
  // ledges climbing round the shaft: two plinths, then slabs
  RDT.pads.forEach(([dx,dz,top],i)=>{const w=i===10?8:5,h=i<2?top:.6;addBox(sx+dx,top-h,sz+dz,w,h,w,pc(i===10?3:2),'stone');
    for(const s of [-1,1]){rdDecal(sx+dx,top,sz+dz+s*(w/2-.15),w,.05,.3,RD_LIP);rdDecal(sx+dx+s*(w/2-.15),top,sz+dz,.3,.05,w-.6,RD_LIP)}
    // lit edges underneath: from below that is all you see of the next ledge
    if(i>1)for(const s of [-1,1]){rdDecal(sx+dx,top-h-.06,sz+dz+s*(w/2-.1),w,.06,.2,RDT_MAT.lamp);rdDecal(sx+dx+s*(w/2-.1),top-h-.06,sz+dz,.2,.06,w-.4,RDT_MAT.lamp)}});
  // lamps up the shaft, so the ledges read in the shade of the walls
  for(let y=3;y<28;y+=6)for(const [x,z,t] of [[36.1,-40,Math.PI/2],[55.9,-32,-Math.PI/2],[46,-41.9,0],[46,-22.1,Math.PI]])_pbox(x,y,z,t,.3,2.2,.12,0,0,0,y<15?RD_HOT:RDT_MAT.lamp,'',0,0,0,false,false);
  addBox(bx0,0,bz0,1.2,1.2,1.2,pc(0),'metal');
  // red floor bands mark where each trap reaches
  const band=(x,z,w,d)=>rdDecal(x,0,z,w,.02,d,0x7a2a2c);
  for(const [z] of RDT.pend)band(-47,z,10,.5);
  for(const [z] of RDT.crush)for(const s of [-1,1])band(-47,z+s*1.7,10,.25);
  for(const z of RDT.darts)band(-47,z,10,.2);
  for(const [x] of RDT.jets){band(x,-32,1.6,8);for(let i=0;i<6;i++)rdDecal(x,0,-35.3+i*1.32,.9,.05,.9,0x1c2028)}
  for(const s of [-1,1]){rdDecal(RDT.gap[s<0?0:1]+s*.4,0,-32,.5,.03,8,RD_LIP)}
  // litter along the walls, and tall things beyond them
  for(let i=0;i<46;i++){const [x0,x1,z0,z1]=R.floor[i%5===0?1:i%2*2],x=x0+1+rand()*(x1-x0-2),z=z0+1+rand()*(z1-z0-2);
    const edgeX=x1-x0<z1-z0,px=edgeX?(rand()<.5?x0+.7:x1-.7):x,pz=edgeX?z:(rand()<.5?z0+.7:z1-.7);
    if(rdInR([RDT.gap],px,pz))continue;rdProp(['rubble','rock','pallet'][i%3],.35+rand()*.25,px,0,pz,rand()*6.28)}
  for(const [x,z,h] of [[-60,30,34],[-60,-6,26],[-34,-48,30],[2,-48,38],[10,-18,28],[-30,-16,22],[63,-48,44]]){
    addBox(x,0,z,5,h,5,pc(1),'brick');rdDecal(x,h*.6,z,5.8,.6,5.8,pc(3));_pcon(x,h+.6,z,Math.PI/4,3,6,4,0,3,0,pc(0),'metal')}
  prop.chimney(62,0,-12,42,true);prop.flareStack(-30,-8,30,40);prop.flareStack(20,-8,-58,48);
};
RDMAPS.push(['Trap Gauntlet','forge','rdtrap',65,64,'descent']); // index 4; boot.js appends RDMAPS to MAPS
Object.assign(LAYN,{rdtrap:'Rift Descent'});

function rdTrapEnter(){
  RD.sec.used=true;RD.sec.hp=P.hp;RD.mod=null;rdLoad(rdMap(4));RD.phase='trap';rdOmenHud();rdTrapBuild();
  banner('Secret stage · the pad behind you leaves');
}
function rdTrapBuild(){
  const g=new THREE.Group(),T=RD.trap={g,t:0,cp:0,hits:0,done:false,pend:[],crush:[],jets:[],tiles:[],darts:[],emit:[],volley:0,side:0,lava:null,y:-1,rise:0};
  scene.add(g);
  for(const [z,ph] of RDT.pend){
    rdtBox(g,10.4,.5,.6,-47,9.2,z,RDT_MAT.iron);
    const arm=new THREE.Group();arm.position.set(-47,9,z);g.add(arm);
    rdtBox(arm,.22,7,.22,0,-3.5,0,RDT_MAT.iron);
    const blade=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.25,24),RDT_MAT.blade);blade.rotation.x=Math.PI/2;blade.position.y=-7.8;blade.castShadow=true;arm.add(blade);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(1.2,.07,6,24),RDT_MAT.red);rim.position.y=-7.8;arm.add(rim);
    rdtBox(arm,.7,.7,.45,0,-7.8,0,RDT_MAT.iron).rotation.z=Math.PI/4;
    T.pend.push({arm,z,ph,side:0});
  }
  for(const [z,ph] of RDT.crush){
    const m=new THREE.Group();g.add(m);m.position.set(-47,5.5,z);
    rdtBox(m,9.8,2.4,3,0,1.2,0,RDT_MAT.block);rdtBox(m,9.9,.2,3.1,0,.1,0,RDT_MAT.red);for(const x of [-3,3])rdtBox(m,.5,7,.5,x,5.9,0,RDT_MAT.iron);
    const mark=rdtBox(g,9.8,.02,3,-47,.04,z,RDT_MAT.mark);mark.castShadow=false;mark.visible=false;
    T.crush.push({m,mark,z,ph,y:5.5,warned:false});
  }
  for(const z of RDT.darts)for(const s of [-1,1]){const e=rdtBox(g,.2,.35,.5,-47+s*4.92,1,z,RDT_MAT.off);T.emit.push({e,s})}
  for(const [x,ph] of RDT.jets){
    const list=[];for(let i=0;i<6;i++){const f=new THREE.Mesh(RDT_GEO.flame,RDT_MAT.flame);f.position.set(x,0,-35.3+i*1.32);f.visible=false;g.add(f);list.push(f)}
    T.jets.push({x,ph,list,st:0});
  }
  const [x0,x1,z0,z1]=RDT.gap;
  for(let x=x0+1;x<x1;x+=2)for(let z=z0+1;z<z1;z+=2){
    const m=new THREE.Mesh(RDT_GEO.tile,RDT_MAT.tile);m.position.set(x,-.25,z);m.receiveShadow=true;g.add(m);
    const box={min:[x-1,-.5,z-1],max:[x+1,0,z+1],col:0x8796ad,surf:''};solids.push(box);T.tiles.push({m,box,x,z,st:0,t:0});
  }
  const [bx0,bz0]=RDT.beam;T.beam=new THREE.Group();T.beam.position.set(bx0,1.3,bz0);g.add(T.beam);
  rdtBox(T.beam,16.4,.2,.3,0,0,0,RDT_MAT.red);for(const s of [-1,1])rdtBox(T.beam,.7,.5,.5,s*7.8,0,0,RDT_MAT.iron);
  const [sx,sz]=RDT.shaft;T.lava=new THREE.Mesh(new THREE.PlaneGeometry(20,20),RDT_MAT.lava);T.lava.rotation.x=-Math.PI/2;T.lava.position.set(sx,-1,sz);T.lava.visible=false;g.add(T.lava);
  const gem=T.gem=new THREE.Mesh(RDT_GEO.gem,RDT_MAT.gem);gem.scale.setScalar(2);gem.position.set(sx,23.6,sz);g.add(gem);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,.1,24),RDT_MAT.pad);pad.position.set(RDT.skip[0],.07,RDT.skip[1]);g.add(pad);
  const tag=(t,x,y,z)=>{const s=nameTag(t,0x9fe0ff);s.position.set(x,y,z);s.scale.set(3.6,.9,1);g.add(s)};
  tag('SKIP',RDT.skip[0],2.6,RDT.skip[1]);tag('PRIZE',sx,25.4,sz);
}
function rdTrapFree(){
  const T=RD.trap;if(!T)return;RD.trap=null;
  for(const q of T.tiles){const k=solids.indexOf(q.box);if(k>=0)solids.splice(k,1)}
  scene.remove(T.g);freeGeo(T.g);
}

function rdTileSet(q,up){q.box.min[1]=up?-.5:-101;q.box.max[1]=up?0:-100} // moved, not removed, so the collision grid stays right
function rdTrapReset(){
  const T=RD.trap;
  for(const q of T.tiles){q.st=q.t=0;rdTileSet(q,true);q.m.position.y=-.25;q.m.material=RDT_MAT.tile;q.m.visible=true}
  for(const d of T.darts)T.g.remove(d.m);T.darts.length=0;
  T.rise=0;T.y=-1;T.lava.position.y=-1;T.lava.visible=false;
}
// Leaves back to the wing that had the secret door.
function rdTrapLeave(msg){banner(msg);RD.trap.done=true;RD.go=true}
// A trap never kills: at 1 HP it throws you out instead.
function rdTrapHit(){
  const T=RD.trap;T.hits++;P.hp=Math.max(1,P.hp-rdPlate(15));P.lastHurt=perf();SFX.hurt();$('hurt').style.opacity=.6;P.shake=.4;
  if(P.hp<=1){P.hp=Math.min(RD.sec.hp,Math.round(P.maxHp*.35));rdTrapLeave('Thrown out of the secret stage');return} // 1 HP into the next fight would end the run anyway
  const [x,z,yaw]=RDT.cps[T.cp];releaseGrapple();P.p=[x,.06,z];P.v=[0,0,0];P.yaw=yaw;P.pitch=0;P.wr=null;P.slide=0;
  RD.ch=rdMaxCh();RD.cd=RD.dashT=0;RD.dashEnd=false;rdTrapReset();banner('Caught · 15 HP · back to the checkpoint');
}
// From rdTick, in place of the room flow.
function rdTrapTick(dt){
  const T=RD.trap;if(T.done)return;
  T.t+=dt;P.prot=Math.max(P.prot,.5); // nothing but the traps may hurt here
  const [px,py,pz]=P.p,r=P.r,dodge=RD.inv>0,sliding=P.slide>0,top=py+(sliding?P.h:1.8); // crouching is not sliding
  let hit=false;
  T.gem.rotation.y+=dt*1.5;

  for(const q of T.pend){
    const a=.55*Math.sin(T.t*Math.PI*2/2.8+q.ph*2);q.arm.rotation.z=a;
    const x=-47+7.8*Math.sin(a),y=9-7.8*Math.cos(a),side=a>0?1:-1;
    if(side!==q.side){q.side=side;if(rdtNear(x,q.z))noise(.3,500,.8,.16)}
    if(!dodge&&Math.abs(pz-q.z)<.13+r&&Math.abs(px-x)<1.1+r&&py<y+1.2&&top>y-1.1)hit=true;
  }
  // up 1.5 s, shakes .6 s, slams, holds, rises. Down, it leaves just room to slide under.
  for(const q of T.crush){
    const u=(T.t+q.ph)%3.6,warn=u>=1.5&&u<2.1;
    q.y=u<2.1?5.5:u<2.25?5.5-4.2*(u-2.1)/.15:u<2.8?1.3:1.3+4.2*(u-2.8)/.8;
    q.m.position.y=q.y;q.m.position.x=-47+(warn?Math.sin(T.t*70)*.12:0);q.mark.visible=u>=1.5&&u<2.8;
    if(warn&&!q.warned&&rdtNear(-47,q.z))tone(160,90,.5,.12,'sawtooth');
    if(q.warned&&!warn&&rdtNear(-47,q.z))noise(.3,160,.6,.45);
    q.warned=warn;
    if(!dodge&&Math.abs(pz-q.z)<1.4+r&&top>q.y+.02)hit=true;
  }
  // darts: the slots glow gold, then both the slot and the darts it fires can be read as "parry this"
  const was=T.volley,u=T.t%2.2,n=(T.t/2.2)|0;
  for(const q of T.emit)q.e.material=u>1.5&&q.s===((n&1)?1:-1)?RDT_MAT.gold:RDT_MAT.off;
  if(u>1.5&&u-dt<=1.5&&rdtNear(-47,-14))rdChime();
  if(n!==was){T.volley=n;const s=(n&1)?-1:1; // the side that just glowed
    for(const z of RDT.darts){const m=new THREE.Mesh(RDT_GEO.dart,RDT_MAT.gold);m.position.set(-47+s*4.7,1,z);m.scale.x=-s;T.g.add(m);T.darts.push({m,v:-s*15})}
    if(rdtNear(-47,-14))noise(.18,2200,1,.2)}
  let parried=false;
  for(let i=T.darts.length-1;i>=0;i--){const q=T.darts[i],m=q.m.position;m.x+=q.v*dt;
    let gone=Math.abs(m.x+47)>4.9;
    if(RD.parryT>0&&hyp(m.x-px,m.y-py-1.1,m.z-pz)<2.2){gone=parried=true;burst(m.toArray(),0x5ff2ff,6,5,.3)}
    else if(!gone&&!dodge&&Math.abs(m.x-px)<.3+r&&Math.abs(m.z-pz)<.12+r&&py<m.y+.07&&py+P.h>m.y-.07){hit=true;gone=true}
    if(gone){T.g.remove(q.m);T.darts.splice(i,1)}
  }
  if(parried){RD.ch=Math.min(rdMaxCh(),RD.ch+1);rdParried()}
  for(const q of T.jets){
    const u=(T.t+q.ph)%2.7,st=u<1.4?0:u<1.9?1:2;
    for(let i=0;i<6;i++){const f=q.list[i];f.visible=st>0;if(st)f.scale.set(st===1?.4:1,st===1?.1+.04*Math.sin(T.t*30+i):.9+.1*Math.sin(T.t*22+i*2),st===1?.4:1)}
    if(st!==q.st){q.st=st;if(rdtNear(q.x,-32)){if(st===1)noise(.5,3200,2,.1);else if(st===2)noise(.8,600,.5,.35)}}
    if(st===2&&!dodge&&Math.abs(px-q.x)<.55+r&&py<2.8)hit=true;
  }
  // tiles: shake when stood on, drop, come back
  for(const q of T.tiles){
    if(q.st===0){if(P.ground&&Math.abs(py)<.1&&Math.abs(px-q.x)<1+r*.6&&Math.abs(pz-q.z)<1+r*.6){q.st=1;q.t=.55;q.m.material=RDT_MAT.crack;tone(240,120,.12,.07,'square')}}
    else if(q.st===1){q.t-=dt;q.m.position.y=-.25+Math.sin(T.t*60+q.x+q.z)*.04;if(q.t<=0){q.st=2;q.t=3;rdTileSet(q,false)}}
    else{q.t-=dt;q.m.position.y-=14*dt;q.m.visible=q.m.position.y>-8;
      if(q.t<=0&&!(py<.05&&Math.abs(px-q.x)<1+r&&Math.abs(pz-q.z)<1+r)){q.st=0;rdTileSet(q,true);q.m.position.y=-.25;q.m.material=RDT_MAT.tile;q.m.visible=true}}
  }
  const [bx0,bz0]=RDT.beam,a=T.t*1.4,dx=px-bx0,dz=pz-bz0;T.beam.rotation.y=a;
  if(!dodge&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<8.2&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<.15+r&&py<1.4&&top>1.2)hit=true;

  // lava starts once you are in the shaft. Floating makes each jump slower, so it rises slower too.
  const [sx,sz]=RDT.shaft,inShaft=px>37&&Math.abs(pz-sz)<10;
  if(!T.rise&&inShaft){T.rise=.001;banner('Lava rising · climb');tone(440,880,.45,.16,'sawtooth')}
  if(T.rise){T.rise+=dt;if(T.rise>RDT.lava[0])T.y=Math.min(21.4,T.y+RDT.lava[1]*(RD.om.lowg?.7:1)*dt);
    T.lava.position.y=T.y;T.lava.visible=T.y>-.5;if(inShaft&&py<T.y-.05)hit=true}

  if(py<-2||rdOutside(P.p))hit=true; // down the pit, or over a wall
  if(hit){rdTrapHit();return}
  if(T.cp<1&&pz<-27&&px<-37){T.cp=1;banner('Checkpoint 1 of 3');tone(600,900,.15,.12,'sine')}
  if(T.cp<2&&px>31&&px<37&&Math.abs(pz+32)<4){T.cp=2;banner('Checkpoint 2 of 3');tone(600,900,.15,.12,'sine')}
  if(P.ground&&py>21.9&&Math.abs(px-sx)<4.3&&Math.abs(pz-sz)<4.3){ // checkpoint 3 is the prize
    T.done=true;T.gem.visible=false;releaseGrapple();tone(400,1200,.4,.18,'triangle');
    const clean=!T.hits;rdOffer();RD.pearls++;if(clean)rdRare('No hits · a pearl');else banner('Prize · a pearl');
  }
  else if(P.ground&&py<.5&&hyp(px-RDT.skip[0],pz-RDT.skip[1])<1.6)rdTrapLeave('Skipped the secret stage');
}
