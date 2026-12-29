/* ---------- projectiles, explosions, fire ---------- */
// sp speed, g gravity, r blast radius, dmg/t damage to pilots/Titans. hit = strikes one target directly.
// bounce + fuse = grenade. stick = attaches to the first surface.
const PROJ={
 rocket:{sp:60,r:7,dmg:130,t:260,s:[.25,.25,.7],c:0xff7a2e,n:'Rockets'},
 shell:{sp:75,g:4,r:5.5,dmg:110,t:330,s:[.3,.3,.8],c:0xe8c547,n:'Siege cannon'},
 bazooka:{sp:62,g:3,r:5,dmg:95,t:700,s:[.14,.14,.6],c:0xff7a2e,n:'Bazooka'},
 cluster:{sp:50,g:9,r:6,dmg:90,t:350,split:6,s:[.35,.35,.9],c:0x9fe0ff,n:'Cluster missile'},
 bomb:{sp:9,g:22,r:4,dmg:60,t:180,s:[.2,.2,.2],c:0x9fe0ff,n:'Cluster missile'},
 arrow:{sp:88,g:9,hit:1,s:[.035,.035,.9],c:0xd8cdb4,n:'Bow'},
 spear:{sp:60,g:11,hit:1,s:[.06,.06,1.7],c:0xb8c0c6,n:'Spear'},
 wave:{sp:34,dmg:80,t:480,s:[3,.5,.4],c:0x7fe8ff,n:'Arc wave'},
 frag:{sp:26,g:22,bounce:1,fuse:1.7,r:6.5,dmg:130,t:300,s:[.2,.2,.2],c:0x4f6b2a,n:'Frag grenade'},
 smoke:{sp:26,g:22,bounce:1,fuse:1.3,s:[.22,.22,.22],c:0xdddddd},
 flash:{sp:28,g:22,bounce:1,fuse:1.2,s:[.18,.18,.26],c:0xf2f2f2},
 emp:{sp:27,g:22,bounce:1,fuse:1.1,s:[.2,.26,.2],c:0x4ad6ff},
 grav:{sp:27,g:22,bounce:1,fuse:1.2,r:6.5,s:[.2,.2,.2],c:0xa86bff},
 harpoon:{sp:70,g:3,hit:1,tie:'drag',s:[.07,.07,1.1],c:0xff9a4a,n:'Harpoon'},
 chain:{sp:80,g:3,hit:1,tie:'chain',s:[.1,.1,.6],c:0xd8dce0,n:'Chain gun'},
 pulse:{sp:34,g:22,stick:1,s:[.22,.22,.22],c:0x19c2b0},
 mine:{sp:20,g:22,stick:1,r:5.5,dmg:90,t:800,s:[.5,.14,.5],c:0x7fe8ff,n:'Arc mine'},
 firebolt:{sp:74,g:1.2,hit:1,burn:2.0,s:[.18,.18,.45],c:0xff6a20,n:'Fire bolt'},
 frostbolt:{sp:68,g:1.2,hit:1,slow:2.8,s:[.18,.18,.45],c:0x68dcff,n:'Frost bolt'},
 grenade:{sp:34,g:18,r:4.5,dmg:105,t:320,s:[.16,.16,.34],c:0x6c7a38,n:'Grenade launcher'},
 bolt:{sp:112,g:5.5,hit:1,s:[.035,.035,.65],c:0x8ea0ae,n:'Crossbow'},
 pmine:{sp:38,g:12,stick:1,arm:.75,trig:2.3,r:4.2,dmg:88,t:240,maxOwn:6,s:[.28,.12,.28],c:0xff942e,n:'Mine gun'},
 ac20:{sp:125,g:1.2,r:2.8,dmg:48,t:115,s:[.1,.1,.55],c:0xffd26a,n:'30mm Autocannon'},
 rbolt:{sp:18,hit:1,s:[.2,.2,.5],c:0xffd000,n:'Rift bolt'},
 rbolt2:{sp:18,hit:1,pad:.35,s:[.2,.2,.5],c:0x5ff2ff,n:'Parried bolt'},
 hmg:{sp:155,g:.8,hit:1,s:[.05,.05,.45],c:0xffd878,n:'12.7mm Heavy MG'},
 wbolt:{sp:52,g:.4,hit:1,dmg:20,t:65,s:[.14,.14,.52],c:0x48f0ff,n:'Skywraith'},
};
// Who can hurt whom. own is 'p' for the player or a bot.
const sameSide=(own,b)=>own==='p'?!!modeOf().team&&b.team===0:own===b||!!modeOf().team&&own.team===b.team;
const isFoe=b=>!sameSide('p',b);
const foesOf=own=>bots.filter(b=>b.alive&&!(b.phT>0)&&!sameSide(own,b));
const hitsPlayer=own=>own!=='p'&&P.inMatch&&!P.dead&&P.phT<=0&&!(modeOf().team&&own.team===0);
const hitsEmpty=own=>own!=='p'&&TITAN.state==='ready'&&!(modeOf().team&&own.team===0);
const bdist=(b,p)=>b.tit?Math.max(0,hyp(b.p[0]-p[0],b.p[1]+3-p[1],b.p[2]-p[2])-1.9):hyp(b.p[0]-p[0],b.p[1]+1-p[1],b.p[2]-p[2]);
const pdist=p=>P.titan?Math.max(0,hyp(P.p[0]-p[0],P.p[1]+3-p[1],P.p[2]-p[2])-1.9):hyp(P.p[0]-p[0],P.p[1]+1-p[1],P.p[2]-p[2]);
const edist=p=>Math.max(0,hyp(TITAN.p[0]-p[0],TITAN.p[1]+3-p[1],TITAN.p[2]-p[2])-1.9);
const botScale=()=>DIFF[curDiff()].dmg/12; // bot explosives hit the player softer than the reverse
const titMul=own=>own==='p'&&!P.titan?pcls().tit||1:1;

function launch(type,own,p,d,w){const Q=PROJ[type],m=makeProjMesh(type);scene.add(m);
  if(Q.maxOwn){const mineList=projs.filter(x=>x.type===type&&x.own===own);while(mineList.length>=Q.maxOwn){const old=mineList.shift(),oi=projs.indexOf(old);if(oi>=0){burst(old.p,Q.c,4,2.5,.25);scene.remove(old.m);freeGeo(old.m);projs.splice(oi,1)}}}
  const q={type,Q,own,p:p.slice(),v:[d[0]*Q.sp,d[1]*Q.sp+(Q.bounce||Q.stick&&type!=='pmine'?4:0),d[2]*Q.sp],t:0,m,stuck:false,pulses:0,pt:0,w:w||{},seen:new Set()};projs.push(q);return q}
function throwProj(type){const d=viewDir(),o=eyePos();let p=[o[0]+d[0]*.8,o[1]+d[1]*.8-.15,o[2]+d[2]*.8];if(type==='rocket'){const mz=muzzleWorld();p=[mz[0],mz[1]+1,mz[2]]}return launch(type,'p',p,d)}
function clearProjs(){while(TIES.length)dropTie(TIES.length-1);for(const q of projs){scene.remove(q.m);freeGeo(q.m)}projs.length=0;FIRES.length=0;RAIN.length=0;for(const s of smokes){scene.remove(s.grp);s.mat.dispose()}smokes.length=0}

function blast(p,r,dmg,own,tdmg,label,self){
  explosion(p,r*.6);if(r<3.5)SFX.boomlet();else SFX.boom();
  for(const b of foesOf(own)){const d=bdist(b,p);if(d<r){const k=1-d/r*.6;damageBot(b,dmg*k,b.tit&&own&&own.hostile?null:own,false,label,undefined,tdmg*k*titMul(own))}}
  const d=pdist(p);
  if(d<r&&hitsPlayer(own)&&!(P.veh&&P.veh.spec.enclosed)){const k=1-d/r*.6;damagePlayer(dmg*k*botScale(),own,tdmg*k)}
  for(const v of VEHICLES){if(!v.alive)continue;const vd=Math.max(0,hyp(v.p[0]-p[0],v.p[1]+v.spec.h*.5-p[1],v.p[2]-p[2])-v.spec.r);if(vd<r){const k=1-vd/r*.6;damageVehicle(v,(tdmg||dmg*1.8)*k,own)}}
  for(const ho of HOSTILES){if(!ho.alive)continue;const hd=Math.max(0,hyp(ho.p[0]-p[0],ho.p[1]+ho.h*.55-p[1],ho.p[2]-p[2])-ho.r);if(hd<r){const k=1-hd/r*.6;damageHostile(ho,dmg*k,own,false,label)}}
  // Your own pilot explosives throw you: rocket jumps, at a small health cost.
  if(self&&own==='p'&&!P.titan&&!P.dead&&P.inMatch&&d<r){const k=1-d/r,dx=P.p[0]-p[0],dy=P.p[1]+1.2-p[1],dz=P.p[2]-p[2],L=hyp(dx,dy,dz)||1;P.v[0]+=dx/L*15*k;P.v[1]+=Math.abs(dy)/L*9*k+5*k;P.v[2]+=dz/L*15*k;P.ground=false;damagePlayer(dmg*.25*k,null)}
  if(hitsEmpty(own)&&edist(p)<r)hurtEmpty(tdmg*.7,own);
  if(PAYLOAD.on)for(const tur of PAYLOAD.turrets){if(!tur.alive)continue;const td=hyp(tur.p[0]-p[0],tur.p[1]+1-p[1],tur.p[2]-p[2]);if(td<r)damageTurret(tur,dmg*(1-td/r*.5),own)}
  P.shake=Math.max(P.shake,clamp(1-hyp(P.p[0]-p[0],P.p[2]-p[2])/40,0,.6))}
function flashAt(p,own){
  burst(p,0xffffff,10,6,.4);tone(3200,2400,.5,.12,'sine');noise(.3,3000,.5,.4);
  for(const b of foesOf(own))if(!b.tit&&bdist(b,p)<24&&los(botEye(b),p)){b.blind=rnd(2.6,3.6);b.target=null}
  if(P.inMatch&&!P.dead&&P.phT<=0&&(own==='p'||hitsPlayer(own))){const e=eyePos(),dx=p[0]-e[0],dy=p[1]-e[1],dz=p[2]-e[2],d=hyp(dx,dy,dz)||1;
    if(d<24&&los(e,p)){const v=viewDir(),facing=(v[0]*dx+v[1]*dy+v[2]*dz)/d>.25;P.blind=Math.max(P.blind,(facing?2.8:.7)*(P.titan?.5:1)*(1-d/40))}}}
function gravAt(p,own){
  const R=PROJ.grav.r,D=1.8;
  spawnGravPulse(p,R);tone(520,110,.45,.2,'sine');tone(240,70,.5,.16,'triangle');noise(.25,900,.4,.25);
  for(const b of foesOf(own))if(bdist(b,p)<R){b.susT=Math.max(b.susT||0,D);b.v[0]=0;b.v[2]=0;b.path=null;b.slideT=0}
  if(P.inMatch&&!P.dead&&P.phT<=0&&(own==='p'||hitsPlayer(own))&&pdist(p)<R){
    P.susT=Math.max(P.susT||0,D);P.v[0]=0;P.v[2]=0;P.slide=0;P.wr=null;releaseGrapple();banner('Suspended');
  }
  if(TITAN.state==='ready'&&(own==='p'||hitsEmpty(own))&&edist(p)<R)TITAN.susT=Math.max(TITAN.susT||0,D);
  for(const ho of HOSTILES)if(ho.alive&&hyp(ho.p[0]-p[0],ho.p[1]+ho.h*.55-p[1],ho.p[2]-p[2])<R){ho.susT=Math.max(ho.susT||0,D);ho.v[0]=0;ho.v[2]=0;if(ho.spec.fly)ho.v[1]=0}
}
function deploySmoke(p,electric,own){
  const grp=new THREE.Group();const mat=new THREE.SpriteMaterial({map:FX_TEX.smoke||SOFT,color:electric?0x9ad8ff:0xe4e2dc,transparent:true,opacity:0,depthWrite:false});
  const cnt=reducedMotion()?18:34;
  for(let i=0;i<cnt;i++){const s=new THREE.Sprite(mat);const a=Math.random()*Math.PI*2,r=Math.random()*5,y=Math.random()*4.5;s.position.set(Math.cos(a)*r,y,Math.sin(a)*r);const k=rnd(4.4,7.8);s.scale.set(k,k,1);grp.add(s)}
  grp.position.set(p[0],p[1],p[2]);scene.add(grp);
  smokes.push({c:[p[0],p[1]+2,p[2]],r:7,t:0,max:10,grp,mat,electric,tick:0,arcT:0,own:own||'p'});SFX.abd()}

const FIRES=[];
function fireWall(own,p,dx,dz){for(let i=1;i<=7;i++){const q=[p[0]+dx*(2+i*3.2),p[1],p[2]+dz*(2+i*3.2)];if(pointSolid([q[0],q[1]+1,q[2]]))break;FIRES.push({p:q,own,t:6+i*.08,tick:i*.05})}noise(.8,400,.5,.6)}
// Reuses FIRES for direct-hit ignition (stacking-safe: refreshes duration on the same target).
function igniteTarget(own,ref,dur,dmg,tdmg,name){
  const ex=FIRES.find(f=>f.ref===ref&&f.own===own);
  if(ex){ex.t=Math.max(ex.t,dur);return}
  FIRES.push({ref,p:ref.p.slice(),own,t:dur,tick:.35,dmg:dmg||8,tdmg:tdmg||20,name:name||'Fire bolt',small:1});
}
function chillTarget(ref,dur,stack){
  const def=ref===P?.45:.48;
  if(ref===P){P.slowT=Math.max(P.slowT||0,dur);P.slowS=stack?Math.min(.72,(P.slowS||0)+stack):Math.max(P.slowS||0,def)}
  else{ref.slowT=Math.max(ref.slowT||0,dur);ref.slowS=stack?Math.min(.72,(ref.slowS||0)+stack):Math.max(ref.slowS||0,def)}
}
function updateFires(dt){for(let i=FIRES.length-1;i>=0;i--){const f=FIRES[i];f.t-=dt;f.tick-=dt;if(f.t<=0){FIRES.splice(i,1);continue}
  if(f.ref){
    const alive=f.ref===P?P.inMatch&&!P.dead&&P.phT<=0:f.ref.alive&&!(f.ref.phT>0);
    if(!alive){FIRES.splice(i,1);continue}
    const big=f.ref===P?P.titan:!!f.ref.tit;
    f.p=[f.ref.p[0],f.ref.p[1]+(big?2.4:.9),f.ref.p[2]];
    if(Math.random()<dt*(reducedMotion()?5:14))spawnFlame([f.p[0]+rnd(-.35,.35),f.p[1]+rnd(-.2,.4),f.p[2]+rnd(-.35,.35)],.68,2.2);
    if(f.tick>0)continue;f.tick=.4;
    if(f.ref===P){if(hitsPlayer(f.own))damagePlayer(f.dmg*botScale(),f.own,f.tdmg)}
    else if(f.ref.hostile)damageHostile(f.ref,f.dmg,f.own,false,f.name,'auto');
    else damageBot(f.ref,f.dmg,f.own,false,f.name,'auto',f.tdmg*titMul(f.own));
    continue;
  }
  if(Math.random()<dt*(reducedMotion()?6:18))spawnFlame([f.p[0]+rnd(-1.2,1.2),f.p[1],f.p[2]+rnd(-1.2,1.2)],1.25,3.8);
  if(f.tick>0)continue;f.tick=.25;
  const on=(q,r)=>hyp(q[0]-f.p[0],q[2]-f.p[2])<r&&Math.abs(q[1]-f.p[1])<3.5;
  for(const b of foesOf(f.own))if(on(b.p,b.tit?3.2:2.2))damageBot(b,15,f.own,false,'Fire wall','auto',60);
  for(const ho of HOSTILES)if(ho.alive&&on(ho.p,2.4))damageHostile(ho,15,f.own,false,'Fire wall','auto');
  if(hitsPlayer(f.own)&&on(P.p,P.titan?3.2:2.2))damagePlayer(15*botScale(),f.own,60)}}

function updateProjs(dt0){
  for(let i=projs.length-1;i>=0;i--){const q=projs[i];if(!q)continue;if((q.type==='rbolt'||q.type==='rdisc')&&q.own!=='p')rdDeflect(q,dt0);const Q=q.Q,dt=q.own!=='p'&&P.tbT>0?dt0*.25:dt0;q.t+=dt;let dead=q.t>(Q.stick?(q.type==='pmine'?35:26):5);
    if(q.type==='wave'){for(const a of [0,2])q.p[a]+=q.v[a]*dt;
      if(Math.random()<dt*(reducedMotion()?8:22))spawnArc([q.p[0]+rnd(-1.3,1.3),q.p[1]+.2,q.p[2]+rnd(-1.3,1.3)],[q.p[0]+rnd(-1.3,1.3),q.p[1]+1.1,q.p[2]+rnd(-1.3,1.3)],0x8cf4ff,.18,.3);
      if(q.t>1.3||pointSolid([q.p[0],q.p[1]+1.4,q.p[2]]))dead=true;
      for(const b of foesOf(q.own))if(!q.seen.has(b)&&hyp(b.p[0]-q.p[0],b.p[2]-q.p[2])<3.2&&Math.abs(b.p[1]-q.p[1])<4){q.seen.add(b);b.stun=1.1;damageBot(b,Q.dmg,q.own,false,Q.n,undefined,Q.t)}
      for(const ho of HOSTILES)if(ho.alive&&!q.seen.has(ho)&&hyp(ho.p[0]-q.p[0],ho.p[2]-q.p[2])<3.4&&Math.abs(ho.p[1]-q.p[1])<3.5){q.seen.add(ho);ho.stun=1.1;damageHostile(ho,Q.dmg,q.own,false,Q.n)}
      if(!q.seen.has(P)&&hitsPlayer(q.own)&&hyp(P.p[0]-q.p[0],P.p[2]-q.p[2])<3.2&&Math.abs(P.p[1]-q.p[1])<2.5){q.seen.add(P);P.shake=.6;P.v[0]*=.2;P.v[2]*=.2;damagePlayer(Q.dmg*botScale(),q.own,Q.t)}
    }else if(Q.bounce||Q.stick){
      if(!q.stuck){q.v[1]-=Q.g*dt;for(let a=0;a<3;a++){q.p[a]+=q.v[a]*dt;if(pointSolid(q.p)){q.p[a]-=q.v[a]*dt;if(Q.stick){q.stuck=true;q.v=[0,0,0];q.pt=q.type==='mine'?.6:q.type==='pmine'?(Q.arm||.75):0;if(q.type==='pmine')tone(900,1200,.06,.06,'sine');break}q.v[a]*=-.35;q.v[(a+1)%3]*=.7;q.v[(a+2)%3]*=.7}}
        if(Q.bounce&&!reducedMotion()){q.m.rotation.x+=dt*7;q.m.rotation.z+=dt*5}}
      if(Q.fuse&&q.t>Q.fuse){dead=true;if(q.type==='smoke')deploySmoke([q.p[0],Math.max(0,q.p[1]-1),q.p[2]],false,q.own);else if(q.type==='flash')flashAt(q.p,q.own);else if(q.type==='emp')empAt(q.p,q.own);else if(q.type==='grav')gravAt(q.p,q.own);else blast(q.p,Q.r,Q.dmg,q.own,Q.t,Q.n,true)}
      if(q.type==='pulse'&&q.stuck){q.pt-=dt;if(q.pt<=0){q.pt=1.6;q.pulses++;for(const b of bots)if(b.alive&&hyp(b.p[0]-q.p[0],b.p[1]-q.p[1],b.p[2]-q.p[2])<32)b.revealT=1.8;pulseRing(q.p);tone(1200,1300,.15,.08,'sine')}if(q.pulses>=4)dead=true}
      if(q.type==='mine'&&q.stuck){q.pt-=dt;if(q.pt<=0){const near=foesOf(q.own).some(b=>bdist(b,q.p)<(b.tit?3:2.6))||HOSTILES.some(ho=>ho.alive&&hyp(ho.p[0]-q.p[0],ho.p[1]+ho.h*.55-q.p[1],ho.p[2]-q.p[2])<2.8)||hitsPlayer(q.own)&&pdist(q.p)<(P.titan?3:2.6);
        if(near){dead=true;for(const b of foesOf(q.own))if(bdist(b,q.p)<Q.r){b.stun=1.6;silenceBot(b,4)}if(hitsPlayer(q.own)&&pdist(q.p)<Q.r)silencePlayer(4);blast(q.p,Q.r,Q.dmg,q.own,Q.t,Q.n);spawnEmpArcs(q.p,Q.r)}}}
      if(q.type==='pmine'&&q.stuck){q.pt-=dt;if(q.pt<=0){const tr=Q.trig||2.3,near=foesOf(q.own).some(b=>bdist(b,q.p)<(b.tit?tr+.8:tr))||HOSTILES.some(ho=>ho.alive&&hyp(ho.p[0]-q.p[0],ho.p[1]+ho.h*.55-q.p[1],ho.p[2]-q.p[2])<tr+.4)||hitsPlayer(q.own)&&pdist(q.p)<(P.titan?tr+.8:tr);
        if(near){dead=true;const x=q.w;blast(q.p,Q.r,x.dmg||Q.dmg,q.own,x.t||Q.t,x.name||Q.n,false)}}}
    }else{ // flies straight until it meets something
      q.v[1]-=(Q.g||0)*dt;const sp=hyp(...q.v)||1,d=q.v.map(v=>v/sp),L=sp*dt,w=rayWorld(q.p,d,L);let best=w?w.t:L,hb=null,head=false,hp=false,htur=null,hveh=null,hhost=null;const pad=Q.pad||(Q.hit?0:.7);
      const grow=b=>({min:b.min.map(v=>v-pad),max:b.max.map(v=>v+pad)});
      for(const b of foesOf(q.own)){let t=rayBox(q.p,d,grow(bodyBox(b)),best);if(t>=0){best=t;hb=b;head=false}t=rayBox(q.p,d,headBox(b),best);if(t>=0&&t<=best){best=t;hb=b;head=true}}
      if(PAYLOAD.on){const ot=q.own==='p'?0:q.own&&q.own.team!==undefined?q.own.team:-9;if(ot!==PAYLOAD.def)for(const tur of PAYLOAD.turrets){if(!tur.alive)continue;const t=rayBox(q.p,d,grow(turretBox(tur)),best);if(t>=0&&t<=best){best=t;htur=tur;hb=null;head=false}}}
      for(const v of VEHICLES){if(!v.alive||(q.own==='p'&&v===P.veh))continue;const t=rayBox(q.p,d,grow(vehBox(v)),best);if(t>=0&&t<=best){best=t;hveh=v;hb=null;htur=null;head=false}}
      for(const ho of HOSTILES){if(!ho.alive||ho===q.own||(q.own&&q.own.hostile))continue;let t=rayBox(q.p,d,grow(hostileBodyBox(ho)),best);if(t>=0&&t<=best){best=t;hhost=ho;hb=null;htur=null;hveh=null;head=false}t=rayBox(q.p,d,hostileHeadBox(ho),best);if(t>=0&&t<=best){best=t;hhost=ho;hb=null;htur=null;hveh=null;head=true}}
      if(hitsPlayer(q.own)){const r=P.titan?1.7:P.veh?P.veh.spec.r:.45,t=rayBox(q.p,d,grow({min:[P.p[0]-r,P.p[1],P.p[2]-r],max:[P.p[0]+r,P.p[1]+(P.veh?P.veh.spec.h:P.h),P.p[2]+r]}),best);if(t>=0){best=t;hp=true;hb=null;htur=null;hveh=null;hhost=null}}
      const wk=RD.boss&&q.own==='p'&&Q.hit&&rdWeak(q.p,d,best,hb);if(wk){best=wk.t;hb=wk.b;htur=hveh=hhost=null;head=false}
      const em=hitsEmpty(q.own)&&!hp&&!hb&&!htur&&!hveh&&!hhost&&edist(q.p)<1;
      for(let a=0;a<3;a++)q.p[a]+=d[a]*best;
      if((q.type==='firebolt'||q.type==='frostbolt'||q.type==='wbolt')&&Math.random()<(reducedMotion()?.3:.75)){
        spawnPart({x:q.p[0]+rnd(-.08,.08),y:q.p[1]+rnd(-.08,.08),z:q.p[2]+rnd(-.08,.08),vx:rnd(-.6,.6),vy:q.type==='firebolt'?rnd(.4,1.2):rnd(-.4,.4),vz:rnd(-.6,.6),g:0,s0:.28,s1:.05,col:q.type==='firebolt'?0xff8428:q.type==='wbolt'?0xff42b8:0x7ae8ff,life:.22,a:.85,tile:q.type==='firebolt'?4:6,add:true});
      }
      if(!Q.hit&&Math.random()<(reducedMotion()?.25:.65)){
        spawnPart({x:q.p[0],y:q.p[1],z:q.p[2],vx:rnd(-.4,.4),vy:rnd(.2,.8),vz:rnd(-.4,.4),g:-.5,dr:2,s0:.32,s1:.9,col:0x8e8c88,life:.45,a:.38,tile:0,add:false});
        spawnPart({x:q.p[0],y:q.p[1],z:q.p[2],g:0,s0:.32,s1:.06,col:q.type==='cluster'?0x9fe0ff:0xffa838,life:.14,a:.85,tile:2,add:true});
      }
      const bank=q.ric>0&&w&&!(hb||hp||htur||hveh||hhost||em||dead);if(bank)rdRicochet(q,w.b); // Rift Descent discs bounce
      if(!bank&&(w||hb||hp||htur||hveh||hhost||em||dead)){const x=q.w;
        if(Q.hit){if(hb){if(q.own==='p'&&pcls().mark)hb.revealT=3;const bAtt=hb.tit&&q.own&&q.own.hostile?null:q.own,bDmg=x.dmg||Q.dmg||20;damageBot(hb,bDmg*(wk?wk.mul:1)*(head?(x.head||1)*(dailyTwist()==='head'?2:1):1),bAtt,head,x.name||Q.n,undefined,(x.t||Q.t||bDmg)*titMul(q.own));if(Q.tie&&hb.alive)addTie(Q.tie,q.own,hb,hb.p);if(Q.burn&&hb.alive)igniteTarget(q.own,hb,Q.burn,8,20,x.name||Q.n);if(Q.slow&&hb.alive)chillTarget(hb,Q.slow)}else if(htur){damageTurret(htur,x.dmg||Q.dmg||40,q.own)}else if(hveh){damageVehicle(hveh,x.t||x.dmg||Q.dmg||40,q.own)}else if(hhost){damageHostile(hhost,(x.dmg||Q.dmg||40)*(head?(x.head||1)*(dailyTwist()==='head'?2:1):1),q.own,head,x.name||Q.n);if(Q.burn&&hhost.alive)igniteTarget(q.own,hhost,Q.burn,8,20,x.name||Q.n);if(Q.slow&&hhost.alive)chillTarget(hhost,Q.slow)}else if(hp){damagePlayer(x.dmg||Q.dmg||20,q.own,x.t!==undefined?x.t:Q.t);if(x.onHit)x.onHit();if(Q.tie&&!P.dead&&P.inMatch)addTie(Q.tie,q.own,P,P.p);if(Q.burn&&!P.dead&&P.inMatch)igniteTarget(q.own,P,Q.burn,8,20,x.name||Q.n);if(Q.slow&&!P.dead&&P.inMatch)chillTarget(P,Q.slow)}else if(em)hurtEmpty(x.t||x.dmg,q.own);if(Q.burn)burst(q.p,0xff7a28,7,4.2,.36);else if(Q.slow)burst(q.p,0x7ae8ff,7,4,.4);else if(q.type==='wbolt')burst(q.p,0x48f0ff,6,4,.32);if(hb&&!hb.tit)burst(q.p,hb.col,4,3,.35);else if(hhost)burst(q.p,hhost.col,4,3,.35);else spawnImpact(q.p,w?w.b:null,d,!!(hb&&hb.tit)||em||!!htur||!!hveh)}
        else{const at=[q.p[0]-d[0]*.2,q.p[1]-d[1]*.2,q.p[2]-d[2]*.2];blast(at,Q.r,x.dmg||Q.dmg,q.own,x.t||Q.t,x.name||Q.n,q.type==='bazooka'||q.type==='grenade');
          if(Q.split)for(let k=0;k<Q.split;k++){const a=k/Q.split*6.283;launch('bomb',q.own,[at[0],at[1]+.4,at[2]],[Math.cos(a)*.8,1,Math.sin(a)*.8])}}
        dead=true}}
    q.m.position.set(q.p[0],q.p[1],q.p[2]);if(!Q.bounce&&!Q.stick)q.m.lookAt(q.p[0]+q.v[0],q.p[1]+(q.type==='wave'?0:q.v[1]),q.p[2]+q.v[2]);
    if(dead){const j=projs.indexOf(q);if(j>=0){scene.remove(q.m);freeGeo(q.m);projs.splice(j,1)}}}
  updateRain(dt0);updateFires(dt0)}
