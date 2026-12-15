/* ---------- audio ---------- */
let ac=null,nbuf=null,master=null;
function setVolume(){if(master)master.gain.value=S.vol*.75}
function initAudio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();setVolume();master.connect(ac.destination);nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}}
function noise(dur,freq,q,vol,type){if(!ac||vol<0.005)return;const t=ac.currentTime;const s=ac.createBufferSource();s.buffer=nbuf;const f=ac.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*0.4);s.stop(t+dur+0.05)}
function tone(f0,f1,dur,vol,type){if(!ac)return;const t=ac.currentTime;const o=ac.createOscillator();o.type=type||'square';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02)}
const SFX={
  bow:()=>{tone(260,120,.12,.2,'triangle');noise(.12,2400,1.5,.16)},boomlet:()=>{noise(.35,420,.5,.8);tone(120,45,.25,.35,'sine')},flame:()=>noise(.12,700,.5,.2),
  swing:()=>noise(.16,1300,.6,.22),cut:()=>{noise(.1,2600,1,.4);tone(220,90,.1,.2,'triangle')},
  rifle:()=>{noise(.12,1500,.7,.5);tone(180,60,.08,.12)},
  smg:()=>{noise(.08,2200,.8,.38)},
  sniper:()=>{noise(.45,700,.4,.8);tone(140,35,.35,.35,'sine')},
  shotgun:()=>{noise(.32,600,.4,.85);tone(100,40,.2,.3,'sine')},
  chain:()=>{noise(.07,900,1,.32);tone(90,50,.05,.12)},
  hit:()=>tone(1100,900,.05,.12),head:()=>{tone(1800,1500,.08,.15);tone(2600,2400,.08,.08,'sine')},
  kill:()=>{tone(700,1400,.12,.12,'triangle')},
  boom:()=>{noise(.9,260,.5,.9,'lowpass');tone(80,25,.6,.5,'sine')},
  hurt:()=>tone(160,80,.12,.18,'sawtooth'),
  ab:()=>tone(400,900,.15,.12,'sine'),abd:()=>tone(900,300,.25,.14,'sine'),
  jump:()=>noise(.12,500,.5,.07),wall:()=>noise(.25,900,.4,.06),
  reload:()=>{tone(300,280,.05,.08);setTimeout(()=>tone(500,480,.05,.08),250)},
  grap:()=>{tone(300,1200,.2,.12,'sawtooth')},
  empty:()=>tone(800,800,.03,.06),
  pistol:()=>{noise(.1,1800,.8,.4);tone(260,90,.06,.12)},supp:()=>noise(.08,3000,1.2,.14),
};
function botShotSfx(dist,k){noise(k.len,k.hz,.7,k.vol*clamp(1-dist/100,0.03,1))}

