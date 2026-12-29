/* ---------- bots ---------- */
const BOTN=['Vex','Kilo','Juno','Rook','Nyx','Bolt','Sable','Ozzy','Pike','Wren','Dax','Mara','Iris','Koda','Flint','Echo','Zane','Lux','Ash','Vega','Orin','Tess','Cole','Nova'];
// b = shots per burst (min, random extra), gap = between shots, wait = between bursts, near/far = distance they try to keep.
const BOTK={
  rifle:{n:'',icon:'ar',dmg:1,acc:1,b:[4,5],gap:.13,wait:[.45,1.1],near:9,far:24,spd:1,hp:1,re:1,len:.1,hz:1200,vol:.35,gun:[1,1,1]},
  rusher:{n:'Rusher',icon:'shotgun',dmg:2.6,acc:1.5,drop:26,b:[1,1],gap:.5,wait:[.7,1.2],near:3,far:7,spd:1.2,hp:1,re:.9,len:.28,hz:600,vol:.5,gun:[1.5,1.2,.75]},
  sniper:{n:'Sniper',icon:'sniper',dmg:4.5,acc:1.15,b:[1,1],gap:.3,wait:[2,3.1],near:26,far:58,spd:.9,hp:.8,re:2,len:.4,hz:700,vol:.7,gun:[.9,1,1.7]},
  heavy:{n:'Heavy',icon:'lmg',dmg:.75,acc:.8,b:[14,10],gap:.09,wait:[1.1,1.8],near:8,far:26,spd:.78,hp:1.5,re:1.2,len:.09,hz:900,vol:.32,gun:[1.5,1.5,1.35]},
  archer:{n:'Archer',icon:'bow',proj:'arrow',dmg:4,acc:1,b:[1,1],gap:.2,wait:[1.1,1.8],near:14,far:36,spd:1.08,hp:.9,re:1.2,len:.12,hz:2400,vol:.15,gun:[.5,3,.5]},
  lancer:{n:'Lancer',icon:'spear',proj:'spear',dmg:4.5,acc:1,b:[1,1],gap:.3,wait:[1.4,2.1],near:8,far:22,spd:1.1,hp:1.25,re:1,len:.15,hz:1300,vol:.2,gun:[.4,.4,2.4]},
  demo:{n:'Demo',icon:'launcher',proj:'bazooka',dmg:1,acc:1,b:[1,1],gap:.3,wait:[2.6,3.8],near:12,far:32,spd:.92,hp:1.1,re:1.3,len:.35,hz:420,vol:.6,gun:[1.8,1.6,1.3]},
  warden:{n:'Warden',icon:'chain',proj:'chain',dmg:1.6,acc:1,b:[1,1],gap:.3,wait:[1.8,2.6],near:7,far:20,spd:1,hp:1.3,re:1.1,len:.25,hz:700,vol:.4,gun:[1.6,1.6,1]},
  pistol:{n:'Pistol',icon:'pistol',dmg:.7,acc:.9,b:[2,3],gap:.24,wait:[.65,1.35],near:6,far:18,spd:1,hp:1,re:1.05,len:.08,hz:1800,vol:.28,gun:[.55,.7,.55]},
  railgun:{n:'Railgun',icon:'railgun',dmg:4.8,acc:1.15,pierce:2,col:0x8cf4ff,b:[1,1],gap:.35,wait:[2.2,3.4],near:24,far:56,spd:.88,hp:.85,re:2.1,len:.36,hz:1450,vol:.68,gun:[1,1,1.75]},
  slugsg:{n:'Slugger',icon:'slugsg',dmg:3.1,acc:1.2,drop:42,b:[1,1],gap:.55,wait:[.85,1.4],near:6,far:18,spd:1.08,hp:1.05,re:.95,len:.3,hz:520,vol:.58,gun:[1.4,1.2,.9]},
  autopistol:{n:'Auto-P',icon:'autopistol',dmg:.68,acc:.88,drop:28,b:[5,5],gap:.075,wait:[.6,1.1],near:4,far:14,spd:1.15,hp:.95,re:.9,len:.07,hz:2300,vol:.3,gun:[.6,.7,.65]},
  laser:{n:'Laser',icon:'laser',dmg:.55,acc:1.25,col:0xff385c,b:[8,7],gap:.065,wait:[.9,1.5],near:12,far:34,spd:1,hp:.95,re:1.05,len:.07,hz:3200,vol:.26,gun:[1,1,1.15]},
};
const BOTMIX=['rifle','rusher','rifle','sniper','archer','heavy','rusher','demo','lancer','rifle','warden','railgun','slugsg','autopistol','laser'];
const BOTC=[0xe5484d,0x8e4ec6,0x3e63dd,0x12a594,0xf76b15,0xd6409f,0x46a758,0xe2b33c,0x0090ff,0xab4aba,0xc9493c,0x30a46c];
const bots=[];
function nameTag(t,col){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='600 28px "Chakra Petch",sans-serif';g.textAlign='center';g.fillStyle='rgba(0,0,0,.45)';g.fillText(t,129,44);g.fillStyle='#'+col.toString(16).padStart(6,'0');g.fillText(t,128,42);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));s.userData.ownMap=true;s.scale.set(1.8,.45,1);s.position.y=2.6;return s}
function buildBotMesh(sk,team,kind,rank,name,col){
  const K=BOTK[kind],mesh=makeHuman(sk,false,team>=0?team:undefined,{kind,rank});
  const tag=nameTag(name+(K.n?' · '+K.n:''),col);mesh.add(tag);
  const ghost=new THREE.Mesh(new THREE.BoxGeometry(.9,2.2,.6),new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.5,depthTest:false}));ghost.position.y=1.1;ghost.renderOrder=10;ghost.visible=false;mesh.add(ghost);
  // Snipers and railguns flash shortly before firing at the player.
  let glint=null;if(kind==='sniper'||kind==='railgun'){glint=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT,color:kind==='railgun'?0x7ae8ff:0xfff3c4,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));glint.position.set(.2,.52,-1.1);glint.visible=false;(mesh.userData.upper||mesh).add(glint)}
  return {mesh,ghost,glint};
}
function rebuildBotMesh(b,rank){
  const vis=b.mesh?b.mesh.visible:false;
  if(b.mesh){scene.remove(b.mesh);freeGeo(b.mesh)}
  const m=buildBotMesh(b.sk,b.team,b.kind,rank,b.name,b.col);
  b.mesh=m.mesh;b.ghost=m.ghost;b.glint=m.glint;b._rank=rank;
  b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;b.mesh.scale.setScalar(b.sc||1);b.mesh.visible=vis;
  scene.add(b.mesh);
}
function setBotKind(b,kind){if(!BOTK[kind])return;if(b.kind===kind&&b.mesh)return;b.kind=kind;rebuildBotMesh(b,b._rank||'')}
function makeBot(i){
  const mo=modeOf();const team=mo.pve?1:mo.team?(i<Math.ceil(S.bots/2)?1:0):-1;const foes=SHOOTERS.filter(s=>s.b==='heavy'||s.b==='soldier'||s.b==='cyber');const sk=mo.pve?foes[(i*7)%foes.length]:SHOOTERS[(i*5+2)%SHOOTERS.length];const col=team>=0?TEAMC[team]:sk.a;const kind=dailyTwist()==='rusher'?'rusher':mo.id==='snipe'?'sniper':BOTMIX[i%BOTMIX.length],name=BOTN[i%BOTN.length];
  const b={i,team,kind,sk,tit:null,drop:null,ab:{},abT:0,meter:rnd(0,50)+(mo.id==='loot'?(P.wave|0)*8:0),phT:0,stimT:0,shT:0,blind:0,ride:0,steal:0,bp:0,silT:0,slowT:0,susT:0,tpCD:0,name,col,mesh:null,ghost:null,p:[0,0,0],v:[0,0,0],r:.4,h:1.95,ground:false,hp:100,alive:false,respawnT:rnd(0,1.5),dyingT:0,kills:0,deaths:0,
    target:null,react:0,fireT:0,burst:0,scanT:0,strafe:1,strafeT:0,goal:null,path:null,pi:0,wpT:0,wpD:1e9,glint:null,stuck:0,jumpCD:0,yaw:0,yawT:0,walk:0,revealT:0,fireMark:0,stun:0,
    recoilT:0,flinchT:0,hitFx:0,hitFz:1,deathVar:0,deathFx:0,deathFz:1,slideT:0,_rank:'',cash:0,vest:false};
  rebuildBotMesh(b,'');return b;
}
function setBotCount(n){while(bots.length>n){const b=bots.pop();clearDrop(b);clearBotTitan(b);scene.remove(b.mesh);freeGeo(b.mesh)}while(bots.length<n)bots.push(makeBot(bots.length))}
function pickSpawn(){let best=null,bd=-1;for(let k=0;k<18;k++){const s=spawnPts[(Math.random()*spawnPts.length)|0];let md=1e9;if(P.inMatch&&!P.dead)md=Math.min(md,hyp(s[0]-P.p[0],s[2]-P.p[2]));for(const b of bots)if(b.alive)md=Math.min(md,hyp(s[0]-b.p[0],s[2]-b.p[2]));if(md>bd){bd=md;best=s}}return best.slice()}
// On the large extraction map bots guard buildings instead of spawning as far from everyone as possible.
function guardSpawn(b){let s=null;for(let k=0;k<14;k++){s=lootPts[(Math.random()*lootPts.length)|0];if(!P.inMatch||hyp(s[0]-P.p[0],s[2]-P.p[2])>40)break}b.home=s;return s.slice()}
function spawnBot(b){clearBotTitan(b);
  const rank=b.boss?'boss':b.elite?'elite':'';
  if(rank!==(b._rank||''))rebuildBotMesh(b,rank);
  b.ab={};b.abT=rnd(2,6);b.phT=b.stimT=b.shT=b.blind=b.ride=b.steal=b.bp=b.silT=b.slowT=b.susT=b.tpCD=b.recoilT=b.flinchT=b.slideT=b.dyingT=0;b.p=PAYLOAD.on?payloadSpawn(b.team):isBig()&&modeOf().id==='ext'&&lootPts.length?guardSpawn(b):pickSpawn();b.v=[0,0,0];b.hp=b.hpMax=(b.maxHp||100)*BOTK[b.kind].hp;{const sc=b.sc||1;b.mesh.scale.setScalar(sc);botSize(b)}b.alive=true;b.mesh.visible=true;b.mesh.rotation.set(0,0,0);animateHuman(b.mesh,{reset:true},0);b.target=null;b.goal=b.path=null;b.wpT=0;b.wpD=1e9;b.stun=0;b.revealT=0;b.burst=0}
// A Titan's weak spot is the visor on its front.
const headBox=b=>{if(b.tit){const sc=TCLASS[b.tit.cls].sc||1,x=b.p[0]-Math.sin(b.yaw)*1.1*sc,y=b.p[1]+4.2*sc,z=b.p[2]-Math.cos(b.yaw)*1.1*sc;return {min:[x-.85*sc,y-.45*sc,z-.85*sc],max:[x+.85*sc,y+.45*sc,z+.85*sc]}}const k=b.sc||1;return {min:[b.p[0]-.3*k,b.p[1]+1.68*k,b.p[2]-.3*k],max:[b.p[0]+.3*k,b.p[1]+2.22*k,b.p[2]+.3*k]}};
const bodyBox=b=>{if(b.tit){const sc=TCLASS[b.tit.cls].sc||1;return {min:[b.p[0]-1.6*sc,b.p[1],b.p[2]-1.6*sc],max:[b.p[0]+1.6*sc,b.p[1]+5.3*sc,b.p[2]+1.6*sc]}}const k=b.sc||1;return {min:[b.p[0]-.45*k,b.p[1],b.p[2]-.4*k],max:[b.p[0]+.45*k,b.p[1]+1.68*k,b.p[2]+.4*k]}};
const holos=[];
function tAlive(t){if(t.kind==='p')return P.inMatch&&!P.dead&&P.phT<=0;if(t.kind==='t')return TITAN.state==='ready';if(t.kind==='tur')return PAYLOAD.on&&t.ref.alive;return t.ref.alive&&!(t.ref.phT>0)}
function tCenter(t){if(t.kind==='p')return P.veh?[P.veh.p[0],P.veh.p[1]+P.veh.spec.h*.65,P.veh.p[2]]:[P.p[0],P.p[1]+(P.titan?3.5*(tcls().sc||1):1.2),P.p[2]];if(t.kind==='t')return [TITAN.p[0],TITAN.p[1]+3.5*(tcls().sc||1),TITAN.p[2]];if(t.kind==='tur')return [t.ref.p[0],t.ref.p[1]+1.35,t.ref.p[2]];if(t.ref.tit)return [t.ref.p[0],t.ref.p[1]+3.4*(TCLASS[t.ref.tit.cls].sc||1),t.ref.p[2]];return [t.ref.p[0],t.ref.p[1]+1.2*(t.ref.sc||1),t.ref.p[2]]}
function botEye(b){return [b.p[0],b.p[1]+(b.tit?4.6*(TCLASS[b.tit.cls].sc||1):1.75),b.p[2]]}
function lerpAng(a,b,k){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*Math.min(1,k)}
function scanTargets(b){
  const eye=botEye(b);let best=null,bs=1e9;const cands=[];
  if(tAlive({kind:'p'}))cands.push({kind:'p',ref:P});
  for(const o of bots)if(o!==b&&o.alive&&!(o.phT>0))cands.push({kind:'b',ref:o});
  for(const h of holos)if(h.alive&&!h.by)cands.push({kind:'h',ref:h});
  if(TITAN.state==='ready')cands.push({kind:'t',ref:TITAN});
  if(PAYLOAD.on&&b.team===PAYLOAD.atk)for(const tur of PAYLOAD.turrets)if(tur.alive)cands.push({kind:'tur',ref:tur});
  for(const t of cands){if(modeOf().team&&(t.kind==='b'?t.ref.team:t.kind==='tur'?t.ref.own.team:0)===b.team)continue;const c=tCenter(t);const d=hyp(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]);if(d>90)continue;const sc=d*(t.kind==='h'?.6:t.kind==='t'?1.3:t.kind==='tur'?1.15:1);if(sc<bs&&los(eye,c)){bs=sc;best=t}}
  return best;
}
function sameT(a,b){return a&&b&&a.kind===b.kind&&a.ref===b.ref}
function updateBot(b,dt){
  if(b.rd){rdBot(b,dt);return}
  if(b.glint)b.glint.visible=false;
  botTitanTick(b,dt);
  if(!b.alive){if(b.dyingT>0){b.dyingT-=dt;animateHuman(b.mesh,{dead:true,deathP:clamp(1-b.dyingT/.5,0,1),deathVar:b.deathVar,deathFx:b.deathFx,deathFz:b.deathFz},dt);if(b.dyingT<=0)b.mesh.visible=false}if(b.noResp)return;b.respawnT-=dt;if(b.respawnT<=0)spawnBot(b);return}
  const D=DIFF[curDiff()],K=b.tit?TCLASS[b.tit.cls].ai:BOTK[b.kind];
  botPowers(b,dt);if(rideTick(b,dt))return;
  b.revealT-=dt;b.fireMark-=dt;b.stun-=dt;b.slowT-=dt;if(b.slowT<=0)b.slowS=0;b.susT=Math.max(0,(b.susT||0)-dt);b.tpCD=Math.max(0,(b.tpCD||0)-dt);b.jumpCD-=dt;b.scanT-=dt;
  b.recoilT=Math.max(0,(b.recoilT||0)-dt*5.5);b.flinchT=Math.max(0,(b.flinchT||0)-dt*4.5);b.slideT=Math.max(0,(b.slideT||0)-dt);
  if(b.target&&!tAlive(b.target))b.target=null;
  if(b.scanT<=0){b.scanT=(.18+Math.random()*.12)*(hyp(b.p[0]-P.p[0],b.p[2]-P.p[2])>120?2:1);const t=scanTargets(b);if((t||b.target)&&!sameT(t,b.target)){
    // Lost sight of someone still alive: go and look where they were last seen.
    if(!t&&b.target){const c=tCenter(b.target),p=b.target.ref.p;b.goal=[c[0],p?p[1]:c[1]-1.2,c[2]]}b.path=null;b.target=t;if(b.glint)b.burst=b.fireT=0; // a fresh aim always shows the glint
    b.react=D.react*K.re*rnd(.8,1.3)}}
  let wx=0,wz=0;
  if(b.target){const c=tCenter(b.target);const dx=c[0]-b.p[0],dz=c[2]-b.p[2];const d=hyp(dx,dz)||1;const nx=dx/d,nz=dz/d;b.yawT=Math.atan2(-dx,-dz);
    b.strafeT-=dt;if(b.strafeT<=0){b.strafe=Math.random()<.5?-1:1;b.strafeT=rnd(.5,1.5)}
    const f=d>K.far?1:d<K.near?-.6:0;wx=nx*f-nz*b.strafe*.9;wz=nz*f+nx*b.strafe*.9;
    {const cd=chaseDir(b,dt);if(cd){wx=cd[0];wz=cd[1]}}
    if(!b.tit&&b.ground&&b.jumpCD<=0&&!(b.susT>0)&&Math.random()<dt*.5){b.v[1]=9;b.jumpCD=.8}
  }else if(!(b.susT>0)){NAV=NAVS[b.tit?1:0];[wx,wz]=followPath(b,dt);if(wx||wz)b.yawT=Math.atan2(-wx,-wz)}
  if(STORM.on&&b.target){const dx=STORM.c[0]-b.p[0],dz=STORM.c[2]-b.p[2],d=hyp(dx,dz)||1;if(d>STORM.r*.8){wx=dx/d;wz=dz/d}}
  const wl=hyp(wx,wz);if(wl>0){wx/=wl;wz/=wl}
  if(b.stun>0||b.susT>0){wx=wz=0}
  const sp=7.4*D.spd*K.spd*(b.stimT>0?1.4:1)*(b.phT>0?1.5:1)*(b.slowT>0?1-(b.slowS||.48):1);
  if(b.susT>0){b.v[0]=0;b.v[2]=0}
  else if(b.ground&&b.stun<=0){b.v[0]+=(wx*sp-b.v[0])*Math.min(1,dt*8);b.v[2]+=(wz*sp-b.v[2])*Math.min(1,dt*8)}else{b.v[0]+=wx*8*dt;b.v[2]+=wz*8*dt}
  b.v[1]-=GRAV*dt;
  const wasG=b.ground;
  const r=moveEntity(b,dt);
  if((r.hx||r.hz)&&b.ground&&b.jumpCD<=0&&!(b.susT>0)){b.v[1]=9.6;b.jumpCD=.4}
  const hs=hyp(b.v[0],b.v[2]);
  if(!b.tit&&!wasG&&b.ground&&hs>6.4&&!(b.slowT>0)&&!(b.susT>0)&&(b.kind==='rusher'||b.stimT>0))b.slideT=.42;
  if(!b.target&&hs<1.2&&!(b.susT>0)){b.stuck+=dt;if(b.stuck>1.2){b.goal=b.path=null;b.stuck=0}}else b.stuck=0;
  b.yaw=lerpAng(b.yaw,b.yawT,dt*10);
  const bm=b.tit?b.tit.mesh:b.mesh;bm.position.set(b.p[0],b.p[1],b.p[2]);bm.rotation.y=b.yaw;
  const camD=hyp(b.p[0]-camera.position.x,b.p[2]-camera.position.z);
  if(b.tit){const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw),fwd=b.v[0]*-sy+b.v[2]*-cy,right=b.v[0]*cy-b.v[2]*sy;let aim=0;if(b.target){const tc=tCenter(b.target);aim=Math.atan2(tc[1]-(b.p[1]+3.8),hyp(tc[0]-b.p[0],tc[2]-b.p[2])||1)}animateTitan(bm,{spd:hs,fwd,right,ground:b.ground,vy:b.v[1],yaw:b.yaw,aim,recoil:b.recoilT,shield:b.shT>0,hpR:b.tit.hp/b.tit.max,core:b.tit.coreFxT>0?b.tit.cls:-1,landT:b.tit.landT||0,rodeo:P.rodeo&&P.rodeo.b===b?P.rodeo.t/HIJACK:0,pos:b.p,dist:camD},dt)}
  else{
    const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw),fwd=b.v[0]*-sy+b.v[2]*-cy,right=b.v[0]*cy-b.v[2]*sy;
    let aim=0;if(b.target){const tc=tCenter(b.target);aim=Math.atan2(tc[1]-(b.p[1]+1.55*(b.sc||1)),hyp(tc[0]-b.p[0],tc[2]-b.p[2])||1)}
    animateHuman(b.mesh,{spd:hs,fwd,right,ground:b.ground,vy:b.v[1],aim,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:b.stun>0||b.susT>0,blind:b.blind>0,slide:b.slideT>0,dist:camD},dt);
  }
  b.ghost.visible=b.revealT>0;{const v=!isBig()||camD<190;b.mesh.visible=v&&!b.tit&&!(b.phT>0);if(b.tit)b.tit.mesh.visible=v}
  if(b.glint&&!b.tit&&b.target&&b.target.kind==='p'&&b.react<=0&&b.burst>0&&b.stun<=0&&!(b.susT>0)&&b.fireT<.75){const k=1-b.fireT/.75;b.glint.visible=true;b.glint.scale.setScalar((.5+hyp(b.p[0]-P.p[0],b.p[2]-P.p[2])*.035)*(.5+k*.7))}
  if(b.target&&b.stun<=0&&!(b.susT>0)&&!(b.phT>0)){b.react-=dt;if(b.react<=0){b.fireT-=dt;if(b.fireT<=0){if(b.burst<=0){b.burst=K.b[0]+((Math.random()*K.b[1])|0);b.fireT=rnd(K.wait[0],K.wait[1])/D.agg}else{b.burst--;b.fireT=K.gap;botShoot(b)}}}}
}
function botShoot(b){
  const D=DIFF[curDiff()],K=b.tit?TCLASS[b.tit.cls].ai:BOTK[b.kind];const t=b.target;const c=tCenter(t);
  b.recoilT=1;
  // Heavies switch to a bazooka against Titans and armored vehicles.
  const pk=K.proj||(b.kind==='heavy'&&!b.tit&&(isTitanT(t)||(t.kind==='p'&&P.veh&&P.veh.spec.enclosed))&&!(b.ab.bz>0)?'bazooka':'');
  if(pk){if(b.kind==='heavy'&&!b.tit)b.ab.bz=4.5;botLaunch(b,pk,t);b.fireMark=1.6;botShotSfx(hyp(b.p[0]-P.p[0],b.p[2]-P.p[2]),K);return}
  const yaw=b.yaw,tsc=b.tit?(TCLASS[b.tit.cls].sc||1):1,sd=b.tit?1.8*tsc:.38,fw=b.tit?2.6*tsc:.9;const o=[b.p[0]+Math.cos(yaw)*sd-Math.sin(yaw)*fw,b.p[1]+(b.tit?3.6*tsc:1.5),b.p[2]-Math.sin(yaw)*sd-Math.cos(yaw)*fw];
  const d=hyp(c[0]-o[0],c[1]-o[1],c[2]-o[2]);
  let ch;
  if(t.kind==='p'){const hs=hyp(P.v[0],P.v[2]);ch=D.acc*clamp(1-d/120,.25,1)/(1+hs*.055);if(P.titan)ch=Math.min(.85,ch*(tcls().sc?1.5:2.2));if(P.veh)ch=Math.min(.85,ch*(P.veh.spec.r>1.4?1.45:1.15));if(P.slide>0)ch*=.75;if(P.wr)ch*=.7;if(P.grap)ch*=.7}
  else if(t.kind==='h'||t.kind==='tur')ch=.55;else ch=isTitanT(t)?.7:.33;
  ch*=K.acc;if(K.drop)ch*=clamp(1.5-d/K.drop,.04,1);
  const hit=Math.random()<Math.min(.95,ch);
  let e=c.slice();if(!hit){e[0]+=rnd(-1.6,1.6);e[1]+=rnd(-.8,1.4);e[2]+=rnd(-1.6,1.6)}
  const dir=[e[0]-o[0],e[1]-o[1],e[2]-o[2]];const L=hyp(...dir);dir[0]/=L;dir[1]/=L;dir[2]/=L;
  const ext=hit&&!K.pierce?L:L+24;const w=rayWorld(o,dir,ext);const tl=w?w.t:ext;
  const endPt=[o[0]+dir[0]*tl,o[1]+dir[1]*tl,o[2]+dir[2]*tl];
  tracer(o,endPt,K.col||0xff9a7a);
  if(K.pierce>1)spawnArc(o,endPt,0x48f2ff,.2,.06);
  if(b.kind==='rusher')for(let i=0;i<3;i++){const q=dir.map(v=>v+rnd(-.07,.07)),m=Math.min(ext,14);tracer(o,[o[0]+q[0]*m,o[1]+q[1]*m,o[2]+q[2]*m],0xff9a7a)}
  b.fireMark=1.6;
  botShotSfx(hyp(o[0]-P.p[0],o[2]-P.p[2]),K);
  if(hit&&(!w||w.t>=L)){
    if(t.kind==='p')damagePlayer(D.dmg*K.dmg*(modeOf().id==='snipe'?1.8:1)*(b.dm||1),b);else if(t.kind==='b')damageBot(t.ref,11*K.dmg,b,false,'',undefined,11*K.dmg*2.5);else if(t.kind==='t')hurtEmpty(11*K.dmg*2.5,b);else if(t.kind==='tur')damageTurret(t.ref,14*K.dmg,b);else{t.ref.alive=false;burst(c,0x7fe8ff,10,4,.6)}
    if(K.pierce>1){
      let pBest=tl,pHit=null;
      for(const ob of foesOf(b)){if(t.kind==='b'&&ob===t.ref)continue;const pt=rayBox(o,dir,bodyBox(ob),pBest);if(pt>L+.2&&pt<pBest){pBest=pt;pHit={kind:'b',ref:ob}}}
      if(t.kind!=='p'&&hitsPlayer(b)){const pr=P.titan?1.7:P.veh?P.veh.spec.r:.45,pt=rayBox(o,dir,{min:[P.p[0]-pr,P.p[1],P.p[2]-pr],max:[P.p[0]+pr,P.p[1]+(P.veh?P.veh.spec.h:P.h),P.p[2]+pr]},pBest);if(pt>L+.2&&pt<pBest){pBest=pt;pHit={kind:'p',ref:P}}}
      if(pHit){if(pHit.kind==='p')damagePlayer(D.dmg*K.dmg*(b.dm||1),b);else damageBot(pHit.ref,11*K.dmg,b,false,'',undefined,11*K.dmg*2.5)}
    }
  }
}

