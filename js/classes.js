/* ---------- titan classes, pilot classes, grenades ---------- */
// gun.t = damage to Titans (pilot damage is gun.dmg). ai uses the same fields as BOTK in bots.js.
const TCLASS=[
 {n:'Vanguard',d:'Balanced. Chaingun and a rocket volley.',hp:3000,spd:7,dash:2,col:0x6d7a72,trim:0xff7a2e,w:1,
  gun:{n:'Chaingun',dmg:30,t:30,rate:.075,spread:.02,kick:.004,sfx:'chain'},alt:{k:'rocket',n:'Rockets',cd:6},arm:[1,1,1],core:{n:'Barrage core',t:8},
  ai:{icon:'titan',dmg:1.1,acc:1.1,b:[18,10],gap:.1,wait:[.9,1.6],near:10,far:30,spd:.8,hp:1,re:1,len:.07,hz:900,vol:.5}},
 {n:'Ember',d:'Short range. Flame cannon and a wall of fire.',hp:3400,spd:6.4,dash:1,col:0x8a3a24,trim:0xffb02a,w:1.1,
  gun:{n:'Flame cannon',dmg:26,t:42,rate:.07,spread:.07,kick:.002,max:18,flame:1,sfx:'flame'},alt:{k:'firewall',n:'Fire wall',cd:9},arm:[2,2,.5],core:{n:'Inferno core',t:1},
  ai:{icon:'titan',dmg:.8,acc:1.6,drop:18,b:[18,10],gap:.1,wait:[.5,1],near:5,far:10,spd:.85,hp:1,re:1,len:.12,hz:500,vol:.4}},
 {n:'Longbow',d:'Long range. Rail cannon and cluster missile. Thin armor.',hp:2400,spd:7.4,dash:2,col:0x3d5a7a,trim:0x9fe0ff,w:.9,
  gun:{n:'Rail cannon',dmg:180,t:430,rate:1.4,spread:.001,kick:.05,sfx:'sniper'},alt:{k:'cluster',n:'Cluster missile',cd:10},arm:[.7,.7,2.1],core:{n:'Flight core',t:3.6},
  ai:{icon:'titan',dmg:5,acc:1.2,b:[1,1],gap:.4,wait:[2,2.8],near:26,far:56,spd:.85,hp:1,re:1.4,len:.45,hz:600,vol:.8}},
 {n:'Duelist',d:'Fastest. Scatter cannon, arc wave and a long sword.',hp:2500,spd:8.6,dash:3,col:0xb8b4a8,trim:0xd94f3a,w:.88,
  gun:{n:'Scatter cannon',dmg:18,t:40,pellets:10,rate:.8,spread:.07,kick:.04,max:45,sfx:'shotgun'},alt:{k:'wave',n:'Arc wave',cd:8},fist:{n:'Titan sword',dmg:300,t:700,range:10,rate:.8},arm:[2.2,1.3,.7],core:{n:'Sword core',t:10},
  ai:{icon:'titan',dmg:3.2,acc:1.6,drop:28,b:[1,1],gap:.4,wait:[.8,1.3],near:4,far:9,spd:1.05,hp:1,re:.9,len:.3,hz:600,vol:.7}},
 {n:'Bastion',d:'Heaviest. Siege cannon and a shield that stops everything.',hp:4200,spd:5.4,dash:1,col:0x5a5f52,trim:0xe8c547,w:1.25,
  gun:{n:'Siege cannon',proj:'shell',rate:.6,spread:.006,kick:.03,sfx:'boomlet'},alt:{k:'shield',n:'Shield',cd:13},arm:[2.4,2.4,.9],core:{n:'Bombard core',t:2.5},
  ai:{icon:'titan',dmg:1,proj:'shell',b:[1,1],gap:.4,wait:[1.1,1.7],near:12,far:34,spd:.62,hp:1,re:1.2,len:.3,hz:300,vol:.7}},
 {n:'Strider',d:'Power armor. Compact exo-suit with pulse carbine, kinetic slam and overdrive.',hp:1900,spd:10.6,dash:3,dashCD:1.9,sc:.65,r:.85,h:3.6,eye:3.15,col:0x364452,trim:0x42f5c5,w:.72,
  gun:{n:'Pulse carbine',dmg:22,t:26,rate:.055,spread:.014,kick:.0025,sfx:'energy'},alt:{k:'slam',n:'Kinetic slam',cd:6},fist:{n:'Power fist',dmg:240,t:520,range:7.5,rate:.55},arm:[.85,.85,.85],core:{n:'Overdrive core',t:9},
  ai:{icon:'titan',dmg:.85,acc:1.15,b:[16,8],gap:.07,wait:[.6,1.1],near:6,far:20,spd:1.18,hp:1,re:.85,len:.06,hz:1400,vol:.42}},
];
const tcls=()=>TCLASS[TITAN.cls]||TCLASS[0];
const dashCD=()=>tcls().dashCD||CD.dash;
// sig replaces weapon slot 1 in modes that use your loadout. cd values multiply cooldowns.
const PCLASS=[
 {n:'Freelancer',d:'Your full loadout, no changes.'},
 {n:'Ranger',d:'Carries a bow. Runs faster, and arrows reveal whoever they hit.',sig:'c121',spd:1.08,mark:1},
 {n:'Lancer',d:'Carries throwing spears. Takes 20% less damage, melee hits 40% harder.',sig:'c132',arm:.8,mel:1.4},
 {n:'Demolisher',d:'Carries a bazooka. Grenades and mines recharge faster, 30% more damage to Titans.',sig:'c110',tit:1.3,cd:{frag:.6,smoke:.6,flash:.6,grav:.6,mine:.6}},
 {n:'Phantom',d:'Phase shift, holo, smoke and flash recharge much faster.',cd:{phase:.6,holo:.6,smoke:.6,flash:.6}},
 {n:'Medic',d:'Health starts to return after 2 seconds instead of 4. Stim recharges faster.',regen:2,cd:{stim:.6}},
 {n:'Warden',d:'Carries a chain gun that tethers targets to the spot. Harpoon and EMP recharge faster.',sig:'c143',cd:{harpoon:.55,emp:.6}},
 {n:'Rigger',d:'Dual grapple hooks chain swings in midair with faster recharge and stronger air control.',dualGrap:1,grapAir:1.6,grapSpd:1.18,cd:{grapple:.25}},
];
const pcls=()=>PCLASS[P.pc|0]||PCLASS[0];
const cdOf=k=>CD[k]*((pcls().cd||{})[k]||1)*Math.pow(.88,perk('cd'));
const NADES=['frag','smoke','flash','emp','grav'],NADEN={frag:'Frag',smoke:'Smoke',flash:'Flashbang',emp:'EMP',grav:'Gravity'};
