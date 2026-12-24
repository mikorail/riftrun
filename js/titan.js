/* ---------- titans ---------- */
function setTitanClass(i){TITAN.cls=i;TITAN.max=tcls().hp;scene.remove(TITAN.mesh);freeGeo(TITAN.mesh);TITAN.mesh=makeTitan(i);TITAN.mesh.visible=false;scene.add(TITAN.mesh);setTitanArmClass(i)}
// Clear standing room near a point, or null. sky = height that must be open above it.
function titanSpot(x,y,z,sky){for(let rr=0;rr<=12;rr+=1.5)for(let k=0;k<(rr?10:1);k++){const a=k/10*Math.PI*2,xx=clamp(x+Math.cos(a)*rr,6-HALF,HALF-6),zz=clamp(z+Math.sin(a)*rr,6-HALF,HALF-6),gy=groundAt(xx,zz,Math.max(y,0)+1,.3);if(!hitsAt(1.3,sky||5.8,xx,gy+.05,zz))return [xx,gy+.06,zz]}return null}
const nearTitan=()=>bots.find(b=>b.alive&&b.tit&&isFoe(b)&&hyp(b.p[0]-P.p[0],b.p[2]-P.p[2])<5.5&&Math.abs(b.p[1]-P.p[1])<8);
function titanKey(){
  if(P.rodeo)return;const en=nearTitan();if(en){startRodeo(en);return}
  if(modeOf().noTitan)return;
  if(TITAN.state==='ready'){const d=hyp(TITAN.p[0]-P.p[0],TITAN.p[2]-P.p[2]);if(d<6&&Math.abs(TITAN.p[1]-P.p[1])<5)embark();return}
  if(TITAN.state!=='none'||P.meter<100)return;
  const o=eyePos(),d=viewDir();const wh=rayWorld(o,d,120);let t=wh?Math.max(0,wh.t-2):45;
  const spot=titanSpot(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)||pickSpawn();
  setTitanClass(clamp(DAILY_RUN?DAILY_RUN.tcls:(S.tcls|0),0,TCLASS.length-1));
  TITAN.p=spot;TITAN.state='falling';TITAN.fallY=spot[1]+160;TITAN.hp=TITAN.max;TITAN.core=0;P.coreT=0;P.meter=0;
  TITAN.landT=0;TITAN.recT=0;TITAN.yaw=P.yaw;
  TITAN.mesh.visible=true;TITAN.mesh.rotation.y=P.yaw;TITAN.beacon.visible=true;TITAN.beacon.position.set(spot[0],spot[1]+80,spot[2]);
  if(TITAN.streak){TITAN.streak.visible=true;TITAN.streak.position.set(spot[0],TITAN.fallY,spot[2])}
  banner(tcls().n+' inbound');tone(200,900,.6,.15,'sawtooth');
}
// Clear start burst for each Titan core.
function triggerCoreStart(cls,p,isPlayer){
  if(cls===0){spawnTitanRing(p,0xffa830,1.6,12,.65);burst([p[0],p[1]+4.2,p[2]],0xffcc55,14,8,.55)}
  else if(cls===1){spawnTitanRing(p,0xff5518,1.8,16,.85);spawnTitanPillar(p,0xff6a1a,2.2,.65);burst([p[0],p[1]+2.2,p[2]],0xff7a2e,18,10,.7)}
  else if(cls===2){spawnTitanRing(p,0x7fe8ff,1.4,11,.6);burst([p[0],p[1]+.6,p[2]],0x9fe8ff,16,8,.55)}
  else if(cls===3){spawnTitanRing(p,0x7fe8ff,1.4,13,.55);burst([p[0],p[1]+3.2,p[2]],0x9ff3ff,16,9,.5)}
  else if(cls===4){spawnTitanRing(p,0xffe066,1.8,13,.7);spawnTitanPillar(p,0xe8c547,1.4,.85);burst([p[0],p[1]+5,p[2]],0xffe066,14,8,.6)}
  else{spawnTitanRing(p,0x42f5c5,1.0,10,.5);burst([p[0],p[1]+2.0,p[2]],0x42f5c5,18,10,.45);burst([p[0],p[1]+2.4,p[2]],0x8cf4ff,10,8,.35)}
  if(isPlayer)P.shake=Math.max(P.shake,.6);
}
// Ongoing visual aura while a Titan core is active.
function tickCoreFx(cls,p,yaw,dt,isPlayer){
  if(Math.random()>dt*22)return;
  const sy=Math.sin(yaw||0),cy=Math.cos(yaw||0);
  if(cls===0)burst([p[0]+cy*1.4-sy*1.6,p[1]+3.8,p[2]-sy*1.4-cy*1.6],0xffc240,2,5,.32);
  else if(cls===1)spawnFlame([p[0]+rnd(-1.4,1.4),p[1]+rnd(.6,3.6),p[2]+rnd(-1.4,1.4)],1.3,4);
  else if(cls===2)burst([p[0]+rnd(-.8,.8),p[1]+.5,p[2]+rnd(-.8,.8)],0x7fe8ff,3,6,.35);
  else if(cls===3)burst([p[0]+rnd(-1.4,1.4),p[1]+rnd(1.5,4.2),p[2]+rnd(-1.4,1.4)],0x8cf4ff,2,7,.28);
  else if(cls===4)burst([p[0]+rnd(-.9,.9),p[1]+5.2,p[2]+rnd(-.9,.9)],0xffe066,2,7,.42);
  else burst([p[0]+rnd(-.8,.8),p[1]+rnd(.8,2.8),p[2]+rnd(-.8,.8)],Math.random()<.5?0x42f5c5:0x8cf4ff,2,6,.26);
  if(isPlayer&&cls===1&&Math.random()<.3)spawnTitanRing(p,0xff6a1a,1.5,8,.45);
}
// Live cockpit bezel screens (hull, dash, core), class frame, damage cracks & boarding boot.
let _ckT=0;
function updateCockpitUI(dt){
  const el=$('cockpit');if(!el)return;
  if(!P.titan){el.classList.remove('boot');delete el.dataset.core;return}
  const cls=TITAN.cls|0,K=tcls(),hpR=clamp(TITAN.hp/Math.max(1,TITAN.max),0,1);
  const dmg=hpR<=.25?3:hpR<=.35?2:hpR<=.60?1:0;
  el.dataset.cls=cls;el.dataset.dmg=dmg;
  if(P.coreT>0)el.dataset.core=cls;else delete el.dataset.core;
  el.classList.toggle('boot',(TITAN.boardT||0)>0);
  _ckT-=dt;if(_ckT>0&&dt>0)return;_ckT=.05;
  const pct=Math.round(hpR*100);
  const ht=$('ck-hull-v'),hb=$('ck-hull-b'),hs=$('ck-hull-s');
  if(ht)ht.textContent=pct+'%';
  if(hb)hb.style.width=pct+'%';
  if(hs)hs.textContent=dmg>=3?'CRITICAL':dmg>=2?'BREACH':dmg>=1?'DAMAGED':'NOMINAL';
  const dp=$('ck-dash-p'),db=$('ck-dash-b');
  if(dp){
    const maxD=K.dash||1;
    if(dp.children.length!==maxD)dp.innerHTML='<i></i>'.repeat(maxD);
    for(let i=0;i<maxD;i++)dp.children[i].className=i<P.dashCh?'on':'';
  }
  if(db)db.style.width=(P.dashCh>=K.dash?100:clamp((1-cd.dash/dashCD())*100,0,100))+'%';
  const cp=P.coreT>0?clamp(P.coreT/Math.max(.1,K.core.t)*100,0,100):clamp(TITAN.core,0,100);
  const cv_=$('ck-core-v'),cb=$('ck-core-b'),cn=$('ck-core-n');
  if(cv_)cv_.textContent=P.coreT>0?'ACTIVE':cp>=100?'READY':Math.floor(cp)+'%';
  if(cb)cb.style.width=cp+'%';
  if(cn)cn.textContent=K.core.n.toUpperCase();
  const id=$('ck-id');if(id)id.textContent='0'+(cls+1)+' · '+K.n.toUpperCase();
}
function updateTitan(dt){
  updateTitanFx(dt);
  if(state==='menu'){if(TITAN.streak)TITAN.streak.visible=false;TITAN.boardT=0;if(TITAN_WRECKS.length||TITAN_FX.length)clearTitanFx();return}
  if(TITAN.state==='falling'){
    TITAN.fallY-=dt*120;
    if(TITAN.fallY<=TITAN.p[1]){
      TITAN.fallY=TITAN.p[1];TITAN.state='ready';TITAN.beacon.visible=false;if(TITAN.streak)TITAN.streak.visible=false;TITAN.landT=.95;
      explosion([TITAN.p[0],TITAN.p[1]+.5,TITAN.p[2]],6);spawnTitanRing(TITAN.p,0xc8baa2,1.6,12,.75);spawnTitanRing(TITAN.p,0xff9a3a,1.0,7.5,.45);
      for(let k=0;k<8;k++){const a=k/8*Math.PI*2;burst([TITAN.p[0]+Math.cos(a)*2.2,TITAN.p[1]+.3,TITAN.p[2]+Math.sin(a)*2.2],0xb8aa94,2,5,.6)}
      SFX.boom();P.shake=Math.max(P.shake,clamp(1.2-hyp(P.p[0]-TITAN.p[0],P.p[2]-TITAN.p[2])/50,0,1));
      for(const b of bots)if(b.alive&&hyp(b.p[0]-TITAN.p[0],b.p[2]-TITAN.p[2])<5&&Math.abs(b.p[1]-TITAN.p[1])<6)damageBot(b,999,'p',false,'Titanfall',undefined,1200);
    }else{
      if(TITAN.streak)TITAN.streak.position.set(TITAN.p[0],TITAN.fallY,TITAN.p[2]);
      if(Math.random()<.85)burst([TITAN.p[0]+rnd(-.6,.6),TITAN.fallY+6,TITAN.p[2]+rnd(-.6,.6)],Math.random()<.5?0xffb060:0xfff0c0,3,4,.45);
      animateTitan(TITAN.mesh,{falling:true},dt);
    }
    TITAN.mesh.position.set(TITAN.p[0],TITAN.fallY,TITAN.p[2]);
  }
  if(TITAN.state==='ready'){
    TITAN.mesh.position.set(TITAN.p[0],TITAN.p[1],TITAN.p[2]);
    TITAN.landT=Math.max(0,(TITAN.landT||0)-dt);TITAN.recT=Math.max(0,(TITAN.recT||0)-dt*5);TITAN.susT=Math.max(0,(TITAN.susT||0)-dt);
    if(!(TITAN.susT>0))guardFire(dt);
    const dP=hyp(TITAN.p[0]-P.p[0],TITAN.p[2]-P.p[2]);
    const kneel=TITAN.landT<=0&&!P.dead&&!P.titan&&dP<14&&TITAN.recT<=.05;
    const camD=hyp(TITAN.p[0]-camera.position.x,TITAN.p[2]-camera.position.z);
    animateTitan(TITAN.mesh,{ground:true,spd:0,yaw:TITAN.yaw!==undefined?TITAN.yaw:TITAN.mesh.rotation.y,kneel,landT:TITAN.landT,recoil:TITAN.recT,hpR:TITAN.hp/TITAN.max,pos:TITAN.p,dist:camD},dt);
  }
  if(P.titan){
    // Skippable <1s boarding animation (player keeps full immediate control)
    if((TITAN.boardT||0)>0){
      TITAN.boardT=Math.max(0,TITAN.boardT-dt);
      if(mouseL||mouseR||P.melT>0||P.jumpBuf>0)TITAN.boardT=0;
    }
    // Player dash thruster burst
    if(TITAN._prevDash!==undefined&&P.dashCh<TITAN._prevDash){
      TITAN.boardT=0;
      const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
      burst([P.p[0]+sy*1.4,P.p[1]+2.8,P.p[2]+cy*1.4],TITAN.cls===1?0xff7a22:0x7fe8ff,10,7,.35);
    }
    TITAN._prevDash=P.dashCh;
    // Player Core clear start + ongoing visual effect
    if(P.coreT>0&&(TITAN._prevCoreT||0)<=0)triggerCoreStart(TITAN.cls,P.p,true);
    if(P.coreT>0)tickCoreFx(TITAN.cls,P.p,P.yaw,dt,true);
    TITAN._prevCoreT=P.coreT;
    updateCockpitUI(dt);
  }else{TITAN._prevCoreT=0;TITAN._prevDash=undefined;TITAN.boardT=0}
}
// An empty Titan covers you with light fire while it waits.
function guardFire(dt){if(state!=='play')return;TITAN.autoT-=dt;if(TITAN.autoT>0)return;TITAN.autoT=.15;
  const o=[TITAN.p[0],TITAN.p[1]+4.2*(tcls().sc||1),TITAN.p[2]];let best=null,bd=45;for(const b of foesOf('p')){const d=bdist(b,o);if(d<bd&&los(o,tCenter({kind:'b',ref:b}))){bd=d;best=b}}
  if(!best){TITAN.autoT=.4;return}const c=tCenter({kind:'b',ref:best});TITAN.yaw=Math.atan2(-(c[0]-o[0]),-(c[2]-o[2]));TITAN.recT=1;const hit=Math.random()<.6;
  tracer(o,hit?c:c.map(v=>v+rnd(-1.5,1.5)),0xffd27a);noise(.06,900,1,.12);if(hit)damageBot(best,9,'p',false,'Guard fire','auto',22)}
function hurtEmpty(dmg,src){if(TITAN.state!=='ready')return;TITAN.hp-=dmg;if(TITAN.hp>0)return;TITAN.state='none';TITAN.mesh.visible=false;const p=TITAN.p;explosion([p[0],p[1]+3,p[2]],8);spawnTitanWreck(null,p,TITAN.yaw||0,TITAN.cls);SFX.boom();banner('Your empty Titan was destroyed');killFeed(src&&src.name||'World','titan','Your Titan',false)}
function embark(){const K=tcls();TITAN.state='piloted';TITAN.susT=0;TITAN.mesh.visible=false;if(TITAN.streak)TITAN.streak.visible=false;P.titan=true;P.p=TITAN.p.slice();P.v=[0,0,0];P.r=K.r||1.3;P.h=K.h||5.8;P.eye=K.eye||5.1;P.dashCh=K.dash;CD.rocket=K.alt.cd;cd.rocket=0;P.shT=0;TITAN.rocketQ=0;P.reloadT=0;P.burstQ=0;P.wr=null;releaseGrapple();P.ads=0;TITAN.boardT=.78;TITAN._prevDash=P.dashCh;TITAN._prevCoreT=0;setTitanArmClass(TITAN.cls);buildAbil();updateCockpitUI(0);banner(K.n+' online');tone(300,600,.3,.12,'square')}
function leaveTitan(){P.titan=false;P.coreT=0;TITAN.boardT=0;TITAN._prevCoreT=0;TITAN.rocketQ=0;P.shT=0;P.r=.4;P.h=1.8;P.eye=1.62;
  for(let k=0;k<8;k++){if(!hitsAt(P.r,P.h,P.p[0],P.p[1],P.p[2]))break;P.p[1]+=1}buildAbil();updateCockpitUI(0)}
function ejectTitan(destroyed){
  const pos=P.p.slice();leaveTitan();P.p[1]+=3;P.v=[P.v[0]*.5,26,P.v[2]*.5];P.dj=true;P.prot=1;SFX.ab();
  if(destroyed){TITAN.state='none';explosion([pos[0],pos[1]+3,pos[2]],8);spawnTitanWreck(null,pos,P.yaw,TITAN.cls);SFX.boom();banner('Titan destroyed — eject!')}
  else{TITAN.state='ready';TITAN.autoT=1;TITAN.p=pos;TITAN.yaw=P.yaw;TITAN.landT=0;TITAN.mesh.visible=true;TITAN.mesh.rotation.y=P.yaw;TITAN.mesh.position.set(pos[0],pos[1],pos[2]);banner('Ejected')}
}
function titanDestroyed(){ejectTitan(true)}
function titanFire(){const G=tcls().gun,o=eyePos(),mz=muzzleWorld();P.fireCD=G.rate*(coreOn(0)?.5:coreOn(5)?.68:1);P.kick+=G.kick;flashT=.04;SFX[G.sfx]();
  applyTitanFlash(TITAN.cls);if(!G.flame)spawnMuzzleFlash(mz,['titan_chain','titan_flame','titan_rail','titan_scatter','titan_siege','titan_pulse'][TITAN.cls|0],viewDir());
  if(G.proj){launch(G.proj,'p',mz,aimFrom(mz,o,spreadDir(viewDir(),G.spread)));return}
  for(let i=0;i<(G.pellets||1);i++)shootRay(o,spreadDir(viewDir(),G.spread),G.dmg,1.5,G.n,mz,{t:G.t,max:G.max,flame:G.flame})}
// Direction from the muzzle to whatever the crosshair is on.
function aimFrom(mz,o,d){const w=rayWorld(o,d,200),t=w?Math.max(6,w.t):200,v=[o[0]+d[0]*t-mz[0],o[1]+d[1]*t-mz[1],o[2]+d[2]*t-mz[2]],L=hyp(...v);return v.map(x=>x/L)}
function titanAlt(){if(P.dead||cd.rocket>0)return;if(P.silT>0){SFX.empty();return}cd.rocket=CD.rocket;const k=tcls().alt.k,d=viewDir(),L=hyp(d[0],d[2])||1,fx=d[0]/L,fz=d[2]/L;
  if(k==='rocket'){TITAN.rocketQ=4;TITAN.rocketT=0}
  else if(k==='firewall')fireWall('p',P.p,fx,fz);
  else if(k==='cluster'){const mz=muzzleWorld();launch('cluster','p',mz,aimFrom(mz,eyePos(),d));noise(.3,400,.5,.5)}
  else if(k==='wave'){launch('wave','p',[P.p[0]+fx*2,P.p[1],P.p[2]+fz*2],[fx,0,fz]);noise(.4,1800,.6,.5)}
  else if(k==='slam'){
    if(!chained(P)&&!(P.susT>0)){P.v[0]=fx*26;P.v[2]=fz*26;P.v[1]=Math.max(P.v[1],5)}
    P.melT=P.melS=.32;P.shake=Math.max(P.shake,.35);SFX.surge();
    const cx=P.p[0]+fx*2.6,cz=P.p[2]+fz*2.6;
    spawnTitanRing([cx,P.p[1],cz],0x42f5c5,.8,8.5,.45);burst([cx,P.p[1]+1.6,cz],0x42f5c5,16,9,.45);
    const mul=coreOn(5)?1.35:1;
    for(const b of foesOf('p')){const dx=b.p[0]-cx,dz=b.p[2]-cz,dist=hyp(dx,dz)||.01;
      if(dist<8.5+b.r&&Math.abs(b.p[1]-P.p[1])<5.5){
        if(!b.boss&&!b.tit){b.v[0]+=dx/dist*16;b.v[2]+=dz/dist*16;b.v[1]=Math.max(b.v[1],6);b.ground=false;b.stun=.7}
        damageBot(b,220*mul*(P.dmgMul||1),'p',false,'Kinetic slam',undefined,520*mul*(P.dmgMul||1));
      }}
  }
  else{P.shT=4;tone(300,700,.4,.15,'sine');banner('Shield up')}}

/* ---------- bot titans ---------- */
const botTitans=()=>bots.filter(b=>b.tit||b.drop).length;
function botSize(b){const sc=b.sc||1,tk=b.tit?TCLASS[b.tit.cls]:null;b.r=tk?(tk.r||1.3):.4*Math.min(sc,1.6);b.h=tk?(tk.h||5.8):1.95*sc}
function giveTitan(b,cls,hp,landT){const K=TCLASS[cls],tsc=K.sc||1,mesh=makeTitan(cls,b.col),tag=nameTag(b.name+' · '+K.n,b.col);tag.position.y=6.6;tag.scale.set(4/tsc,1/tsc,1);mesh.add(tag);scene.add(mesh);
  b.tit={cls,hp,max:Math.max(hp,K.hp*.6*[.75,1,1.2][curDiff()]),mesh,landT:landT||0,coreFxT:0,_prevCore:0};b.mesh.visible=false;b.path=null;b.burst=0;b.stimT=0;botSize(b);mesh.position.set(b.p[0],b.p[1],b.p[2])}
function clearBotTitan(b){if(b.tit){scene.remove(b.tit.mesh);freeGeo(b.tit.mesh);b.tit=null;b.path=null;botSize(b)}}
function clearDrop(b){if(b.drop){for(const m of [b.drop.mesh,b.drop.beam,b.drop.streak]){if(!m)continue;scene.remove(m);freeGeo(m)}b.drop=null}}
// Runs even while the bot is dead, so a falling Titan always finishes.
function botTitanTick(b,dt){
  if(b.tit){
    if(b.tit.landT>0)b.tit.landT=Math.max(0,b.tit.landT-dt);
    // Detect botCore activation (powers.js resets b.tit.core from >=100 to 0)
    const c=b.tit.core||0;
    if((b.tit._prevCore||0)>=95&&c<10){b.tit.coreFxT=TCLASS[b.tit.cls].core.t;triggerCoreStart(b.tit.cls,b.p,false)}
    b.tit._prevCore=c;
    if(b.tit.coreFxT>0){b.tit.coreFxT=Math.max(0,b.tit.coreFxT-dt);tickCoreFx(b.tit.cls,b.p,b.yaw,dt,false)}
  }
  if(b.drop){const D=b.drop;D.y-=dt*120;D.mesh.position.set(D.p[0],Math.max(D.y,D.p[1]),D.p[2]);
    if(D.y>D.p[1]){
      if(D.streak)D.streak.position.set(D.p[0],D.y,D.p[2]);
      animateTitan(D.mesh,{falling:true},dt);
      if(Math.random()<.7)burst([D.p[0],D.y+6,D.p[2]],isFoe(b)?0xff6a3a:0x7fe8ff,2,3,.4);
      return;
    }
    if(!D.hit){D.hit=1;D.wait=.6;D.beam.visible=false;if(D.streak)D.streak.visible=false;explosion([D.p[0],D.p[1]+.5,D.p[2]],6);spawnTitanRing(D.p,0xc8baa2,1.6,11,.7);SFX.boom();
      for(const o of foesOf(b))if(hyp(o.p[0]-D.p[0],o.p[2]-D.p[2])<5&&Math.abs(o.p[1]-D.p[1])<6)damageBot(o,999,b,false,'Titanfall',undefined,900);
      if(hitsPlayer(b)&&hyp(P.p[0]-D.p[0],P.p[2]-D.p[2])<4.5&&Math.abs(P.p[1]-D.p[1])<6)damagePlayer(999,b,900)}
    D.wait-=dt;animateTitan(D.mesh,{ground:true,landT:.35+Math.max(0,D.wait)},dt);if(D.wait>0)return;const cls=D.cls,p=D.p;clearDrop(b);
    if(b.alive){b.p=p.slice();b.v=[0,0,0];giveTitan(b,cls,TCLASS[cls].hp*.6*[.75,1,1.2][curDiff()],.45)}else explosion([p[0],p[1]+3,p[2]],6);return}
  const m=modeOf();if(!b.alive||b.tit||b.boss||state!=='play'||m.noTitan||m.noBotTitan||!allowed(b,'titan'))return;
  b.meter+=dt*(m.id==='loot'?1.6:1.05)*titanChargeMul();if(b.meter<100||!b.ground||botTitans()>=(isBig()?4:curDiff()===0?1:2))return;
  b.meter=92;const p=titanSpot(b.p[0],b.p[1],b.p[2],60);if(!p)return;b.meter=0; // indoors: try again a little later
  const cls=(Math.random()*TCLASS.length)|0,mesh=makeTitan(cls,b.col),beam=new THREE.Mesh(_tBeamGeo,new THREE.MeshBasicMaterial({color:isFoe(b)?0xff3b30:0x3e8bff,transparent:true,opacity:.45,depthWrite:false}));
  const streak=makeDropStreak(isFoe(b)?0xff6a3a:0x7fe8ff);
  beam.position.set(p[0],p[1]+80,p[2]);mesh.position.set(p[0],p[1]+160,p[2]);streak.position.set(p[0],p[1]+160,p[2]);scene.add(mesh);scene.add(beam);scene.add(streak);b.drop={cls,p,y:p[1]+160,mesh,beam,streak};
  if(isFoe(b)){banner('Enemy Titan inbound');tone(500,200,.6,.14,'sawtooth')}else banner('Friendly Titan inbound')}
function hitTitan(b,dmg,att,head,tdmg,tag){const t=b.tit;
  if(att==='p'){if(tag!=='auto')hitmark(head);if(b.shT>0){burst([b.p[0],b.p[1]+3,b.p[2]],0x9ff3ff,3,5,.3);return}}else if(b.shT>0)return;
  const d=tdmg!==undefined?tdmg:dmg*.5;t.hp-=d;
  if(att==='p'){dnum([b.p[0],b.p[1]+6,b.p[2]],d,head);P.meter=Math.min(100,P.meter+d*.006*titanChargeMul());coreGain(d*.012)}
  if(!b.target&&att&&!(b.blind>0)){b.target=att==='p'?{kind:'p',ref:P}:{kind:'b',ref:att};b.react=.3}
  if(t.hp>0){if(t.hp<t.max*.25&&Math.random()<.3)burst([b.p[0],b.p[1]+4.5,b.p[2]],0x555555,3,3,.8);return}
  const p=b.p.slice(),wm=t.mesh,wcls=t.cls;
  b.tit=null;b.path=null;botSize(b);spawnTitanWreck(wm,p,b.yaw,wcls);
  b.phT=.7;b.p[1]+=2;b.v=[rnd(-4,4),18,rnd(-4,4)];b.meter=0;explosion([p[0],p[1]+3,p[2]],8);SFX.boom();
  killFeed(att==='p'?'You':att?att.name:'World',att==='p'?'titan':att?botIcon(att):'storm',b.name+"'s Titan",false);
  if(att==='p'){award('tkill');P.meter=Math.min(100,P.meter+15*titanChargeMul());SFX.kill()}}

/* ---------- riding and hijacking ---------- */
const HIJACK=4.2;
function startRodeo(b){if(chained(P)||P.susT>0)return;releaseGrapple();P.rodeo={b,t:0,smoked:false};P.reloadT=0;P.burstQ=0;P.slide=0;P.wr=null;SFX.wall();banner('Hold on')}
function leap(){P.rodeo=null;P.v=[-Math.sin(P.yaw)*9,11,-Math.cos(P.yaw)*9];P.dj=true;P.ground=false;P.jumpBuf=0;SFX.jump()}
function updateRodeo(dt){const R=P.rodeo,b=R.b;if(!b.alive||!b.tit){leap();return}
  const rh=(TCLASS[b.tit.cls].h||5.8)-.05;
  P.p=[b.p[0],b.p[1]+rh,b.p[2]];P.v=[0,0,0];P.ground=false;P.h=1.8;P.eye+=(1.2-P.eye)*Math.min(1,dt*10);R.t+=dt;
  if(Math.random()<dt*12)burst([P.p[0],P.p[1]+.3,P.p[2]],0xffd24a,2,4,.3);
  // The Titan fights back with arc smoke, so low health means letting go.
  if(!R.smoked&&R.t>1.8){R.smoked=true;if(!(b.ab.smoke>0)&&!(b.silT>0)){b.ab.smoke=16;deploySmoke(b.p,true,b);banner('Arc smoke! Jump off or hold on')}}
  if(P.jumpBuf>0){leap();return}
  if(R.t>=HIJACK)hijack(b)}
// Melee while riding: rip out a battery for heavy damage instead of stealing the Titan.
function ripBattery(){const b=P.rodeo&&P.rodeo.b;if(!b||!b.alive||!b.tit){leap();return}if(P.rodeo.t<1)return;leap();SFX.cut();explosion([b.p[0],b.p[1]+(TCLASS[b.tit.cls].h||5.8)-.3,b.p[2]],3);hitTitan(b,0,'p',false,1000*titMul('p'))}
function hijack(b){const {cls,hp}=b.tit,p=b.p.slice();P.rodeo=null;damageBot(b,9999,'p',false,'Hijack','kill');award('hijack');if(state!=='play')return;
  if(TITAN.state==='ready'||TITAN.state==='falling'){TITAN.beacon.visible=false;if(TITAN.streak)TITAN.streak.visible=false;explosion([TITAN.p[0],TITAN.p[1]+3,TITAN.p[2]],5)}
  setTitanClass(cls);TITAN.hp=Math.max(hp,TITAN.max*.35);TITAN.core=0;TITAN.p=p;embark();banner('Titan hijacked')}
// Enemy on the player's Titan, or stealing an empty one. Returns true while the bot is busy.
function rideTick(b,dt){
  if(b.ride>0){
    if(!P.titan||P.dead||!P.inMatch){b.ride=0;return false}
    b.ride-=dt;b.p=[P.p[0],P.p[1]+(tcls().h||5.8),P.p[2]];b.v=[0,0,0];b.mesh.position.set(...b.p);b.mesh.visible=true;
    if(b.ride<=0){explosion([b.p[0],b.p[1],b.p[2]],3);b.v=[rnd(-8,8),11,rnd(-8,8)];damagePlayer(0,b,700);return true}
    if(P.shT<=0){TITAN.hp-=95*dt;if(TITAN.hp<=0){b.ride=0;titanDestroyed()}}return true}
  if(b.tit||b.kind!=='rusher'||b.boss||state!=='play'||b.stun>0||b.susT>0)return false;
  if(P.titan&&!P.dead&&hitsPlayer(b)&&!(b.ab.ride>0)&&hyp(b.p[0]-P.p[0],b.p[2]-P.p[2])<4.5&&Math.abs(b.p[1]-P.p[1])<4){b.ab.ride=22;b.ride=5;banner('Enemy on your Titan');return true}
  if(hitsEmpty(b)&&hyp(b.p[0]-TITAN.p[0],b.p[2]-TITAN.p[2])<5){if(!b.steal)banner(b.name+' is stealing your Titan');b.steal+=dt;
    if(b.steal>3.5){b.steal=0;TITAN.state='none';TITAN.mesh.visible=false;b.p=TITAN.p.slice();b.v=[0,0,0];giveTitan(b,TITAN.cls,TITAN.hp);banner(b.name+' stole your Titan')}}
  else b.steal=0;
  return false}
