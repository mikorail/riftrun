/* ---------- loot, storm, extraction ---------- */
const LOOT=[];let lootUid=-1;
const STORM={on:false,c:[0,0,0],r:100,from:100,to:100,t:0,ph:0,tick:0,label:'',mesh:new THREE.Mesh(new THREE.CylinderGeometry(1,1,70,72,1,true),new THREE.MeshBasicMaterial({color:0xb04aff,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}))};
STORM.mesh.visible=false;STORM.mesh.position.y=30;scene.add(STORM.mesh);
const STORMR=[100,74,52,34,20,9,2];
const EXT={t:0,p:null,hold:0,mesh:new THREE.Mesh(new THREE.CylinderGeometry(6,6,60,40,1,true),new THREE.MeshBasicMaterial({color:0x3aff8a,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}))};
EXT.mesh.visible=false;scene.add(EXT.mesh);
const CORE_V=[25,50,100,200,400,800];
function rollTier(bonus){const w=[50,28,14,6,1.6,.4];let x=Math.random()*100,t=0;for(;t<5;t++){x-=w[t];if(x<0)break}return Math.min(5,t+(bonus|0))}
function skinOfTier(t){const c=SKINS.filter(s=>s.tier===Math.min(5,t));return (c.length?c:SKINS)[(Math.random()*(c.length||SKINS.length))|0].id}
function spawnLoot(kind,p,tier,spec,item){
  const L={kind,p:[p[0],p[1],p[2]],tier:tier|0,t:Math.random()*6};const g=new THREE.Group();
  if(kind==='gun'){L.spec=spec||CAT[(Math.random()*CAT.length)|0];L.item=item!==undefined?item:(L.tier>=2?{u:lootUid--,s:skinOfTier(L.tier),arch:L.spec.arch,seed:(Math.random()*1000)|0,wear:+(Math.random()*.4).toFixed(3),tr:0,k:0}:null);const m=buildGun(L.spec,L.item,null,false);m.rotation.y=Math.PI/2;m.scale.setScalar(1.4);g.add(m)}
  else if(kind==='med'){bx(g,.54,.44,.42,0,0,0,mLam(0xf4f6f8));bx(g,.24,.08,.12,0,.24,0,mLam(0x3a4248));const r=new THREE.MeshBasicMaterial({color:0x2ecc71});bx(g,.56,.12,.3,0,0,0,r);bx(g,.56,.3,.12,0,0,0,r)}
  else if(kind==='ammo'){bx(g,.62,.38,.42,0,0,0,mLam(0xdca624));bx(g,.66,.1,.46,0,.12,0,mLam(0x2a2e32));bx(g,.16,.14,.46,0,0,0,mLam(0xffe066))}
  else{L.val=CORE_V[L.tier];const col=new THREE.Color(RAR[L.tier][1]).getHex();const m=new THREE.Mesh(_lootCoreGeo,new THREE.MeshBasicMaterial({color:col}));const cg=new THREE.Mesh(_lootCageGeo,new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.55}));g.add(m);g.add(cg)}
  addLootRarityFX(g,kind,L.tier);
  g.position.set(p[0],p[1]+.7,p[2]);scene.add(g);L.g=g;LOOT.push(L);return L}
// Looted finishes carry a negative id until they are extracted; only then do they join the inventory.
function keepFinishes(){let n=0;for(const l of LO)if(l.item&&l.item.u<0){addFinish({...l.item,u:S.uid++,v:1});n++}return n}
function dropLoot(i){const g=LOOT[i].g;scene.remove(g);freeGeo(g);LOOT.splice(i,1)}
// Loot finishes get a texture each, so drop those (and their source canvases) between runs.
function clearLoot(){while(LOOT.length)dropLoot(LOOT.length-1);
  for(const k in texCache)if(k.startsWith('i-')){texCache[k].dispose();delete texCache[k]}for(const k in canCache)delete canCache[k]}
function scatterLoot(kind,n,tb){if(isBig())n=Math.round(n*1.8);for(let i=0;i<n;i++){const pool=lootPts.length&&Math.random()<.7?lootPts:spawnPts,s=pool[(Math.random()*pool.length)|0];spawnLoot(kind,[s[0]+rnd(-1.5,1.5),s[1],s[2]+rnd(-1.5,1.5)],rollTier(tb))}}
function updateLoot(dt){P.nearLoot=null;let nd=2.4;
  for(let i=LOOT.length-1;i>=0;i--){const L=LOOT[i];L.t+=dt;L.g.rotation.y=L.t*1.2;L.g.position.y=L.p[1]+.7+Math.sin(L.t*2)*.12;
    if(L.g.userData.halo&&!reducedMotion()){L.g.userData.halo.rotation.x=L.t*1.6;L.g.userData.halo.rotation.z=L.t*.9}
    const d=hyp(L.p[0]-P.p[0],L.p[1]-P.p[1]-.2,L.p[2]-P.p[2]);L.g.visible=!isBig()||d<140;
    if(L.g.visible&&L.tier>=4&&!reducedMotion()&&d<36&&Math.random()<dt*4)spawnPart({x:L.p[0]+rnd(-.35,.35),y:L.p[1]+.2,z:L.p[2]+rnd(-.35,.35),vy:rnd(1.2,2.4),g:0,s0:.2,s1:.04,col:L.g.userData.lootCol,life:.7,a:.85,tile:6,add:true});
    if(P.dead||!P.inMatch)continue;
    if(L.kind==='ammo'&&d<1.8&&!P.titan&&WEAP.some((w,j)=>!w.energy&&!w.melee&&!w.gauntlet&&P.res[j]<ammoUnit(w)*6)){WEAP.forEach((w,j)=>{if(!w.energy&&!w.melee&&!w.gauntlet)P.res[j]=Math.max(P.res[j],Math.min(ammoUnit(w)*6,P.res[j]+ammoUnit(w)*2))});tone(500,700,.12,.1,'square');banner('Ammo');dropLoot(i);continue}
    if(L.kind==='med'&&d<1.8&&P.hp<100&&!P.titan){P.hp=Math.min(100,P.hp+50);tone(600,900,.15,.1,'sine');dropLoot(i);continue}
    if(L.kind==='core'&&d<1.8){P.cores=(P.cores||0)+L.val;tone(800,1400,.15,.1,'triangle');banner('+'+L.val+' cores');dropLoot(i);continue}
    if(L.kind==='gun'&&d<nd&&!P.titan){nd=d;P.nearLoot=L}}}
function takeLoot(){const L=P.nearLoot;if(!L||P.dead||P.titan)return;const lo={spec:L.spec,item:L.item,rar:L.tier};
  // A gun dropped earlier keeps the ammo it had, so swapping back and forth can't refill it.
  const w=weapOf(lo),[am,re]=L.am||[w.energy?0:w.mag,startRes(w)];
  if(LO.length<4){LO.push(lo);WEAP.push(w);P.ammo.push(am);P.overheat.push(false);P.heatT.push(-9);P.res.push(re);P.wi=LO.length-1}
  else{const old=LO[P.wi];if(old.melee===undefined&&old.gauntlet===undefined)spawnLoot('gun',[P.p[0],P.p[1],P.p[2]],old.rar,old.spec,old.item).am=[P.ammo[P.wi],P.res[P.wi]];LO[P.wi]=lo;WEAP[P.wi]=w;P.ammo[P.wi]=am;P.overheat[P.wi]=false;P.heatT[P.wi]=-9;P.res[P.wi]=re}
  P.reloadT=0;P.burstQ=0;P.spray=0;P.kick=0;P.kickX=0;rebuildGuns();buildAbil();vmSwap=1;tone(400,700,.1,.1,'square');
  const i=LOOT.indexOf(L);if(i>=0){dropLoot(i)}P.nearLoot=null}
const DN=[];
function dnum(p,v,head){const el=document.createElement('div');el.className='dn'+(head?' hd':'');el.textContent=Math.round(v);$('hud').appendChild(el);DN.push({el,p:[p[0]+rnd(-.3,.3),p[1],p[2]+rnd(-.3,.3)],t:0})}
function updateDN(dt){const v=new V3();for(let i=DN.length-1;i>=0;i--){const d=DN[i];d.t+=dt;d.p[1]+=dt*1.3;v.set(d.p[0],d.p[1],d.p[2]).project(camera);if(d.t>.9||v.z>1){d.el.remove();DN.splice(i,1);continue}d.el.style.transform=`translate(${((v.x*.5+.5)*innerWidth).toFixed(0)}px,${((-v.y*.5+.5)*innerHeight).toFixed(0)}px) translate(-50%,-50%)`;d.el.style.opacity=(1-d.t/.9).toFixed(2)}}
function clearDN(){for(const d of DN)d.el.remove();DN.length=0}
function startWave(){P.wave++;if(P.wave>10){P.result='win';endMatch();return}
  const n=Math.min(14,3+((P.wave*1.4)|0));setBotCount(0);setBotCount(n);
  bots.forEach((b,i)=>{b.noResp=1;b.maxHp=60+P.wave*22;b.sc=1;b.dm=1+P.wave*.08;
    if(P.wave%5===0&&i===0){b.boss=1;b.maxHp=900+P.wave*120;b.sc=2.1;b.dm*=2.5}else if(Math.random()<.15+P.wave*.02){b.elite=1;b.maxHp*=2.5;b.sc=1.25;b.dm*=1.5}
    spawnBot(b)});
  banner(P.wave%5===0?`Wave ${P.wave}: boss incoming`:`Wave ${P.wave}`);tone(200,500,.4,.14,'sawtooth')}
function botDrop(b){const id=modeOf().id;
  if(id==='loot'){const ch=b.boss||b.elite?1:.45;if(Math.random()<ch){if(!b.boss&&Math.random()<.3)spawnLoot('med',b.p,0);else spawnLoot('gun',b.p,rollTier((P.wave/4|0)+(b.elite?1:0)+(b.boss?3:0)+(Math.random()<perk('luck')*.35?1:0)))}
    const xp=10*(b.elite?3:1)*(b.boss?10:1);P.xp+=xp;const lv=1+Math.floor(Math.sqrt(P.xp/40));if(lv>P.lvl){P.offers+=lv-P.lvl;P.lvl=lv;calcMul();offerPerk()}}
  const x=Math.random();if(id==='br')spawnLoot(x<.25?'med':x<.5?'ammo':'gun',b.p,rollTier(1));
  if(id==='ext'&&x<.6)spawnLoot(x<.2?'core':x<.4?'ammo':'gun',b.p,rollTier(1))}
function resetRun(){clearLoot();clearProjs();clearBomb();clearPayload();clearEffects();if(typeof resetVehicles==='function')resetVehicles();if(typeof resetHostiles==='function')resetHostiles();for(const b of bots)clearDrop(b);P.rodeo=null;clearDN();rdClear();STORM.on=false;STORM.mesh.visible=false;EXT.p=null;EXT.mesh.visible=false;EXT.hold=0}
function initModeRun(){const id=modeOf().id;resetRun();P.result=null;P.cores=0;P.wave=0;P.lives=3;P.xp=0;P.lvl=1;P.dmgMul=1;P.pk={};P.offer=null;P.offers=0;panel('');P.waveT=2.5;P.endT=0;
  if(id==='descent')rdStart();
  if(id==='bomb')initBomb();
  if(id==='payload')initPayload();
  if(id==='loot'){setBotCount(0)}
  if(id==='br'){for(const b of bots){b.noResp=1;spawnBot(b)}scatterLoot('gun',46,0);scatterLoot('med',16,0);scatterLoot('ammo',24,0);
    const s=spawnPts[(Math.random()*spawnPts.length)|0];STORM.on=true;STORM.c=[s[0]*.4,0,s[2]*.4];STORM.ph=0;STORM.r=STORM.from=STORM.to=STORMR[0]*HALF/72;STORM.t=isBig()?50:30;STORM.mesh.scale.set(STORM.r,1,STORM.r);STORM.mesh.position.set(STORM.c[0],30,STORM.c[2]);STORM.mesh.visible=true}
  if(id==='ext'){for(const b of bots)b.respT=9;scatterLoot('core',26,0);scatterLoot('gun',16,0);scatterLoot('med',10,0);scatterLoot('ammo',16,0);EXT.t=isBig()?120:75}}
// The menu lists relics you have picked up in any run.
function recordRelics(){for(const id in RD.rel)if(!S.relics.includes(id)){S.relics.push(id);saveS()}}
function updateModes(dt){if(state!=='play')return;const id=modeOf().id;if(P.endT>0){P.endT-=dt;if(P.endT<=0){endMatch();return}}updateLoot(dt);
  if(id==='descent'){recordRelics();rdTick(dt);return}
  if(id==='bomb'){updateBomb(dt);if(state!=='play')return}
  if(id==='payload'){updatePayload(dt);if(state!=='play')return}
  if(id==='loot'){if(!bots.some(b=>b.alive||b.dyingT>0)){P.waveT-=dt;if(P.waveT<=0){P.waveT=4;startWave()}}}
  if(id==='br'&&STORM.on){STORM.t-=dt;const shrinking=STORM.ph%2===1;
    if(shrinking){const k=clamp(1-STORM.t/22,0,1);STORM.r=STORM.from+(STORM.to-STORM.from)*k}
    if(STORM.t<=0){STORM.ph++;const i=STORM.ph>>1;if(STORM.ph%2===1){STORM.from=STORM.r;STORM.to=STORMR[Math.min(i+1,STORMR.length-1)]*HALF/72;STORM.t=22;banner('The storm is closing')}else STORM.t=28}
    STORM.label=(shrinking?'closing ':'')+Math.ceil(STORM.t)+'s';
    STORM.mesh.scale.set(STORM.r,1,STORM.r);STORM.mesh.position.set(STORM.c[0],30,STORM.c[2]);
    STORM.tick-=dt;if(STORM.tick<=0){STORM.tick=.5;const out=p=>hyp(p[0]-STORM.c[0],p[2]-STORM.c[2])>STORM.r;const dmg=2+STORM.ph;
      if(!P.dead&&out(P.p)){if(P.titan){TITAN.hp-=dmg*6;if(TITAN.hp<=0)titanDestroyed()}else if(P.veh){damageVehicle(P.veh,dmg*4,null);if(!P.veh||!P.veh.spec.enclosed){P.hp-=dmg;P.lastHurt=perf();$('hurt').style.opacity=.5;if(P.hp<=0)playerDie(null)}}else{P.hp-=dmg;P.lastHurt=perf();$('hurt').style.opacity=.5;if(P.hp<=0)playerDie(null)}}
      for(const b of bots)if(b.alive&&out(b.p))damageBot(b,dmg,null,false,'Storm','auto',dmg*6)}}
  if(id==='ext'){if(!EXT.p){EXT.t-=dt;if(EXT.t<=0){let best=null,bd=-1;const pool=EXTPTS.length?EXTPTS:spawnPts;for(let k=0;k<(EXTPTS.length?3:20);k++){const s=pool[(Math.random()*pool.length)|0];const d=hyp(s[0]-P.p[0],s[2]-P.p[2]);if(d>bd){bd=d;best=s}}EXT.p=best.slice();EXT.mesh.position.set(best[0],30,best[2]);EXT.mesh.visible=true;banner('Extraction beacon is live');tone(300,800,.5,.14,'triangle')}}
    else if(!P.dead){const inside=hyp(EXT.p[0]-P.p[0],EXT.p[2]-P.p[2])<6;EXT.hold=inside?EXT.hold+dt:Math.max(0,EXT.hold-dt*2);if(EXT.hold>=8){P.result='win';S.stash=(S.stash||0)+(P.cores||0);endMatch()}}}}
