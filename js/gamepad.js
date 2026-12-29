/* ---------- gamepad ---------- */
// Standard Gamepad API mapping routed into keys, pressAction and pressMouse, so keyboard/mouse stay untouched.
const padMove=[0,0];
let padActive=false;
const PAD_KEYS=[
  ['LS','Move, drive'],['RS','Aim (light assist)'],
  ['RT','Fire'],['LT','Aim, Titan ability'],
  ['A','Jump, pick from a panel'],['B','Slide or crouch'],
  ['X','Reload, pick up, plant, defuse, repair, vehicle'],['Y','Next weapon'],
  ['LB','Grapple, Titan core'],['RB','Grenade, arc smoke'],
  ['LB+RB','Titan: call, board, hijack'],['D-Up','Stim, dash, panel up'],
  ['D-Down','Phase shift, panel down, Descent tonic'],['D-Left','Arc mine'],
  ['D-Right','Harpoon'],['L3','Holo decoy, Rift Descent dash'],
  ['R3','Melee, parry, rip battery'],['Back','Map (hold)'],
  ['Back+D-Up','Time bend'],['Back+D-Down','Pulse blade'],
  ['Back+D-Left','Portal'],['Back+D-Right','Switch grenade'],['Back+Y','Restart speedrun (hold)'],
  ['Start','Pause or resume'],['Menus: D-pad, LS','Move'],
  ['Menus: A, B','Select, back'],['Menus: LB, RB','Change tab'],
  ['Menus: LT, RT','Change section'],['Menus: RS','Scroll'],
];
const PAD_DPAD=[[12,'ShiftLeft','KeyE'],[13,'KeyX','KeyG'],[14,'KeyB','KeyP'],[15,'KeyY','KeyN']]; // button, key, key while Back is held
const PAD_AA_COS=Math.cos(3*Math.PI/180),PAD_CHORD=.08;
let _padIdx=-1,_padL=false,_padR=false,_padSel=0,_padLastN=0,_padLbT=0,_padRbT=0,_padCombo=false,_padStatTxt='',padNoLock=false;
let _padArm=0,_padRep=0,_padDir=-1,_padEl=null,_padAt=null,_padState='menu';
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
  _padIdx=-1;padActive=false;_padLastN=0;_padDir=-1;_padMark(null);
  const ph=$('panelhud');if(ph)for(const r of ph.querySelectorAll('.prow.sel'))r.classList.remove('sel');
  _padUpdateStat(null);
}
// Every row of the open panel answers to a number key, in order.
function _padPanelCount(){const ph=$('panelhud');return P.dead||!P.inMatch||P.veh||ph.style.display==='none'?0:ph.querySelectorAll('.prow').length}
function _padSyncPanel(n){
  const rows=$('panelhud').querySelectorAll('.prow');
  for(let i=0;i<rows.length;i++)rows[i].classList.toggle('sel',n>0&&padActive&&i===_padSel);
}

/* ---------- menus ---------- */
const _padRoot=()=>$('draft').style.display==='flex'?$('draft'):$('panel');
const _padShown=e=>!e.disabled&&e.getClientRects().length>0;
const _padItems=()=>[..._padRoot().querySelectorAll('button,input,select,[tabindex]')].filter(_padShown);
function _padBox(el){for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement)if(/auto|scroll/.test(getComputedStyle(p).overflowY))return p;return null}
// The closest control in that direction. The list you are in comes first, so a long one is walked to its end before you leave it.
function _padNext(from,dx,dy,items){
  const a=from.getBoundingClientRect();
  const best=(list,clip)=>{let win=null,ws=1e9;for(const el of list){if(el===from)continue;const b=el.getBoundingClientRect(),cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;
    if(dx>0&&cx<a.right-1||dx<0&&cx>a.left+1||dy>0&&cy<a.bottom-1||dy<0&&cy>a.top+1)continue;
    if(clip){const bx=_padBox(el);if(bx){const q=bx.getBoundingClientRect();if(b.bottom<=q.top+4||b.top>=q.bottom-4)continue}} // scrolled out of sight
    const gap=Math.max(0,dx>0?b.left-a.right:dx<0?a.left-b.right:dy>0?b.top-a.bottom:a.top-b.bottom),off=Math.max(0,dx?Math.max(b.top-a.bottom,a.top-b.bottom):Math.max(b.left-a.right,a.left-b.right));
    const s=gap+off*3+Math.abs(dx?cy-(a.top+a.bottom)/2:cx-(a.left+a.right)/2)*.1;if(s<ws){ws=s;win=el}}return win};
  for(let box=_padBox(from);box;box=_padBox(box)){const n=best(items.filter(e=>box.contains(e)));if(n)return n}
  return best(items,true)||best(items);
}
function _padMark(el){if(el===_padEl)return;if(_padEl)_padEl.classList.remove('padfocus');_padEl=el;if(el)el.classList.add('padfocus')}
function _padFocus(el){el.focus();el.scrollIntoView({block:'nearest',inline:'nearest'});_padMark(el)}
// A rebuilt list or a new screen drops focus: take the control nearest to where it was, or Play.
function _padKeep(){
  const a=document.activeElement;
  if(a&&_padRoot().contains(a)&&_padShown(a)){const r=a.getBoundingClientRect();_padAt=[r.left,r.top];_padMark(a);return a}
  const items=_padItems();if(!items.length){_padMark(null);return null}
  let el=items.includes($('play'))?$('play'):items[0];
  if(_padAt){const d=e=>{const r=e.getBoundingClientRect();return hyp(r.left-_padAt[0],r.top-_padAt[1])};el=items.reduce((w,e)=>d(e)<d(w)?e:w)}
  _padFocus(el);return el;
}
function _padMove(dx,dy){
  const el=_padKeep();if(!el)return;
  // Left and right work a slider or a list box; up and down leave it.
  if(dx&&el.type==='range'){dx>0?el.stepUp():el.stepDown();el.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(dx&&el.tagName==='SELECT'){const i=clamp(el.selectedIndex+dx,0,el.options.length-1);if(i!==el.selectedIndex){el.selectedIndex=i;el.dispatchEvent(new Event('change',{bubbles:true}))}return}
  // A focusable scroll pane (badges) scrolls before focus leaves it.
  if(dy&&el.classList.contains('scroll')){const was=el.scrollTop;el.scrollTop+=dy*90;if(el.scrollTop!==was)return}
  const next=_padNext(el,dx,dy,_padItems());if(next){_padFocus(next);tone(620,720,.03,.05)}
}
// Steps to the next tab in a row of tabs.
function _padTab(list,d){
  if(!list||!list.getClientRects().length)return;
  const btns=[...list.children],i=btns.findIndex(b=>b.getAttribute('aria-selected')==='true'),b=btns[(i+d+btns.length)%btns.length];
  _padAt=null;b.click();_padFocus(b);
}
// Starting or resuming from the pad has no click to lock the pointer with.
function _padNoLock(){noLock=true;padNoLock=true}
function _padResume(){if(ac&&ac.state==='suspended')ac.resume();_padNoLock();resumeGame()}
function _padBack(){
  if($('draft').style.display==='flex'){$('draftcancel').click();return}
  if(state==='pause'){if(tab==='settings')pauseBack();else _padResume();return}
  if(tab!=='home'){_padAt=null;goTab('home')}
}
function _padMenu(dt,cur,rise,lx,ly,ry){
  const draft=$('draft').style.display==='flex';
  if(rebinding){if(rise(0)||rise(1)){rebinding=null;renderKeys()}return} // only a keyboard can give the new key
  if(rise(9)&&state==='pause'){_padResume();return}
  const dir=cur[12]||ly<-.6?0:cur[13]||ly>.6?1:cur[14]||lx<-.6?2:cur[15]||lx>.6?3:-1;
  if(dir!==_padDir){_padDir=dir;_padRep=.4;if(dir>=0)_padMove(...[[0,-1],[0,1],[-1,0],[1,0]][dir])}
  else if(dir>=0&&(_padRep-=dt)<=0){_padRep=.09;_padMove(...[[0,-1],[0,1],[-1,0],[1,0]][dir])}
  if(!draft){
    if(rise(4))_padTab($('tabs'),-1);else if(rise(5))_padTab($('tabs'),1);
    const sub=$('t-'+tab).querySelector('.sub');
    if(rise(6))_padTab(sub,-1);else if(rise(7))_padTab(sub,1);
  }
  if(rise(1))_padBack();
  else if(rise(0)&&_padArm<=0){const seen=_padEl&&_padEl===document.activeElement,el=_padKeep(); // a press with no highlight yet only shows it
    if(seen&&el&&el.tagName==='BUTTON'){_padNoLock();initAudio();el.click();return}} // the next frame sees where the click led
  if(state==='play'||state==='starting'){_padMark(null);return}
  const el=padActive?_padKeep():null;
  if(Math.abs(ry)>.2){const can=e=>e&&e.getClientRects().length&&e.scrollHeight>e.clientHeight+1;
    let box=el&&el.classList.contains('scroll')?el:el&&_padBox(el);if(!can(box))box=[..._padRoot().querySelectorAll('.scroll')].find(can);
    if(box)box.scrollTop+=ry*900*dt}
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
  if(lm>.5||rm>.5||cur.some(Boolean))padActive=true; // higher than the dead zones, so a drifting stick does not take over from the mouse
  const rise=i=>cur[i]&&!_padPrev[i],fall=i=>!cur[i]&&_padPrev[i];
  const sync=()=>{for(let i=0;i<16;i++)_padPrev[i]=cur[i]};

  _padArm-=dt;
  // A player still hammering jump when the match ends must not start the next one.
  if(state!==_padState){if(state==='over')_padArm=.6;_padState=state;_padAt=null}
  if(state!=='play'){
    releasePadHeld();_padLastN=0;
    if(state!=='starting')_padMenu(dt,cur,rise,lx,ly,ry);
    sync();return;
  }
  _padMark(null);_padDir=-1;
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

  // Vehicles read the movement keys, not the analog wish.
  _padSetKey('KeyW',!!P.veh&&ly<-.35);_padSetKey('KeyS',!!P.veh&&ly>.35);_padSetKey('KeyA',!!P.veh&&lx<-.35);_padSetKey('KeyD',!!P.veh&&lx>.35);

  // RT / LT: the left and right mouse buttons.
  if(rise(7)){pressMouse(0);_padL=true}
  else if(fall(7)&&_padL){mouseL=false;_padL=false}
  if(rise(6)){pressMouse(2);_padR=true}
  else if(fall(6)&&_padR){mouseR=false;_padR=false}

  // While a panel is open (perks, shop, Descent offers) the D-pad picks a row and A takes it.
  let pn=_padPanelCount();
  if(pn>0){
    if(pn!==_padLastN){_padSel=0;_padArm=.4} // a jump pressed as the panel opens must not pick
    if(rise(12)||rise(14)){_padSel=(_padSel-1+pn)%pn;tone(620,720,.03,.05)}
    if(rise(13)||rise(15)){_padSel=(_padSel+1)%pn;tone(580,480,.03,.05)}
    _padLastN=pn;
    if(rise(0)&&_padArm<=0){pressAction('Digit'+(_padSel+1));pn=_padPanelCount();_padSel=clamp(_padSel,0,Math.max(0,pn-1))}
    if(fall(0))_padSetKey('Space',false);
    for(const [bi,kc,alt] of PAD_DPAD)if(fall(bi)){_padSetKey(kc,false);_padSetKey(alt,false);if(bi===13)_padSetKey('KeyV',false)}
    _padSyncPanel(pn);
  }else{
    if(_padLastN>0)_padSyncPanel(0);
    _padLastN=0;
    if(rise(0)){_padSetKey('Space',true);pressAction('Space')}else if(fall(0))_padSetKey('Space',false);
    for(const [bi,kc,alt] of PAD_DPAD){if(rise(bi)){const k=bi===13&&rdOn()?'KeyV':cur[8]?alt:kc;_padSetKey(k,true);pressAction(k)}else if(fall(bi)){_padSetKey(kc,false);_padSetKey(alt,false);if(bi===13)_padSetKey('KeyV',false)}}
  }

  // B: slide or crouch; X: what T, U or R would do here; Y: next weapon.
  if(rise(1)){_padSetKey('KeyC',true);pressAction('KeyC')}else if(fall(1))_padSetKey('KeyC',false);
  if(rise(2)){
    const hold=P.nearLoot||bombAction()||payloadAction();
    if(P.veh||!hold&&nearVehicle())pressAction('KeyU');
    else{_padSetKey('KeyT',true);pressAction(hold?'KeyT':'KeyR')}
  }else if(fall(2))_padSetKey('KeyT',false);
  // Back+Y held restarts a speedrun.
  const again=!!RD.sr&&cur[8]&&cur[3];_padSetKey('Backspace',again);
  if(rise(3)&&!again&&!P.veh&&WEAP.length>1)switchWeapon((P.wi+1)%WEAP.length);

  // LB / RB with a short chord window so LB + RB triggers Titan without firing grapple or grenade first.
  const lb=cur[4],rb=cur[5];
  if(!lb&&!rb)_padCombo=false;
  if(rise(4)){if(rb&&!_padCombo){_padLbT=_padRbT=0;_padCombo=true;pressAction('KeyV')}else if(!_padCombo)_padLbT=PAD_CHORD}
  if(rise(5)){if(lb&&!_padCombo){_padLbT=_padRbT=0;_padCombo=true;pressAction('KeyV')}else if(!_padCombo)_padRbT=PAD_CHORD}
  if(_padLbT>0){_padLbT-=dt;if(_padLbT<=0||fall(4)){_padLbT=0;if(!_padCombo)pressAction('KeyQ')}}
  if(_padRbT>0){_padRbT-=dt;if(_padRbT<=0||fall(5)){_padRbT=0;if(!_padCombo)pressAction('KeyF')}}

  // L3: holo (dash in Rift Descent), R3: what Z or the middle button does, Back: map hold.
  if(rise(10)){const k=rdOn()?'ShiftLeft':'KeyH';_padSetKey(k,true);pressAction(k)}else if(fall(10)){_padSetKey('KeyH',false);_padSetKey('ShiftLeft',false)}
  if(rise(11)){if(!P.veh&&!P.titan&&!P.rodeo&&WEAP[P.wi]&&WEAP[P.wi].gauntlet)pressMouse(1);else{_padSetKey('KeyZ',true);pressAction('KeyZ')}}else if(fall(11))_padSetKey('KeyZ',false);
  if(rise(8))_padSetKey('KeyM',true);else if(fall(8))_padSetKey('KeyM',false);

  sync();
}
addEventListener('gamepadconnected',e=>{const g=e.gamepad;if(_padIdx<0&&g&&(g.mapping==='standard'||(g.buttons&&g.buttons.length>=12&&g.axes&&g.axes.length>=4)))_padIdx=g.index;_padUpdateStat(_getPad()||g)});
// Back to keyboard and mouse: drop the pad highlight and let the next Play or click lock the pointer again.
function _padHandOver(e){
  padActive=false;_padMark(null);
  if(!padNoLock)return;
  if(ac&&ac.state==='suspended')ac.resume();
  if(state!=='play'){noLock=false;padNoLock=false}
  else if(e.type==='mousedown'){padNoLock=false;noLock=false;lock()}
}
addEventListener('mousedown',_padHandOver,true);
addEventListener('keydown',_padHandOver,true);
addEventListener('gamepaddisconnected',e=>{if(e.gamepad&&e.gamepad.index===_padIdx)releasePad();else _padUpdateStat(_getPad())});
renderPadControls();
