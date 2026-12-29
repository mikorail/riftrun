/* ---------- Rift Descent price shrines: one in each hub. Pay health, risk or Rift Pearls for a stronger relic. Nothing is saved ---------- */
const RD_SHRINE=[-11,17],RD_CURSE_ROOMS=2,RD_HARD=.2,RD_RISKSCRAP=60;
// No curse may touch the gold tells, the floor rings or the warning arrows.
const RD_CURSES={
  frail:{n:'Frail',d:'you take 30% more damage'},
  frenzy:{n:'Frenzy',d:'enemies move 25% faster'},
  hands:{n:'Heavy hands',d:'your parry window is 35% shorter'},
};
const RD_PEARLS={
  heart:{n:'Hollow Heart',d:'Double damage, but your max health is halved',cost:2,ic:'dmg'},
  tide:{n:'Tide Pearl',d:'Dashes never run out, but each one costs 5 HP',cost:1,ic:'spd'},
  burst:{n:'Volatile Pearl',d:'Every kill explodes, and the blast can hurt you',cost:1,ic:'frag'},
};
const RD_ALTAR=new THREE.MeshLambertMaterial({color:0x4a4460,emissive:0x14101e}),RD_ALTARGEM=new THREE.MeshBasicMaterial({color:0xd9a8ff});

// pearls, curse rooms left by id, difficulty steps, health price and its biome, pearl relics held, boss phase watch
function rdShrineStart(){Object.assign(RD,{pearls:0,curse:{},risk:0,hpCut:0,cutBi:0,pearl:{},shrine:null,watch:null,paid:{}})}
rdShrineStart();
const rdCursed=id=>RD.curse[id]>0;
const rdRiskMult=()=>1+RD_HARD*RD.risk;
const rdMaxHp=(cut=RD.hpCut)=>Math.round(rdBaseHp()*(RD.om.glass?.5:1)*(RD.pearl.heart?.5:1)*(1-cut));
function rdSetMax(){P.maxHp=rdMaxHp();P.hp=Math.min(P.hp,P.maxHp)}
const rdTide=()=>RD.pearl.tide&&P.hp>5; // a dash never takes the last 5
function rdPactHud(){
  return [...(RD.hpCut?[['life',`Max health -${Math.round(RD.hpCut*100)}% this biome`]]:[]),
    ...Object.keys(RD.curse).filter(rdCursed).map(k=>['emp',`${RD_CURSES[k].n} · ${RD.curse[k]} fight${RD.curse[k]>1?'s':''}`]),
    ...(RD.risk?[['arm',`Harder enemies +${Math.round(RD.risk*RD_HARD*100)}%`]]:[]),
    ...Object.keys(RD.pearl).map(k=>[RD_PEARLS[k].ic,RD_PEARLS[k].n])].map(([ic,n])=>`<span>${uiIcon(ic,'mic')}${n}</span>`).join('');
}

/* the altar and its deals. Rolled once, kept on the hub node */
function rdShrineRoll(){
  const rand=rdGen('shrine:'+RD.room),pick=a=>a[(rand()*a.length)|0],pool=RD_RELICS.slice(),take=()=>pool.splice((rand()*pool.length)|0,1)[0];
  const risk=pick([...Object.keys(RD_CURSES),'hard']),left=Object.keys(RD_PEARLS).filter(k=>!RD.pearl[k]);
  return {used:false,deals:[{deal:'health',r:take(),cut:pick([.25,.3,.35,.4])},{deal:'risk',r:take(),risk},...(left.length?[{deal:'pearl',id:pick(left)}]:[])]};
}
function rdShrinePlace(s){
  if(s.k!=='hub')return;
  const S=s.shrine||(s.shrine=rdShrineRoll()),g=new THREE.Group(),[x,z]=RD_SHRINE;scene.add(g);
  const box={min:[x-.6,0,z-.6],max:[x+.6,1.1,z+.6],col:0x66707f,surf:''};solids.push(box);
  const altar=rdaAltar();altar.position.set(x,0,z);g.add(altar);
  const gem=new THREE.Mesh(RDT_GEO.gem,RD_ALTARGEM);gem.position.set(x,1.9,z);gem.scale.set(1,1.6,1);gem.visible=!S.used;g.add(gem);
  const tag=nameTag('SHRINE',0xd9a8ff);tag.position.set(x,3.1,z);tag.scale.set(2.4,.6,1);g.add(tag);
  RD.shrine={g,box,gem,S,sel:-1,near:false};
}
function rdShrineFree(){
  const H=RD.shrine;if(!H)return;RD.shrine=null;
  const k=solids.indexOf(H.box);if(k>=0)solids.splice(k,1);
  scene.remove(H.g);freeGeo(H.g);
}
const rdCanDeal=o=>o.deal!=='pearl'||RD.pearls>=RD_PEARLS[o.id].cost;
function rdShrinePanel(){
  const H=RD.shrine,twice=RD.om.blood?4:2;
  panel(`<h4 class="phead">Shrine · one deal${RD.pearls?` · ${RD.pearls} pearl${RD.pearls>1?'s':''}`:''}</h4>`+H.S.deals.map((o,i)=>{
    let ic,n,d,price;
    if(o.deal==='pearl'){const p=RD_PEARLS[o.id];ic=p.ic;n=p.n;d=`${p.d}. Lasts the run`;price=`${p.cost} pearl${p.cost>1?'s':''}`}
    else{ic=o.r.ic;n=`${o.r.n} ×${twice}`;d=o.r.d;
      if(o.deal==='health'){d+=`<br>Price: max health -${Math.round(o.cut*100)}% until you leave this biome`;price=`${P.maxHp-rdMaxHp(o.cut)} max HP`}
      else if(o.risk==='hard'){d+=`, plus ${RD_RISKSCRAP} scrap<br>Price: enemies +${RD_HARD*100}% health and damage for the rest of the run`;price='Risk'}
      else{const c=RD_CURSES[o.risk];d+=`, plus ${RD_RISKSCRAP} scrap<br>Price: ${c.n}, ${c.d} for ${RD_CURSE_ROOMS} fights`;price='Curse'}}
    return `<div class="prow${rdCanDeal(o)?'':' no'}"><kbd>${i+1}</kbd>${uiIcon(ic,'pic')}<span><b>${n}</b><small>${d}</small>${H.sel===i?'<small class="rdwin">Pick again to accept</small>':''}</span><small>${price}</small></div>`}).join(''));
}
// The first press marks a deal and the second takes it, so a stray jump or weapon key costs nothing.
function rdShrinePick(n){
  const H=RD.shrine,o=H&&H.S.deals[n];if(!o||RD.armT>0)return;
  if(!rdCanDeal(o)){tone(180,120,.12,.1,'square');return}
  if(H.sel!==n){H.sel=n;RD.armT=.25;tone(600,800,.08,.1,'sine');rdShrinePanel();return}
  H.S.used=true;H.gem.visible=false;RD.offer=null;panel('');
  if(o.deal==='pearl'){RD.pearls-=RD_PEARLS[o.id].cost;RD.pearl[o.id]=true;rdSetMax();banner(RD_PEARLS[o.id].n)}
  else{
    const k=rdGive(o.r.id,2);banner(`Shrine: ${o.r.n} ×${k}`);
    if(o.deal==='health'){RD.hpCut=o.cut;RD.cutBi=RD.bi;rdSetMax()}
    else{RD.scrap+=RD_RISKSCRAP;if(o.risk==='hard')RD.risk++;else RD.curse[o.risk]=RD_CURSE_ROOMS}
  }
  rdOmenHud();tone(220,880,.5,.18,'triangle');
}

// From rdRoom: the health price ends with its biome.
function rdShrineBiome(){if(RD.hpCut&&RD.cutBi!==RD.bi){RD.hpCut=0;rdSetMax()}}
// From rdCleared: curses count fights. Living through one is worth a pearl.
function rdShrineCleared(){
  for(const k in RD.curse)if(rdCursed(k)&&!--RD.curse[k]){RD.pearls++;banner(`${RD_CURSES[k].n} lifted · +1 Rift Pearl`)}
  rdOmenHud();
}
// From rdPlate, so every real hit passes here.
function rdShrineHurt(dmg){
  if(dmg>0&&RD.watch)RD.watch.hit=true;
  return rdCursed('frail')?dmg*1.3:dmg;
}
// A boss phase finished without being hit is worth a pearl, once per phase of each biome.
function rdPhaseWatch(){
  let W=RD.watch;const b=RD.boss;
  if(W&&(!W.b.alive||W.b.rd.ph!==W.ph)){
    const id=RD.bi+':'+W.ph;
    if(!W.hit&&!RD.paid[id]){RD.paid[id]=true;RD.pearls++;tone(880,1760,.4,.16,'sine');if(!W.b.alive)banner('No-hit phase · +1 Rift Pearl')}
    W=RD.watch=null;
  }
  if(!W&&b&&b.alive)RD.watch={b,ph:b.rd.ph,hit:false};
}
// Volatile Pearl: the same red ring as a volatile corpse, then it bursts.
function rdPearlDead(b){
  if(!RD.pearl.burst)return;
  const p=[b.p[0],groundAt(b.p[0],b.p[2],b.p[1]+.6,.2),b.p[2]];
  rdWarn(p,3.2,.6,()=>{rdArea([p[0],p[1]+1,p[2]],3.2,40,'Volatile Pearl',0xd9a8ff);rdBurstAt(p,3.2,12,null,0xd9a8ff)});
}
// From rdTick: the boss watch, and the altar's list while you stand at it.
function rdShrineTick(){
  rdPhaseWatch();
  const H=RD.shrine;if(!H||H.S.used)return;
  const near=RD.phase==='doors'&&hyp(P.p[0]-RD_SHRINE[0],P.p[2]-RD_SHRINE[1])<2.6&&P.p[1]<2,mine=RD.offer===H.S.deals;
  if(near&&!RD.offer){RD.offer=H.S.deals;H.sel=-1;RD.armT=.6;rdShrinePanel()}
  else if(!near&&mine){RD.offer=null;panel('')}
}
