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
  if(b.tit&&tag!=='kill'){hitTitan(b,dmg,att,head,tdmg,tag);return}if(tag==='kill')clearBotTitan(b);else if(b.phT>0)return;b.hp-=dmg;
  const ap=att==='p'?P.p:att&&att.p?att.p:null;let dfx=0,dfz=1;
  if(ap){const dx=b.p[0]-ap[0],dz=b.p[2]-ap[2],L=hyp(dx,dz)||1,sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);dfx=(dx*cy-dz*sy)/L;dfz=(dx*sy+dz*cy)/L}
  if(tag!=='auto'){b.flinchT=1;b.hitFx=dfx;b.hitFz=dfz}
  if(att==='p'){if(tag!=='auto')hitmark(head);if(['loot','ext','br'].includes(modeOf().id))dnum([b.p[0],b.p[1]+2.3*(b.sc||1),b.p[2]],dmg,head);P.meter=Math.min(100,P.meter+dmg*.025);coreGain(dmg*.04)}
  if(att&&att!=='p'&&att.alive&&!b.target){b.target={kind:'b',ref:att};b.react=.25}
  if(att==='p'&&!b.target&&!(b.blind>0)){b.target={kind:'p',ref:P};b.react=.3}
  if(b.hp<=0){
    b.alive=false;b.dyingT=.5;b.deathVar=(Math.random()*3)|0;b.deathFx=dfx;b.deathFz=dfz;b.respawnT=b.respT||3.5;if(att==='p'||['ext','br'].includes(modeOf().id))botDrop(b);if(att==='p'&&head)P.heads++;b.deaths++;burst([b.p[0],b.p[1]+1.2,b.p[2]],b.col,14,5,.8);
    const an=att==='p'?'You':att?att.name:'World';
    const ic=att==='p'?playerIcon(wname,tag):att?botIcon(att):'storm';killFeed(an,ic,b.name,head,wname);
    if(att==='p'){if(!P.titan&&WEAP[P.wi]&&wname===WEAP[P.wi].name){const it=LO[P.wi]&&LO[P.wi].item;if(it&&it.tr&&it.u>0)it.k++}if(modeOf().id==='tdm')teamScore[0]++;
      if(modeOf().id==='gun'&&WEAP[0]&&wname===WEAP[0].name){P.gg++;if(P.gg<GUNLADDER.length){applyLoadout();setTimeout(()=>{if(state==='play'&&modeOf().id==='gun'&&WEAP[0])banner('Gun '+(P.gg+1)+' of '+GUNLADDER.length+': '+WEAP[0].name)},700)}}
      P.kills++;P.meter=Math.min(100,P.meter+12);SFX.kill();onPlayerKill(b,head,ic,tag==='melee'||tag==='back'?tag:undefined)}
    else if(att){firstBlood=false;att.kills++;if(modeOf().id==='tdm'&&att.team>=0)teamScore[att.team]++}
    checkEnd();
  }
}
function damagePlayer(dmg,src,tdmg){
  if(!P.inMatch||P.dead||P.phT>0||P.prot>0)return;
  // Saber and riot shield stop what comes from the front during a swing.
  if(!P.titan&&P.melT>0&&src&&src.p&&(MELEES[S.melee]||MELEES[0]).parry){const dx=src.p[0]-P.p[0],dz=src.p[2]-P.p[2],L=hyp(dx,dz)||1;if((-dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw))/L>.3){tone(1600,900,.08,.14,'triangle');return}}
  if(P.titan){if(P.shT>0){tone(900,1200,.05,.06,'sine');return}TITAN.hp-=tdmg!==undefined?tdmg:dmg*2.4;if(TITAN.hp<=0)titanDestroyed();}
  else{P.hp-=dmg*(pcls().arm||1)*Math.pow(.92,perk('arm'))*(BOMB.on&&P.vest?.7:1);P.lastHurt=perf();SFX.hurt();$('hurt').style.opacity=clamp((100-P.hp)/100+.25,0,.9);if(P.hp<=0){playerDie(src);}}
  if(src){const dx=src.p[0]-P.p[0],dz=src.p[2]-P.p[2];const fx=dx*-Math.sin(P.yaw)+dz*-Math.cos(P.yaw),rx=dx*Math.cos(P.yaw)+dz*-Math.sin(P.yaw);const th=Math.atan2(rx,fx);const i=document.createElement('i');i.style.transform=`rotate(${th}rad)`;$('dmg').appendChild(i);setTimeout(()=>i.remove(),1200)}
}
function playerDie(src){
  P.dead=true;P.prim=null;P.vest=false;P.kit=0;P.rodeo=null;P.deathT=3;P.deaths++;P.hp=0;releaseGrapple();P.wr=null;
  if(src&&src.kills!==undefined){src.kills++;if(modeOf().id==='tdm'&&src.team>=0)teamScore[src.team]++}
  killFeed(src?src.name:'World',src&&src.kind?botIcon(src):'storm','You',false);P.life=0;P.streak=0;P.nem=src||null;firstBlood=false;
  {const mo=modeOf(),fin=()=>{P.endT=1.3};
   if(mo.id==='loot'){P.lives--;if(P.lives<=0){P.result='lose';fin()}}
   else if(mo.id==='br'){P.result='lose';P.place=bots.filter(b=>b.alive).length+1;fin()}
   else if(mo.id==='ext'){P.result='lose';fin()}}
  $('deadby').textContent='by '+(src?src.name:modeOf().id==='br'?'the storm':'the arena');$('dead').style.display='block';
  checkEnd();
}
function respawnPlayer(){
  P.p=pickSpawn();P.v=[0,0,0];P.hp=100;P.dead=false;P.prot=1.5;P.ammo=WEAP.map(w=>w.mag);P.res=WEAP.map(startRes);P.melT=P.melCD=0;P.blind=0;P.silT=0;P.rodeo=null;P.shT=0;P.reloadT=0;P.slide=0;P.wr=null;P.dj=true;P.phT=0;P.stimT=0;
  let best=0,bd=-1;for(const b of bots){if(!b.alive)continue}
  const cx=-P.p[0],cz=-P.p[2];P.yaw=Math.atan2(-cx,-cz);P.pitch=0;
  $('dead').style.display='none';$('dead').classList.remove('spec');$('hurt').style.opacity=0;
}
function viewDir(){const v=new V3(0,0,-1).applyQuaternion(camera.quaternion);return [v.x,v.y,v.z]}
function eyePos(){return [P.p[0],P.p[1]+P.eye,P.p[2]]}
function muzzleWorld(){const v=camera.localToWorld(P.titan?new V3(.9,-.8,-1.8):new V3(.22,-.2,-.9));return [v.x,v.y,v.z]}
// x.t = damage to Titans, x.max = range, x.flame = fire instead of a tracer.
function shootRay(o,d,dmg,headMul,wname,mz,x){x=x||{};
  const R=x.max||300,wh=rayWorld(o,d,R);let best=wh?wh.t:R,hb=null,head=false,holo=null;if(!P.titan)headMul*=1+.25*perk('head');
  for(const b of bots){if(!b.alive||b.phT>0)continue;let t=rayBox(o,d,bodyBox(b),best);if(t>=0&&t<best){best=t;hb=b;head=false}t=rayBox(o,d,headBox(b),best);if(t>=0&&t<best){best=t;hb=b;head=true}}
  const e=[o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best];
  for(const h of holos)if(h.by&&h.alive&&isFoe(h.by)){const t=rayBox(o,d,bodyBox(h),best);if(t>=0&&t<best){holo=h;hb=null}}
  if(x.flame){spawnFlameJet(mz,e,best,x.max)}else tracer(mz,e);
  if(holo){holo.alive=false;hitmark(false);return}
  if(hb){damageBot(hb,dmg*(head?headMul:1)*(P.dmgMul||1),'p',head,wname,undefined,x.t?x.t*(head?1.5:1):dmg*(head?headMul:1)*.5*titMul('p')*(P.dmgMul||1));if(hb.tit)spawnImpact(e,null,d,true);else burst(e,hb.col,4,3,.3)}else if(wh)spawnImpact(e,wh.b,d,false);
}
function spreadDir(base,s){const right=new V3(1,0,0).applyQuaternion(camera.quaternion),up=new V3(0,1,0).applyQuaternion(camera.quaternion);const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*s;const d=new V3(...base).addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r).normalize();return [d.x,d.y,d.z]}
function curSpread(){if(P.titan)return tcls().gun.spread;const w=WEAP[P.wi];const hs=hyp(P.v[0],P.v[2]);const a=P.ads;let s=w.spread*(1-a)+w.ads*a;s+=hs*.0012*(1-a*.6);if(!P.ground)s+=.012;return s}
let flashT=0;
function fire(){
  if(P.dead||P.phT>0||!P.inMatch||P.rodeo)return;
  if(frozen())return;
  if(P.titan){titanFire();return}
  const w=WEAP[P.wi];
  if(P.reloadT>0)return;
  if(P.ammo[P.wi]<=0){SFX.empty();startReload();P.fireCD=.2;return}
  P.fireCD=w.rate*Math.pow(.92,perk('rate'));
  if(w.burst){P.burstQ=w.burst-1;P.burstT=.075}
  shot();
}
function shot(){
  const w=WEAP[P.wi];if(!w||P.reloadT>0)return;if(P.ammo[P.wi]<=0){P.burstQ=0;startReload();return}
  P.ammo[P.wi]--;
  const o=eyePos(),base=viewDir(),s=curSpread(),mz=muzzleWorld();
  if(w.proj)launch(w.proj,'p',[o[0]+base[0]*.7,o[1]+base[1]*.7-.08,o[2]+base[2]*.7],spreadDir(base,s),{dmg:w.dmg*(P.dmgMul||1),t:w.tdmg*w.dmg/ARCH[w.arch].dmg*(P.dmgMul||1),head:w.head,name:w.name});
  else for(let i=0;i<w.pellets;i++)shootRay(o,spreadDir(base,s),w.dmg,w.head,w.name,mz);
  P.kick+=w.kick;(w.quiet?SFX.supp:SFX[w.sfx])();flashT=w.proj&&w.proj!=='bazooka'?0:.05;vmKick=1;
  if(flashT>0){applyWeaponFlash(guns[P.wi],w);spawnMuzzleFlash(mz,muzzleKindOf(w),base)}
  ejectCasing(w);
  if(P.ammo[P.wi]<=0)startReload();
}
function startReload(){const w=WEAP[P.wi];if(P.titan||P.reloadT>0||P.ammo[P.wi]>=w.mag||P.res[P.wi]<=0)return;P.reloadT=w.rel*Math.pow(.85,perk('load'));SFX.reload()}
function melee(){
  if(frozen())return;
  if(P.rodeo){ripBattery();return}
  if(P.dead||!P.inMatch||P.phT>0||P.melCD>0)return;
  const M=P.titan?{...FIST,...tcls().fist}:MELEES[S.melee]||MELEES[0];if(coreOn(3)){M.rate*=.5;M.dmg*=1.7;M.t*=1.7;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);launch('wave','p',[P.p[0]-s*2,P.p[1],P.p[2]-c*2],[-s,0,-c])}P.melCD=M.rate;P.melT=P.melS=M.swing;P.fireCD=Math.max(P.fireCD,M.swing);P.burstQ=0;SFX.swing();
  const o=eyePos(),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(M.lunge&&!P.titan){P.v[0]+=fx*M.lunge;P.v[2]+=fz*M.lunge}
  const near=bots.filter(b=>b.alive&&!(modeOf().team&&b.team===0)).map(b=>{const dx=b.p[0]-P.p[0],dz=b.p[2]-P.p[2];return {b,dx,dz,d:hyp(dx,dz)||.01}})
    .filter(t=>t.d<M.range+t.b.r&&Math.abs(t.b.p[1]-P.p[1])<(P.titan?7:2.4)&&(t.d<.8||(t.dx*fx+t.dz*fz)/t.d>.55)&&los(o,tCenter({kind:'b',ref:t.b}))).sort((a,b)=>a.d-b.d).slice(0,M.hits);
  for(const {b,dx,dz,d} of near){const back=(dx*-Math.sin(b.yaw)+dz*-Math.cos(b.yaw))/d>.5;
    if(!b.boss&&!b.tit){b.v[0]+=dx/d*M.push;b.v[2]+=dz/d*M.push;if(M.push>8){b.v[1]=5;b.stun=M.stun||.5}}
    burst([b.p[0],b.p[1]+1.2,b.p[2]],b.col,6,4,.4);
    if(b.tit&&P.titan&&b.tit.hp<b.tit.max*.25&&!(b.shT>0)){explosion([b.p[0],b.p[1]+3,b.p[2]],8);SFX.boom();award('tkill');award('term');damageBot(b,9999,'p',false,M.n,'kill');continue}
    const hit=M.dmg*(back?2:1)*(P.dmgMul||1)*(P.titan?1:pcls().mel||1);damageBot(b,hit,'p',false,M.n,P.titan?undefined:back?'back':'melee',P.titan?M.t:hit*.8*titMul('p'))}
  if(near.length){SFX.cut();P.shake=Math.max(P.shake,.12)}else if(P.ground&&!P.titan){P.v[0]+=fx*3;P.v[2]+=fz*3}
}
function switchWeapon(i){if(P.titan||i===P.wi||i<0||i>=WEAP.length)return;P.wi=i;P.reloadT=0;P.fireCD=.25;vmSwap=1}

