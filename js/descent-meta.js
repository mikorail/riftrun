/* ---------- Rift Descent meta: scrap and the market, the field tonic, souls and unlocks. Only S.rd is saved (module gates: descent-modules.js) ---------- */
const RD_PRICE={relic:60,gun:90,tonic:30},RD_TONICS=2,RD_TONIC_HP=45,RD_KEEP=.3;
const RD_UNLOCKS=[
  {id:'hp',n:'+15 max health',cost:[80,180,320]},
  {id:'dash',n:'Third dash charge',cost:[260]},
  {id:'slot',n:'Third gun slot',cost:[220]},
];
const rdBaseHp=()=>120+15*(RD.up?RD.up.hp:0);

// A speedrun takes no health or dash unlocks, so times compare.
function rdMetaStart(){Object.assign(RD,{up:{...S.rd.up,...(RD.sr?{hp:0,dash:0}:{})},scrap:0,souls:0,tonic:RD_TONICS,heal:0,shield:0,settled:false,gain:0,left:0,newMods:[]})}

/* drops, once per enemy death */
function rdLoot(b){
  const elite=b.rd.elite,grunt=b.rd.type==='grunt',F=RD_FOE[b.rd.type]||{},v=rdN('vulture');
  RD.scrap+=Math.round((b.boss?220:elite?55:F.scrap||(grunt?12:20))*(1+.25*v));
  RD.souls+=b.boss?120:elite?20:F.souls||(grunt?3:6);
  if(v)RD.rush=2;
  if(b.rd.key||elite)rdKeyDrop();
}

/* souls. A win banks them all. A death banks a share and leaves the rest at this room depth, replacing any older pile. */
function rdSettle(win){
  if(!RD.on||RD.settled)return;RD.settled=true;
  rdLootReturn(); // the Magpie's hoard, before the run is counted
  if(RD.sr){if(win)rdSpeedFinish();return} // no souls and no pile: the seed is the same every time
  RD.gain=win?RD.souls:Math.floor(RD.souls*RD_KEEP);RD.left=RD.souls-RD.gain;
  S.rd.souls+=RD.gain;
  if(!win)S.rd.drop=RD.left?{n:RD.left,room:RD.depth}:null;
  saveS();
}
const rdResult=()=>RD.sr?rdSpeedResult():RD.settled?` · ${RD.gain} souls banked${RD.left?` · ${RD.left} left in room ${RD.depth+1}`:''}${RD.newMods.map(n=>` · ${n} unlocked`).join('')}`:'';
const RD_SOULMAT=new THREE.MeshBasicMaterial({color:0x9fe8ff});
// The pile from an earlier death, on a floor spot of the room at that depth.
function rdOrbPlace(s){
  // A market can be skipped, so a pile left in one also shows up at its biome's boss.
  const d=S.rd.drop;if(RD.sr||!d||d.room!==s.d&&!(s.k==='boss'&&d.room===s.d-1&&!s.done))return;
  const g=new THREE.Group(),gem=new THREE.Mesh(RDT_GEO.gem,RD_SOULMAT);gem.position.y=1.1;g.add(gem);
  const tag=nameTag(`${d.n} SOULS`,0x9fe8ff);tag.position.y=2.4;tag.scale.set(3.6,.9,1);g.add(tag);
  const p=rdSpot(false);g.position.set(p[0],0,p[2]);scene.add(g);RD.orb={g,gem};
  banner(`Room ${s.d+1} of ${RD_DEPTHS} · your souls are here`);
}
function rdOrbFree(){const o=RD.orb;if(!o)return;RD.orb=null;scene.remove(o.g);freeGeo(o.g)}
function rdOrbTick(dt){
  const o=RD.orb,d=S.rd.drop;if(!o||!d)return;
  o.gem.rotation.y+=dt*2;
  const q=o.g.position;if(hyp(P.p[0]-q.x,P.p[2]-q.z)>1.6||P.p[1]>2.5)return;
  S.rd.souls+=d.n;S.rd.drop=null;saveS();banner(`${d.n} souls reclaimed`);tone(520,1560,.5,.18,'sine');burst([q.x,1.1,q.z],0x9fe8ff,22,7,.6);rdOrbFree();
}

/* field tonic */
function rdTonic(){
  if(state!=='play'||!P.inMatch||P.dead||RD.tonic<1||RD.heal>0||P.hp>=P.maxHp)return;
  RD.tonic--;RD.heal=RD_TONIC_HP;tone(500,900,.25,.14,'sine');
}
function rdTonicTick(dt){if(RD.heal>0){const h=Math.min(RD.heal,RD_TONIC_HP*dt);RD.heal-=h;P.hp=Math.min(P.maxHp,P.hp+h)}}
// Impact Plating soaks damage first.
function rdPlate(dmg){
  dmg=rdShrineHurt(dmg);rdEventHurt(dmg);
  if(dmg>0&&rdN('ledger')&&!(RD.ledgerCd>0)){RD.ledgerCd=6;RD.leech=3;RD.ledgerHit=true}
  const a=Math.min(RD.shield,dmg);if(a>0){RD.shield-=a;tone(1100,700,.07,.08,'triangle')}return dmg-a}

/* market: stand at the counter and buy with number keys. Walking off closes the list. */
function rdShopStock(){
  const rand=rdGen('shop:'+RD.room),guns=Object.keys(RDW).filter(k=>!RDW[k].melee),els=Object.keys(RD_ELEM),pool=RD_RELICS.slice();
  return [...[0,1,2].map(()=>({shop:'relic',r:pool.splice((rand()*pool.length)|0,1)[0]})),
    {shop:'gun',id:rdDraw(rand,guns,WEAP.map(w=>w.rd),1)[0],el:els[(rand()*els.length)|0]},{shop:'tonic'}];
}
const rdCanBuy=o=>!o.sold&&RD.scrap>=RD_PRICE[o.shop]&&(o.shop!=='tonic'||RD.tonic<RD_TONICS);
function rdShopPanel(){
  panel(`<h4 class="phead">Market · ${RD.scrap} scrap</h4>`+RD.stock.map((o,i)=>{
    let ic,n,d;
    if(o.shop==='relic'){ic=o.r.ic;n=o.r.n+(RD.om.blood?' ×2':'');d=o.r.d+(rdN(o.r.id)?` · have ${rdN(o.r.id)}`:'')}
    else if(o.shop==='gun'){const W=RDW[o.id];ic=W.ic;n=`${RD_ELEM[o.el]} ${W.n}`;d=`${W.d} · ${RD_ELEM_D[o.el]} · replaces ${esc(WEAP[P.wi].name)}`}
    else{ic='life';n='Tonic refill';d=`You have ${RD.tonic} of ${RD_TONICS}`}
    return `<div class="prow${rdCanBuy(o)?'':' no'}"><kbd>${i+1}</kbd>${uiIcon(ic,'pic')}<span><b>${n}</b><small>${d}</small></span><small>${o.sold?'Sold':RD_PRICE[o.shop]}</small></div>`}).join(''));
}
function rdBuy(n){
  const o=RD.offer[n];if(!o)return;
  if(!rdCanBuy(o)){tone(180,120,.12,.1,'square');return}
  RD.scrap-=RD_PRICE[o.shop];
  if(o.shop==='tonic'){RD.tonic=RD_TONICS;tone(600,900,.15,.12,'sine')}
  else{o.sold=true;
    if(o.shop==='relic'){rdGive(o.r.id,1);banner(o.r.n);tone(500,1000,.2,.14,'triangle')}
    else{rdEquip(o.id,o.el);rdStallEmpty();
      if(o.el==='blight'&&!Object.keys(RD.strain).length){rdOfferStrain('doors');return}}}
  rdShopPanel();
}
function rdStallTick(){
  const s=RD.seq[RD.room];if(!s||s.k!=='market'||RD.phase!=='doors'||!RD.stock||RD.ev&&RD.ev.live)return;
  const [x,z]=rdRoomNow().stall,near=hyp(P.p[0]-x,P.p[2]-z)<4&&P.p[1]<2;
  if(near&&(!RD.offer||RD.offer===RD.stock&&RD.stallWi!==P.wi)){RD.offer=RD.stock;RD.stallWi=P.wi;rdShopPanel()}
  else if(!near&&RD.offer===RD.stock){RD.offer=null;panel('')}
}

/* HUD line under the health bar */
const rdPurseEl=document.createElement('div');rdPurseEl.id='rdpurse';$('vit').appendChild(rdPurseEl);
function rdPurseHud(){
  const t=`${RD.sr?rdSpeedHud():''}${rdEventHud()}<span>Scrap <b>${RD.scrap}</b></span>${RD.sr?'':`<span>Souls <b>${RD.souls}</b></span>`}${RD.keys?`<span>Key <b>${RD.keys}</b></span>`:''}${RD.pearls?`<span>Pearls <b>${RD.pearls}</b></span>`:''}${RD.shield>0?`<span>Shield <b>${Math.ceil(RD.shield)}</b></span>`:''}`;
  if(rdPurseEl.dataset.t!==t)rdPurseEl.innerHTML=rdPurseEl.dataset.t=t;
}

/* menu: the Souls and Unlocks boxes on the Play screen */
function rdMetaMenu(){
  const d=S.rd.drop;
  $('rdsouls').innerHTML=`<b>Souls · ${S.rd.souls}</b>${d?`${d.n} more wait in room ${d.room+1}. Reach them before you die again.`:'A win banks all you collect. A death banks 30% and leaves the rest where you fell.'}${S.rd.magpie?'<br>★ Rift Magpie beaten':''}`;
  $('rdunlocks').innerHTML='<b>Unlocks</b>'+RD_UNLOCKS.map(u=>{const have=S.rd.up[u.id],cost=u.cost[have],max=u.cost.length;
    // aria-disabled keeps the row reachable by keyboard and pad
    return `<button class="opt unlock" data-u="${u.id}" aria-disabled="${cost===undefined||S.rd.souls<cost}"><span>${u.n}${max>1?`<small>Rank ${have} of ${max}</small>`:''}</span><em>${cost===undefined?'Owned':cost}</em></button>`}).join('')+rdModMenu();
}
$('rdunlocks').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const u=RD_UNLOCKS.find(u=>u.id===b.dataset.u),cost=u.cost[S.rd.up[u.id]];
  if(cost===undefined||S.rd.souls<cost)return;
  S.rd.souls-=cost;S.rd.up[u.id]++;saveS();keepFocus(rdMetaMenu);
});
