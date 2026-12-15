/* ---------- weapons ---------- */
const ARCH=[
 {id:'ar',tag:'AR',cls:'Assault rifle',auto:1,rate:.095,dmg:24,head:1.7,mag:30,rel:1.7,spread:.014,ads:.004,kick:.012,sfx:'rifle',rl:.42,bl:.3,hg:1,magT:'curve',stock:'solid',sight:'dot'},
 {id:'smg',tag:'SMG',cls:'SMG',auto:1,rate:.062,dmg:15,head:1.5,mag:40,rel:1.5,spread:.028,ads:.012,kick:.008,sfx:'smg',rl:.32,bl:.16,hg:0,magT:'long',stock:'wire',sight:'holo'},
 {id:'sniper',tag:'SR',cls:'Sniper',auto:0,rate:1.05,dmg:85,head:2.2,mag:5,rel:2.3,spread:.09,ads:.0006,kick:.07,sfx:'sniper',rl:.55,bl:.62,hg:0,magT:'box',stock:'cheek',sight:'scope'},
 {id:'shotgun',tag:'SG',cls:'Shotgun',auto:0,rate:.75,dmg:13,pellets:9,head:1.4,mag:6,rel:2,spread:.075,ads:.06,kick:.06,sfx:'shotgun',rl:.36,bl:.56,hg:0,magT:'tube',stock:'solid',sight:'bead'},
 {id:'lmg',tag:'LMG',cls:'LMG',auto:1,rate:.085,dmg:22,head:1.5,mag:80,rel:3.6,spread:.03,ads:.012,kick:.011,sfx:'rifle',rl:.5,bl:.38,hg:1,magT:'drum',stock:'heavy',sight:'dot'},
 {id:'pistol',tag:'P',cls:'Pistol',auto:0,rate:.14,dmg:28,head:1.8,mag:12,rel:1.2,spread:.016,ads:.008,kick:.02,sfx:'pistol',rl:.2,bl:.05,hg:0,magT:'grip',stock:'none',sight:'iron',pistol:1},
 {id:'dmr',tag:'DMR',cls:'Marksman',auto:0,rate:.28,dmg:46,head:2,mag:15,rel:2,spread:.03,ads:.002,kick:.03,sfx:'rifle',rl:.5,bl:.44,hg:1,magT:'box',stock:'cheek',sight:'scope2'},
 {id:'burst',tag:'BR',cls:'Burst rifle',auto:0,burst:3,rate:.34,dmg:27,head:1.7,mag:27,rel:1.8,spread:.012,ads:.003,kick:.01,sfx:'rifle',rl:.44,bl:.3,hg:1,magT:'box',stock:'solid',sight:'holo'},
 {id:'revolver',tag:'RV',cls:'Revolver',auto:0,rate:.42,dmg:58,head:1.8,mag:6,rel:2.1,spread:.02,ads:.006,kick:.06,sfx:'sniper',rl:.18,bl:.2,hg:0,magT:'cyl',stock:'none',sight:'iron',pistol:1},
 {id:'autosg',tag:'ASG',cls:'Auto shotgun',auto:1,rate:.24,dmg:10,pellets:8,head:1.3,mag:12,rel:2.4,spread:.085,ads:.07,kick:.04,sfx:'shotgun',rl:.4,bl:.4,hg:1,magT:'drum',stock:'solid',sight:'dot'},
 // proj = fires a projectile from PROJ. New archetypes go last, because catalog ids depend on order.
 {id:'at',tag:'BZ',cls:'Bazooka',auto:0,rate:1.1,dmg:95,tdmg:700,proj:'bazooka',head:1,mag:1,rel:2.2,spread:.012,ads:.002,kick:.06,sfx:'boomlet',rl:.7,bl:.4,hg:0,magT:'none',stock:'none',sight:'dot'},
 {id:'bow',tag:'BW',cls:'Bow',auto:0,rate:.5,dmg:88,tdmg:110,proj:'arrow',head:2,mag:1,rel:.65,spread:.008,ads:.001,kick:.008,sfx:'bow',rl:.2,bl:.1,hg:0,magT:'none',stock:'none',sight:'dot'},
 {id:'spear',tag:'SP',cls:'Spear',auto:0,rate:.8,dmg:125,tdmg:260,proj:'spear',head:1.5,mag:3,rel:2,spread:.01,ads:.003,kick:.015,sfx:'swing',rl:.2,bl:.1,hg:0,magT:'none',stock:'none',sight:'iron'},
 {id:'chain',tag:'CH',cls:'Chain gun',auto:0,rate:.9,dmg:35,tdmg:140,proj:'chain',head:1.5,mag:3,rel:2.1,spread:.01,ads:.002,kick:.03,sfx:'boomlet',rl:.42,bl:.25,hg:1,magT:'drum',stock:'heavy',sight:'holo'},
];
const MAKERS=['Vanta','Kestrel','Halcyon','Brakk','Orrin','Talon','Mire','Solace','Ruck','Quill','Ivory'];
const ZOOM={iron:1.15,bead:1.1,dot:1.35,holo:1.3,scope2:2.2,scope:3.6};
const SIGHTN={iron:'Iron sights',bead:'Bead',dot:'Red dot',holo:'Holo',scope2:'2x scope',scope:'4x scope'};
const STOCKS={none:{sp:1.2,k:1.35,n:'None'},wire:{sp:1,k:1,n:'Light'},solid:{sp:.95,k:.9,n:'Standard'},cheek:{sp:.9,k:.85,n:'Marksman'},heavy:{sp:.85,k:.7,n:'Heavy'}};
const MUZ={none:{n:'None'},brake:{k:.7,n:'Brake'},supp:{d:.94,k:.9,q:1,n:'Suppressor'}};
const GUNCOL=[0x3b464b,0x2f3a3f,0x4a3a30,0x5a5f52,0x2d3340,0x6b5a45,0x3d4a3a,0x23272b,0xb8b4a8,0x7a2e2e];
const CAT=[];
{let s=4242;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 const alts={ar:['dot','holo','scope2','iron'],smg:['holo','dot','iron'],sniper:['scope','scope2'],shotgun:['bead','dot','holo'],lmg:['dot','holo','iron'],pistol:['iron','dot'],dmr:['scope2','scope','dot'],burst:['holo','dot','scope2'],revolver:['iron','dot'],autosg:['dot','holo','bead'],at:['dot','scope2'],bow:['dot','scope2','iron'],spear:['iron','dot'],chain:['holo','dot']};
 const stk={ar:['solid','wire','heavy'],smg:['wire','none','solid'],sniper:['cheek','heavy'],shotgun:['solid','heavy','none'],lmg:['heavy','solid'],pistol:['none'],dmr:['cheek','solid'],burst:['solid','wire'],revolver:['none'],autosg:['solid','heavy'],at:['none','heavy'],bow:['none'],spear:['none'],chain:['heavy','solid']};
 ARCH.forEach((A,a)=>MAKERS.forEach((m,k)=>{const base=k===0;
  CAT.push({id:'c'+(a*11+k),name:`${m} ${A.tag}-${k*3+((r()*3)|0)+1}`,arch:a,bl:base?1:+(0.85+r()*.35).toFixed(2),dmgM:base?1:.9+r()*.2,rateM:base?1:.9+r()*.2,magM:base?1:+(0.8+r()*.5).toFixed(2),spreadM:base?1:.85+r()*.3,
   sight:base?A.sight:alts[A.id][(r()*alts[A.id].length)|0],magT:A.magT,stock:base?A.stock:stk[A.id][(r()*stk[A.id].length)|0],muzzle:base||A.proj||A.pistol&&r()<.5?'none':['none','none','brake','supp'][(r()*4)|0],col:GUNCOL[(r()*GUNCOL.length)|0]})}))}
function getSpec(id){if(id&&id[0]==='u'){const c=S.customs.find(c=>c.id===id);if(c)return c}const n=id&&id[0]==='c'?+id.slice(1):0;return CAT[n]||CAT[0]}
function makeWeapon(s){const A=ARCH[s.arch];const st=STOCKS[s.stock]||STOCKS.solid,mz=MUZ[s.muzzle]||MUZ.none,bl=s.bl;
  return {name:s.name,cls:A.cls,arch:s.arch,auto:A.auto,proj:A.proj,tdmg:A.tdmg,burst:A.burst||0,pellets:A.pellets||1,head:A.head,sfx:A.sfx,
   dmg:A.dmg*s.dmgM*(1+(bl-1)*.3)*(mz.d||1),rate:A.rate*s.rateM,mag:Math.max(1,Math.round(A.mag*s.magM)),
   rel:A.rel*(s.magM>1?1+(s.magM-1)*.45:1-(1-s.magM)*.5),spread:A.spread*s.spreadM*st.sp*(1-(bl-1)*.6),
   ads:(A.id==='sniper'&&s.sight!=='scope'?.004:A.ads)*st.sp*(1-(bl-1)*.6),zoom:ZOOM[s.sight]||1.2,kick:A.kick*st.k*(mz.k||1),quiet:!!mz.q}}
// rate = seconds between swings, swing = animation time, hits = enemies struck per swing.
const MELEES=[
 {n:'Combat knife',d:'Fast. Short reach.',dmg:55,rate:.42,swing:.24,range:2.8,hits:1,push:3},
 {n:'Rift blade',d:'Balanced. Longest reach.',dmg:75,rate:.65,swing:.32,range:3.7,hits:2,push:4},
 {n:'Breach hammer',d:'Slow. Hits a group and knocks them back.',dmg:105,rate:1.1,swing:.5,range:3.2,hits:4,push:13},
 {n:'Battle axe',d:'Heavy chop that cuts through two.',dmg:90,rate:.85,swing:.4,range:3.2,hits:2,push:6},
 {n:'Plasma saber',d:'Quick. Deflects shots from the front while swinging.',dmg:65,rate:.5,swing:.34,range:3.5,hits:3,push:3,parry:1},
 {n:'Riot shield',d:'Bash forward. Stuns, and blocks shots from the front while bashing.',dmg:45,rate:.95,swing:.45,range:3.2,hits:4,push:15,stun:1.3,lunge:12,parry:1},
];
const FIST={n:'Titan fist',dmg:220,t:480,rate:.9,swing:.35,range:7,hits:6,push:18};
let WEAP=[];
// Battle royale and extraction carry limited spare ammo; everywhere else it is endless.
const ammoUnit=w=>Math.max(w.mag,{arrow:8,spear:3,bazooka:2,chain:3}[w.proj]||0); // one reload's worth, for pickups
const startRes=w=>modeOf().scarce?ammoUnit(w)*3:Infinity;

