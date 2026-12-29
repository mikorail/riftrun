/* ---------- UI ---------- */
const FOOTAB=[['KeyQ','Grapple','grapple'],['KeyE','Time bend','time'],['KeyF','Smoke','smoke'],['ShiftLeft','Stim','stim'],['KeyG','Pulse blade','pulse'],['KeyX','Phase','phase'],['KeyH','Holo','holo'],['KeyB','Arc mine','mine'],['KeyY','Harpoon','harpoon'],['KeyP','Portal','portal']];
const TITANAB=[['ShiftLeft','Dash','dash'],['RMB','Rockets','rocket'],['KeyQ','Core','core'],['KeyF','Arc smoke','esmoke'],['KeyV','Eject','eject']];
let abEls=[];
const susOv=document.createElement('div');susOv.className='ov';susOv.id='sus';susOv.style.background='radial-gradient(ellipse at center,rgba(140,80,255,0) 44%,rgba(128,70,255,.38) 85%,rgba(175,120,255,.55) 100%)';document.body.appendChild(susOv);
function buildAbil(){if(P.veh){$('abil').innerHTML='';abEls=[];$('slots').innerHTML='';$('cockpit').classList.toggle('on',false);return}const list=rdOn()?[['KeyQ','Grapple','grapple','grapple'],['KeyF','Frag','frag','frag'],['KeyZ','Parry','rdparry','me0'],['ShiftLeft','Dash','rddash','dash'],['KeyV','Tonic','rdtonic','life']]:P.titan?TITANAB.map(a=>a[2]==='rocket'?['RMB',tcls().alt.n,'rocket',tcls().alt.k]:a[2]==='core'?['KeyQ',tcls().core.n,'core','core']:[a[0],a[1],a[2],a[2]]):FOOTAB.map(a=>a[2]==='smoke'?['KeyF',NADEN[NADES[P.nade]],NADES[P.nade],NADES[P.nade]]:[a[0],a[1],a[2],a[2]]).filter(a=>allowed('p',a[2]));$('abil').innerHTML=list.map(a=>`<div class="ab box"><i></i>${uiIcon(a[3],'ab-ic')}${a[0]==='RMB'?'<kbd>RMB</kbd>':kb(a[0])}<span>${a[1]}</span></div>`).join('');abEls=[...$('abil').children].map((el,i)=>({el,i:el.querySelector('i'),k:list[i][2]}));
  $('slots').innerHTML=P.titan?'':WEAP.map((w,i)=>`<span>${i+1}</span>`).join('');$('cockpit').classList.toggle('on',P.titan)}
function updateWeapHUD(){
  if(P.titan){$('wname').style.color='';$('wname').textContent=tcls().gun.n;$('ammo').innerHTML='∞';return}
  if(P.veh){const v=P.veh;$('wname').style.color='#48e0d0';if(v.spec.air){const alt=Math.max(0,Math.round(v.p[1]-groundAt(v.p[0],v.p[2],v.p[1]+1.5,v.r)));$('wname').textContent=v.spec.weapon?v.spec.weapon.name:v.spec.name;$('ammo').innerHTML=`<small>ALT </small>${alt}m`}else if(v.spec.weapon){$('wname').textContent=v.spec.weapon.name;$('ammo').innerHTML=v.fireCD<=0?'<span style="color:#48f2ff">READY</span>':`<span style="color:#ffb04a">${v.fireCD.toFixed(1)}s</span>`}else if(v.spec.hover){const alt=Math.max(0,Math.round(v.p[1]-groundAt(v.p[0],v.p[2],v.p[1]+1.5,v.r)));$('wname').textContent=v.spec.name;$('ammo').innerHTML=`<small>ALT </small>${alt}m`}else{$('wname').textContent=v.spec.name;$('ammo').innerHTML=`<small>${v.spec.enclosed?'ARMORED':'OPEN TOP'}</small>`}return}
  const w=WEAP[P.wi];if(!w)return;
  $('wname').style.color=w.tier?RAR[w.tier][1]:'';
  if(w.melee){
    const ic=uiIcon('me'+w.meleeIdx).replace('<svg ','<svg style="width:30px;height:30px" ');
    $('wname').textContent=w.name;
    $('ammo').innerHTML=`<span style="display:inline-flex;align-items:center;gap:8px;justify-content:flex-end;margin-top:2px;color:#ff6a1a">${ic}<small style="font-size:14px;letter-spacing:.08em;color:#c9c2b6">MELEE</small></span>`;
  }else if(w.gauntlet){
    const G=GAUNTLETS[w.gauntletIdx]||GAUNTLETS[0],gc=P.gCD||[0,0,0];
    const items=[
      ['LMB','Fire','gfire','#ff7428',gc[0],G.fire.cd],
      ['RMB','Frost','gfrost','#68dcff',gc[1],G.frost.cd],
      ['MMB','Surge','gsurge','#d89aff',gc[2],G.surge.cd],
    ];
    $('wname').textContent=w.name;
    $('ammo').innerHTML=`<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px">${items.map(([k,n,ic,col,rem,max])=>{
      const r=Math.max(0,rem),pct=clamp(1-r/Math.max(.01,max),0,1)*100,rdy=r<=0;
      return `<div style="min-width:56px;text-align:right;font-size:11px;line-height:1.15;opacity:${rdy?1:.62}"><div style="display:flex;align-items:center;justify-content:flex-end;gap:3px;color:${col}">${uiIcon(ic).replace('<svg ','<svg style="width:13px;height:13px" ')}<b style="font-size:11px">${k}</b></div><div style="color:#e6e2da;font-size:11px">${rdy?n:r.toFixed(1)+'s'}</div><div class="bar" style="width:56px;height:4px;margin-top:2px"><b style="width:${pct.toFixed(0)}%;background:${col}"></b></div></div>`;
    }).join('')}</div>`;
  }else if(w.flame){
    const ov=!!P.overheat[P.wi],rem=clamp(1-(P.ammo[P.wi]||0)/Math.max(1,w.heat),0,1),pct=Math.round(rem*100);
    const col=ov||rem<.2?'#ff4a3a':rem<.5?'#ffb04a':'#ff7a2e';
    $('wname').textContent=ov?'Refilling…':w.name;
    $('ammo').innerHTML=`<span style="font-size:24px;color:${col}">${ov?'REFILLING':'FUEL '+pct+'%'}</span><div class="bar" style="width:128px;margin-left:auto"><b style="width:${pct}%;background:${col}"></b></div>`;
  }else if(w.energy){
    const ov=!!P.overheat[P.wi],rem=clamp(1-(P.ammo[P.wi]||0)/Math.max(1,w.heat),0,1),pct=Math.round(rem*100);
    const col=ov||rem<.2?'#ff4a3a':rem<.5?'#ffb04a':w.laser?'#ff4868':'#48f2ff';
    $('wname').textContent=ov?'Overheated…':w.name;
    $('ammo').innerHTML=`<span style="font-size:24px;color:${col}">${ov?'COOLING':pct+'%'}</span><div class="bar" style="width:128px;margin-left:auto"><b style="width:${pct}%;background:${col}"></b></div>`;
  }else if(w.heat){
    const ov=!!P.overheat[P.wi],ht=clamp((P.heat[P.wi]||0)/Math.max(1,w.heat),0,1),pct=Math.round(ht*100);
    const col=ov||ht>.8?'#ff4a3a':ht>.5?'#ffb04a':'#ff8a3a';
    $('wname').textContent=P.reloadT>0?'Reloading…':ov?'Overheated…':w.spinUp&&P.spin>0&&P.spin<1?'Spinning up…':w.name;
    $('ammo').innerHTML=`${P.ammo[P.wi]}<small> / ${P.res[P.wi]===Infinity?w.mag:P.res[P.wi]}</small><div class="bar" style="width:128px;margin-left:auto;margin-top:3px"><b style="width:${pct}%;background:${col}"></b></div>`;
  }else if(w.spinUp){
    const ch=clamp(P.spin||0,0,1),pct=Math.round(ch*100),col=ch>=.99?'#8cf4ff':'#48f2ff';
    $('wname').textContent=P.reloadT>0?'Reloading…':ch>0&&ch<1?'Charging…':w.name;
    $('ammo').innerHTML=`${P.ammo[P.wi]}<small> / ${P.res[P.wi]===Infinity?w.mag:P.res[P.wi]}</small><div class="bar" style="width:128px;margin-left:auto;margin-top:3px"><b style="width:${pct}%;background:${col}"></b></div>`;
  }else{
    $('wname').textContent=P.reloadT>0?'Reloading…':w.name;
    $('ammo').innerHTML=`${P.ammo[P.wi]}<small> / ${P.res[P.wi]===Infinity?w.mag:P.res[P.wi]}</small>`;
  }
  [...$('slots').children].forEach((s,i)=>s.className=i===P.wi?'on':'');
}
function banner(t){if(!t)return;const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,1400)}
function allPlayers(){const a=bots.map(b=>({name:b.name,kills:b.kills,deaths:b.deaths,me:false}));if(P.inMatch||state==='over')a.push({name:'You',kills:P.kills,deaths:P.deaths,me:true});return a.sort((x,y)=>y.kills-x.kills||x.deaths-y.deaths)}
function showBoard(on){const b=$('board');if(!on){b.style.display='none';return}b.innerHTML='<table><thead><tr><th>Player</th><th>Kills</th><th>Deaths</th></tr></thead><tbody>'+allPlayers().map(p=>`<tr class="${p.me?'me':''}"><td>${esc(p.name)}</td><td>${p.kills}</td><td>${p.deaths}</td></tr>`).join('')+'</tbody></table>';b.style.display='block'}
const KILLS=20;let matchT=360;
function checkEnd(){if(state!=='play')return;const m=modeOf();
  if(m.id==='br'){if(!P.dead&&!bots.some(b=>b.alive)){P.result='win';endMatch()}return}if(m.pve)return;
  if(m.id==='payload'){if(PAYLOAD.done)endMatch();return}
  if(m.team){if(teamScore[0]>=m.lim||teamScore[1]>=m.lim)endMatch()}
  else if(m.id==='gun'){if(P.gg>=GUNLADDER.length||bots.some(b=>b.kills>=m.lim))endMatch()}
  else if(allPlayers().some(p=>p.kills>=m.lim))endMatch()}
function wonMatch(){const m=modeOf();
  if(['loot','br','ext','descent'].includes(m.id))return P.result==='win';
  if(m.id==='payload')return teamScore[0]>teamScore[1]||(teamScore[0]===teamScore[1]&&PAYLOAD.timeLeft[0]>=PAYLOAD.timeLeft[1]);
  if(m.team)return teamScore[0]>=teamScore[1];
  if(m.id==='gun'&&P.gg>=GUNLADDER.length)return true;
  return allPlayers()[0].me}
function recordMatch(){const t=S.stats;t.played++;if(wonMatch()){t.won++;award('win');if(!P.deaths)award('clean')}t.kills+=P.kills;t.deaths+=P.deaths;t.heads+=P.heads;
  if(modeOf().id==='loot')t.wave=Math.max(t.wave,Math.min(10,P.wave));if(modeOf().id==='ext'&&P.result==='win')t.haul=Math.max(t.haul,P.cores||0)}
function clearMatchState(){
  releaseGrapple();if(P.veh)exitVehicle(false);if(typeof vehOverlayEl!=='undefined')vehOverlayEl.style.opacity=0;if(P.titan)leaveTitan();TITAN.state='none';TITAN.mesh.visible=false;TITAN.beacon.visible=false;if(TITAN.streak)TITAN.streak.visible=false;TITAN.rocketQ=0;TITAN.boardT=0;
  if(typeof clearTitanFx==='function')clearTitanFx();
  while(holos.length){const h=holos.pop();scene.remove(h.mesh);freeGeo(h.mesh)}
  if(typeof clearPortals==='function')clearPortals();
  P.rodeo=null;P.blind=0;P.silT=0;P.slowT=0;P.slowS=0;P.susT=0;P.spin=0;P.dualSide=1;TITAN.susT=0;susOv.style.opacity=0;P.tpCD=0;P.gCD=[0,0,0];P.gAnim=[0,0,0];P.shT=0;P.phT=0;P.stimT=0;P.tbT=0;P.coreT=0;P.endT=0;P.nearLoot=null;P.offer=null;P.offers=0;P.reloadT=0;P.burstQ=0;P.spray=0;P.kick=0;P.kickX=0;P.melSlot=-1;
  for(const k in keys)keys[k]=false;mouseL=mouseR=false;
  showBoard(false);$('map').style.display='none';$('prompt').style.display='none';$('prompt').dataset.t='';$('boss').style.display='none';if($('payload'))$('payload').style.display='none';$('dmg').innerHTML='';$('banner').style.opacity=0;clearTimeout(banner.t);$('dead').classList.remove('spec');
}
function endMatch(){state='over';clearBomb();P.inMatch=false;P.endT=0;if(modeOf().id==='br'&&!P.result)P.place=bots.filter(b=>b.alive).length+1;const kept=modeOf().id==='ext'&&P.result==='win'?keepFinishes():0;const ap=allPlayers();const w=ap[0];
  const mo=modeOf();let hd;if(mo.id==='descent')hd=P.result==='win'?'You cleared the Rift Descent!':RD.nest?'Fell in the Magpie\'s Nest':RD.echo?'Fell to your Echo':`Fell in room ${RD.depth+1} of ${RD_DEPTHS}`;else if(mo.id==='loot')hd=P.result==='win'?'You survived all 10 waves!':`Defeated on wave ${P.wave} · level ${P.lvl}`;else if(mo.id==='br')hd=P.result==='win'?'Victory — last pilot standing!':`You placed #${P.place||'?'} of ${bots.length+1}`;else if(mo.id==='ext')hd=P.result==='win'?`Extracted with ${P.cores} cores${kept?` and ${kept} finish${kept>1?'es':''}`:''} · stash ${S.stash}`:'Run failed — cores lost';else if(mo.id==='payload'){const pw=wonMatch()?0:1;hd=`${pw?'Red':'Blue'} team wins ${teamScore[0]}%-${teamScore[1]}%`+(pw?'':' (you)')}else if(mo.team){const tw=teamScore[0]>=teamScore[1]?0:1;hd=`${tw?'Red':'Blue'} team wins ${teamScore[0]}–${teamScore[1]}`+(tw?'':' — that is you!')}else if(mo.id==='gun'&&P.gg>=GUNLADDER.length)hd='You win gun game!';else hd=w.me?'You win!':`${w.name} wins with ${w.kills} kills`;
  if(mo.id==='descent')rdSettle(P.result==='win');
  if(mo.id==='descent')hd+=(RD.finales.nest&&RD.finales.echo?' · The Magpie is beaten':'')+rdResult();
  $('resh').textContent=hd;recordMatch();
  const rd=$('resd');
  if(DAILY_RUN){
    const win=wonMatch(),sc=dailyScore(P.kills,P.heads,win,P.deaths),rec=recordDaily(DAILY_RUN.date,sc);
    const parts=[`${P.kills} kills ×100`,`${P.heads} headshots ×50`];
    if(win)parts.push('win +1000');if(P.deaths)parts.push(`${P.deaths} deaths -${P.deaths*50}`);
    rd.innerHTML=`<div class="rdtop"><div><small>Daily challenge · ${esc(DAILY_RUN.date)} · ${esc(DAILY_RUN.twist.n)}</small><b>${rec.score} pts</b></div><div class="rdmeta"><span>${rec.isNew?'New best!':'Best: '+rec.best}</span><span>Streak: ${rec.streak} ${rec.streak===1?'day':'days'}</span></div></div><small>${parts.join(' · ')}</small>`;
    rd.hidden=false;DAILY_RUN=null;applyDailyGrav();
  }else{rd.hidden=true;rd.innerHTML=''}
  $('dailyhud').hidden=true;
  saveS();ZONE.p=null;ZONE.mesh.visible=false;resetRun();clearMatchState();P.dead=false;$('resl').innerHTML=ap.map(p=>`<li${p.me?' style="color:#ff6a1a"':''}>${esc(p.name)} — ${p.kills}</li>`).join('');$('resb').innerHTML=badgeRow(P.mb);$('res').style.display='block';
  showMenu();if(document.exitPointerLock)document.exitPointerLock()}
function showMenu(){$('quit').hidden=state!=='pause';$('menu').style.display='flex';openMenu();$('hud').style.display='none';$('dead').style.display='none';for(const id of ['tb','ph','stim','cockpit','scope','hurt'])$(id).classList.remove('on');$('flash').style.opacity=0;susOv.style.opacity=0;if(typeof vehOverlayEl!=='undefined')vehOverlayEl.style.opacity=0;if(state!=='pause')panel('');$('hurt').style.opacity=0;vmRoot.visible=false}
function pause(){if(state!=='play')return;state='pause';for(const k in keys)keys[k]=false;mouseL=mouseR=false;showBoard(false);$('map').style.display='none';$('res').style.display='none';showMenu();$('play').focus()}
function resumeGame(){if(state==='pause'||state==='starting'){state='play';if($('menu').contains(document.activeElement))document.activeElement.blur();$('menu').style.display='none';if(RD.sr)RD.sr.last=perf();$('hud').style.display='block';$('dead').style.display=P.dead?'block':'none';$('dead').classList.toggle('spec',P.dead&&BOMB.on);if(P.veh&&typeof vehOverlayEl!=='undefined')vehOverlayEl.style.opacity=P.veh.spec.enclosed?1:.35;vmRoot.visible=!P.veh;buildAbil()}}
function startMatch(){
  liveMode=DAILY_RUN?DAILY_RUN.mode:S.mode;P.pc=DAILY_RUN?DAILY_RUN.pcls:(S.pcls|0);DRAFT.on=!DAILY_RUN&&!!S.draft&&DRAFT.ready&&modeOf().id!=='descent';DRAFT.ready=false;cycleNade(0);
  let mapIdx;if(DAILY_RUN){mapIdx=DAILY_RUN.map}else if(modeOf().id==='descent'){mapIdx=rdMap(0)}else{if(S.randMap)rollMap();else fitMap();mapIdx=S.map}
  if(curMap!==mapIdx||curStyle!==(S.style|0))loadMap(mapIdx);
  applyDailyGrav();setBotCount(0);
  setBotCount(modeOf().id==='descent'?0:botTarget());for(const b of bots){b.kills=0;b.deaths=0;b.alive=false;b.respawnT=rnd(.5,2);b.mesh.visible=false}
  clearMatchState();
  P.kills=0;P.deaths=0;P.heads=0;resetBadges();P.meter=0;P.inMatch=true;for(const k in cd)cd[k]=0;P.wi=0;
  P.gg=0;P.team=0;teamScore[0]=teamScore[1]=0;applyLoadout();ZONE.mesh.visible=false;ZONE.p=null;if(modeOf().id==='koth')moveZone();
  respawnPlayer();P.prot=2;initModeRun();matchT={loot:3600,br:900,ext:isBig()?660:420,descent:3600,bomb:3600,payload:3600}[modeOf().id]||360;feedEl.innerHTML='';$('res').style.display='none';
  const dh=$('dailyhud');if(DAILY_RUN){dh.innerHTML=`<small>Daily · ${esc(DAILY_RUN.date)}</small><b>${esc(DAILY_RUN.twist.n)}</b>`;dh.hidden=false;if(!BOMB.on)banner('Daily: '+DAILY_RUN.twist.n)}else{dh.hidden=true;dh.innerHTML=''}
}
$('play').addEventListener('click',()=>{initAudio();if((state==='menu'||state==='over')&&S.draft&&!DRAFT.ready&&(MODES[S.mode]||MODES[0]).id!=='descent'){openDraft();return}if(ac&&ac.state==='suspended')ac.resume();
  if(state==='menu'||state==='over'){DAILY_RUN=null;startMatch()}
  state='starting';if(noLock)resumeGame();else lock();
  setTimeout(()=>{if(state==='starting'){noLock=true;resumeGame()}},700);
});

function quitMatch(){if(state!=='pause')return;
  state='menu';DAILY_RUN=null;liveMode=-1;P.inMatch=false;P.gg=0;clearMatchState();P.dead=false;$('dailyhud').hidden=true;
  ZONE.p=null;ZONE.mesh.visible=false;feedEl.innerHTML='';resetRun();saveS();
  fitMap();if(curMap!==S.map||curStyle!==(S.style|0))loadMap(S.map);applyDailyGrav();
  setBotCount(0);setBotCount(botTarget());for(const b of bots)spawnBot(b);applyLoadout();
  showMenu()}
$('quit').addEventListener('click',quitMatch);

/* radar */
const rc=$('radar').getContext('2d');
function drawRadar(){const W=300,R=150,rng=isBig()?100:60;rc.clearRect(0,0,W,W);rc.fillStyle='rgba(10,18,22,.72)';rc.beginPath();rc.arc(R,R,R,0,7);rc.fill();rc.strokeStyle='rgba(255,255,255,.15)';rc.lineWidth=2;rc.beginPath();rc.arc(R,R,R*.5,0,7);rc.stroke();
  const cs=Math.cos(P.yaw),sn=Math.sin(P.yaw);
  const pt=(x,z)=>{const dx=x-P.p[0],dz=z-P.p[2];const rx=dx*cs-dz*sn,fz=-dx*sn-dz*cs;return [R+rx/rng*R,R-fz/rng*R]};
  const dot=(x,z,col,s,pin)=>{let [u,v]=pt(x,z);const q=hyp(u-R,v-R);if(q>R-6){if(!pin)return;u=R+(u-R)/q*(R-12);v=R+(v-R)/q*(R-12)}rc.fillStyle=col;rc.fillRect(u-s/2,v-s/2,s,s)};
  for(const b of solids){if(b.max[1]<1||b.sky)continue;const cx=(b.min[0]+b.max[0])/2,cz=(b.min[2]+b.max[2])/2;if(hyp(cx-P.p[0],cz-P.p[2])>rng*1.2)continue;rc.fillStyle='rgba(255,255,255,.12)';const [u,v]=pt(cx,cz);rc.save();rc.translate(u,v);rc.rotate(P.yaw);const w=(b.max[0]-b.min[0])/rng*R,h=(b.max[2]-b.min[2])/rng*R;rc.fillRect(-w/2,-h/2,w,h);rc.restore()}
  if(TITAN.state!=='none'&&!P.titan)dot(TITAN.p[0],TITAN.p[2],'#ff7a2e',16);
  for(const v of VEHICLES)if(v.alive&&v!==P.veh)dot(v.p[0],v.p[2],'#48e0d0',11);
  for(const ho of HOSTILES)if(ho.alive)dot(ho.p[0],ho.p[2],ho.spec.fly?(ho.target?'#ff42b8':'#48f0ff'):ho.spec.heavy?(ho.target?'#ff3b18':'#d87830'):(ho.target?'#ff5a20':'#e8a838'),ho.spec.heavy?13:ho.spec.fly?8:9);
  for(const b of bots)if(b.alive&&b.tit)dot(b.p[0],b.p[2],isFoe(b)?'#ff3b30':'#3e8bff',18);
  if(BOMB.on){rc.font='700 22px sans-serif';rc.textAlign='center';BOMB.sites.forEach((s,i)=>{let [u,v]=pt(s[0],s[2]);const q=hyp(u-R,v-R);if(q>R-16){u=R+(u-R)/q*(R-16);v=R+(v-R)/q*(R-16)}rc.fillStyle='#ffb02a';rc.fillText('AB'[i],u,v+8)});if(BOMB.at&&BOMB.st==='planted')dot(BOMB.at[0],BOMB.at[2],'#ff3b30',14,true)}
  for(const h of holos)if(!h.by)dot(h.p[0],h.p[2],'#7fe8ff',10);
  for(const po of PORTALS)dot(po.p[0],po.p[2],po.col===0x22e6ff?'#22e6ff':'#ff7a2e',12,true);
  const tmm=modeOf().team;if(tmm)for(const b of bots)if(b.alive&&b.team===0)dot(b.p[0],b.p[2],'#3e8bff',10);if(EXT.p)dot(EXT.p[0],EXT.p[2],'#3aff8a',18,true);if(STORM.on){const [u,v]=pt(STORM.c[0],STORM.c[2]);rc.strokeStyle='rgba(190,90,255,.9)';rc.lineWidth=3;rc.beginPath();rc.arc(u,v,STORM.r/rng*R,0,7);rc.stroke()}
  if(modeOf().id==='koth'&&ZONE.p)dot(ZONE.p[0],ZONE.p[2],'#ffd24a',18);
  if(PAYLOAD.on){
    if(PAYLOAD.pts.length>1){rc.strokeStyle='rgba(255,176,42,.55)';rc.lineWidth=3;rc.beginPath();PAYLOAD.pts.forEach((p,i)=>{const [u,v]=pt(p[0],p[1]);if(i)rc.lineTo(u,v);else rc.moveTo(u,v)});rc.stroke()}
    for(const tur of PAYLOAD.turrets)dot(tur.p[0],tur.p[2],tur.alive?(PAYLOAD.def===0?'#3e8bff':'#ff5a4a'):'#888',10,true);
    dot(PAYLOAD.p[0],PAYLOAD.p[2],'#ffd24a',16,true);
  }
  for(const b of bots)if(b.alive&&(!tmm||b.team!==0)&&(b.revealT>0||b.fireMark>0))dot(b.p[0],b.p[2],b.revealT>0?'#ff3b30':'#ff8a70',12);
  rc.fillStyle='#fff';rc.beginPath();rc.moveTo(R,R-12);rc.lineTo(R-8,R+8);rc.lineTo(R+8,R+8);rc.fill()}

