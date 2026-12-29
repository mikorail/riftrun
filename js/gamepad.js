/* ---------- gamepad ---------- */
// Standard Gamepad API mapping routed into keys, mouseL/mouseR and pressAction so keyboard/mouse stay untouched.
const padMove=[0,0];
let padActive=false;
const PAD_KEYS=[
  ['LS','Move (analog)'],['RS','Aim (light assist)'],
  ['RT','Fire'],['LT','Aim, Titan ability'],
  ['A','Jump, pick perk or shop'],['B','Slide or crouch'],
  ['X','Reload, pick up, plant/defuse'],['Y','Next weapon'],
  ['LB','Grapple, Titan core'],['RB','Throw grenade, arc smoke'],
  ['LB+RB','Titan: call, board, hijack'],['D-Up','Stim, Titan dash, panel up'],
  ['D-Down','Phase shift, panel down'],['D-Left','Arc mine'],
  ['D-Right','Harpoon'],['L3','Holo decoy, Rift Descent dash'],
  ['R3','Melee, rip Titan battery'],['Back','Map (hold)'],
  ['Start','Pause or resume'],
];
const PAD_DPAD=[[12,'ShiftLeft'],[13,'KeyX'],[14,'KeyB'],[15,'KeyY']];
const PAD_AA_COS=Math.cos(3*Math.PI/180),PAD_CHORD=.08;
let _padIdx=-1,_padL=false,_padR=false,_padSel=0,_padLastN=0,_padLbT=0,_padRbT=0,_padCombo=false,_padStatTxt='';
const _padPrev=new Array(16).fill(false),_padHeld={};

function _padList(){try{return navigator.getGamepads?navigator.getGamepads():[]}catch(e){return []}}
function _padUpdateStat(gp){
  const el=$('padstat');if(!el)return;
  const txt=gp?'Connected: '+gp.id:'No controller detected. Connect a standard gamepad and press any button.';
  if(txt===_padStatTxt)return;_padStatTxt=txt;
  el.textContent=txt;el.classList.toggle('on',!!gp);
}
function renderPadControls(){
  const ul=$('padkeys');if(!ul)return;
  ul.innerHTML=PAD_KEYS.map(([k,n])=>`<li><kbd>${esc(k)}</kbd>${esc(n)}</li>`).join('');
  _padUpdateStat(_getPad());
}
function _getPad(){
  const pads=_padList();if(!pads||!pads.length)return null;
  if(_padIdx>=0&&pads[_padIdx]&&pads[_padIdx].connected)return pads[_padIdx];
  let best=null;
  for(let i=0;i<pads.length;i++){
    const g=pads[i];if(!g||!g.connected)continue;
    if(g.mapping==='standard'){best=g;break}
    if(!best&&g.buttons&&g.buttons.length>=12&&g.axes&&g.axes.length>=4)best=g;
  }
  if(best){_padIdx=best.index;_padUpdateStat(best)}
  return best;
}
function _padBtn(gp,i){const b=gp.buttons&&gp.buttons[i];return !!b&&(b.pressed||b.value>(i===6||i===7?.25:.5))}
function _padSetKey(c,on){if(on){keys[c]=true;_padHeld[c]=true}else if(_padHeld[c]){keys[c]=false;_padHeld[c]=false}}
function releasePadHeld(){
  for(const k in _padHeld)if(_padHeld[k]){keys[k]=false;_padHeld[k]=false}
  if(_padL){mouseL=false;_padL=false}
  if(_padR){mouseR=false;_padR=false}
  padMove[0]=0;padMove[1]=0;_padLbT=0;_padRbT=0;_padCombo=false;
}
function releasePad(){
  releasePadHeld();
  for(let i=0;i<16;i++)_padPrev[i]=false;
  _padIdx=-1;padActive=false;_padLastN=0;
  const ph=$('panelhud');if(ph)for(const r of ph.querySelectorAll('.prow.sel'))r.classList.remove('sel');
  _padUpdateStat(null);
}
function _padPanelCount(){
  if(P.dead||!P.inMatch)return 0;
  if(P.offer)return P.offer.length;
  if(rdOn()&&RD.offer)return RD.offer.length;
  if(BOMB.on&&BOMB.st==='buy')return SHOP.length;
  return 0;
}
function _padSyncPanel(n){
  const ph=$('panelhud');if(!ph)return;
  const rows=ph.querySelectorAll('.prow');
  for(let i=0;i<rows.length;i++)rows[i].classList.toggle('sel',n>0&&padActive&&i===_padSel);
}
function _padAimOnFoe(){
  if(P.dead)return false;
  const o=eyePos(),cp=Math.cos(P.pitch),dx=-cp*Math.sin(P.yaw),dy=Math.sin(P.pitch),dz=-cp*Math.cos(P.yaw);
  for(const b of foesOf('p')){
    const sc=b.sc||1,yLo=b.p[1]+(b.tit?.5:.4*sc),yHi=b.p[1]+(b.tit?5:2*sc),yMid=(yLo+yHi)*.5;
    const hx=b.p[0]-o[0],hz=b.p[2]-o[2],t=hx*dx+(yMid-o[1])*dy+hz*dz;
    if(t<=0||t>120)continue;
    const ty=clamp(o[1]+dy*t,yLo,yHi),vy=ty-o[1],d=hyp(hx,vy,hz);
    if(d<.5||d>120)continue;
    if((hx*dx+vy*dy+hz*dz)/d>=PAD_AA_COS&&los(o,[b.p[0],ty,b.p[2]]))return true;
  }
  return false;
}
function pollPad(dt){
  if(state!=='play'&&!padActive&&padNoLock){noLock=false;padNoLock=false}
  const gp=_getPad();
  if(!gp){
    if(_padIdx>=0||padActive||_padL||_padR||padMove[0]||padMove[1])releasePad();
    else{for(const k in _padHeld)if(_padHeld[k]){releasePad();break}}
    return;
  }
  _padUpdateStat(gp);
  const cur=new Array(16);for(let i=0;i<16;i++)cur[i]=_padBtn(gp,i);
  const ax=gp.axes||[],lx=ax[0]||0,ly=ax[1]||0,rx=ax[2]||0,ry=ax[3]||0;
  const lm=hyp(lx,ly),rm=hyp(rx,ry);
  if(lm>.14||rm>.12||cur.some(Boolean))padActive=true;
  const rise=i=>cur[i]&&!_padPrev[i],fall=i=>!cur[i]&&_padPrev[i];
  const sync=()=>{for(let i=0;i<16;i++)_padPrev[i]=cur[i]};

  if(state==='starting'){
    if(padActive){noLock=true;padNoLock=true;resumeGame()}
    sync();return;
  }
  if(state==='pause'){
    releasePadHeld();
    if(rise(9)){if(ac&&ac.state==='suspended')ac.resume();noLock=true;padNoLock=true;resumeGame()}
    sync();return;
  }
  if(state!=='play'){releasePadHeld();sync();return}
  if(rise(9)){
    releasePadHeld();pause();
    if(document.pointerLockElement&&document.exitPointerLock)try{document.exitPointerLock()}catch(e){}
    sync();return;
  }

  // Left stick: analog move wish (allows slow walking).
  if(lm>.14){const n=clamp((lm-.14)/.86,0,1);padMove[0]=lx/lm*n;padMove[1]=-ly/lm*n}
  else{padMove[0]=0;padMove[1]=0}

  // Right stick: dead zone 0.12, gentle center curve, zoom scaling, light aim assist slowdown (never auto-turns).
  if(!P.dead&&rm>.12){
    const n=clamp((rm-.12)/.88,0,1),c=Math.pow(n,2.2),sx=rx/rm*c,sy=ry/rm*c;
    const w=WEAP[P.wi],zm=1-P.ads*(1-1/(P.titan||!w||w.melee?1:w.zoom))*.7;
    const aa=_padAimOnFoe()?.6:1,dyaw=sx*3*S.sens*zm*aa*dt,dpitch=sy*2.2*S.sens*zm*aa*dt;
    P.yaw-=dyaw;P.pitch=clamp(P.pitch-dpitch*(S.invY?-1:1),-1.55,1.55);
    swayX+=dyaw*.16;swayY+=dpitch*.16;
  }

  // RT / LT: fire (non-auto fires once per pull) / aim or Titan ability.
  if(rise(7)){mouseL=true;_padL=true;if(!P.titan&&WEAP[P.wi]&&!WEAP[P.wi].auto&&P.fireCD<=0)fire()}
  else if(fall(7)&&_padL){mouseL=false;_padL=false}
  if(rise(6)){mouseR=true;_padR=true;if(P.titan)titanAlt()}
  else if(fall(6)&&_padR){mouseR=false;_padR=false}

  // Perk and T vs CT shop panel takes D-pad + A while open.
  let pn=_padPanelCount();
  if(pn>0){
    if(_padLastN===0)_padSel=0;else if(_padSel>=pn)_padSel=pn-1;
    if(rise(12)||rise(14)){_padSel=(_padSel-1+pn)%pn;tone(620,720,.03,.05)}
    if(rise(13)||rise(15)){_padSel=(_padSel+1)%pn;tone(580,480,.03,.05)}
    if(rise(0)){if(!rdPick(_padSel))panelPick(_padSel);pn=_padPanelCount();if(pn>0)_padSel=clamp(_padSel,0,pn-1)}
    if(fall(0))_padSetKey('Space',false);
    for(const [bi,kc] of PAD_DPAD)if(fall(bi))_padSetKey(kc,false);
    _padSyncPanel(pn);
  }else{
    if(_padLastN>0)_padSyncPanel(0);
    if(rise(0)){_padSetKey('Space',true);pressAction('Space')}else if(fall(0))_padSetKey('Space',false);
    for(const [bi,kc] of PAD_DPAD){if(rise(bi)){_padSetKey(kc,true);pressAction(kc)}else if(fall(bi))_padSetKey(kc,false)}
  }
  _padLastN=pn;

  // B: slide or crouch; X: reload, pick up, or hold to plant/defuse; Y: next weapon.
  if(rise(1)){_padSetKey('KeyC',true);pressAction('KeyC')}else if(fall(1))_padSetKey('KeyC',false);
  if(rise(2)){_padSetKey('KeyT',true);if(P.nearLoot)pressAction('KeyT');else if(!bombAction())pressAction('KeyR')}else if(fall(2))_padSetKey('KeyT',false);
  if(rise(3)&&WEAP.length>1)switchWeapon((P.wi+1)%WEAP.length);

  // LB / RB with a short chord window so LB + RB triggers Titan without firing grapple or grenade first.
  const lb=cur[4],rb=cur[5];
  if(!lb&&!rb)_padCombo=false;
  if(rise(4)){if(rb&&!_padCombo){_padLbT=_padRbT=0;_padCombo=true;pressAction('KeyV')}else if(!_padCombo)_padLbT=PAD_CHORD}
  if(rise(5)){if(lb&&!_padCombo){_padLbT=_padRbT=0;_padCombo=true;pressAction('KeyV')}else if(!_padCombo)_padRbT=PAD_CHORD}
  if(_padLbT>0){_padLbT-=dt;if(_padLbT<=0||fall(4)){_padLbT=0;if(!_padCombo)pressAction('KeyQ')}}
  if(_padRbT>0){_padRbT-=dt;if(_padRbT<=0||fall(5)){_padRbT=0;if(!_padCombo)pressAction('KeyF')}}

  // L3: holo, R3: melee / rip battery, Back: map hold.
  if(rise(10)){if(rdOn())rdDash();else{_padSetKey('KeyH',true);pressAction('KeyH')}}else if(fall(10))_padSetKey('KeyH',false);
  if(rise(11)){_padSetKey('KeyZ',true);pressAction('KeyZ')}else if(fall(11))_padSetKey('KeyZ',false);
  if(rise(8))_padSetKey('KeyM',true);else if(fall(8))_padSetKey('KeyM',false);

  sync();
}
addEventListener('gamepadconnected',e=>{const g=e.gamepad;if(_padIdx<0&&g&&(g.mapping==='standard'||(g.buttons&&g.buttons.length>=12&&g.axes&&g.axes.length>=4)))_padIdx=g.index;_padUpdateStat(_getPad()||g)});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad&&e.gamepad.index===_padIdx)releasePad();else _padUpdateStat(_getPad())});
renderPadControls();
