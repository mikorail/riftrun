/* ---------- T vs CT: plant and defuse ---------- */
// Team 0 is the player's. atk = team on the T side; sides swap every 4 rounds.
const BOMB={on:false,sites:[],ends:[],st:'live',t:0,atk:0,round:0,pick:0,at:null,prog:0,wait:0,beep:0,marks:[],mesh:null,loss:[0,0]};
const PLANT=3,BUYT=12,DEFUSE=6,SITER=4.5;
function clearBomb(){BOMB.on=false;for(const m of BOMB.marks){scene.remove(m);freeGeo(m)}BOMB.marks=[];BOMB.mesh=null}
function pay(who,n){if(!BOMB.on||!who)return;const t=who==='p'?P:who;t.cash=Math.min(MAXCASH,(t.cash||0)+n)}
function pickBotBuy(cash,cap){
  const opts=Object.keys(BOTPRICE).filter(k=>BOTPRICE[k]<=cash&&BOTPRICE[k]<=(cap||Infinity));
  if(!opts.length)return 'pistol';
  // Weight by price squared so bots lean toward the best weapon they can afford.
  let tot=0;for(const k of opts)tot+=BOTPRICE[k]*BOTPRICE[k];
  let r=Math.random()*tot;
  for(const k of opts){r-=BOTPRICE[k]*BOTPRICE[k];if(r<=0)return k}
  return opts[opts.length-1];
}
function botsBuy(){
  const lim=modeOf().lim||5;
  for(let t=0;t<2;t++){
    const tb=bots.filter(b=>b.team===t);if(!tb.length)continue;
    if(dailyTwist()==='rusher'){for(const b of tb){if(!b.alive)b.vest=false;setBotKind(b,'rusher');if(!b.vest&&b.cash>=900){b.cash-=900;b.vest=true}}continue}
    // Survivors with a bought gun keep it; dead bots and pistol-only survivors shop for a weapon.
    const buyers=tb.filter(b=>!b.alive||b.kind==='pistol');
    const avg=buyers.length?buyers.reduce((s,b)=>s+(b.cash||0),0)/buyers.length:MAXCASH;
    const save=buyers.length>0&&teamScore[1-t]<lim-1&&(avg<2600||(BOMB.loss[t]>=2&&avg<2900));
    let cheapLeft=save?Math.max(1,Math.floor(buyers.length/3)):0;
    for(const b of tb){
      const surv=b.alive;
      if(!surv)b.vest=false;
      if(surv&&b.kind!=='pistol'){if(!save&&!b.vest&&b.cash>=900){b.cash-=900;b.vest=true}continue}
      if(save){
        const cheap=cheapLeft>0&&Math.random()<.25?pickBotBuy(b.cash,1800):'pistol';
        if(cheap!=='pistol'){cheapLeft--;b.cash-=BOTPRICE[cheap];setBotKind(b,cheap);if(!b.vest&&b.cash>=900){b.cash-=900;b.vest=true}}
        else setBotKind(b,'pistol');
      }else{
        const pick=pickBotBuy(b.cash);
        if(pick!=='pistol')b.cash-=BOTPRICE[pick];
        setBotKind(b,pick);
        if(!b.vest&&b.cash>=900){b.cash-=900;b.vest=true}
      }
    }
  }
}
function initBomb(){BOMB.on=true;BOMB.round=0;BOMB.loss=[0,0];P.cash=START;P.prim=null;P.vest=false;P.kit=1;for(const b of bots){b.cash=START;b.vest=false;b.alive=false}BOMB.sites=SITES;BOMB.ends=ENDS;
  BOMB.sites.forEach((s,i)=>{const col=i===0?0xffb02a:0x44d4ff,g=new THREE.Group(),r=new THREE.Mesh(new THREE.CylinderGeometry(SITER,SITER,1.8,36,1,true),new THREE.MeshBasicMaterial({map:FX_TEX.zone,color:col,transparent:true,opacity:.42,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.y=.9;g.add(r);const rg=new THREE.Mesh(_fxPerimGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));rg.position.y=.08;rg.scale.setScalar(SITER);g.add(rg);const t=nameTag('Site '+'AB'[i],col);t.scale.set(6,1.5,1);t.position.y=6;g.add(t);g.position.set(s[0],s[1],s[2]);scene.add(g);BOMB.marks.push(g)});
  const b=makeBombModel();b.visible=false;scene.add(b);BOMB.marks.push(b);BOMB.mesh=b;startRound()}
const isT=team=>team===BOMB.atk;
function startRound(){clearProjs();BOMB.atk=Math.floor(BOMB.round/4)%2;BOMB.round++;BOMB.st='buy';BOMB.t=BUYT;BOMB.pick=(Math.random()*2)|0;BOMB.prog=0;BOMB.at=null;BOMB.mesh.visible=false;
  botsBuy();
  const spot=team=>{const e=BOMB.ends[isT(team)?1:0];return e[(Math.random()*e.length)|0].slice()};
  for(const b of bots){b.noResp=1;b.dyingT=0;spawnBot(b);b.p=spot(b.team);b.bp=0}
  applyLoadout();respawnPlayer();P.p=spot(0);P.yaw=Math.atan2(P.p[0],P.p[2]);P.prot=BUYT+1;renderShop();
  banner(isT(0)?'Round '+BOMB.round+': plant the bomb':'Round '+BOMB.round+': defend the sites')}
function endRound(team,why){if(BOMB.st==='over')return;pay('p',team===0?3000:1900);for(const b of bots)pay(b,b.team===team?3000:1900);BOMB.loss[team]=0;BOMB.loss[1-team]=(BOMB.loss[1-team]||0)+1;BOMB.st='over';BOMB.wait=4.5;teamScore[team]++;banner(why);tone(team===0?500:400,team===0?900:200,.5,.14,'triangle');checkEnd()}
function plantBomb(p,who){BOMB.st='planted';BOMB.t=40;BOMB.at=[p[0],groundAt(p[0],p[2],p[1]+.5,.2),p[2]];BOMB.mesh.position.set(...BOMB.at);BOMB.mesh.visible=true;BOMB.prog=0;for(const b of bots){b.goal=b.path=null;b.bp=0}if(who==='p')award('plant');pay(who,300);banner('Bomb planted: 40 seconds')}
function defuseBomb(who){BOMB.mesh.visible=false;if(who==='p')award('defuse');pay(who,300);endRound(1-BOMB.atk,'Bomb defused')}
const inSite=p=>BOMB.sites.some(s=>hyp(s[0]-p[0],s[2]-p[2])<SITER);
// What the player could do here right now: 'plant', 'defuse' or ''.
function bombAction(){if(!BOMB.on||P.dead||BOMB.st==='over'||BOMB.st==='buy')return '';if(isT(0))return BOMB.st==='live'&&P.ground&&inSite(P.p)?'plant':'';return BOMB.st==='planted'&&hyp(BOMB.at[0]-P.p[0],BOMB.at[1]-P.p[1],BOMB.at[2]-P.p[2])<2.8?'defuse':''}
function updateBomb(dt){
  if(BOMB.st==='over'){BOMB.wait-=dt;if(BOMB.wait<=0)startRound();return}
  BOMB.t-=dt;if(BOMB.st==='buy'){for(const b of bots)b.stun=.2;if(BOMB.t<=0){BOMB.st='live';BOMB.t=100;panel('');banner('Go')}return}
  const A=BOMB.atk,left=t=>bots.filter(b=>b.alive&&b.team===t).length+(t===0&&!P.dead?1:0);
  if(BOMB.st==='planted'){BOMB.beep-=dt;if(BOMB.beep<=0){BOMB.beep=Math.max(.15,BOMB.t/30);tone(1500,1500,.06,.08,'square')}
    if(BOMB.t<=0){const p=BOMB.at;BOMB.mesh.visible=false;explosion([p[0],p[1]+1,p[2]],16);SFX.boom();P.shake=.8;if(!P.dead&&pdist(p)<14)damagePlayer(999,null);if(state==='play')endRound(A,'Bomb exploded');return}}
  else if(!left(A)){endRound(1-A,'T side eliminated');return}
  if(!left(1-A)){endRound(A,'CT side eliminated');return}
  if(BOMB.st==='live'&&BOMB.t<=0){endRound(1-A,'Time ran out');return}
  const act=bombAction();
  if(act&&keys.KeyT){BOMB.prog+=dt;if(act==='plant'&&BOMB.prog>=PLANT){plantBomb(P.p,'p');return}if(act==='defuse'&&BOMB.prog>=DEFUSE){defuseBomb('p');return}}else BOMB.prog=0;
  for(const b of bots){if(!b.alive)continue;const s=BOMB.sites[BOMB.pick];
    if(b.target||b.stun>0||b.blind>0){b.bp=0;continue}
    if(isT(b.team)&&BOMB.st==='live'&&hyp(s[0]-b.p[0],s[2]-b.p[2])<SITER){b.bp+=dt;if(b.bp>PLANT){plantBomb(b.p,b);return}}
    else if(!isT(b.team)&&BOMB.st==='planted'&&hyp(BOMB.at[0]-b.p[0],BOMB.at[2]-b.p[2])<2.6){b.bp+=dt;if(b.bp>DEFUSE){defuseBomb(b);return}}
    else b.bp=0}}
function bombGoal(b){const j=r=>rnd(-r,r),at=(p,r)=>[p[0]+j(r),p[1]||0,p[2]+j(r)];
  if(BOMB.st==='planted')return at(BOMB.at,isT(b.team)?9:1.2);
  return isT(b.team)?at(BOMB.sites[BOMB.pick],2):at(BOMB.sites[b.i%2],9)}
