const V3=THREE.Vector3;
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const hyp=Math.hypot;
let seed=11;const srand=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};

/* ---------- settings ---------- */
const S={bots:8,diff:1,sens:1,map:0,randMap:false,mode:0,load:['c0','c11','c22','c33'],wskin:{},inv:[],customs:[],shooter:0,uid:1,style:0,stash:0,vol:.6,fov:88,invY:0,stats:{},badges:{},melee:0,small:0,keys:{},tcls:0,pcls:0,draft:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('riftrun')||'{}'))}catch(e){}
for(const k of ['load','inv','customs'])if(!Array.isArray(S[k]))S[k]=k==='load'?['c0','c11','c22','c33']:[];if(typeof S.wskin!=='object'||!S.wskin)S.wskin={};while(S.load.length<4)S.load.push('c0');
S.stats=Object.assign({played:0,won:0,kills:0,deaths:0,heads:0,wave:0,haul:0},S.stats);
if(typeof S.keys!=='object'||!S.keys)S.keys={};
if(typeof S.badges!=='object'||!S.badges)S.badges={};
const saveS=()=>{try{localStorage.setItem('riftrun',JSON.stringify(S))}catch(e){}};
const DIFF=[{acc:.34,dmg:6,react:.65,agg:.8,spd:.9},{acc:.5,dmg:8,react:.4,agg:1,spd:1},{acc:.66,dmg:10,react:.25,agg:1.25,spd:1.08}];
function seg(id,key){const el=$(id);const upd=()=>{for(const b of el.children)b.setAttribute('aria-pressed',String(+b.dataset.v===S[key]))};el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[key]=+b.dataset.v;saveS();upd()});upd()}
seg('sbots','bots');seg('sdiff','diff');
seg('sinv','invY');seg('sdraft','draft');
function slider(id,key,lo,hi,def,fn){const el=$(id);const v=+S[key];S[key]=Number.isFinite(v)?clamp(v,lo,hi):def;el.value=S[key];el.addEventListener('input',()=>{S[key]=+el.value;saveS();if(fn)fn()})}
slider('vol','vol',0,1,.6,()=>setVolume());slider('fov','fov',70,110,88);
$('sens').value=S.sens;$('sens').addEventListener('input',e=>{S.sens=+e.target.value;saveS()});
const C={orange:0xff7a2e};
