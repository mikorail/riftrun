/* ---------- Rift Descent omens: optional rule changes for a better reward. They live on RD for one run and are never saved ---------- */
const RD_OMENS=[
  {id:'swarm',n:'Swarm',d:'Twice as many enemies with half health',w:'Relic doors give two picks',ic:'holo'},
  {id:'glass',n:'Glass',d:'Your max health is halved',w:'+60% damage',ic:'dmg'},
  {id:'elite',n:'Elite blood',d:'Half of all enemies are elites: bigger, double health, one trait',w:'A rare relic on each clear',ic:'arm'},
  {id:'crown',n:'Triple crown',d:'Every boss comes three times, smaller, one after another',w:'A boss relic for each one',ic:'core'},
  {id:'sky',n:'Restless sky',d:'Stand still in a fight and lightning strikes the ring',w:'+25% move and fire speed',ic:'emp'},
  {id:'blood',n:'Blood moon',d:'Enemies are faster. Kills heal you',w:'Relics count twice, heal doors give 80',ic:'life'},
  {id:'lowg',n:'Low gravity',d:'Everyone floats',w:'Extra dash charge',ic:'grav'},
];
const RD_TRAITS={swift:'Swift',brutal:'Brutal',molten:'Molten'};
const RD_CAP=14,RD_CROWN=.72,RD_SKYT=2,RD_SKYWARN=.6;
// Violet, because gold means parry.
const RD_ZAPMARK=new THREE.MeshBasicMaterial({color:0x9a7cff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}),RD_ZAP=new THREE.MeshBasicMaterial({color:0xd9ccff});
const rdOmenEl=document.createElement('div');rdOmenEl.id='rdomens';$('hud').appendChild(rdOmenEl);

const rdMaxCh=()=>(RD.om.lowg?3:2)+(RD.up?RD.up.dash:0);
const rdHaste=()=>RD.om.sky?1.25:1;
const rdEspd=E=>(RD.om.blood?1.25:1)*(rdCursed('frenzy')?1.25:1)*(E.elite==='swift'?1.35:1);
const rdGrav=()=>{if(RD.om.lowg)GRAV*=.55};
function rdOmenReset(){RD.om={};RD.queue=[];RD.picks=0;RD.eliteN=0;RD.sky={t:0,at:null,armed:false};rdOmenHud()}
function rdOmenHud(){rdOmenEl.innerHTML=[...RD_OMENS.filter(o=>RD.om[o.id]),...RD_STRAINS.filter(o=>RD.strain[o.id]),...RD_BURSTS.filter(o=>RD.burst[o.id])].map(o=>`<span>${uiIcon(o.ic,'mic')}${o.n}</span>`).join('')+rdPactHud()+(RD.mod?`<span>${uiIcon('grav','mic')}Room: ${RD_MODS[RD.mod]}</span>`:'')}

/* offer: after the first room, and on reaching the market */
function rdOfferOmens(){
  const rand=rdGen('omen:'+RD.room),pool=RD_OMENS.filter(o=>!RD.om[o.id]);
  if(!pool.length){RD.phase='doors';rdDoors();return} // nothing left to take
  RD.offer=[0,1,2].slice(0,pool.length).map(()=>({om:pool.splice((rand()*pool.length)|0,1)[0]}));RD.phase='omen';RD.armT=.6; // a late weapon-switch press must not pick one
  panel('<h4 class="phead">Take an omen?</h4>'+RD.offer.map(({om},i)=>`<div class="prow"><kbd>${i+1}</kbd>${uiIcon(om.ic,'pic')}<span><b>${om.n}</b><small>${om.d}</small><small class="rdwin">${om.w}</small></span></div>`).join('')+`<div class="prow"><kbd>${RD.offer.length+1}</kbd><span><b>Skip</b></span></div>`);
}
function rdPickOmen(n){
  if(RD.armT>0||n>RD.offer.length)return;
  const o=RD.offer[n];RD.offer=null;panel('');
  if(o)rdTakeOmen(o.om.id);
  RD.phase='doors';rdDoors();
}
function rdTakeOmen(id){
  RD.om[id]=true;rdOmenHud();
  if(id==='glass')rdSetMax();
  else if(id==='lowg'){rdGrav();RD.ch++}
  else if(id==='elite')RD.eliteN=(rdGen('elitefirst')()*2)|0;
  banner(RD_OMENS.find(o=>o.id===id).n);tone(220,660,.5,.18,'sawtooth');
}

/* rewards */
function rdGive(id,n){const k=n*(RD.om.blood?2:1);RD.rel[id]=rdN(id)+k;return k}
function rdRare(label){const r=RD_RELICS[(rdGen('rare:'+RD.room)()*RD_RELICS.length)|0],k=rdGive(r.id,2);banner(`${label}: ${r.n} ×${k}`);tone(500,1200,.3,.16,'triangle')}

/* enemies. Extra ones wait here for a free place */
function rdSpawn(type,at){RD.queue.push([type,at])}
function rdFeed(){
  while(RD.queue.length&&bots.filter(b=>b.rd&&b.alive).length<RD_CAP){
    const [type,at]=RD.queue.shift(),b=rdEnemy(type);if(at){b.p=at;b.mesh.position.set(...at)}
  }
}
function rdWave(types){for(const t of types)for(let i=RD.om.swarm?2:1;i>0;i--)rdSpawn(t);rdFeed()}
// Every other enemy, so it is half of them and not a coin toss each time.
function rdEliteRoll(){if(!RD.om.elite||!(RD.eliteN++&1))return null;const k=Object.keys(RD_TRAITS);return k[(rdGen('elite:'+RD.room)()*k.length)|0]}
// Triple crown: a smaller Warden. Everything sized off the body follows E.k.
function rdCrown(b){
  const k=RD_CROWN,n=RD.wave+1,first=b.name;b.rd.k=k;b.sc*=k;b.r*=k;b.h*=k;b.hp=b.hpMax=Math.round(b.hpMax*.38);b.mesh.scale.setScalar(k);b.name=`${first} ${n}/3`;
  // The player may be standing where the last one fell.
  if(hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])<12){b.p=[0,.06,P.p[2]<0?12:-12];b.mesh.position.set(...b.p)}
  banner(`${first} ${n} of 3`);
}
function rdOmenDead(b){
  if(RD.om.blood&&!P.dead)P.hp=Math.min(P.maxHp,P.hp+6);
  if(b.rd.elite==='molten')rdPuddle([b.p[0],groundAt(b.p[0],b.p[2],b.p[1]+.6,.2),b.p[2]]);
  if(b.boss&&RD.om.crown)rdRare('Boss relic');
}

/* per frame, from rdTick */
function rdOmenTick(dt){
  RD.armT-=dt;
  if(!RD.om.sky)return;
  const K=RD.sky;
  if(RD.phase!=='fight'&&RD.phase!=='nest'&&RD.phase!=='echo'&&!(RD.ev&&RD.ev.live)||!bots.some(b=>b.rd&&b.alive)){K.t=0;K.at=null;K.armed=false;return}
  // Once the ring is down the strike lands there, wherever the player goes.
  if(!K.armed&&(!K.at||hyp(P.p[0]-K.at[0],P.p[2]-K.at[2])>1.2)){K.at=P.p.slice();K.t=0;return}
  K.t+=dt;
  if(!K.armed&&K.t>=RD_SKYT-RD_SKYWARN){
    K.armed=true;K.at=[P.p[0],groundAt(P.p[0],P.p[2],P.p[1]+.6,.2),P.p[2]];
    const g=new THREE.Mesh(new THREE.RingGeometry(1.9,2.3,28),RD_ZAPMARK);g.rotation.x=-Math.PI/2;g.position.set(K.at[0],K.at[1]+.08,K.at[2]);scene.add(g);
    RD.fx.push({k:'mark',g,t:RD_SKYWARN});tone(300,1400,RD_SKYWARN,.14,'sawtooth');
  }
  if(K.t>=RD_SKYT){
    const [x,y,z]=K.at,g=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,40,6),RD_ZAP);g.position.set(x,y+20,z);scene.add(g);RD.fx.push({k:'zap',g,t:.15});
    burst([x,y+.3,z],0xb8a4ff,20,9,.5);noise(.35,900,.6,.6);tone(120,40,.4,.25,'square');
    if(hyp(P.p[0]-x,P.p[2]-z)<2.3&&P.p[1]-y<4&&P.p[1]-y>-1)damagePlayer(30,null);
    K.t=0;K.at=null;K.armed=false;
  }
}
