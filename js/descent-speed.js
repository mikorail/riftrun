/* ---------- Rift Descent speedrun: a seed code fixes what a run rolls, a real-time clock with biome splits, the best run's ghost, hold to restart ---------- */
// Times, ghosts, the seed code and the switch live in their own key, so the riftrun save is never touched.
const RD_SPKEY='riftrun-speed',RD_GHOSTHZ=4,RD_GHOSTMAX=2*3600*RD_GHOSTHZ,RD_GHOSTS=3,RD_SEEDS=30,RD_HOLD=.7;
// What a code rolls changed with the Neon biome. A best from before is kept in storage but not compared, and the next finished run replaces it.
const RD_COURSE=2,rdBest=code=>{const r=RDSR.seeds[code];return r&&r.v===RD_COURSE?r:null};
const rdSeedCode=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)||'RIFT';
function rdSpeedLoad(){
  let d=null;try{d=JSON.parse(localStorage.getItem(RD_SPKEY))}catch(e){}
  d=d&&typeof d==='object'?d:{};
  const seeds={};for(const [k,r] of Object.entries(d.seeds&&typeof d.seeds==='object'?d.seeds:{}))
    if(r&&r.t>0&&Array.isArray(r.splits))seeds[k]={t:+r.t,splits:r.splits.map(Number),at:+r.at||0,...(r.v?{v:r.v|0}:{}),...(Array.isArray(r.g)?{g:r.g}:{})};
  return {on:d.on?1:0,code:rdSeedCode(d.code),seeds};
}
const RDSR=rdSpeedLoad();
function rdSpeedSave(){
  const put=()=>localStorage.setItem(RD_SPKEY,JSON.stringify(RDSR));
  try{put()}catch(e){for(const k in RDSR.seeds)delete RDSR.seeds[k].g;try{put()}catch(e){}} // full: the times matter more than the ghosts
}

/* the run generator. Outside a speedrun it is RD.rng. In one, every roll gets its own stream from the code, what it is for
   and how often that was asked, so fights, which keep drawing from RD.rng, can't shift it. */
function rdGen(key){
  const R=RD.sr;if(!R)return RD.rng;
  const n=R.n[key]=(R.n[key]|0)+1;let h=2166136261;
  for(const c of `${R.code}|${key}|${n}`)h=Math.imul(h^c.charCodeAt(0),16777619);
  const rand=srng((h>>>0)%233280);rand();rand();return rand;
}

/* the ghost: one see-through figure */
const RD_GHOSTMAT=new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.3,depthWrite:false});
const RD_GHOSTGEO=[new THREE.CylinderGeometry(.32,.26,1.35,10).translate(0,.68,0),new THREE.SphereGeometry(.24,10,8).translate(0,1.66,0)];
for(const g of RD_GHOSTGEO)g.userData.shared=true;

/* one run. From rdStart and rdClear */
function rdSpeedStart(){
  rdSpeedEnd();if(!RDSR.on)return;
  const best=rdBest(RDSR.code),g=new THREE.Group();
  for(const geo of RD_GHOSTGEO)g.add(new THREE.Mesh(geo,RD_GHOSTMAT));
  g.visible=false;scene.add(g);
  RD.sr={code:RDSR.code,n:{},t:0,last:null,hold:0,splits:[],best,ghost:g,path:[],done:false,note:'',isNew:false};
}
function rdSpeedEnd(){const R=RD.sr;if(!R)return;RD.sr=null;scene.remove(R.ghost);freeGeo(R.ghost)}

const rdFmt=t=>{const d=Math.floor(t*10+1e-6);return `${Math.floor(d/600)}:${String(Math.floor(d/10)%60).padStart(2,'0')}.${d%10}`};
const rdDelta=d=>`${d<0?'-':'+'}${Math.abs(d).toFixed(1)} s`;

// From rdTick, before anything that can return early. True when it restarted the run.
function rdSpeedTick(dt){
  const R=RD.sr,now=perf();
  // Wall time, not the clamped frame step. resumeGame sets last, so the pause menu is left out.
  // The Magpie's nest is a detour: its time is left out, so runs with and without it compare.
  if(!R.done&&!P.dead&&!RD.nest&&R.last!==null)R.t+=now-R.last;
  R.last=now;
  R.hold=keys.Backspace?R.hold+dt:0;
  if(R.hold>=RD_HOLD){rdClear();startMatch();RD.sr.last=perf();tone(700,350,.2,.14,'square');return true}
  if(R.done||P.dead)return false;
  const node=RD.trap?-1:RD.echo?-2:RD.nest?-3:RD.room,at=[node,...P.p.map(v=>Math.round(v*10))];
  while(R.path.length<RD_GHOSTMAX*4&&R.path.length/4<=R.t*RD_GHOSTHZ)R.path.push(...at);
  const G=R.best&&R.best.g,x=R.t*RD_GHOSTHZ,i=Math.floor(x)*4;
  R.ghost.visible=!!G&&G[i]===node&&i+3<G.length;
  if(R.ghost.visible){
    // blend toward the next sample, unless the ghost changed rooms or was put back from a fall
    const j=G[i+4]===node&&i+7<G.length&&hyp(G[i+5]-G[i+1],G[i+7]-G[i+3])<80?i+4:i,k=x%1;
    R.ghost.position.set(...[1,2,3].map(a=>(G[i+a]+(G[j+a]-G[i+a])*k)/10));
  }
  return false;
}
// A boss is down: returns the split for the banner.
function rdSpeedSplit(){
  const R=RD.sr,k=R.splits.length,b=R.best&&R.best.splits[k];
  R.splits.push(R.t);
  R.note=`${RD.echo?'Echo':RD_BIOMES[RD.seq[RD.room].bio].n} <b>${rdFmt(R.t)}${b?` (${rdDelta(R.t-b)})`:''}</b>`;
  return ` · ${rdFmt(R.t)}${b?` (${rdDelta(R.t-b)})`:''}`;
}
// A best from before the Echo has a split less and ends earlier, so the first finished run replaces it.
const rdComparable=R=>!!R.best&&R.best.splits.length>=R.splits.length;
// From rdSettle on a win. Only a finished run sets a best and leaves a ghost.
function rdSpeedFinish(){
  const R=RD.sr;if(R.done)return;R.done=true;
  if(rdComparable(R)&&R.best.t<=R.t)return;
  R.isNew=true;
  RDSR.seeds[R.code]={v:RD_COURSE,t:R.t,splits:R.splits.slice(),at:Date.now(),g:R.path};
  Object.keys(RDSR.seeds).sort((a,b)=>RDSR.seeds[b].at-RDSR.seeds[a].at).forEach((k,i)=>{if(i>=RD_SEEDS)delete RDSR.seeds[k];else if(i>=RD_GHOSTS)delete RDSR.seeds[k].g});
  rdSpeedSave();
}
function rdSpeedResult(){
  const R=RD.sr,b=R.best;
  if(!R.done)return ` · Speedrun ${R.code} · ${rdFmt(R.t)}`;
  return ` · Speedrun ${R.code} · ${rdFmt(R.t)} · ${R.isNew?'new best'+(rdComparable(R)?` (${rdDelta(R.t-b.t)})`:''):`best ${rdFmt(b.t)}`}`;
}
// Part of the line under the health bar.
function rdSpeedHud(){
  const R=RD.sr;
  return `<span>Clock <b>${rdFmt(R.t)}</b></span><span>Seed <b>${R.code}</b></span>${R.best?`<span>Best <b>${rdFmt(R.best.t)}</b></span>`:''}${R.note?`<span>${R.note}</span>`:''}${R.hold>0?'<span><b>Hold to restart…</b></span>':''}`;
}

/* menu: the Speedrun box above Souls on the Play screen */
const rdBestLine=()=>{const b=rdBest(RDSR.code);return b?`Best <b>${rdFmt(b.t)}</b> · splits ${b.splits.map(rdFmt).join(' / ')}`:'No finished run on this code yet.'};
const rdSpeedEl=document.createElement('div');rdSpeedEl.id='rdspeed';rdSpeedEl.className='rdbox';$('rdsouls').before(rdSpeedEl);
function rdSpeedMenu(){
  rdSpeedEl.innerHTML=`<b>Speedrun</b><button class="opt unlock" data-a="on" aria-pressed="${!!RDSR.on}"><span>Timed run</span><em>${RDSR.on?'On':'Off'}</em></button>`+
    (RDSR.on?`<div class="rdseed"><label for="rdcode">Seed code</label><input id="rdcode" maxlength="8" spellcheck="false" autocomplete="off" value="${RDSR.code}"><button class="opt" data-a="new">New</button></div>`+
      `<p id="rdbest">${rdBestLine()}</p>`+
      `<p>Same code, same rooms, drops and shop stock. No health, dash or gun slot unlocks, all modules, no souls. Hold ${kb('Backspace')} (Back+Y on a controller) to restart.</p>`:'');
}
rdSpeedEl.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.a==='on')RDSR.on=RDSR.on?0:1;
  else RDSR.code=Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random()*32)|0]).join('');
  rdSpeedSave();keepFocus(rdSpeedMenu);placePlay();
});
// No rebuild here: change fires on the way to a click, which would remove the button being clicked.
rdSpeedEl.addEventListener('change',e=>{if(e.target.id!=='rdcode')return;e.target.value=RDSR.code=rdSeedCode(e.target.value);rdSpeedSave();$('rdbest').innerHTML=rdBestLine()});
