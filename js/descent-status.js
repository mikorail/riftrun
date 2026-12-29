/* ---------- Rift Descent elements: statuses, armor, crits, combos, poison strains, bursts ---------- */
// Nothing here recurses: chains, combos and bursts are flagged inside damageBot and carried out on a later frame.
const RD_ELEM={flare:'Flare',rime:'Rime',blight:'Blight',edge:'Edge',volt:'Volt'};
const RD_ELEM_D={flare:'burns',rime:'chills, then freezes',blight:'poisons and eats armor',edge:'bleeds on critical hits',volt:'critical hits chain lightning'};
const RDS_OF={flare:'burn',rime:'chill',blight:'poison',volt:'shock'}; // edge only bleeds on a crit
const RDS_DUR={burn:3,chill:3,poison:5,bleed:4,shock:3},RDS_MAX={burn:3,chill:1,poison:5,bleed:3,shock:1};
const RDS_CHIP=[['burn','BRN','#ff6a2a'],['chill','ICE','#8ef4ff'],['poison','PSN','#7fe04a'],['bleed','BLD','#ff5274'],['shock','ZAP','#b9a6ff']];
const RD_STRAINS=[
  {id:'dizzy',n:'Dizzy venom',d:'A poisoned enemy stumbles, then turns on its own side for 3 s. Elites only stumble',ic:'holo'},
  {id:'sluggish',n:'Sluggish venom',d:'Poisoned enemies move and attack slower',ic:'spd'},
  {id:'lethal',n:'Lethal venom',d:'Full poison kills a normal enemy. Elites and the Warden take double poison',ic:'dmg'},
  {id:'gas',n:'Gas burst',d:'An enemy that dies poisoned leaves a gas cloud',ic:'frag'},
];
const RD_BURSTS=[
  {id:'burn',el:'flare',n:'Fire burst',d:'An enemy that dies burning blasts and burns those within 5 m',ic:'frag'},
  {id:'chill',el:'rime',n:'Ice burst',d:'An enemy that dies chilled throws ice shards. Stronger if it was frozen',ic:'grav'},
  {id:'bleed',el:'edge',n:'Blood spikes',d:'An enemy that dies bleeding throws spikes that bleed others',ic:'pulse'},
  {id:'shock',el:'volt',n:'Arc ring',d:'An enemy that dies shocked arcs to everyone within 5 m',ic:'emp'},
];
const RD_BURSTR=5,RD_MAXCLOUDS=4,RD_MAXSHARDS=48,RD_STOCKBLADES=[0,1,3,4,6,7,8],RD_BLADES=['katana','excal','lance','kunai','shuriken'];
const RDS={zaps:new Map(),clouds:[],shards:[],noChain:false};
const RDS_GEO=(()=>{const g={ice:new THREE.BoxGeometry(1.15,2.25,1.15),shard:new THREE.ConeGeometry(.1,.7,4).rotateX(Math.PI/2),
  cloud:new THREE.SphereGeometry(RD_BURSTR,16,10).scale(1,.4,1)};for(const k in g)g[k].userData.shared=true;return g})();
const RDS_MAT=(()=>{const m=(color,o)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:o,depthWrite:false});
  return {ice:m(0xaef0ff,.4),cloud:m(0x6fd23a,.22),iceShard:m(0xcff8ff,.95),spike:m(0xd81e3c,.95)}})();

const rdSt=E=>E.st||(E.st={burn:{n:0,t:0},chill:{n:0,t:0},poison:{n:0,t:0},bleed:{n:0,t:0},shock:{n:0,t:0}});
const rdElite=b=>!!(b.boss||b.rd.elite||RD_FOE[b.rd.type]&&RD_FOE[b.rd.type].elite);
const rdMid=(b,y)=>[b.p[0],b.p[1]+(y??1.1)*(b.sc||1),b.p[2]];
const rdAtk=b=>RD.strain.sluggish&&rdSt(b.rd).poison.n>0?.6:1;

/* armor: the Charger, the Warden and elites. Worn down by what it blocks, and blocks less per poison stack. */
function rdArmorOf(b){
  const E=b.rd;if(E.armMax===undefined)E.arm=E.armMax=b.boss?Math.round(b.hpMax*.2):rdElite(b)?Math.round(b.hpMax*.3):0;
  return E.arm;
}
const RD_CUT={gun:.5,half:.25,none:0};
function rdArmor(b,dmg,kind){
  if(!(rdArmorOf(b)>0))return dmg;
  const E=b.rd,blocked=Math.min(E.arm,dmg*RD_CUT[kind]*(1-rdSt(E).poison.n/RDS_MAX.poison));
  E.arm-=blocked;
  if(E.arm<=.5){E.arm=0;tone(900,200,.2,.14,'square');burst(rdMid(b,1.4),0xaab8c8,14,7,.4)}
  return dmg-blocked;
}

/* applying. n is stacks, or how much of the chill meter. force skips the per-enemy gap that stops pellets stacking at once. */
function rdApply(b,s,n,force){
  const E=b.rd,st=rdSt(E),x=st[s],icd=E.icd||(E.icd={});
  if(!force){if(RD.t<icd[s])return;icd[s]=RD.t+.12}
  x.n=Math.min(RDS_MAX[s],x.n+n);x.t=RDS_DUR[s];
  if(s==='chill'){
    b.slowT=Math.max(b.slowT,.2);b.slowS=Math.max(b.slowS||0,.2+.3*x.n);
    if(x.n>=1&&!rdElite(b)&&!(E.frozen>0)&&!(E.fimm>0)){E.frozen=2;b.stun=Math.max(b.stun,2);b.v[0]=b.v[2]=0;tone(1800,900,.2,.12,'triangle')}
  }
  if(s==='poison'){
    if(RD.strain.dizzy&&!b.boss&&!E.prop&&!(E.dizzyCd>0)){E.dizzyCd=10;const el=rdElite(b);b.stun=Math.max(b.stun,el?1:.7);if(!el)E.turn=3}
    if(RD.strain.lethal&&x.n>=RDS_MAX.poison&&!rdElite(b))E.lethal=1;
  }
  if(!(E.shcd>0)&&st.burn.n>0){if(st.chill.n>0)E.shatter=1;else if(st.poison.n>0)E.toxic=1}
}
// What a player hit is: element, whether it is a blade, and how armor treats it. Null for ticks, chains and bursts.
function rdSource(wname,tag){
  if(tag==='auto'||tag==='burst'||tag==='chain')return null;
  const w=WEAP.find(w=>!w.melee&&!w.gauntlet&&w.name===wname);
  if(w)return {w,el:w.elem,kind:w.proj&&PROJ[w.proj]&&PROJ[w.proj].r?'half':'gun',noHead:!!w.rd&&!RDW[w.rd].head,blade:RD_BLADES.includes(w.rd)};
  if(RD.mel&&(wname===RDW[RD.mel].n||RD.mel==='excal'&&wname==='Light wave'))return {el:RD.melEl,kind:'half',noHead:true,blade:RD_BLADES.includes(RD.mel)};
  if(tag==='melee'||tag==='back')return {kind:'half',blade:RD_STOCKBLADES.includes(MELEES.findIndex(m=>m.n===wname))};
  return null;
}
// From rdHurt, before armor. Returns the damage, how armor treats it, and how much lightning to chain.
function rdHit(b,dmg,wname,tag,head){
  const E=b.rd,src=rdSource(wname,tag);
  if(tag!=='auto')E.vol=!!src&&!!src.w&&src.w.trait==='vol';
  if(!src){
    if(tag==='burst')E.burstHit=true;
    return {dmg,kind:tag==='auto'||wname==='Paint burst'?'none':'half',zap:0};
  }
  E.burstHit=false;
  const luck=src.noHead&&RD.rng()<.15,crit=head||luck;
  if(luck){dmg*=1.5;burst(rdMid(b,1.5),0xffffff,6,6,.25)}
  if(src.w&&src.w.trait==='exec'&&b.hp<b.hpMax*.3)dmg*=1.5;
  // Skyline Sight: a shot from the air can crit
  const air=!crit&&!!src.w&&!src.blade&&!P.ground&&rdN('sight')>0&&RD.rng()<rdCap('sight',.6,.5);
  if(air){dmg*=1.5;burst(rdMid(b,1.5),0xffffff,6,6,.25)}
  if((crit||air)&&rdN('prism'))RD.splinters.push([b,dmg*rdCap('prism',.8,.6)]); // thrown next frame, so nothing recurses
  const s=RDS_OF[src.el];
  const core=rdN('cinder'),hot=core>0&&RD.rng()<.6*(1-1/(1+.5*core)); // Cinder Core
  if(s)rdApply(b,s,s==='chill'?clamp(dmg/120,.2,.5):hot&&s==='burn'?2:1);
  if(hot&&s!=='burn')rdApply(b,'burn',1);
  const bleed=(src.blade?1:0)+(src.el==='edge'&&(crit||src.blade)?1:0);
  if(bleed)rdApply(b,'bleed',bleed);
  return {dmg,kind:src.kind,zap:src.el==='volt'&&crit&&!RDS.noChain?dmg*.6:0};
}
// Rime + Volt: a chilled, shocked enemy takes more.
const rdTaken=b=>{const st=rdSt(b.rd);return (st.chill.n>0||b.rd.frozen>0)&&st.shock.n>0?1.25+.15*rdN('funnel'):1};
// Added up per enemy, so a shotgun blast to the head is one chain.
function rdZap(b,dmg){RDS.zaps.set(b,(RDS.zaps.get(b)||0)+dmg)}
function rdZaps(){
  for(const [src,dmg] of RDS.zaps){
    if(RD.t<src.rd.zcd)continue;src.rd.zcd=RD.t+.2;RDS.zaps.delete(src);
    const hit=new Set([src]);let from=rdMid(src);
    for(let k=0;k<3;k++){
      let next=null,nd=10;
      for(const o of foesOf('p')){if(hit.has(o)||!o.rd)continue;const c=rdMid(o),d=hyp(c[0]-from[0],c[1]-from[1],c[2]-from[2]);if(d<nd&&los(from,c)){nd=d;next=o}}
      if(!next)break;
      const to=rdMid(next);hit.add(next);spawnArc(from,to,0x9a7cff,.25,.5);spawnArc(from,to,0xffffff,.16,.2);from=to;
      next.rd.burstHit=false;rdApply(next,'shock',1,true);damageBot(next,dmg,'p',false,'Chain lightning','chain');
    }
    if(hit.size>1)tone(1400,300,.18,.1,'sawtooth');
  }
}

/* per enemy, from rdBot: combos, timers and damage over time */
function rdStatus(b,dt){
  const E=b.rd,st=rdSt(E);E.shcd-=dt;E.strip-=dt;E.fimm-=dt;E.dizzyCd-=dt;
  const thaw=()=>{st.chill.n=st.chill.t=0;b.slowT=b.slowS=0;if(E.frozen){E.frozen=0;b.stun=0;E.fimm=3}}; // a few seconds before it can freeze again
  if(E.shatter){E.shatter=0;st.burn.n=st.burn.t=0;thaw();E.shcd=2;E.strip=4;
    tone(1900,300,.25,.2,'triangle');burst(rdMid(b,1),0xffffff,18,9,.5);banner('Shatter');const f=rdN('funnel');rdArea(rdMid(b,1),3.5+.5*f,55*(1+.5*f),'Shatter',0xd89aff)}
  if(E.toxic){E.toxic=0;st.burn.n=st.burn.t=st.poison.n=st.poison.t=0;E.shcd=2;
    noise(.3,700,.7,.35);burst(rdMid(b,1),0xb6f23a,22,8,.6);banner('Toxic blast');const f=rdN('funnel');rdArea(rdMid(b,1),4+.5*f,55*(1+.5*f),'Toxic blast',0x9be84a)}
  if(!b.alive)return;
  if(E.frozen>0){E.frozen-=dt;b.stun=Math.max(b.stun,.05);b.v[0]=b.v[2]=0;if(E.frozen<=0)thaw()}
  let any=false;
  for(const k in st){const x=st[k];if(x.n>0){x.t-=dt;if(x.t<=0)x.n=0;else any=true}}
  if(st.chill.n>0){b.slowT=Math.max(b.slowT,.1);b.slowS=Math.max(b.slowS||0,.2+.3*st.chill.n)}
  if(st.poison.n>0&&RD.strain.sluggish){b.slowT=Math.max(b.slowT,.1);b.slowS=Math.max(b.slowS||0,.4)}
  if(E.lethal){E.lethal=0;banner('Lethal poison');damageBot(b,b.hp+1,'p',false,'Lethal poison','auto');if(!b.alive)return}
  if(!any){E.tick=.5;return}
  E.tick-=dt;if(E.tick>0)return;E.tick+=.5;
  const full=RD.strain.lethal&&st.poison.n>=RDS_MAX.poison&&rdElite(b),moving=hyp(b.v[0],b.v[2])>1.5;
  for(const [k,amt,name,col] of [['burn',4*st.burn.n,'Flare',0xff5a1a],['poison',2*st.poison.n*(full?2:1),'Poison',0x7fe04a],['bleed',2.5*st.bleed.n*(moving?2:1),'Bleed',0xd81e3c]]){
    if(!(amt>0))continue;burst(rdMid(b,1.3),col,3+st[k].n,3,.35);rdSiphon();damageBot(b,amt,'p',false,name,'auto');if(!b.alive)return}
  if(st.chill.n>0)burst(rdMid(b,1.3),0x8ef4ff,4,2,.35);
  if(st.shock.n>0)spawnArc(rdMid(b,.4),rdMid(b,1.7),0x9a7cff,.2,.5);
}

/* Dizzy: a turned enemy goes for its own side, which hits back. Returns nothing the normal AI needs. */
const rdRanged=b=>b.rd.type==='grunt'||b.rd.type==='drone'||b.rd.type==='lobber'||b.rd.type==='mortar'||b.rd.type==='striker'||b.rd.type==='jammer'||b.rd.type==='walker';
const rdProxy=b=>({name:b.name,hostile:true,p:b.p,team:-9}); // passes the team check in damageBot, and takes no kill credit
function rdStrike(b,o,dmg,col){
  const from=rdMid(b,1.3),to=rdMid(o,1.2);tracer(from,to,col);burst(to,col,8,5,.3);b.recoilT=1;tone(420,160,.1,.1,'sawtooth');
  damageBot(o,dmg,rdProxy(b),false,'Turned');
}
function rdTurnedAI(b,dt){
  const E=b.rd,fly=b.rd.type==='drone';E.turn-=dt;E.tell=E.burst=E.lunge=E.warn=0;E.glow.visible=false;
  let o=null,d=1e9;for(const x of bots)if(x!==b&&x.alive&&x.rd&&!x.rd.prop&&!(x.phT>0)&&!(x.rd.turn>0)){const l=hyp(x.p[0]-b.p[0],x.p[2]-b.p[2]);if(l<d){d=l;o=x}}
  let wx=0,wz=0;
  if(o){
    const range=rdRanged(b)?14:1.9+o.r,see=los(rdMid(b,1.3),rdMid(o,1.2));
    rdTurn(b,Math.atan2(-(o.p[0]-b.p[0]),-(o.p[2]-b.p[2])),7,dt);
    if(d>range||!see){
      if(fly||see&&navClear(b.p,o.p)){wx=(o.p[0]-b.p[0])/(d||1);wz=(o.p[2]-b.p[2])/(d||1);b.path=null}
      else{NAV=NAVS[0];if(!b.goal||hyp(b.goal[0]-o.p[0],b.goal[2]-o.p[2])>3){b.goal=o.p.slice();b.path=null}[wx,wz]=followPath(b,dt)}
    }else{E.turnCd=(E.turnCd||0)-dt;if(E.turnCd<=0&&Math.abs(o.p[1]-b.p[1])<(rdRanged(b)?6:2.5)){E.turnCd=.7;rdStrike(b,o,22*E.dmg,0xff8ae0);o.rd.foe=b}}
  }
  const sp=RD_FOE[E.type].spd*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45):1),k=Math.min(1,dt*8);
  b.v[0]+=(wx*sp-b.v[0])*k;b.v[2]+=(wz*sp-b.v[2])*k;
  if(fly)b.v[1]*=1-k;else b.v[1]-=GRAV*dt;
  const r=moveEntity(b,dt);
  if(!fly&&(r.hx||r.hz)&&b.ground&&b.jumpCD<=0){b.v[1]=9;b.jumpCD=.5}
  b.yawT=b.yaw;b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
  if(!fly){const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
    animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2]),fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim:0,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,dist:hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])},dt)}
}
function rdRetaliate(b,dt){
  const E=b.rd,f=E.foe;if(!f)return;
  if(!f.alive||!(f.rd.turn>0)){E.foe=null;return}
  E.foeCd-=dt;if(E.foeCd>0||b.stun>0||b.susT>0)return;
  if(hyp(f.p[0]-b.p[0],f.p[2]-b.p[2])<(rdRanged(b)?14:b.boss?6:2.8+f.r)&&los(rdMid(b,1.3),rdMid(f,1.2))){E.foeCd=1;rdStrike(b,f,14*E.dmg,0xffffff)}
}

/* bursts. A death caused by a burst never starts another one (E.burstHit). */
function rdShards(p,mat){
  for(let i=0;i<12;i++){const a=i/12*6.283+Math.random()*.3,y=.1+Math.random()*.5,m=new THREE.Mesh(RDS_GEO.shard,mat),v=[Math.cos(a)*16,y*8,Math.sin(a)*16];
    m.position.set(...p);m.lookAt(p[0]+v[0],p[1]+v[1],p[2]+v[2]);scene.add(m);RDS.shards.push({m,v,t:.3})}
  while(RDS.shards.length>RD_MAXSHARDS)scene.remove(RDS.shards.shift().m);
}
function rdNova(p,dmg,label,col,s,n){
  spawnShockRing(p,col,RD_BURSTR,.45);burst(p,col,22,9,.5);SFX.boomlet();
  for(const b of foesOf('p')){if(!b.rd||bdist(b,p)>=RD_BURSTR||!los(p,rdMid(b,1.2)))continue;
    const frozen=b.rd.frozen>0;b.rd.burstHit=true;rdApply(b,s,n,true);
    if(label==='Arc ring')spawnArc(p,rdMid(b,1.2),col,.3,.6);
    damageBot(b,dmg*(frozen&&s==='chill'?2:1),'p',false,label,'burst')}
}
function rdCloud(p){
  if(RDS.clouds.length>=RD_MAXCLOUDS)scene.remove(RDS.clouds.shift().m);
  const m=new THREE.Mesh(RDS_GEO.cloud,RDS_MAT.cloud);m.position.set(...p);scene.add(m);RDS.clouds.push({m,p,t:2.6,tick:0});
  spawnShockRing(p,0x7fe04a,RD_BURSTR,.5);noise(.6,500,.5,.3);
}
function rdDeathBurst(b){
  const E=b.rd,st=rdSt(E);if(E.burstHit||E.ended)return;
  const p=rdMid(b,1),frozen=E.frozen>0,had={burn:st.burn.n>0,chill:st.chill.n>0||frozen,bleed:st.bleed.n>0,shock:st.shock.n>0,poison:st.poison.n>0};
  if(had.burn&&RD.burst.burn){explosion(p,1.6);rdNova(p,30,'Fire burst',0xff6a2a,'burn',2)}
  if(had.chill&&RD.burst.chill){rdShards(p,RDS_MAT.iceShard);rdNova(p,frozen?50:20,'Ice burst',0x8ef4ff,'chill',.5)}
  if(had.bleed&&RD.burst.bleed){rdShards(p,RDS_MAT.spike);rdNova(p,30,'Blood spikes',0xd81e3c,'bleed',2)}
  if(had.shock&&RD.burst.shock)rdNova(p,35,'Arc ring',0x9a7cff,'shock',1);
  if(had.poison&&RD.strain.gas)rdCloud(p);
  if((had.burn||had.chill)&&rdN('vial'))rdNova(p,20*rdN('vial'),'Frost ring',0x8ef4ff,'chill',.5);
}

/* what shows over an enemy: status chips, and health with a second bar for armor */
function rdBadge(b){
  const E=b.rd,st=rdSt(E),chips=[];
  if(b.alive){
    for(const [k,label,col] of RDS_CHIP){const x=st[k];if(k==='chill'&&E.frozen>0)chips.push(['FRZ','#e4f6ff']);else if(x.n>0)chips.push([k==='burn'||k==='poison'||k==='bleed'?label+x.n:label,col])}
    if(E.turn>0)chips.push(['DZY','#ff8ae0']);
  }
  const armed=b.alive&&!b.boss&&rdArmorOf(b)!==undefined&&E.armMax>0;
  const key=chips.join()+(armed?`|${Math.ceil(b.hp/b.hpMax*40)},${Math.ceil(E.arm/E.armMax*40)}`:'');
  let I=E.info;
  if(!I){
    if(!key)return;
    const c=document.createElement('canvas');c.width=256;c.height=64;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
    sp.userData.ownMap=true;const k=b.boss?2.4:1;sp.scale.set(2*k,.5*k,1);sp.position.y=E.badgeY||(b.boss?6.9:E.type==='drone'?2.45:3.05);b.mesh.add(sp);I=E.info={sp,c,key:''};
  }
  I.sp.visible=!!key&&!(RD.ev&&RD.ev.live&&RD.ev.ev.kind==='blackout'||RD.boss&&RD.boss.rd.dark);if(!key||I.key===key)return;I.key=key;
  const g=I.c.getContext('2d');g.clearRect(0,0,256,64);g.font='700 19px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';
  const w=Math.min(50,256/Math.max(1,chips.length));
  chips.forEach(([t,col],i)=>{const x=128-chips.length*w/2+i*w;g.fillStyle=col;g.fillRect(x+1,4,w-2,28);g.fillStyle='#0b1216';g.fillText(t,x+w/2,19,w-4)});
  if(armed)for(const [y,h,f,col] of [[38,9,b.hp/b.hpMax,'#f4f1ea'],[51,11,E.arm/E.armMax,'#6fa8ff']]){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(48,y,160,h);g.fillStyle=col;g.fillRect(48,y,160*clamp(f,0,1),h)}
  I.sp.material.map.needsUpdate=true;
}
function rdIce(b){
  const E=b.rd,on=b.alive&&E.frozen>0;
  if(on&&!E.ice){const m=E.ice=new THREE.Mesh(RDS_GEO.ice,RDS_MAT.ice);if(E.type==='drone'){m.scale.set(1.1,.55,1.1);m.position.y=.85}else m.position.y=1.12;b.mesh.add(m)}
  if(E.ice)E.ice.visible=on;
}

/* per frame, from rdTick */
function rdSplinters(){
  for(const [src,dmg] of RD.splinters.splice(0)){
    const from=rdMid(src);let n=0;
    for(const o of foesOf('p'))if(o!==src&&o.rd&&n<2&&bdist(o,from)<7&&los(from,rdMid(o))){n++;tracer(from,rdMid(o),0xbfe8ff);damageBot(o,dmg,'p',false,'Glass Prism','chain')}
  }
}
function rdStatusTick(dt){
  rdZaps();rdSplinters();
  for(let i=RDS.clouds.length-1;i>=0;i--){const q=RDS.clouds[i];q.t-=dt;q.tick-=dt;
    if(q.t<=0){scene.remove(q.m);RDS.clouds.splice(i,1);continue}
    if(q.tick>0)continue;q.tick=.5;burst(q.p,0x7fe04a,10,3,.6);
    for(const b of foesOf('p'))if(b.rd&&hyp(b.p[0]-q.p[0],b.p[2]-q.p[2])<RD_BURSTR+b.r&&Math.abs(b.p[1]+1-q.p[1])<3){b.rd.burstHit=true;rdApply(b,'poison',1,true)}}
  for(let i=RDS.shards.length-1;i>=0;i--){const s=RDS.shards[i];s.t-=dt;if(s.t<=0){scene.remove(s.m);RDS.shards.splice(i,1);continue}s.m.position.x+=s.v[0]*dt;s.m.position.y+=s.v[1]*dt;s.m.position.z+=s.v[2]*dt}
  for(const b of bots)if(b.rd){rdBadge(b);rdIce(b)}
}
// Shared geometry and materials, so removing from the scene is enough. Badges and ice go with their enemy.
function rdStatusClear(){
  for(const list of [RDS.clouds,RDS.shards]){for(const o of list)scene.remove(o.m);list.length=0}
  RDS.zaps.clear();RDS.noChain=false;
}

/* relic picks: venoms and bursts. Only offered once the run has something that can set them off. */
function rdHeldElems(){const e=new Set(WEAP.map(w=>w.elem));if(RD.mel){e.add(RD.melEl);if(RD_BLADES.includes(RD.mel))e.add('edge')}if(WEAP.some(w=>RD_BLADES.includes(w.rd)))e.add('edge');return e}
function rdExtras(){
  const held=rdHeldElems(),out=[];
  if(Object.keys(RD.strain).length)for(const s of RD_STRAINS)if(!RD.strain[s.id])out.push({...s,take:()=>{RD.strain[s.id]=true;rdOmenHud()}});
  for(const s of RD_BURSTS)if(!RD.burst[s.id]&&held.has(s.el))out.push({...s,take:()=>{RD.burst[s.id]=true;rdOmenHud()}});
  return out;
}
// The first poison weapon of a run: pick 1 of 3 venoms. after is 'go' from a door, 'doors' from the stall.
function rdOfferStrain(after){
  const rand=rdGen('strain'),pool=RD_STRAINS.slice();RD.offer=[0,1,2].map(()=>({strain:pool.splice((rand()*pool.length)|0,1)[0]}));RD.after=after;RD.phase='strain';RD.armT=.5;
  panel('<h4 class="phead">Pick a venom</h4>'+RD.offer.map(({strain:s},i)=>`<div class="prow"><kbd>${i+1}</kbd>${uiIcon(s.ic,'pic')}<span><b>${s.n}</b><small>${s.d}</small></span></div>`).join(''));
}
function rdPickStrain(n){
  const o=RD.offer[n];if(!o||RD.armT>0)return;
  RD.strain[o.strain.id]=true;RD.offer=null;panel('');rdOmenHud();banner(o.strain.n);tone(300,700,.3,.14,'sawtooth');
  if(RD.after==='go')RD.go=true;else RD.phase='doors';
}
