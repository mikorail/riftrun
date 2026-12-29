/* ---------- menu screens ---------- */
let tab='home',selSlot=0,wfilt=-1,opening=false,lastWin=null;
const sub={loadout:'weapons',collection:'crates',settings:'general'};
const WS={arch:0,bl:1,sight:'dot',mag:1,stock:'solid',muzzle:'none',col:0};
// One Play button, preview canvas and match options block serve every screen, so they move instead of being copied.
function move(el,id){const to=$(id);if(el.parentElement!==to)to.appendChild(el)}
function setTab(t){tab=t;const paused=state==='pause';
  $('menu').classList.toggle('paused',paused);$('menu').classList.toggle('pbox-on',t==='pause');
  for(const b of $('tabs').children){const on=b.dataset.t===t;b.setAttribute('aria-selected',String(on))}
  for(const s of document.querySelectorAll('#panel .screen'))s.hidden=s.id!=='t-'+t;
  renderTab()}
function renderSub(){const s=$('t-'+tab),v=sub[tab];
  for(const b of s.querySelector('.sub').children)b.setAttribute('aria-selected',String(b.dataset.s===v));
  for(const p of s.querySelectorAll('[data-sub]'))p.hidden=!p.dataset.sub.split(' ').includes(v);
  s.querySelector('.body').dataset.view=v}
function openMenu(){$('stash').textContent=S.stash|0;setTab(state==='pause'?'pause':'home')}
function renderTab(){if(sub[tab])renderSub();({home:renderHome,play:renderPlay,loadout:renderLoadoutTab,collection:renderCollection,settings:renderSettings,pause:renderPause})[tab]();placePlay()}
function placePlay(){const b=$('play'),rd=(MODES[S.mode]||MODES[0]).id==='descent';
  if(tab==='home')move(b,'slot-home');else if(tab==='pause')move(b,'slot-pause');else if(tab==='play')move(b,rd?'slot-rd':'slot-play');
  if(!b.disabled)b.textContent=tab==='pause'?'Resume':tab==='play'?(rd?RDSR.on?'Start speedrun':'Start descent':'Play'):state==='over'?'Play again':'Play'}
function goTab(t){setTab(t);const b=$('tabs').querySelector(`[data-t="${t}"]`);if(b)b.focus()}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)});
for(const n of document.querySelectorAll('#panel .sub'))n.addEventListener('click',e=>{const b=e.target.closest('button');if(b){sub[tab]=b.dataset.s;renderTab()}});
for(const n of document.querySelectorAll('#panel .tablist'))n.addEventListener('keydown',e=>{const btns=[...n.children],i=btns.indexOf(document.activeElement);if(i<0)return;let j=-1;
  if(e.key==='ArrowRight')j=(i+1)%btns.length;else if(e.key==='ArrowLeft')j=(i-1+btns.length)%btns.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=btns.length-1;
  if(j>=0){e.preventDefault();btns[j].focus();btns[j].click()}});
document.querySelector('#panel .quick').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goTab(b.dataset.go)});
$('cur').addEventListener('click',()=>goTab('play'));
$('pset').addEventListener('click',()=>{setTab('settings');$('pback').focus()});
function pauseBack(){setTab('pause');$('pset').focus()}
$('pback').addEventListener('click',pauseBack);
addEventListener('keydown',e=>{if(e.code==='Escape'&&state==='pause'&&tab==='settings')pauseBack()});
// Rebuilding a list drops focus, so put it back on the same spot for keyboard users.
function keepFocus(fn){const a=document.activeElement,box=a&&a.parentElement&&a.parentElement.closest('[id]'),i=box?[...box.querySelectorAll('button')].indexOf(a):-1;
  fn();if(i>=0&&!a.isConnected){const b=$(box.id).querySelectorAll('button')[i];if(b)b.focus()}}
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)keepFocus(()=>fn(b))});
function showPv(slot){move(pvC,slot)}

function mapBg(i){const t=THEMES[MAPS[i][1]],img=mapThumb(i);return `--a:${hx(t.sky[0])};--b:${hx(t.sky[1])};--c:${hx(t.ground)}${img?`;--mimg:url(${img})`:''}`}
function renderHome(){renderDaily();
  const m=MODES[S.mode]||MODES[0],rd=m.id==='descent',c=$('cur'),any=S.randMap&&!rd;
  c.style.cssText=any?'--a:#2a2f33;--b:#454c52;--c:#1c2023':mapBg(rd?rdMap(0):S.map);
  c.innerHTML=`<small>${rd?'3 biomes · one life':`${esc(m.n)}${m.id==='loot'?' · 10 waves':` · ${S.bots} bots`} · ${DIFFN[S.diff|0]}`}</small><b>${esc(rd?m.n:any?'Random map':MAPS[S.map][0])}</b><small>Change mode or map</small>`;
  showPv('pv-home');previewPlayerChar()}
function renderPause(){$('pausewhat').textContent=modeOf().n+' · '+MAPS[curMap][0]}
function renderSettings(){const p=state==='pause';$('pmatch').hidden=!p||sub.settings!=='general';$('t-settings').querySelector('.body').classList.toggle('withmatch',p);
  move($('matchopts'),p?'slot-opts-pause':'slot-opts-play');renderStyles();renderKeys()}
function renderCollection(){const v=sub.collection;
  if(v==='crates'){showPv('pv-crates');$('pv-crates').hidden=!lastWin;renderCrates();if(lastWin)previewGun(CAT[lastWin.arch*11],lastWin)}else if(v==='chars'){showPv('pv-chars');renderChar()}else if(v==='badges')renderBadges();else renderCareer()}
function renderLoadoutTab(){const v=sub.loadout;
  if(v==='workshop'){showPv('pv-workshop');renderWorkshop()}else if(v==='classes'){showPv('pv-classes');renderClasses();previewPlayerChar()}else{showPv('pv-loadout');renderLoadout()}}

/* cached weapon pictures (drawn once via pvR) & map previews (drawn via drawMapBase) */
const _wThumbCache={},_mapThumbCache={};
let _wThumbQ=[],_wThumbRAF=0,_mThumbQ=[],_mThumbRAF=0;
function weaponThumb(spec,item,dual){
  if(!spec||typeof pvR==='undefined'||!pvR)return '';
  const d=!!(dual&&canDual(spec)),key=spec.id+(item?'|'+item.u:'')+(d?'|d':'');
  if(_wThumbCache[key])return _wThumbCache[key];
  const g=buildGun(spec,item,null,false,d),wrap=new THREE.Group();wrap.add(g);g.rotation.y=Math.PI/2;
  const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());
  g.position.sub(c);wrap.rotation.set(.12,.2,0);
  const wasVis=pvPivot.visible,oldPR=pvR.getPixelRatio()||1,oldW=pvC.width,oldH=pvC.height,oldAsp=pvCam.aspect,oldPos=pvCam.position.clone(),oldQ=pvCam.quaternion.clone();
  pvPivot.visible=false;pvS.add(wrap);
  const W=160,H=68;
  pvR.setPixelRatio(1);pvR.setSize(W,H,false);pvCam.aspect=W/H;pvCam.updateProjectionMatrix();
  const fovRad=pvCam.fov*Math.PI/360,dist=Math.max(1.05,Math.max(sz.x/(2*Math.tan(fovRad)*pvCam.aspect),sz.y/(2*Math.tan(fovRad)))*1.3);
  pvCam.position.set(0,0,dist);pvCam.lookAt(0,0,0);
  pvR.clear();pvR.render(pvS,pvCam);
  const url=pvC.toDataURL('image/png');
  pvS.remove(wrap);freeGeo(wrap);
  pvPivot.visible=wasVis;pvCam.position.copy(oldPos);pvCam.quaternion.copy(oldQ);pvCam.aspect=oldAsp;pvCam.updateProjectionMatrix();
  pvR.setPixelRatio(oldPR);if(oldW&&oldH)pvR.setSize(oldW/oldPR,oldH/oldPR,false);
  if(wasVis&&pvPivot.children.length&&pvC.clientWidth)pvR.render(pvS,pvCam);
  return _wThumbCache[key]=url;
}
function meleeThumb(i){
  if(typeof pvR==='undefined'||!pvR)return '';
  const mi=MELEES[i]?i:0,key='m'+mi+'|'+(S.shooter|0);
  if(_wThumbCache[key])return _wThumbCache[key];
  const g=buildBlade(mi,SHOOTERS[S.shooter]||SHOOTERS[0]),wrap=new THREE.Group();wrap.add(g);g.rotation.y=Math.PI/2;
  const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());
  g.position.sub(c);wrap.rotation.set(.12,.2,0);
  const wasVis=pvPivot.visible,oldPR=pvR.getPixelRatio()||1,oldW=pvC.width,oldH=pvC.height,oldAsp=pvCam.aspect,oldPos=pvCam.position.clone(),oldQ=pvCam.quaternion.clone();
  pvPivot.visible=false;pvS.add(wrap);
  const W=160,H=68;
  pvR.setPixelRatio(1);pvR.setSize(W,H,false);pvCam.aspect=W/H;pvCam.updateProjectionMatrix();
  const fovRad=pvCam.fov*Math.PI/360,dist=Math.max(1.05,Math.max(sz.x/(2*Math.tan(fovRad)*pvCam.aspect),sz.y/(2*Math.tan(fovRad)))*1.3);
  pvCam.position.set(0,0,dist);pvCam.lookAt(0,0,0);
  pvR.clear();pvR.render(pvS,pvCam);
  const url=pvC.toDataURL('image/png');
  pvS.remove(wrap);freeGeo(wrap);
  pvPivot.visible=wasVis;pvCam.position.copy(oldPos);pvCam.quaternion.copy(oldQ);pvCam.aspect=oldAsp;pvCam.updateProjectionMatrix();
  pvR.setPixelRatio(oldPR);if(oldW&&oldH)pvR.setSize(oldW/oldPR,oldH/oldPR,false);
  if(wasVis&&pvPivot.children.length&&pvC.clientWidth)pvR.render(pvS,pvCam);
  return _wThumbCache[key]=url;
}
function gauntletThumb(i){
  if(typeof pvR==='undefined'||!pvR)return '';
  const gi=GAUNTLETS[i]?i:0,key='g'+gi+'|'+(S.shooter|0);
  if(_wThumbCache[key])return _wThumbCache[key];
  const g=buildGauntlets(gi,SHOOTERS[S.shooter]||SHOOTERS[0]),wrap=new THREE.Group();wrap.add(g);
  const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());
  g.position.sub(c);wrap.rotation.set(.28,.35,0);
  const wasVis=pvPivot.visible,oldPR=pvR.getPixelRatio()||1,oldW=pvC.width,oldH=pvC.height,oldAsp=pvCam.aspect,oldPos=pvCam.position.clone(),oldQ=pvCam.quaternion.clone();
  pvPivot.visible=false;pvS.add(wrap);
  const W=160,H=68;
  pvR.setPixelRatio(1);pvR.setSize(W,H,false);pvCam.aspect=W/H;pvCam.updateProjectionMatrix();
  const fovRad=pvCam.fov*Math.PI/360,dist=Math.max(1.0,Math.max(sz.x/(2*Math.tan(fovRad)*pvCam.aspect),sz.y/(2*Math.tan(fovRad)))*1.35);
  pvCam.position.set(0,0,dist);pvCam.lookAt(0,0,0);
  pvR.clear();pvR.render(pvS,pvCam);
  const url=pvC.toDataURL('image/png');
  pvS.remove(wrap);freeGeo(wrap);
  pvPivot.visible=wasVis;pvCam.position.copy(oldPos);pvCam.quaternion.copy(oldQ);pvCam.aspect=oldAsp;pvCam.updateProjectionMatrix();
  pvR.setPixelRatio(oldPR);if(oldW&&oldH)pvR.setSize(oldW/oldPR,oldH/oldPR,false);
  if(wasVis&&pvPivot.children.length&&pvC.clientWidth)pvR.render(pvS,pvCam);
  return _wThumbCache[key]=url;
}
function _pumpWThumbs(){
  _wThumbRAF=0;if(tab!=='loadout'||!_wThumbQ.length)return;
  let n=4;
  while(n-->0&&_wThumbQ.length){
    const id=_wThumbQ.shift(),sp=getSpec(id),it=equippedItem(id);
    const url=weaponThumb(sp,it);
    if(url){const el=$('wlist').querySelector(`[data-wt="${id}"]`);if(el)el.outerHTML=`<img class="wth" src="${url}" alt="">`}
  }
  if(_wThumbQ.length)_wThumbRAF=requestAnimationFrame(_pumpWThumbs);
}
function _snapMapCanvas(src,sites,half){
  const W=168,H=108,cv_=document.createElement('canvas');cv_.width=W;cv_.height=H;
  const g=cv_.getContext('2d');
  g.drawImage(src,0,0,W,H);
  if(sites&&sites.length){
    const k=W/(half*2);
    sites.forEach((s,idx)=>{
      const x=(s[0]+half)*k,y=(s[2]+half)*(H/(half*2));
      g.fillStyle=idx===0?'#ffb02a':'#44d4ff';g.strokeStyle='#091014';g.lineWidth=2;
      g.beginPath();g.arc(x,y,5,0,7);g.fill();g.stroke();
    });
  }
  return cv_.toDataURL('image/png');
}
function mapThumb(i){
  if(_mapThumbCache[i])return _mapThumbCache[i];
  const M=MAPS[i];if(!M)return '';
  if(i===curMap){
    if(mapBaseId!==curMap)drawMapBase();
    return _mapThumbCache[i]=_snapMapCanvas(mapBase,mapKind(M)==='bomb'?SITES:null,HALF);
  }
  const sSol=solids.slice(),sTH=TH,sPAL=PAL,sHALF=HALF,sSeed=seed,sCur=curMap,sMB=mapBase,sMBId=mapBaseId;
  const sPOIS=POIS,sEXT=EXTPTS,sSITES=SITES,sENDS=ENDS,sLoot=lootPts,sDec=decorSpots;
  const sAddBox=window.addBox,sSmall=window.smallProps,sDV=window.dressValley,sDB=window.dressBlacksite,sDBW=window.dressBombWalls,sDBL=window.dressBombLandmarks;
  const sProp=Object.assign({},prop),sW=worldG,sA=animG,sAI=animItems;
  try{
    worldG=new THREE.Group();animG=new THREE.Group();animItems=[];
    solids.length=0;POIS=[];EXTPTS=[];SITES=[];ENDS=[];lootPts=[];decorSpots={corners:[],walls:[],tops:[],gaps:[],ground:[]};
    TH=THEMES[M[1]];PAL=TH.pal;HALF=M[4]||72;seed=M[3]*7919+13;curMap=i;
    window.addBox=(x,y,z,w,h,d,col)=>{const b={min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2],col};solids.push(b);return b};
    window.smallProps=()=>{};window.dressValley=()=>{};window.dressBlacksite=()=>{};window.dressBombWalls=()=>{};window.dressBombLandmarks=()=>{};
    for(const k in prop)prop[k]=()=>{};
    LAYOUTS[M[2]]();
    drawMapBase();
    return _mapThumbCache[i]=_snapMapCanvas(mapBase,mapKind(M)==='bomb'?SITES:null,HALF);
  }finally{
    freeGeo(worldG);freeGeo(animG);worldG=sW;animG=sA;animItems=sAI;
    solids.length=0;solids.push(...sSol);TH=sTH;PAL=sPAL;HALF=sHALF;seed=sSeed;curMap=sCur;mapBase=sMB;mapBaseId=sMBId;
    POIS=sPOIS;EXTPTS=sEXT;SITES=sSITES;ENDS=sENDS;lootPts=sLoot;decorSpots=sDec;
    window.addBox=sAddBox;window.smallProps=sSmall;window.dressValley=sDV;window.dressBlacksite=sDB;window.dressBombWalls=sDBW;window.dressBombLandmarks=sDBL;
    Object.assign(prop,sProp);
  }
}
function _pumpMThumbs(){
  _mThumbRAF=0;if(tab!=='play'||!_mThumbQ.length)return;
  let n=3;
  while(n-->0&&_mThumbQ.length){
    const idx=_mThumbQ.shift(),url=mapThumb(idx);
    if(url){const b=$('maps').querySelector(`button[data-i="${idx}"]`);if(b)b.style.setProperty('--mimg',`url(${url})`)}
  }
  if(_mThumbQ.length)_mThumbRAF=requestAnimationFrame(_pumpMThumbs);
}

function renderPlay(){
  const mo=MODES[S.mode]||MODES[0],rd=mo.id==='descent';
  $('modes').innerHTML=MODE_GROUPS.map(([g,ids])=>`<div class="group"><h4>${g}</h4>${ids.map(id=>{const i=MODES.findIndex(m=>m.id===id);return `<button class="opt" data-m="${i}" aria-pressed="${S.mode===i}">${MODES[i].n}</button>`}).join('')}</div>`).join('');
  $('modeinfo').textContent=mo.d;$('t-play').classList.toggle('descent',rd);
  move($('matchopts'),'slot-opts-play');
  if(rd){renderDescent();_mThumbQ=[];return}
  const needMaps=[],fits=MAPS.map((m,i)=>i).filter(i=>mapFits(MAPS[i],mo));
  $('maphead').textContent=`Map · ${fits.length} fit this mode`;
  $('maps').innerHTML=`<button class="mapbtn" data-i="-1" aria-pressed="${!!S.randMap}" style="--a:#2a2f33;--b:#454c52;--c:#1c2023"><b>Random</b><small>New map each match</small></button>`+fits.map(i=>{const m=MAPS[i],t=THEMES[m[1]];
    const img=_mapThumbCache[i]||(i===curMap?mapThumb(i):'');if(!img)needMaps.push(i);
    return `<button class="mapbtn" data-i="${i}" aria-pressed="${!S.randMap&&S.map===i}" style="--a:${hx(t.sky[0])};--b:${hx(t.sky[1])};--c:${hx(t.ground)}${img?`;--mimg:url(${img})`:''}"><b>${esc(m[0])}</b><small>${mapKind(m)==='big'?`${m[4]*2} m · `:''}${LAYN[m[2]]}${t.grav<1?' · low gravity':''}</small></button>`}).join('');
  $('summary').innerHTML=`<small class="muted">${esc(mo.n)}</small><b>${esc(S.randMap?'Random map':MAPS[S.map][0])}</b>`;
  _mThumbQ=needMaps;if(needMaps.length&&!_mThumbRAF)_mThumbRAF=requestAnimationFrame(_pumpMThumbs);
}
function renderDescent(){
  const boss={warden:'Furnace Warden',matriarch:'Glass Matriarch',leviathan:'Bog Leviathan',tyrant:'Signal Tyrant'};
  $('rdrooms').innerHTML=Object.values(RD_BIOMES).map(B=>`<div class="room" style="${mapBg(rdMap(B.arena))}"><small>${B.n} · 2 wings</small><b>${boss[B.boss]}</b></div>`).join('');
  $('rdnote').innerHTML=`A run takes three of the four biomes, in a random order. Each is a hub: two wings to fight through, a market that takes scrap from your kills, a locked vault and its boss. Clear both wings to open the boss. An elite in one wing carries the vault key. Look for secrets. Hold ${kb('KeyM')} for the map. Some later rooms are changed: low gravity, mirrored or volatile dead. After the first fight and at the first market you can take an omen. ${kb('ShiftLeft')} (L3 on a controller) dashes. Melee parries gold attacks. ${kb('KeyV')} (D-pad down) drinks a tonic. Bots, difficulty and power draft do not apply here.`;
  rdSpeedMenu();rdMetaMenu();
  const found=RD_RELICS.filter(r=>S.relics.includes(r.id));
  $('rdrelics').innerHTML=found.map(r=>`<div class="relic">${uiIcon(r.ic,'dic')}<div><b>${r.n}</b><small>${r.d}</small></div></div>`).join('')||'<p class="muted">None yet. Clear a room and take the relic door.</p>';
}
function renderCareer(){const t=S.stats;$('career').innerHTML=[['Matches',t.played],['Wins',t.won],['Kills',t.kills],['Kills per death',(t.kills/Math.max(1,t.deaths)).toFixed(2)],['Headshot kills',t.heads],['Best wave',t.wave+' / 10'],['Best core haul',t.haul]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
function renderStyles(){$('styles').innerHTML=STYLES.map((t,i)=>`<button class="opt" data-st="${i}" aria-pressed="${(S.style|0)===i}"><b>${t.n}</b><small>${t.d}</small></button>`).join('')}
pick('styles',b=>{S.style=+b.dataset.st;saveS();renderStyles();if(state==='menu'||state==='over'){loadMap(S.map);setBotCount(0);setBotCount(botTarget());for(const bt of bots)spawnBot(bt);applyLoadout()}});
pick('modes',b=>{S.mode=+b.dataset.m;fitMap(true);saveS();renderPlay();placePlay();if(state==='menu'||state==='over'){liveMode=-1;if(curMap!==S.map)loadMap(S.map);setBotCount(0);setBotCount(botTarget());for(const bt of bots)spawnBot(bt)}});
pick('maps',b=>{const i=+b.dataset.i;if(i<0)S.randMap=true;else{S.randMap=false;S.map=i;if(state==='menu'||state==='over'){loadMap(i);setBotCount(0);setBotCount(botTarget());for(const bt of bots)spawnBot(bt)}}saveS();renderPlay()});
function statRows(w){const magLab=w.flame?'Fuel':w.energy?'Charge':'Magazine',relLab=w.flame?'Refill':w.energy?'Cool':'Reload',magTxt=w.dual?`${w.mag} (${w.mag>>1}×2)`:w.mag;
  const rows=[['Damage',w.dmg*w.pellets/110,Math.round(w.dmg)+(w.pellets>1?'×'+w.pellets:'')],['Fire rate',(60/w.rate)/1000,Math.round(60/w.rate)+' rpm'],[magLab,w.mag/80,magTxt],['Accuracy',1-w.spread/.1,Math.round(clamp(1-w.spread/.1,0,1)*100)],[relLab,1-(w.rel-1)/3,w.rel.toFixed(1)+'s'],['Zoom',(w.zoom-1)/2.6,w.zoom.toFixed(1)+'x']];
  return '<div class="stats">'+rows.map(r=>`<div><span>${r[0]}</span><i><b style="width:${(clamp(r[1],0.03,1)*100).toFixed(0)}%"></b></i><em>${r[2]}</em></div>`).join('')+'</div>'}
function meleeStatRows(m){const rows=[['Damage',m.dmg/110,m.dmg],['Swing rate',(1/m.rate)/2.5,(1/m.rate).toFixed(1)+'/s'],['Reach',m.range/4,m.range+' m'],['Targets',m.hits/4,m.hits],['Knockback',m.push/15,m.push]];
  return '<div class="stats">'+rows.map(r=>`<div><span>${r[0]}</span><i><b style="width:${(clamp(r[1],0.03,1)*100).toFixed(0)}%"></b></i><em>${r[2]}</em></div>`).join('')+'</div>'}
function gauntletStatRows(g){const rows=[['LMB Fire',g.fire.dmg/60,g.fire.dmg+' + burn ('+g.fire.cd+'s)'],['RMB Frost',g.frost.dmg/60,g.frost.dmg+' + slow ('+g.frost.cd+'s)'],['MMB Surge',g.surge.dmg/60,g.surge.dmg+' AoE ('+g.surge.cd+'s)'],['Surge range',g.surge.r/12,g.surge.r+' m']];
  return '<div class="stats">'+rows.map(r=>`<div><span>${r[0]}</span><i><b style="width:${(clamp(r[1],0.03,1)*100).toFixed(0)}%"></b></i><em>${r[2]}</em></div>`).join('')+'</div>'}
function previewMelee(i){const mi=MELEES[i]?i:0,w=new THREE.Group(),g=buildBlade(mi,SHOOTERS[S.shooter]||SHOOTERS[0]);g.rotation.y=Math.PI/2;const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());g.position.sub(c);w.add(g);setPv(w,Math.max(1.5,Math.max(sz.x,sz.y)*2.8),0);pvPivot.rotation.set(.15,.3,0)}
function previewGauntlet(i){const gi=GAUNTLETS[i]?i:0,w=new THREE.Group(),g=buildGauntlets(gi,SHOOTERS[S.shooter]||SHOOTERS[0]);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());g.position.sub(c);w.add(g);setPv(w,Math.max(1.3,Math.max(sz.x,sz.y)*2.4),0);pvPivot.rotation.set(.25,.35,0)}
function renderLoadout(){
  $('slotsL').innerHTML=S.load.map((id,i)=>{
    if(isMeleeId(id)){const mi=meleeIdx(id),m=MELEES[mi],th=meleeThumb(mi);return `<button data-s="${i}" aria-pressed="${i===selSlot}"><small>Slot ${i+1} · Melee</small>${th?`<img class="wth lg" src="${th}" alt="">`:''}<div class="chd">${uiIcon('me'+mi,'cic')}<b>${esc(m.n)}</b></div><small>${m.dmg} dmg · ${m.range} m reach</small></button>`}
    if(isGauntletId(id)){const gi=gauntletIdx(id),g=GAUNTLETS[gi],th=gauntletThumb(gi);return `<button data-s="${i}" aria-pressed="${i===selSlot}"><small>Slot ${i+1} · Elemental</small>${th?`<img class="wth lg" src="${th}" alt="">`:''}<div class="chd">${uiIcon('gauntlet','cic')}<b>${esc(g.n)}</b></div><small>Fire · Frost · Thermal surge</small></button>`}
    const s=getSpec(id),it=equippedItem(id),du=!!(S.dual[i]&&canDual(s)),th=weaponThumb(s,it,du);return `<button data-s="${i}" aria-pressed="${i===selSlot}"><small>Slot ${i+1} · ${du?'Dual ':''}${ARCH[s.arch].cls}</small>${th?`<img class="wth lg" src="${th}" alt="">`:''}<b>${du?'Dual ':''}${esc(s.name)}</b><small>${it?esc(skinOf(it).name)+' · '+wearName(it.wear):'Factory finish'}</small></button>`}).join('');
  if(!$('wfilter').length)$('wfilter').innerHTML=[['All classes',-1],...ARCH.map((a,i)=>[a.cls,i]),['Elemental',-3],['Custom',-2]].map(([n,v])=>`<option value="${v}">${n}</option>`).join('');
  $('wfilter').value=wfilt;$('wfhead').textContent='Weapon for slot '+(selSlot+1);
  {const id=S.load[selSlot];$('lname').textContent=isMeleeId(id)?MELEES[meleeIdx(id)].n:isGauntletId(id)?GAUNTLETS[gauntletIdx(id)].n:getSpec(id).name}
  const gRows=wfilt===-1||wfilt===-3?GAUNTLETS.map((g,i)=>{const id=gauntletId(i),th=gauntletThumb(i);
    return `<button data-w="${id}" class="${S.load[selSlot]===id?'on':''}">${th?`<img class="wth" src="${th}" alt="">`:`<span class="wth-ph">${icon('gauntlet')}</span>`}<b>${esc(g.n)}</b><span>Elemental</span><span>${g.fire.dmg}/${g.frost.dmg}</span><span>Cooldown</span><span>∞</span></button>`}).join(''):'';
  const list=wfilt===-3?[]:[...CAT,...S.customs].filter(s=>wfilt===-1||(wfilt===-2?s.id[0]==='u':s.arch===wfilt));
  const sc=$('wlist').scrollTop,needW=[];
  $('wlist').innerHTML=gRows+list.map(s=>{const w=makeWeapon(s),it=equippedItem(s.id),key=s.id+(it?'|'+it.u:''),th=_wThumbCache[key];if(!th)needW.push(s.id);
    return `<button data-w="${s.id}" class="${S.load[selSlot]===s.id?'on':''}">${th?`<img class="wth" src="${th}" alt="">`:`<span class="wth-ph" data-wt="${s.id}">${icon(GUNICON[ARCH[s.arch].id]||'ar')}</span>`}<b>${esc(s.name)}</b><span>${ARCH[s.arch].cls}</span><span>${Math.round(w.dmg)}${w.pellets>1?'×'+w.pellets:''}</span><span>${Math.round(60/w.rate)} rpm</span><span>${w.mag}</span></button>`}).join('')||(gRows?'':'<p class="muted">No custom weapons yet. Build one in the Workshop.</p>');
  $('wlist').scrollTop=sc;
  _wThumbQ=needW;if(needW.length&&!_wThumbRAF)_wThumbRAF=requestAnimationFrame(_pumpWThumbs);
  const selId=S.load[selSlot];
  if(isMeleeId(selId)){
    const mi=meleeIdx(selId),m=MELEES[mi];
    $('lstats').innerHTML=`<p class="muted">${esc(m.d)} Double damage from behind.${m.parry?' Blocks front shots while swinging.':''}${m.stun?' Stuns on hit.':''}</p>`+meleeStatRows(m);
    $('skinpick').innerHTML='<p class="muted" style="grid-column:1/-1">Melee weapons have no finishes.</p>';
    renderMelee();previewMelee(mi);
  }else if(isGauntletId(selId)){
    const gi=gauntletIdx(selId),g=GAUNTLETS[gi];
    $('lstats').innerHTML=`<p class="muted">${esc(g.d)} Surge detonates burning or chilled foes for bonus damage and a brief stun. Quick melee stays on ${kb('KeyZ')}.</p>`+gauntletStatRows(g);
    $('skinpick').innerHTML='<p class="muted" style="grid-column:1/-1">Elemental gauntlets have no finishes.</p>';
    renderMelee();previewGauntlet(gi);
  }else{
    const cur=getSpec(selId),isD=!!(S.dual[selSlot]&&canDual(cur));
    const dualBtn=canDual(cur)?`<div class="chips" style="margin:6px 0 8px"><button data-dual="1" aria-pressed="${isD}">Dual pistols: ${isD?'On':'Off'}</button></div>`:'';
    $('lstats').innerHTML=`<p class="muted">${SIGHTN[cur.sight]} · ${STOCKS[cur.stock].n} stock · ${MUZ[cur.muzzle].n} muzzle · barrel ${Math.round(cur.bl*100)}%</p>`+dualBtn+statRows(makeWeapon(cur,isD));
    const items=S.inv.filter(it=>it.arch===cur.arch).sort((a,b)=>skinOf(b).tier-skinOf(a).tier);
    $('skinpick').innerHTML=`<button data-k="0" class="${!S.wskin[cur.id]?'on':''}"><span class="sw" style="background:${hx(cur.col)}"></span><b>Factory finish</b></button>`+items.map(it=>{const sk=skinOf(it);return `<button data-k="${it.u}" class="${S.wskin[cur.id]===it.u?'on':''}" style="--r:${RAR[sk.tier][1]}"><img class="sw" src="${thumb(it)}" alt=""><b style="color:${RAR[sk.tier][1]}">${esc(sk.name)}</b><small>${wearName(it.wear)} · #${it.seed}</small>${it.tr?`<small class="tr">Tracker ${it.k}</small>`:''}</button>`}).join('')+(items.length?'':`<p class="muted">No ${ARCH[cur.arch].cls} finishes yet. Open crates to get some.</p>`);
    renderMelee();previewGun(cur,equippedItem(cur.id),isD);
  }
}
function renderMelee(){$('mellist').innerHTML=`<p class="muted" style="grid-column:1/-1">Quick melee stays on ${kb('KeyZ')} / middle-click. Put any melee into Slot ${selSlot+1} to switch to it and swing with left-click.</p>`+MELEES.map((m,i)=>{
  const id=meleeId(i),inSel=S.load[selSlot]===id,inSlots=S.load.map((x,j)=>x===id?j+1:0).filter(Boolean);
  return `<div class="card" style="padding:8px 10px;gap:4px"><div class="chd">${uiIcon('me'+i,'cic')}<b>${m.n}</b></div><small>${m.d} ${m.dmg} damage, double from behind.${inSlots.length?' In Slot '+inSlots.join(', ')+'.':''}</small><div class="chips" style="margin-top:auto;padding-top:4px"><button data-me="${i}" aria-pressed="${S.melee===i}" style="min-height:28px;padding:0 8px;font-size:12px;flex:1">Quick</button><button data-meslot="${i}" aria-pressed="${inSel}" style="min-height:28px;padding:0 8px;font-size:12px;flex:1">${inSel?'In slot '+(selSlot+1):'Slot '+(selSlot+1)}</button></div></div>`}).join('')}
pick('mellist',b=>{if(b.dataset.meslot!==undefined){S.load[selSlot]=meleeId(+b.dataset.meslot);S.dual[selSlot]=0;saveS();renderLoadout();if(state!=='pause')applyLoadout();return}S.melee=+b.dataset.me;saveS();renderMelee();previewMelee(S.melee);if(state!=='pause')rebuildGuns()});
function renderClasses(){
  $('pclist').innerHTML=PCLASS.map((c,i)=>`<button data-pc="${i}" aria-pressed="${(S.pcls|0)===i}"><div class="chd">${uiIcon('pc'+i,'cic')}<b>${c.n}</b></div><small>${c.d}</small></button>`).join('');
  $('tclist').innerHTML=TCLASS.map((c,i)=>`<button data-tc="${i}" aria-pressed="${(S.tcls|0)===i}"><div class="chd">${uiIcon('tc'+i,'cic')}<b>${c.n}</b></div><small>${c.d}</small><small class="cmeta">${c.hp} hull · speed ${c.spd} · ${c.dash} dash${c.dash>1?'es':''}</small></button>`).join('')}
pick('pclist',b=>{S.pcls=+b.dataset.pc;saveS();renderClasses();const id=PCLASS[S.pcls].sig;if(id)previewGun(getSpec(id),null);else previewPlayerChar()});
pick('tclist',b=>{S.tcls=+b.dataset.tc;saveS();renderClasses();const m=makeTitan(S.tcls),sc=TCLASS[S.tcls].sc||1;m.position.y=-2.8*sc;setPv(m,15,0);pvPivot.rotation.set(0,Math.PI+.5,0)});
pick('slotsL',b=>{selSlot=+b.dataset.s;renderLoadout()});
$('wfilter').addEventListener('change',e=>{wfilt=+e.target.value;$('wlist').scrollTop=0;renderLoadout()});
pick('wlist',b=>{S.load[selSlot]=b.dataset.w;if(isMeleeId(b.dataset.w)||isGauntletId(b.dataset.w)||!canDual(getSpec(b.dataset.w)))S.dual[selSlot]=0;saveS();renderLoadout();if(state!=='pause')applyLoadout()});
pick('lstats',b=>{if(b.dataset.dual===undefined)return;const id=S.load[selSlot];if(isMeleeId(id)||isGauntletId(id)||!canDual(getSpec(id)))return;S.dual[selSlot]=S.dual[selSlot]?0:1;saveS();renderLoadout();if(state!=='pause')applyLoadout()});
pick('skinpick',b=>{const id=S.load[selSlot];if(isMeleeId(id)||isGauntletId(id))return;const k=+b.dataset.k;if(k)S.wskin[id]=k;else delete S.wskin[id];saveS();renderLoadout()});
const WOPT=[['Base','arch',ARCH.map((a,i)=>[i,a.cls])],['Barrel','bl',[[.75,'Short'],[1,'Standard'],[1.3,'Long']]],['Sight','sight',['iron','dot','holo','scope2','scope'].map(k=>[k,SIGHTN[k]])],['Magazine','mag',[[.7,'Compact'],[1,'Standard'],[1.4,'Extended'],[2,'Drum']]],['Stock','stock',Object.keys(STOCKS).map(k=>[k,STOCKS[k].n])],['Muzzle','muzzle',Object.keys(MUZ).map(k=>[k,MUZ[k].n])],['Color','col',GUNCOL.map((c,i)=>[i,''])]];
function wsSpec(){const A=ARCH[WS.arch];return {id:'u?',name:($('wsname').value.trim()||'Custom '+A.cls).slice(0,24),arch:WS.arch,bl:WS.bl,dmgM:1,rateM:1,magM:WS.mag,spreadM:1,sight:WS.sight,magT:WS.mag>=2&&!['tube','cyl','grip'].includes(A.magT)?'drum':A.magT,stock:WS.stock,muzzle:WS.muzzle,col:GUNCOL[WS.col]}}
function renderWorkshop(){
  $('wsopts').innerHTML=WOPT.map(([lab,key,opts])=>`<div class="row"><label>${lab}</label><div class="chips" data-key="${key}">${opts.map(([v,n])=>`<button data-v="${v}" aria-pressed="${String(WS[key])===String(v)}"${key==='col'?` class="colr" style="background:${hx(GUNCOL[v])}" aria-label="Color ${+v+1}"`:''}>${n}</button>`).join('')}</div></div>`).join('');
  $('wsstats').innerHTML=statRows(makeWeapon(wsSpec()));
  $('wslist').innerHTML=S.customs.map(c=>`<div class="crow"><span><b>${esc(c.name)}</b> <small>${ARCH[c.arch].cls}</small></span><button data-del="${c.id}" class="del">Delete</button></div>`).join('')||'<p class="muted">Nothing saved yet. Saved weapons show up under Custom in your loadout.</p>';
  previewGun(wsSpec(),null);
}
pick('wsopts',b=>{const key=b.parentElement.dataset.key,v=b.dataset.v;WS[key]=['sight','stock','muzzle'].includes(key)?v:+v;if(key==='arch'){const A=ARCH[WS.arch];WS.sight=A.sight==='bead'?'dot':A.sight;WS.stock=A.stock}renderWorkshop()});
$('wsname').addEventListener('input',()=>{$('wsstats').innerHTML=statRows(makeWeapon(wsSpec()))});
$('wssave').addEventListener('click',()=>{const sp=wsSpec();sp.id='u'+(S.uid++);S.customs.push(sp);saveS();const b=$('wssave');b.textContent='Saved "'+sp.name+'"';setTimeout(()=>b.textContent='Save to armory',1600);renderWorkshop()});
$('wslist').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const id=b.dataset.del;S.customs=S.customs.filter(c=>c.id!==id);S.load=S.load.map(x=>x===id?'c0':x);saveS();renderWorkshop()});
const CRATES=[{n:'Field crate',d:'Camo, digital, hazard, racing, facet',pats:['solid','twotone','camo','digital','hazard','topo','carbon','splatter','tiger','hex','stripe','shard'],col:'#c8a46a'},{n:'Neon crate',d:'Circuit, plasma, glitch, prism, singularity',pats:['circuit','glitch','hex','fade','galaxy','web','carbon','splatter','damascus','plasma','holo','void'],col:'#ff2bd6'},{n:'Legend crate',d:'Marble, gildwork, inferno, prism, singularity',pats:['marble','fade','damascus','flames','galaxy','web','scales','tiger','glitch','plasma','goldleaf','holo','void'],col:'#e8b923',luck:1},{n:'Vault crate',d:'Epic or better, always pristine',pats:PATS.map(p=>p[0]),col:'#5ff2e0',cost:500,odds:[0,0,0,62,28,10],wear:.069}];
const ODDS=[[40,28,17,9,4.5,1.5],[18,24,26,18,10,4]];
function rollItem(ci,dummy){const Cr=CRATES[ci];const pool=SKINS.filter(s=>Cr.pats.includes(s.pat));const od=Cr.odds||ODDS[Cr.luck?1:0];let x=Math.random()*100,t=0;for(;t<5;t++){x-=od[t];if(x<0)break}
  let cand=[];for(let tt=t;tt>=0&&!cand.length;tt--)cand=pool.filter(s=>s.tier===tt);if(!cand.length)cand=pool;const sk=cand[(Math.random()*cand.length)|0];
  return {u:dummy?-1:S.uid++,s:sk.id,arch:(Math.random()*ARCH.length)|0,seed:(Math.random()*1000)|0,wear:+(Math.pow(Math.random(),1.3)*(Cr.wear||1)).toFixed(4),tr:Math.random()<.1?1:0,k:0}}
// Only finishes that cost something to get (extracted or from a Vault crate, marked v) are worth cores.
// Free crates would otherwise be an endless source of them.
const SALV=[5,10,25,100,200,400];
const worth=it=>it.v?SALV[skinOf(it).tier]:0;
const isEquipped=it=>Object.values(S.wskin).includes(it.u);
function addFinish(it){S.inv.push(it);if(S.inv.length<=400)return;
  let k=-1;S.inv.forEach((x,i)=>{if(x!==it&&!isEquipped(x)&&(k<0||skinOf(x).tier<skinOf(S.inv[k]).tier))k=i});S.inv.splice(Math.max(0,k),1)}
function itemCard(it,act){const sk=skinOf(it);return `<div class="card" style="--r:${RAR[sk.tier][1]}"><img class="sw" src="${thumb(it)}" alt=""><b style="color:${RAR[sk.tier][1]}">${esc(sk.name)}</b><small>${ARCH[it.arch].cls} · ${RAR[sk.tier][0]}</small><small>${wearName(it.wear)} ${it.wear.toFixed(3)} · pattern #${it.seed}</small>${it.tr?`<small class="tr">Kill tracker: ${it.k}</small>`:''}${act?isEquipped(it)?'<small>Equipped</small>':`<button class="sv" data-sv="${it.u}">${worth(it)?'Salvage +'+worth(it):'Discard'}</button>`:''}</div>`}
function renderCrates(){$('stash').textContent=S.stash|0;$('crates').innerHTML=CRATES.map((c,i)=>`<button data-c="${i}" style="--cc:${c.col}" ${opening||(c.cost||0)>(S.stash|0)?'disabled':''}><b>${c.n}</b><small>${c.d}</small><span>${c.cost?c.cost+' cores':'Open free'}</span></button>`).join('');renderInv()}
function renderInv(){const inv=S.inv.slice().sort((a,b)=>skinOf(b).tier-skinOf(a).tier||b.u-a.u);$('invn').textContent='('+inv.length+')';$('invgrid').innerHTML=inv.slice(0,240).map(it=>itemCard(it,true)).join('')||'<p class="muted">Empty. Open a crate.</p>'}
// First click asks, second click removes.
pick('invgrid',b=>{const it=S.inv.find(x=>x.u===+b.dataset.sv);if(!it)return;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Click again';return}
  if(isEquipped(it))return;S.stash=(S.stash|0)+worth(it);S.inv=S.inv.filter(x=>x!==it);saveS();renderCrates()});
pick('crates',b=>{const i=+b.dataset.c;if(!opening&&(CRATES[i].cost||0)<=(S.stash|0))openCrate(i)});
function openCrate(ci){opening=true;initAudio();const win=rollItem(ci);const reel=$('reel'),wrap=$('reelwrap');wrap.style.display='block';$('drop').style.display='none';
  const cards=[];for(let i=0;i<46;i++)cards.push(i===40?win:rollItem(ci,true));
  reel.innerHTML=cards.map(it=>{const sk=skinOf(it);return `<div style="--r:${RAR[sk.tier][1]}"><img class="sw" src="${thumb(it)}" alt=""><b>${esc(sk.name)}</b><br>${ARCH[it.arch].cls}</div>`}).join('');
  reel.style.transition='none';reel.style.transform='translateX(0)';void reel.offsetWidth;
  const x=40*116+55-wrap.clientWidth/2+rnd(-45,45);
  const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;const dur=fast?.3:4.8;
  reel.style.transition=`transform ${dur}s cubic-bezier(.12,.72,.14,1)`;reel.style.transform=`translateX(${-x}px)`;
  if(!fast)for(let k=0;k<24;k++){const t=dur*(1-Math.pow(1-k/24,.45));setTimeout(()=>tone(900,800,.02,.05),t*1000)}
  setTimeout(()=>{opening=false;S.stash=(S.stash|0)-(CRATES[ci].cost||0);if(CRATES[ci].cost)win.v=1;addFinish(win);saveS();const d=$('drop');d.style.setProperty('--r',RAR[skinOf(win).tier][1]);d.innerHTML='<small>You got</small>'+itemCard(win);d.style.display='block';tone(500,1200,.3,.12,'triangle');lastWin=win;renderCrates();
    if(tab==='collection'&&sub.collection==='crates'){$('pv-crates').hidden=false;previewGun(CAT[win.arch*11],win);d.scrollIntoView({block:'nearest'})}},dur*1000+200);
  renderCrates()}
const HELM={std:'Standard',dome:'Dome',crest:'Crest',horn:'Horned',hood:'Hooded'};
function shThumb(s){const k='sh'+s.n;return thumbCache[k]||(thumbCache[k]=patternCanvas(s.pat,[hx(s.a),hx(s.s),hx(s.v)],7,0).toDataURL())}
function previewPlayerChar(){const h=makeHuman(SHOOTERS[S.shooter]||SHOOTERS[0],false,undefined,{pcls:S.pcls|0,preview:true});h.position.y=-1.15;setPv(h,5.4,0);pvPivot.rotation.set(0,Math.PI+.5,0)}
function renderChar(){$('chargrid').innerHTML=SHOOTERS.map((s,i)=>`<button data-i="${i}" aria-pressed="${S.shooter===i}"><i style="background:${s.pat?`url(${shThumb(s)}) center/cover`:`linear-gradient(135deg,${hx(s.a)} 55%,${hx(s.s)} 55%)`}"></i><b>${s.n}</b><small>${BODYN[s.b||'std']} · ${HELM[s.h]} helmet</small></button>`).join('');$('charname').textContent=SHOOTERS[S.shooter].n;previewPlayerChar()}
pick('chargrid',b=>{S.shooter=+b.dataset.i;saveS();renderChar()});
