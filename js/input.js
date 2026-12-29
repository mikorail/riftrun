/* ---------- input ---------- */
let locked=false,noLock=false,state='menu';
const abKey={KeyQ:'grapple',KeyE:'time',KeyF:'smoke',ShiftLeft:'stim',KeyG:'pulse',KeyX:'phase',KeyH:'holo',KeyP:'portal',KeyV:'titan',KeyB:'mine',KeyY:'harpoon'};
addEventListener('keydown',e=>{
  if(e.code==='Tab'){if(state==='play'){e.preventDefault();showBoard(true)}return}
  if(state!=='play')return;
  if(e.code==='Escape'&&noLock){pause();return}
  if(e.repeat)return;const c=canon(e.code);keys[c]=true;
  if(c==='Space'||c==='KeyC')e.preventDefault();
  pressAction(c);
});
// What one press does, by default key code. The keyboard and the gamepad both come through here.
function pressAction(c){
  if(state!=='play')return;
  if(c==='KeyU'){if(P.veh)exitVehicle(false);else{const v=nearVehicle();if(v)enterVehicle(v)}return}
  if(P.veh)return;
  if(c==='Space')P.jumpBuf=.15;
  if(c==='KeyC'){if(P.ground&&hyp(P.v[0],P.v[2])>6.5&&!P.titan&&P.slide<=0){const k=Math.min(1.3,17/Math.max(1,hyp(P.v[0],P.v[2])));P.v[0]*=k;P.v[2]*=k;P.slide=1.0;SFX.wall()}}
  if(c==='KeyR')startReload();
  if(c==='KeyT')takeLoot();
  if(c==='KeyZ')melee();
  if(c==='KeyN'&&!P.titan&&!rdOn()){cycleNade(1);buildAbil();tone(700,800,.04,.06)}
  if(c.startsWith('Digit')){const n=+c.slice(5)-1;if(!rdPick(n)&&!panelPick(n))switchWeapon(n)}
  if(abKey[c]&&!rdKey(abKey[c]))useAbility(abKey[c]);
}
addEventListener('keyup',e=>{keys[canon(e.code)]=false;if(e.code==='Tab')showBoard(false)});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseL=mouseR=false});
// Mouse buttons, shared with the gamepad triggers: 0 fire, 1 melee, 2 aim.
function pressMouse(btn){
  if(P.veh){if(btn===0){mouseL=true;fireVehicleWeapon(P.veh)}if(btn===2)mouseR=true;return}
  const gw=!P.titan&&WEAP[P.wi]&&WEAP[P.wi].gauntlet;
  if(btn===1){if(gw)castGauntlet(2);else melee()}
  if(btn===0){mouseL=true;if(gw)castGauntlet(0);else if(!WEAP[P.wi].auto&&!P.titan&&P.fireCD<=0)fire()}
  if(btn===2){mouseR=true;if(P.titan)titanAlt();else if(gw)castGauntlet(1)}
}
cv.addEventListener('mousedown',e=>{if(state!=='play')return;if(e.button===1&&!P.veh)e.preventDefault();pressMouse(e.button)});
addEventListener('mouseup',e=>{if(e.button===0)mouseL=false;if(e.button===2)mouseR=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(state==='play'&&!P.veh)switchWeapon((P.wi+(e.deltaY>0?1:-1)+WEAP.length)%WEAP.length)},{passive:true});
let swayX=0,swayY=0;
addEventListener('mousemove',e=>{if(state!=='play'||(!locked&&!noLock))return;const k=.0022*S.sens*(1-P.ads*(1-1/(P.titan||P.veh?1:WEAP[P.wi].zoom))*.7);P.yaw-=e.movementX*k;P.pitch=clamp(P.pitch-e.movementY*k*(S.invY?-1:1),-1.55,1.55);swayX+=e.movementX*.0004;swayY+=e.movementY*.0004});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(locked){noLock=false;if(state!=='play')resumeGame()}else if(state==='play'&&!noLock)pause()});
document.addEventListener('pointerlockerror',()=>{noLock=true;if(state!=='play')resumeGame()});
function lock(){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{noLock=true;if(state!=='play')resumeGame()})}catch(e){noLock=true;resumeGame()}}

