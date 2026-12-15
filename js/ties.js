/* ---------- silence, harpoon, chains ---------- */
// A tie links a target (a bot or P) to something. 'drag' reels it toward its owner; 'chain' keeps it
// within len meters of an anchor point. Phase shift slips out of both.
const TIES=[];
const chained=ref=>TIES.some(t=>t.ref===ref&&t.k==='chain');
function addTie(k,own,ref,at){const old=TIES.findIndex(t=>t.ref===ref&&t.k===k);if(old>=0)dropTie(old);const big=ref===P?P.titan:!!ref.tit;
  const vis=makeTieVisual(k);
  TIES.push({k,own,ref,vis,len:big?4:3.5,at:[at[0],groundAt(at[0],at[2],at[1]+1,.2)+.1,at[2]],t:k==='chain'?(big?5:4):1.2});
  if(ref===P){releaseGrapple();banner(k==='chain'?'Chained':'Harpooned')}else{ref.path=null;if(k==='drag')ref.stun=Math.max(ref.stun,big?.6:1.2)}
  tone(600,180,.2,.16,'sawtooth')}
function dropTie(i){const t=TIES[i];dropTieVisual(t.vis);TIES.splice(i,1)}
const alivePos=o=>o==='p'?(P.inMatch&&!P.dead?P:null):o.alive?o:null;
function updateTies(dt){for(let i=TIES.length-1;i>=0;i--){const t=TIES[i],r=t.ref,own=alivePos(t.own);t.t-=dt;
  const ok=r===P?P.inMatch&&!P.dead&&P.phT<=0:r.alive&&!(r.phT>0);if(t.t<=0||!ok||t.k==='drag'&&!own){dropTie(i);continue}
  const big=r===P?P.titan:!!r.tit,to=t.k==='drag'?own.p:t.at,dx=to[0]-r.p[0],dy=to[1]-r.p[1],dz=to[2]-r.p[2],d=hyp(dx,dy,dz)||.01;
  if(t.k==='drag'){if(d<(big?5:2.6)){dropTie(i);continue}const s=big?9:24;r.v[0]=dx/d*s;r.v[2]=dz/d*s;r.v[1]=Math.max(r.v[1],dy/d*s+(big?0:3));r.ground=false}
  else if(d>t.len){const out=(r.v[0]*dx+r.v[1]*dy+r.v[2]*dz)/d;if(out<0){r.v[0]-=dx/d*out;r.v[1]-=dy/d*out;r.v[2]-=dz/d*out}const s=Math.min(14,(d-t.len)*10)*dt*8;r.v[0]+=dx/d*s;r.v[1]+=dy/d*s;r.v[2]+=dz/d*s}
  const h=big?3:1.1;updateTieVisual(t.vis,[to[0],to[1]+(t.k==='drag'?1.2:0),to[2]],[r.p[0],r.p[1]+h,r.p[2]])}}
// Stops powers, shields, mines and dashes for a while. Titans also take damage and stall briefly.
function silenceBot(b,t){b.silT=Math.max(b.silT,t);b.shT=0;b.stimT=0}
function silencePlayer(t){P.silT=Math.max(P.silT,t);P.shT=0;P.stimT=0;P.tbT=0;releaseGrapple();banner('Silenced');tone(900,120,.5,.14,'sawtooth')}
function empAt(p,own){spawnPulseWave(p,0x4ad6ff,13);spawnEmpArcs(p,11);noise(.5,2200,.6,.5);tone(1400,90,.5,.2,'sawtooth');const R=13;
  for(const b of foesOf(own))if(bdist(b,p)<R){silenceBot(b,7);if(b.tit){b.stun=1.3;damageBot(b,0,own,false,'EMP',undefined,450*titMul(own))}}
  for(const h of holos)if(hyp(h.p[0]-p[0],h.p[2]-p[2])<R&&(h.by?own==='p'&&isFoe(h.by):hitsPlayer(own)))h.alive=false;
  // Dead electronics: enemy mines and pulse blades in range fizzle out.
  for(const q of projs)if(q.Q.stick&&hyp(q.p[0]-p[0],q.p[1]-p[1],q.p[2]-p[2])<R&&(own==='p'?q.own!=='p'&&isFoe(q.own):q.own==='p'?hitsPlayer(own):!sameSide(own,q.own)))q.t=99;
  if(hitsPlayer(own)&&pdist(p)<R){silencePlayer(6);if(P.titan)damagePlayer(0,own,450)}}
