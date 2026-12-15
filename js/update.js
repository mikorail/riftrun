/* ---------- main update ---------- */
const perf=()=>performance.now()/1000;
let vmKick=0,vmSwap=0,bob=0,lastT=perf(),orbit=0,uiT=0;
function moveWish(){let fx=0,fz=0;if(keys.KeyW)fz+=1;if(keys.KeyS)fz-=1;if(keys.KeyA)fx-=1;if(keys.KeyD)fx+=1;const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);let x=-sy*fz+cy*fx,z=-cy*fz-sy*fx;const l=hyp(x,z);if(l>0){x/=l;z/=l}return [x,z]}
function wallProbe(){for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){const b=hitsAt(P.r,P.h-.4,P.p[0]-nx*.22,P.p[1]+.3,P.p[2]-nz*.22);if(b&&b.max[1]-P.p[1]>1.2)return {n:[nx,nz],b}}return null}
function updatePlayer(dt){
  P.blind-=dt;P.shT-=dt;P.silT-=dt;P.coreT-=dt;
  if(P.dead&&BOMB.on){const sp=bots.find(b=>b.alive&&b.team===0)||bots.find(b=>b.alive);$('dead').classList.add('spec');$('deadt').textContent=sp?'Watching '+sp.name+' · next round soon':'Waiting for the next round';return}
  if(P.dead){$('dead').classList.remove('spec');P.deathT-=dt;$('deadt').textContent=P.endT>0?'No lives left':'Respawning in '+Math.max(0,Math.ceil(P.deathT));if(P.deathT<=0)respawnPlayer();return}
  P.prot-=dt;P.stimT-=dt;P.phT-=dt;P.wrCD-=dt;P.jumpBuf-=dt;P.fireCD-=dt;P.slide-=dt;P.melCD-=dt;P.melT-=dt;
  if(modeOf().noTitan||!allowed('p','titan'))P.meter=0;
  if(P.rodeo){updateRodeo(dt);return}
  if(perf()-P.lastHurt>(pcls().regen||4)&&P.hp<100){P.hp=Math.min(100,P.hp+28*dt);$('hurt').style.opacity=clamp((100-P.hp)/130,0,.9)}
  P.meter=Math.min(100,P.meter+dt*(P.titan?0:1.1));
  coreGain(dt*.9);
  const T=P.titan;const wish=frozen()?[0,0]:moveWish();if(frozen())P.jumpBuf=0;const stim=P.stimT>0?1.45:1;
  const crouch=!T&&keys.KeyC;
  const speed=T?tcls().spd*(coreOn(3)?1.25:1):(crouch&&P.slide<=0?4.2:9.2)*stim*(pcls().spd||1)*(1+.06*perk('spd'));
  const hs=hyp(P.v[0],P.v[2]);
  // grapple
  if(P.grap&&P.grap.b){const b=P.grap.b;if(!b.alive||!b.tit)releaseGrapple();else{P.grap.pt=[b.p[0],b.p[1]+5.5,b.p[2]];if(hyp(b.p[0]-P.p[0],b.p[1]+4-P.p[1],b.p[2]-P.p[2])<5)startRodeo(b)}}
  if(P.rodeo)return;
  if(P.grap){const g=P.grap;g.t+=dt;const e=eyePos();const dx=g.pt[0]-e[0],dy=g.pt[1]-e[1],dz=g.pt[2]-e[2];const d=hyp(dx,dy,dz);
    if(d<2.2||g.t>3.2)releaseGrapple();else{const pull=48;P.v[0]+=dx/d*pull*dt+wish[0]*12*dt;P.v[1]+=dy/d*pull*dt+16*dt;P.v[2]+=dz/d*pull*dt+wish[1]*12*dt;const sp=hyp(...P.v);if(sp>32){P.v[0]*=32/sp;P.v[1]*=32/sp;P.v[2]*=32/sp}}}
  // wallrun
  if(!T&&!P.ground&&!P.grap&&P.wrCD<=0&&keys.KeyW){const w=wallProbe();const tvx=w?P.v[0]-(P.v[0]*w.n[0]+P.v[2]*w.n[1])*w.n[0]:0,tvz=w?P.v[2]-(P.v[0]*w.n[0]+P.v[2]*w.n[1])*w.n[1]:0;
    if(w&&w.b!==P.wrEx&&(P.wr||hyp(tvx,tvz)>4)){if(!P.wr||P.wrB!==w.b){P.wrT=0;P.v[1]=Math.max(P.v[1],2.2);P.dj=true;SFX.wall()}P.wr=w.n;P.wrB=w.b}else P.wr=null}
  else P.wr=null;
  if(P.ground){P.dj=true;P.wrEx=null}
  // jump
  if(P.jumpBuf>0){
    if(P.ground){P.v[1]=T?6.5:9.2;P.ground=false;P.jumpBuf=0;SFX.jump()}
    else if(P.wr){const n=P.wr;const vn=P.v[0]*n[0]+P.v[2]*n[1];P.v[0]+=-vn*n[0]+n[0]*8.5+wish[0]*3;P.v[2]+=-vn*n[1]+n[1]*8.5+wish[1]*3;P.v[1]=9;P.wr=null;P.wrCD=.3;P.jumpBuf=0;SFX.jump()}
    else if(P.dj&&!T){P.dj=false;P.v[1]=8.6;if(wish[0]||wish[1]){const s=Math.max(hs,speed);P.v[0]=wish[0]*s;P.v[2]=wish[1]*s}P.jumpBuf=0;SFX.jump();burst([P.p[0],P.p[1],P.p[2]],0xffffff,4,2,.3)}
  }
  if(P.wr){const n=P.wr;const vn=P.v[0]*n[0]+P.v[2]*n[1];let tx=P.v[0]-vn*n[0],tz=P.v[2]-vn*n[1];const ts=hyp(tx,tz)||1;const s=Math.max(ts,Math.min(ts+dt*10,11.5*stim));
    P.v[0]=tx/ts*s-n[0]*1.2;P.v[2]=tz/ts*s-n[1]*1.2;P.v[1]-=(P.wrT>1?16:5)*dt;P.wrT+=dt;if(P.wrT>1.9){P.wrEx=P.wrB;P.wr=null}}
  else if(P.ground){
    if(P.slide>0){const f=Math.max(0,1-dt*.7);P.v[0]*=f;P.v[2]*=f;if(hs<4)P.slide=0}
    else{const k=Math.min(1,dt*(T?6:11));P.v[0]+=(wish[0]*speed-P.v[0])*k;P.v[2]+=(wish[1]*speed-P.v[2])*k}
    P.v[1]-=GRAV*dt;
  }else{
    const cur=P.v[0]*wish[0]+P.v[2]*wish[1];const add=Math.min(Math.max(0,speed*.95-cur),(T?15:48)*dt);P.v[0]+=wish[0]*add;P.v[2]+=wish[1]*add;
    P.v[1]-=(T?GRAV*1.15:GRAV)*dt;
  }
  if(T&&P.dashCh<tcls().dash&&cd.dash<=0){P.dashCh++;if(P.dashCh<tcls().dash)cd.dash=CD.dash}
  if(coreOn(2)&&P.v[1]<1)P.v[1]=1; // flight core hovers
  const wasG=P.ground;const vy=P.v[1];
  P.h=T?5.8:(crouch||P.slide>0?1.15:1.8);
  if(P.h===1.8&&hitsAt(P.r,1.8,P.p[0],P.p[1],P.p[2]))P.h=1.15;
  moveEntity(P,dt);
  if(!wasG&&P.ground&&vy<-14){P.shake=Math.max(P.shake,T?.6:.15);if(T)SFX.boom()}
  const eyeT=T?5.1:P.h-.18;P.eye+=(eyeT-P.eye)*Math.min(1,dt*14);
  P.p[0]=clamp(P.p[0],3-HALF,HALF-3);P.p[2]=clamp(P.p[2],3-HALF,HALF-3);
  // weapons
  if(P.reloadT>0){P.reloadT-=dt;if(P.reloadT<=0){const n=Math.min(WEAP[P.wi].mag-P.ammo[P.wi],P.res[P.wi]);P.ammo[P.wi]+=n;P.res[P.wi]-=n}}
  const wantAds=mouseR&&!T&&P.reloadT<=0;P.ads+=((wantAds?1:0)-P.ads)*Math.min(1,dt*14);
  if(mouseL&&P.fireCD<=0&&(T||WEAP[P.wi].auto))fire();
  if(T){if(TITAN.rocketQ>0){TITAN.rocketT-=dt;if(TITAN.rocketT<=0){TITAN.rocketQ--;TITAN.rocketT=.12;throwProj('rocket');noise(.25,500,.5,.4)}}if(mouseL)titanArm.userData.spin.rotation.z+=dt*25}
  P.kick*=Math.exp(-dt*9);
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
    }else{
      camera.position.set(P.p[0]+rnd(-sk,sk),P.p[1]+P.eye+rnd(-sk,sk),P.p[2]+rnd(-sk,sk));
      if(P.dead)camera.position.y=P.p[1]+.6;
      camera.rotation.set(P.pitch+P.kick,P.yaw,P.roll+(P.dead?.4:0));
      const hs=hyp(P.v[0],P.v[2]);const z=P.titan?1:1+(WEAP[P.wi].zoom-1)*P.ads;
      let fov=(S.fov+clamp((hs-9)*.9,0,12))/z;if(P.tbT>0)fov+=4;
      camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();
    }
  }else{orbit+=dt*.06;{const R=isBig()?92:62;camera.position.set(Math.sin(orbit)*R,isBig()?48:26,Math.cos(orbit)*R)}camera.lookAt(0,4,0);camera.fov=70;camera.updateProjectionMatrix()}
  // Sky follows the camera. On large maps so does the shadow area, in 8 m steps so shadows don't shimmer.
  const cx=camera.position.x,cz=camera.position.z,sx=isBig()?Math.round(cx/8)*8:0,sz=isBig()?Math.round(cz/8)*8:0;
  skyM.position.set(cx,0,cz);sunM.position.set(cx+250,330,cz+160);sun.position.set(sx+70,110,sz+45);sun.target.position.set(sx,0,sz);
}
function updateVM(dt){
  const T=P.titan;guns.forEach((g,i)=>g.visible=!T&&i===P.wi&&P.melT<=0);titanArm.visible=T;if(!T){titanLeftArm.visible=false;titanControls.visible=false}
  const scoped=!T&&WEAP[P.wi]&&WEAP[P.wi].zoom>=2&&P.ads>.85&&P.melT<=0&&!P.rodeo;
  vmRoot.visible=state==='play'&&!P.dead&&!scoped&&P.phT<=0&&!P.rodeo;
  $('scope').classList.toggle('on',scoped&&state==='play'&&!P.dead);
  const hs=hyp(P.v[0],P.v[2]);if(P.ground&&hs>1)bob+=dt*hs*1.1;
  updateVM.t=(updateVM.t||0)+dt;
  const newShot=vmKick>(updateVM.pk||0)+.25;
  swayX*=Math.exp(-dt*10);swayY*=Math.exp(-dt*10);vmKick*=Math.exp(-dt*14);vmSwap*=Math.exp(-dt*11);
  updateVM.pk=vmKick;
  const a=P.ads,it=updateVM.t;
  const ix=Math.sin(it*1.35)*.0045*(1-a*.9),iy=Math.sin(it*2.7)*.003*(1-a*.9);
  const bx_=Math.sin(bob)*.018*(1-a)+ix,by=Math.abs(Math.cos(bob))*.018*(1-a)+iy;
  const sm=x=>x*x*(3-2*x),seg=(t,t0,t1)=>clamp((t-t0)/(t1-t0),0,1);
  if(T){updateTitanVM(dt,swayX,swayY,by,bob)}
  else{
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
      // Per-shot bolt / slide / hammer / pump / bowstring action
      if(u.relType==='cyl')u.bolt.rotation.x=-vmKick*.55;
      else if(u.relType==='bow')u.bolt.position.z=u.boltRest[2]-vmKick*.045;
      else if(u.relType==='tube'&&P.fireCD>.08&&P.fireCD<.55){
        const pm=Math.sin(clamp((P.fireCD-.08)/.47,0,1)*Math.PI);
        u.bolt.position.z=u.boltRest[2]+pm*.09;
        if(u.lHand)u.lHand.position.z=pm*.09;
      }else if(w.arch===2&&P.fireCD>.15&&P.fireCD<.78){
        const cy=Math.sin(clamp((P.fireCD-.15)/.63,0,1)*Math.PI);
        u.bolt.position.z=u.boltRest[2]+cy*.075;u.bolt.rotation.z=cy*.55;
      }else u.bolt.position.z=u.boltRest[2]+vmKick*.058;
    }
    g.position.set(px,py,pz);g.rotation.set(rx,ry,rz);
    u.flash.visible=flashT>0;u.flash.rotation.z=Math.random()*3;
  }
  blade.visible=!T&&P.melT>0;
  if(blade.userData.trail)blade.userData.trail.visible=false;
  if(P.melT>0){
    const k=clamp(1-P.melT/P.melS,0,1),s=sm(k),up=Math.sin(k*Math.PI);
    const tr=blade.userData.trail;
    if(tr){tr.visible=k>.1&&k<.86;tr.material.opacity=Math.sin(clamp((k-.1)/.76,0,1)*Math.PI)*.72}
    if(T){}
    else if(S.melee===5){blade.position.set(.16-.08*up,-.12+.04*up,-.44-.44*up);blade.rotation.set(-.14*up,.14-.2*up,.08*up)}
    else if(S.melee===2){const wd=k<.35?sm(k/.35):1,sl=k<.35?0:sm((k-.35)/.65);blade.position.set(.22-.18*sl,-.04+.28*wd-.62*sl,-.52-.12*Math.sin(sl*Math.PI));blade.rotation.set(.4+1.1*wd-2.4*sl,.12,-.15*wd)}
    else if(S.melee===3){blade.position.set(.42-.68*s,.24-.62*s,-.52-.14*up);blade.rotation.set(1.15-2.15*s,.65-1.25*s,-.55+.45*s)}
    else if(S.melee===4){blade.position.set(-.36+.82*s,-.24+.38*s+.06*up,-.48-.16*up);blade.rotation.set(-.15+.35*s,-1.1+2.35*s,.75-1.55*s)}
    else if(S.melee===1){blade.position.set(.52-1.05*s,-.14+.08*up,-.48-.14*up);blade.rotation.set(.12,1.35-2.65*s,-1.25+.2*up)}
    else{blade.position.set(.38-.74*s,.08-.34*s+.06*up,-.44-.16*up);blade.rotation.set(.2-.5*s,.85-1.85*s,-.65+.35*s)}
  }
  flashT-=dt;
  // rope
  if(P.grap){const s=camera.localToWorld(new V3(.25,-.3,-.6));const pa=rope.geometry.attributes.position;pa.setXYZ(0,s.x,s.y,s.z);pa.setXYZ(1,...P.grap.pt);pa.needsUpdate=true}
}
function updateHUD(dt){
  hmT-=dt;$('hm').style.opacity=hmT>0?1:0;
  const sp=curSpread()*(innerHeight/2)/Math.tan(camera.fov*Math.PI/360)+4;const xs=$('xh').children;
  xs[0].style.top=(-sp-9)+'px';xs[1].style.top=sp+'px';xs[2].style.left=(-sp-9)+'px';xs[3].style.left=sp+'px';
  $('xh').style.display=(P.ads>.6&&!P.titan&&WEAP[P.wi].zoom>=2)||P.dead?'none':'block';
  $('tb').classList.toggle('on',P.tbT>0);$('ph').classList.toggle('on',P.phT>0);
  $('flash').style.opacity=P.dead?0:clamp(P.blind/1.2,0,1);
  uiT-=dt;if(uiT>0)return;uiT=.05;
  if(P.titan){$('hplab').textContent='Titan hull';$('hpnum').textContent=Math.max(0,Math.ceil(TITAN.hp));$('hpf').style.width=clamp(TITAN.hp/TITAN.max*100,0,100)+'%';$('hpf').style.background='#ffb04a'}
  else{$('hplab').textContent='Health';$('hpnum').textContent=Math.max(0,Math.ceil(P.hp));$('hpf').style.width=clamp(P.hp,0,100)+'%';$('hpf').style.background=P.hp<35?'#ff4a3a':'#fff'}
  const ready=!modeOf().noTitan&&allowed('p','titan')&&P.meter>=100&&TITAN.state==='none';
  $('tmlab').textContent=TITAN.state==='none'?'Titan':TITAN.state==='falling'?'Titan inbound':TITAN.state==='ready'?'Titan standing by':'Titan piloted';
  $('tmpct').textContent=TITAN.state==='none'?Math.floor(P.meter)+'%':'';$('tmf').style.width=(TITAN.state==='none'?P.meter:100)+'%';$('tmb').classList.toggle('rdy',ready);
  $('spdv').textContent=Math.round(hyp(P.v[0],P.v[2]));
  $('mv').textContent=P.silT>0?'silenced':chained(P)?'chained':P.shT>0?'shield':P.wr?'wallrun':P.grap?'grapple':P.slide>0&&P.ground?'slide':P.stimT>0?'stim':P.tbT>0?'time bend':P.phT>0?'phased':'';
  if(P.titan){$('wname').style.color='';$('wname').textContent=tcls().gun.n;$('ammo').innerHTML='∞';}
  else{const w=WEAP[P.wi];$('wname').style.color=w.tier?RAR[w.tier][1]:'';$('wname').textContent=P.reloadT>0?'Reloading…':w.name;$('ammo').innerHTML=`${P.ammo[P.wi]}<small> / ${P.res[P.wi]===Infinity?w.mag:P.res[P.wi]}</small>`;[...$('slots').children].forEach((s,i)=>s.className=i===P.wi?'on':'')}
  for(const a of abEls){let f=0,on=false;
    if(a.k==='eject'){f=0}else if(a.k==='dash'){f=P.dashCh>0?0:cd.dash/CD.dash;a.el.querySelector('span').textContent='Dash ×'+P.dashCh}
    else if(a.k==='core'){f=P.coreT>0?0:1-TITAN.core/100;on=P.coreT>0||TITAN.core>=100}
    else{f=Math.max(0,cd[a.k])/CD[a.k]}
    if(a.k==='grapple')on=!!P.grap;if(a.k==='time')on=P.tbT>0;if(a.k==='stim')on=P.stimT>0;if(a.k==='phase')on=P.phT>0;
    a.i.style.height=(clamp(f,0,1)*100)+'%';a.el.classList.toggle('on',on)}
  $('abil').classList.toggle('sil',P.silT>0);
  // prompt
  let pr='';
  if(!P.dead&&!P.titan){if(TITAN.state==='ready'&&hyp(TITAN.p[0]-P.p[0],TITAN.p[2]-P.p[2])<6)pr=`Press ${kb('KeyV')} to board your Titan`;else if(ready)pr=`Titan ready — aim and press ${kb('KeyV')} to call it in`}
  if(P.titan&&TITAN.hp<TITAN.max*.25)pr=`Hull critical — ${kb('KeyV')} to eject`;
  if(!P.dead&&!P.titan&&!P.rodeo&&nearTitan())pr=`Press ${kb('KeyV')} to climb the enemy Titan`;
  if(P.titan&&bots.some(b=>b.ride>0))pr=`Enemy on your Titan — press ${kb('KeyF')} for arc smoke`;
  if(P.rodeo)pr=`Hijacking ${Math.min(100,Math.round(P.rodeo.t/HIJACK*100))}% · ${kb('KeyZ')} rip battery · ${kb('Space')} jump off`;
  {const a=bombAction();if(a)pr=BOMB.prog>0?`${a==='plant'?'Planting':'Defusing'}… ${Math.round(BOMB.prog/(a==='plant'?PLANT:DEFUSE)*100)}%`:`Hold ${kb('KeyT')} to ${a}`}
  if(P.nearLoot&&!P.dead){const L=P.nearLoot;pr=`${kb('KeyT')} Take <b style="color:${RAR[L.tier][1]}">${L.tier?RAR[L.tier][0]+' ':''}${esc(L.spec.name)}</b>`+(LO.length>=4?' (swaps)':'')}
  else if(!pr&&!P.dead&&!P.titan&&P.ammo[P.wi]<=0&&P.res[P.wi]<=0)pr=`Out of ammo — press ${kb('KeyZ')} to melee or find a yellow ammo box`;
  if(EXT.p&&EXT.hold>0&&!P.dead)pr='Extracting… '+Math.round(EXT.hold/8*100)+'%';
  const pe=$('prompt');if(pe.dataset.t!==pr){pe.dataset.t=pr;pe.innerHTML=pr;pe.style.display=pr?'block':'none'}
  const m=Math.max(0,Math.ceil(BOMB.on?BOMB.t:matchT));$('timer').textContent=Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
  {const mo=modeOf(),ap=allPlayers();let a,b,c,d;
  if(mo.id==='loot'){a='Wave';b=P.wave+' / 10';c='Level';d='Lv '+P.lvl+' · '+P.lives+(P.lives===1?' life':' lives')}
  else if(mo.id==='br'){a='Alive';b=bots.filter(x=>x.alive).length+(P.dead?0:1);c='Storm';d=STORM.label}
  else if(mo.id==='ext'){a='Cores';b=P.cores||0;c='Extraction';d=EXT.p?(EXT.hold>0?'extracting':Math.round(hyp(EXT.p[0]-P.p[0],EXT.p[2]-P.p[2]))+' m away'):'in '+Math.ceil(EXT.t)+'s'}
  else if(mo.id==='bomb'){a=(isT(0)?'T':'CT')+' side (you)';b=teamScore[0];c=isT(0)?'CT side':'T side';d=teamScore[1]}
  else if(mo.team){a='Blue (you)';b=teamScore[0];c='Red';d=teamScore[1]}
  else if(mo.id==='gun'){a='Your gun';b=Math.min(P.gg+1,GUNLADDER.length)+' / '+GUNLADDER.length;c='Leader';d=ap[0]?ap[0].name+' '+ap[0].kills:'-'}
  else{a='Your kills';b=P.kills;c='Leader';d=ap[0]?ap[0].name+' '+ap[0].kills:'-'}
  $('myl').textContent=a;$('myk').textContent=b;$('ldl').textContent=c;$('lead').textContent=d}
  $('life').textContent=P.life>1?P.life+' kill streak':'';
  {const at=POIS.find(q=>hyp(q.x-P.p[0],q.z-P.p[2])<q.r);$('loc').textContent=at?at.n:''}
  {const bo=bots.find(b=>b.boss&&b.alive);$('boss').style.display=bo?'block':'none';if(bo){$('bossn').textContent='Boss: '+bo.name;$('bossf').style.width=clamp(bo.hp/bo.hpMax*100,0,100)+'%'}}
  drawRadar();drawMap();
}
function loop(){
  requestAnimationFrame(loop);
  const now=perf();let dt=Math.min(.05,now-lastT);lastT=now;
  renderPreview(dt);
  if(state==='pause'||state==='starting'){render();return}
  let playing=state==='play';
  if(playing){P.tbT-=dt;for(const k in cd)if(cd[k]>0)cd[k]-=dt;matchT-=dt;if(matchT<=0){endMatch();playing=false}}
  const ts=playing&&P.tbT>0?.25:1;
  if(playing)updatePlayer(dt);
  navBudget=2;for(const b of bots)updateBot(b,dt*ts);
  updateHolos(dt);updateZone(dt);updateModes(dt);updateProjs(dt);updateTies(dt);updateSmokes(dt);updateTitan(dt);updateFx(dt,ts);
  updateCamera(dt);updateAnim(dt);
  if(state==='play'){updateVM(dt);updateHUD(dt);updateDN(dt)}
  render();
}
function render(){renderer.clear();renderer.render(scene,camera);if(vmRoot.visible&&state==='play'){renderer.clearDepth();renderer.render(vmScene,vmCam)}}

