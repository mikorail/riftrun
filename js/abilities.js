/* ---------- abilities ---------- */
const projs=[],smokes=[];
function releaseGrapple(){if(P.grap){P.grap=null;cd.grapple=pcls().dualGrap?cdOf('grapple'):CD.grapple}rope.visible=false}
function useAbility(k){
  if(!P.inMatch||P.dead||P.veh)return;
  if(frozen())return;
  if(P.silT>0&&k!=='titan'){SFX.empty();return}
  if(P.titan){
    if(k==='stim'&&P.dashCh>0&&!chained(P)&&!(P.susT>0)){const f=moveWish();let dx=f[0],dz=f[1];if(!dx&&!dz){dx=-Math.sin(P.yaw);dz=-Math.cos(P.yaw)}P.v[0]=dx*26;P.v[2]=dz*26;P.dashCh--;if(cd.dash<=0)cd.dash=dashCD()*(coreOn(5)?.5:1);SFX.wall();P.shake=.25}
    if(k==='smoke'&&cd.esmoke<=0){cd.esmoke=CD.esmoke;deploySmoke([P.p[0],P.p[1],P.p[2]],true)}
    if(k==='grapple')titanCore();
    if(k==='titan')ejectTitan(false);
    return;
  }
  if(k==='smoke')k=NADES[P.nade];
  if(k!=='titan'&&!allowed('p',k)){SFX.empty();return}
  if(k==='grapple'){const dual=!!pcls().dualGrap;if(P.grap&&!dual){releaseGrapple();return}if((!P.grap&&cd.grapple>0)||chained(P)||P.susT>0)return;
    const o=eyePos(),d=viewDir();const wh=rayWorld(o,d,75);let best=wh?wh.t:75,hb=null;
    for(const b of bots){if(!b.alive)continue;const t=rayBox(o,d,bodyBox(b),best);if(t>=0&&t<best){best=t;hb=b}}
    if(hb&&hb.tit){if(!isFoe(hb)||P.grap&&P.grap.b===hb){if(P.grap)releaseGrapple();return}const side=dual?P.grapSide:1;if(dual)P.grapSide=-P.grapSide;P.grap={pt:[hb.p[0],hb.p[1]+5.5*(TCLASS[hb.tit.cls].sc||1),hb.p[2]],t:0,b:hb,side,id:++P.grapId};P.wr=null;rope.visible=true;SFX.grap();return}
    if(hb){if(P.grap)P.grap=null;const dx=P.p[0]-hb.p[0],dz=P.p[2]-hb.p[2],L=hyp(dx,dz)||1;if(!(hb.rd&&hb.boss)){hb.v=[dx/L*20,7,dz/L*20];hb.stun=.9}damageBot(hb,15,'p',false,'Grapple');cd.grapple=cdOf('grapple');rope.visible=false;SFX.grap();tracer(muzzleWorld(),[hb.p[0],hb.p[1]+1,hb.p[2]],0x222222);return}
    if(!wh||wh.b.sky){if(P.grap)releaseGrapple();return}
    const pt=[o[0]+d[0]*wh.t,o[1]+d[1]*wh.t,o[2]+d[2]*wh.t];
    if(P.grap&&hyp(pt[0]-P.grap.pt[0],pt[1]-P.grap.pt[1],pt[2]-P.grap.pt[2])<2.5){releaseGrapple();return}
    const side=dual?P.grapSide:1;if(dual)P.grapSide=-P.grapSide;
    P.grap={pt,t:0,side,id:++P.grapId};P.wr=null;rope.visible=true;SFX.grap();return}
  if(cd[k]>0)return;
  if(k==='time'){P.tbT=5;cd.time=cdOf('time');SFX.abd();banner('Time bend')}
  else if(NADES.includes(k)&&BOMB.on&&P.kit--<=0){P.kit=0;SFX.empty();banner('No grenades left')}
  else if(k==='smoke'){throwProj('smoke');cd.smoke=cdOf('smoke');SFX.ab()}
  else if(k==='frag'||k==='flash'||k==='emp'||k==='grav'||k==='mine'){throwProj(k);cd[k]=cdOf(k);SFX.ab()}
  else if(k==='harpoon'){const d=viewDir(),o=eyePos();launch('harpoon','p',[o[0]+d[0]*.8,o[1]+d[1]*.8-.1,o[2]+d[2]*.8],d,{dmg:20,t:120,name:'Harpoon'});cd.harpoon=cdOf('harpoon');SFX.grap()}
  else if(k==='stim'){P.stimT=4;cd.stim=cdOf('stim');SFX.ab()}
  else if(k==='pulse'){throwProj('pulse');cd.pulse=cdOf('pulse');SFX.ab()}
  else if(k==='phase'){P.phT=2.6;cd.phase=cdOf('phase');releaseGrapple();spawnPhaseShimmer(P.p,10);SFX.abd()}
  else if(k==='holo'){spawnHolo();cd.holo=cdOf('holo');SFX.ab()}
  else if(k==='portal'){placePortal()}
  else if(k==='titan')titanKey();
}
function spawnHolo(){const m=makeHuman(SHOOTERS[S.shooter],true,undefined,{pcls:P.pc|0});scene.add(m);const d=[-Math.sin(P.yaw),-Math.cos(P.yaw)];holos.push({p:P.p.slice(),v:[d[0]*8.5,0,d[1]*8.5],dir:d,r:.4,h:1.9,ground:false,t:8,alive:true,mesh:m,walk:0,slideT:P.slide>0?.5:0})}
function updateHolos(dt){for(let i=holos.length-1;i>=0;i--){const h=holos[i];h.t-=dt;if(h.t<=0)h.alive=false;if(!h.alive){burst([h.p[0],h.p[1]+1,h.p[2]],0x7fe8ff,8,3,.5);scene.remove(h.mesh);freeGeo(h.mesh);holos.splice(i,1);continue}
  if(h.ground){h.v[0]=h.dir[0]*8.5;h.v[2]=h.dir[1]*8.5}h.v[1]-=GRAV*dt;const r=moveEntity(h,dt);if((r.hx||r.hz)&&h.ground){if(Math.random()<.5)h.v[1]=9.5;else{const a=Math.atan2(h.dir[1],h.dir[0])+rnd(1,2.2)*(Math.random()<.5?1:-1);h.dir=[Math.cos(a),Math.sin(a)]}}
  h.slideT=Math.max(0,(h.slideT||0)-dt);
  const hs=hyp(h.v[0],h.v[2]),camD=hyp(h.p[0]-camera.position.x,h.p[2]-camera.position.z);
  h.mesh.position.set(h.p[0],h.p[1],h.p[2]);h.mesh.rotation.y=Math.atan2(-h.dir[0],-h.dir[1]);
  animateHuman(h.mesh,{spd:hs,fwd:hs,right:0,ground:h.ground,vy:h.v[1],slide:h.slideT>0,dist:camD},dt)}}
function pulseRing(p){spawnPulseWave(p,0x19c2b0,32)}
function updateSmokes(dt){for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.t+=dt;const k=s.t<.5?s.t/.5:s.t>s.max-1.5?(s.max-s.t)/1.5:1;s.mat.opacity=.88*clamp(k,0,1);if(!reducedMotion())s.grp.rotation.y+=dt*.1;
  if(s.electric){s.tick-=dt;s.arcT=(s.arcT||0)-dt;
    if(s.arcT<=0){s.arcT=reducedMotion()?.7:.38; // <= 2.6 Hz lightning crackles inside arc smoke
      const a=[s.c[0]+rnd(-4.2,4.2),s.c[1]+rnd(-.8,2.2),s.c[2]+rnd(-4.2,4.2)];
      const b=[s.c[0]+rnd(-4.2,4.2),s.c[1]+rnd(-.5,2.8),s.c[2]+rnd(-4.2,4.2)];
      spawnArc(a,b,0x9ff3ff,.32,.75);
      spawnPart({x:a[0],y:a[1],z:a[2],g:0,s0:.85,s1:.2,col:0x88e8ff,life:.26,a:.75,tile:7,add:true});
    }
    if(s.tick<=0){s.tick=.25;for(const b of foesOf(s.own))if(bdist(b,s.c)<s.r){if(b.ride>0){b.ride=0;b.v=[rnd(-9,9),9,rnd(-9,9)]}damageBot(b,9,s.own,false,'Electric smoke','auto',55)}if(hitsPlayer(s.own)&&pdist(s.c)<s.r)damagePlayer(8*botScale()*1.4,s.own,55)}}
  if(s.t>=s.max){scene.remove(s.grp);s.mat.dispose();smokes.splice(i,1)}}}

/* ---------- portals ---------- */
const PORTALS=[];let portalSeq=0,portalThreadT=0;
// Appended after maps-big.js and maps-bomb.js so existing MAPS indices 0..35 never shift.
MAPS.push(['Rift Vault','neon','vault',39]);
function clearPortals(){while(PORTALS.length){const po=PORTALS.pop();scene.remove(po.mesh);disposePortalMesh(po.mesh)}portalSeq=0;portalThreadT=0}
function boxFaceNormal(b,pt){
  const ds=[Math.abs(pt[0]-b.min[0]),Math.abs(pt[0]-b.max[0]),Math.abs(pt[1]-b.min[1]),Math.abs(pt[1]-b.max[1]),Math.abs(pt[2]-b.min[2]),Math.abs(pt[2]-b.max[2])];
  const ns=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
  let bi=0;for(let i=1;i<6;i++)if(ds[i]<ds[bi])bi=i;
  return ns[bi];
}
function placePortal(){
  const o=eyePos(),d=viewDir(),wh=rayWorld(o,d,55);
  if(!wh||wh.b.sky){SFX.empty();banner('Aim at a wall or floor');return}
  const b=wh.b,pt=[o[0]+d[0]*wh.t,o[1]+d[1]*wh.t,o[2]+d[2]*wh.t];
  if(Math.abs(pt[0])>HALF-1.5||Math.abs(pt[2])>HALF-1.5||pt[1]<-.1||pt[1]>42){SFX.empty();banner('Out of bounds');return}
  const n=boxFaceNormal(b,pt);
  if(n[1]<-.5){SFX.empty();banner('No ceiling portals');return}
  const floor=n[1]>.5;
  let fwd,yaw;
  if(floor){
    if(b.max[0]-b.min[0]<1.5||b.max[2]-b.min[2]<1.5){SFX.empty();banner('Surface too small');return}
    pt[0]=clamp(pt[0],b.min[0]+.75,b.max[0]-.75);pt[2]=clamp(pt[2],b.min[2]+.75,b.max[2]-.75);pt[1]=b.max[1]+.06;
    if(hitsAt(.45,1.85,pt[0],pt[1]+.08,pt[2])){SFX.empty();banner('No space for portal');return}
    fwd=[-Math.sin(P.yaw),0,-Math.cos(P.yaw)];yaw=P.yaw;
  }else{
    if(b.max[1]-b.min[1]<1.8){SFX.empty();banner('Surface too small');return}
    if(Math.abs(n[0])>.5){
      if(b.max[2]-b.min[2]<1.4){SFX.empty();banner('Surface too small');return}
      pt[2]=clamp(pt[2],b.min[2]+.7,b.max[2]-.7);
    }else{
      if(b.max[0]-b.min[0]<1.4){SFX.empty();banner('Surface too small');return}
      pt[0]=clamp(pt[0],b.min[0]+.7,b.max[0]-.7);
    }
    pt[0]+=n[0]*.06;pt[2]+=n[2]*.06;
    const fx=pt[0]+n[0]*.95,fz=pt[2]+n[2]*.95,fy=groundAt(fx,fz,pt[1]+.8,.4);
    const lo=Math.max(b.min[1]+1.1,fy+1.1),hi=b.max[1]-1.1;
    if(lo>hi+.05){SFX.empty();banner('No space for portal');return}
    pt[1]=clamp(pt[1],lo,hi);
    const ey=Math.max(fy+.08,pt[1]-.9);
    if(hitsAt(.42,1.8,fx,ey,fz)||pointSolid([pt[0]+n[0]*.45,pt[1],pt[2]+n[2]*.45])){SFX.empty();banner('No space for portal');return}
    fwd=[n[0],0,n[2]];yaw=Math.atan2(-n[0],-n[2]);
  }
  const keep=PORTALS.length>=2?PORTALS[1]:PORTALS[0];
  if(keep&&hyp(pt[0]-keep.p[0],pt[1]-keep.p[1],pt[2]-keep.p[2])<3){SFX.empty();banner('Too close to other portal');return}
  if(PORTALS.length>=2){const old=PORTALS.shift();scene.remove(old.mesh);disposePortalMesh(old.mesh)}
  const col=(++portalSeq&1)?0x22e6ff:0xff7a2e;
  const mesh=makePortalMesh(col,floor);
  mesh.position.set(pt[0],pt[1],pt[2]);
  if(floor)mesh.rotation.x=-Math.PI/2;else mesh.lookAt(pt[0]+n[0],pt[1]+n[1],pt[2]+n[2]);
  scene.add(mesh);
  PORTALS.push({p:pt,n,fwd,yaw,floor,col,own:'p',mesh});
  spawnPortalBurst(pt,col);
  tone(380,960,.18,.12,'sine');
  if(PORTALS.length<2){cd.portal=.5;banner('Portal 1 placed')}
  else{cd.portal=cdOf('portal');banner('Portals linked')}
}
function portalHits(po,pos,h){
  const dx=pos[0]-po.p[0],dz=pos[2]-po.p[2];
  if(dx*dx+dz*dz>1.32)return false;
  if(po.floor)return pos[1]>=po.p[1]-.35&&pos[1]<=po.p[1]+1.15;
  return Math.abs(pos[1]+h*.5-po.p[1])<1.35;
}
function portalExitPos(dst,r,h){
  if(dst.floor){
    const y=dst.p[1]+.12;
    if(!hitsAt(r,h,dst.p[0],y,dst.p[2]))return [dst.p[0],y,dst.p[2]];
    return [dst.p[0],y+.35,dst.p[2]];
  }
  for(const dist of [1.05,1.35]){
    const ex=dst.p[0]+dst.n[0]*dist,ez=dst.p[2]+dst.n[2]*dist;
    const ey=Math.max(groundAt(ex,ez,dst.p[1]+.8,.4)+.08,dst.p[1]-.9);
    if(!hitsAt(r,h,ex,ey,ez))return [ex,ey,ez];
  }
  return [dst.p[0]+dst.n[0]*1.15,dst.p[1]-.85,dst.p[2]+dst.n[2]*1.15];
}
function teleportEnt(ent,src,dst,isP){
  const spd=clamp(hyp(ent.v[0],ent.v[1],ent.v[2]),7.5,34);
  ent.p=portalExitPos(dst,ent.r,ent.h);
  if(dst.floor){ent.v=[dst.fwd[0]*spd*.55,Math.max(10,spd*.85),dst.fwd[2]*spd*.55]}
  else{ent.v=[dst.n[0]*spd,clamp(ent.v[1]*.3+2.2,1.4,10),dst.n[2]*spd]}
  ent.ground=false;
  if(isP){P.yaw=dst.yaw;P.wr=null;releaseGrapple();P.tpCD=.65;P.shake=Math.max(P.shake,.18);tone(520,1280,.16,.12,'triangle')}
  else{ent.yaw=ent.yawT=dst.yaw;ent.path=null;ent.tpCD=.85}
  spawnPortalBurst(src.p,src.col);spawnPortalBurst(dst.p,dst.col);
}
function updatePortals(dt){
  const linked=PORTALS.length>=2,rm=reducedMotion();
  for(let i=0;i<PORTALS.length;i++){
    const po=PORTALS[i],u=po.mesh.userData;
    if(!rm&&u.disc)u.disc.rotation.z+=dt*(i?2.2:-2.2);
    if(u.discMat)u.discMat.opacity=linked?.72:.34;
    if(u.rimMat)u.rimMat.opacity=linked?.95:.55;
  }
  if(!linked)return;
  const a=PORTALS[0],b=PORTALS[1];
  portalThreadT-=dt;
  if(portalThreadT<=0){portalThreadT=.12;spawnPortalThread(a.p,b.p,a.col,b.col)}
  if(P.inMatch&&!P.dead&&!P.titan&&!P.rodeo&&!(P.tpCD>0)&&!(P.susT>0)){
    if(portalHits(a,P.p,P.h))teleportEnt(P,a,b,true);
    else if(portalHits(b,P.p,P.h))teleportEnt(P,b,a,true);
  }
  for(const bo of bots){
    if(!bo.alive||bo.tit||bo.tpCD>0||bo.susT>0)continue;
    if(portalHits(a,bo.p,bo.h))teleportEnt(bo,a,b,false);
    else if(portalHits(b,bo.p,bo.h))teleportEnt(bo,b,a,false);
  }
  for(const q of projs){
    if(q.stuck||q.type==='wave')continue;
    if(q.tpCD>0){q.tpCD-=dt;continue}
    const src=hyp(q.p[0]-a.p[0],q.p[1]-a.p[1],q.p[2]-a.p[2])<1.25?a:hyp(q.p[0]-b.p[0],q.p[1]-b.p[1],q.p[2]-b.p[2])<1.25?b:null;
    if(!src)continue;
    const dst=src===a?b:a,sp=hyp(...q.v)||q.Q.sp||20;
    q.p=[dst.p[0]+dst.n[0]*1.15,dst.p[1]+dst.n[1]*1.15,dst.p[2]+dst.n[2]*1.15];
    q.v=[dst.n[0]*sp,dst.n[1]*sp,dst.n[2]*sp];
    q.tpCD=.28;
    spawnPortalBurst(src.p,src.col);spawnPortalBurst(dst.p,dst.col);
  }
}

