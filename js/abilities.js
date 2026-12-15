/* ---------- abilities ---------- */
const projs=[],smokes=[];
function releaseGrapple(){if(P.grap){P.grap=null;cd.grapple=CD.grapple}rope.visible=false}
function useAbility(k){
  if(!P.inMatch||P.dead)return;
  if(frozen())return;
  if(P.silT>0&&k!=='titan'){SFX.empty();return}
  if(P.titan){
    if(k==='stim'&&P.dashCh>0&&!chained(P)){const f=moveWish();let dx=f[0],dz=f[1];if(!dx&&!dz){dx=-Math.sin(P.yaw);dz=-Math.cos(P.yaw)}P.v[0]=dx*26;P.v[2]=dz*26;P.dashCh--;if(cd.dash<=0)cd.dash=CD.dash;SFX.wall();P.shake=.25}
    if(k==='smoke'&&cd.esmoke<=0){cd.esmoke=CD.esmoke;deploySmoke([P.p[0],P.p[1],P.p[2]],true)}
    if(k==='grapple')titanCore();
    if(k==='titan')ejectTitan(false);
    return;
  }
  if(k==='smoke')k=NADES[P.nade];
  if(k!=='titan'&&!allowed('p',k)){SFX.empty();return}
  if(k==='grapple'){if(P.grap){releaseGrapple();return}if(cd.grapple>0||chained(P))return;
    const o=eyePos(),d=viewDir();const wh=rayWorld(o,d,75);let best=wh?wh.t:75,hb=null;
    for(const b of bots){if(!b.alive)continue;const t=rayBox(o,d,bodyBox(b),best);if(t>=0&&t<best){best=t;hb=b}}
    if(hb&&hb.tit){if(!isFoe(hb))return;P.grap={pt:[hb.p[0],hb.p[1]+5.5,hb.p[2]],t:0,b:hb};P.wr=null;rope.visible=true;SFX.grap();return}
    if(hb){const dx=P.p[0]-hb.p[0],dz=P.p[2]-hb.p[2],L=hyp(dx,dz)||1;hb.v=[dx/L*20,7,dz/L*20];hb.stun=.9;damageBot(hb,15,'p',false,'Grapple');cd.grapple=cdOf('grapple');SFX.grap();tracer(muzzleWorld(),[hb.p[0],hb.p[1]+1,hb.p[2]],0x222222);return}
    if(!wh||wh.b.sky)return;P.grap={pt:[o[0]+d[0]*wh.t,o[1]+d[1]*wh.t,o[2]+d[2]*wh.t],t:0};P.wr=null;rope.visible=true;SFX.grap();return}
  if(cd[k]>0)return;
  if(k==='time'){P.tbT=5;cd.time=cdOf('time');SFX.abd();banner('Time bend')}
  else if(NADES.includes(k)&&BOMB.on&&P.kit--<=0){P.kit=0;SFX.empty();banner('No grenades left')}
  else if(k==='smoke'){throwProj('smoke');cd.smoke=cdOf('smoke');SFX.ab()}
  else if(k==='frag'||k==='flash'||k==='emp'||k==='mine'){throwProj(k);cd[k]=cdOf(k);SFX.ab()}
  else if(k==='harpoon'){const d=viewDir(),o=eyePos();launch('harpoon','p',[o[0]+d[0]*.8,o[1]+d[1]*.8-.1,o[2]+d[2]*.8],d,{dmg:20,t:120,name:'Harpoon'});cd.harpoon=cdOf('harpoon');SFX.grap()}
  else if(k==='stim'){P.stimT=4;cd.stim=cdOf('stim');SFX.ab()}
  else if(k==='pulse'){throwProj('pulse');cd.pulse=cdOf('pulse');SFX.ab()}
  else if(k==='phase'){P.phT=2.6;cd.phase=cdOf('phase');releaseGrapple();spawnPhaseShimmer(P.p,10);SFX.abd()}
  else if(k==='holo'){spawnHolo();cd.holo=cdOf('holo');SFX.ab()}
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

