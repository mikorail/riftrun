/* ---------- Rift Descent swarm bodies: four creatures, four hides, moving parts. Shape and color are looks only: every one is a Swarmer to the rules ---------- */
const RD_SWARMLIT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),RD_SWARMGLOW=new THREE.MeshBasicMaterial({vertexColors:true}),
  RD_SWARMWING=new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false});
// shell, underside, limbs, spikes, glow. None of them gold: gold means parry.
const RD_HIDES=[[0x5a4470,0x3a2c4c,0x3c3050,0x8a6a96,0xff6ad8],[0x6a7a38,0x46522a,0x55642e,0xc8bc78,0xd8ff5a],[0x94303a,0x5a1c26,0x74242c,0xe0d0a8,0xff7a5a],[0x2f7c78,0x1a4648,0x1c4a50,0xc8d4dc,0x5ff2e0]];
const RD_SHELL=0,RD_UNDER=1,RD_LIMB=2,RD_SPIKE=3,RD_LIT=4;
const _rsGeo=new Map();let _rsCount=0;

/* shape helpers. A part is [geometry, color slot, position, rotation, scale]; a segment runs from a to b */
const _rsBall=(r,c,p,s,ro)=>[new THREE.IcosahedronGeometry(r,1),c,p,ro,s];
const _rsCone=(r,h,c,p,ro,s)=>[new THREE.ConeGeometry(r,h,5),c,p,ro,s];
function _rsSeg(a,b,ra,rb,c){
  const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),e=new THREE.Euler().setFromQuaternion(q);
  return [new THREE.CylinderGeometry(rb,ra,len,5),c,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[e.x,e.y,e.z]];
}
// A limb through its joints, thinning toward the tip, with a knuckle at every bend.
function _rsLimb(pts,r,c){
  const out=[];
  for(let i=1;i<pts.length;i++){out.push(_rsSeg(pts[i-1],pts[i],r*(1-.25*(i-1)),i===pts.length-1?r*.2:r*(1-.25*i),c));if(i<pts.length-1)out.push(_rsBall(r*(1.15-.25*i),c,pts[i]))}
  return out;
}
// One mesh per material from a list of parts. The geometry is kept per creature and hide, and shared by every copy.
function _rsMesh(key,parts,hide){
  let got=_rsGeo.get(key);
  if(!got){
    const M=new THREE.Matrix4(),list=[[],[]];
    for(const [geo,c,p=[0,0,0],ro=[0,0,0],s=[1,1,1]] of parts()){
      const g=geo.index?geo.toNonIndexed():geo;g.computeVertexNormals();
      M.compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...ro)),new THREE.Vector3(...s));
      list[c===RD_LIT?1:0].push({geo:g,mat:M.clone(),col:RD_HIDES[hide][c]});
    }
    got=list.map(l=>{if(!l.length)return null;const g=mergeGeos(l);g.userData.shared=true;return g});_rsGeo.set(key,got);
  }
  const root=new THREE.Group();
  got.forEach((g,i)=>{if(!g)return;const m=new THREE.Mesh(g,i?RD_SWARMGLOW:RD_SWARMLIT);m.castShadow=!i;root.add(m)});
  return root;
}
// A part that moves: its own pivot, with the parts written around that point.
function _rsPivot(parent,key,parts,hide,at){const g=_rsMesh(key,parts,hide);g.position.set(...at);parent.add(g);return g}

/* each builder fills the body and returns its moving parts. All face -z and keep to about 2 units tall */
const RD_SWARMKINDS=[
  // Skitter: a heavy beetle, its shell halves lifted, big hooked shears.
  function skitter(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.48,RD_UNDER,[0,.7,.15],[1.05,.7,1.35]),_rsBall(.4,RD_SHELL,[0,.82,-.4],[1.25,.75,.8]),_rsBall(.26,RD_SHELL,[0,.76,-.72],[1.15,.8,.9]),
      _rsBall(.6,RD_SHELL,[-.45,1.28,.26],[.5,.95,1.3],[.3,.1,.75]),_rsBall(.6,RD_SHELL,[.45,1.28,.26],[.5,.95,1.3],[.3,-.1,-.75]),_rsBall(.34,RD_SHELL,[0,1.02,.2],[1.1,.7,1.5]),
      _rsCone(.14,.5,RD_SHELL,[-.55,1.55,-.3],[-.5,0,.5]),_rsCone(.14,.5,RD_SHELL,[.55,1.55,-.3],[-.5,0,-.5]),
      _rsSeg([0,1.04,-.4],[0,1.02,.7],.05,.04,RD_LIT)];
      for(const s of [-1,1]){P.push(_rsBall(.075,RD_LIT,[s*.17,.86,-.93]),_rsSeg([s*.14,1,-.5],[s*.34,.98,.1],.028,.02,RD_LIT))}
      for(let i=0;i<4;i++)P.push(_rsBall(.3-i*.03,RD_UNDER,[0,.72,.3+i*.16],[1.15,.7,.45]));
      return P},h));
    const legs=[],jaws=[];
    for(const s of [-1,1]){
      [-.38,.12,.6].forEach((z,i)=>legs.push({o:_rsPivot(body,k+'leg'+s+i,()=>[..._rsLimb([[0,0,0],[s*.5,.28,(i-1)*.2],[s*.72,-.28,(i-1)*.34],[s*.8,-.66,(i-1)*.42]],.13,RD_LIMB),_rsCone(.07,.2,RD_SPIKE,[s*.52,.4,(i-1)*.2])],h,[s*.36,.66,z]),s,ph:i*2.1+(s>0?Math.PI:0)}));
      jaws.push({o:_rsPivot(body,k+'jaw'+s,()=>[..._rsLimb([[0,0,0],[s*.26,-.08,-.3],[s*.18,-.22,-.56],[-s*.03,-.3,-.64]],.11,RD_SPIKE)],h,[s*.16,.7,-.88]),s});
    }
    return {legs,jaws};
  },
  // Stinger: a spined scorpion, heavy pincers out, a crystal sting held high.
  function stinger(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.46,RD_SHELL,[0,.82,.05],[1.15,.72,1.1]),_rsBall(.36,RD_UNDER,[0,.66,.2],[1.1,.65,1.2]),_rsBall(.27,RD_SHELL,[0,.8,-.46],[1.15,.85,.9])];
      for(const [x,z] of [[-.3,-.15],[.3,-.15],[-.36,.22],[.36,.22],[0,.02],[-.16,.4],[.16,.4],[0,-.3]])P.push(_rsCone(.085,.28,RD_SPIKE,[x,1.14-Math.abs(x)*.3,z],[z*.6,0,-x*.9]));
      for(const s of [-1,1])P.push(_rsBall(.06,RD_LIT,[s*.13,.9,-.7]),_rsCone(.06,.28,RD_SPIKE,[s*.11,.58,-.68],[Math.PI-.2,0,-s*.25]));
      return P},h));
    const legs=[],jaws=[];
    for(const s of [-1,1]){
      [0,.38].forEach((z,i)=>legs.push({o:_rsPivot(body,k+'leg'+s+i,()=>[..._rsLimb([[0,0,0],[s*.46,.28,(i-.3)*.3],[s*.72,-.2,(i-.3)*.55],[s*.8,-.66,(i-.3)*.7]],.11,RD_LIMB),_rsCone(.05,.18,RD_SPIKE,[s*.48,.4,(i-.3)*.3])],h,[s*.34,.68,z]),s,ph:i*Math.PI+(s>0?Math.PI:0)}));
      jaws.push({o:_rsPivot(body,k+'claw'+s,()=>[..._rsLimb([[0,0,0],[s*.4,.14,-.14],[s*.44,.04,-.48]],.12,RD_LIMB),_rsBall(.2,RD_SHELL,[s*.46,.05,-.6],[.95,.8,1.3]),
        _rsCone(.1,.46,RD_SPIKE,[s*.36,.08,-.96],[-Math.PI/2,0,-s*.25]),_rsCone(.09,.4,RD_SPIKE,[s*.6,0,-.93],[-Math.PI/2,0,s*.3]),_rsCone(.06,.2,RD_SPIKE,[s*.58,.22,-.56],[0,0,-s*.6])],h,[s*.3,.82,-.3]),s});
    }
    const tail=_rsPivot(body,k+'tail',()=>{const pts=[[0,0,0],[0,.3,.45],[0,.8,.62],[0,1.3,.45],[0,1.55,.05],[0,1.5,-.35]],P=[];
      for(let i=1;i<pts.length;i++)P.push(_rsSeg(pts[i-1],pts[i],.17-i*.015,.155-i*.015,i%2?RD_SHELL:RD_LIMB),_rsBall(.2-i*.018,RD_SHELL,pts[i]),_rsCone(.05,.18,RD_SPIKE,[0,pts[i][1]+.14,pts[i][2]+.08],[.6,0,0]));
      P.push(_rsBall(.16,RD_LIT,[0,1.44,-.5],[.85,.9,1.2]),_rsCone(.11,.44,RD_LIT,[0,1.28,-.76],[-2.1,0,0]));return P},h,[0,.82,.45]);
    return {legs,jaws,tail};
  },
  // Maw: nearly all mouth, on two heavy hind legs with a tail behind.
  function maw(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.5,RD_SHELL,[0,1.32,-.18],[1.1,.7,1.15],[-.3,0,0]),_rsBall(.32,RD_SHELL,[0,1.36,-.7],[1.35,.55,.95],[-.3,0,0]),
      _rsBall(.46,RD_SHELL,[0,1,.3],[1,1,1]),_rsBall(.34,RD_UNDER,[0,.82,.12],[1,.9,1]),_rsBall(.3,RD_LIMB,[0,1.02,-.3],[1.15,.75,.8]),
      _rsSeg([0,.95,.55],[0,.72,1.1],.26,.13,RD_SHELL),_rsSeg([0,.72,1.1],[0,.95,1.5],.13,.01,RD_LIMB)];
      for(const [x,y,z,r] of [[-.34,1.5,.34,.17],[.3,1.55,.4,.2],[.02,1.5,.62,.12]])P.push(_rsBall(r,RD_LIT,[x,y,z]),_rsBall(r*1.1,RD_LIMB,[x,y-r*.6,z],[1,.6,1]));
      for(const [x,y,z] of [[0,1.72,-.2],[0,1.6,.15],[0,1.42,.72],[0,1.2,.95],[-.35,1.62,-.35],[.35,1.62,-.35]])P.push(_rsCone(.08,.28,RD_SPIKE,[x,y,z],[.4,0,-x*.8]));
      for(let i=-3;i<=3;i++)P.push(_rsCone(.065,.32-Math.abs(i)*.03,RD_SPIKE,[i*.13,1.08+Math.abs(i)*.03,-.92+i*i*.032],[Math.PI,0,0]));
      for(const s of [-1,1]){P.push(_rsBall(.1,RD_LIT,[s*.33,1.62,-.56]),_rsBall(.14,RD_SHELL,[s*.33,1.68,-.48],[1.2,.7,1]));
        for(const z of [-.74,-.5])P.push(_rsCone(.06,.24,RD_SPIKE,[s*.46,1.08,z],[Math.PI,0,0]));
        P.push(..._rsLimb([[s*.36,.92,-.15],[s*.55,.74,-.35],[s*.5,.55,-.5]],.07,RD_LIMB))}
      return P},h));
    const legs=[],jaws=[];
    for(const s of [-1,1])legs.push({o:_rsPivot(body,k+'leg'+s,()=>{const P=[_rsBall(.27,RD_SHELL,[s*.08,.02,0],[.8,1.1,1.25]),..._rsLimb([[0,0,0],[s*.16,-.2,-.3],[s*.22,-.55,.14],[s*.24,-.8,-.1]],.17,RD_LIMB),_rsBall(.15,RD_LIMB,[s*.24,-.82,-.18],[1.3,.5,1.4])];
      for(const x of [-.1,0,.1])P.push(_rsCone(.045,.24,RD_SPIKE,[s*.24+x,-.86,-.42],[-Math.PI/2,0,0]));return P},h,[s*.4,.9,.28]),s,ph:s>0?.6:0});
    jaws.push({o:_rsPivot(body,k+'chin',()=>{const P=[_rsBall(.38,RD_SHELL,[0,-.26,-.4],[1.2,.36,1.15],[.25,0,0]),_rsBall(.3,RD_UNDER,[0,-.14,-.34],[1.15,.22,1])];
      for(let i=-3;i<=3;i++)P.push(_rsCone(.06,.3,RD_SPIKE,[i*.125,-.1,-.8+i*i*.028],[.2,0,0]));
      for(const s of [-1,1])for(const z of [-.55,-.32])P.push(_rsCone(.05,.2,RD_SPIKE,[s*.42,-.08,z]));return P},h,[0,.96,-.16]),s:0});
    return {legs,jaws,hop:1};
  },
  // Needler: an upright wasp with tall wings, a striped tail hooked under, a long lance of a needle.
  function needler(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.27,RD_SHELL,[0,1.38,-.02],[1,1.05,1]),_rsBall(.25,RD_SHELL,[0,1.66,-.34],[1.1,.95,.9]),_rsSeg([0,1.24,.14],[0,1.08,.3],.08,.09,RD_LIMB),
      _rsSeg([0,1.18,-.3],[0,.72,-1.5],.055,.006,RD_SPIKE),_rsBall(.1,RD_LIMB,[0,1.18,-.3])];
      [[1.02,.38,.25],[.84,.5,.27],[.65,.55,.26],[.47,.52,.22],[.33,.42,.17]].forEach(([y,z,r],i)=>P.push(_rsBall(r,i%2?RD_LIMB:RD_SHELL,[0,y,z],[1.05,.75,1])));
      P.push(_rsCone(.09,.42,RD_SPIKE,[0,.13,.3],[2.8,0,0]));
      for(const s of [-1,1]){P.push(_rsBall(.14,RD_LIT,[s*.17,1.7,-.5],[.8,1.15,.8],[0,s*.4,0]),..._rsLimb([[s*.08,1.86,-.42],[s*.2,2.2,-.5],[s*.42,2.18,-.72]],.028,RD_LIMB),_rsCone(.05,.2,RD_SPIKE,[s*.08,1.46,-.54],[Math.PI-.3,0,-s*.3]))}
      return P},h));
    const legs=[],wings=[];
    for(const s of [-1,1]){
      [-.16,.12].forEach((z,i)=>legs.push({o:_rsPivot(body,k+'leg'+s+i,()=>_rsLimb([[0,0,0],[s*.38,-.1,-.2+i*.1],[s*.34,-.46,-.42+i*.2],[s*.4,-.66,-.5+i*.3]],.06,RD_LIMB),h,[s*.18,1.28,z]),s,ph:i*2}));
      const w=new THREE.Group();w.position.set(s*.14,1.58,.04);body.add(w);
      for(const [len,z,rz] of [[1.35,0,.75],[1.05,.22,.3]]){const m=new THREE.Mesh(RD_WINGGEO,RD_SWARMWING);m.scale.set(s*len,len,len*1.5);m.position.z=z;m.rotation.z=s*rz;w.add(m)}
      wings.push({o:w,s});
    }
    return {legs,jaws:[],wings,float:1};
  },
];
const RD_WINGGEO=(()=>{const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, .5,.06,-.2, 1.05,.03,0, 0,0,0, 1.05,.03,0, .8,0,.22, 0,0,0, .8,0,.22, .35,0,.18],3));
  g.computeVertexNormals();g.userData.shared=true;return g})();

// Takes the kinds and hides in turn, so a pack is always mixed. Not RD.rng: looks must not shift a seeded run.
function rdSwarmMesh(){
  const n=_rsCount++,kind=n%RD_SWARMKINDS.length,hide=kind;
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const parts=RD_SWARMKINDS[kind](body,hide,`${kind}.${hide}.`);
  body.scale.setScalar(.94+(n*7%5)*.04);
  g.userData={swarm:{body,kind,t:n*1.7,size:body.scale.x,...parts}};
  return g;
}
// From rdLungeAI each frame: scuttle, coil on the gold tell, stretch into the leap.
function rdSwarmAnim(b,dt){
  const S=b.mesh.userData.swarm,E=b.rd,run=clamp(hyp(b.v[0],b.v[2])/5,0,1),tell=E.tell>0?1:0,leap=E.lunge>0?1:0;
  if(!(b.stun>0))S.t+=dt*(5+run*11);
  const t=S.t,B=S.body,k=Math.min(1,dt*14);
  const bob=S.float?Math.sin(t*.55)*.09+.1:S.hop?Math.abs(Math.sin(t*.6))*.28*run*(b.ground?1:0):Math.abs(Math.sin(t))*.06*run+Math.sin(t*.35)*.015;
  B.position.y+=(bob-tell*.18+leap*.14-B.position.y)*k;
  B.rotation.x+=(tell*.42-leap*.34-B.rotation.x)*k;B.rotation.z=(b.stun>0?Math.sin(RD.t*24)*.14:Math.sin(t*.5)*.035*run)+(tell?Math.sin(RD.t*48)*.05:0);
  for(const L of S.legs){const w=Math.sin(t+L.ph),lift=Math.max(0,Math.cos(t+L.ph));
    L.o.rotation.y=w*.42*run*L.s;L.o.rotation.z=L.s*(lift*.3*run-tell*.16+leap*.35);L.o.rotation.x=S.float?w*.12+leap*-.7:S.hop?leap*.8-tell*.35:0}
  const bite=tell?.85:leap?-.2:.14+Math.sin(t*.7)*.14;
  for(const J of S.jaws){if(J.s)J.o.rotation.y=-J.s*bite*.6;else J.o.rotation.x=-bite*.95} // s 0: the Maw's chin drops open
  if(S.tail){S.tail.rotation.x+=((tell?.3:leap?-.62:Math.sin(t*.4)*.07)-S.tail.rotation.x)*k;S.tail.rotation.z=Math.sin(t*.3)*.12}
  if(S.wings)for(const W of S.wings)W.o.rotation.z=W.s*(.25+Math.sin(RD.t*95+b.i)*.55);
}
// Flips onto its back, legs curling in, then shrinks into the floor.
function rdSwarmDie(b){
  const S=b.mesh.userData.swarm,p=clamp(1-b.dyingT/.5,0,1),B=S.body;
  B.rotation.z=Math.min(1,p*1.6)*Math.PI*(b.i%2?1:-1);B.rotation.x=0;B.position.y=Math.sin(p*Math.PI)*.7+Math.min(1,p*1.6)*1.5;
  B.scale.setScalar(S.size*(1-Math.max(0,p-.6)*1.6));
  for(const L of S.legs){L.o.rotation.z=L.s*Math.min(1,p*1.4)*1.1;L.o.rotation.y=Math.sin(p*30+L.ph)*.25*(1-p)}
  if(S.wings)for(const W of S.wings)W.o.rotation.z=W.s*(.2-p);
}
