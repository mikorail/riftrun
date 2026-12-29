/* ---------- Rift Descent: the Furnace Warden and its arena ---------- */
// Half-width 48. Four grapple towers on dry plinths, four islands that only rise in phase 2.
const RD_TOWERS=[[-20,-20],[20,-20],[-20,20],[20,20]],RD_ISLES=[[14,0],[-14,0],[0,14],[0,-14]];
// A pinwheel of lobes around the fighting floor: four corner terraces of different reach, two side galleries, an entrance and the furnace bay.
RDROOM.rdboss={h:11,floor:[[-28,28,-28,28],[22,42,-40,-22],[-40,-22,-42,-22],[22,40,22,42],[-42,-22,22,40],[-46,-28,-8,8],[28,40,-6,14],[-10,10,28,46],[-16,16,-42,-28]],holes:[],start:[0,40],doors:[],stall:[0,20]};
// One corner: two stair routes up to 2.5, 5 and 7.5 m. (X,Z) is its outer corner, u and v count inward from it.
function rdTerrace(X,Z){
  const sx=Math.sign(X),sz=Math.sign(Z),xr=(a,b)=>[X-sx*a,X-sx*b].sort((p,q)=>p-q),zr=(a,b)=>[Z-sz*a,Z-sz*b].sort((p,q)=>p-q),deck=(u0,u1,v0,v1,h,c)=>rdDeck(...xr(u0,u1),...zr(v0,v1),h,c);
  deck(0,8,0,8,5);deck(8,13,0,3,2.5);deck(0,4,0,4,7.5,pc(0));
  rdStairs(X-sx*3,Z-sz*18,0,sz,0,5,3);
  rdStairs(X-sx*18,Z-sz*5,sx,0,0,5,3);
  rdStairs(X-sx*8,Z-sz*3,sx,0,5,7,4);
}
LAYOUTS.rdboss=()=>{const R=RDROOM.rdboss,rand=srng(9107);rdShell(R,rand);
  for(const [x,z] of RD_TOWERS){rdDeck(x-4.5,x+4.5,z-4.5,z+4.5,.5);addBox(x,0,z,3,11,3,pc(0),'brick');addBox(x,11,z,6,.6,6,pc(3),'metal');rdDecal(x,7.5,z,3.6,.5,3.6,0x2f9bb0)}
  rdTerrace(42,-40);rdTerrace(-40,-42);rdTerrace(40,42);rdTerrace(-42,40);
  rdDeck(-46,-38,-8,8,5);rdStairs(-28,0,-1,0,0,5,6);rdDeck(34,40,-6,14,2.5);rdStairs(29,4,1,0,0,2.5,8);
  // pylons filling the notches, so tall masses cut into the outline from the floor too
  for(const [x,z,h] of [[19,-33,24],[-19,-34,18],[33,-14,17],[-34,-15,26],[-34,15,19],[33,19,23],[16,34,16],[-16,34,21]]){
    addBox(x,0,z,6,h,6,pc(1),'brick');for(const y of [h*.55,h])rdDecal(x,y,z,6.8,.7,6.8,pc(3));_pcon(x,h+.7,z,Math.PI/4,3.4,5,4,0,2.5,0,pc(0),'metal')}
  // The furnace is the landmark. Its two mouths flank a plain pale column, so the Warden never stands in front of fire.
  addBox(0,0,-40,24,22,4,pc(1),'brick');addBox(0,0,-37.5,8,22,1,pc(3),'stone');addBox(0,22,-41,16,4,4,pc(0),'brick');addBox(0,26,-41,9,5,4,pc(1),'brick');
  rdDecal(0,22,-39.5,25,.6,5,pc(3));rdDecal(0,22,-37.5,8.6,.7,1.6,pc(3));
  for(const s of [-1,1]){_pbox(0,0,-37.95,0,4,5,.2,s*6.3,12.5,0,RD_HOT,'',0,0,0,false,false);for(const x of [-1,0,1])_pbox(0,0,-37.7,0,.4,5.4,.3,s*6.3+x,12.5,0,0x1c2028,'metal',0,0,0,false,false);rdDecal(s*6.3,9.3,-37.6,4.8,.6,1,pc(3))}
  for(const s of [-1,1]){addBox(s*10,0,-37,3,17,2,pc(2),'stone');_pcyl(s*13.5,0,-39,0,1.4,1.8,28,10,0,14,0,pc(0),'metal');for(const y of [6,14,24])_pcyl(s*13.5,0,-39,0,1.9,1.9,.6,10,0,y,0,0x2f9bb0,'metal')}
  // south gate over the way in
  for(const s of [-1,1])addBox(s*8.5,0,29,3,15,3,pc(0),'brick');addBox(0,13,29,20,2.4,3,pc(3),'stone');
  // worn inlay on the open floor: two octagon rings and four spokes
  for(const [r,w,c] of [[9,.7,0x45536a],[21,1,0x45536a],[21.9,.3,0x2f9bb0]])for(let i=0;i<8;i++){const a=i*Math.PI/4;rdDecal(Math.sin(a)*r,0,Math.cos(a)*r,r*.83,.018,w,c,a)}
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;rdDecal(Math.sin(a)*15,0,Math.cos(a)*15,1,.014,11,0x45536a,a)}
  prop.chimney(-30,0,-58,36,true);prop.chimney(30,0,-58,30,true);prop.flareStack(0,-8,-62,54);prop.flareStack(-60,-8,-30,38);prop.flareStack(60,-8,30,34);
  rdClutter(R,rand,22,[R.start,[0,0],[0,27],[0,33],...RD_ISLES,...RD_TOWERS,[-28,0],[29,4],[25,-35],[-23,-37],[23,37],[-25,35],[40,-22],[-38,-24],[38,24],[-40,22]],25);
};
RDMAPS.push(['Warden Forge','forge','rdboss',64,48,'descent']); // index 3; boot.js appends RDMAPS to MAPS
Object.assign(LAYN,{rdboss:'Rift Descent'});

const RD_LAVA=new THREE.MeshBasicMaterial({color:0xd8300a,transparent:true,opacity:.88,depthWrite:false}),RD_ROCK=new THREE.MeshLambertMaterial({color:0x55647c,emissive:0x0a0e16}),
  RD_IRON=new THREE.MeshLambertMaterial({color:0x2a2524,emissive:0x140806}),RD_PLATE=new THREE.MeshLambertMaterial({color:0xb0492a,emissive:0x3a1208}),
  RD_VENT=new THREE.MeshLambertMaterial({color:0x1c2024}),RD_VENTOPEN=new THREE.MeshBasicMaterial({color:0x9fe8ff});
const RD_ARENA={on:false,lava:null,isles:[],rise:0,y:-.6,mode:'off',t:0,tick:0,beep:0};

function rdArena(){
  const A=RD_ARENA;A.on=true;A.rise=0;A.y=-.6;A.mode='off';A.t=0;A.tick=0;A.beep=0;
  A.lava=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2,HALF*2),RD_LAVA);A.lava.rotation.x=-Math.PI/2;A.lava.position.y=A.y;A.lava.visible=false;scene.add(A.lava);
  A.isles=RD_ISLES.map(([x,z])=>{const g=new THREE.Mesh(new THREE.BoxGeometry(9,2,9),RD_ROCK);g.position.set(x,0,z);g.visible=false;scene.add(g);
    const box={min:[x-4.5,-1,z-4.5],max:[x+4.5,0,z+4.5],col:0x524640,surf:''};solids.push(box);return {g,box,x,z}});
}
function rdFreeArena(){
  if(RD.bar)RD.bar.style.display=$('rdarm').style.display='none';
  const A=RD_ARENA;if(!A.on)return;A.on=false;
  for(const o of [A.lava,...A.isles.map(i=>i.g)]){scene.remove(o);freeGeo(o)}
  for(const i of A.isles){const k=solids.indexOf(i.box);if(k>=0)solids.splice(k,1)}
  A.isles=[];A.lava=null;
}
// mode: 'off' phase 1, 'siren'/'up'/'calm' the phase 2 cycle, 'low' phase 3.
function rdLavaMode(m){
  const A=RD_ARENA;A.mode=m;A.t=m==='siren'?3:m==='up'?16:m==='calm'?7:0;
  if(m==='siren')banner('Lava rising · get to an island');
  if(m==='low')banner('The floor stays hot · plinths are dry');
}
function rdArenaTick(dt){
  const A=RD_ARENA;if(!A.on)return;
  if(A.t>0){A.t-=dt;if(A.mode==='siren'){A.beep-=dt;if(A.beep<=0){A.beep=.5;tone(440,880,.45,.16,'sawtooth')}}
    if(A.t<=0)rdLavaMode(A.mode==='siren'?'up':A.mode==='up'?'calm':'siren')}
  const rise=A.mode==='siren'||A.mode==='up'||A.mode==='calm'?1:0;
  A.rise+=clamp(rise-A.rise,-dt/1.5,dt/1.5);
  const h=A.rise*2;
  for(const i of A.isles){i.box.max[1]=h;i.g.visible=h>.02;i.g.scale.y=Math.max(.001,A.rise);i.g.position.y=h/2;
    if(h>0&&P.p[1]<h&&Math.abs(P.p[0]-i.x)<4.5+P.r&&Math.abs(P.p[2]-i.z)<4.5+P.r){P.p[1]=h+.001;P.v[1]=Math.max(P.v[1],0);P.ground=true}}
  const to=A.mode==='up'?1.2:A.mode==='low'?.3:-.6;
  A.y+=clamp(to-A.y,-dt*1.6,dt*1.6);A.lava.position.y=A.y;A.lava.visible=A.y>0;
  A.tick-=dt;
  if(A.y>.1&&P.p[1]<A.y-.04&&A.tick<=0&&!P.dead){
    const high=A.y>.6;A.tick=high?.35:.5;damagePlayer(high?9:5,null);burst([P.p[0],A.y+.1,P.p[2]],0xff5a1a,8,4,.4);
    if(high){P.v[1]=Math.max(P.v[1],10);P.dj=true} // thrown up, so a fall is not the end
  }
}

/* the Warden. Body and head boxes follow sc 2.6: about 2.3 m wide and 5.8 m tall. */
function rdWardenMesh(){
  const g=new THREE.Group(),add=(w,h,d,x,y,z,m,to)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;(to||g).add(o);return o};
  for(const s of [-1,1]){add(.8,1.8,.9,s*.6,.9,0,RD_IRON);add(.95,.4,1.2,s*.6,.2,-.1,RD_PLATE);add(.9,.7,1.3,s*1.35,4,0,RD_PLATE)}
  add(2.2,2.4,1.7,0,3,0,RD_IRON);add(1,.8,.1,0,2.8,-.9,RD_SLAG);add(2.4,.4,1.9,0,1.9,0,RD_PLATE);
  add(1.3,1.2,1.3,0,4.9,0,RD_IRON);add(.9,.2,.1,0,5,-.68,RD_EYE);for(const s of [-1,1])add(.25,.9,.25,s*.55,5.7,0,RD_PLATE).rotation.z=-s*.35;
  add(.45,2.2,.45,-1.7,2.9,0,RD_IRON);
  const arm=new THREE.Group();arm.position.set(1.7,3.9,0);g.add(arm);add(.45,2.2,.45,0,-1,0,RD_IRON,arm);add(.3,.3,2.4,0,-2,-.8,RD_PLATE,arm);add(1,1.1,1,0,-2,-2.2,RD_PLATE,arm);
  const vents=[-1,1].map(s=>{add(.8,1.1,.3,s*.55,3.1,.95,RD_PLATE);return add(.55,.8,.3,s*.55,3.1,1.15,RD_VENT)});
  const glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,3.4,-1.3);glow.scale.setScalar(4.5);glow.visible=false;g.add(glow);
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.4,7.5,28,1,Math.PI/2-1.31,2.62),RD_MARK);ring.rotation.x=-Math.PI/2;ring.position.y=.62;ring.visible=false;g.add(ring);
  g.userData={arm,vents,glow,ring};return g;
}
function rdWarden(){
  const mesh=rdWardenMesh(),u=mesh.userData,sk=SHOOTERS.find(s=>s.b==='heavy')||SHOOTERS[0];
  const b=rdFoe('warden','Furnace Warden','heavy',sk,mesh,[0,.06,-8],Math.round(4200*(1+.3*RD.bi)),2.6,{glow:u.glow,ai:rdWardenAI,die:rdWardenDie,ph:1,act:'',t:0,n:0,cd:2.5,open:0,bar:0,leap:null,swung:0});
  b.boss=1;b.r=1.17;b.h=4.4;RD.boss=b;banner('Furnace Warden');noise(.9,160,.6,.6);tone(110,55,.9,.25,'sawtooth');
  return b;
}
// Vent boxes, in world space. They only open in phase 2 and only count when shot from behind.
function rdVents(b){const s=Math.sin(b.yaw),c=Math.cos(b.yaw),q=b.rd.k||1;return [-1,1].map(k=>{const x=b.p[0]+(s*1.3+c*k*.55)*q,z=b.p[2]+(c*1.3-s*k*.55)*q;return {min:[x-.4*q,b.p[1]+2.6*q,z-.4*q],max:[x+.4*q,b.p[1]+3.6*q,z+.4*q]}})}
// hb is what the ray already hit. A vent may sit just inside the axis-aligned body box, hence the slack.
function rdWeak(o,d,best,hb){
  const b=RD.boss;if(!b||!b.alive)return null;
  if(b.rd.type!=='warden')return b.rd.weak?b.rd.weak(b,o,d,best,hb):null;
  if(b.rd.ph!==2||hb&&hb!==b)return null;
  const dx=b.p[0]-o[0],dz=b.p[2]-o[2];if((Math.sin(b.yaw)*dx+Math.cos(b.yaw)*dz)/(hyp(dx,dz)||1)>-.25)return null;
  for(const v of rdVents(b)){const t=rayBox(o,d,v,hb?best+1.6:best);if(t>=0){burst([o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t],0x9fe8ff,5,4,.25);return {b,t,mul:2}}}
  return null;
}
const RD_STAG=300;
const rdFloor=b=>b.hpMax*(b.rd.ph===1?.66:b.rd.ph===2?.33:0);
function rdBossHurt(b,dmg,wname,tag,kind){
  const E=b.rd,parried=wname==='Parried bolt';
  if(E.open>0)dmg*=1.6;
  if(E.onHurt)E.onHurt(b,dmg,wname); // before the floor, so a parried shot still counts there
  if(parried)dmg*=3;
  // A phase can't be skipped: damage stops at 66% and 33% until the next one has begun.
  const floor=rdFloor(b);
  if(floor&&b.hp<=floor+.5)return 0;
  dmg=rdArmor(b,dmg,kind);
  if(E.cut)dmg=E.cut(b,dmg);
  if(floor)dmg=Math.min(dmg,b.hp-floor);
  rdFill(b,wname==='Shatter'||parried?60:tag==='melee'||tag==='back'?dmg*.5:dmg*.15);
  return dmg;
}
function rdFill(b,n){
  const E=b.rd;if(E.open>0||E.leap)return;E.bar=Math.min(RD_STAG,E.bar+n);
  if(E.bar<RD_STAG)return;
  E.bar=0;E.open=3;E.act='';E.tell=E.lunge=0;banner('Opening · hit it now');tone(300,1200,.35,.22,'square');burst([b.p[0],4,b.p[2]],0xffffff,24,10,.6);
}
function rdWardenDie(b,dt){
  const m=b.mesh;m.rotation.x=Math.max(-1.45,m.rotation.x-dt*3);
  if(b.rd.ended)return;b.rd.ended=true;const u=m.userData;u.glow.visible=u.ring.visible=false;
  explosion([b.p[0],3,b.p[2]],6);SFX.boom();RD.boss=null;RD.queue.length=0;clearProjs();rdLavaMode('off');
  for(const o of bots)if(o!==b&&o.rd&&o.alive){o.alive=false;o.dyingT=.5;burst([o.p[0],o.p[1]+1,o.p[2]],0xff4a12,10,5,.4)}
}
function rdPhase(b,ph){
  const E=b.rd;E.ph=ph;E.act='';E.tell=E.lunge=0;E.cd=1.5;E.open=0;clearProjs();
  for(const v of b.mesh.userData.vents)v.material=ph===2?RD_VENTOPEN:RD_VENT;
  tone(90,200,.9,.3,'sawtooth');P.shake=Math.max(P.shake,.4);
  if(ph===2){E.leap={t:0,from:[b.p[0],b.p[2]]};rdLavaMode('siren')}
  else{rdLavaMode('low');for(const s of [-1,1]){rdSpawn('drone',[s*14,5,-14]);if(RD.om.swarm)rdSpawn('drone',[s*10,5,-18])}rdFeed()}
}
// Walls and towers stop the Warden. Islands never do, it wades over them.
function rdBlocked(x,z,q=1){return !rdIn(x,z,q)||!!hitsAt(1.17*q,3.7*q,x,.66,z)}
function rdStep(b,dx,dz){
  let hit=false;const q=b.rd.k||1;
  if(!rdBlocked(b.p[0]+dx,b.p[2],q))b.p[0]+=dx;else hit=true;
  if(!rdBlocked(b.p[0],b.p[2]+dz,q))b.p[2]+=dz;else hit=true;
  return hit;
}
function rdSlag(b){
  const k=b.rd.k||1,o=[b.p[0]-Math.sin(b.yaw)*1.8*k,3*k,b.p[2]-Math.cos(b.yaw)*1.8*k],q=[P.p[0]-o[0],P.p[1]+1.1-o[1],P.p[2]-o[2]],L=hyp(...q)||1;
  launch('rbolt',b,o,q.map(v=>v/L),{dmg:12*rdBossDmg(),t:40,name:'Slag shot'});b.recoilT=1;tone(330,140,.18,.16,'sawtooth');
}
function rdCleave(b,d,front){
  noise(.35,220,.8,.6);P.shake=Math.max(P.shake,.45);burst([b.p[0]-Math.sin(b.yaw)*4,.6,b.p[2]-Math.cos(b.yaw)*4],0xff8a5a,20,9,.5);
  if(P.dead||d>7.5*(b.rd.k||1)||front<.26||Math.abs(P.p[1]-b.p[1])>3.5)return;
  if(RD.parryT>0){P.hp=Math.min(P.maxHp,P.hp+8);rdFill(b,120);rdParried()}
  else if(RD.inv<=0){damagePlayer(35*rdBossDmg(),b);P.v[0]-=Math.sin(b.yaw)*14;P.v[2]-=Math.cos(b.yaw)*14;P.v[1]+=6}
}
function rdChargeEnd(E){E.lunge=0;E.act='rec';E.t=1.1}
function rdWardenAI(b,dt){
  const E=b.rd,u=b.mesh.userData,live=rdLive();
  if(E.ph<3&&b.hp<=b.hpMax*(E.ph===1?.66:.33)+.5)rdPhase(b,E.ph+1);
  const dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz),front=(-Math.sin(b.yaw)*dx-Math.cos(b.yaw)*dz)/d;
  const slow=b.slowT>0?.75:1,k=E.k||1,adt=dt*rdAtk(b);let arm=0,walk=false;
  if(E.leap){ // jumps to the middle before the lava comes up
    const L=E.leap;L.t+=dt;const j=Math.min(1,L.t/1.4);b.p[0]=L.from[0]*(1-j);b.p[2]=L.from[1]*(1-j);b.p[1]=.06+Math.sin(j*Math.PI)*7;
    if(j>=1){E.leap=null;b.p[1]=.06;P.shake=.5;SFX.boom();spawnShockRing([0,.1,0],0xff5a1a,8,.5)}
  }else if(E.open>0){E.open-=dt}
  else if(live){
    if(E.act==='slag'){rdTurn(b,face,3,dt);E.tell-=adt;if(E.tell<=0){E.tell=0;E.act='volley';E.n=3;E.t=0}}
    else if(E.act==='volley'){rdTurn(b,face,3,dt);E.t-=adt;if(E.t<=0){rdSlag(b);E.t=.22;if(!--E.n){E.act='rest';E.t=E.ph===2?3:E.ph===1?1:.5}}}
    else if(E.act==='cleave'){rdTurn(b,face,1.5,dt);E.tell-=adt;arm=2.6*(1-E.tell/.7);if(E.tell<=0){E.tell=0;rdCleave(b,d,front);E.act='rest';E.t=1.1;E.swung=.35}}
    else if(E.act==='aim'){rdTurn(b,face,5,dt);E.tell-=adt;arm=-.6;if(E.tell<=0){E.tell=0;E.act='charge';E.lunge=2;E.hit=false;E.dir=[-Math.sin(b.yaw),-Math.cos(b.yaw)];noise(.6,300,.6,.5)}}
    else if(E.act==='charge'){
      E.lunge-=dt;arm=-.9;walk=true;
      for(let i=0;i<4&&E.act==='charge';i++){
        const s=20*slow*dt/4;
        if(rdStep(b,E.dir[0]*s,E.dir[1]*s)){
          const tower=RD_TOWERS.some(([x,z])=>Math.abs(b.p[0]-x)<3.4&&Math.abs(b.p[2]-z)<3.4);rdChargeEnd(E);P.shake=.6;SFX.boom();
          if(tower){banner('Slammed into the tower');rdFill(b,RD_STAG)}break}
        const lx=P.p[0]-b.p[0],lz=P.p[2]-b.p[2],ld=hyp(lx,lz);
        if(!E.hit&&Math.abs(P.p[1]-b.p[1])<3){
          if(RD.parryT>0&&ld<3.2){E.hit=true;rdChargeEnd(E);P.hp=Math.min(P.maxHp,P.hp+8);rdFill(b,120);rdParried()}
          else if(ld<2&&RD.inv<=0){E.hit=true;damagePlayer(30*rdBossDmg(),b);P.v[0]+=E.dir[0]*16;P.v[2]+=E.dir[1]*16;P.v[1]+=6}
        }
      }
      if(E.act==='charge'&&E.lunge<=0)rdChargeEnd(E);
    }else{
      // In the phase 2 rest it keeps its back where it is, which is the chance to flank.
      if(!(E.act==='rest'&&E.ph===2))rdTurn(b,face,E.ph===2?1.6:2.4,dt);
      if(E.act==='rest'||E.act==='rec'){E.t-=adt;if(E.t<=0){E.act='';E.cd=E.ph===3?.8:1.4}}
      else{
        E.cd-=adt;
        if(E.cd<=0){
          if(d<7*k&&Math.abs(P.p[1]-b.p[1])<3.5){E.act='cleave';E.tell=.7;rdChime()}
          else if(E.ph===3&&d<40&&RD.rng()<.65){E.act='aim';E.tell=.8;rdChime()}
          else{E.act='slag';E.tell=.6;rdChime()}
        }
      }
      if((E.act===''||E.act==='rest'&&E.ph===1)&&d>5.5*k){
        const sp=(E.ph===3?4.4:3.2)*rdEspd(E)*slow*dt,mx=dx/d*sp,mz=dz/d*sp;
        if(E.ph!==2||hyp(b.p[0]+mx,b.p[2]+mz)<5){rdStep(b,mx,mz);walk=true}
      }
    }
  }
  // High ground is no hiding place once the lava phases start: the furnace drops mortars on anyone who stays up there.
  if(live&&E.ph>1&&P.p[1]>2.4){E.camp=(E.camp||0)+dt;if(E.camp>2){E.camp=.4;rdMortar(b)}}else if(P.p[1]<=2.4)E.camp=0;
  E.swung-=dt;if(E.swung>0)arm=-.3;
  b.yawT=b.yaw;
  u.arm.rotation.x+=(arm-u.arm.rotation.x)*Math.min(1,dt*14);
  u.glow.visible=E.tell>0||E.lunge>0;u.ring.visible=E.act==='cleave';
  b.mesh.position.set(b.p[0],b.p[1]+(walk?Math.abs(Math.sin(perf()*7))*.12:0)-(E.open>0?.6:0),b.p[2]);
  b.mesh.rotation.set(E.open>0?-.3:0,b.yaw,0,'YXZ');
}
// Stagger bar under the boss health bar that updateHUD already shows.
function rdBossHud(){
  const b=RD.boss;
  if(!RD.bar){$('bossf').parentNode.insertAdjacentHTML('afterend','<div id="rdarm" class="bar"><b></b></div>');RD.bar=document.createElement('div');RD.bar.id='rdstag';RD.bar.innerHTML='<div class="bar"><b></b></div>';$('boss').appendChild(RD.bar)}
  RD.bar.style.display=$('rdarm').style.display=b?'block':'none';if(!b)return;
  const E=b.rd;rdArmorOf(b);$('rdarm').firstChild.style.width=E.arm/E.armMax*100+'%';RD.bar.querySelector('b').style.width=(E.open>0?E.open/3*100:E.bar/RD_STAG*100)+'%';RD.bar.classList.toggle('open',E.open>0);
}
