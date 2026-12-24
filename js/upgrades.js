/* ---------- titan cores, looter perks, buy phase ---------- */
// One panel serves perks and the shop. Number keys pick from it while it is open.
function panel(html){const el=$('panelhud');el.innerHTML=html||'';el.style.display=html?'block':'none'}
// Returns true when the number key was used up by the panel instead of switching weapons.
function panelPick(n){if(P.dead||!P.inMatch)return false;if(P.offer){if(P.offer[n])takePerk(P.offer[n]);return true}if(BOMB.on&&BOMB.st==='buy'){buyItem(n);return true}return false}

/* titan cores: a charged ultimate per class */
const coreOn=i=>P.titan&&P.coreT>0&&TITAN.cls===i;
const coreGain=x=>{if(P.titan&&P.coreT<=0)TITAN.core=Math.min(100,TITAN.core+x)};
const RAIN=[]; // shells waiting to fall: {t, p, own}
function bombard(own,p){for(let i=0;i<14;i++)RAIN.push({t:.5+i*.16,p:[p[0]+rnd(-8,8),p[2]+rnd(-8,8)],own})}
function updateRain(dt){for(let i=RAIN.length-1;i>=0;i--){const r=RAIN[i];r.t-=dt;if(r.t<=0){RAIN.splice(i,1);launch('shell',r.own,[r.p[0],48,r.p[1]],[0,-1,0])}}}
function fan(n,step,fn,yaw){for(let i=0;i<n;i++){const a=yaw+(i-(n-1)/2)*step;fn(-Math.sin(a),-Math.cos(a))}}
function titanCore(){if(!P.titan||TITAN.core<100||P.coreT>0)return;const c=tcls();TITAN.core=0;P.coreT=c.core.t;banner(c.core.n);tone(150,1100,.7,.2,'sawtooth');P.shake=.5;
  if(TITAN.cls===1)fan(5,.42,(x,z)=>fireWall('p',P.p,x,z),P.yaw);
  else if(TITAN.cls===2){P.v[1]=15;P.ground=false;TITAN.rocketQ=22;TITAN.rocketT=.5}
  else if(TITAN.cls===4){const o=eyePos(),d=viewDir(),w=rayWorld(o,d,90),t=w?w.t:60;bombard('p',[o[0]+d[0]*t,0,o[2]+d[2]*t])}
  else if(TITAN.cls===5){P.dashCh=c.dash;cd.dash=0;cd.rocket=0;TITAN.hp=Math.min(TITAN.max,TITAN.hp+350)}}
// Bots get the burst version of each core.
function botCore(b,t,c){b.tit.core=0;const yaw=Math.atan2(-(c[0]-b.p[0]),-(c[2]-b.p[2])),i=b.tit.cls;if(t.kind==='p')banner('Enemy '+TCLASS[i].core.n);tone(150,900,.6,.14,'sawtooth');
  if(i===0)for(let k=0;k<6;k++)botLaunch(b,'rocket',t);
  else if(i===1)fan(5,.42,(x,z)=>fireWall(b,b.p,x,z),yaw);
  else if(i===2)for(let k=0;k<3;k++)botLaunch(b,'cluster',t);
  else if(i===3)fan(3,.3,(x,z)=>launch('wave',b,[b.p[0]+x*2,b.p[1],b.p[2]+z*2],[x,0,z]),yaw);
  else if(i===4)bombard(b,c);
  else{b.tit.hp=Math.min(b.tit.max,b.tit.hp+250);b.stimT=5;const fx=-Math.sin(yaw),fz=-Math.cos(yaw);b.v[0]=fx*24;b.v[2]=fz*24;b.v[1]=5;
    for(const o of foesOf(b))if(hyp(o.p[0]-b.p[0],o.p[2]-b.p[2])<10&&Math.abs(o.p[1]-b.p[1])<5)damageBot(o,120,b,false,'Overdrive core',undefined,320);
    if(hitsPlayer(b)&&hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])<10&&Math.abs(P.p[1]-b.p[1])<5)damagePlayer(45,b,320)}}

/* looter perks */
const PERKS=[
 {id:'dmg',n:'Hot loads',d:'+12% damage'},{id:'rate',n:'Light trigger',d:'Fire 8% faster'},{id:'load',n:'Quick hands',d:'Reload 15% faster'},
 {id:'spd',n:'Runner',d:'Move 6% faster'},{id:'arm',n:'Plating',d:'Take 8% less damage'},{id:'heal',n:'Scavenger',d:'Kills restore 12 health'},
 {id:'head',n:'Marksman',d:'+25% headshot damage'},{id:'cd',n:'Overclock',d:'Powers recharge 12% faster'},{id:'luck',n:'Lucky find',d:'Drops are more often a tier higher'},
 {id:'life',n:'Second wind',d:'Gain one life now'},
];
const perk=id=>P.pk[id]|0;
const calcMul=()=>{P.dmgMul=1+(P.lvl-1)*.05+perk('dmg')*.12};
function offerPerk(){if(P.offer||P.offers<=0)return;P.offers--;const pool=PERKS.slice();P.offer=[0,1,2].map(()=>pool.splice((Math.random()*pool.length)|0,1)[0]);
  panel(`<h4 class="phead">Level ${P.lvl}: pick a perk</h4>`+P.offer.map((p,i)=>`<div class="prow"><kbd>${i+1}</kbd>${uiIcon(p.id,'pic')}<span><b>${p.n}</b><small>${p.d}${perk(p.id)?` · have ${perk(p.id)}`:''}</small></span></div>`).join(''))}
function takePerk(p){P.pk[p.id]=perk(p.id)+1;if(p.id==='life')P.lives++;calcMul();P.offer=null;panel('');banner(p.n);tone(500,1000,.2,.14,'triangle');offerPerk()}

/* T vs CT buy phase */
const START=1500,MAXCASH=12000;
const SHOP=[['SMG',1500,'c11'],['Shotgun',1300,'c33'],['Rifle',2900,'c0'],['Sniper',4500,'c22'],['Bow',1800,'c121'],['Chain gun',2200,'c143'],['Bazooka',3600,'c110'],['Armor: 30% less damage',900,'vest'],['3 grenades',600,'kit']];
const BOTPRICE={rusher:1300,archer:1800,lancer:2000,warden:2200,rifle:2900,demo:3600,heavy:4000,sniper:4500};
const frozen=()=>BOMB.on&&BOMB.st==='buy';
const owned=k=>k==='vest'?P.vest:k==='kit'?P.kit>=3:P.prim===k;
function shopMedia(k){
  if(k==='vest'||k==='kit')return uiIcon(k,'pic');
  const sp=getSpec(k),ic=uiIcon(GUNICON[ARCH[sp.arch].id]||'ar','mic');
  const src=typeof weaponThumb==='function'?weaponThumb(sp,equippedItem(k)):null;
  return src?`<img class="wth sm" src="${src}" alt="">${ic}`:uiIcon(GUNICON[ARCH[sp.arch].id]||'ar','pic');
}
function renderShop(note){if(!frozen()||P.dead){panel('');return}
  panel(`<h4 class="phead">Buy · $${P.cash}</h4>`+SHOP.map(([n,c,k],i)=>`<div class="prow${owned(k)||c>P.cash?' no':''}"><kbd>${i+1}</kbd>${shopMedia(k)}<span>${n}</span><small>${owned(k)?'owned':'$'+c}</small></div>`).join('')+`<small class="pnote">${note||'Guns, armor and grenades carry over if you survive.'}</small>`)}
function buyItem(i){const it=SHOP[i];if(!it)return;const [n,c,k]=it;if(owned(k)){renderShop('You already have that.');return}if(c>P.cash){renderShop('Not enough money.');SFX.empty();return}
  P.cash-=c;if(k==='vest')P.vest=true;else if(k==='kit')P.kit=3;else{P.prim=k;applyLoadout()}tone(700,1100,.12,.12,'triangle');renderShop(n+' bought.')}
