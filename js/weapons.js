/* ---------- weapons ---------- */
const ARCH=[
 {id:'ar',tag:'AR',cls:'Assault rifle',auto:1,rate:.095,dmg:24,head:1.7,mag:30,rel:1.7,spread:.014,ads:.004,kick:.012,rvert:.013,rhoriz:.009,sfx:'rifle',rl:.42,bl:.3,hg:1,magT:'curve',stock:'solid',sight:'dot',pattern:[[0,0],[0,1],[.05,2],[-.05,3],[.3,3.9],[.75,4.7],[1.15,5.4],[.95,5.9],[.3,6.3],[-.5,6.6],[-1.15,6.8],[-1,6.9]]},
 {id:'smg',tag:'SMG',cls:'SMG',auto:1,rate:.062,dmg:15,head:1.5,mag:40,rel:1.5,spread:.028,ads:.012,kick:.008,rvert:.009,rhoriz:.01,sfx:'smg',rl:.32,bl:.16,hg:0,magT:'long',stock:'wire',sight:'holo',pattern:[[0,0],[0,1],[-.1,2],[.15,2.9],[-.45,3.7],[-.95,4.4],[-.6,5],[.2,5.5],[.95,5.9],[1.2,6.2],[.5,6.4],[-.4,6.5]]},
 {id:'sniper',tag:'SR',cls:'Sniper',auto:0,rate:1.05,dmg:85,head:2.2,mag:5,rel:2.3,spread:.09,ads:.0006,kick:.07,rvert:.07,rhoriz:.01,sfx:'sniper',rl:.55,bl:.62,hg:0,magT:'box',stock:'cheek',sight:'scope',pattern:[]},
 {id:'shotgun',tag:'SG',cls:'Shotgun',auto:0,rate:.75,dmg:13,pellets:9,head:1.4,mag:6,rel:2,spread:.075,ads:.06,kick:.06,rvert:.06,rhoriz:.012,sfx:'shotgun',rl:.36,bl:.56,hg:0,magT:'tube',stock:'solid',sight:'bead',pattern:[]},
 {id:'lmg',tag:'LMG',cls:'LMG',auto:1,rate:.085,dmg:22,head:1.5,mag:80,rel:3.6,spread:.03,ads:.012,kick:.011,rvert:.012,rhoriz:.012,sfx:'rifle',rl:.5,bl:.38,hg:1,magT:'drum',stock:'heavy',sight:'dot',pattern:[[0,0],[0,1],[.08,2.1],[-.08,3.2],[.25,4.3],[.8,5.3],[1.35,6.2],[1.5,6.9],[.85,7.4],[0,7.8],[-.9,8.1],[-1.45,8.3],[-1.2,8.4],[-.5,8.5]]},
 {id:'pistol',tag:'P',cls:'Pistol',auto:0,rate:.14,dmg:28,head:1.8,mag:12,rel:1.2,spread:.016,ads:.008,kick:.02,rvert:.02,rhoriz:.007,sfx:'pistol',rl:.2,bl:.05,hg:0,magT:'grip',stock:'none',sight:'iron',pistol:1,pattern:[[0,0],[0,1],[.15,1.9],[-.2,2.7],[.25,3.3]]},
 {id:'dmr',tag:'DMR',cls:'Marksman',auto:0,rate:.28,dmg:46,head:2,mag:15,rel:2,spread:.03,ads:.002,kick:.03,rvert:.03,rhoriz:.008,sfx:'rifle',rl:.5,bl:.44,hg:1,magT:'box',stock:'cheek',sight:'scope2',pattern:[[0,0],[0,1],[.1,1.9],[-.15,2.7],[.1,3.3]]},
 {id:'burst',tag:'BR',cls:'Burst rifle',auto:0,burst:3,rate:.34,dmg:27,head:1.7,mag:27,rel:1.8,spread:.012,ads:.003,kick:.01,rvert:.012,rhoriz:.006,sfx:'rifle',rl:.44,bl:.3,hg:1,magT:'box',stock:'solid',sight:'holo',pattern:[[0,0],[.08,1.15],[-.12,2.35]]},
 {id:'revolver',tag:'RV',cls:'Revolver',auto:0,rate:.42,dmg:58,head:1.8,mag:6,rel:2.1,spread:.02,ads:.006,kick:.06,rvert:.06,rhoriz:.01,sfx:'sniper',rl:.18,bl:.2,hg:0,magT:'cyl',stock:'none',sight:'iron',pistol:1,pattern:[]},
 {id:'autosg',tag:'ASG',cls:'Auto shotgun',auto:1,rate:.24,dmg:10,pellets:8,head:1.3,mag:12,rel:2.4,spread:.085,ads:.07,kick:.04,rvert:.032,rhoriz:.016,sfx:'shotgun',rl:.4,bl:.4,hg:1,magT:'drum',stock:'solid',sight:'dot',pattern:[[0,0],[0,1],[.2,1.9],[-.25,2.7],[.4,3.4],[.75,4],[-.5,4.4],[.6,4.7]]},
 // proj = fires a projectile from PROJ. New archetypes go last, because catalog ids depend on order.
 {id:'at',tag:'BZ',cls:'Bazooka',auto:0,rate:1.1,dmg:95,tdmg:700,proj:'bazooka',head:1,mag:1,rel:2.2,spread:.012,ads:.002,kick:.06,rvert:.06,rhoriz:.01,sfx:'boomlet',rl:.7,bl:.4,hg:0,magT:'none',stock:'none',sight:'dot',pattern:[]},
 {id:'bow',tag:'BW',cls:'Bow',auto:0,rate:.5,dmg:88,tdmg:110,proj:'arrow',head:2,mag:1,rel:.65,spread:.008,ads:.001,kick:.008,rvert:.008,rhoriz:.004,sfx:'bow',rl:.2,bl:.1,hg:0,magT:'none',stock:'none',sight:'dot',pattern:[]},
 {id:'spear',tag:'SP',cls:'Spear',auto:0,rate:.8,dmg:125,tdmg:260,proj:'spear',head:1.5,mag:3,rel:2,spread:.01,ads:.003,kick:.015,rvert:.015,rhoriz:.005,sfx:'swing',rl:.2,bl:.1,hg:0,magT:'none',stock:'none',sight:'iron',pattern:[]},
 {id:'chain',tag:'CH',cls:'Chain gun',auto:0,rate:.9,dmg:35,tdmg:140,proj:'chain',head:1.5,mag:3,rel:2.1,spread:.01,ads:.002,kick:.03,rvert:.03,rhoriz:.008,sfx:'boomlet',rl:.42,bl:.25,hg:1,magT:'drum',stock:'heavy',sight:'holo',pattern:[]},
 // energy = heat-based pulse weapon; uses heat/cool instead of mag/rel.
 {id:'energy',tag:'PR',cls:'Pulse rifle',auto:1,energy:1,heat:24,cool:1.9,rate:.09,dmg:23,head:1.6,spread:.013,ads:.0035,kick:.009,rvert:.01,rhoriz:.007,sfx:'energy',rl:.44,bl:.32,hg:1,magT:'none',stock:'solid',sight:'holo',pattern:[[0,0],[0,1],[0,1.95],[-.12,2.85],[-.45,3.65],[-.85,4.35],[-.55,4.95],[.15,5.4],[.75,5.75],[.9,6],[.4,6.15]]},
 // T19: 10 new archetypes appended after energy (catalog ids c165..c274).
 {id:'compact',tag:'CS',cls:'Compact SMG',auto:1,rate:.046,dmg:12,head:1.45,mag:50,rel:1.45,spread:.038,ads:.018,kick:.007,rvert:.0085,rhoriz:.013,fall0:18,fall1:34,fallMin:.45,sfx:'compact',rl:.24,bl:.10,hg:0,magT:'long',stock:'none',sight:'iron',pattern:[[0,0],[0,.9],[-.2,1.8],[.35,2.7],[-.6,3.5],[.85,4.2],[-1.1,4.8],[.7,5.3],[1.3,5.7],[-.9,6.0],[.5,6.2],[-.7,6.3]]},
 {id:'sawnoff',tag:'SO',cls:'Sawn-off',auto:0,rate:.26,dmg:18,pellets:10,head:1.35,mag:2,rel:2.35,spread:.125,ads:.105,noZoom:1,fall0:6,fall1:14,fallMin:.15,kick:.09,rvert:.085,rhoriz:.022,sfx:'sawnoff',rl:.26,bl:.22,hg:0,magT:'none',stock:'none',sight:'bead',pattern:[]},
 {id:'launcher',tag:'GL',cls:'Grenade launcher',auto:0,rate:.85,dmg:105,tdmg:320,proj:'grenade',head:1,mag:1,rel:2.15,spread:.016,ads:.006,kick:.055,rvert:.055,rhoriz:.01,sfx:'launcher',rl:.36,bl:.26,hg:0,magT:'none',stock:'solid',sight:'iron',pattern:[]},
 {id:'flame',tag:'FT',cls:'Flamethrower',auto:1,energy:1,flame:1,heat:55,cool:2.6,rate:.075,dmg:11,tdmg:26,head:1,maxR:13,spread:.055,ads:.045,kick:.004,rvert:.004,rhoriz:.006,sfx:'flame',rl:.46,bl:.34,hg:0,magT:'none',stock:'heavy',sight:'iron',pattern:[]},
 {id:'minigun',tag:'MG',cls:'Mini-gun',auto:1,spinUp:.45,heat:65,cool:2.4,swapT:.55,rate:.042,dmg:14,head:1.4,mag:150,rel:4.2,spread:.042,ads:.024,kick:.009,rvert:.009,rhoriz:.014,sfx:'minigun',rl:.44,bl:.48,hg:0,magT:'drum',stock:'none',sight:'iron',pattern:[[0,0],[0,.8],[.25,1.6],[-.3,2.4],[.55,3.2],[1.0,3.9],[-.8,4.5],[.9,5.0],[-1.1,5.4],[.7,5.7],[-.6,5.9],[.8,6.1],[-.9,6.2],[.4,6.3]]},
 {id:'crossbow',tag:'XB',cls:'Crossbow',auto:0,rate:.6,dmg:112,tdmg:165,proj:'bolt',quiet:1,head:2,mag:1,rel:1.55,spread:.005,ads:.0008,kick:.012,rvert:.012,rhoriz:.004,sfx:'crossbow',rl:.44,bl:.28,hg:0,magT:'none',stock:'solid',sight:'scope2',pattern:[]},
 {id:'sniperL',tag:'LSR',cls:'Light sniper',auto:0,rate:.52,dmg:54,head:1.75,mag:10,rel:1.85,spread:.05,ads:.0012,kick:.04,rvert:.04,rhoriz:.008,sfx:'sniperL',rl:.5,bl:.52,hg:1,magT:'box',stock:'wire',sight:'scope2',pattern:[[0,0],[0,1],[.1,1.8],[-.1,2.5]]},
 {id:'lightning',tag:'LG',cls:'Lightning gun',auto:1,energy:1,lightning:1,heat:18,cool:2.1,rate:.22,dmg:30,tdmg:48,head:1.35,maxR:38,spread:.012,ads:.005,kick:.005,rvert:.005,rhoriz:.004,sfx:'lightning',rl:.44,bl:.34,hg:1,magT:'none',stock:'solid',sight:'holo',pattern:[]},
 {id:'ice',tag:'IG',cls:'Ice gun',auto:1,ice:1,rate:.14,dmg:14,head:1.4,maxR:34,mag:28,rel:1.85,spread:.018,ads:.007,kick:.008,rvert:.009,rhoriz:.007,sfx:'ice',rl:.42,bl:.3,hg:1,magT:'box',stock:'solid',sight:'holo',pattern:[[0,0],[0,.8],[.1,1.5],[-.1,2.1],[.15,2.6],[-.15,3.0]]},
 {id:'minegun',tag:'MN',cls:'Mine gun',auto:0,rate:.72,dmg:88,tdmg:240,proj:'pmine',head:1,mag:4,rel:2.3,spread:.014,ads:.005,kick:.028,rvert:.028,rhoriz:.008,sfx:'minegun',rl:.4,bl:.22,hg:0,magT:'drum',stock:'solid',sight:'dot',pattern:[]},
 // T38: 4 new archetypes appended after minegun (catalog ids c275..c318).
 {id:'railgun',tag:'RG',cls:'Railgun',auto:1,spinUp:.72,pierce:2,rail:1,rate:1.35,dmg:108,tdmg:260,head:2,maxR:350,mag:4,rel:2.35,spread:.035,ads:.0004,kick:.08,rvert:.075,rhoriz:.008,sfx:'railgun',rl:.54,bl:.58,hg:1,magT:'box',stock:'heavy',sight:'scope2',pattern:[]},
 {id:'slugsg',tag:'SLG',cls:'Slug shotgun',auto:0,rate:.68,dmg:74,tdmg:110,head:1.9,mag:6,rel:2.05,spread:.022,ads:.004,fall0:28,fall1:62,fallMin:.55,kick:.075,rvert:.072,rhoriz:.015,sfx:'slugsg',rl:.38,bl:.58,hg:0,magT:'tube',stock:'solid',sight:'dot',pattern:[]},
 {id:'autopistol',tag:'MP',cls:'Machine pistol',auto:1,pistol:1,rate:.068,dmg:16,head:1.55,mag:24,rel:1.35,spread:.034,ads:.014,fall0:14,fall1:30,fallMin:.5,kick:.014,rvert:.015,rhoriz:.014,sfx:'autopistol',rl:.22,bl:.08,hg:0,magT:'grip',stock:'none',sight:'iron',pattern:[[0,0],[0,1],[-.15,2],[.25,2.9],[-.45,3.7],[.65,4.4],[-.8,5],[.55,5.4],[-.5,5.7]]},
 {id:'laser',tag:'LR',cls:'Laser rifle',auto:1,energy:1,laser:1,heat:42,cool:2.2,rate:.055,dmg:11,tdmg:24,head:1.5,maxR:90,spread:.004,ads:.0008,kick:.002,rvert:.002,rhoriz:.002,sfx:'laser',rl:.46,bl:.36,hg:1,magT:'none',stock:'solid',sight:'holo',pattern:[]},
];
const canDual=s=>!!(s&&ARCH[s.arch]&&ARCH[s.arch].pistol&&!ARCH[s.arch].energy);
const MAKERS=['Vanta','Kestrel','Halcyon','Brakk','Orrin','Talon','Mire','Solace','Ruck','Quill','Ivory'];
const ZOOM={iron:1.15,bead:1.1,dot:1.35,holo:1.3,scope2:2.2,scope:3.6};
const SIGHTN={iron:'Iron sights',bead:'Bead',dot:'Red dot',holo:'Holo',scope2:'2x scope',scope:'4x scope'};
const STOCKS={none:{sp:1.2,k:1.35,n:'None'},wire:{sp:1,k:1,n:'Light'},solid:{sp:.95,k:.9,n:'Standard'},cheek:{sp:.9,k:.85,n:'Marksman'},heavy:{sp:.85,k:.7,n:'Heavy'}};
const MUZ={none:{n:'None'},brake:{k:.7,n:'Brake'},supp:{d:.94,k:.9,q:1,n:'Suppressor'}};
const GUNCOL=[0x3b464b,0x2f3a3f,0x4a3a30,0x5a5f52,0x2d3340,0x6b5a45,0x3d4a3a,0x23272b,0xb8b4a8,0x7a2e2e];
const CAT=[];
{let s=4242;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 const alts={ar:['dot','holo','scope2','iron'],smg:['holo','dot','iron'],sniper:['scope','scope2'],shotgun:['bead','dot','holo'],lmg:['dot','holo','iron'],pistol:['iron','dot'],dmr:['scope2','scope','dot'],burst:['holo','dot','scope2'],revolver:['iron','dot'],autosg:['dot','holo','bead'],at:['dot','scope2'],bow:['dot','scope2','iron'],spear:['iron','dot'],chain:['holo','dot'],energy:['holo','dot','scope2','iron'],compact:['iron','dot','holo'],sawnoff:['bead','iron'],launcher:['iron','dot'],flame:['iron'],minigun:['iron','dot'],crossbow:['scope2','dot','iron'],sniperL:['scope2','dot','scope'],lightning:['holo','dot','iron'],ice:['holo','dot','iron'],minegun:['dot','holo','iron'],railgun:['scope2','scope','holo'],slugsg:['dot','holo','iron','bead'],autopistol:['iron','dot'],laser:['holo','dot','scope2','iron']};
 const stk={ar:['solid','wire','heavy'],smg:['wire','none','solid'],sniper:['cheek','heavy'],shotgun:['solid','heavy','none'],lmg:['heavy','solid'],pistol:['none'],dmr:['cheek','solid'],burst:['solid','wire'],revolver:['none'],autosg:['solid','heavy'],at:['none','heavy'],bow:['none'],spear:['none'],chain:['heavy','solid'],energy:['solid','heavy','wire'],compact:['none','wire'],sawnoff:['none'],launcher:['solid','wire'],flame:['heavy','solid'],minigun:['none'],crossbow:['solid','cheek'],sniperL:['wire','cheek','solid'],lightning:['solid','heavy'],ice:['solid','wire'],minegun:['solid','heavy'],railgun:['heavy','cheek'],slugsg:['solid','heavy','none'],autopistol:['none'],laser:['solid','wire','heavy']};
 ARCH.forEach((A,a)=>MAKERS.forEach((m,k)=>{const base=k===0;
  CAT.push({id:'c'+(a*11+k),name:`${m} ${A.tag}-${k*3+((r()*3)|0)+1}`,arch:a,bl:base?1:+(0.85+r()*.35).toFixed(2),dmgM:base?1:.9+r()*.2,rateM:base?1:.9+r()*.2,magM:base?1:+(0.8+r()*.5).toFixed(2),spreadM:base?1:.85+r()*.3,
   sight:base?A.sight:alts[A.id][(r()*alts[A.id].length)|0],magT:A.magT,stock:base?A.stock:stk[A.id][(r()*stk[A.id].length)|0],muzzle:base||A.proj||A.energy||A.ice||A.id==='sawnoff'||A.id==='minigun'||A.id==='railgun'||A.pistol&&r()<.5?'none':['none','none','brake','supp'][(r()*4)|0],col:GUNCOL[(r()*GUNCOL.length)|0]})}))}
function getSpec(id){if(id&&id[0]==='u'){const c=S.customs.find(c=>c.id===id);if(c)return c}const n=id&&id[0]==='c'?+id.slice(1):0;return CAT[n]||CAT[0]}
function makeWeapon(s,dual){const A=ARCH[s.arch];const st=STOCKS[s.stock]||STOCKS.solid,mz=MUZ[s.muzzle]||MUZ.none,bl=s.bl;
  const isDual=!!(dual&&canDual(s));
  const heat=A.heat?Math.max(8,Math.round(A.heat*(A.energy?s.magM:1))):0,cool=A.heat?(A.cool||1.9)*(A.energy?(s.magM>1?1+(s.magM-1)*.45:1-(1-s.magM)*.5):1):0,rk=st.k*(mz.k||1);
  const baseMag=A.energy?heat:Math.max(1,Math.round(A.mag*s.magM));
  const perGun=isDual?Math.max(2,Math.round(baseMag/2)):baseMag;
  const sp=A.spread*s.spreadM*st.sp*(1-(bl-1)*.6)*(isDual?1.22:1);
  return {name:(isDual?'Dual ':'')+s.name,cls:A.cls,arch:s.arch,dual:isDual,pistol:!!A.pistol,auto:A.auto,energy:!!A.energy,flame:!!A.flame,lightning:!!A.lightning,ice:!!A.ice,rail:!!A.rail,laser:!!A.laser,pierce:A.pierce||0,spinUp:A.spinUp||0,swapT:A.swapT||0,maxR:A.maxR||0,fall0:A.fall0||0,fall1:A.fall1||0,fallMin:A.fallMin||1,heat,cool,proj:A.proj,tdmg:A.tdmg,burst:A.burst||0,pellets:A.pellets||1,head:A.head,sfx:A.sfx,
   dmg:A.dmg*s.dmgM*(1+(bl-1)*.3)*(mz.d||1),rate:A.rate*s.rateM,mag:isDual?perGun*2:baseMag,
   rel:A.energy?cool:A.rel*(s.magM>1?1+(s.magM-1)*.45:1-(1-s.magM)*.5)*(isDual?1.25:1),spread:sp,
   ads:isDual?sp*.75:(A.id==='sniper'&&s.sight!=='scope'?.004:A.ads)*st.sp*(1-(bl-1)*.6),zoom:isDual?1.08:A.noZoom?1.05:ZOOM[s.sight]||1.2,kick:A.kick*rk,rvert:A.rvert*rk,rhoriz:A.rhoriz*rk,pattern:A.pattern||[],quiet:!!(mz.q||A.quiet)}}
// rate = seconds between swings, swing = animation time, hits = enemies struck per swing.
const MELEES=[
 {n:'Combat knife',d:'Fast. Short reach.',dmg:55,rate:.42,swing:.24,range:2.8,hits:1,push:3},
 {n:'Rift blade',d:'Balanced. Longest reach.',dmg:75,rate:.65,swing:.32,range:3.7,hits:2,push:4},
 {n:'Breach hammer',d:'Slow. Hits a group and knocks them back.',dmg:105,rate:1.1,swing:.5,range:3.2,hits:4,push:13},
 {n:'Battle axe',d:'Heavy chop that cuts through two.',dmg:90,rate:.85,swing:.4,range:3.2,hits:2,push:6},
 {n:'Plasma saber',d:'Quick. Deflects shots from the front while swinging.',dmg:65,rate:.5,swing:.34,range:3.5,hits:3,push:3,parry:1},
 {n:'Riot shield',d:'Bash forward. Stuns, and blocks shots from the front while bashing.',dmg:45,rate:.95,swing:.45,range:3.2,hits:4,push:15,stun:1.3,lunge:12,parry:1},
 {n:'Katana',d:'Fast, long single-target slash.',dmg:70,rate:.48,swing:.26,range:3.9,hits:1,push:3},
 {n:'Storm katana',d:'Charged energy katana. Slower, hits harder.',dmg:88,rate:.58,swing:.3,range:4,hits:1,push:4},
 {n:'Relic blade',d:'Slow two-handed greatsword with a wide, crushing sweep.',dmg:135,rate:1.35,swing:.58,range:4.2,hits:5,push:10,arc:.25},
 {n:'Overdrive gauntlet',d:'Heavy armored fist. Very short, very slow, dents Titans.',dmg:110,tdmg:380,rate:1.75,swing:.56,range:2.2,hits:1,push:16,stun:.8},
];
const FIST={n:'Titan fist',dmg:220,t:480,rate:.9,swing:.35,range:7,hits:6,push:18};
let WEAP=[];
// Battle royale and extraction carry limited spare ammo; everywhere else it is endless.
const ammoUnit=w=>Math.max(w.mag,{arrow:8,spear:3,bazooka:2,chain:3,grenade:3,bolt:6,pmine:4}[w.proj]||0); // one reload's worth, for pickups
const startRes=w=>w.energy||!modeOf().scarce?Infinity:ammoUnit(w)*3;

