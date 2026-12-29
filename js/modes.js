/* ---------- modes ---------- */
const MODES=[
 {id:'ffa',n:'Free-for-all',d:'Every pilot for themselves. First to 20 kills.',lim:20},
 {id:'tdm',n:'Team deathmatch',d:'Blue against red. First team to 40 kills.',team:1,lim:40},
 {id:'gun',n:'Gun game',d:'Every kill swaps your gun. Get a kill with all 12 to win.',lim:12,noBotTitan:1},
 {id:'koth',n:'King of the hill',d:'Hold the moving zone with your team. First to 150 points.',team:1,lim:150},
 {id:'snipe',n:'Snipers only',d:'Snipers only, and every hit hurts. First to 15 kills.',lim:15,noBotTitan:1},
 {id:'loot',n:'Looter',d:'Ten waves of enemies drop guns of rising rarity. Level up and beat the bosses.',team:1,pve:1},
 {id:'br',n:'Battle royale',d:'One life, a pistol, little ammo and a shrinking storm. Be the last one standing.',scarce:1,home:'Rift Valley'},
 {id:'ext',n:'Extraction',d:'Grab data cores and guns, then reach the beacon. Extract alive to keep cores and finishes.',team:1,pve:1,scarce:1,home:'Blacksite'},
 {id:'bomb',n:'T vs CT',d:'T side plants a bomb at site A or B. CT side stops them. Buy guns before each round. One life per round, no Titans. First to 5 rounds.',team:1,lim:5,noTitan:1,home:'Sandgate'},
 {id:'payload',n:'Payload',d:'Escort the cart along the track to the enemy base, or stop it with repairable turrets. Teams swap sides at halftime.',team:1,lim:100,home:'Rift Valley'},
 {id:'descent',n:'Rift Descent',d:'Three biomes in a random order, each with two wings, a market, a vault and a boss. One life. Dash, parry and pick relics.',team:1,pve:1,noTitan:1},
];
// Menu grouping only. Saves store positions in MODES, so that list itself never moves.
const MODE_GROUPS=[['Versus',['ffa','tdm','gun','snipe']],['Objective',['koth','payload','bomb']],['Survival',['br','ext','loot']],['Rift Descent',['descent']]];
const GUNLADDER=['c0','c11','c44','c77','c33','c99','c66','c22','c56','c88','c5','c55'];
// The mode being played. Picking another mode in the pause menu only changes S.mode, so it waits for the next match.
let liveMode=-1;
const modeOf=()=>MODES[DAILY_RUN?DAILY_RUN.mode:liveMode>=0?liveMode:S.mode]||MODES[0];
// Which maps a mode may use: T vs CT only its own, battle royale and extraction large ones or arenas, the rest arenas.
const mapFits=(x,m)=>m.id==='descent'||mapKind(x)==='descent'?m.id==='descent'&&mapKind(x)==='descent':m.id==='bomb'?mapKind(x)==='bomb':m.id==='payload'?mapKind(x)==='big':m.scarce?mapKind(x)!=='bomb':mapKind(x)==='arena';
function fitMap(prefer){const m=MODES[S.mode]||MODES[0];if(m.id==='descent')return; // descent picks its own rooms and keeps your map choice
  const cur=MAPS[S.map]||MAPS[0],k=mapKind(cur);if(k==='arena')S.small=MAPS[S.map]?S.map:0;
  if(!mapFits(cur,m)||prefer&&m.home&&k==='arena')S.map=m.home?MAPS.findIndex(x=>x[0]===m.home):S.small|0}
function rollMap(){const m=MODES[S.mode]||MODES[0],want=m.id==='descent'?'descent':m.id==='bomb'?'bomb':(m.scarce||m.id==='payload')?'big':'arena',pool=MAPS.map((x,i)=>i).filter(i=>mapKind(MAPS[i])===want);S.map=pool[(Math.random()*pool.length)|0]}
const botTarget=()=>S.bots*(isBig()?2:1);
const STYLES=[{n:'Classic',d:'Textured blocks, soft light',f:'none'},{n:'Comic',d:'Cel shading with ink outlines',f:'saturate(1.25) contrast(1.08)'},{n:'Graphic',d:'Flat color blocks, crisp edges',f:'contrast(1.12) saturate(1.1)'},{n:'Gritty',d:'Muted military tones',f:'saturate(.5) contrast(1.18) brightness(.94) sepia(.12)'},{n:'Radiant',d:'Vivid color and glowing trim',f:'saturate(1.35) brightness(1.05)'}];
const TOONG=(()=>{const t=new THREE.DataTexture(new Uint8Array([80,160,255]),3,1,THREE.LuminanceFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const EDGEMAT=new THREE.LineBasicMaterial({color:0x101418});

