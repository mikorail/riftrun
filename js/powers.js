/* ---------- bot powers ---------- */
const botIcon=b=>b.tit?'titan':BOTK[b.kind].icon;
// Origin and direction for a bot shot at target t, leading movement and allowing for gravity.
function botAim(b,t,Q){const c=tCenter(t),tsc=b.tit?(TCLASS[b.tit.cls].sc||1):1,y=b.tit?3.6*tsc:1.5,f=b.tit?2.6*tsc:.9,o=[b.p[0]-Math.sin(b.yaw)*f,b.p[1]+y,b.p[2]-Math.cos(b.yaw)*f],d=hyp(c[0]-o[0],c[1]-o[1],c[2]-o[2])||1,T=d/Q.sp,v=t.ref.v||[0,0,0],e=(1-DIFF[curDiff()].acc)*d*.06;
  const a=[c[0]+v[0]*T*.8+rnd(-e,e),c[1]+(Q.g||0)*T*T/2+rnd(-e,e)*.6,c[2]+v[2]*T*.8+rnd(-e,e)],q=[a[0]-o[0],a[1]-o[1],a[2]-o[2]],L=hyp(...q)||1;return {o,d:q.map(x=>x/L)}}
function botLaunch(b,type,t){const Q=PROJ[type],{o,d}=botAim(b,t,Q);launch(type,b,o,d,Q.hit?type==='harpoon'?{dmg:8,t:80,name:Q.n}:{dmg:DIFF[curDiff()].dmg*BOTK[b.kind].dmg,t:60,name:Q.n}:null)}
const isTitanT=t=>t.kind==='t'||t.kind==='p'&&P.titan||t.kind==='b'&&!!t.ref.tit;
function botPowers(b,dt){
  for(const k in b.ab)b.ab[k]-=dt;b.phT-=dt;b.stimT-=dt;b.shT-=dt;b.blind-=dt;b.silT-=dt;
  if(b.tit)b.tit.mesh.userData.shield.visible=b.shT>0;
  if(b.blind>0){b.target=null;b.scanT=.2}
  if(b.stimT>0)b.hp=Math.min(b.hpMax,b.hp+18*dt);
  if(state!=='play'||b.boss)return;b.abT-=dt;if(b.abT>0||b.stun>0||b.blind>0||b.silT>0||b.susT>0)return;b.abT=.35;
  const use=(k,c)=>{if(b.ab[k]>0||!b.tit&&!allowed(b,k==='scan'?'pulse':k))return false;b.ab[k]=c*[1.7,1,.7][curDiff()]*rnd(.8,1.3);return true};
  const t=b.target,c=t&&tCenter(t),d=c?hyp(c[0]-b.p[0],c[2]-b.p[2]):0,hurt=b.hp<b.hpMax*.5,kd=b.kind;
  if(b.tit){
    if(!(b.ab.smoke>0)&&(foesOf(b).some(o=>!o.tit&&hyp(o.p[0]-b.p[0],o.p[2]-b.p[2])<5)||hitsPlayer(b)&&!P.titan&&!P.rodeo&&hyp(P.p[0]-b.p[0],P.p[2]-b.p[2])<5&&Math.abs(P.p[1]-b.p[1])<5)&&use('smoke',18))deploySmoke(b.p,true,b);
    if(!t)return;b.tit.core=(b.tit.core||0)+.55;if(b.tit.core>=100&&d<60){botCore(b,t,c);return}const k=TCLASS[b.tit.cls].alt.k,fx=(c[0]-b.p[0])/(d||1),fz=(c[2]-b.p[2])/(d||1);
    if(k==='rocket'&&d<60&&use('alt',9))for(let i=0;i<3;i++)botLaunch(b,'rocket',t);
    if(k==='cluster'&&d>14&&d<70&&use('alt',12))botLaunch(b,'cluster',t);
    if(k==='firewall'&&d<22&&use('alt',11))fireWall(b,b.p,fx,fz);
    if(k==='wave'&&d<32&&use('alt',9)){launch('wave',b,[b.p[0]+fx*2,b.p[1],b.p[2]+fz*2],[fx,0,fz]);noise(.3,1800,.6,.3)}
    if(k==='shield'&&b.tit.hp<b.tit.max*.75&&use('alt',15)){b.shT=4;tone(300,700,.3,.08,'sine')}
    if(k==='slam'&&d<16&&use('alt',7)){
      b.v[0]=fx*22;b.v[2]=fz*22;b.v[1]=5;
      const cx=b.p[0]+fx*2.2,cz=b.p[2]+fz*2.2;
      spawnTitanRing([cx,b.p[1],cz],0x42f5c5,.8,7.5,.42);burst([cx,b.p[1]+1.6,cz],0x42f5c5,12,8,.4);SFX.surge();
      for(const o of foesOf(b))if(hyp(o.p[0]-cx,o.p[2]-cz)<7.5+o.r&&Math.abs(o.p[1]-b.p[1])<5)damageBot(o,120,b,false,'Kinetic slam',undefined,340);
      if(hitsPlayer(b)&&hyp(P.p[0]-cx,P.p[2]-cz)<7.5+P.r&&Math.abs(P.p[1]-b.p[1])<5)damagePlayer(42,b,340);
    }
    return}
  // Getting out of trouble
  if((hurt||b.slowT>0)&&['rusher','sniper','lancer'].includes(kd)&&t&&use('phase',17)){b.phT=1.8;b.slowT=0;b.burst=0;burst([b.p[0],b.p[1]+1,b.p[2]],0x7fe8ff,12,4,.6);return}
  if((hurt||b.slowT>0)&&['rifle','rusher','lancer','demo','pistol'].includes(kd)&&use('stim',15)){b.stimT=3.5;b.slowT=0;return}
  if(hurt&&['rifle','sniper','archer'].includes(kd)&&t&&use('smoke',20)){deploySmoke(b.p,false,b);return}
  if(!t)return;
  // Attacking
  if(['rusher','lancer'].includes(kd)&&b.ground&&d>14&&d<42&&use('grapple',9)){const o=botEye(b),q=[c[0]-o[0],c[1]+2-o[1],c[2]-o[2]],L=hyp(...q)||1;tracer(o,c,0x222222);b.v=[q[0]/L*25,q[1]/L*25+6,q[2]/L*25];b.ground=false;return}
  if(isTitanT(t)&&['rifle','demo','heavy'].includes(kd)&&d<26&&use('mine',16)){botLaunch(b,'mine',t);return}
  if(['lancer','warden'].includes(kd)&&d>9&&d<34&&use('harpoon',14)){botLaunch(b,'harpoon',t);return}
  if(['heavy','archer','warden'].includes(kd)&&d>7&&d<28&&use('emp',24)){botLaunch(b,'emp',t);return}
  if(['warden','demo','sniper'].includes(kd)&&d>7&&d<28&&use('grav',22)){botLaunch(b,'grav',t);return}
  if(!isTitanT(t)&&d>9&&d<28){
    if(['rusher','rifle'].includes(kd)&&use('flash',19)){botLaunch(b,'flash',t);return}
    if(['rifle','heavy','demo'].includes(kd)&&use('frag',15)){botLaunch(b,'frag',t);return}}
  if(['sniper','archer'].includes(kd)&&t.kind==='p'&&use('holo',22)){spawnBotHolo(b);return}
  if(kd==='heavy'&&use('scan',24)){pulseRing([b.p[0],b.p[1]+1,b.p[2]]);for(const o of bots)if(o.alive&&!o.target&&(o===b||modeOf().team&&o.team===b.team)&&hyp(o.p[0]-b.p[0],o.p[2]-b.p[2])<45){o.goal=[c[0],0,c[2]];o.path=null}}}
// Looks like the bot itself. One shot breaks it.
function spawnBotHolo(b){const m=makeHuman(b.sk,false,b.team>=0?b.team:undefined,{kind:b.kind,rank:b.boss?'boss':b.elite?'elite':''});m.add(nameTag(b.name,b.col));scene.add(m);const a=b.yaw+(Math.random()<.5?1:-1)*1.3,d=[-Math.sin(a),-Math.cos(a)];
  holos.push({p:b.p.slice(),v:[d[0]*7,0,d[1]*7],dir:d,r:.4,h:1.9,ground:false,t:7,alive:true,mesh:m,walk:0,by:b})}
