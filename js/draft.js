/* ---------- power draft ---------- */
// Before a match you and a rival take turns banning and picking powers. Banned powers are gone for
// everyone. Your picks also apply to bots on your team; every enemy bot uses the rival's picks.
const POWERS=[
 {k:'grapple',n:'Grapple',d:'Swing, or pull an enemy in',w:9},{k:'phase',n:'Phase shift',d:'Untouchable for a moment',w:9},{k:'stim',n:'Stim',d:'Run faster',w:7},
 {k:'time',n:'Time bend',d:'Slow down everyone else',w:8,solo:1},{k:'pulse',n:'Pulse blade',d:'See enemies through walls',w:6},{k:'holo',n:'Holo decoy',d:'A running copy of you',w:4},
 {k:'frag',n:'Frag grenade',d:'Explodes after a bounce',w:7},{k:'smoke',n:'Smoke',d:'Blocks sight',w:5},{k:'flash',n:'Flashbang',d:'Blinds whoever looks',w:6},{k:'emp',n:'EMP',d:'Silences powers, hurts Titans',w:7},{k:'grav',n:'Gravity grenade',d:'Freezes movement in a radius',w:6},
 {k:'mine',n:'Arc mine',d:'Stuns and silences',w:5},{k:'harpoon',n:'Harpoon',d:'Drags a target to you',w:6},{k:'portal',n:'Portal',d:'Link two spots to teleport through',w:6,solo:1},{k:'titan',n:'Titan call',d:'Call Titans from the sky',w:10},
];
// me/them take turns; 'ban' removes a power, 'pick' claims it.
const ORDER=[['me','ban'],['them','ban'],['me','ban'],['them','ban'],['me','pick'],['them','pick'],['them','pick'],['me','pick'],['me','pick'],['them','pick'],['them','pick'],['me','pick']];
const DRAFT={on:false,ready:false,step:0,ban:[],me:[],them:[],pool:[],timer:0,last:''};
const allowed=(own,k)=>!DRAFT.on||(own==='p'||modeOf().team&&own.team===0?DRAFT.me:DRAFT.them).includes(k);
const powerName=k=>POWERS.find(p=>p.k===k).n;
const draftFree=k=>![...DRAFT.ban,...DRAFT.me,...DRAFT.them].includes(k);
function openDraft(){const m=MODES[S.mode]||MODES[0];Object.assign(DRAFT,{ready:false,step:0,ban:[],me:[],them:[],last:'',pool:POWERS.filter(p=>p.k!=='titan'||!m.noTitan)});
  $('draft').style.display='flex';$('panel').inert=true;renderDraft();const b=$('draftgrid').querySelector('button');if(b)b.focus()}
function closeDraft(){clearTimeout(DRAFT.timer);$('draft').style.display='none';$('panel').inert=false}
function draftTake(k){const s=ORDER[DRAFT.step];if(!s||!draftFree(k))return;const [who,act]=s;(act==='ban'?DRAFT.ban:DRAFT[who]).push(k);
  DRAFT.last=`${who==='me'?'You':'Rival'} ${act==='ban'?'banned':'picked'} ${powerName(k)}.`;DRAFT.step++;tone(act==='ban'?300:700,act==='ban'?150:1000,.12,.1,'triangle');renderDraft()}
// The rival leans toward strong powers and never picks one bots can't use.
function rivalTurn(){const act=ORDER[DRAFT.step][1],m=MODES[S.mode]||MODES[0];
  let c=DRAFT.pool.filter(p=>draftFree(p.k));if(act==='pick'){const u=c.filter(p=>!p.solo&&!(p.k==='titan'&&m.noBotTitan));if(u.length)c=u}
  let x=Math.random()*c.reduce((a,p)=>a+p.w*p.w,0),r=c[0];for(const p of c){r=p;x-=p.w*p.w;if(x<=0)break}draftTake(r.k)}
function renderDraft(){const s=ORDER[DRAFT.step],mine=s&&s[0]==='me';clearTimeout(DRAFT.timer);
  $('draftturn').textContent=!s?'Draft complete':mine?(s[1]==='ban'?'Your turn: ban a power for everyone':'Your turn: pick a power'):`Rival is ${s[1]==='ban'?'banning':'picking'}…`;
  $('draftlast').textContent=DRAFT.last||'2 bans and 4 picks each.';
  $('draftgrid').innerHTML=DRAFT.pool.map(p=>{const st=DRAFT.ban.includes(p.k)?'Banned':DRAFT.me.includes(p.k)?'Yours':DRAFT.them.includes(p.k)?'Rival':'';
    return `<button data-p="${p.k}" class="${st.toLowerCase()}" ${st||!mine?'disabled':''}><div class="dhead">${uiIcon(p.k,'dic')}<b>${p.n}</b></div><small>${p.d}</small><em>${st}</em></button>`}).join('');
  const row=a=>a.map(k=>`<span class="dchip">${uiIcon(k,'mic')}${powerName(k)}</span>`).join('')||'<span>None yet</span>';$('draftme').innerHTML=row(DRAFT.me);$('draftthem').innerHTML=row(DRAFT.them);$('draftban').innerHTML=row(DRAFT.ban);
  $('draftgo').disabled=!!s;if(!s)$('draftgo').focus();else if(mine){const b=$('draftgrid').querySelector('button:not(:disabled)');if(b)b.focus()}else DRAFT.timer=setTimeout(rivalTurn,matchMedia('(prefers-reduced-motion: reduce)').matches?200:750)}
$('draftgrid').addEventListener('click',e=>{const b=e.target.closest('button'),s=ORDER[DRAFT.step];if(b&&!b.disabled&&s&&s[0]==='me')draftTake(b.dataset.p)});
$('draftgo').addEventListener('click',()=>{if(ORDER[DRAFT.step])return;closeDraft();DRAFT.ready=true;$('play').click()});
$('draftcancel').addEventListener('click',()=>{closeDraft();$('play').focus()});
addEventListener('keydown',e=>{if(e.code==='Escape'&&$('draft').style.display==='flex'){closeDraft();$('play').focus()}});
// Moves to the next grenade type you are allowed to throw; n = 0 keeps the current one if it is fine.
function cycleNade(n){for(let i=n;i<NADES.length+n;i++){const j=(P.nade+i)%NADES.length;if(allowed('p',NADES[j])){P.nade=j;return}}}
