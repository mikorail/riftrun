/* ---------- key bindings ---------- */
// Game code always checks the default key code. S.keys maps a default code to the key the player chose,
// and canon() turns a pressed key back into the default code it stands for.
const ACTIONS=[['KeyW','Forward'],['KeyS','Back'],['KeyA','Left'],['KeyD','Right'],['Space','Jump, double jump'],['KeyC','Slide or crouch'],['KeyQ','Grapple hook, Titan core'],['KeyE','Time bend'],['KeyF','Throw grenade'],['KeyN','Switch grenade'],['KeyB','Arc mine'],['KeyY','Harpoon'],['ShiftLeft','Stim or Titan dash'],['KeyG','Pulse blade scan'],['KeyX','Phase shift'],['KeyH','Holo decoy'],['KeyP','Portal'],['KeyV','Titan: call, board, hijack. Descent tonic'],['KeyU','Enter or exit vehicle'],['KeyR','Reload'],['KeyZ','Melee, rip Titan battery'],['KeyT','Pick up, plant, defuse'],['KeyM','Map (hold)'],['Backspace','Restart speedrun (hold)']];
const FIXEDKEYS=[['LMB','Fire'],['RMB','Aim, Titan ability'],['MMB','Melee'],['1-4','Weapons'],['Tab','Scores'],['Esc','Pause']];
const KEYALIAS={ShiftRight:'ShiftLeft',ControlLeft:'KeyC'};
const boundTo=d=>S.keys[d]||d;
function canon(code){const hit=ACTIONS.find(a=>boundTo(a[0])===code);if(hit)return hit[0];
  if(ACTIONS.some(a=>a[0]===code))return ''; // default key that was moved elsewhere
  const al=KEYALIAS[code];return al?(S.keys[al]?'':al):code}
const KEYN={Space:'Space',ShiftLeft:'Shift',ShiftRight:'R Shift',ControlLeft:'Ctrl',ControlRight:'R Ctrl',AltLeft:'Alt',AltRight:'R Alt',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'};
const keyName=d=>{const c=boundTo(d);return KEYN[c]||c.replace(/^Key/,'').replace(/^Numpad/,'Num ')};
const kb=d=>`<kbd>${esc(keyName(d))}</kbd>`;
let rebinding=null,keyNote='';
function renderKeys(){keepFocus(()=>$('keys').innerHTML=ACTIONS.map(([d,n])=>`<li><button data-key="${d}" aria-label="Change key for ${n}">${rebinding===d?'Press a key':esc(keyName(d))}</button>${n}</li>`).join('')+FIXEDKEYS.map(([k,n])=>`<li><kbd>${k}</kbd>${n}</li>`).join(''));
  $('keynote').textContent=rebinding?'Press the new key, or Esc to cancel.':keyNote||'Click a key to change it. Mouse, number, Tab and Esc keys are fixed.'}
$('keys').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;rebinding=b.dataset.key;keyNote='';renderKeys()});
$('keyreset').addEventListener('click',()=>{S.keys={};rebinding=null;keyNote='Default keys restored.';keysChanged()});
function keysChanged(){for(const k in keys)keys[k]=false;saveS();renderKeys();buildAbil()}
// Capture phase, so the press never reaches the game or the focused button.
addEventListener('keydown',e=>{if(!rebinding)return;e.preventDefault();e.stopImmediatePropagation();const c=e.code,d=rebinding;
  if(c==='Escape'){rebinding=null;renderKeys();return}
  if(!c||c==='Tab'||/^(Digit|F\d|Meta|OS)/.test(c)){$('keynote').textContent='That key is reserved. Press another one.';return}
  rebinding=null;keyNote='';const other=ACTIONS.find(a=>a[0]!==d&&boundTo(a[0])===c),old=boundTo(d);
  const put=(k,v)=>{if(k===v)delete S.keys[k];else S.keys[k]=v};put(d,c);
  if(other){put(other[0],old);keyNote=`${other[1]} moved to ${keyName(other[0])}.`}
  keysChanged()},true);
// Clicking anywhere else, or leaving the menu, cancels.
addEventListener('mousedown',e=>{if(rebinding&&!e.target.closest('#keys')){rebinding=null;renderKeys()}});
