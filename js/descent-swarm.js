/* ---------- Rift Descent swarm bodies: four creatures, four hides, moving parts. Shape and color are looks only: every one is a Swarmer to the rules ---------- */
const RD_SWARMLIT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),RD_SWARMGLOW=new THREE.MeshBasicMaterial({vertexColors:true}),
  RD_SWARMWING=new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false});
// shell, underside, limbs, spikes, glow. None of them gold: gold means parry.
const RD_HIDES=[[0x7a2c9c,0x35143f,0x231029,0xe8dcc0,0xff4fd8],[0x2f7d4f,0x123523,0x0d2418,0xd8ead0,0x7dff5a],[0xa8283c,0x40101a,0x2a0a12,0xf0d8d0,0xff6a5a],[0x1f6f8c,0x0c2c3a,0x081e28,0xd0e8f0,0x4ff0ff]];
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
  // Skitter: a low armored beetle on six legs with shears for a mouth.
  function skitter(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.5,RD_UNDER,[0,.78,.1],[1.05,.6,1.45]),
      _rsBall(.52,RD_SHELL,[-.2,.98,.18],[.62,.62,1.35],[0,.12,.28]),_rsBall(.52,RD_SHELL,[.2,.98,.18],[.62,.62,1.35],[0,-.12,-.28]),
      _rsBall(.34,RD_SHELL,[0,1.02,-.48],[1.25,.75,.85]),_rsBall(.28,RD_LIMB,[0,1.02,-.78],[1,.85,.9]),
      _rsSeg([0,1.2,-.5],[0,1.2,.75],.045,.02,RD_LIT)];
      for(let i=0;i<4;i++)P.push(_rsCone(.09,.42-i*.05,RD_SPIKE,[0,1.34-i*.04,-.2+i*.28],[.55,0,0]));
      for(const s of [-1,1]){P.push(_rsBall(.1,RD_LIT,[s*.17,1.13,-.98]),_rsBall(.055,RD_LIT,[s*.29,1.06,-.9]));
        P.push(..._rsLimb([[s*.15,1.2,-.9],[s*.34,1.62,-1.12],[s*.5,1.7,-1.5]],.04,RD_LIMB));
        for(const z of [-.12,.24,.6])P.push(_rsBall(.06,RD_LIT,[s*.46,.96,z]))}
      return P},h));
    const legs=[],jaws=[];
    for(const s of [-1,1]){
      [-.38,.12,.6].forEach((z,i)=>legs.push({o:_rsPivot(body,k+'leg'+s+i,()=>[..._rsLimb([[0,0,0],[s*.48,.34,(i-1)*.18],[s*.76,-.74,(i-1)*.42]],.085,RD_LIMB),_rsCone(.05,.2,RD_SPIKE,[s*.5,.45,(i-1)*.18])],h,[s*.38,.76,z]),s,ph:i*2.1+(s>0?Math.PI:0)}));
      jaws.push({o:_rsPivot(body,k+'jaw'+s,()=>[..._rsLimb([[0,0,0],[s*.24,-.04,-.28],[s*.04,-.08,-.56]],.085,RD_SPIKE)],h,[s*.14,.9,-.9]),s});
    }
    return {legs,jaws};
  },
  // Stinger: reared up on four legs, claws forward, a lit sting curled over its head.
  function stinger(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.34,RD_UNDER,[0,.72,.2],[1,.75,1.15]),_rsBall(.3,RD_SHELL,[0,1.02,-.05],[1.05,1.1,.8],[-.35,0,0]),
      _rsBall(.27,RD_SHELL,[0,1.34,-.28],[1.1,.8,.95]),_rsCone(.2,.46,RD_SPIKE,[0,1.66,-.22],[.5,0,0],[1,1,.45])];
      for(const s of [-1,1]){P.push(_rsBall(.085,RD_LIT,[s*.13,1.4,-.53]),_rsBall(.05,RD_LIT,[s*.24,1.31,-.48]),_rsCone(.07,.3,RD_SPIKE,[s*.09,1.18,-.5],[Math.PI-.25,0,-s*.2]),_rsCone(.11,.4,RD_SHELL,[s*.34,1.18,.02],[0,0,-s*.85]))}
      return P},h));
    const legs=[],jaws=[];
    for(const s of [-1,1]){
      [-.02,.42].forEach((z,i)=>legs.push({o:_rsPivot(body,k+'leg'+s+i,()=>_rsLimb([[0,0,0],[s*.45,.3,(i-.35)*.3],[s*.66,-.7,(i-.35)*.7]],.09,RD_LIMB),h,[s*.24,.72,z]),s,ph:i*Math.PI+(s>0?Math.PI:0)}));
      jaws.push({o:_rsPivot(body,k+'claw'+s,()=>[..._rsLimb([[0,0,0],[s*.34,-.14,-.14],[s*.3,.04,-.52]],.085,RD_LIMB),_rsBall(.14,RD_SHELL,[s*.3,.05,-.56],[1,.75,1.2]),
        _rsCone(.07,.4,RD_SPIKE,[s*.24,.11,-.83],[-Math.PI/2,0,s*.18]),_rsCone(.06,.34,RD_SPIKE,[s*.38,-.01,-.8],[-Math.PI/2,0,-s*.18])],h,[s*.26,1.08,-.16]),s});
    }
    const tail=_rsPivot(body,k+'tail',()=>{const pts=[[0,0,0],[0,.22,.42],[0,.72,.56],[0,1.14,.3],[0,1.24,-.12]],P=[];
      for(let i=1;i<pts.length;i++)P.push(_rsSeg(pts[i-1],pts[i],.15-i*.02,.13-i*.02,RD_SHELL),_rsBall(.17-i*.022,i%2?RD_LIMB:RD_SHELL,pts[i]));
      P.push(_rsBall(.17,RD_LIT,[0,1.2,-.26],[.85,.85,1.1]),_rsCone(.08,.42,RD_SPIKE,[0,1.03,-.48],[-2.15,0,0]));return P},h,[0,.74,.46]);
    return {legs,jaws,tail};
  },
  // Maw: mostly mouth, on two bent hind legs, with a back full of glowing sacs.
  function maw(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.58,RD_SHELL,[0,1.06,.14],[1.1,.92,1]),_rsBall(.46,RD_UNDER,[0,.82,-.12],[1.1,.75,1]),
      _rsBall(.3,RD_LIMB,[0,.98,-.5],[1.35,.8,.55])];
      for(const [x,y,z,r] of [[-.3,1.52,.22,.19],[.18,1.62,.3,.23],[.4,1.34,.42,.14],[-.06,1.4,.6,.13]])P.push(_rsBall(r,RD_LIT,[x,y,z]),_rsBall(r*1.05,RD_LIMB,[x,y-r*.55,z],[1,.6,1]));
      for(let i=-3;i<=3;i++)P.push(_rsCone(.055,.24-Math.abs(i)*.02,RD_SPIKE,[i*.13,1.16-i*i*.008,-.68+i*i*.018],[Math.PI,0,0]));
      for(const s of [-1,1]){P.push(_rsBall(.15,RD_UNDER,[s*.34,1.45,-.36]),_rsBall(.09,RD_LIT,[s*.36,1.47,-.49]),_rsCone(.09,.4,RD_SPIKE,[s*.55,1.45,0],[0,0,-s*.9]));
        P.push(..._rsLimb([[s*.4,.9,-.3],[s*.66,.55,-.46],[s*.6,.08,-.66]],.1,RD_LIMB),_rsBall(.11,RD_LIMB,[s*.6,.08,-.72],[1.2,.55,1.4]))}
      return P},h));
    const legs=[],jaws=[];
    for(const s of [-1,1])legs.push({o:_rsPivot(body,k+'leg'+s,()=>[_rsBall(.24,RD_SHELL,[s*.08,.02,.02],[.8,1,1.25]),..._rsLimb([[0,0,0],[s*.26,.18,.42],[s*.34,-.72,-.02]],.13,RD_LIMB),_rsBall(.14,RD_LIMB,[s*.35,-.74,-.14],[1.2,.5,1.6])],h,[s*.44,.82,.36]),s,ph:s>0?.6:0});
    jaws.push({o:_rsPivot(body,k+'chin',()=>{const P=[_rsBall(.4,RD_SHELL,[0,-.12,-.26],[1.2,.42,.85]),_rsBall(.28,RD_LIT,[0,-.02,-.22],[1.2,.18,.8])];
      for(let i=-3;i<=3;i++)P.push(_rsCone(.05,.22,RD_SPIKE,[i*.125,.04,-.53+i*i*.02]));return P},h,[0,.86,-.22]),s:0});
    return {legs,jaws,hop:1};
  },
  // Needler: a wasp that skims on blurred wings, striped tail down, needle out.
  function needler(body,h,k){
    body.add(_rsMesh(k+'body',()=>{const P=[
      _rsBall(.28,RD_SHELL,[0,1.28,-.05],[1,.95,1.1]),_rsBall(.23,RD_UNDER,[0,1.42,-.42],[1.15,.95,.9]),
      _rsSeg([0,1.2,.18],[0,1,.36],.08,.1,RD_LIMB),
      _rsBall(.27,RD_SHELL,[0,.93,.52],[1,1,1.1],[.6,0,0]),_rsBall(.245,RD_LIT,[0,.81,.68],[1,.55,.55],[.6,0,0]),
      _rsBall(.22,RD_LIMB,[0,.7,.8],[1,1,1],[.6,0,0]),_rsBall(.17,RD_LIT,[0,.6,.9],[1,.55,.55],[.6,0,0]),
      _rsCone(.12,.55,RD_SPIKE,[0,.4,1.04],[2.55,0,0]),_rsSeg([0,1.3,-.55],[0,1.08,-1.02],.05,.008,RD_SPIKE)];
      for(const s of [-1,1]){P.push(_rsBall(.13,RD_LIT,[s*.17,1.47,-.57],[.85,1.1,.8],[0,s*.4,0]),..._rsLimb([[s*.1,1.6,-.5],[s*.26,1.92,-.66],[s*.42,1.9,-.9]],.03,RD_LIMB))}
      return P},h));
    const legs=[],wings=[];
    for(const s of [-1,1]){
      [-.14,.14].forEach((z,i)=>legs.push({o:_rsPivot(body,k+'leg'+s+i,()=>_rsLimb([[0,0,0],[s*.34,-.12,(i-.5)*.3],[s*.42,-.6,(i-.5)*.46]],.055,RD_LIMB),h,[s*.18,1.14,z]),s,ph:i*2}));
      const w=new THREE.Group();w.position.set(s*.16,1.5,.05);body.add(w);
      for(const [len,y,z] of [[1,0,0],[.7,-.06,.3]]){const m=new THREE.Mesh(RD_WINGGEO,RD_SWARMWING);m.scale.set(s*len,1,len);m.position.set(0,y,z);w.add(m)}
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
  const n=_rsCount++,kind=n%RD_SWARMKINDS.length,hide=(n+((n/RD_SWARMKINDS.length)|0))%RD_HIDES.length;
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
