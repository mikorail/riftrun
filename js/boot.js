// T24 large maps appended after maps-bomb.js and abilities.js so existing MAPS indices 0..36 never shift.
MAPS.push(['Neon Sprawl','sprawl','sprawl',40,240,'big'],['Sunspire','sunspire','sunspire',41,230,'big']);
// T29 mega map appended after T24 so existing MAPS indices 0..38 never shift.
MAPS.push(['Crossreach','crossreach','crossreach',42,300,'big']);
// T32 tundra map appended after T29 so existing MAPS indices 0..39 never shift.
MAPS.push(['Permafrost','tundra','tundra',43,230,'big']);
// T33 tropical swamp/jungle map appended after T32 so existing MAPS indices 0..40 never shift.
MAPS.push(['Mirewood','swamp','swamp',44,220,'big']);
// T34 farmland, town and jungle map appended after T33 so existing MAPS indices 0..41 never shift.
MAPS.push(['Heartland','farmland','farmland',45,225,'big']);
// T37 volcanic and coastal large maps appended after T34 so existing MAPS indices 0..42 never shift.
MAPS.push(['Cinderfall','cinder','cinder',46,230,'big'],['Saltbreak','coastal','coastal',47,235,'big']);
// T41 Rift Descent rooms (map kind 'descent', see descent.js). Pushed here because this is the last append.
MAPS.push(...RDMAPS);
{let ran=0,t=0;
const startBoot=()=>{
  if(ran)return;ran=1;clearTimeout(t);
  fitMap();loadMap(S.map);
  if(!S.inv.length&&!S.starter){for(let i=0;i<6;i++)S.inv.push(rollItem(i%3));S.starter=1;saveS()}
  setBotCount(botTarget());for(const b of bots)spawnBot(b);
  applyLoadout();
  $('load').remove();$('play').disabled=false;openMenu();
  loop();
  window.__rr={P,bots,TITAN,get state(){return state},end:()=>endMatch()};
};
const fr=document.fonts;
if(fr&&fr.ready){
  t=setTimeout(startBoot,2000);
  const w=[fr.ready];
  if(fr.load)w.push(fr.load('500 15px "Chakra Petch"'),fr.load('600 28px "Chakra Petch"'),fr.load('700 28px "Chakra Petch"'));
  Promise.allSettled(w).then(startBoot);
}else startBoot();}
