/* ---------- combat ---------- */
const feedEl=$('feed');
function feed(html){const d=document.createElement('div');d.className='box';d.innerHTML=html;feedEl.prepend(d);while(feedEl.children.length>5)feedEl.lastChild.remove();setTimeout(()=>d.remove(),5000)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let hmT=0;
function hitmark(head){const h=$('hm');h.className=head?'hd':'';hmT=.18;SFX[head?'head':'hit']()}
// tag: 'melee'/'back' melee hits, 'auto' damage over time (no hit marker), 'kill' kills the pilot inside a Titan.
// tdmg is what a Titan takes; without it, small arms do half damage.
function damageBot(b,dmg,att,head,wname,tag,tdmg){
  if(!b.alive)return;if(modeOf().team&&(att==='p'?0:att?att.team:-9)===b.team)return;
  if(b.rd&&!(dmg=rdHurt(b,dmg,att,wname,tag,head)))return;
  if(b.tit&&tag!=='kill'){hitTitan(b,dmg,att,head,tdmg,tag);return}if(tag==='kill')clearBotTitan(b);else if(b.phT>0)return;b.hp-=dmg*(BOMB.on&&b.vest?.7:1);
  const ap=att==='p'?P.p:att&&att.p?att.p:null;let dfx=0,dfz=1;
  if(ap){const dx=b.p[0]-ap[0],dz=b.p[2]-ap[2],L=hyp(dx,dz)||1,sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);dfx=(dx*cy-dz*sy)/L;dfz=(dx*sy+dz*cy)/L}
  if(tag!=='auto'){b.flinchT=1;b.hitFx=dfx;b.hitFz=dfz}
  if(att==='p'){if(tag!=='auto')hitmark(head);if(['loot','ext','br'].includes(modeOf().id))dnum([b.p[0],b.p[1]+2.3*(b.sc||1),b.p[2]],dmg,head);P.meter=Math.min(100,P.meter+dmg*.025*titanChargeMul());coreGain(dmg*.04)}
  if(att&&att!=='p'&&!att.hostile&&att.alive&&!b.target){b.target={kind:'b',ref:att};b.react=.25}
  if(att==='p'&&!b.target&&!(b.blind>0)){b.target={kind:'p',ref:P};b.react=.3}
  if(b.hp<=0){
    b.alive=false;b.vest=false;b.dyingT=.5;b.deathVar=(Math.random()*3)|0;b.deathFx=dfx;b.deathFz=dfz;b.respawnT=b.respT||3.5;if(att==='p'||['ext','br'].includes(modeOf().id))botDrop(b);if(att==='p'&&head)P.heads++;b.deaths++;burst([b.p[0],b.p[1]+1.2,b.p[2]],b.col,14,5,.8);
    const an=att==='p'?'You':att?att.name:'World';
    const ic=att==='p'?playerIcon(wname,tag):att?(att.hostile?'skull':botIcon(att)):'storm';killFeed(an,ic,b.name,head,wname);
    if(att==='p'){if(!P.titan&&WEAP[P.wi]&&wname===WEAP[P.wi].name){const it=LO[P.wi]&&LO[P.wi].item;if(it&&it.tr&&it.u>0)it.k++}if(modeOf().id==='tdm')teamScore[0]++;
      if(modeOf().id==='gun'&&WEAP[0]&&wname===WEAP[0].name){P.gg++;if(P.gg<GUNLADDER.length){applyLoadout();setTimeout(()=>{if(state==='play'&&modeOf().id==='gun'&&WEAP[0])banner('Gun '+(P.gg+1)+' of '+GUNLADDER.length+': '+WEAP[0].name)},700)}}
      P.kills++;P.meter=Math.min(100,P.meter+12*titanChargeMul());SFX.kill();onPlayerKill(b,head,ic,tag==='melee'||tag==='back'?tag:undefined)}
    else if(att&&!att.hostile){firstBlood=false;att.kills++;if(BOMB.on)pay(att,300);if(modeOf().id==='tdm'&&att.team>=0)teamScore[att.team]++}
    checkEnd();
  }
}
function damagePlayer(dmg,src,tdmg){
  if(!P.inMatch||P.dead||P.phT>0||P.prot>0||rdOn()&&RD.inv>0)return;
  // Saber and riot shield stop what comes from the front during a swing.
  // Rift Descent shortens that block to the window rdParry opens.
  if(!P.titan&&(rdOn()?RD.blockT>0:P.melT>0&&(MELEES[P.melIdx]||MELEES[0]).parry)&&src&&src.p){const dx=src.p[0]-P.p[0],dz=src.p[2]-P.p[2],L=hyp(dx,dz)||1;if((-dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw))/L>.3){tone(1600,900,.08,.14,'triangle');return}}
  if(rdOn())dmg=rdPlate(dmg);
  if(P.titan){if(P.shT>0){tone(900,1200,.05,.06,'sine');return}TITAN.hp-=tdmg!==undefined?tdmg:dmg*2.4;if(TITAN.hp<=0)titanDestroyed();}
  else if(P.veh&&(P.veh.spec.enclosed||Math.random()<.5)){damageVehicle(P.veh,tdmg!==undefined?tdmg:dmg*(P.veh.spec.enclosed?1.8:1.5),src)}
  else{P.hp-=dmg*(pcls().arm||1)*Math.pow(.92,perk('arm'))*(BOMB.on&&P.vest?.7:1);P.lastHurt=perf();SFX.hurt();$('hurt').style.opacity=clamp((P.maxHp-P.hp)/P.maxHp+.25,0,.9);if(P.hp<=0){playerDie(src);}}
  if(src){const dx=src.p[0]-P.p[0],dz=src.p[2]-P.p[2];const fx=dx*-Math.sin(P.yaw)+dz*-Math.cos(P.yaw),rx=dx*Math.cos(P.yaw)+dz*-Math.sin(P.yaw);const th=Math.atan2(rx,fx);const i=document.createElement('i');i.style.transform=`rotate(${th}rad)`;$('dmg').appendChild(i);setTimeout(()=>i.remove(),1200)}
}
function playerDie(src){
  if(P.veh)exitVehicle(false);
  P.dead=true;P.prim=null;P.vest=false;P.kit=0;P.rodeo=null;P.deathT=3;P.deaths++;P.hp=0;releaseGrapple();P.wr=null;
  if(src&&src.kills!==undefined){src.kills++;if(BOMB.on)pay(src,300);if(modeOf().id==='tdm'&&src.team>=0)teamScore[src.team]++}
  killFeed(src?src.name:'World',src&&src.hostile?'skull':src&&src.kind?botIcon(src):'storm','You',false);P.life=0;P.streak=0;P.nem=src||null;firstBlood=false;
  {const mo=modeOf(),fin=()=>{P.endT=1.3};
   if(mo.id==='loot'){P.lives--;if(P.lives<=0){P.result='lose';fin()}}
   else if(mo.id==='br'){P.result='lose';P.place=bots.filter(b=>b.alive).length+1;fin()}
   else if(mo.id==='ext'||mo.id==='descent'){P.result='lose';fin();if(mo.id==='descent')rdSettle(false)}}
  $('deadby').textContent='by '+(src?src.name:modeOf().id==='br'?'the storm':'the arena');$('dead').style.display='block';
  checkEnd();
}
function respawnPlayer(){
  if(P.veh)exitVehicle(false);
  P.p=PAYLOAD.on?payloadSpawn(0):pickSpawn();P.v=[0,0,0];P.hp=P.maxHp;P.dead=false;P.prot=1.5;P.ammo=WEAP.map(w=>w.energy||w.melee||w.gauntlet?0:w.mag);P.heat=WEAP.map(()=>0);P.overheat=WEAP.map(()=>false);P.heatT=WEAP.map(()=>-9);P.spin=0;P.dualSide=1;P.res=WEAP.map(w=>w.melee||w.gauntlet?Infinity:startRes(w));P.melT=P.melCD=0;P.melSlot=-1;P.blind=0;P.silT=0;P.slowT=0;P.slowS=0;P.susT=0;P.gCD=[0,0,0];P.gAnim=[0,0,0];P.rodeo=null;P.shT=0;P.reloadT=0;P.burstQ=0;P.spray=0;P.kick=0;P.kickX=0;P.slide=0;P.wr=null;P.dj=true;P.phT=0;P.stimT=0;
  let best=0,bd=-1;for(const b of bots){if(!b.alive)continue}
  const cx=-P.p[0],cz=-P.p[2];P.yaw=Math.atan2(-cx,-cz);P.pitch=0;
  $('dead').style.display='none';$('dead').classList.remove('spec');$('hurt').style.opacity=0;
}
function viewDir(){const v=new V3(0,0,-1).applyQuaternion(camera.quaternion);return [v.x,v.y,v.z]}
function eyePos(){return [P.p[0],P.p[1]+P.eye,P.p[2]]}
function muzzleWorld(side){const v=camera.localToWorld(P.titan?new V3(.9,-.8,-1.8):new V3(side?side*.26:.22,-.2,-.9));return [v.x,v.y,v.z]}
// x.t = damage to Titans, x.max = range, x.flame = fire instead of a tracer, x.lightning = chain arc, x.ice = stacking slow, x.pierce = max targets pierced, x.rail/x.laser = beam FX.
function shootRay(o,d,dmg,headMul,wname,mz,x){x=x||{};
  const R=x.max||300,wh=rayWorld(o,d,R);let best=wh?wh.t:R,hb=null,head=false,holo=null,htur=null,hveh=null,hhost=null;if(!P.titan)headMul*=1+.25*perk('head');if(dailyTwist()==='head')headMul*=2;
  if(x.pierce>1){
    const hits=[];
    for(const b of bots){if(!b.alive||b.phT>0||(modeOf().team&&b.team===0))continue;const tb=rayBox(o,d,bodyBox(b),best),th=rayBox(o,d,headBox(b),best);if(th>=0&&(tb<0||th<=tb))hits.push({t:th,kind:'bot',ref:b,head:true});else if(tb>=0)hits.push({t:tb,kind:'bot',ref:b,head:false})}
    if(PAYLOAD.on&&P.team!==PAYLOAD.def)for(const tur of PAYLOAD.turrets){if(!tur.alive)continue;const t=rayBox(o,d,turretBox(tur),best);if(t>=0)hits.push({t,kind:'tur',ref:tur,head:false})}
    for(const v of VEHICLES){if(!v.alive||v===P.veh)continue;const t=rayBox(o,d,vehBox(v),best);if(t>=0)hits.push({t,kind:'veh',ref:v,head:false})}
    for(const ho of HOSTILES){if(!ho.alive)continue;const tb=rayBox(o,d,hostileBodyBox(ho),best),th=rayBox(o,d,hostileHeadBox(ho),best);if(th>=0&&(tb<0||th<=tb))hits.push({t:th,kind:'host',ref:ho,head:true});else if(tb>=0)hits.push({t:tb,kind:'host',ref:ho,head:false})}
    for(const h of holos)if(h.by&&h.alive&&isFoe(h.by)){const t=rayBox(o,d,bodyBox(h),best);if(t>=0)hits.push({t,kind:'holo',ref:h,head:false})}
    hits.sort((a,b)=>a.t-b.t);
    const struck=hits.slice(0,x.pierce);
    const endT=struck.length>=x.pierce?struck[struck.length-1].t:best;
    const e=[o[0]+d[0]*endT,o[1]+d[1]*endT,o[2]+d[2]*endT];
    tracer(mz,e,x.col||0x9cf8ff);
    if(x.rail){spawnArc(mz,e,0x48f2ff,.22,.06);spawnArc(mz,e,0xffffff,.14,.02)}
    for(const h of struck){
      const hp=[o[0]+d[0]*h.t,o[1]+d[1]*h.t,o[2]+d[2]*h.t];
      if(h.kind==='holo'){h.ref.alive=false;hitmark(false);burst(hp,0x7ae8ff,5,3.5,.28)}
      else if(h.kind==='tur'){damageTurret(h.ref,dmg*(P.dmgMul||1),'p');spawnImpact(hp,null,d,true)}
      else if(h.kind==='veh'){damageVehicle(h.ref,(x.t||dmg)*(P.dmgMul||1),'p');spawnImpact(hp,null,d,true)}
      else if(h.kind==='host'){damageHostile(h.ref,dmg*(h.head?headMul:1)*(P.dmgMul||1),'p',h.head,wname);burst(hp,0x7ae8ff,7,4.5,.32);burst(hp,h.ref.col,4,3,.3)}
      else if(h.kind==='bot'){
        const wk=RD.boss===h.ref&&rdWeak(o,d,h.t,h.ref);
        const hitDmg=dmg*(h.head&&!wk?headMul:1)*(P.dmgMul||1)*(wk?wk.mul:1);
        const hitTdmg=x.t?x.t*(h.head?1.5*(dailyTwist()==='head'?2:1):1):hitDmg*.5*titMul('p');
        damageBot(h.ref,hitDmg,'p',h.head,wname,undefined,hitTdmg);
        burst(hp,0x7ae8ff,7,4.5,.32);
        if(h.ref.tit)spawnImpact(hp,null,d,true);else burst(hp,h.ref.col,4,3,.3);
      }
    }
    if(struck.length<x.pierce&&wh){spawnImpact(e,wh.b,d,false);burst(e,0x48f2ff,6,4,.28)}
    return;
  }
  for(const b of bots){if(!b.alive||b.phT>0)continue;let t=rayBox(o,d,bodyBox(b),best);if(t>=0&&t<best){best=t;hb=b;head=false}t=rayBox(o,d,headBox(b),best);if(t>=0&&t<best){best=t;hb=b;head=true}}
  if(PAYLOAD.on&&P.team!==PAYLOAD.def)for(const tur of PAYLOAD.turrets){if(!tur.alive)continue;const t=rayBox(o,d,turretBox(tur),best);if(t>=0&&t<best){best=t;htur=tur;hb=null;head=false}}
  for(const v of VEHICLES){if(!v.alive||v===P.veh)continue;const t=rayBox(o,d,vehBox(v),best);if(t>=0&&t<best){best=t;hveh=v;hb=null;htur=null;head=false}}
  for(const ho of HOSTILES){if(!ho.alive)continue;let t=rayBox(o,d,hostileBodyBox(ho),best);if(t>=0&&t<best){best=t;hhost=ho;hb=null;htur=null;hveh=null;head=false}t=rayBox(o,d,hostileHeadBox(ho),best);if(t>=0&&t<best){best=t;hhost=ho;hb=null;htur=null;hveh=null;head=true}}
  const wk=RD.boss&&rdWeak(o,d,best,hb);if(wk){best=wk.t;hb=wk.b;htur=hveh=hhost=null;head=false} // Warden back vents
  const e=[o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best];
  for(const h of holos)if(h.by&&h.alive&&isFoe(h.by)){const t=rayBox(o,d,bodyBox(h),best);if(t>=0&&t<best){holo=h;hb=null;htur=null;hveh=null;hhost=null}}
  if(x.fall0&&best>x.fall0){const f=clamp((best-x.fall0)/Math.max(1,(x.fall1||x.fall0*2)-x.fall0),0,1);dmg*=1-f*(1-(x.fallMin||.2))}
  if(x.flame){spawnFlameJet(mz,e,best,x.max)}
  else if(x.lightning){spawnArc(mz,e,0x8cf4ff,.16,.22);spawnArc(mz,e,0xffffff,.1,.08)}
  else if(x.ice){tracer(mz,e,0x8ef4ff)}
  else{tracer(mz,e,x.col);if(x.energy)spawnArc(mz,e,0x88f8ff,.1,.05)}
  if(holo){holo.alive=false;hitmark(false);return}
  if(htur){damageTurret(htur,dmg*(P.dmgMul||1),'p');return}
  if(hveh){damageVehicle(hveh,(x.t||dmg)*(P.dmgMul||1),'p');spawnImpact(e,null,d,true);return}
  if(hhost){
    const hitDmg=dmg*(head?headMul:1)*(P.dmgMul||1);
    damageHostile(hhost,hitDmg,'p',head,wname);
    if(x.flame&&hhost.alive)igniteTarget('p',hhost,1.8,6,16,wname);
    if(x.ice&&hhost.alive){chillTarget(hhost,2.4,.14);burst(e,0x88f4ff,5,3.2,.32)}
    if(x.lightning)burst(e,0x88f4ff,6,4.2,.26);
    burst(e,hhost.col,4,3,.3);return;
  }
  if(hb){
    const hitDmg=dmg*(head?headMul:1)*(P.dmgMul||1)*(wk?wk.mul:1);
    const hitTdmg=x.t?x.t*(head?1.5*(dailyTwist()==='head'?2:1):1):hitDmg*.5*titMul('p');
    damageBot(hb,hitDmg,'p',head,wname,undefined,hitTdmg);
    if(x.flame&&hb.alive)igniteTarget('p',hb,1.8,6,16,wname);
    if(x.ice&&hb.alive){chillTarget(hb,2.4,.14);burst(e,0x88f4ff,5,3.2,.32)}
    if(x.lightning){
      burst(e,0x88f4ff,6,4.2,.26);
      const hitSet=new Set([hb]);let from=e;
      const muls=[.55,.35];
      for(let c=0;c<muls.length;c++){
        let next=null,nd=10;
        for(const nb of foesOf('p')){
          if(hitSet.has(nb))continue;
          const np=[nb.p[0],nb.p[1]+(nb.tit?2.6:1.1),nb.p[2]];
          const dd=hyp(np[0]-from[0],np[1]-from[1],np[2]-from[2]);
          if(dd<nd&&los(from,np)){nd=dd;next={b:nb,p:np}}
        }
        if(!next)break;
        hitSet.add(next.b);
        spawnArc(from,next.p,0x8cf4ff,.2,.28);burst(next.p,0x88f4ff,4,3.2,.24);
        const cdmg=dmg*muls[c]*(P.dmgMul||1);
        damageBot(next.b,cdmg,'p',false,wname,rdOn()?'chain':undefined,(x.t?x.t*muls[c]:cdmg*.5*titMul('p')));
        from=next.p;
      }
    }
    if(hb.tit)spawnImpact(e,null,d,true);else burst(e,hb.col,4,3,.3)
    if(x.laser)burst(e,0xff4868,3,3,.18);
  }else if(wh){spawnImpact(e,wh.b,d,false);if(x.energy||x.lightning||x.ice||x.laser)burst(e,x.laser?0xff4868:x.ice?0x88f4ff:0x48f2ff,4,3,.22)}
}
function spreadDir(base,s){const right=new V3(1,0,0).applyQuaternion(camera.quaternion),up=new V3(0,1,0).applyQuaternion(camera.quaternion);const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*s;const d=new V3(...base).addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r).normalize();return [d.x,d.y,d.z]}
const adsScale=(w,a)=>w.spread>0?(w.spread*(1-a)+w.ads*a)/w.spread:1;
function patternOffset(w,idx,ads){
  const pat=w.pattern;if(!pat||!pat.length)return [0,0];
  const st=pat[Math.min(idx,pat.length-1)],ak=adsScale(w,ads||0);
  return [st[0]*w.rhoriz*ak,st[1]*w.rvert*ak];
}
function recoilDir(ox,oy){const p=clamp(P.pitch+oy,-1.55,1.55),y=P.yaw-ox,cp=Math.cos(p);return [-cp*Math.sin(y),Math.sin(p),-cp*Math.cos(y)]}
function curSpread(){if(P.titan)return tcls().gun.spread;const w=WEAP[P.wi];const hs=hyp(P.v[0],P.v[2]);const a=P.ads;let s=w.spread*(1-a)+w.ads*a;s+=hs*.0012*(1-a*.6);if(!P.ground)s+=.012;return s}
let flashT=0,flashTR=0,flashTL=0;
function fire(){
  if(P.dead||P.phT>0||!P.inMatch||P.rodeo||P.veh)return;
  if(frozen())return;
  if(P.titan){titanFire();return}
  const w=WEAP[P.wi];if(!w)return;
  if(w.melee){melee(w.meleeIdx,P.wi);return}
  if(w.gauntlet){castGauntlet(0);return}
  if(P.reloadT>0)return;
  if(w.spinUp&&P.spin<1)return;
  if(w.energy){if(P.overheat[P.wi]||P.ammo[P.wi]>=w.heat){SFX.empty();P.fireCD=.2;return}}
  else if(w.heat&&(P.overheat[P.wi]||P.heat[P.wi]>=w.heat)){SFX.empty();P.fireCD=.2;return}
  else if(P.ammo[P.wi]<=0){SFX.empty();startReload();P.fireCD=.2;return}
  const rm=Math.pow(.92,perk('rate'));
  if(w.dual){
    P.fireCD=w.rate*1.15*rm;
    if(P.ammo[P.wi]>1){P.burstQ=1;P.burstT=clamp(w.rate*.45,.07,.18)}
  }else{
    P.fireCD=w.rate*rm;
    if(w.burst){P.spray=0;P.burstQ=w.burst-1;P.burstT=.075}
  }
  shot();
}
function shot(){
  if(frozen())return;
  const w=WEAP[P.wi];if(!w||w.melee||w.gauntlet||P.reloadT>0)return;
  const now=perf();
  if(w.energy){
    if(P.overheat[P.wi]||P.ammo[P.wi]>=w.heat){P.burstQ=0;SFX.empty();return}
    P.ammo[P.wi]=Math.min(w.heat,(P.ammo[P.wi]||0)+1);P.heatT[P.wi]=now;
    if(P.ammo[P.wi]>=w.heat){P.overheat[P.wi]=true;SFX.overheat()}
  }else{
    if(w.heat&&(P.overheat[P.wi]||P.heat[P.wi]>=w.heat)){P.burstQ=0;SFX.empty();return}
    if(P.ammo[P.wi]<=0){P.burstQ=0;startReload();return}
    P.ammo[P.wi]--;
    if(w.heat){
      P.heat[P.wi]=Math.min(w.heat,(P.heat[P.wi]||0)+1);P.heatT[P.wi]=now;
      if(P.heat[P.wi]>=w.heat){P.overheat[P.wi]=true;SFX.overheat()}
    }
  }
  if(!w.burst&&P.spray>0&&now-P.sprayT>.35)P.spray=0;
  const mul=P.dmgMul,mm=rdOn()?rdMetro(w):1;if(mm>1)P.dmgMul*=mm; // Iron Metronome, for this shot only
  const side=w.dual?(P.dualSide||1):0;if(w.dual)P.dualSide=-side;
  const [ox0,oy]=patternOffset(w,P.spray,P.ads),ox=w.dual?ox0*side:ox0,hasPat=!!(w.pattern&&w.pattern.length),ak=adsScale(w,P.ads);
  P.spray++;P.sprayT=now;
  const o=eyePos(),base=recoilDir(ox,oy),s=curSpread(),mz=muzzleWorld(side);
  const send=s=>{
    if(w.rd){rdFire(w,o,spreadDir(base,s),mz);return}
    if(w.proj)launch(w.proj,'p',[o[0]+base[0]*.7,o[1]+base[1]*.7-.08,o[2]+base[2]*.7],spreadDir(base,s),{dmg:w.dmg*(P.dmgMul||1),t:(w.tdmg||w.dmg)*w.dmg/ARCH[w.arch].dmg*(P.dmgMul||1),head:w.head,name:w.name});
    else if(w.rail){P.spin=0;shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,{rail:1,pierce:w.pierce||2,max:w.maxR||350,t:w.tdmg})}
    else if(w.flame)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,{flame:1,max:w.maxR||13,t:w.tdmg});
    else if(w.lightning)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,{lightning:1,max:w.maxR||38,t:w.tdmg});
    else if(w.ice)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,{ice:1,max:w.maxR||34});
    else if(w.laser)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,{col:0xff385c,laser:1,max:w.maxR||90,t:w.tdmg});
    else if(w.energy)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,{col:0x48f2ff,energy:1});
    else for(let i=0;i<w.pellets;i++)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz,w.fall0?{fall0:w.fall0,fall1:w.fall1,fallMin:w.fallMin,t:w.tdmg}:w.tdmg?{t:w.tdmg}:undefined);
  };
  send(s);
  if(rdOn()&&rdSplit())send(s+.04); // Split Chamber, before Twin-Tap's discount
  if(w.trait==='twin'){P.dmgMul*=.4;send(s+.025)} // Rift Descent Twin-Tap: a free, weaker second round
  if(mm>1||w.trait==='twin')P.dmgMul=mul; // the split round keeps this shot's multipliers
  if(hasPat){
    const jv=rnd(-.12,.12)*w.rvert*ak,jh=rnd(-.1,.1)*Math.abs(w.rhoriz)*ak;
    P.kick=oy>0?Math.max(0,oy+jv):Math.max(P.kick,w.rvert*ak*.65+Math.abs(jv));
    P.kickX=ox+jh;
  }else{P.kick+=w.kick;P.kickX=w.dual?side*w.rhoriz*.5:0}
  (w.quiet?SFX.supp:SFX[w.sfx])();
  const hasFlash=!w.rd&&!(w.proj&&w.proj!=='bazooka'&&w.proj!=='grenade')&&!w.flame;
  flashT=hasFlash&&!w.dual?.05:0;vmKick=1;
  if(w.dual){if(side>0){vmKickR=1;flashTR=hasFlash?.05:0}else{vmKickL=1;flashTL=hasFlash?.05:0}}
  if(hasFlash){
    if(w.dual){
      const ug=guns[P.wi]&&guns[P.wi].userData,sub=ug&&(side>0?ug.rGun:ug.lGun);
      if(sub)applyWeaponFlash(sub,w);
      spawnMuzzleFlash(mz,muzzleKindOf(w),base);
    }else if(w.energy||w.lightning||w.ice||w.rail){
      const f=guns[P.wi]&&guns[P.wi].userData&&guns[P.wi].userData.flash;
      if(f){f.material=muzzleFlashMat(w.laser?'titan_flame':'titan_rail');f.scale.setScalar(w.rail?1.55:w.lightning?1.35:w.laser?.9:1.15)}
      spawnMuzzleFlash(mz,w.laser?'titan_flame':'titan_rail',base);
    }else{applyWeaponFlash(guns[P.wi],w);spawnMuzzleFlash(mz,muzzleKindOf(w),base)}
  }
  if(!w.energy&&!w.rd)ejectCasing(w);
  if(!w.energy&&P.ammo[P.wi]<=0)startReload();
}
function startReload(){const w=WEAP[P.wi];if(P.titan||!w||w.energy||w.melee||w.gauntlet||P.reloadT>0||P.ammo[P.wi]>=w.mag||P.res[P.wi]<=0)return;P.spray=0;P.reloadT=w.rel*Math.pow(.85,perk('load'));SFX.reload()}
function castGauntlet(btn){
  if(P.dead||P.phT>0||!P.inMatch||P.rodeo||P.titan||frozen())return;
  const w=WEAP[P.wi];if(!w||!w.gauntlet)return;
  const G=GAUNTLETS[w.gauntletIdx]||GAUNTLETS[0];
  if(!P.gCD)P.gCD=[0,0,0];if(!P.gAnim)P.gAnim=[0,0,0];
  if(P.gCD[btn]>0)return;
  const rMul=Math.pow(.92,perk('rate')),cMul=Math.pow(.88,perk('cd')),dm=P.dmgMul||1;
  const o=eyePos(),d=viewDir(),rgt=new V3(1,0,0).applyQuaternion(camera.quaternion);
  if(btn===0){
    const F=G.fire;P.gCD[0]=F.cd*rMul;P.gAnim[0]=.28;
    const sp=[o[0]+d[0]*.72-rgt.x*.24,o[1]+d[1]*.72-.14,o[2]+d[2]*.72-rgt.z*.24];
    launch('firebolt','p',sp,d,{dmg:F.dmg*dm,t:F.tdmg*dm,head:1.35,name:F.n});
    burst(sp,0xff7a28,6,3.5,.28);spawnFlame(sp,.72,1.6);SFX.firebolt();
  }else if(btn===1){
    const I=G.frost;P.gCD[1]=I.cd*rMul;P.gAnim[1]=.32;
    const sp=[o[0]+d[0]*.72+rgt.x*.24,o[1]+d[1]*.72-.14,o[2]+d[2]*.72+rgt.z*.24];
    launch('frostbolt','p',sp,d,{dmg:I.dmg*dm,t:I.tdmg*dm,head:1.3,name:I.n});
    burst(sp,0x7ae8ff,7,3.5,.32);SFX.frostbolt();
  }else if(btn===2){
    const U=G.surge;P.gCD[2]=U.cd*cMul;P.gAnim[2]=.45;
    const c=[P.p[0],P.p[1]+1.1,P.p[2]];
    spawnShockRing(c,0xff8a30,U.r,.38);spawnShockRing([c[0],c[1]+.15,c[2]],0x70e8ff,U.r*.92,.44);
    burst(c,0xffa040,10,7,.42);burst(c,0x7ae8ff,10,7,.42);
    SFX.surge();P.shake=Math.max(P.shake,.22);
    for(const b of foesOf('p')){
      const dist=bdist(b,c);if(dist>=U.r)continue;
      const fi=FIRES.findIndex(f=>f.ref===b),burn=fi>=0,chill=b.slowT>0;
      const k=1-dist/U.r*.45;let dmg=U.dmg*k*dm,tdmg=U.tdmg*k*dm;
      if(burn||chill){
        const both=burn&&chill;
        dmg+=(both?52:34)*dm;tdmg+=(both?180:120)*dm;
        if(!b.boss)b.stun=Math.max(b.stun||0,both?1.1:.75);
        if(burn)FIRES.splice(fi,1);if(chill)b.slowT=0;
        burst([b.p[0],b.p[1]+1.2,b.p[2]],both?0xffffff:0xd89aff,10,6,.45);
        spawnShockRing([b.p[0],b.p[1]+.6,b.p[2]],both?0xffffff:0xd89aff,3.2,.3);
      }
      if(!b.boss&&!b.tit){const dx=b.p[0]-P.p[0],dz=b.p[2]-P.p[2],L=hyp(dx,dz)||1;b.v[0]+=dx/L*U.push*k;b.v[2]+=dz/L*U.push*k;b.v[1]=Math.max(b.v[1],4.5*k);b.ground=false}
      damageBot(b,dmg,'p',false,U.n,undefined,tdmg*titMul('p'));
    }
    for(const ho of HOSTILES){
      if(!ho.alive)continue;
      const dist=hyp(ho.p[0]-c[0],ho.p[1]+ho.h*.55-c[1],ho.p[2]-c[2]);if(dist>=U.r)continue;
      const k=1-dist/U.r*.45,pm=ho.spec.heavy?.35:1,dx=ho.p[0]-P.p[0],dz=ho.p[2]-P.p[2],L=hyp(dx,dz)||1;
      ho.v[0]+=dx/L*U.push*k*pm;ho.v[2]+=dz/L*U.push*k*pm;if(!ho.spec.fly){ho.v[1]=Math.max(ho.v[1],4.5*k*pm);ho.ground=false}ho.stun=Math.max(ho.stun||0,.6*pm);
      damageHostile(ho,U.dmg*k*dm,'p',false,U.n);
    }
  }
}
function melee(idx,slot){
  if(frozen())return;
  if(P.rodeo){ripBattery();return}
  if(rdOn()){rdParry(idx);if(RD.mel&&!P.titan){rdMelee();return}} // the parry window has its own timer; the swing below still happens
  if(P.dead||!P.inMatch||P.phT>0||P.melCD>0)return;
  const mi=idx!==undefined?(MELEES[idx]?idx:0):(S.melee|0);
  const M=P.titan?{...FIST,...tcls().fist}:MELEES[mi]||MELEES[0];if(!P.titan){P.melIdx=MELEES[mi]?mi:0;P.melSlot=slot>=0?slot:-1}if(coreOn(3)){M.rate*=.5;M.dmg*=1.7;M.t*=1.7;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);launch('wave','p',[P.p[0]-s*2,P.p[1],P.p[2]-c*2],[-s,0,-c])}if(coreOn(5)){M.rate*=.65;M.dmg*=1.4;M.t*=1.4}P.melCD=M.rate;P.melT=P.melS=M.swing;P.fireCD=Math.max(P.fireCD,M.swing);P.burstQ=0;SFX.swing();
  const o=eyePos(),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(M.lunge&&!P.titan){P.v[0]+=fx*M.lunge;P.v[2]+=fz*M.lunge}
  const near=bots.filter(b=>b.alive&&!(modeOf().team&&b.team===0)).map(b=>{const dx=b.p[0]-P.p[0],dz=b.p[2]-P.p[2];return {b,dx,dz,d:hyp(dx,dz)||.01}})
    .filter(t=>t.d<M.range+t.b.r&&Math.abs(t.b.p[1]-P.p[1])<(P.titan?7:2.4)&&(t.d<.8||(t.dx*fx+t.dz*fz)/t.d>(M.arc!==undefined?M.arc:.55))&&los(o,tCenter({kind:'b',ref:t.b}))).sort((a,b)=>a.d-b.d).slice(0,M.hits);
  for(const {b,dx,dz,d} of near){const back=(dx*-Math.sin(b.yaw)+dz*-Math.cos(b.yaw))/d>.5;
    if(!b.boss&&!b.tit){b.v[0]+=dx/d*M.push;b.v[2]+=dz/d*M.push;if(M.push>8){b.v[1]=5;b.stun=M.stun||.5}}
    burst([b.p[0],b.p[1]+1.2,b.p[2]],b.col,6,4,.4);
    if(b.tit&&P.titan&&b.tit.hp<b.tit.max*.25&&!(b.shT>0)){explosion([b.p[0],b.p[1]+3,b.p[2]],8);SFX.boom();award('tkill');award('term');damageBot(b,9999,'p',false,M.n,'kill');continue}
    const mul=(back?2:1)*(P.dmgMul||1)*(P.titan?1:pcls().mel||1),hit=M.dmg*mul;damageBot(b,hit,'p',false,M.n,P.titan?undefined:back?'back':'melee',P.titan?M.t:(M.tdmg?M.tdmg*mul:hit*.8)*titMul('p'))}
  if(near.length){SFX.cut();P.shake=Math.max(P.shake,.12)}else if(P.ground&&!P.titan){P.v[0]+=fx*3;P.v[2]+=fz*3}
  if(PAYLOAD.on&&P.team!==PAYLOAD.def){for(const tur of PAYLOAD.turrets){if(!tur.alive)continue;const dx=tur.p[0]-P.p[0],dz=tur.p[2]-P.p[2],d=hyp(dx,dz)||.01;if(d<M.range+.9&&Math.abs(tur.p[1]-P.p[1])<(P.titan?7:2.4)&&(d<.9||(dx*fx+dz*fz)/d>.45)){damageTurret(tur,M.dmg*(P.dmgMul||1),'p');SFX.cut()}}}
  for(const ho of HOSTILES){if(!ho.alive)continue;const dx=ho.p[0]-P.p[0],dz=ho.p[2]-P.p[2],d=hyp(dx,dz)||.01;if(d<M.range+ho.r+.3&&Math.abs(ho.p[1]-P.p[1])<(P.titan?7:2.4)&&(d<1.1||(dx*fx+dz*fz)/d>(M.arc!==undefined?M.arc:.5))&&los(o,[ho.p[0],ho.p[1]+ho.h*.55,ho.p[2]])){const pm=ho.spec.heavy?.3:1;ho.v[0]+=dx/d*M.push*pm;ho.v[2]+=dz/d*M.push*pm;if(M.push>8){if(!ho.spec.fly)ho.v[1]=4.5*pm;ho.stun=(M.stun||.5)*pm}burst([ho.p[0],ho.p[1]+ho.h*.55,ho.p[2]],ho.col,6,4,.4);damageHostile(ho,M.dmg*(P.dmgMul||1)*(P.titan?1:pcls().mel||1),'p',false,M.n,P.titan?undefined:'melee');SFX.cut()}}
}
function switchWeapon(i){if(P.titan||i===P.wi||i<0||i>=WEAP.length)return;const prev=WEAP[P.wi],next=WEAP[i];P.wi=i;P.reloadT=0;P.burstQ=0;P.spray=0;P.kick=0;P.kickX=0;P.spin=0;P.dualSide=1;if(next&&(next.melee||next.gauntlet))P.ads=0;P.fireCD=Math.max(.25,(prev&&prev.swapT)||0,(next&&next.swapT)||0);vmSwap=1}

