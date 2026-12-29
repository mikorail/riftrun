/* ---------- main update ---------- */
const perf=()=>performance.now()/1000;
let vmKick=0,vmKickR=0,vmKickL=0,vmSwap=0,bob=0,lastT=perf(),orbit=0,uiT=0;
function moveWish(){let fx=0,fz=0;if(keys.KeyW)fz+=1;if(keys.KeyS)fz-=1;if(keys.KeyA)fx-=1;if(keys.KeyD)fx+=1;const kl=hyp(fx,fz);if(kl>0){fx/=kl;fz/=kl}else if(typeof padMove!=='undefined'){fx=padMove[0];fz=padMove[1]}const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);return [-sy*fz+cy*fx,-cy*fz-sy*fx]}
function wallProbe(){for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){const b=hitsAt(P.r,P.h-.4,P.p[0]-nx*.22,P.p[1]+.3,P.p[2]-nz*.22);if(b&&b.max[1]-P.p[1]>1.2)return {n:[nx,nz],b}}return null}
function updatePlayer(dt){
  P.blind-=dt;P.shT-=dt;P.silT-=dt;P.slowT-=dt;if(P.slowT<=0)P.slowS=0;P.susT=Math.max(0,(P.susT||0)-dt);P.coreT-=dt;P.tpCD=Math.max(0,(P.tpCD||0)-dt);
  if(P.dead&&BOMB.on){const sp=bots.find(b=>b.alive&&b.team===0)||bots.find(b=>b.alive);$('dead').classList.add('spec');$('deadt').textContent=sp?'Watching '+sp.name+' · next round soon':'Waiting for the next round';return}
  if(P.dead){$('dead').classList.remove('spec');P.deathT-=dt;$('deadt').textContent=P.endT>0?'No lives left':'Respawning in '+Math.max(0,Math.ceil(P.deathT));if(P.deathT<=0)respawnPlayer();return}
  P.prot-=dt;P.stimT-=dt;P.phT-=dt;P.wrCD-=dt;P.jumpBuf-=dt;P.fireCD-=dt*(rdOn()?rdHaste():1);P.slide-=dt;P.melCD-=dt;P.melT-=dt;
  if(P.gCD)for(let i=0;i<3;i++){if(P.gCD[i]>0)P.gCD[i]=Math.max(0,P.gCD[i]-dt);if(P.gAnim&&P.gAnim[i]>0)P.gAnim[i]=Math.max(0,P.gAnim[i]-dt)}
  if(modeOf().noTitan||!allowed('p','titan'))P.meter=0;
  if(P.rodeo){updateRodeo(dt);return}
  const rd=rdOn();if(rd)rdTimers(dt);
  if(!rdOn()&&dailyTwist()!=='noregen'&&perf()-P.lastHurt>(pcls().regen||4)&&P.hp<P.maxHp){P.hp=Math.min(P.maxHp,P.hp+28*dt);$('hurt').style.opacity=clamp((P.maxHp-P.hp)/130,0,.9)}
  P.meter=Math.min(100,P.meter+dt*(P.titan?0:1.1*titanChargeMul()));
  coreGain(dt*.9);
  if(P.veh){updatePlayerVehicle(dt);return}
  const T=P.titan,sus=P.susT>0;const wish=frozen()||sus?[0,0]:moveWish();if(frozen()||sus)P.jumpBuf=0;if(sus){P.slide=0;P.wr=null;if(P.grap)releaseGrapple()}const stim=P.stimT>0?1.45:1;
  const crouch=!T&&keys.KeyC;
  const speed=(T?tcls().spd*(coreOn(3)?1.25:coreOn(5)?1.35:1):(crouch&&P.slide<=0?4.2:9.2)*stim*(pcls().spd||1)*(1+.06*perk('spd')))*(rdOn()?rdSpeed():1)*(P.slowT>0?1-(P.slowS||.45):1);
  const hs=hyp(P.v[0],P.v[2]);
  // grapple
  if(P.grap&&P.grap.b){const b=P.grap.b;if(!b.alive||!b.tit)releaseGrapple();else{const sc=TCLASS[b.tit.cls].sc||1;P.grap.pt=[b.p[0],b.p[1]+5.5*sc,b.p[2]];if(hyp(b.p[0]-P.p[0],b.p[1]+4*sc-P.p[1],b.p[2]-P.p[2])<5)startRodeo(b)}}
  if(P.rodeo)return;
  if(P.grap){const g=P.grap;g.t+=dt;const e=eyePos();const dx=g.pt[0]-e[0],dy=g.pt[1]-e[1],dz=g.pt[2]-e[2];const d=hyp(dx,dy,dz);
    if(d<2.2||g.t>3.2)releaseGrapple();else{const gm=pcls().grapSpd||1,ga=pcls().grapAir||1,pull=48*gm,cap=32*gm;P.v[0]+=dx/d*pull*dt+wish[0]*12*ga*dt;P.v[1]+=dy/d*pull*dt+16*dt;P.v[2]+=dz/d*pull*dt+wish[1]*12*ga*dt;const sp=hyp(...P.v);if(sp>cap){P.v[0]*=cap/sp;P.v[1]*=cap/sp;P.v[2]*=cap/sp}}}
  // wallrun
  if(!T&&!P.ground&&!P.grap&&!sus&&P.wrCD<=0&&(keys.KeyW||(typeof padMove!=='undefined'&&padMove[1]>.5))){const w=wallProbe();const tvx=w?P.v[0]-(P.v[0]*w.n[0]+P.v[2]*w.n[1])*w.n[0]:0,tvz=w?P.v[2]-(P.v[0]*w.n[0]+P.v[2]*w.n[1])*w.n[1]:0;
    if(w&&w.b!==P.wrEx&&(P.wr||hyp(tvx,tvz)>4)){if(!P.wr||P.wrB!==w.b){P.wrT=0;P.v[1]=Math.max(P.v[1],2.2);P.dj=true;SFX.wall()}P.wr=w.n;P.wrB=w.b}else P.wr=null}
  else P.wr=null;
  if(P.ground){P.dj=true;P.wrEx=null}
  // jump
  if(P.jumpBuf>0){
    if(P.ground){P.v[1]=T?6.5:9.2;P.ground=false;P.jumpBuf=0;SFX.jump()}
    else if(P.wr){const n=P.wr;const vn=P.v[0]*n[0]+P.v[2]*n[1];P.v[0]+=-vn*n[0]+n[0]*8.5+wish[0]*3;P.v[2]+=-vn*n[1]+n[1]*8.5+wish[1]*3;P.v[1]=9;P.wr=null;P.wrCD=.3;P.jumpBuf=0;SFX.jump()}
    else if(P.dj&&!T){P.dj=false;P.v[1]=8.6;if(wish[0]||wish[1]){const s=Math.max(hs,speed);P.v[0]=wish[0]*s;P.v[2]=wish[1]*s}P.jumpBuf=0;SFX.jump();burst([P.p[0],P.p[1],P.p[2]],0xffffff,4,2,.3)}
  }
  if(sus){P.v[0]=0;P.v[2]=0;P.v[1]-=(T?GRAV*1.15:GRAV)*dt}
  else if(P.wr){const n=P.wr;const vn=P.v[0]*n[0]+P.v[2]*n[1];let tx=P.v[0]-vn*n[0],tz=P.v[2]-vn*n[1];const ts=hyp(tx,tz)||1;const s=Math.max(ts,Math.min(ts+dt*10,11.5*stim));
    P.v[0]=tx/ts*s-n[0]*1.2;P.v[2]=tz/ts*s-n[1]*1.2;P.v[1]-=(P.wrT>1?16:5)*dt;P.wrT+=dt;if(P.wrT>1.9){P.wrEx=P.wrB;P.wr=null}}
  else if(P.ground){
    if(P.slide>0){const f=Math.max(0,1-dt*.7);P.v[0]*=f;P.v[2]*=f;if(hs<4)P.slide=0}
    else{const k=Math.min(1,dt*(T?6:11));P.v[0]+=(wish[0]*speed-P.v[0])*k;P.v[2]+=(wish[1]*speed-P.v[2])*k}
    P.v[1]-=GRAV*dt;
  }else{
    const cur=P.v[0]*wish[0]+P.v[2]*wish[1];const add=Math.min(Math.max(0,speed*.95-cur),(T?15:48)*dt);P.v[0]+=wish[0]*add;P.v[2]+=wish[1]*add;
    P.v[1]-=(T?GRAV*1.15:GRAV)*dt;
  }
  if(T&&P.dashCh<tcls().dash&&cd.dash<=0){P.dashCh++;if(P.dashCh<tcls().dash)cd.dash=dashCD()*(coreOn(5)?.5:1)}
  if(coreOn(2)&&!sus&&P.v[1]<1)P.v[1]=1; // flight core hovers
  const wasG=P.ground;const vy=P.v[1];
  P.h=T?(tcls().h||5.8):(crouch||P.slide>0?1.15:1.8);
  if(P.h===1.8&&hitsAt(P.r,1.8,P.p[0],P.p[1],P.p[2]))P.h=1.15;
  if(rd)rdMove(dt);
  moveEntity(P,dt);
  if(!wasG&&P.ground&&vy<-14){P.shake=Math.max(P.shake,T?.6:.15);if(T)SFX.boom()}
  const eyeT=T?(tcls().eye||5.1):P.h-.18;P.eye+=(eyeT-P.eye)*Math.min(1,dt*14);
  P.p[0]=clamp(P.p[0],3-HALF,HALF-3);P.p[2]=clamp(P.p[2],3-HALF,HALF-3);
  // weapons
  const now=perf();
  for(let i=0;i<WEAP.length;i++){const ew=WEAP[i];if(!ew||!ew.heat)continue;
    const arr=ew.energy?P.ammo:P.heat;
    if(arr[i]>0&&(P.overheat[i]||now-(P.heatT[i]||-9)>.24)){
      const cdur=Math.max(.3,(ew.cool||1.9)*Math.pow(.85,perk('load')));
      arr[i]=Math.max(0,arr[i]-ew.heat/cdur*dt);
      if(P.overheat[i]&&arr[i]<=0)P.overheat[i]=false;
    }}
  const cw=WEAP[P.wi];
  if(!T&&cw&&cw.spinUp&&P.reloadT<=0&&!P.overheat[P.wi]&&P.ammo[P.wi]>0&&mouseL&&!frozen()){P.spin=Math.min(1,(P.spin||0)+dt/cw.spinUp)}
  else P.spin=Math.max(0,(P.spin||0)-dt*1.8);
  if(P.reloadT>0){P.reloadT-=dt;if(P.reloadT<=0){const n=Math.min(WEAP[P.wi].mag-P.ammo[P.wi],P.res[P.wi]);P.ammo[P.wi]+=n;P.res[P.wi]-=n;if(rd)rdReload()}}
  const wantAds=mouseR&&!T&&P.reloadT<=0&&!(WEAP[P.wi]&&(WEAP[P.wi].melee||WEAP[P.wi].gauntlet));P.ads+=((wantAds?1:0)-P.ads)*Math.min(1,dt*14);
  if(mouseL&&P.fireCD<=0&&(T||(WEAP[P.wi]&&WEAP[P.wi].auto)))fire();
  if(T){if(TITAN.rocketQ>0){TITAN.rocketT-=dt;if(TITAN.rocketT<=0){TITAN.rocketQ--;TITAN.rocketT=.12;throwProj('rocket');noise(.25,500,.5,.4)}}if(mouseL)titanArm.userData.spin.rotation.z+=dt*25}
  if(frozen()){P.kick=0;P.kickX=0;P.spray=0}
  else{const w=WEAP[P.wi],kr=!T&&w&&w.pattern&&w.pattern.length&&now-P.sprayT<.2?2.5:9,dec=Math.exp(-dt*kr);
    P.kick*=dec;P.kickX=T?0:P.kickX*dec;if(P.spray>0&&now-P.sprayT>.35)P.spray=0}
  if(P.burstQ>0&&!P.titan){P.burstT-=dt;if(P.burstT<=0){P.burstQ--;P.burstT=.075;shot()}}
  // roll
  const rT=P.wr?(P.wr[0]*Math.cos(P.yaw)-P.wr[1]*Math.sin(P.yaw))*.2:0;P.roll+=(rT-P.roll)*Math.min(1,dt*8);
}
function updateCamera(dt){
  P.shake*=Math.exp(-dt*5);const sk=P.shake*.35;
  if(state==='play'||state==='pause'){
    const sp=P.dead&&BOMB.on&&(bots.find(b=>b.alive&&b.team===0)||bots.find(b=>b.alive));
    if(sp){
      const o=[sp.p[0],sp.p[1]+2.2,sp.p[2]],d=[Math.sin(sp.yaw),0.28,Math.cos(sp.yaw)],L=hyp(...d)||1;
      const dn=d.map(v=>v/L),w=rayWorld(o,dn,4.5),dist=w?Math.max(.5,w.t-.4):4.5;
      camera.position.set(o[0]+dn[0]*dist,o[1]+dn[1]*dist,o[2]+dn[2]*dist);
      camera.lookAt(sp.p[0]-Math.sin(sp.yaw)*6,sp.p[1]+1.5,sp.p[2]-Math.cos(sp.yaw)*6);
      camera.fov=S.fov;camera.updateProjectionMatrix();
    }else if(P.veh&&!P.dead){
      const cp=vehCameraPos(P.veh);
      camera.position.set(cp[0]+rnd(-sk,sk),cp[1]+rnd(-sk,sk),cp[2]+rnd(-sk,sk));
      camera.rotation.set(clamp(P.pitch,-1.15,1.15),P.yaw,P.roll);
      const hs=hyp(P.v[0],P.v[2]);let fov=S.fov+clamp((hs-10)*.55,0,14);if(P.tbT>0)fov+=4;
      camera.fov+=(fov-camera.fov)*Math.min(1,dt*10);camera.updateProjectionMatrix();
    }else{
      camera.position.set(P.p[0]+rnd(-sk,sk),P.p[1]+P.eye+rnd(-sk,sk),P.p[2]+rnd(-sk,sk));
      if(P.dead)camera.position.y=P.p[1]+.6;
      const kp=frozen()?0:P.kick,ky=frozen()||P.titan?0:P.kickX;
      camera.rotation.set(clamp(P.pitch+kp,-1.56,1.56),P.yaw-ky,P.roll+(P.dead?.4:0));
      const hs=hyp(P.v[0],P.v[2]);const z=P.titan||!WEAP[P.wi]||WEAP[P.wi].melee||WEAP[P.wi].gauntlet?1:1+(WEAP[P.wi].zoom-1)*P.ads;
      let fov=(S.fov+clamp((hs-9)*.9,0,12))/z;if(P.tbT>0)fov+=4;
      camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();
    }
  }else{orbit+=dt*.06;{const R=isBig()?92:62;camera.position.set(Math.sin(orbit)*R,isBig()?48:26,Math.cos(orbit)*R)}camera.lookAt(0,4,0);camera.fov=70;camera.updateProjectionMatrix()}
  // Sky follows the camera. On large maps so does the shadow area, in 8 m steps so shadows don't shimmer.
  const cx=camera.position.x,cz=camera.position.z,sx=isBig()?Math.round(cx/8)*8:0,sz=isBig()?Math.round(cz/8)*8:0;
  skyM.position.set(cx,0,cz);sunM.position.set(cx+250,330,cz+160);sun.position.set(sx+70,110,sz+45);sun.target.position.set(sx,0,sz);
}
const MEL_IDLE=[[.30,-.22,-.44,.32,-.05,.12],[.36,-.26,-.46,.58,-.10,-.12],[.38,-.28,-.48,.62,-.08,-.10],[.38,-.26,-.48,.58,-.08,-.10],[.36,-.26,-.46,.58,-.10,-.12],[.40,-.24,-.46,.04,-.16,-.04],[.34,-.25,-.46,.42,-.18,-.22],[.34,-.25,-.46,.42,-.18,-.22],[.36,-.32,-.50,.48,-.24,.28],[.30,-.22,-.38,.12,-.12,.06]];
function poseBladeSwing(m,mi,k,s,up,sm){
  const tr=m.userData.trail;
  if(tr){const t0=mi===7?.05:.1,t1=mi===7?.94:.86;tr.visible=k>t0&&k<t1;tr.material.opacity=Math.sin(clamp((k-t0)/(t1-t0),0,1)*Math.PI)*(mi===7?.86:.72)}
  if(mi===5){m.position.set(.16-.08*up,-.12+.04*up,-.44-.44*up);m.rotation.set(-.14*up,.14-.2*up,.08*up)}
  else if(mi===2){const wd=k<.35?sm(k/.35):1,sl=k<.35?0:sm((k-.35)/.65);m.position.set(.22-.18*sl,-.04+.28*wd-.62*sl,-.52-.12*Math.sin(sl*Math.PI));m.rotation.set(.4+1.1*wd-2.4*sl,.12,-.15*wd)}
  else if(mi===3){m.position.set(.42-.68*s,.24-.62*s,-.52-.14*up);m.rotation.set(1.15-2.15*s,.65-1.25*s,-.55+.45*s)}
  else if(mi===4){m.position.set(-.36+.82*s,-.24+.38*s+.06*up,-.48-.16*up);m.rotation.set(-.15+.35*s,-1.1+2.35*s,.75-1.55*s)}
  else if(mi===1){m.position.set(.52-1.05*s,-.14+.08*up,-.48-.14*up);m.rotation.set(.12,1.35-2.65*s,-1.25+.2*up)}
  else if(mi===6||mi===7){const ch=k<.2?sm(k/.2):1,ct=k<.2?0:sm((k-.2)/.8);m.position.set(.44+.08*ch-.96*ct,.18+.10*ch-.56*ct,-.46-.18*Math.sin(ct*Math.PI));m.rotation.set(.55+.25*ch-1.45*ct,.45+.2*ch-1.4*ct,.55-1.15*ct)}
  else if(mi===8){const wd=k<.32?sm(k/.32):1,sw=k<.32?0:sm((k-.32)/.68);m.position.set(.32+.34*wd-1.28*sw,-.16+.12*wd-.18*sw+.08*Math.sin(sw*Math.PI),-.52-.18*Math.sin(sw*Math.PI));m.rotation.set(.25+.25*wd-.55*sw,.65+.95*wd-3.15*sw,-1.15+.25*wd+.35*sw)}
  else if(mi===9){const wd=k<.38?sm(k/.38):1,pn=k<.38?0:k<.62?sm((k-.38)/.24):1-sm((k-.62)/.38)*.35;m.position.set(.28+.08*wd-.24*pn,-.22-.06*wd+.14*pn,-.38+.18*wd-.58*pn);m.rotation.set(.12+.22*wd-.38*pn,-.12-.15*wd+.28*pn,.06-.35*wd+.85*pn)}
  else{m.position.set(.38-.74*s,.08-.34*s+.06*up,-.44-.16*up);m.rotation.set(.2-.5*s,.85-1.85*s,-.65+.35*s)}
}
function updateVM(dt){
  const T=P.titan,swM=!T&&P.melT>0?(P.melSlot>=0&&guns[P.melSlot]&&WEAP[P.melSlot]&&WEAP[P.melSlot].melee?guns[P.melSlot]:blade):null;
  guns.forEach((g,i)=>{g.visible=!T&&(swM?g===swM:i===P.wi);if(g.userData.trail&&g!==swM)g.userData.trail.visible=false});
  titanArm.visible=T;if(!T){titanLeftArm.visible=false;titanControls.visible=false}
  const scoped=!T&&!P.veh&&WEAP[P.wi]&&!WEAP[P.wi].melee&&!WEAP[P.wi].gauntlet&&WEAP[P.wi].zoom>=2&&P.ads>.85&&P.melT<=0&&!P.rodeo;
  vmRoot.visible=state==='play'&&!P.dead&&!scoped&&P.phT<=0&&!P.rodeo&&!P.veh;
  $('scope').classList.toggle('on',scoped&&state==='play'&&!P.dead);
  const hs=hyp(P.v[0],P.v[2]);if(P.ground&&hs>1)bob+=dt*hs*1.1;
  updateVM.t=(updateVM.t||0)+dt;
  const newShot=vmKick>(updateVM.pk||0)+.25;
  swayX*=Math.exp(-dt*10);swayY*=Math.exp(-dt*10);vmKick*=Math.exp(-dt*14);vmKickR*=Math.exp(-dt*14);vmKickL*=Math.exp(-dt*14);vmSwap*=Math.exp(-dt*11);
  updateVM.pk=vmKick;
  const a=P.ads,it=updateVM.t;
  const ix=Math.sin(it*1.35)*.0045*(1-a*.9),iy=Math.sin(it*2.7)*.003*(1-a*.9);
  const bx_=Math.sin(bob)*.018*(1-a)+ix,by=Math.abs(Math.cos(bob))*.018*(1-a)+iy;
  const sm=x=>x*x*(3-2*x),seg=(t,t0,t1)=>clamp((t-t0)/(t1-t0),0,1);
  if(T){updateTitanVM(dt,swayX,swayY,by,bob)}
  else if(WEAP[P.wi]&&WEAP[P.wi].melee){
    if(guns[P.wi]&&guns[P.wi]!==swM){
      const g=guns[P.wi],p=MEL_IDLE[WEAP[P.wi].meleeIdx]||MEL_IDLE[0];
      g.position.set(p[0]-swayX+bx_,p[1]+swayY+by-.28*vmSwap,p[2]+.08*vmSwap);
      g.rotation.set(p[3]-.52*vmSwap,p[4]+swayX*2,p[5]-.24*vmSwap-swayX*.55);
    }
  }else if(WEAP[P.wi]&&WEAP[P.wi].gauntlet){
    if(guns[P.wi]){
      const g=guns[P.wi],u=g.userData,ga=P.gAnim||[0,0,0];
      const fK=Math.sin(clamp(ga[0]/.28,0,1)*Math.PI);
      const iK=Math.sin(clamp(ga[1]/.32,0,1)*Math.PI);
      const sT=clamp(1-ga[2]/.45,0,1),sIn=ga[2]>0?(sT<.35?sm(sT/.35):1-sm((sT-.35)/.65)):0;
      const sPush=ga[2]>0&&sT>=.3?Math.sin(clamp((sT-.3)/.7,0,1)*Math.PI):0;
      g.position.set(-swayX+bx_,swayY+by-.28*vmSwap,.08*vmSwap);
      g.rotation.set(-.35*vmSwap,swayX*1.6,-swayX*.4);
      if(u.lHand){
        u.lHand.position.set(-.25+.11*sIn-.06*sPush+fK*.05,-.22+.05*fK+.04*sPush,-.44-.18*fK-.16*sPush+.06*sIn);
        u.lHand.rotation.set(.16+.28*fK+.22*sPush,-.18+.22*fK-.35*sIn,.26-.25*fK-.3*sIn);
      }
      if(u.rHand){
        u.rHand.position.set(.25-.11*sIn+.06*sPush-iK*.05,-.22+.05*iK+.04*sPush,-.44-.18*iK-.16*sPush+.06*sIn);
        u.rHand.rotation.set(.16+.28*iK+.22*sPush,.18-.22*iK+.35*sIn,-.26+.25*iK+.3*sIn);
      }
    }
  }else if(guns[P.wi]&&guns[P.wi].userData&&guns[P.wi].userData.dual){
    const g=guns[P.wi],u=g.userData,w=WEAP[P.wi];
    const relDur=Math.max(.05,w.rel*Math.pow(.85,perk('load')));
    const rp=P.reloadT>0?clamp(1-P.reloadT/relDur,0,1):0;
    const tilt=P.reloadT>0?sm(seg(rp,0,.15))*(1-sm(seg(rp,.85,1))):0;
    const drop=P.reloadT>0?(rp<.46?sm(seg(rp,.15,.42)):1-sm(seg(rp,.48,.76))):0;
    g.position.set(-swayX+bx_,-.25+swayY+by-.28*vmSwap-.08*tilt,-.54+.08*vmSwap-.04*a);
    g.rotation.set(-.52*vmSwap+.22*tilt,swayX*1.6,-swayX*.4);
    const poseSub=(sub,side,kick,fl)=>{
      if(!sub)return;const su=sub.userData;
      const sx=side*(.34-.06*a);
      sub.position.set(sx,0,kick*.085);
      sub.rotation.set(kick*.22,0,side*-.12*tilt);
      if(su.bolt){
        if(su.relType==='cyl'){su.bolt.rotation.x=-kick*.55}
        else{su.bolt.position.z=su.boltRest[2]+kick*.06}
      }
      if(su.mag){
        if(su.relType==='cyl'){
          if(kick>.7)su.cylAngle=(su.cylAngle||0)+Math.PI/3;
          su.cylCur=(su.cylCur||0)+((su.cylAngle||0)-(su.cylCur||0))*Math.min(1,dt*18);
          su.mag.rotation.z=su.cylCur+(P.reloadT>0?rp*Math.PI*3:0);
          su.mag.position.set(su.magRest[0]-side*.05*tilt,su.magRest[1]-.02*tilt,su.magRest[2]);
        }else{
          su.mag.position.set(su.magRest[0],su.magRest[1]-drop*.26,su.magRest[2]+drop*.08);
          su.mag.visible=!(P.reloadT>0&&rp>.42&&rp<.5);
        }
      }
      if(su.flash){su.flash.visible=fl>0;su.flash.rotation.z=Math.random()*3}
    };
    poseSub(u.rGun,1,vmKickR,flashTR);
    poseSub(u.lGun,-1,vmKickL,flashTL);
  }else if(guns[P.wi]){
    const g=guns[P.wi],u=g.userData,w=WEAP[P.wi],sc=g.scale.x;
    const adsX=-(u.aimX||0)*sc,adsY=-(u.aimY||.13)*sc,adsZ=u.aimZ!==undefined?u.aimZ:-.46;
    let px=(.26-swayX)*(1-a)+adsX*a+bx_;
    let py=(-.25+swayY)*(1-a)+adsY*a+by-.28*vmSwap;
    let pz=-.54*(1-a)+adsZ*a+vmKick*.065+.08*vmSwap;
    let rx=vmKick*.13-.52*vmSwap,ry=swayX*2*(1-a*.75),rz=-.24*vmSwap-swayX*.55*(1-a);
    // Live kill tracker update
    if(u.counter&&u.counterItem&&(u.counterItem.k|0)!==u.counterVal){
      u.counterVal=u.counterItem.k|0;drawKillCounter(u.counterCv,u.counterVal,u.counterCol);u.counterTex.needsUpdate=true;
    }
    // Reset animated sub-parts to rest pose
    if(u.bolt){u.bolt.position.set(u.boltRest[0],u.boltRest[1],u.boltRest[2]);u.bolt.rotation.set(0,0,0)}
    if(u.mag){u.mag.position.set(u.magRest[0],u.magRest[1],u.magRest[2]);u.mag.rotation.set(0,0,0);u.mag.visible=true}
    if(u.ammoMesh){u.ammoMesh.position.set(u.ammoRest[0],u.ammoRest[1],u.ammoRest[2]);u.ammoMesh.rotation.set(0,0,0);u.ammoMesh.visible=P.ammo[P.wi]>0}
    if(u.shell)u.shell.visible=false;
    if(u.lHand){u.lHand.position.set(0,0,0);u.lHand.rotation.set(0,0,0)}
    if(u.rHand){u.rHand.position.set(0,0,0);u.rHand.rotation.set(0,0,0)}
    if(u.relType==='cyl'){
      if(newShot)u.cylAngle=(u.cylAngle||0)+Math.PI/3;
      u.cylCur=(u.cylCur||0)+((u.cylAngle||0)-(u.cylCur||0))*Math.min(1,dt*18);
      if(u.mag)u.mag.rotation.z=u.cylCur;
    }
    // Reload action fitted exactly to w.rel * 0.85^perk('load') so it finishes as ammo refills
    if(P.reloadT>0){
      const relDur=Math.max(.05,w.rel*Math.pow(.85,perk('load')));
      const rp=clamp(1-P.reloadT/relDur,0,1);
      if(u.relType==='tube'){
        const tilt=sm(seg(rp,0,.12))*(1-sm(seg(rp,.88,1)));
        py-=.04*tilt;rx+=.22*tilt;rz-=.48*tilt;
        if(rp>=.12&&rp<.76){
          const cy=(rp-.12)/.64*3,fr=cy-Math.floor(cy),ps=Math.sin(fr*Math.PI);
          py+=ps*.014;
          if(u.shell){u.shell.visible=fr<.86;u.shell.position.set(-.04*(1-fr),-.22+fr*.17,.02-fr*.06);u.shell.rotation.set(.3*(1-fr),0,0)}
          if(u.lHand)u.lHand.position.set(-.05*(1-fr),-.16+fr*.12,.12);
        }else if(rp>=.76){
          const pm=Math.sin(seg(rp,.76,.92)*Math.PI);
          if(u.bolt)u.bolt.position.z=u.boltRest[2]+pm*.095;
          if(u.lHand)u.lHand.position.set(0,0,pm*.095);
        }
      }else if(u.relType==='cyl'){
        const op=sm(seg(rp,0,.18))*(1-sm(seg(rp,.76,.90)));
        rz-=.36*op;rx+=.24*Math.sin(seg(rp,.15,.42)*Math.PI)-.12*op;
        if(u.mag){u.mag.position.set(u.magRest[0]-.062*op,u.magRest[1]-.022*op,u.magRest[2]);u.mag.rotation.z=(u.cylCur||0)+rp*Math.PI*3}
        const ins=Math.sin(seg(rp,.38,.72)*Math.PI);
        if(u.lHand)u.lHand.position.set(-.06*op,-.14*(1-ins)*op,.05*ins);
      }else if(u.relType==='bow'){
        const tilt=sm(seg(rp,0,.18))*(1-sm(seg(rp,.82,1)));
        rz+=.22*tilt;py-=.04*tilt;
        if(u.ammoMesh){
          u.ammoMesh.visible=rp>=.24;
          const sl=1-sm(seg(rp,.24,.82));
          u.ammoMesh.position.set(u.ammoRest[0]+.08*sl,u.ammoRest[1]-.16*sl,u.ammoRest[2]+.28*sl);
          u.ammoMesh.rotation.set(-.35*sl,.25*sl,0);
        }
        const rc=Math.sin(seg(rp,0,.82)*Math.PI);
        if(u.rHand)u.rHand.position.set(.08*rc,-.14*rc,.12*rc);
      }else if(u.relType==='at'){
        const tilt=sm(seg(rp,0,.18))*(1-sm(seg(rp,.82,1)));
        rx-=.32*tilt;rz+=.25*tilt;py-=.08*tilt+Math.sin(seg(rp,.76,.88)*Math.PI)*.024;
        if(u.ammoMesh){
          u.ammoMesh.visible=rp>=.22;
          const ins=1-sm(seg(rp,.22,.76));
          u.ammoMesh.position.set(u.ammoRest[0],u.ammoRest[1]-.12*ins,u.ammoRest[2]-.36*ins);
        }
        const lh=sm(seg(rp,.14,.44))*(1-sm(seg(rp,.74,.92)));
        if(u.lHand)u.lHand.position.set(-.03*lh,-.08*lh,-.22*lh);
      }else if(u.relType==='spear'){
        const dip=Math.sin(seg(rp,0,.78)*Math.PI);
        py-=.22*dip;rx-=.42*dip;
        if(u.ammoMesh){
          u.ammoMesh.visible=rp>=.3;
          const dr=1-sm(seg(rp,.3,.85));
          u.ammoMesh.position.set(u.ammoRest[0],u.ammoRest[1]-.26*dr,u.ammoRest[2]+.32*dr);
          u.ammoMesh.rotation.set(.45*dr,0,0);
        }
      }else if(u.relType==='break'){
        // Break-action reload (sawn-off shotgun & grenade launcher): tilt down, open breech, insert shells, snap shut
        const op=sm(seg(rp,0,.2))*(1-sm(seg(rp,.78,.94)));
        py-=.08*op;rx-=.46*op;rz-=.18*op;
        if(u.ammoMesh){u.ammoMesh.visible=rp>=.36;const ins=1-sm(seg(rp,.36,.72));u.ammoMesh.position.set(u.ammoRest[0],u.ammoRest[1]-.14*ins,u.ammoRest[2]+.18*ins)}
        const lh=Math.sin(seg(rp,.22,.76)*Math.PI);
        if(u.lHand)u.lHand.position.set(-.04*lh,-.16*lh,.12*lh);
      }else{
        // Magazine out & in + bolt rack (mag, grip, chain)
        const tilt=sm(seg(rp,0,.14))*(1-sm(seg(rp,.86,1)));
        py-=.05*tilt;rx+=.18*tilt;rz+=.34*tilt;
        const drop=rp<.46?sm(seg(rp,.14,.42)):1-sm(seg(rp,.48,.74));
        if(u.mag){
          u.mag.position.y=u.magRest[1]-drop*.28;
          if(u.relType==='grip')u.mag.position.z=u.magRest[2]+drop*.09;
          u.mag.visible=!(rp>.42&&rp<.5);
        }
        const rack=Math.sin(seg(rp,.74,.9)*Math.PI);
        if(u.lHand)u.lHand.position.set(-.04*drop,-.24*drop+.05*rack,.06*drop+.08*rack);
        if(u.bolt)u.bolt.position.z=u.boltRest[2]+rack*.065;
        py+=Math.sin(seg(rp,.7,.78)*Math.PI)*.018;
        if(u.relType==='chain'&&u.ammoMesh)u.ammoMesh.visible=rp>=.72;
      }
    }else if(u.bolt){
      // Per-shot bolt / slide / hammer / pump / bowstring / thermal vent action
      if(u.relType==='energy'){const hr=w.heat?clamp((P.ammo[P.wi]||0)/w.heat,0,1):0;u.bolt.position.z=u.boltRest[2]+hr*.04+vmKick*.03}
      else if(u.relType==='cyl')u.bolt.rotation.x=-vmKick*.55;
      else if(u.relType==='bow')u.bolt.position.z=u.boltRest[2]-vmKick*.045;
      else if(u.relType==='tube'&&P.fireCD>.08&&P.fireCD<.55){
        const pm=Math.sin(clamp((P.fireCD-.08)/.47,0,1)*Math.PI);
        u.bolt.position.z=u.boltRest[2]+pm*.09;
        if(u.lHand)u.lHand.position.z=pm*.09;
      }else if((w.arch===2||(ARCH[w.arch]&&ARCH[w.arch].id==='sniperL'))&&P.fireCD>.15&&P.fireCD<.78){
        const cy=Math.sin(clamp((P.fireCD-.15)/.63,0,1)*Math.PI);
        u.bolt.position.z=u.boltRest[2]+cy*.075;u.bolt.rotation.z=cy*.55;
      }else u.bolt.position.z=u.boltRest[2]+vmKick*.058;
    }
    if(u.spin)u.spin.rotation.z+=dt*((P.spin||0)*28+(vmKick>.1?10:0));
    g.position.set(px,py,pz);g.rotation.set(rx,ry,rz);
    u.flash.visible=flashT>0;u.flash.rotation.z=Math.random()*3;
  }
  blade.visible=!T&&swM===blade;
  if(blade.userData.trail&&swM!==blade)blade.userData.trail.visible=false;
  if(swM){
    const k=clamp(1-P.melT/P.melS,0,1),s=sm(k),up=Math.sin(k*Math.PI);
    poseBladeSwing(swM,rdPose(P.melIdx|0),k,s,up,sm);
  }
  flashT-=dt;flashTR-=dt;flashTL-=dt;
  // rope
  if(P.grap){const s=camera.localToWorld(new V3(.25*(P.grap.side||1),-.3,-.6));const pa=rope.geometry.attributes.position;pa.setXYZ(0,s.x,s.y,s.z);pa.setXYZ(1,...P.grap.pt);pa.needsUpdate=true}
}
function updateHUD(dt){
  hmT-=dt;$('hm').style.opacity=hmT>0?1:0;
  const sp=curSpread()*(innerHeight/2)/Math.tan(camera.fov*Math.PI/360)+4;const xs=$('xh').children;
  xs[0].style.top=(-sp-9)+'px';xs[1].style.top=sp+'px';xs[2].style.left=(-sp-9)+'px';xs[3].style.left=sp+'px';
  $('xh').style.display=(P.ads>.6&&!P.titan&&WEAP[P.wi]&&!WEAP[P.wi].melee&&!WEAP[P.wi].gauntlet&&WEAP[P.wi].zoom>=2)||P.dead||(P.veh&&!P.veh.spec.weapon)?'none':'block';
  $('tb').classList.toggle('on',P.tbT>0);$('ph').classList.toggle('on',P.phT>0);
  $('flash').style.opacity=P.dead?0:clamp(P.blind/1.2,0,1);
  susOv.style.opacity=P.dead||!(P.susT>0)?0:1;
  rdHud();
  uiT-=dt;if(uiT>0)return;uiT=.05;
  if(P.titan){$('hplab').textContent='Titan hull';$('hpnum').textContent=Math.max(0,Math.ceil(TITAN.hp));$('hpf').style.width=clamp(TITAN.hp/TITAN.max*100,0,100)+'%';$('hpf').style.background='#ffb04a'}
  else if(P.veh){const vp=clamp(P.veh.hp/P.veh.maxHp*100,0,100);$('hplab').textContent=P.veh.spec.name+' hull';$('hpnum').textContent=Math.max(0,Math.ceil(P.veh.hp));$('hpf').style.width=vp+'%';$('hpf').style.background=vp<30?'#ff4a3a':'#48d8ff'}
  else{$('hplab').textContent='Health';$('hpnum').textContent=Math.max(0,Math.ceil(P.hp));$('hpf').style.width=clamp(P.hp/P.maxHp*100,0,100)+'%';$('hpf').style.background=P.hp<P.maxHp*.35?'#ff4a3a':'#fff'}
  const ready=!modeOf().noTitan&&allowed('p','titan')&&P.meter>=100&&TITAN.state==='none';
  $('tmlab').textContent=TITAN.state==='none'?'Titan':TITAN.state==='falling'?'Titan inbound':TITAN.state==='ready'?'Titan standing by':'Titan piloted';
  $('tmpct').textContent=TITAN.state==='none'?Math.floor(P.meter)+'%':'';$('tmf').style.width=(TITAN.state==='none'?P.meter:100)+'%';$('tmb').classList.toggle('rdy',ready);
  $('spdv').textContent=Math.round(hyp(P.v[0],P.v[2]));
  $('mv').textContent=P.veh?(P.veh.spec.air?'flying':P.veh.spec.hover?'hovering':'driving'):P.susT>0?'suspended':P.silT>0?'silenced':P.slowT>0?'chilled':chained(P)?'chained':P.shT>0?'shield':P.wr?'wallrun':P.grap?'grapple':P.slide>0&&P.ground?'slide':P.stimT>0?'stim':P.tbT>0?'time bend':P.phT>0?'phased':'';
  updateWeapHUD();
  for(const a of abEls){let f=0,on=false;
    if(a.k==='eject'){f=0}else if(a.k==='dash'){f=P.dashCh>0?0:cd.dash/dashCD();a.el.querySelector('span').textContent='Dash ×'+P.dashCh}
    else if(a.k==='rddash'){f=RD.ch>0?0:RD.cd/2.6;a.el.querySelector('span').textContent='Dash ×'+RD.ch}
    else if(a.k==='rdparry'){f=RD.parryCd/.73;on=RD.parryT>0}
    else if(a.k==='rdtonic'){f=RD.tonic?0:1;on=RD.heal>0;a.el.querySelector('span').textContent='Tonic ×'+RD.tonic}
    else if(a.k==='core'){f=P.coreT>0?0:1-TITAN.core/100;on=P.coreT>0||TITAN.core>=100}
    else{f=Math.max(0,cd[a.k])/CD[a.k]}
    if(a.k==='grapple')on=!!P.grap;if(a.k==='time')on=P.tbT>0;if(a.k==='stim')on=P.stimT>0;if(a.k==='phase')on=P.phT>0;if(a.k==='portal')on=PORTALS.length>0;
    a.i.style.height=(clamp(f,0,1)*100)+'%';a.el.classList.toggle('on',on)}
  $('abil').classList.toggle('sil',P.silT>0&&!rdOn());
  if(rdOn())for(const a of abEls)a.el.classList.toggle('sil',P.silT>0&&(a.k==='grapple'||a.k==='frag')); // dash and tonic still work
  // prompt
  let pr='';
  if(!P.dead&&!P.titan){if(TITAN.state==='ready'&&hyp(TITAN.p[0]-P.p[0],TITAN.p[2]-P.p[2])<6)pr=`Press ${kb('KeyV')} to board your Titan`;else if(ready)pr=`Titan ready — aim and press ${kb('KeyV')} to call it in`}
  if(P.titan&&TITAN.hp<TITAN.max*.25)pr=`Hull critical — ${kb('KeyV')} to eject`;
  if(!P.dead&&!P.titan&&!P.rodeo&&nearTitan())pr=`Press ${kb('KeyV')} to climb the enemy Titan`;
  if(P.titan&&bots.some(b=>b.ride>0))pr=`Enemy on your Titan — press ${kb('KeyF')} for arc smoke`;
  if(P.rodeo)pr=`Hijacking ${Math.min(100,Math.round(P.rodeo.t/HIJACK*100))}% · ${kb('KeyZ')} rip battery · ${kb('Space')} jump off`;
  {const a=bombAction();if(a)pr=BOMB.prog>0?`${a==='plant'?'Planting':'Defusing'}… ${Math.round(BOMB.prog/(a==='plant'?PLANT:DEFUSE)*100)}%`:`Hold ${kb('KeyT')} to ${a}`}
  {const tur=payloadAction();if(tur){const need=Math.max(.5,tur.alive?PAY_REPAIR*(1-tur.hp/tur.maxHp):PAY_REPAIR);pr=PAYLOAD.repairProg>0?`Repairing Turret ${tur.i+1}… ${Math.min(100,Math.round(PAYLOAD.repairProg/need*100))}%`:`Hold ${kb('KeyT')} to repair Turret ${tur.i+1}`}}
  if(P.nearLoot&&!P.dead){const L=P.nearLoot;pr=`${kb('KeyT')} Take <b style="color:${RAR[L.tier][1]}">${L.tier?RAR[L.tier][0]+' ':''}${esc(L.spec.name)}</b>`+(LO.length>=4?' (swaps)':'')}
  else if(!pr&&!P.dead&&!P.titan&&WEAP[P.wi]&&!WEAP[P.wi].energy&&!WEAP[P.wi].melee&&!WEAP[P.wi].gauntlet&&P.ammo[P.wi]<=0&&P.res[P.wi]<=0)pr=`Out of ammo — press ${kb('KeyZ')} to melee or find a yellow ammo box`;
  if(P.veh&&P.veh.hp<P.veh.maxHp*.25)pr=`Hull critical · ${kb('KeyU')} to bail out`;
  if(!P.dead&&!P.titan&&!P.veh&&!P.rodeo){const nv=nearVehicle();if(nv&&!pr)pr=`Press ${kb('KeyU')} to drive ${esc(nv.spec.name)}`}
  if(EXT.p&&EXT.hold>0&&!P.dead)pr='Extracting… '+Math.round(EXT.hold/8*100)+'%';
  const pe=$('prompt');if(pe.dataset.t!==pr){pe.dataset.t=pr;pe.innerHTML=pr;pe.style.display=pr?'block':'none'}
  const m=Math.max(0,Math.ceil(RD.on?RD.sr?Math.floor(RD.sr.t):RD.t:BOMB.on?BOMB.t:PAYLOAD.on?PAYLOAD.t:matchT));$('timer').textContent=Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
  {const mo=modeOf(),ap=allPlayers();let a,b,c,d;
  if(mo.id==='descent'){a='Room';b=RD.trap?'Secret':RD.nest?'Nest':RD.echo?'Echo':{hub:'Hub',vault:'Vault'}[RD.seq[RD.room].k]||(RD.depth+1)+' / '+RD_DEPTHS;c=RD.trap?'Hits':'Enemies';d=RD.trap?RD.trap.hits:bots.filter(x=>x.alive).length}
  else if(mo.id==='loot'){a='Wave';b=P.wave+' / 10';c='Level';d='Lv '+P.lvl+' · '+P.lives+(P.lives===1?' life':' lives')}
  else if(mo.id==='br'){a='Alive';b=bots.filter(x=>x.alive).length+(P.dead?0:1);c='Storm';d=STORM.label}
  else if(mo.id==='ext'){a='Cores';b=P.cores||0;c='Extraction';d=EXT.p?(EXT.hold>0?'extracting':Math.round(hyp(EXT.p[0]-P.p[0],EXT.p[2]-P.p[2]))+' m away'):'in '+Math.ceil(EXT.t)+'s'}
  else if(mo.id==='bomb'){a=(isT(0)?'T':'CT')+' side (you)';b=teamScore[0];c=isT(0)?'CT side':'T side';d=teamScore[1]}
  else if(mo.id==='payload'){a=(PAYLOAD.atk===0?'Attack':'Defend')+' (you)';b=teamScore[0]+'%';c=PAYLOAD.atk===1?'Attack':'Defend';d=teamScore[1]+'%'}
  else if(mo.team){a='Blue (you)';b=teamScore[0];c='Red';d=teamScore[1]}
  else if(mo.id==='gun'){a='Your gun';b=Math.min(P.gg+1,GUNLADDER.length)+' / '+GUNLADDER.length;c='Leader';d=ap[0]?ap[0].name+' '+ap[0].kills:'-'}
  else{a='Your kills';b=P.kills;c='Leader';d=ap[0]?ap[0].name+' '+ap[0].kills:'-'}
  $('myl').textContent=a;$('myk').textContent=b;$('ldl').textContent=c;$('lead').textContent=d}
  $('life').textContent=P.veh&&!P.veh.spec.enclosed?'Pilot HP '+Math.max(0,Math.ceil(P.hp)):P.life>1?P.life+' kill streak':'';
  {const at=POIS.find(q=>hyp(q.x-P.p[0],q.z-P.p[2])<q.r);$('loc').textContent=at?at.n:''}
  {const bo=bots.find(b=>b.boss&&b.alive);$('boss').style.display=bo?'block':'none';if(bo){$('bossn').textContent='Boss: '+bo.name;$('bossf').style.width=clamp(bo.hp/bo.hpMax*100,0,100)+'%'}}
  {const pe=$('payload');if(pe){pe.style.display=PAYLOAD.on?'block':'none';if(PAYLOAD.on){
    const pct=Math.round(PAYLOAD.prog*100),st=PAYLOAD.st==='half'?'HALFTIME':PAYLOAD.state==='push'?'PUSHING ×'+PAYLOAD.atkN:PAYLOAD.state==='contest'?'CONTESTED':PAYLOAD.state==='retreat'?'RETREATING':'IDLE';
    $('payn').textContent=`Half ${PAYLOAD.half}/2 · ${PAYLOAD.atk===0?'ESCORT':'DEFEND'} · ${pct}% · ${st}`;
    const pf=$('payf');pf.style.width=clamp(PAYLOAD.prog*100,0,100)+'%';
    pf.style.background=PAYLOAD.state==='contest'?'#ffd24a':PAYLOAD.atk===0?'#3e8bff':'#ff5a4a';
    const pt=$('payt');if(PAYLOAD.half===2&&PAYLOAD.target>0&&PAYLOAD.target<1){pt.style.display='block';pt.style.left=(PAYLOAD.target*100).toFixed(1)+'%'}else pt.style.display='none';
    $('paytur').textContent='Turrets: '+PAYLOAD.turrets.filter(t=>t.alive).length+'/'+PAYLOAD.turrets.length;
  }}}
  drawRadar();drawMap();
}
function loop(){
  requestAnimationFrame(loop);
  const now=perf();let dt=Math.min(.05,now-lastT);lastT=now;
  pollPad(dt); // before the early return below: the pad drives the menus too
  renderPreview(dt);
  if(state==='pause'||state==='starting'){render();return}
  let playing=state==='play';
  if(playing){P.tbT-=dt;for(const k in cd)if(cd[k]>0)cd[k]-=dt;matchT-=dt;if(matchT<=0){endMatch();playing=false}}
  const ts=playing&&P.tbT>0?.25:1;
  if(playing)updatePlayer(dt);
  navBudget=2;for(const b of bots)updateBot(b,dt*ts);
  updateHolos(dt);updatePortals(dt);updateVehicles(dt);updateHostiles(dt*ts);updateZone(dt);updateModes(dt);if(playing)updateHazards(dt);updateProjs(dt);updateTies(dt);updateSmokes(dt);updateTitan(dt);updateFx(dt,ts);
  updateCamera(dt);updateAnim(dt);
  if(state==='play'){updateVM(dt);updateHUD(dt);updateDN(dt)}
  render();
}
let _hazT=0;
function updateHazards(dt){
  if(!HAZARDS.length)return;
  _hazT-=dt;if(_hazT>0)return;_hazT=.4;
  const hit=p=>{for(const h of HAZARDS)if(p[0]>=h.x0&&p[0]<=h.x1&&p[2]>=h.z0&&p[2]<=h.z1&&p[1]<=h.yMax)return h;return null};
  if(!P.dead&&P.inMatch&&!(P.veh&&(P.veh.spec.hover||P.veh.spec.air))){
    const h=hit(P.p);if(h){damagePlayer(h.dmg,null,h.tdmg);burst([P.p[0],P.p[1]+.2,P.p[2]],h.col||0xff5214,4,3.2,.3)}
  }
  for(const b of bots){
    if(!b.alive)continue;const h=hit(b.p);
    if(h){damageBot(b,h.dmg,null,false,h.name||'Hazard','auto',h.tdmg);burst([b.p[0],b.p[1]+.2,b.p[2]],h.col||0xff5214,3,2.8,.28)}
  }
}
function render(){renderer.clear();renderer.render(scene,camera);if(vmRoot.visible&&state==='play'){renderer.clearDepth();renderer.render(vmScene,vmCam)}}

