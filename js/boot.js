fitMap();loadMap(S.map);
if(!S.inv.length&&!S.starter){for(let i=0;i<6;i++)S.inv.push(rollItem(i%3));S.starter=1;saveS()}

setBotCount(botTarget());for(const b of bots)spawnBot(b);
applyLoadout();setTab('play');
$('load').remove();$('play').disabled=false;$('play').textContent='Play';
loop();
window.__rr={P,bots,TITAN,get state(){return state},end:()=>endMatch()};
