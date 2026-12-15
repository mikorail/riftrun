/* ---------- UI ---------- */
const FOOTAB=[['KeyQ','Grapple','grapple'],['KeyE','Time bend','time'],['KeyF','Smoke','smoke'],['ShiftLeft','Stim','stim'],['KeyG','Pulse blade','pulse'],['KeyX','Phase','phase'],['KeyH','Holo','holo'],['KeyB','Arc mine','mine'],['KeyY','Harpoon','harpoon']];
const TITANAB=[['ShiftLeft','Dash','dash'],['RMB','Rockets','rocket'],['KeyQ','Core','core'],['KeyF','Arc smoke','esmoke'],['KeyV','Eject','eject']];
let abEls=[];
function buildAbil(){const list=P.titan?TITANAB.map(a=>a[2]==='rocket'?['RMB',tcls().alt.n,'rocket',tcls().alt.k]:a[2]==='core'?['KeyQ',tcls().core.n,'core','core']:[a[0],a[1],a[2],a[2]]):FOOTAB.map(a=>a[2]==='smoke'?['KeyF',NADEN[NADES[P.nade]],NADES[P.nade],NADES[P.nade]]:[a[0],a[1],a[2],a[2]]).filter(a=>allowed('p',a[2]));$('abil').innerHTML=list.map(a=>`<div class="ab box"><i></i>${uiIcon(a[3],'ab-ic')}${a[0]==='RMB'?'<kbd>RMB</kbd>':kb(a[0])}<span>${a[1]}</span></div>`).join('');abEls=[...$('abil').children].map((el,i)=>({el,i:el.querySelector('i'),k:list[i][2]}));
  $('slots').innerHTML=P.titan?'':WEAP.map((w,i)=>`<span>${i+1}</span>`).join('');$('cockpit').classList.toggle('on',P.titan)}
function banner(t){if(!t)return;const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,1400)}
function allPlayers(){const a=bots.map(b=>({name:b.name,kills:b.kills,deaths:b.deaths,me:false}));if(P.inMatch||state==='over')a.push({name:'You',kills:P.kills,deaths:P.deaths,me:true});return a.sort((x,y)=>y.kills-x.kills||x.deaths-y.deaths)}
function showBoard(on){const b=$('board');if(!on){b.style.display='none';return}b.innerHTML='<table><thead><tr><th>Player</th><th>Kills</th><th>Deaths</th></tr></thead><tbody>'+allPlayers().map(p=>`<tr class="${p.me?'me':''}"><td>${esc(p.name)}</td><td>${p.kills}</td><td>${p.deaths}</td></tr>`).join('')+'</tbody></table>';b.style.display='block'}
const KILLS=20;let matchT=360;
function checkEnd(){if(state!=='play')return;const m=modeOf();
  if(m.id==='br'){if(!P.dead&&!bots.some(b=>b.alive)){P.result='win';endMatch()}return}if(m.pve)return;
  if(m.team){if(teamScore[0]>=m.lim||teamScore[1]>=m.lim)endMatch()}
  else if(m.id==='gun'){if(P.gg>=GUNLADDER.length||bots.some(b=>b.kills>=m.lim))endMatch()}
  else if(allPlayers().some(p=>p.kills>=m.lim))endMatch()}
function wonMatch(){const m=modeOf();
  if(['loot','br','ext'].includes(m.id))return P.result==='win';
  if(m.team)return teamScore[0]>=teamScore[1];
  if(m.id==='gun'&&P.gg>=GUNLADDER.length)return true;
  return allPlayers()[0].me}
function recordMatch(){const t=S.stats;t.played++;if(wonMatch()){t.won++;award('win');if(!P.deaths)award('clean')}t.kills+=P.kills;t.deaths+=P.deaths;t.heads+=P.heads;
  if(modeOf().id==='loot')t.wave=Math.max(t.wave,Math.min(10,P.wave));if(modeOf().id==='ext'&&P.result==='win')t.haul=Math.max(t.haul,P.cores||0)}
function clearMatchState(){
  releaseGrapple();if(P.titan)leaveTitan();TITAN.state='none';TITAN.mesh.visible=false;TITAN.beacon.visible=false;if(TITAN.streak)TITAN.streak.visible=false;TITAN.rocketQ=0;TITAN.boardT=0;
  if(typeof clearTitanFx==='function')clearTitanFx();
  while(holos.length){const h=holos.pop();scene.remove(h.mesh);freeGeo(h.mesh)}
  P.rodeo=null;P.blind=0;P.silT=0;P.shT=0;P.phT=0;P.stimT=0;P.tbT=0;P.coreT=0;P.endT=0;P.nearLoot=null;P.offer=null;P.offers=0;P.reloadT=0;P.burstQ=0;
  for(const k in keys)keys[k]=false;mouseL=mouseR=false;
  showBoard(false);$('map').style.display='none';$('prompt').style.display='none';$('prompt').dataset.t='';$('boss').style.display='none';$('dmg').innerHTML='';$('banner').style.opacity=0;clearTimeout(banner.t);$('dead').classList.remove('spec');
}
function endMatch(){state='over';clearBomb();P.inMatch=false;P.endT=0;if(modeOf().id==='br'&&!P.result)P.place=bots.filter(b=>b.alive).length+1;const kept=modeOf().id==='ext'&&P.result==='win'?keepFinishes():0;const ap=allPlayers();const w=ap[0];
  const mo=modeOf();let hd;if(mo.id==='loot')hd=P.result==='win'?'You survived all 10 waves!':`Defeated on wave ${P.wave} · level ${P.lvl}`;else if(mo.id==='br')hd=P.result==='win'?'Victory — last pilot standing!':`You placed #${P.place||'?'} of ${bots.length+1}`;else if(mo.id==='ext')hd=P.result==='win'?`Extracted with ${P.cores} cores${kept?` and ${kept} finish${kept>1?'es':''}`:''} · stash ${S.stash}`:'Run failed — cores lost';else if(mo.team){const tw=teamScore[0]>=teamScore[1]?0:1;hd=`${tw?'Red':'Blue'} team wins ${teamScore[0]}–${teamScore[1]}`+(tw?'':' — that is you!')}else if(mo.id==='gun'&&P.gg>=GUNLADDER.length)hd='You win gun game!';else hd=w.me?'You win!':`${w.name} wins with ${w.kills} kills`;
  $('resh').textContent=hd;recordMatch();saveS();ZONE.p=null;ZONE.mesh.visible=false;resetRun();clearMatchState();P.dead=false;$('resl').innerHTML=ap.map(p=>`<li${p.me?' style="color:#ff6a1a"':''}>${esc(p.name)} — ${p.kills}</li>`).join('');$('resb').innerHTML=badgeRow(P.mb);$('res').style.display='block';
  $('play').textContent='Play again';showMenu();if(document.exitPointerLock)document.exitPointerLock()}
function showMenu(){$('quit').hidden=state!=='pause';renderTab();$('menu').style.display='flex';$('hud').style.display='none';$('dead').style.display='none';for(const id of ['tb','ph','stim','cockpit','scope','hurt'])$(id).classList.remove('on');$('flash').style.opacity=0;if(state!=='pause')panel('');$('hurt').style.opacity=0;vmRoot.visible=false}
function pause(){if(state!=='play')return;state='pause';for(const k in keys)keys[k]=false;mouseL=mouseR=false;showBoard(false);$('map').style.display='none';$('play').textContent='Resume';$('res').style.display='none';showMenu()}
function resumeGame(){if(state==='pause'||state==='starting'){state='play';$('menu').style.display='none';$('hud').style.display='block';$('dead').style.display=P.dead?'block':'none';$('dead').classList.toggle('spec',P.dead&&BOMB.on);vmRoot.visible=true;buildAbil()}}
function startMatch(){
  liveMode=S.mode;P.pc=S.pcls|0;DRAFT.on=!!S.draft&&DRAFT.ready;DRAFT.ready=false;cycleNade(0);
  if(S.randMap)rollMap();else fitMap();if(curMap!==S.map||curStyle!==(S.style|0))loadMap(S.map);setBotCount(0);
  setBotCount(botTarget());for(const b of bots){b.kills=0;b.deaths=0;b.alive=false;b.respawnT=rnd(.5,2);b.mesh.visible=false}
  clearMatchState();
  P.kills=0;P.deaths=0;P.heads=0;resetBadges();P.meter=0;P.inMatch=true;for(const k in cd)cd[k]=0;P.wi=0;
  P.gg=0;P.team=0;teamScore[0]=teamScore[1]=0;applyLoadout();ZONE.mesh.visible=false;ZONE.p=null;if(modeOf().id==='koth')moveZone();
  respawnPlayer();P.prot=2;initModeRun();matchT={loot:3600,br:900,ext:isBig()?660:420,bomb:3600}[modeOf().id]||360;feedEl.innerHTML='';$('res').style.display='none';
}
$('play').addEventListener('click',()=>{initAudio();if((state==='menu'||state==='over')&&S.draft&&!DRAFT.ready){openDraft();return}if(ac&&ac.state==='suspended')ac.resume();
  if(state==='menu'||state==='over'){startMatch()}
  state='starting';if(noLock)resumeGame();else lock();
  setTimeout(()=>{if(state==='starting'){noLock=true;resumeGame()}},700);
});

function quitMatch(){if(state!=='pause')return;
  state='menu';liveMode=-1;P.inMatch=false;P.gg=0;clearMatchState();P.dead=false;
  ZONE.p=null;ZONE.mesh.visible=false;feedEl.innerHTML='';resetRun();saveS();
  fitMap();if(curMap!==S.map||curStyle!==(S.style|0))loadMap(S.map);
  setBotCount(0);setBotCount(botTarget());for(const b of bots)spawnBot(b);applyLoadout();
  $('play').textContent='Play';showMenu()}
$('quit').addEventListener('click',quitMatch);

/* radar */
const rc=$('radar').getContext('2d');
function drawRadar(){const W=300,R=150,rng=isBig()?100:60;rc.clearRect(0,0,W,W);rc.fillStyle='rgba(10,18,22,.72)';rc.beginPath();rc.arc(R,R,R,0,7);rc.fill();rc.strokeStyle='rgba(255,255,255,.15)';rc.lineWidth=2;rc.beginPath();rc.arc(R,R,R*.5,0,7);rc.stroke();
  const cs=Math.cos(P.yaw),sn=Math.sin(P.yaw);
  const pt=(x,z)=>{const dx=x-P.p[0],dz=z-P.p[2];const rx=dx*cs-dz*sn,fz=-dx*sn-dz*cs;return [R+rx/rng*R,R-fz/rng*R]};
  const dot=(x,z,col,s,pin)=>{let [u,v]=pt(x,z);const q=hyp(u-R,v-R);if(q>R-6){if(!pin)return;u=R+(u-R)/q*(R-12);v=R+(v-R)/q*(R-12)}rc.fillStyle=col;rc.fillRect(u-s/2,v-s/2,s,s)};
  for(const b of solids){if(b.max[1]<1||b.sky)continue;const cx=(b.min[0]+b.max[0])/2,cz=(b.min[2]+b.max[2])/2;if(hyp(cx-P.p[0],cz-P.p[2])>rng*1.2)continue;rc.fillStyle='rgba(255,255,255,.12)';const [u,v]=pt(cx,cz);rc.save();rc.translate(u,v);rc.rotate(P.yaw);const w=(b.max[0]-b.min[0])/rng*R,h=(b.max[2]-b.min[2])/rng*R;rc.fillRect(-w/2,-h/2,w,h);rc.restore()}
  if(TITAN.state!=='none'&&!P.titan)dot(TITAN.p[0],TITAN.p[2],'#ff7a2e',16);
  for(const b of bots)if(b.alive&&b.tit)dot(b.p[0],b.p[2],isFoe(b)?'#ff3b30':'#3e8bff',18);
  if(BOMB.on){rc.font='700 22px sans-serif';rc.textAlign='center';BOMB.sites.forEach((s,i)=>{let [u,v]=pt(s[0],s[2]);const q=hyp(u-R,v-R);if(q>R-16){u=R+(u-R)/q*(R-16);v=R+(v-R)/q*(R-16)}rc.fillStyle='#ffb02a';rc.fillText('AB'[i],u,v+8)});if(BOMB.at&&BOMB.st==='planted')dot(BOMB.at[0],BOMB.at[2],'#ff3b30',14,true)}
  for(const h of holos)if(!h.by)dot(h.p[0],h.p[2],'#7fe8ff',10);
  const tmm=modeOf().team;if(tmm)for(const b of bots)if(b.alive&&b.team===0)dot(b.p[0],b.p[2],'#3e8bff',10);if(EXT.p)dot(EXT.p[0],EXT.p[2],'#3aff8a',18,true);if(STORM.on){const [u,v]=pt(STORM.c[0],STORM.c[2]);rc.strokeStyle='rgba(190,90,255,.9)';rc.lineWidth=3;rc.beginPath();rc.arc(u,v,STORM.r/rng*R,0,7);rc.stroke()}
  if(modeOf().id==='koth'&&ZONE.p)dot(ZONE.p[0],ZONE.p[2],'#ffd24a',18);
  for(const b of bots)if(b.alive&&(!tmm||b.team!==0)&&(b.revealT>0||b.fireMark>0))dot(b.p[0],b.p[2],b.revealT>0?'#ff3b30':'#ff8a70',12);
  rc.fillStyle='#fff';rc.beginPath();rc.moveTo(R,R-12);rc.lineTo(R-8,R+8);rc.lineTo(R+8,R+8);rc.fill()}

