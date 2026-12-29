/* ---------- Rift Descent exploration: each biome is a hub with two wings, a market, a locked vault and a boss. Keys, secrets, map marks ---------- */
// Six nodes per biome in RD.seq. RD.room is the node you are in, RD.depth is the 0 to 11 difficulty and soul depth.
const RD_PER=6,RD_DEPTHS=12;
// Which nodes each node's doors lead to, in the order of its room's door spots. The boss has no way back.
const RD_LINKS=[[1,2,4,5],[0,3],[3,0],[1,2],[0]];
const rdLinks=i=>(RD_LINKS[i%RD_PER]||[]).map(k=>i-i%RD_PER+k);
const rdBiomeNodes=()=>RD.seq.slice(RD.bi*RD_PER,(RD.bi+1)*RD_PER);
const rdWingsDone=()=>rdBiomeNodes().every(s=>s.k!=='fight'||s.done);

/* the hub and the vault: one outline each, built in every biome's colors */
const RD_HUBFLOOR=[[-18,18,-28,28],[-32,32,-8,8],[-30,-18,14,26],[20,30,16,26],[18,20,18,24],[20,30,-26,-16],[18,20,-24,-18],[-22,-18,-18,-12],[-30,-22,-20,-10]]; // the last two: the module alcove
function rdHubBuild(key,seed){
  const R=RDROOM[key],rand=srng(seed);rdShell(R,rand);
  addBox(0,0,-4,5,4,5,pc(2),'stone');addBox(0,4,-4,3,9,3,pc(0),'brick');rdDecal(0,13,-4,4.4,.5,4.4,pc(3));_pcon(0,13.5,-4,Math.PI/4,3,5,4,0,2.5,0,pc(1),'metal');
  rdDeck(-18,-12,-28,-18,3);rdStairs(-6,-23,-1,0,0,3,4);
  rdDeck(4,12,22,28,3);rdStairs(-2,25,1,0,0,3,4);
  rdPillar(-10,6,6);rdPillar(10,8,7);rdPillar(12,-6,5);
  rdClutter(R,rand,14,rdKeep(R,RD_SHRINE,[0,-4],[19,21],[25,21],[19,-21],[25,-21],[16,-12],[7,-12],[-24,20],[-17,-15],[-26,-15]));
}
function rdVaultBuild(key,seed){
  const R=RDROOM[key],rand=srng(seed);rdShell(R,rand);
  rdDeck(-6,6,-18,-10,1.5);rdStairs(0,-7,0,-1,0,1.5,6);
  rdDeck(12,18,-12,-2,3);rdStairs(15,4,0,-1,0,3,4);
  // the secret ledge is behind the thick pillar, too high for a jump. Solid to the floor, so a short grapple slides up it, not under it
  addBox(-19.5,0,0,5,8,8,pc(1),'brick');rdDecal(-19.5,7.9,0,5.2,.1,8.2,pc(3));addBox(-21.6,8,0,.8,5,8,pc(2),'metal');rdDecal(-21.15,11.6,0,.08,.4,8,pc(4));addBox(-15,0,0,3,11,5,pc(1),'brick');rdDecal(-15,11,0,3.6,.4,5.6,pc(3));
  for(const s of [-1,1])for(const z of [-19,11])rdPillar(s*8,z,8,1.6);
  rdClutter(R,rand,8,rdKeep(R,[0,-14],[0,-7],[15,4],[-18,0],[-12,0]));
}
// Also called by descent-neon.js, so its maps land after the older ones.
function rdHubVault(bio,theme,n,seed){
  const B=RD_BIOMES[bio],biome=bio==='cinder'?undefined:bio;
  for(const [kind,title,build,half,room,s] of [
    ['hub','Landing',rdHubBuild,40,{floor:RD_HUBFLOOR,start:[0,12],stall:[0,6],doors:[[-31,0,Math.PI/2],[31,0,-Math.PI/2],[-29,20,Math.PI/2],[0,-27,0]]},seed],
    ['vault','Vault',rdVaultBuild,30,{floor:[[-10,10,-22,22],[-18,18,-14,14],[-22,22,-6,6]],start:[0,16],stall:[0,8],doors:[[0,21,Math.PI]]},seed+50]]){
    const key='rd'+kind+bio;
    RDROOM[key]={bio:biome,h:9,holes:[],...room};
    LAYOUTS[key]=()=>build(key,s);
    B[kind]=RDMAPS.length;RDMAPS.push([`${n} ${title}`,theme,key,s%97,half,'descent']);LAYN[key]='Rift Descent';
  }
}
for(const a of [['cinder','forge','Cinder',9101],['frost','rdfrost','Frost',9203],['mire','rdmire','Mire',9307]])rdHubVault(...a);

/* doors */
const rdDoorsFree=()=>{for(const d of RD.doors){scene.remove(d.g);freeGeo(d.g)}RD.doors.length=0};
function rdDoorInfo(from,to){
  const s=RD.seq[to],tick=s.done?' ✓':'';
  if(s.k==='hub')return ['HUB',0x9fe0ff];
  if(s.k==='fight')return [`WING ${to%RD_PER===1?'A':'B'}${tick}`,s.done?0x46d07a:0xb27bff];
  if(s.k==='market')return ['MARKET',0x4a86ff];
  if(s.k==='vault')return RD.seq[from].open?['VAULT',0xd9a8ff]:[RD.keys?'VAULT · KEY':'VAULT · LOCKED',0x77808c];
  return rdWingsDone()?['BOSS',0xff5a4a]:['BOSS · SEALED',0x77808c];
}
// The ways out of this room, one at each of its door spots.
function rdExits(){
  rdDoorsFree();const spots=rdRoomNow().doors;
  rdLinks(RD.room).forEach((to,k)=>rdDoor(spots[k],'go',rdDoorInfo(RD.room,to),to));
  rdSecretDoor();
}
function rdGo(door){
  const s=RD.seq[door.to],here=RD.seq[RD.room];
  const no=t=>{door.armed=false;banner(t);tone(180,120,.18,.12,'square')};
  if(s.k==='vault'&&!here.open){if(!RD.keys)return no('Locked · needs a Rift Key');RD.keys--;here.open=true;tone(400,1200,.4,.18,'triangle')}
  if(s.k==='boss'&&!rdWingsDone())return no('Sealed · clear both wings');
  rdRoom(door.to,RD.room);
}
// A room's reward has been taken: open its ways out. A boss room leads on to the next biome, the secret stage back to its wing.
function rdOnward(){
  RD.go=false;const s=RD.seq[RD.room];
  if(s.k==='boss'){rdRoom(RD.room+1);return}
  s.done=true;
  if(RD.trap){rdRoom(RD.room,'secret');return}
  RD.phase='doors';rdExits();rdEventPlace(s);
}
// Puts the player just inside the door that leads back where they came from.
function rdArrive(from){
  const R=rdRoomNow(),spot=from==='secret'?R.secret:R.doors[rdLinks(RD.room).indexOf(from)];
  if(!spot)return;
  const [x,z,t]=spot;P.p=[x+Math.sin(t)*3.5,.06,z+Math.cos(t)*3.5];P.yaw=t+Math.PI;RD.safe=P.p.slice();
}
// Numbers a room the first time it is entered, so difficulty follows the order you take the wings in.
function rdDepthSet(s){
  if(s.d===undefined){
    const base=RD.bi*4;
    if(s.k==='fight'){const n=rdBiomeNodes().filter(q=>q.k==='fight'&&q.d!==undefined).length;s.d=base+n;s.w=n;if(!s.d)s.mod=null} // the run's first fight is never modified
    else if(s.k==='market')s.d=base+2;
    else if(s.k==='boss')s.d=base+3;
  }
  if(s.d!==undefined)RD.depth=s.d;else if(RD.depth<RD.bi*4)RD.depth=RD.bi*4;
}

/* the Rift Key: one per biome, carried by an elite in the second fight of one wing */
function rdKeybearer(){
  const b=bots.find(o=>o.rd&&o.alive&&!o.rd.elite&&!RD_FOE[o.rd.type].fly);if(!b)return;
  b.rd.key=true;b.hp=b.hpMax=Math.round(b.hpMax*1.8);b.sc*=1.2;b.mesh.scale.multiplyScalar(1.2);botSize(b);b.r=Math.min(b.r,.44);
  for(const c of b.mesh.children.slice())if(c.isSprite&&c.userData.ownMap){b.mesh.remove(c);freeGeo(c)}
  const tag=nameTag('★ Keybearer',0xd9a8ff);tag.position.y=2.9;b.mesh.add(tag);
  const gem=new THREE.Mesh(RDT_GEO.gem,RDT_MAT.gem);gem.scale.setScalar(.6);gem.position.y=2.45;b.mesh.add(gem);
}
function rdKeyDrop(){
  const H=RD.seq[RD.bi*RD_PER];if(H.keyGot)return;
  H.keyGot=true;RD.keys++;banner('Rift Key · it opens the vault in this hub');tone(880,1760,.5,.18,'triangle');
}

/* secrets and the vault chest. State is kept on the node, so it survives leaving the room. */
const RD_CRACK=new THREE.MeshLambertMaterial({color:0x5a4c48,emissive:0x0e0808}),RD_DARK=new THREE.MeshBasicMaterial({color:0x07090d}),RD_BARS=new THREE.MeshLambertMaterial({color:0x66707f,emissive:0x10141a});
function rdSolid(g,x,y,z,w,h,d,m){
  rdtBox(g,w,h,d,x,y+h/2,z,m);
  const box={min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2],col:0x66707f,surf:''};solids.push(box);return box;
}
function rdCache(g,x,y,z,label){
  const o=new THREE.Group(),gem=new THREE.Mesh(RDT_GEO.gem,RDT_MAT.gem);o.add(gem);
  const tag=nameTag(label,0xd9a8ff);tag.position.y=1;tag.scale.set(2.8,.7,1);o.add(tag);
  o.position.set(x,y+1.1,z);g.add(o);
  if(label==='VAULT'){gem.position.y=.55;gem.scale.setScalar(.6);tag.position.y=1.5} // above the chest
  return {o,gem,x,y,z};
}
function rdExploreFree(){
  const X=RD.ex;if(!X)return;RD.ex=null;
  for(const b of X.boxes){const k=solids.indexOf(b);if(k>=0)solids.splice(k,1)}
  scene.remove(X.g);freeGeo(X.g);mapBaseId=-1;
}
function rdExplorePlace(s){
  if(s.k!=='hub'&&s.k!=='vault')return;
  const g=new THREE.Group(),X=RD.ex={g,boxes:[],caches:[],crack:null,gate:null,sw:null,hits:0,shot:P.sprayT,mel:P.melT,boom:null,cd:1.5,tell:0};
  scene.add(g);
  const keep=b=>(X.boxes.push(b),b);
  const cache=(got,x,y,z,label,take)=>{if(!s[got])X.caches.push({...rdCache(g,x,y,z,label),got,take})};
  if(s.k==='hub'){
    for(const z of [21,-21]){keep(rdSolid(g,24,9,z,12,.6,10,RD_BARS));g.children[g.children.length-1].castShadow=false} // no grappling in over the walls
    if(!s.crack){
      X.crack={box:keep(rdSolid(g,19,0,21,2,9,6,RD_CRACK)),g:new THREE.Group()};g.add(X.crack.g);
      // zigzags on the face you can see
      for(const [y,z,a] of [[.7,20.4,.7],[1.6,21,-.6],[2.5,20.5,.8],[3.3,21.3,-.5],[1.4,22,.9],[2.9,22.2,-1],[.9,19.6,-.8]])rdtBox(X.crack.g,.05,1.3,.1,17.96,y,z,RD_DARK).rotation.x=a;
    }
    cache('got1',26,0,21,'CACHE',()=>{RD.scrap+=60;RD.tonic=Math.min(RD_TONICS+1,RD.tonic+1);RD.pearls++;banner('Secret · 60 scrap, a tonic and a pearl')});
    if(!s.sw){
      const gate=new THREE.Group();g.add(gate);X.gate={box:keep(rdSolid(gate,19,0,-21,2,9,6,RD_DARK)),g:gate};
      for(let z=-23.5;z<-18;z+=1)rdtBox(gate,.25,9,.25,17.9,4.5,z,RD_BARS);
    }
    const sw=X.sw={box:keep(rdSolid(g,17.8,1.6,-12,.4,1.2,1.6,RD_BARS))};
    sw.lamp=rdtBox(g,.1,.7,.9,17.56,2.2,-12,s.sw?RDT_MAT.pad:RDT_MAT.red);
    const tag=nameTag('SWITCH',0x9fe0ff);tag.position.set(17,3.6,-12);tag.scale.set(2.4,.6,1);g.add(tag);
    // the turret: its bolts are the only thing that trips the switch
    keep(rdSolid(g,7,0,-12,.9,1.1,.9,RD_BARS));
    const orb=rdtBox(g,.5,.5,.5,7,1.45,-12,RDT_MAT.iron);X.turret={orb,p:[7,0,-12],team:1,name:'Rune turret',rd:{dmg:1}};
    rdModPlace(s,X,cache);
    cache('got2',26,0,-21,'CACHE',()=>{const r=RD_RELICS[(rdGen('cache:'+RD.room)()*RD_RELICS.length)|0],k=rdGive(r.id,1);RD.pearls++;banner(`Secret · ${r.n}${k>1?' ×2':''} and a pearl`)});
  }else{
    const chest=rdaChest();chest.position.set(0,1.5,-14);g.add(chest); // stays once emptied
    cache('chest',0,1.5,-14,'VAULT',()=>{RD.scrap+=80;rdOffer();RD.picks=2;rdRelicPanel();banner('Vault · 80 scrap and two relics')});
    cache('got3',-20.5,8,0,'SECRET',()=>{RD.scrap+=40;RD.souls+=25;RD.pearls++;banner('Secret · 25 souls, 40 scrap and a pearl')});
  }
  mapBaseId=-1;
}
function rdBreak(part){
  const b=part.box;b.min[1]=-101;b.max[1]=-100; // moved, not removed, so the collision grid stays right
  RD.ex.g.remove(part.g);freeGeo(part.g);mapBaseId=-1;
}
function rdCrackOpen(){const X=RD.ex,b=X.crack.box;burst([18,1.8,21],0xb8a898,30,8,.7);SFX.boom();rdBreak(X.crack);X.crack=null;RD.seq[RD.room].crack=true;banner('The wall gives way')}
function rdGateOpen(){const X=RD.ex,s=RD.seq[RD.room];s.sw=true;X.sw.lamp.material=RDT_MAT.pad;rdBreak(X.gate);X.gate=null;tone(300,900,.6,.18,'sawtooth');banner('Switch tripped · a gate opens')}
function rdHubTick(dt,s){
  const X=RD.ex,[px,py,pz]=P.p,inside=(x0,x1,z0,z1)=>px>x0&&px<x1&&pz>z0&&pz<z1&&py<8;
  if(X.crack){
    // three shots or swings on the wall, or one blast next to it
    const hit=r=>{const w=rayWorld(eyePos(),viewDir(),r);return w&&w.b===X.crack.box};
    if(P.sprayT!==X.shot&&hit(60)||P.melT>X.mel+.01&&hit(3.6)){X.hits++;burst([17.9,1.4+Math.random(),21+Math.random()-.5],0xb8a898,7,4,.3);tone(220,90,.12,.14,'square')}
    // a grenade counts if it touched the wall or goes off beside it
    if(!X.boom){X.boom=projs.find(q=>q.own==='p'&&q.Q.r)||null;X.touched=false}
    let blown=false;if(X.boom){const d=hyp(X.boom.p[0]-18,X.boom.p[2]-21);if(d<1.5)X.touched=true;if(!projs.includes(X.boom)){blown=X.touched||d<6.5;X.boom=null}}
    if(blown||X.hits>=3||inside(20,30,16,26))rdCrackOpen(); // the last one: never shut in behind it
  }
  X.shot=P.sprayT;X.mel=P.melT;
  if(!X.gate)return;
  if(inside(20,30,-26,-16)){rdGateOpen();return}
  const b=X.sw.box,near={min:b.min.map(v=>v-.5),max:b.max.map(v=>v+.5)};
  for(const q of projs){if(q.type!=='rbolt2')continue;const sp=hyp(...q.v)||1;
    if(rayBox(q.p,q.v.map(v=>v/sp),near,sp*dt+.2)>=0){rdGateOpen();return}}
  const T=X.turret,o=[7,1.45,-12],to=[px,py+1.1,pz];
  if(X.tell>0){X.tell-=dt;if(X.tell<=0){
    const v=to.map((n,a)=>n-o[a]),L=hyp(...v)||1,d=v.map(n=>n/L);launch('rbolt',T,o.map((n,a)=>n+d[a]*.6),d,{dmg:6,name:'Rift bolt'});tone(520,240,.14,.12,'sawtooth');X.cd=1.8}}
  else{X.cd-=dt;if(X.cd<=0&&hyp(px-7,pz+12)<13&&los([7,1.9,-12],to)){X.tell=.6;rdChime()}}
  T.orb.material=X.tell>0?RDT_MAT.gold:RDT_MAT.iron;
}
// From rdTick, in the hub and the vault.
function rdExploreTick(dt){
  const X=RD.ex;if(!X)return;const s=RD.seq[RD.room];
  if(s.k==='hub'){rdHubTick(dt,s);rdModTick(dt,s)}
  for(let i=X.caches.length-1;i>=0;i--){const c=X.caches[i];c.gem.rotation.y+=dt*2;
    if(RD.phase!=='doors'||hyp(P.p[0]-c.x,P.p[2]-c.z)>1.5||Math.abs(P.p[1]-c.y)>1.2)continue;
    s[c.got]=true;X.g.remove(c.o);freeGeo(c.o);X.caches.splice(i,1);burst([c.x,c.y+1.1,c.z],0xd9a8ff,20,6,.6);tone(523,1568,.6,.18,'triangle');c.take();
  }
}

/* the map key: the biome's rooms, what has been found and what is still shut */
const RD_MAPPOS=[[450,500],[200,380],[700,380],[450,250],[200,680],[700,680]];
function rdDrawMap(g,N){
  if(!rdOn()||RD.trap||RD.nest||RD.echo||!RD.on)return false;
  const base=RD.bi*RD_PER,nodes=rdBiomeNodes(),H=nodes[0],V=nodes[4],here=RD.room-base,done=rdWingsDone();
  const text=(t,x,y,s,col)=>{g.font=`700 ${s}px "Chakra Petch",sans-serif`;g.textAlign='center';g.fillStyle=col;g.fillText(t,x,y)};
  g.clearRect(0,0,N,N);g.fillStyle='rgba(8,12,20,.92)';g.fillRect(0,0,N,N);
  text(`${RD_BIOMES[H.bio].n} · biome ${RD.bi+1} of ${RD.seq.length/RD_PER}`,450,80,40,'#fff');
  const ev=rdEventMapLine(nodes);if(ev)text(ev.text,450,165,24,ev.col);
  text(RD.keys?'You hold a Rift Key':H.keyGot?'Rift Key used':'An elite in one wing carries the Rift Key',450,125,24,'#d9a8ff');
  // known: visited, or behind a door you have seen
  const known=nodes.map((s,i)=>s.seen||nodes.some((q,j)=>q.seen&&(RD_LINKS[j]||[]).includes(i)));
  for(let i=0;i<nodes.length;i++)for(const j of RD_LINKS[i]||[]){
    if(j<i&&(RD_LINKS[j]||[]).includes(i)||!nodes[i].seen&&!nodes[j].seen)continue;
    const locked=j===4&&!H.open||j===5&&!done,[a,b]=RD_MAPPOS[i],[c,d]=RD_MAPPOS[j];
    g.strokeStyle=locked?'#ff5a4a':'#8b9bb4';g.lineWidth=locked?6:4;g.setLineDash(locked?[14,10]:[]);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.setLineDash([]);
    if(locked)text(j===4?'Needs a key':'Clear both wings',(a+c)/2,(b+d)/2-10,22,'#ff8a80');
  }
  const names=['Hub','Wing A','Wing B','Market','Vault','Boss'],found=(H.got1?1:0)+(H.got2?1:0)+(V.got3?1:0);
  nodes.forEach((s,i)=>{
    if(!known[i])return;const [x,y]=RD_MAPPOS[i];
    g.fillStyle=i===here?'#2f6fb0':s.done?'#23603c':'#222c40';g.strokeStyle=i===here?'#fff':'#8b9bb4';g.lineWidth=i===here?6:3;g.setLineDash(s.seen?[]:[8,8]);
    g.fillRect(x-95,y-45,190,90);g.strokeRect(x-95,y-45,190,90);g.setLineDash([]);
    text(names[i],x,y+2,30,'#fff');
    if(ev&&ev.i===i){g.fillStyle=ev.col;g.beginPath();for(const [a,b] of [[0,-13],[13,0],[0,13],[-13,0]])g.lineTo(x+78+a,y-28+b);g.fill()}
    text(i===here?'You are here':s.done?'Cleared':!s.seen?'Not visited':s.k==='fight'?'Not cleared':s.k==='vault'&&!s.chest?'Chest unopened':'Visited',x,y+30,19,'#c4d0e4');
  });
  text(`Secrets ${found} of 3`,450,800,28,'#d9a8ff');
  text(rdFeatherText(),450,885,24,'#bff4ff');
  const [gate,col]=rdModMapLine(H);text(gate,450,845,24,'#'+col.toString(16).padStart(6,'0'));
  return true;
}
