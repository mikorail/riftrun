const V3=THREE.Vector3;
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const hyp=Math.hypot;
let seed=11;const srand=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};

/* ---------- settings ---------- */
const S={bots:8,diff:1,sens:1,map:0,randMap:false,mode:0,load:['c0','c11','c22','c33'],dual:[0,0,0,0],wskin:{},inv:[],customs:[],shooter:0,uid:1,style:0,stash:0,vol:.6,fov:88,invY:0,shadows:1,stats:{},badges:{},melee:0,small:0,keys:{},tcls:0,pcls:0,draft:0,relics:[],rd:null,daily:{date:'',best:0,streak:0,last:''}};
try{Object.assign(S,JSON.parse(localStorage.getItem('riftrun')||'{}'))}catch(e){}
for(const k of ['load','inv','customs'])if(!Array.isArray(S[k]))S[k]=k==='load'?['c0','c11','c22','c33']:[];if(typeof S.wskin!=='object'||!S.wskin)S.wskin={};while(S.load.length<4)S.load.push('c0');
if(!Array.isArray(S.dual))S.dual=[0,0,0,0];while(S.dual.length<4)S.dual.push(0);S.dual=S.dual.slice(0,4).map(v=>v?1:0);
const isMeleeId=id=>typeof id==='string'&&id[0]==='m';
const meleeIdx=id=>{const n=+id.slice(1);return Number.isInteger(n)&&MELEES[n]?n:0};
const meleeId=i=>'m'+(MELEES[i]?i:0);
// Append-only: gauntlet ids ('g0', ...) are stored in saves.
const GAUNTLETS=[
 {n:'Elemental gauntlets',d:'Left-click fire bolt, right-click frost bolt, middle-click thermal surge.',
  fire:{n:'Fire bolt',cd:.48,dmg:42,tdmg:85,burn:2.0},
  frost:{n:'Frost bolt',cd:1.35,dmg:24,tdmg:55,slow:2.8},
  surge:{n:'Thermal surge',cd:7.5,r:8.5,dmg:38,tdmg:140,push:13}}
];
const isGauntletId=id=>typeof id==='string'&&id[0]==='g';
const gauntletIdx=id=>{const n=+id.slice(1);return Number.isInteger(n)&&GAUNTLETS[n]?n:0};
const gauntletId=i=>'g'+(GAUNTLETS[i]?i:0);
S.stats=Object.assign({played:0,won:0,kills:0,deaths:0,heads:0,wave:0,haul:0},S.stats);
S.daily=Object.assign({date:'',best:0,streak:0,last:''},typeof S.daily==='object'&&S.daily?S.daily:{});
if(typeof S.keys!=='object'||!S.keys)S.keys={};
if(typeof S.badges!=='object'||!S.badges)S.badges={};
if(!Array.isArray(S.relics))S.relics=[];
// Rift Descent: banked souls, the pile left by the last death, unlock ranks
{const r=S.rd&&typeof S.rd==='object'?S.rd:{},u=r.up||{},d=r.drop,m=r.mods||{},n=(v,hi)=>clamp(v|0,0,hi);
  S.rd={...r,souls:n(r.souls,1e9),drop:d&&n(d.n,1e9)?{n:n(d.n,1e9),room:n(d.room,11)}:null,up:{hp:n(u.hp,3),dash:n(u.dash,1),slot:n(u.slot,1)},mods:{seal:n(m.seal,1),piton:n(m.piton,1),filter:n(m.filter,1),signal:n(m.signal,1)},magpie:n(r.magpie,1),learned:n(r.learned,1)}}
const saveS=()=>{try{localStorage.setItem('riftrun',JSON.stringify(S))}catch(e){}};
const DIFF=[{acc:.34,dmg:6,react:.65,agg:.8,spd:.9},{acc:.5,dmg:8,react:.4,agg:1,spd:1},{acc:.66,dmg:10,react:.25,agg:1.25,spd:1.08}];
let DAILY_RUN=null;
const curDiff=()=>DAILY_RUN?DAILY_RUN.diff:(S.diff|0);
const dailyTwist=()=>DAILY_RUN?DAILY_RUN.twist.id:'';
const titanChargeMul=()=>dailyTwist()==='titan2'?2:1;
function seg(id,key,fn){const el=$(id);const upd=()=>{for(const b of el.children)b.setAttribute('aria-pressed',String(+b.dataset.v===S[key]))};el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[key]=+b.dataset.v;saveS();upd();if(fn)fn()});upd()}
seg('sbots','bots');seg('sdiff','diff');
seg('sinv','invY');seg('sdraft','draft');seg('sshad','shadows',()=>applyShadowSetting());
function slider(id,key,lo,hi,def,fn){const el=$(id);const v=+S[key];S[key]=Number.isFinite(v)?clamp(v,lo,hi):def;el.value=S[key];el.addEventListener('input',()=>{S[key]=+el.value;saveS();if(fn)fn()})}
slider('vol','vol',0,1,.6,()=>setVolume());slider('fov','fov',70,110,88);
$('sens').value=S.sens;$('sens').addEventListener('input',e=>{S.sens=+e.target.value;saveS()});
const C={orange:0xff7a2e};
