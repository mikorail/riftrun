/* ---------- Rift Descent secret boss: the Rift Magpie. Three feathers, its Nest, the theft and the way back. Only S.rd.magpie is saved ---------- */
const RD_FEATHERN=3,RD_HOARDCAP=4,RD_DROPT=10,RD_MAGSOULS=480;

/* feathers: one per biome, on a ledge of its hub, a wing or its vault. Rolled once, kept on the node. Spots are unmirrored. */
const RD_FEATHERAT={
  hub:[[-15,3,-26],[10,3,26]],vault:[[16,3,-10]],
  rd1:[[19,3,-23],[-20,3,-31]],rd2:[[-22,2.5,-28],[-34,6,-8]],rd3:[[38,6,-8],[-38,5.5,-16]],
  rdf1:[[22,6,-10],[-22,2.5,-10]],rdf2:[[34,3,8],[-26,3,34]],rdf3:[[-36,6,-32],[35,6,31]],
  rdm1:[[-36,6,-33],[22,3,26]],rdm2:[[30,5,-26],[-30,3,26]],rdm3:[[-36,3,12],[0,3,-34]],
};
function rdFeatherRoll(){
  const rand=rdGen('feathers');
  for(let bi=0;bi<RD.seq.length/RD_PER;bi++){
    const s=RD.seq[bi*RD_PER+[0,1,2,4][(rand()*4)|0]],list=RD_FEATHERAT[s.k==='fight'?RDMAPS[s.m][2]:s.k];
    s.feather={at:list[(rand()*list.length)|0],got:false};
  }
}
const rdFeathers=()=>RD.seq.filter(s=>s.feather&&s.feather.got).length;
const rdFeatherText=()=>`Rift Feathers ${rdFeathers()} of ${RD_FEATHERN}`;
const RD_QUILL=new THREE.MeshLambertMaterial({color:0x39406a,emissive:0x1c2050}),RD_QUILLTIP=new THREE.MeshBasicMaterial({color:0xbff4ff}),
  RD_GLINT=new THREE.SpriteMaterial({map:SOFT,color:0xd8fbff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
function rdFeatherPlace(s){
  const F=s.feather;if(!F||F.got)return;
  const [x,y,z]=F.at,fx=worldG.userData.flip?-x:x,g=new THREE.Group(),q=new THREE.Group();
  rdAdd(q,new THREE.CylinderGeometry(.015,.03,1,5),RD_QUILLTIP,0,0,0);
  rdAdd(q,new THREE.ConeGeometry(.17,.75,4),RD_QUILL,0,.16,0).scale.z=.2;
  rdAdd(q,new THREE.ConeGeometry(.06,.2,4),RD_QUILLTIP,0,.62,0).scale.z=.2;
  q.rotation.z=.45;g.add(q);
  const glint=new THREE.Sprite(RD_GLINT);g.add(glint);
  g.position.set(fx,y+1,z);scene.add(g);RD.feather={g,q,glint,F,p:[fx,y,z],t:0,chime:1};
}
function rdFeatherFree(){const f=RD.feather;if(!f)return;RD.feather=null;scene.remove(f.g);freeGeo(f.g)}
function rdFeatherTick(dt){
  const f=RD.feather;if(!f)return;
  f.t+=dt;f.q.rotation.y+=dt*1.2;f.g.position.y=f.p[1]+1+Math.sin(f.t*2)*.08;
  f.glint.scale.setScalar(.1+.7*Math.pow(Math.max(0,Math.sin(f.t*1.9)),8)); // a short flash now and then
  const d=hyp(P.p[0]-f.p[0],P.p[2]-f.p[2]),dy=P.p[1]-f.p[1];
  f.chime-=dt;if(f.chime<=0){f.chime=4;if(d<14)tone(2600,3900,.35,.02+.05*(1-d/14),'sine')}
  if(d>1.5||Math.abs(dy)>1.6)return;
  f.F.got=true;burst([f.p[0],f.p[1]+1,f.p[2]],0xbff4ff,24,6,.7);tone(1320,2640,.6,.16,'sine');rdFeatherFree();
  banner(rdFeathers()<RD_FEATHERN?rdFeatherText():'Three feathers · something waits past the last boss');
}

/* the nest: its own room, outside RD.seq. RD.room stays on the last boss. */
THEMES.rdnest={sky:[0x0c0a1e,0x55477a,0x120e1c],fog:0x3a3458,fogN:70,fogF:260,ground:0x6a6480,pal:[0x7c7698,0x38344e,0x938cb0,0xaaa4c4,0x5ff2ff,0x4a7f9a,0x5c5670],hemi:[0xdcd4ff,0x2c2438,.85],sun:[0xe8e4ff,.75],grav:1,surf:{floor:'cobble',wall:'brick',cover:'metal'}};
const RD_LOOT=[0xc8d4e0,0x5ff2ff,0xb27bff,0x7a8694,0xd05a6a,0x46d07a,0x4a86ff];
// A heap of other people's things. No gold: that means parry.
function rdHoardPile(x,y,z,rand,r){
  for(let i=0;i<r*14;i++){const a=rand()*6.283,d=rand()*r,h=Math.max(.1,(r-d)*.6*rand()),c=RD_LOOT[(rand()*RD_LOOT.length)|0],px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,t=rand()*6;
    if(i%4===0)_psph(px,y,pz,0,.14+rand()*.14,1,1,1,6,0,h,0,c,'metal',0,0,0,false,false);
    else if(i%4===1)_pcon(px,y,pz,t,.16,.45,4,0,h,0,c,'',rand(),0,rand(),false,false);
    else if(i%4===2){_pbox(px,y,pz,t,.7,.16,.14,0,h,0,0x3a4150,'metal',0,0,rand()*.6-.3,false,false);_pbox(px,y,pz,t,.14,.3,.12,-.18,h-.18,0,c,'metal',0,0,0,false,false)}
    else _pbox(px,y,pz,t,.3+rand()*.3,.25,.3+rand()*.2,0,h,0,c,'metal',rand()*.5,0,rand()*.5,false,false)}
}
const rdStick3=(x,y,z,a,len,rand)=>_pcyl(x,y,z,a,.07,.12,len,5,0,.25+rand()*.5,0,rand()<.5?0x3a3246:0x57505e,'planks',0,0,Math.PI/2+(rand()-.5)*.5,false,false);
RD_BIO.nest={moat:_rdm(0x0e0a1c),hot:_rdm(0x6ae4ff),crust:_rdm(0x2a2440),
  wall(x,y,z,t,h){prop.vines(x,h,z,t,1.6,2+Math.abs(x*5+z*3)%4)},
  far(x,z,h){rdProp('deadTree',h/5,x,-8,z,h,5.2)},
  near(x,z,h){_pcyl(x,-8,z,0,.6,1.6,h,6,0,h/2,0,0x2c2640,'metal',0,0,0,false,false);for(let k=0;k<9;k++)_pcyl(x,-8,z,k*.7,.12,.2,9,5,0,h-2+(k%3),0,0x4a4260,'planks',0,0,Math.PI/2+(k%2?.3:-.3),false,false)},
  cover:[
    [2.2,1.4,2.2,(x,z,t,rand)=>rdHoardPile(x,0,z,rand,1.3)],
    [1.7,1.6,1.7,(x,z,t,rand)=>rdProp('crate',1,x,0,z,t,1.6,rand()<.5?0x5a4a78:0x3a5a6a)],
    [3,.9,.9,(x,z,t,rand)=>{rdProp('fallenLog',1.6,x,0,z,t,2.2)}],
    [1.4,2.6,1.4,(x,z,t,rand)=>{_pcyl(x,0,z,t,.35,.6,2.6,7,0,1.3,0,0x46405a,'brick');for(let k=0;k<6;k++)rdStick3(x,2+k*.12,z,k*1.05,2,rand)}],
    [1.5,1.5,1.5,(x,z,t,rand)=>{rdProp('barrel',1,x-.35,0,z,t,0x4a5a6a);rdProp('barrel',.8,x+.4,0,z+.2,t,0x6a4a6a)}],
    [1.2,3.4,1.2,(x,z,t,rand)=>prop.deadTree(x,0,z,rand()*6,4+rand()*2)]],
  litter(v,x,z,a,k,rand){
    if(v<3)rdStick3(x,0,z,a,1.2+rand()*2,rand);else if(v===3)rdHoardPile(x,0,z,rand,.45);else if(v===4)rdProp('rock',k*.8,x,0,z,a);
    else rdDecal(x,0,z,1.5+rand()*3,.012+rand()*.006,.5+rand(),rand()<.5?0x3a3250:0x8a84a8,a)}};
const RD_PERCHES=[[-22,-18],[22,-18],[-22,14],[22,14]];
RDROOM.rdnest={bio:'nest',h:11,floor:[[-20,20,-40,40],[-30,30,-32,32],[-40,40,-20,20],[-44,-40,-8,8],[40,44,-8,8]],holes:[],start:[0,34],doors:[],stall:[0,24],exits:[[-6,26,0],[6,26,0]]};
// Where the way on shows up in each boss arena.
for(const [k,z] of [['rdboss',30],['rdfboss',28],['rdmboss',28]])RDROOM[k].exits=[[-5,z,0],[5,z,0]];
LAYOUTS.rdnest=()=>{const R=RDROOM.rdnest,rand=srng(9601);rdShell(R,rand);
  // the bowl in the middle
  rdDeck(-6,6,-6,6,1.5);for(const s of [-1,1])rdStairs(s*9,0,-s,0,0,1.5,6);
  // side terraces, then a shelf above each
  for(const s of [-1,1]){const xr=(a,b)=>[s*a,s*b].sort((p,q)=>p-q);
    rdDeck(...xr(30,40),-12,12,3);rdStairs(s*24,0,s,0,0,3,6);rdDeck(...xr(36,40),-12,-4,6);rdStairs(s*38,2,0,-1,3,6,3.8);
    rdDeck(...xr(22,30),22,30,2.5);rdStairs(s*17,26,s,0,0,2.5,5);
    rdStairs(s*20,-36,-s,0,0,6,6)}
  rdDeck(-8,8,-40,-32,6);
  // four perches to grapple to
  for(const [x,z] of RD_PERCHES){rdDeck(x-3,x+3,z-3,z+3,.5);addBox(x,0,z,2,9,2,pc(0),'brick');addBox(x,9,z,5,.6,5,pc(3),'metal');rdDecal(x,6,z,2.6,.4,2.6,pc(4));
    for(let k=0;k<10;k++)rdStick3(x+Math.cos(k*.63)*2.5,9.3,z+Math.sin(k*.63)*2.5,-k*.63+Math.PI/2,2,rand)}
  // a woven rim round the bowl and round the hoard at the back
  for(let i=0;i<44;i++){const a=i/44*6.283;if(Math.abs(Math.sin(a))>.3)rdStick3(Math.sin(a+1.571)*8.5,0,Math.cos(a+1.571)*8.5,a+1.571+(rand()-.5)*.6,2.4,rand)}
  for(const [x,y,z,r] of [[-34,3,8,2],[34,3,8,2],[0,6,-37,2.4],[0,1.5,-4,1.3],[-26,0,-26,2.4],[26,0,-26,2.4],[-38,0,16,1.6],[38,0,16,1.6],[-12,0,36,1.4],[12,0,36,1.4],[-26,2.5,28,1.2],[26,2.5,28,1.2]])rdHoardPile(x,y,z,rand,r);
  // the thrown-together mast behind it, a landmark
  addBox(0,0,-44,4,24,3,pc(1),'metal');rdHoardPile(0,24,-44,rand,3);for(let k=0;k<14;k++)rdStick3(0,19+k*.4,-44,k*.9,9,rand);
  rdClutter(R,rand,18,rdKeep(R,[0,0],[0,26],[-10,0],[10,0],[-6,26],[6,26],...RD_PERCHES,[-22,0],[22,0],[-15,26],[15,26],[-20,-36],[20,-36],[0,-14]));
};
const RD_NESTMAP=RDMAPS.length;
RDMAPS.push(['The Nest','rdnest','rdnest',77,46,'descent']);Object.assign(LAYN,{rdnest:'Rift Descent'});

function rdNestEnter(){
  RD.mod=null;rdLoad(rdMap(RD_NESTMAP));RD.phase='nest';rdOmenHud();
  WEAP.forEach((w,i)=>w.slot=i); // so a stolen gun goes back where it was
  RD.nest={t:2.2,held:[],drops:[],taken:[]};
  banner('The Nest · it takes what it can reach');
}
RD_FINALES.push({id:'nest',sign:'THE NEST',col:0x9fdcff,ready:()=>rdFeathers()>=RD_FEATHERN,enter:rdNestEnter});

/* theft. An item is {rel,n} or {gun,...}: the very WEAP and LO entries, so element, trait, venom name and ammo come back as they were. */
const rdGuns=()=>WEAP.filter(w=>!w.melee&&!w.gauntlet).length;
const rdItemName=o=>o.gun?o.w.name:`${RD_RELICS.find(r=>r.id===o.rel).n}${o.n>1?` ×${o.n}`:''}`;
function rdGunsChanged(){P.reloadT=0;P.burstQ=0;P.spin=0;P.spray=0;P.dualSide=1;P.ads=0;vmSwap=1;rebuildGuns();buildAbil()}
// One relic stack, or the gun in hand. Never the last gun, never the melee. Null when there is nothing to take.
function rdSteal(){
  const N=RD.nest,i=P.wi,rels=Object.keys(RD.rel).filter(rdN),gun=rdGuns()>1&&!WEAP[i].melee&&!WEAP[i].gauntlet;
  if(!gun&&!rels.length)return null;
  const rand=rdGen('theft');let o;
  if(gun&&(!rels.length||rand()<.5)){
    o={gun:true,list:LO,lo:LO[i],w:WEAP[i],ammo:P.ammo[i],heat:P.heat[i],heatT:P.heatT[i],over:P.overheat[i],res:P.res[i]};
    for(const a of [LO,WEAP,P.ammo,P.heat,P.heatT,P.overheat,P.res])a.splice(i,1);
    P.wi=Math.min(i,WEAP.length-1);rdGunsChanged();
  }else{const id=rels[(rand()*rels.length)|0];o={rel:id,n:rdN(id)};delete RD.rel[id]}
  N.held.push(o);N.taken.push(o);
  banner(`Stolen · ${rdItemName(o)}`);tone(900,180,.4,.2,'sawtooth');
  return o;
}
function rdGiveBack(o){
  if(o.rel){RD.rel[o.rel]=rdN(o.rel)+o.n;return}
  if(o.list!==LO)return; // the loadout was rebuilt since, so this gun is already gone with the run
  let i=WEAP.findIndex(w=>w.slot>o.w.slot);if(i<0)i=WEAP.length;
  for(const [a,v] of [[LO,o.lo],[WEAP,o.w],[P.ammo,o.ammo],[P.heat,o.heat],[P.heatT,o.heatT],[P.overheat,o.over],[P.res,o.res]])a.splice(i,0,v);
  if(P.wi>=i)P.wi++;
  const reload=P.reloadT;rdGunsChanged();P.reloadT=reload;
}
function rdPickupFree(q){scene.remove(q.g);freeGeo(q.g)}
// Everything it holds or has dropped. From rdSettle (win or death), and before the room goes (quit, restart).
function rdLootReturn(){
  const N=RD.nest;if(!N)return;
  for(const q of N.drops){rdPickupFree(q);rdGiveBack(q.o)}
  for(const o of N.held)rdGiveBack(o);
  N.drops.length=N.held.length=0;rdHoardShow();
}
function rdNestFree(){if(!RD.nest)return;rdLootReturn();RD.nest=null}

/* what you see of an item, in the cage and on the floor */
const RD_GEMMAT=RD_LOOT.map(c=>new THREE.MeshBasicMaterial({color:c}));
function rdItemMesh(o){
  const g=new THREE.Group();
  if(o.gun){const l=o.lo,sh=SHOOTERS[S.shooter]||SHOOTERS[0];g.add(l.rd?rdArmModel(l.rd,sh,true):buildGun(l.spec,l.item,sh,false,l.dual));return g}
  const c=RD_GEMMAT[RD_RELICS.findIndex(r=>r.id===o.rel)%RD_GEMMAT.length];
  for(let i=0;i<Math.min(o.n,3);i++)rdAdd(g,new THREE.OctahedronGeometry(.22),c,(i-(Math.min(o.n,3)-1)/2)*.36,i%2*.12,0);
  return g;
}
function rdHoardShow(){
  const b=RD.boss;if(!b||b.rd.type!=='magpie')return;
  const h=b.mesh.userData.hoard;for(const m of h.children.slice()){h.remove(m);freeGeo(m)}
  RD.nest.held.forEach((o,i)=>{const m=rdItemMesh(o);m.position.set((i%3-1)*.34,((i/3)|0)*.42-.3,0);m.scale.setScalar(o.gun?.8:.9);if(o.gun)m.rotation.y=Math.PI/2;h.add(m)});
}
// Stolen relics make it a little stronger, up to a cap.
const rdHoardK=()=>RD.nest?Math.min(RD_HOARDCAP,RD.nest.held.reduce((n,o)=>n+(o.rel?o.n:0),0)):0;

/* recovery: an opening spills the cage. What is left lying goes back in. */
function rdDropSpot(b,i){
  for(let k=0;k<24;k++){
    const a=(i*2.4+k*.8)%6.283,r=2.6+(k%3),x=b.p[0]+Math.sin(a)*r,z=b.p[2]+Math.cos(a)*r,y=groundAt(x,z,3.1,.3);
    if(rdIn(x,z,1)&&!hitsAt(.5,1.5,x,y+.06,z))return [x,y,z];
  }
  return [RD.safe[0],RD.safe[1],RD.safe[2]];
}
function rdSpill(b){
  const N=RD.nest;if(!N.held.length)return;
  N.held.splice(0).forEach((o,i)=>{
    const p=rdDropSpot(b,i),g=new THREE.Group(),m=rdItemMesh(o);m.position.y=1;g.add(m);
    const s=new THREE.Sprite(RD_GLINT);s.position.y=1;s.scale.setScalar(1.3);g.add(s);
    const tag=nameTag(o.gun?'YOUR GUN':rdItemName(o),0x9fe8ff);tag.position.y=2.1;tag.scale.set(3,.75,1);g.add(tag);
    g.position.set(...p);scene.add(g);N.drops.push({o,p,g,m,t:RD_DROPT});
  });
  rdHoardShow();banner('The cage is open · take your things back');SFX.boomlet();
}
function rdDropTick(dt){
  const N=RD.nest;
  for(let i=N.drops.length-1;i>=0;i--){
    const q=N.drops[i];q.t-=dt;q.m.rotation.y+=dt*2.5;q.g.visible=q.t>3||Math.sin(q.t*18)>-.3;
    const got=hyp(P.p[0]-q.p[0],P.p[2]-q.p[2])<1.7&&Math.abs(P.p[1]-q.p[1])<2.2;
    if(!got&&q.t>0)continue;
    N.drops.splice(i,1);rdPickupFree(q);
    if(got){rdGiveBack(q.o);banner(`Taken back · ${rdItemName(q.o)}`);tone(520,1560,.3,.16,'sine')}
    else{N.held.push(q.o);rdHoardShow();tone(500,160,.3,.14,'sawtooth');banner('It snatched back what you left')}
  }
}
// From rdTick.
function rdNestTick(dt){
  const N=RD.nest;if(!N)return;
  if(N.t>0){N.t-=dt;if(N.t<=0)rdMagpie()}
  rdDropTick(dt);
}

/* the bird. A decoy is the same shape with an empty cage and no glint. */
const RD_CROW=new THREE.MeshLambertMaterial({color:0x262c3c,emissive:0x0a0e1a}),RD_SHEEN=new THREE.MeshLambertMaterial({color:0x3c3a72,emissive:0x141238}),
  RD_BEAK=new THREE.MeshLambertMaterial({color:0xc8d4e0,emissive:0x2a3440}),RD_PEEK=new THREE.MeshBasicMaterial({color:0x9ff4ff});
function rdMagpieMesh(decoy){
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const box=(w,h,d,x,y,z,m,to)=>rdAdd(to||body,new THREE.BoxGeometry(w,h,d),m,x,y,z),cyl=(a,b,h,x,y,z,m,to)=>rdAdd(to||body,new THREE.CylinderGeometry(a,b,h,6),m,x,y,z);
  for(const s of [-1,1]){
    cyl(.09,.07,1.2,s*.45,1.05,.15,RD_CROW).rotation.x=-.3;cyl(.07,.1,.8,s*.45,.4,.1,RD_BEAK).rotation.x=.35;
    for(const a of [-.5,0,.5,Math.PI])rdAdd(body,new THREE.ConeGeometry(.07,.55,4),RD_BEAK,s*.45-Math.sin(a)*.25,.08,-Math.cos(a)*.25).rotation.set(-Math.PI/2,a,0,'YXZ');
  }
  box(1.3,.3,.9,0,1.55,.05,RD_CROW);box(1.6,.35,1,0,3.35,.05,RD_CROW);
  // the hoard cage: bars round the front of the chest
  for(let i=0;i<9;i++){const a=(i/8-.5)*3.6;cyl(.035,.035,1.55,Math.sin(a)*.72,2.45,-Math.cos(a)*.72,RD_BEAK)}
  for(const y of [1.75,2.45,3.15]){const t=rdAdd(body,new THREE.TorusGeometry(.73,.045,5,22,3.9),RD_BEAK,0,y,0);t.rotation.set(Math.PI/2,0,Math.PI*1.5-1.95)}
  const back=rdAdd(body,new THREE.ConeGeometry(.85,2.4,7),RD_CROW,0,2.4,.75);back.rotation.x=2.9;
  const hoard=new THREE.Group();hoard.position.set(0,2.45,-.1);body.add(hoard);
  // ragged wings: blades of uneven length hung from each shoulder
  const wings=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.8,3.3,.2);body.add(w);
    box(1.6,.14,.2,s*.8,0,0,RD_CROW,w);box(1.5,.1,.16,s*2.2,-.1,.1,RD_CROW,w);
    for(let i=0;i<8;i++){const len=[1.1,1.7,1.3,2.1,1.5,2.4,1.8,1.4][i],f=box(.3,len,.05,s*(.35+i*.36),-len/2-i*.015,.1+(i%2)*.09,i%3?RD_CROW:RD_SHEEN,w);f.rotation.z=s*(i*.06-.05)}
    return w});
  for(let i=0;i<5;i++){const f=box(.22,.06,1.8+(i%2)*.7,(i-2)*.24,1.6-(i%2)*.1,1.7,i%2?RD_SHEEN:RD_CROW);f.rotation.set(.35,(i-2)*.14,0)}
  cyl(.16,.3,.9,0,3.8,-.2,RD_CROW).rotation.x=-.35;
  const head=new THREE.Group();head.position.set(0,4.3,-.45);body.add(head);
  rdAdd(head,new THREE.OctahedronGeometry(.45),RD_SHEEN,0,0,0).scale.set(1,.9,1.2);
  rdAdd(head,new THREE.ConeGeometry(.2,1.3,4),RD_BEAK,0,-.08,-1).rotation.x=-Math.PI/2;
  for(const s of [-1,1])rdAdd(head,new THREE.SphereGeometry(.08,6,5),RD_PEEK,s*.27,.1,-.34);
  for(let i=0;i<4;i++)rdAdd(head,new THREE.ConeGeometry(.06,.6+i*.12,4),RD_CROW,(i-1.5)*.12,.45,.15+i*.06).rotation.x=.6+i*.12;
  const u=g.userData={body,wings,head,hoard};
  if(!decoy){u.glint=new THREE.Sprite(RD_GLINT);u.glint.position.set(.3,2.9,-.95);body.add(u.glint)}
  const glow=u.glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,2.6,-1.3);glow.scale.setScalar(4.2);glow.visible=false;g.add(glow);
  return g;
}
function rdMagpie(){
  const b=rdBossMake('magpie','Rift Magpie',rdMagpieMesh(),[0,6,-14],3600,2.3,1.15,4.3,{ai:rdMagpieAI,die:rdMagpieDie,weak:rdCageHit,onHurt:rdMagHurt,cage:0,a:Math.PI,swoop:4,gun:3,decoys:0,opened:false,badgeY:5.6});
  return b;
}
// The cage, shot from the front.
function rdCageHit(b,o,d,best,hb){
  if(hb&&hb!==b)return null;
  const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw),dx=o[0]-b.p[0],dz=o[2]-b.p[2];if((dx*fx+dz*fz)/(hyp(dx,dz)||1)<.25)return null;
  const x=b.p[0]+fx*.55,y=b.p[1]+2.45,z=b.p[2]+fz*.55,t=rayBox(o,d,{min:[x-.65,y-.75,z-.65],max:[x+.65,y+.75,z+.65]},hb?best+1.6:best);
  if(t<0)return null;
  b.rd.weakHit=true;burst([o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t],0x9ff4ff,5,4,.25);return {b,t,mul:1.6};
}
// Enough into the cage breaks it, which is an opening like a full stagger bar.
function rdMagHurt(b,dmg){
  const E=b.rd;if(!E.weakHit)return;E.weakHit=false;
  if(E.open>0)return;E.cage+=dmg;
  if(E.cage>=b.hpMax*.07){E.cage=0;rdFill(b,RD_STAG)}
}

/* flight and the swoop, shared with the decoys */
function rdFlyTo(b,x,y,z,sp,dt){
  const dx=x-b.p[0],dy=y-b.p[1],dz=z-b.p[2],d=hyp(dx,dy,dz);if(d<.05)return;
  const s=Math.min(d,sp*dt)/d;b.p[0]+=dx*s;b.p[1]+=dy*s;b.p[2]+=dz*s;
}
function rdSwoopStart(b){
  const E=b.rd,v=[P.p[0]-b.p[0],P.p[1]+.2-b.p[1],P.p[2]-b.p[2]],L=hyp(...v)||1;
  E.act='swoop';E.lunge=Math.min(1.8,(L+5)/24);E.v=v.map(n=>n/L*24);E.hit=false;noise(.5,1400,.7,.5);
}
// True when the swoop is over.
function rdSwoopMove(b,dt,dmg,thief){
  const E=b.rd,slow=b.slowT>0?.75:1,dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz);
  E.lunge-=dt;
  // bends a little while still far, so walking is not enough and a dash is
  if(!E.hit&&d>5){const v=[dx,P.p[1]+.2-b.p[1],dz],L=hyp(...v)||1,k=Math.min(1,dt*2.5);E.v=E.v.map((n,a)=>n+(v[a]/L*24-n)*k)}
  const x=b.p[0]+E.v[0]*dt*slow,y=Math.max(.06,b.p[1]+E.v[1]*dt*slow),z=b.p[2]+E.v[2]*dt*slow;
  if(!rdIn(x,z,.6)||hitsAt(.5,1.2,x,y+1.3,z))return true;
  b.p=[x,Math.max(y,groundAt(x,z,y+1,.4)),z];
  if(!E.hit&&!P.dead&&Math.abs(P.p[1]-b.p[1])<2.8){
    const ld=hyp(P.p[0]-b.p[0],P.p[2]-b.p[2]);
    if(ld<3.4&&(RD.parryT>0||RD.blockT>0)){E.hit=true;P.hp=Math.min(P.maxHp,P.hp+8);if(thief)rdFill(b,120);rdParried();return true}
    if(ld<2&&RD.inv<=0&&P.prot<=0&&!(P.phT>0)){E.hit=true;damagePlayer(dmg,b);P.v[0]+=E.v[0]*.4;P.v[2]+=E.v[2]*.4;P.v[1]+=4;P.shake=Math.max(P.shake,.4);
      if(thief&&!P.dead&&rdSteal())rdHoardShow()}
  }
  return E.lunge<=0;
}
function rdBirdPose(b,dt,spread){
  const u=b.mesh.userData,E=b.rd;E.flap=(E.flap||0)+dt*(spread>.8?9:5);
  u.wings.forEach((w,i)=>{const s=i?1:-1,to=s*(spread*(.35+Math.sin(E.flap)*.3)-(1-spread)*1.15);w.rotation.z+=(to-w.rotation.z)*Math.min(1,dt*12)});
  u.body.rotation.x+=((E.act==='swoop'?-.7:E.open>0?.35:0)-u.body.rotation.x)*Math.min(1,dt*8);
  if(u.glint){E.glintT=(E.glintT||0)+dt;u.glint.scale.setScalar(.5+1.3*Math.pow(Math.abs(Math.sin(E.glintT*2.6)),6))}
  u.glow.visible=E.tell>0||E.lunge>0;b.yawT=b.yaw;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
}
// Its place on a slow circle round the bowl.
function rdRoam(b,dt,sp){
  const E=b.rd;E.a+=dt*.35*b.strafe;
  b.strafeT-=dt;if(b.strafeT<=0){b.strafeT=3+RD.rng()*3;b.strafe=-b.strafe}
  rdFlyTo(b,Math.sin(E.a)*15,4.5+Math.sin(E.a*2.3)*1.5,Math.cos(E.a)*15,sp,dt);
}
// A volley from the stolen gun, shaped by what kind of gun it is. Bolts, so it can be parried back.
function rdVolleyOf(w){return w.pellets>1||w.rd==='shuriken'?{n:1,fan:[-.15,0,.15],dmg:7}:w.auto?{n:4,fan:[0],dmg:6}:{n:1,fan:[0],dmg:14}}
function rdMagPhase(b,ph){
  const E=b.rd;E.ph=ph;E.act='';E.tell=E.lunge=0;E.open=0;E.swoop=2;clearProjs();tone(1400,200,.9,.25,'sawtooth');P.shake=Math.max(P.shake,.4);
  banner(ph===2?'It grows greedy':'Copies · only the real one glints');
}
function rdDecoys(b){
  for(let i=rdProps('decoy').length;i<(RD.om.swarm?3:2);i++){
    const a=b.rd.a+2.1*(i+1);
    rdProxyFoe('decoy','Rift Magpie',rdMagpieMesh(true),[Math.sin(a)*15,5,Math.cos(a)*15],Math.round(260*(RD.om.swarm?.5:1)),2.3,1.15,4.3,{ai:rdDecoyAI,a,swoop:2+RD.rng()*4,badgeY:5.6,act:''});
  }
}
function rdMagpieAI(b,dt){
  const E=b.rd,live=rdLive(),busy=b.stun>0||b.susT>0;
  if(rdPhaseDue(b))rdMagPhase(b,E.ph+1);
  if(E.open>0){
    if(!E.opened){E.opened=true;rdSpill(b)}
    E.open-=dt;const y=groundAt(b.p[0],b.p[2],b.p[1]+.3,.6);rdFlyTo(b,b.p[0],y,b.p[2],14,dt);
    rdBirdPose(b,dt,.15);return;
  }
  E.opened=false;
  const k=rdHoardK(),mult=rdBossDmg()*(1+.07*k),sp=(E.ph===1?8:10)*(1+.05*k)*rdEspd(E)*(b.slowT>0?.7:1),adt=dt*rdAtk(b),face=Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]);
  let spread=1;
  if(busy){E.tell=E.lunge=0;E.act=''}
  else if(live){
    if(E.act==='swoop'){if(rdSwoopMove(b,dt,16*mult,true)){E.act='rest';E.t=1.5;E.lunge=0;E.swoop=(E.ph===1?6.5:E.ph===2?3.8:3.2)}spread=.5}
    else{
      rdTurn(b,face,6,dt);
      if(E.act==='tell'){E.tell-=adt;rdFlyTo(b,b.p[0],P.p[1]+4.5,b.p[2],6,dt);if(E.tell<=0){E.tell=0;rdSwoopStart(b)}}
      // hangs low after a swoop: the time to shoot the cage
      else if(E.act==='rest'){E.t-=adt;rdFlyTo(b,b.p[0],groundAt(b.p[0],b.p[2],b.p[1],.4)+.6,b.p[2],8,dt);spread=.6;if(E.t<=0)E.act=''}
      else if(E.act==='aim'){rdRoam(b,dt,sp*.4);E.tell-=adt;if(E.tell<=0){E.tell=0;E.act='volley';E.n=E.V.n;E.t=0}}
      else if(E.act==='volley'){rdRoam(b,dt,sp*.4);E.t-=adt;if(E.t<=0){
        for(const a of E.V.fan)rdShoot(b,[b.p[0]-Math.sin(b.yaw)*1.3,b.p[1]+2.4,b.p[2]-Math.cos(b.yaw)*1.3],a,E.V.dmg*mult,E.gunName);
        E.t=.18;if(!--E.n){E.act='';E.gun=2.6}}}
      else{
        rdRoam(b,dt,sp);E.swoop-=adt;E.gun-=adt;
        const held=RD.nest.held.filter(o=>o.gun);
        if(E.swoop<=0){E.act='tell';E.tell=.8;rdChime();tone(1800,2600,.5,.14,'square')}
        else if(held.length&&E.gun<=0&&rdSight(b)){const o=held[(RD.rng()*held.length)|0];E.V=rdVolleyOf(o.w);E.gunName=`Stolen ${o.w.name}`;E.act='aim';E.tell=.6;rdChime()}
      }
    }
    if(E.ph===3){E.decoys-=dt;if(E.decoys<=0){E.decoys=12;rdDecoys(b)}}
  }
  rdBirdPose(b,dt,spread);
}
// A decoy swoops like the real one but takes nothing, and hits lighter.
function rdDecoyAI(b,dt){
  const E=b.rd,boss=RD.boss,live=rdLive(),busy=b.stun>0||b.susT>0,adt=dt*rdAtk(b);
  if(!boss)return;
  let spread=1;
  if(busy){E.tell=E.lunge=0;E.act=''}
  else if(live){
    if(E.act==='swoop'){if(rdSwoopMove(b,dt,7*rdBossDmg(),false)){E.act='';E.lunge=0;E.swoop=4+RD.rng()*3}spread=.5}
    else{rdTurn(b,Math.atan2(b.p[0]-P.p[0],b.p[2]-P.p[2]),6,dt);
      if(E.act==='tell'){E.tell-=adt;if(E.tell<=0){E.tell=0;rdSwoopStart(b)}}
      else{rdRoam(b,dt,10);E.swoop-=adt;if(E.swoop<=0){E.act='tell';E.tell=.8;rdChime()}}}
  }
  rdBirdPose(b,dt,spread);
}

/* winning */
// One of the things it took, or failing that one of yours, comes back better.
function rdUpgrade(){
  const taken=RD.nest.taken.filter(o=>o.rel?rdN(o.rel):WEAP.includes(o.w));
  const pool=taken.length?taken:[...Object.keys(RD.rel).filter(rdN).map(rel=>({rel})),...WEAP.filter(w=>!w.melee&&!w.gauntlet).map(w=>({gun:true,w}))];
  const o=pool[(rdGen('upgrade')()*pool.length)|0];
  if(o.rel){const k=rdGive(o.rel,1);return `${RD_RELICS.find(r=>r.id===o.rel).n} +${k}`}
  o.w.dmg*=1.25;o.w.name+=' +';buildAbil();return `${o.w.name} hits 25% harder`;
}
function rdMagpieDie(b,dt){
  const m=b.mesh,u=m.userData;
  b.p[1]=Math.max(groundAt(b.p[0],b.p[2],b.p[1]+.3,.6),b.p[1]-dt*9);m.position.y=b.p[1];m.rotation.x=Math.max(-1.3,m.rotation.x-dt*3);
  if(b.rd.ended)return;b.rd.ended=true;u.glow.visible=false;u.glint.visible=false;
  explosion([b.p[0],b.p[1]+2,b.p[2]],5);SFX.boom();RD.queue.length=0;clearProjs();
  for(const o of bots)if(o!==b&&o.rd&&o.alive){o.alive=false;o.dyingT=.5;burst([o.p[0],o.p[1]+2,o.p[2]],0x9ff4ff,10,5,.4)}
  if(P.dead||P.endT>0||!RD.nest){RD.boss=null;return}
  rdLootReturn();RD.boss=null;
  const got=rdUpgrade();RD.souls+=RD_MAGSOULS;
  if(!RD.sr){S.rd.magpie=1;saveS()} // a speedrun leaves the save alone
  RD.nest.won=got;tone(523,1568,.9,.2,'triangle');
  if(!rdFinaleOffer())rdRunWon(3.5,`The Magpie is beaten · all returned · ${got}`);
  else banner(`All returned · ${got}`);
}
