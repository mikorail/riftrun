/* ---------- daily challenge ---------- */
const DAILY_TWISTS=[
  {id:'head',n:'Double headshots',d:'Headshots deal double damage.',ic:'head'},
  {id:'lowgrav',n:'Low gravity',d:'Gravity is cut nearly in half.',ic:'spd'},
  {id:'noregen',n:'No health regen',d:'Health does not regenerate on its own.',ic:'heal'},
  {id:'titan2',n:'Double Titan charge',d:'Titan meters charge twice as fast.',ic:'titan'},
  {id:'rusher',n:'All rushers',d:'Every bot is a shotgun rusher.',ic:'shotgun'},
];
const DIFFN=['Easy','Normal','Hard'];
function dailyKey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayNum(k){const p=String(k||'').split('-').map(Number);return p.length===3&&p.every(Number.isFinite)?Math.round(Date.UTC(p[0],p[1]-1,p[2])/86400000):NaN}
function dailySeed(k){let h=2166136261;for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)%233280}
function dailyFor(k){
  const date=k||dailyKey(),sd=dailySeed(date),r=srng(sd);r();r();
  const mPool=MODES.map((_,i)=>i).filter(i=>MODES[i].id!=='gun'&&MODES[i].id!=='snipe'&&MODES[i].id!=='descent');
  const mode=mPool[(r()*mPool.length)|0],mo=MODES[mode];
  const mapPool=MAPS.map((_,i)=>i).filter(i=>mapFits(MAPS[i],mo));
  const map=mapPool[(r()*mapPool.length)|0];
  const diff=(r()*DIFF.length)|0;
  const pcls=(r()*PCLASS.length)|0;
  const tcls=(r()*TCLASS.length)|0;
  const sig=PCLASS[pcls].sig||null;
  const archs=ARCH.map((_,i)=>i),load=[];
  if(sig){load.push(sig);const sa=getSpec(sig).arch,ix=archs.indexOf(sa);if(ix>=0)archs.splice(ix,1)}
  while(load.length<4&&archs.length){const ai=archs.splice((r()*archs.length)|0,1)[0];load.push('c'+(ai*11+((r()*11)|0)))}
  const tPool=DAILY_TWISTS.filter(t=>!mo.noTitan||t.id!=='titan2');
  const twist=tPool[(r()*tPool.length)|0];
  return {date,seed:sd,mode,map,diff,pcls,tcls,load,twist};
}
const dailyToday=()=>dailyFor(dailyKey());
const dailyBest=d=>S.daily.date===d?(S.daily.best|0):0;
function dailyStreak(d){if(!S.daily.last)return 0;const gap=dayNum(d)-dayNum(S.daily.last);return gap===0||gap===1?(S.daily.streak|0):0}
const dailyScore=(kills,heads,win,deaths)=>Math.max(0,(kills|0)*100+(heads|0)*50+(win?1000:0)-(deaths|0)*50);
function recordDaily(runDate,score){
  const prevPlayed=S.daily.date===runDate,prevBest=prevPlayed?(S.daily.best|0):-1;
  if(prevPlayed)S.daily.best=Math.max(S.daily.best|0,score);
  else{S.daily.date=runDate;S.daily.best=score}
  const gap=S.daily.last?dayNum(runDate)-dayNum(S.daily.last):NaN;
  if(!S.daily.last||Number.isNaN(gap)||gap>1){S.daily.streak=1;S.daily.last=runDate}
  else if(gap===1){S.daily.streak=(S.daily.streak|0)+1;S.daily.last=runDate}
  else if(gap===0){S.daily.streak=Math.max(1,S.daily.streak|0)}
  return {score,best:S.daily.best,isNew:prevBest<0||score>prevBest,streak:S.daily.streak};
}
function applyDailyGrav(){GRAV=28*TH.grav*(dailyTwist()==='lowgrav'?(TH.grav<1?.7:.55):1)}
function renderDaily(){
  const el=$('daily');if(!el)return;
  const d=dailyToday(),mo=MODES[d.mode],mp=MAPS[d.map],pc=PCLASS[d.pcls],tc=TCLASS[d.tcls];
  const played=S.daily.date===d.date,best=dailyBest(d.date),st=dailyStreak(d.date);
  const guns=d.load.map(id=>esc(getSpec(id).name));
  const modeGear=['br','loot','bomb'].includes(mo.id);
  el.innerHTML=`<div class="dtop"><div><small class="dtag">Daily challenge · ${esc(d.date)}</small><b>${esc(mo.n)} · ${esc(mp[0])}</b></div><div class="dstats"><div><small>Best today</small><b>${played?best:'-'}</b></div><div><small>Streak</small><b>${st} ${st===1?'day':'days'}</b></div></div></div>`
    +`<div class="dtwist">${uiIcon(d.twist.ic,'dic')}<div><b>Twist: ${esc(d.twist.n)}</b><small>${esc(d.twist.d)}</small></div></div>`
    +`<div class="dmeta"><span><b>Difficulty</b> ${DIFFN[d.diff]}</span><span><b>Pilot</b> ${esc(pc.n)}</span><span><b>Titan</b> ${esc(tc.n)}${mo.noTitan?' (off)':''}</span></div>`
    +`<div class="dguns"><small>${modeGear?'Weapons (mode uses starting gear)':'Weapons'}</small><div>${guns.map(n=>`<span>${n}</span>`).join('')}</div></div>`
    +`<button id="dailyplay" class="big">Play challenge</button>`;
}
function startDaily(){
  initAudio();if(ac&&ac.state==='suspended')ac.resume();
  DAILY_RUN=dailyToday();
  startMatch();
  state='starting';if(noLock)resumeGame();else lock();
  setTimeout(()=>{if(state==='starting'){noLock=true;resumeGame()}},700);
}
$('daily').addEventListener('click',e=>{if(e.target.closest('#dailyplay'))startDaily()});
