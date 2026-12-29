/* ---------- Rift Descent looks, after CONCEPT_ART/. Shapes and colors only: hitboxes, weak points and rules stay with their own files ---------- */
const RDA_LIT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:0x0e0e12}),RDA_GLOW=new THREE.MeshBasicMaterial({vertexColors:true});
const RDA_EDGE=new THREE.LineBasicMaterial({color:0x9ab8d8,transparent:true,opacity:.6});
const _rdaGeo=new Map();

/* parts are [geometry, color, position, rotation, scale, glows]. Each list is merged once and shared by every copy */
const rdaB=(w,h,d,c,p,ro,glow)=>[new THREE.BoxGeometry(w,h,d),c,p,ro,undefined,glow];
const rdaC=(rt,rb,h,c,p,ro,seg,glow)=>[new THREE.CylinderGeometry(rt,rb,h,seg||6),c,p,ro,undefined,glow];
const rdaK=(r,h,c,p,ro,seg,glow)=>[new THREE.ConeGeometry(r,h,seg||4),c,p,ro,undefined,glow];
const rdaO=(r,c,p,s,ro,glow)=>[new THREE.OctahedronGeometry(r),c,p,ro,s,glow];
const rdaS=(r,c,p,s,ro,glow)=>[new THREE.IcosahedronGeometry(r,0),c,p,ro,s,glow];
const rdaT=(r,t,c,p,ro,arc,glow)=>[new THREE.TorusGeometry(r,t,4,14,arc||Math.PI*2),c,p,ro,undefined,glow];
const rdaL=(a,b,ra,rb,c)=>_rsSeg(a,b,ra,rb,c); // a tapered bar from a to b
function rdaBake(key,fn,over){
  let got=_rdaGeo.get(key);
  if(!got){
    const M=new THREE.Matrix4(),list=[[],[]];
    for(const [geo,c,p=[0,0,0],ro=[0,0,0],s=[1,1,1],glow] of fn()){
      const g=geo.index?geo.toNonIndexed():geo;g.computeVertexNormals();
      M.compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...ro)),new THREE.Vector3(...s));
      list[glow?1:0].push({geo:g,mat:M.clone(),col:c});
    }
    got=list.map(l=>{if(!l.length)return null;const g=mergeGeos(l);g.userData.shared=true;return g});_rdaGeo.set(key,got);
  }
  const root=new THREE.Group();
  got.forEach((g,i)=>{if(!g)return;const m=new THREE.Mesh(g,over||(i?RDA_GLOW:RDA_LIT));m.castShadow=!i&&!over;root.add(m)});
  return root;
}
function rdaPivot(parent,x,y,z,child){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);if(child)g.add(child);return g}
function rdaWarnRing(g,geo,y){const r=new THREE.Mesh(geo,RD_MARK);r.rotation.x=-Math.PI/2;r.position.y=y;r.visible=false;g.add(r);return r}
function rdaGlow(g,x,y,z,s){const o=new THREE.Sprite(RD_GLOW);o.position.set(x,y,z);o.scale.setScalar(s);o.visible=false;g.add(o);return o}
// Models with their own legs have no death animation of their own: they tip over.
function rdaTopple(b){b.mesh.rotation.order='YXZ';b.mesh.rotation.x=-clamp(1-b.dyingT/.5,0,1)*1.35}
function rdaCrawl(b,dt){
  const u=b.mesh.userData,run=clamp(hyp(b.v[0],b.v[2])/2,0,1);u.t=(u.t||0)+dt*9*run;
  u.crawl.forEach((l,i)=>l.rotation.x=Math.sin(u.t+i*Math.PI)*.35*run);
}

// A block whose top and bottom differ, for armor plates: width and depth at the top, then at the bottom.
const rdaX=(wt,wb,h,dt,db,c,p,ro,glow)=>{const g=new THREE.BoxGeometry(1,h,1),a=g.attributes.position;
  for(let i=0;i<a.count;i++){const top=a.getY(i)>0;a.setXYZ(i,a.getX(i)*(top?wt:wb),a.getY(i),a.getZ(i)*(top?dt:db))}return [g,c,p,ro,undefined,glow]};
// A smooth thick line through points, its radius running from r0 to r1.
function rdaTube(pts,r0,r1,n,cols){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),out=[];
  let a=curve.getPoint(0).toArray();
  for(let i=1;i<=n;i++){const b=curve.getPoint(i/n).toArray(),ra=r0+(r1-r0)*(i-1)/n,rb=r0+(r1-r0)*i/n,c=cols[i%cols.length];out.push(rdaL(a,b,ra,rb,c),rdaS(rb,c,b));a=b}
  return out;
}
/* the pilot's skeleton with our own body on it, so animateHuman walks, aims and drops it like any other */
function rdaRig(key,B,W){
  const g=new THREE.Group(),bone=(to,name,x,y,parts)=>{const o=rdaPivot(to,x,y,0);if(parts)o.add(rdaBake(key+'.'+name,parts));return o},shX=.34*W+.08;
  const legs=[],shins=[],arms=[],fores=[];
  for(const s of [-1,1]){const l=bone(g,'thigh'+s,s*.17*W,.92,()=>B.thigh(s));legs.push(l);shins.push(bone(l,'shin'+s,0,-.44,()=>B.shin(s)))}
  const upper=bone(g,'torso',0,.96,B.torso),head=bone(upper,'head',0,.82,B.head);
  for(const s of [-1,1]){const a=bone(upper,'arm'+s,s*shX,.6,()=>B.arm(s));arms.push(a);fores.push(bone(a,'fore'+s,0,-.29,()=>B.fore(s)))}
  Object.assign(g.userData,{legs,shins,upper,head,arms,fores,arm:arms[1],gun:fores[1],weapKind:'rifle',bodyW:W});
  animateHuman(g,{ground:true,spd:0},0);
  return g;
}
// Limbs shared by the armored and the cloth-wearing: c plate, d underlayer, k joint.
const rdaThigh=(c,d,w)=>s=>[rdaL([0,0,0],[0,-.44,0],.1*w,.08*w,d),rdaX(.24*w,.17*w,.32,.25*w,.2*w,c,[0,-.2,0]),rdaS(.1*w,c,[0,-.45,-.05])];
const rdaShin=(c,d,w,k)=>s=>[rdaL([0,0,0],[0,-.44,0],.08*w,.07*w,d),rdaX(.17*w,.23*w,.36,.19*w,.25*w,c,[0,-.22,-.01]),rdaX(.2*w,.24*w,.12,.28*w,.4*w,k||c,[0,-.45,-.07])];
const rdaArm=(c,d,w)=>s=>[rdaS(.14*w,c,[0,0,0]),rdaL([0,0,0],[0,-.29,0],.08*w,.065*w,d),rdaX(.17*w,.14*w,.2,.17*w,.14*w,c,[0,-.15,0])];
const rdaFore=(c,d,w,h)=>s=>[rdaL([0,0,0],[0,-.3,0],.07*w,.06*w,d),rdaX(.13*w,.18*w,.22,.14*w,.19*w,c,[0,-.14,0]),rdaB(.11*w,.12*w,.11*w,h||d,[0,-.33,0])];

/* ---------- Glacier Bulwark: a huge dark knight holding a door of ice ---------- */
function rdaBulwarkMesh(){
  const c=0x3a3e4e,d=0x22242e,e=0x565c70;
  const g=rdaRig('bulwark',{
    thigh:rdaThigh(c,d,1.5),shin:rdaShin(c,d,1.5,e),
    torso:()=>[rdaX(.5,.42,.25,.34,.3,d,[0,.12,0]),rdaX(.95,.55,.5,.55,.38,c,[0,.48,0]),rdaX(.6,.75,.2,.42,.5,e,[0,.74,.02]),rdaB(.6,.14,.44,e,[0,.02,0]),rdaX(.3,.22,.3,.1,.08,c,[0,-.14,-.2])],
    head:()=>[rdaX(.26,.34,.3,.3,.36,c,[0,.06,-.02]),rdaK(.2,.16,e,[0,.29,-.02],[0,Math.PI/4,0]),rdaB(.2,.05,.03,0x0a0c12,[0,.08,-.2]),rdaB(.04,.16,.03,0x0a0c12,[0,0,-.2])],
    arm:s=>[rdaX(.3,.55,.34,.34,.55,c,[s*.14,.08,0],[0,0,-s*.25]),rdaX(.1,.38,.16,.2,.42,e,[s*.16,.3,0],[0,0,-s*.25]),rdaS(.07,0x8fd8ff,[s*.2,.12,-.27]),rdaL([0,0,0],[0,-.29,0],.14,.12,d)],
    fore:rdaFore(c,d,1.8,e)},1.5);
  return g;
}

/* ---------- Pulse Striker: a lean duelist on spring blades, a waveform for a face ---------- */
function rdaStrikerMesh(){
  const c=0x3a3668,d=0x1c1a38,pink=0xff2bd6,cyan=0x22e6ff;
  const g=rdaRig('striker',{
    thigh:s=>[...rdaThigh(c,d,.9)(s),rdaB(.025,.26,.02,pink,[s*.1,-.2,-.07],[0,0,0],true)],
    shin:s=>[rdaL([0,0,0],[0,-.26,0],.075,.06,d),rdaX(.14,.17,.22,.16,.18,c,[0,-.14,0]),
      ...rdaTube([[0,-.26,.02],[0,-.36,.16],[0,-.45,.08],[0,-.47,-.28]],.04,.018,9,[0x8a90a8])],
    torso:()=>[rdaX(.3,.26,.26,.2,.18,d,[0,.14,0]),rdaX(.54,.3,.4,.3,.22,c,[0,.46,0]),rdaB(.3,.08,.24,c,[0,.04,0]),
      rdaB(.03,.3,.02,pink,[-.12,.45,-.16],[0,0,.55],true),rdaB(.03,.3,.02,cyan,[.12,.45,-.16],[0,0,-.55],true),rdaB(.03,.16,.02,cyan,[0,.2,-.11],[0,0,0],true)],
    head:()=>[rdaS(.19,c,[0,.04,0],[.95,1.15,1]),rdaB(.3,.2,.06,0x14122a,[0,.04,-.17]),rdaK(.08,.14,c,[0,.3,.02]),
      ...[[-.09,-.04,.9],[-.045,.02,-.55],[0,-.02,.55],[.045,.02,-.55],[.09,-.04,.9]].map(([x,y,a],i)=>rdaB(.02,i%4?.13:.07,.02,cyan,[x,y+.04,-.21],[0,0,x<0?-.6*(i%2?-1:1):.6*(i%2?-1:1)],true))],
    arm:s=>[...rdaArm(c,d,1)(s),rdaB(.03,.18,.02,s<0?pink:cyan,[s*.09,-.1,-.04],[0,0,0],true)],
    fore:s=>[...rdaFore(c,d,1,d)(s),...(s>0?[rdaT(.24,.05,0xd8dce8,[0,-.5,0],[0,Math.PI/2,0]),rdaT(.29,.026,RD_GOLD,[0,-.5,0],[0,Math.PI/2,0],undefined,true),rdaC(.07,.07,.04,0x8a90a8,[0,-.5,0],[0,0,Math.PI/2],8)]:[])]},.9);
  return g;
}
function rdaStrikerDress(m,rd){
  rd.n=0;rd.rest=0;
  m.userData.upper.add(rdaBake('striker.discs',()=>{const P=[];for(const [x,y] of [[-.68,.85],[-.66,.3]])P.push(rdaT(.22,.05,0xb8c0d8,[x,y,.22]),rdaT(.12,.02,0x22e6ff,[x,y,.22],[0,0,0],undefined,true),rdaL([x+.2,y,.22],[-.3,.5,.15],.008,.008,0x22e6ff));return P}));
}
function rdaBulwarkDress(m,rd){
  const sh=rdaBake('bulwark.shield',()=>{const ICE=[0xbfe8f8,0x8fd0ee,0xd8f6ff,0x6fb8e0],P=[rdaO(.8,0x9fdcf4,[0,.95,0],[.8,1.45,.14])];
    for(const [x,y,r,sx,sy,a,i] of [[-.25,1.6,.34,.8,1.3,.4,0],[.2,1.72,.3,.8,1.4,-.3,2],[-.38,1.05,.34,.7,1.6,.1,1],[.38,1.1,.34,.7,1.5,-.15,3],[-.22,.4,.34,.8,1.3,-.35,2],[.24,.34,.3,.8,1.4,.3,0],[0,.95,.4,.8,1.2,0,1]])P.push(rdaO(r,ICE[i],[x,y,-.07],[sx,sy,.3],[0,0,a]));
    P.push(rdaT(.16,.022,0x7ff4ff,[0,1,-.23],[0,0,0],4.7,true),rdaT(.07,.022,0x7ff4ff,[0,1,-.23],[0,0,Math.PI],4.3,true));
    for(const [a,b] of [[[0,1.17,0],[0,1.7,0]],[[0,.83,0],[0,.25,0]],[[-.14,1.1,0],[-.44,1.4,0]],[[.14,1.1,0],[.44,1.4,0]],[[-.14,.9,0],[-.44,.6,0]],[[.14,.9,0],[.44,.6,0]],[[-.3,1.26,0],[-.3,1.55,0]],[[.3,.74,0],[.55,.74,0]]])
      P.push(rdaL([a[0],a[1],-.23],[b[0],b[1],-.2],.016,.006,0x7ff4ff));
    return P});
  sh.position.set(.3,.06,-.66);sh.scale.set(.82,.82,1);sh.rotation.y=-.18;m.add(sh);
  const ring=rdAdd(m,new THREE.RingGeometry(3.6,4,32),RD_MARK,0,.08,0);ring.rotation.x=-Math.PI/2;ring.scale.setScalar(5.2/4/1.3);ring.visible=false;rd.ring=ring;
  return sh;
}

/* ---------- Rival Pilot, Courier and Tinker ---------- */
const RDA_COAT=0x6a5636,RDA_COAT2=0x86704a,RDA_PLATE=0x9aa0a8,RDA_TROUSER=0x4a4030,RDA_SKIN=0xd8a878,RDA_LEATHER=0x5a4228;
function rdaRivalMesh(){
  const g=rdaRig('rival',{
    thigh:rdaThigh(RDA_TROUSER,RDA_TROUSER,.95),shin:rdaShin(RDA_PLATE,RDA_TROUSER,.95,0x4a3a28),
    torso:()=>{const P=[rdaX(.36,.34,.3,.22,.22,0x3a3228,[0,.15,0]),rdaX(.6,.38,.42,.32,.24,RDA_COAT,[0,.48,0]),rdaX(.36,.24,.24,.06,.06,RDA_PLATE,[0,.52,-.17]),rdaB(.22,.18,.05,0x70767e,[0,.28,-.15]),rdaB(.4,.09,.27,0x2a2218,[0,.02,0]),rdaB(.1,.08,.04,RDA_PLATE,[0,.02,-.15])];
      for(const x of [-1,1])P.push(rdaB(.1,.45,.04,RDA_COAT2,[x*.19,.45,-.17],[0,0,-x*.25]),rdaX(.24,.34,.8,.05,.05,RDA_COAT,[x*.2,-.38,.2],[.28,0,x*.14]),rdaB(.12,.14,.1,RDA_LEATHER,[x*.24,-.03,-.1]));
      return P},
    head:()=>[rdaS(.21,0xb0b4ba,[0,.06,0],[1,1.1,1.08]),rdaX(.26,.14,.14,.1,.06,0x7a8088,[0,-.07,-.17]),rdaB(.13,.05,.03,0xb27bff,[-.085,.07,-.225],[0,0,-.4],true),rdaB(.13,.05,.03,0xb27bff,[.085,.07,-.225],[0,0,.4],true),rdaC(.13,.15,.1,RDA_LEATHER,[0,-.17,0])],
    arm:s=>[...rdaArm(RDA_COAT,RDA_COAT,1.1)(s),...(s<0?[rdaX(.14,.3,.18,.18,.3,RDA_PLATE,[-.04,.05,0])]:[])],
    fore:s=>[...rdaFore(RDA_COAT,RDA_COAT,1,0x3a2c1e)(s),rdaB(.16,.1,.16,RDA_PLATE,[0,-.22,0]),
      ...(s>0?[rdaB(.09,.62,.14,0x8a8e96,[0,-.55,-.03]),rdaC(.035,.035,.3,0x5a5e66,[0,-.98,-.06]),rdaB(.06,.2,.1,0x4a4e56,[0,-.48,.09],[.25,0,0]),rdaB(.02,.2,.03,0xb27bff,[.055,-.55,-.03],[0,0,0],true)]:[])]},1);
  return g;
}
function rdaRivalDress(m){
  for(const [s,y] of [[-1,.95],[1,1.05]]){const gem=rdaBake('rival.gem',()=>[rdaO(.11,0x9fdcff,[0,0,0],[.75,1.5,.75],undefined,true),rdaT(.17,.016,0xd8b0ff,[0,0,0],[1.2,.3,0],undefined,true)]);gem.position.set(s*.55,y,-.2);m.add(gem)}
}
function rdaCourierMesh(){
  const jk=0x7a6440,pant=0x565c58;
  const g=rdaRig('courier',{
    thigh:s=>[rdaL([0,0,0],[0,-.44,0],.1,.075,pant),rdaB(.09,.08,.04,RDA_SKIN,[0,-.4,-.08]),rdaB(.14,.12,.04,0x6a7068,[s*.04,-.2,-.09],[0,0,.2])],
    shin:s=>[rdaL([0,0,0],[0,-.22,0],.075,.06,pant),rdaK(.07,.1,pant,[0,-.24,-.02],[Math.PI,0,0]),rdaL([0,-.22,0],[0,-.38,0],.045,.04,RDA_SKIN),rdaX(.15,.19,.14,.2,.34,RDA_LEATHER,[0,-.43,-.06]),rdaB(.2,.04,.36,0x2a1c10,[0,-.49,-.06])],
    torso:()=>[rdaX(.28,.26,.3,.2,.2,0xc8bc98,[0,.15,0]),rdaX(.46,.32,.42,.26,.2,jk,[0,.46,0]),rdaB(.14,.4,.03,0xc8bc98,[0,.46,-.13]),rdaB(.34,.07,.23,RDA_LEATHER,[0,.02,0]),rdaB(.13,.14,.1,RDA_LEATHER,[.22,-.02,-.08]),
      rdaB(.06,.44,.03,0x4a3420,[-.14,.46,-.15],[0,0,.12]),rdaB(.06,.44,.03,0x4a3420,[.14,.46,-.15],[0,0,-.12])],
    head:()=>{const P=[rdaS(.17,RDA_SKIN,[0,.04,0],[.95,1.2,1]),rdaB(.08,.07,.03,0x2a140c,[0,-.08,-.165]),rdaB(.06,.02,.02,0xf0e8d8,[0,-.055,-.18]),rdaK(.035,.09,0xc89464,[0,.02,-.19],[-Math.PI/2,0,0]),rdaB(.36,.05,.36,RDA_LEATHER,[0,.09,0])];
      for(const s of [-1,1])P.push(rdaT(.065,.022,0x8a8070,[s*.085,.09,-.19]),rdaC(.055,.055,.02,0xbfe8ff,[s*.085,.09,-.19],[Math.PI/2,0,0],8,true),rdaB(.05,.09,.05,RDA_SKIN,[s*.17,.03,.02]));
      for(const [x,z,a] of [[-.1,-.05,.6],[0,-.08,0],[.1,-.04,-.6],[-.07,.08,.3],[.08,.09,-.3],[0,.04,.1]])P.push(rdaK(.08,.16,0x5a3820,[x,.24,z],[-.4,0,a]));
      return P},
    arm:rdaArm(jk,jk,.9),
    fore:s=>[rdaL([0,0,0],[0,-.24,0],.065,.05,jk),rdaB(.11,.06,.11,RDA_COAT2,[0,-.23,0]),rdaB(.09,.11,.06,RDA_SKIN,[0,-.31,0]),...[-.03,0,.03].map(x=>rdaB(.022,.09,.03,RDA_SKIN,[x,-.4,0]))]},.85);
  return g;
}
function rdaCourierPack(m){
  m.userData.upper.add(rdaBake('courier.pack',()=>{const P=[rdaS(.45,0x8a7048,[0,.42,.55],[1.05,1.15,.9]),rdaX(.5,.75,.4,.4,.55,0x8a7048,[0,.95,.52],[-.2,0,0]),rdaX(.55,.6,.1,.5,.55,0x6a5434,[0,1.18,.48],[-.35,0,.1]),
      rdaB(.34,.3,.16,0x6a5434,[-.3,.25,.95]),rdaB(.34,.3,.16,0x6a5434,[.3,.3,.95]),rdaB(.42,.05,.34,0xffd878,[0,1.16,.36],[-.3,0,0],true),rdaS(.13,0x7ff4ff,[.14,1.24,.3],undefined,undefined,true),rdaS(.1,0xffe070,[-.12,1.22,.34],undefined,undefined,true)];
    for(const s of [-1,1])P.push(rdaB(.09,.75,.08,0x4a3420,[s*.26,.5,.2]),rdaB(.11,.08,.1,0xb8a060,[s*.26,.6,.19]));
    for(const [x,y,z,a] of [[-.34,1.55,.4,.4],[.4,1.66,.55,.9],[.12,1.82,.45,1.4],[.58,1.3,.5,.2],[-.55,1.2,.65,1]])P.push(rdaC(.07,.07,.025,0xd8b050,[x,y,z],[Math.PI/2,a,a],10));
    P.push(rdaB(.14,.07,.07,0x8a9098,[.5,1.5,.42],[0,.4,.6]),rdaB(.08,.12,.08,0x8a9098,[-.45,1.45,.55],[.4,0,.3]));
    return P}));
}
function rdaTinkerFigure(){
  const hood=0x9a8660,tunic=0x5a6a50,apron=0x86704a;
  const g=rdaRig('tinker',{
    thigh:rdaThigh(0x4a3a28,0x3a2c1e,1.1),shin:rdaShin(0x5a4228,0x4a3a28,1.1,0x3a2c1e),
    torso:()=>{const P=[rdaX(.4,.42,.3,.28,.3,tunic,[0,.15,0]),rdaX(.6,.42,.42,.32,.28,tunic,[0,.48,0]),rdaX(.3,.42,.7,.05,.05,apron,[0,0,-.2]),rdaB(.46,.09,.32,0x3a2c1e,[0,.04,0]),rdaB(.14,.16,.1,RDA_LEATHER,[-.24,-.04,-.14]),
      rdaB(.7,.85,.34,RDA_LEATHER,[0,.45,.38]),rdaC(.18,.18,.8,0x8a8070,[0,.98,.38],[0,0,Math.PI/2],8),rdaB(.4,.36,.3,0x7a5c38,[-.52,.05,.3]),rdaB(.44,.05,.34,0x8a9098,[-.52,.24,.3]),
      rdaL([.3,.8,.35],[.62,1.05,.3],.025,.025,0x4a4e56),rdaL([.62,1.05,.3],[.62,.82,.28],.008,.008,0x2a2a2a),rdaC(.1,.12,.2,0xffc860,[.62,.7,.28],[0,0,0],6,true),rdaK(.15,.12,0x3a2c1e,[.62,.86,.28],[0,0,0],6),rdaC(.13,.13,.05,0x3a2c1e,[.62,.58,.28],[0,0,0],6)];
      for(const s of [-1,1])P.push(rdaB(.06,.44,.04,RDA_LEATHER,[s*.17,.46,-.18]),rdaL([s*.22,.95,.45],[s*.62,1.5,.4],.05,.045,0x8a9098),rdaS(.075,0x5a6068,[s*.62,1.5,.4]),rdaL([s*.62,1.5,.4],[s*.34,1.72,.1],.045,.035,0x8a9098),rdaS(.06,0x5a6068,[s*.34,1.72,.1]));
      P.push(rdaL([-.34,1.72,.1],[-.24,1.58,-.05],.022,.012,0xb0b8c0),rdaL([-.34,1.72,.1],[-.36,1.55,-.06],.022,.012,0xb0b8c0),rdaL([.34,1.72,.1],[.28,1.6,-.02],.035,.035,0xb0b8c0),rdaT(.09,.03,0xb0b8c0,[.25,1.53,-.05],[0,0,2.3],4.4));
      return P},
    head:()=>[rdaS(.16,RDA_SKIN,[0,.01,-.03],[.95,1.15,1]),rdaB(.2,.035,.03,0x2a1c10,[0,.06,-.18]),rdaK(.04,.09,0xc89464,[0,0,-.2],[-Math.PI/2,0,0]),
      rdaS(.24,hood,[0,.1,.06],[1,1.05,.95]),rdaK(.2,.3,hood,[0,.33,.08],[.5,0,0],6),rdaB(.06,.34,.14,hood,[-.19,.02,-.1]),rdaB(.06,.34,.14,hood,[.19,.02,-.1]),rdaB(.3,.07,.14,hood,[0,.22,-.14],[.25,0,0]),rdaX(.36,.56,.18,.34,.36,hood,[0,-.16,.02])],
    arm:rdaArm(tunic,tunic,1.15),
    fore:s=>[...rdaFore(RDA_LEATHER,tunic,1.1,0x3a2c1e)(s),rdaB(.08,.3,.13,0x8a8e96,[0,-.46,-.03]),rdaB(.06,.14,.08,0x3a3e46,[0,-.36,.07],[.3,0,0]),rdaB(.03,.16,.04,0x5ff2ff,[s*.045,-.46,-.03],[0,0,0],true)]},1.1);
  return g;
}

/* ---------- Spore Mortar: a fungus on root legs, its back one big barrel ---------- */
function rdaMortarMesh(){
  const g=new THREE.Group(),bark=0x6e6438,bark2=0x54492a,cap=0x7c7440;
  g.add(rdaBake('mortar',()=>{const P=[
    rdaS(.55,bark,[0,1.15,.05],[.95,1.05,.9]),rdaS(.8,cap,[0,1.68,.2],[1.15,.7,1]),rdaC(.86,.6,.14,0x4a3038,[0,1.42,.15],[0,0,0],10),
    ...rdaTube([[0,1.55,.2],[0,2.05,.05],[.02,2.5,-.3]],.42,.36,6,[cap,0x8a804a]),rdaT(.36,.09,0xb0a068,[.02,2.56,-.36],[Math.PI/2-.75,0,0]),rdaC(.3,.3,.05,0x181008,[.02,2.54,-.34],[-.75,0,0],10),
    rdaB(.3,.06,.05,0xff5ad0,[0,1.2,-.47],[0,0,0],true)];
    for(let i=0;i<12;i++){const a=i/12*6.283;P.push(rdaK(.17,.3,cap,[Math.sin(a)*.86,1.46,.2+Math.cos(a)*.74],[Math.PI-Math.cos(a)*.5,0,Math.sin(a)*.5]))}
    for(const [x,y,z,r] of [[-.72,1.95,.1,.27],[-.5,2.12,.4,.22],[-.85,1.7,-.25,.18],[-.3,2.14,.62,.17],[.68,1.95,.15,.2],[.82,1.72,-.2,.14],[.45,2.1,.5,.16],[-.05,2.05,.8,.19]])
      P.push(rdaS(r,0xa8508a,[x,y,z]),rdaS(r*.3,0xff7ae0,[x-r*.2,y+r*.45,z-r*.75],undefined,undefined,true),rdaS(r*.2,0xff7ae0,[x+r*.55,y+r*.1,z-r*.7],undefined,undefined,true));
    for(const [x,y,z] of [[-.3,1.3,-.42],[.25,1,-.46]])P.push(rdaS(.06,0xff7ae0,[x,y,z],undefined,undefined,true));
    return P}));
  const crawl=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=>rdaPivot(g,sx*.3,1,sz*.2,rdaBake(`mortar.leg${sx}.${sz}`,()=>{
    const P=[...rdaTube([[0,0,0],[sx*.45,-.2,sz*.2],[sx*.4,-.6,sz*.3],[sx*.5,-.98,sz*.34]],.18,.09,7,[bark,bark2])];
    for(const [x,z] of [[.3,-.2],[-.1,-.3],[.28,.22],[-.15,.2]])P.push(rdaL([sx*.5,-.86,sz*.34],[sx*(.5+x),-1,sz*.34+z],.07,.015,bark2));
    return P})));
  g.userData={crawl};return g;
}

/* ---------- Prism Walker: needle legs under a turning crystal ---------- */
function rdWalkerMesh(){
  const g=new THREE.Group(),m=0x5a5872,m2=0x9896b0;
  g.add(rdaBake('walker',()=>{const P=[rdaX(.5,.2,.45,.5,.2,m2,[0,1.95,0],[0,Math.PI/4,0]),rdaC(.14,.2,.4,m,[0,1.6,0]),
    // a long crystal, each face its own tint
    rdaK(.45,.95,0xd8ccff,[0,3.35,0],[0,0,0],4,true),rdaK(.45,.6,0x9fc8f0,[0,2.58,0],[Math.PI,0,0],4,true),rdaK(.3,.72,0xf0d8ff,[0,3.24,-.06],[0,Math.PI/4,0],4,true),
    rdaS(.11,0xff9ae8,[0,2.35,-.26],undefined,undefined,true),rdaS(.12,0xff2bd6,[0,.9,-.66],undefined,undefined,true),rdaL([0,1.5,0],[0,.92,-.6],.05,.05,m)];
    for(const s of [-1,1])for(const [y,z] of [[2.3,0],[2.1,.22]])P.push(rdaL([s*.12,y-.25,z],[s*.36,y+.3,z-.05],.07,.02,m2));
    for(const [sx,sz] of [[-1,-.7],[1,-.7],[-.45,1],[.45,1]]){const hip=[sx*.18,1.75,sz*.18],knee=[sx*.62,1.45,sz*.55],low=[sx*.72,.8,sz*.68];
      P.push(rdaL(hip,knee,.08,.09,m),rdaS(.12,m2,knee),rdaL(knee,low,.11,.06,m2),rdaS(.07,m,low),rdaL(low,[sx*.82,0,sz*.8],.09,.005,m))}
    return P}));
  const beam=rdAdd(g,new THREE.BoxGeometry(.2,.2,1),RD_LASER,0,.8,0);beam.castShadow=false;beam.visible=false;g.userData.beam=beam;
  return g;
}
/* ---------- Null Jammer: a satellite dish on four legs ---------- */
function rdaJammerMesh(){
  const g=new THREE.Group();
  g.add(rdaBake('jammer',()=>[rdaC(.4,.5,.4,0x6a6450,[0,.85,0],[0,0,0],8),rdaC(.2,.26,.55,0x4a4638,[0,1.3,0]),rdaB(.1,.2,.05,0x22e6ff,[0,1.3,-.25],[0,0,0],true)]));
  const tilt=rdaPivot(g,0,1.75,0);tilt.rotation.x=-.4;
  const dish=rdaPivot(tilt,0,0,0,rdaBake('jammer.dish',()=>{const P=[rdaC(.95,.3,.32,0x76725e,[0,0,0],[0,0,0],8),rdaC(.8,.8,.03,0x8e948c,[0,.17,0],[0,0,0],8),
    rdaC(.07,.1,.35,0x5a5a54,[0,.34,0]),rdaC(.04,.04,.5,0x5a5a54,[0,1,0])];
    for(let i=0;i<3;i++){const a=i*2.094,s=Math.sin(a),c=Math.cos(a);P.push(rdaL([s*.7,.18,c*.7],[0,.82,0],.03,.03,0x4a4a44),rdaC(.015,.015,.45,0x4a4a44,[s*.18,1.15,c*.18]),rdaS(.07,0x5ff2ff,[s*.18,1.4,c*.18],undefined,undefined,true))}
    for(const y of [.95,1.07])P.push(rdaT(.13,.025,0x8a8a80,[0,y,0],[Math.PI/2,0,0]));
    return P}));
  const crawl=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=>rdaPivot(g,sx*.3,.85,sz*.25,rdaBake(`jammer.leg${sx}.${sz}`,()=>[
    rdaL([0,0,0],[sx*.4,-.15,sz*.2],.11,.09,0x8a7a50),rdaS(.11,0x4a4638,[sx*.4,-.15,sz*.2]),rdaL([sx*.4,-.15,sz*.2],[sx*.5,-.78,sz*.35],.1,.07,0x8a7a50),
    rdaB(.26,.12,.32,0x4a4638,[sx*.5,-.79,sz*.35])])));
  g.userData={dish,crawl};return g;
}


/* ---------- Furnace Warden: a walking furnace with a barred chest, keys on chains and an anvil hammer ---------- */
const RDA_RUST=0x6a4636,RDA_IRON=0x3a3230,RDA_STEEL=0x7a7068,RDA_HORN=0xd8c090;
function rdWardenMesh(){
  const g=new THREE.Group(),rivet=(P,x,y,z)=>P.push(rdaS(.07,0xa8a098,[x,y,z]));
  g.add(rdaBake('warden',()=>{const P=[
    rdaX(2.6,1.7,1.5,1.7,1.25,RDA_RUST,[0,3.55,0]),rdaX(1.6,2,.7,1.15,1.35,RDA_RUST,[0,4.45,0]),rdaC(.62,.75,.75,RDA_IRON,[0,2.5,0],[0,0,0],8),rdaX(1.5,1.7,.4,1.15,1.3,RDA_STEEL,[0,2.15,0]),
    // the furnace door: a hexagon of fire behind bars
    rdaC(.82,.82,.12,0xff6a14,[0,3.45,-.84],[Math.PI/2,0,0],6,true),rdaC(.5,.5,.14,0xffb030,[0,3.3,-.85],[Math.PI/2,0,0],6,true),rdaT(.88,.13,RDA_STEEL,[0,3.45,-.93],[0,0,Math.PI/6]),
    rdaT(.98,.06,RDA_IRON,[0,3.45,-.9],[0,0,Math.PI/6]),
    // collar, helmet, horns
    rdaT(.55,.17,RDA_IRON,[0,4.75,-.05],[Math.PI/2,0,0]),rdaX(.72,.86,.75,.75,.9,RDA_IRON,[0,5.05,-.18]),rdaK(.52,.38,RDA_STEEL,[0,5.6,-.18],[0,Math.PI/4,0]),rdaB(.1,.55,.1,RDA_STEEL,[0,5.15,-.66]),
    rdaB(.32,.1,.06,0xffa020,[-.17,5.13,-.65],[0,0,-.4],true),rdaB(.32,.1,.06,0xffa020,[.17,5.13,-.65],[0,0,.4],true),
    rdaX(.6,.3,1,.12,.1,0x3a2c28,[0,1.45,-.78],[.1,0,0])];
    for(const x of [-.5,-.25,0,.25,.5])P.push(rdaB(.09,1.55-Math.abs(x)*.7,.1,RDA_IRON,[x,3.45,-.98]));
    for(const [x,y] of [[-.7,4.05],[.7,4.05],[-.7,2.85],[.7,2.85],[-1.05,3.45],[1.05,3.45]])rivet(P,x,y,-.95);
    for(const s of [-1,1]){
      // legs: thick and wide apart
      P.push(rdaL([s*.6,2.1,0],[s*.82,1.3,-.05],.34,.3,RDA_IRON),rdaX(.8,.62,.8,.85,.7,RDA_RUST,[s*.75,1.7,0],[0,0,s*.14]),rdaS(.38,RDA_STEEL,[s*.83,1.22,-.2]),
        rdaX(.7,.98,.95,.75,1.05,RDA_RUST,[s*.9,.68,0]),rdaX(.95,1.15,.35,1.1,1.55,RDA_IRON,[s*.93,.17,-.2]));
      rivet(P,s*.9,.9,-.52);
      // shoulders: layered plates with spikes
      P.push(rdaX(1.05,1.35,.55,1.3,1.6,RDA_RUST,[s*1.72,4.55,0],[0,0,-s*.2]),rdaX(.75,1.15,.3,1,1.4,RDA_STEEL,[s*1.78,4.95,0],[0,0,-s*.2]),rdaX(1.2,1.05,.3,1.5,1.3,RDA_IRON,[s*1.78,4.15,0],[0,0,-s*.2]),
        rdaK(.24,.5,RDA_STEEL,[s*1.95,5.3,-.35],[0,0,-s*.3]),rdaK(.24,.5,RDA_STEEL,[s*2.45,4.85,0],[0,0,-s*1.2]),rdaK(.2,.4,RDA_STEEL,[s*1.6,5.3,.35],[0,0,-s*.1]),rdaC(.26,.26,.2,RDA_STEEL,[s*1.62,4.35,-.82],[Math.PI/2,0,0],10),rdaS(.1,RDA_IRON,[s*1.62,4.35,-.94]));
      for(const [x,y] of [[1.3,4.7],[2.1,4.55],[2.15,4.05]])rivet(P,s*x,y,-.82);
      // horns: out, then up
      P.push(...rdaTube([[s*.38,5.35,-.3],[s*.82,5.45,-.35],[s*1,5.75,-.4],[s*.95,6.2,-.42]],.17,.015,9,[RDA_HORN]));
      // exhaust stacks, dark so nobody takes them for the vents
      P.push(rdaX(.55,.6,1.2,.4,.45,RDA_IRON,[s*.95,5.55,.75],[.2,0,-s*.12]),rdaB(.62,.12,.48,RDA_STEEL,[s*1.03,6.18,.87],[.2,0,-s*.12]));
      for(let k=-1;k<=1;k++)P.push(rdaB(.07,.7,.05,0x181210,[s*.95+k*.15,5.55,.5],[.2,0,-s*.12]));
      for(let i=0;i<7;i++)P.push(rdaT(.13,.04,0x9a948c,[s*(.55+i*.015),2.3-i*.2,-.92],[0,i%2?1.2:0,0]));
      P.push(rdaT(.17,.055,0x9a948c,[s*.65,.82,-.94]),rdaB(.09,.5,.08,0x9a948c,[s*.65,.42,-.94]),rdaB(.22,.1,.08,0x9a948c,[s*.75,.28,-.94]),rdaB(.16,.08,.08,0x9a948c,[s*.73,.45,-.94]))}
    return P}));
  // the free arm, hanging with an open fist
  g.add(rdaBake('warden.off',()=>{const P=[rdaL([-1.75,4.4,0],[-2.15,3.2,0],.4,.32,RDA_IRON),rdaS(.4,RDA_STEEL,[-2.15,3.2,0]),rdaL([-2.15,3.2,0],[-2.3,2.1,-.3],.42,.4,RDA_IRON),
    rdaX(.9,.65,1,.9,.65,RDA_RUST,[-2.28,2.45,-.2],[.25,0,-.08]),rdaX(.66,.72,.5,.5,.55,RDA_IRON,[-2.33,1.7,-.38])];
    for(let k=-1;k<=1;k++)P.push(rdaB(.17,.45,.2,RDA_IRON,[-2.33+k*.22,1.3,-.45],[.3,0,0]));
    for(const y of [2.2,2.75])rivet(P,-2.3,y,-.62);return P}));
  const arm=rdaPivot(g,1.7,3.9,0,rdaBake('warden.arm',()=>{const P=[
    rdaL([0,.3,0],[.45,-.8,0],.42,.34,RDA_IRON),rdaS(.42,RDA_STEEL,[.45,-.8,0]),rdaL([.45,-.8,0],[.55,-1.75,-.5],.45,.42,RDA_IRON),rdaX(.95,.68,1,.95,.68,RDA_RUST,[.53,-1.45,-.33],[.45,0,0]),
    rdaS(.38,RDA_IRON,[.55,-1.95,-.6]),rdaL([.55,-1.6,-.2],[.62,-2.55,-1.3],.13,.13,0x5a3a28),
    // the anvil
    rdaX(1,1,.45,1.5,1.5,RDA_STEEL,[.64,-2.55,-1.5]),rdaX(.55,.8,.45,.8,1.1,RDA_IRON,[.64,-2.98,-1.5]),rdaX(1.1,.95,.4,1.5,1.3,RDA_STEEL,[.64,-3.38,-1.5]),rdaK(.38,.8,RDA_STEEL,[.64,-2.55,-2.6],[-Math.PI/2,0,0])];
    for(const y of [-1.2,-1.75])rivet(P,.53,y,-.85+(y+1.2)*-.4);
    rivet(P,.3,-2.55,-2.28);rivet(P,1,-2.55,-2.28);return P}));
  const vents=[-1,1].map(s=>{const f=rdaBake('warden.vent',()=>[rdaB(.85,1.15,.3,RDA_STEEL,[0,0,0])]);f.position.set(s*.55,3.1,.95);g.add(f);
    const v=new THREE.Mesh(new THREE.BoxGeometry(.55,.8,.3),RD_VENT);v.position.set(s*.55,3.1,1.15);g.add(v);
    for(const y of [-.22,0,.22]){const bar=rdaBake('warden.slat',()=>[rdaB(.6,.06,.05,RDA_IRON,[0,0,0])]);bar.position.set(s*.55,3.1+y,1.33);g.add(bar)}
    return v});
  const glow=rdaGlow(g,0,3.4,-1.3,4.5);
  const ring=rdaWarnRing(g,new THREE.RingGeometry(1.4,7.5,28,1,Math.PI/2-1.31,2.62),.62);
  g.userData={arm,vents,glow,ring};return g;
}

/* ---------- Glass Matriarch: a gown of ice blades, a stained glass body and floating swords ---------- */
const RDA_ICE=0x9fd8f4,RDA_FROST=0xe4f6ff,RDA_NAVY=0x3a4c68,RDA_NAVY2=0x5a7090,RDA_STEELICE=0x8098b4;
function rdMatriarchMesh(clone){
  const g=new THREE.Group(),over=clone?RD_GHOST:null;
  g.add(rdaBake('matriarch',()=>{const P=[];
    // the gown: rows of long flat blades, all swept the same way
    const rows=[[10,.28,2.95,1,1.55,1.35,.28],[13,.42,2.45,1.5,.75,1.2,.3],[12,.3,2,1.2,.3,1.5,.27]];
    rows.forEach(([n,r0,y0,r1,y1,tw,w],j)=>{for(let i=0;i<n;i++){const a=i*Math.PI*2/n+j*.3,A=[Math.sin(a)*r0,y0,Math.cos(a)*r0],B=[Math.sin(a+tw)*r1,y1,Math.cos(a+tw)*r1],
      d=new THREE.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]),len=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),d.normalize()),e=new THREE.Euler().setFromQuaternion(q);
      P.push([new THREE.ConeGeometry(w,len,4),[RDA_NAVY,RDA_NAVY2,RDA_STEELICE][(i+j)%3],[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],[e.x,e.y+.001,e.z],[1,1,1]])}});
    P.push(rdaX(.5,.75,.55,.36,.6,RDA_NAVY2,[0,2.85,0]),
      // body: waist, chest, glass panes
      rdaX(.62,.3,.55,.36,.22,RDA_ICE,[0,3.3,0]),rdaX(.8,.62,.45,.42,.36,RDA_ICE,[0,3.8,0]),rdaX(.5,.8,.2,.3,.42,RDA_FROST,[0,4.12,0]));
    for(const [x,y,c,r] of [[-.2,3.92,0xf0a8e8,.17],[.2,3.92,0xa8f0d8,.17],[-.3,3.62,0xa8f0d8,.14],[.3,3.62,0xc8b0ff,.14],[-.13,3.4,0xc8b0ff,.14],[.13,3.4,0xf8d0f0,.14],[0,3.15,0xa8f0d8,.13],[0,4.1,0xc8b0ff,.13]])P.push(rdaO(r,c,[x,y,-.21],[1,1.25,.35]));
    // neck, mask and crown
    P.push(rdaC(.1,.14,.35,RDA_NAVY2,[0,4.35,0]),rdaX(.44,.2,.55,.34,.18,RDA_FROST,[0,4.75,0]),rdaB(.16,.035,.03,0x3a90c8,[-.11,4.8,-.15],[0,0,-.3],true),rdaB(.16,.035,.03,0x3a90c8,[.11,4.8,-.15],[0,0,.3],true),rdaB(.04,.2,.03,RDA_ICE,[0,4.7,-.15]),rdaB(.5,.12,.34,RDA_ICE,[0,5.04,0]),
      rdaX(.1,.3,1,.1,.2,RDA_NAVY2,[0,4.55,.18]));
    for(const [x,h,t] of [[0,1.15,0],[-.16,.85,.14],[.16,.85,-.14],[-.29,.62,.32],[.29,.62,-.32],[-.4,.4,.55],[.4,.4,-.55]])P.push(rdaK(.085,h,x?RDA_ICE:RDA_FROST,[x*1.15,5.08+h/2,0],[0,0,t]));
    for(const s of [-1,1])for(const [dx,dy,h,t] of [[.55,4.15,.85,.55],[.75,4.02,.65,1],[.5,4.25,.55,.1],[.82,3.82,.45,1.5]])P.push(rdaK(.15,h,s*dx>0?RDA_FROST:RDA_ICE,[s*dx,dy,0],[0,0,-s*t]));
    return P},over));
  const arm=rdaPivot(g,0,3.6,0,rdaBake('matriarch.arm',()=>{const P=[];
    for(const s of [-1,1]){P.push(rdaS(.15,RDA_ICE,[s*.55,.42,0]),rdaL([s*.55,.42,0],[s*.88,-.12,0],.1,.07,RDA_ICE),rdaS(.09,RDA_NAVY2,[s*.88,-.12,0]),rdaL([s*.88,-.12,0],[s*1.08,-.72,-.18],.1,.05,RDA_FROST),rdaB(.14,.14,.08,RDA_ICE,[s*1.11,-.8,-.2]));
      for(let k=-1;k<=1;k++)P.push(rdaL([s*1.11+k*.05,-.84,-.2],[s*1.15+k*.09,-1.12,-.24],.025,.004,RDA_FROST));
      // a sword hanging free on each side, point outward and down
      const h=[s*1.45,.34,0],t=[s*2.6,-.42,0];
      P.push(rdaO(.5,RDA_FROST,[(h[0]+t[0])/2,(h[1]+t[1])/2,0],[.24,1.4,.12],[0,0,s*.987]),rdaL([h[0]-s*.3,h[1]+.2,0],h,.04,.04,RDA_NAVY2),rdaB(.08,.46,.1,RDA_ICE,[h[0],h[1],0],[0,0,s*.987]),rdaS(.07,0x7ae8ff,[h[0]-s*.34,h[1]+.23,0],undefined,undefined,true))}
    return P},over));
  const u=g.userData={arm};
  if(!clone){
    g.add(rdaBake('matriarch.heart',()=>[rdaO(.17,0xff5ad0,[-.09,3.74,-.3],[1,1,.5],undefined,true),rdaO(.17,0xff5ad0,[.09,3.74,-.3],[1,1,.5],undefined,true),rdaO(.2,0xff5ad0,[0,3.6,-.31],[1.05,1.2,.5],undefined,true),rdaO(.09,0xffc8f0,[0,3.66,-.4],[1,1,.5],undefined,true)]));
    const halo=u.halo=new THREE.Group();g.add(halo);
    const r=rdAdd(halo,new THREE.RingGeometry(1.7,2.2,28),new THREE.MeshBasicMaterial({color:0xeafaff,side:THREE.DoubleSide}),0,.07,0);r.rotation.x=-Math.PI/2;
    halo.add(rdaBake('matriarch.halo',()=>{const P=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;P.push(rdaK(.14,.6,RDA_ICE,[Math.sin(a)*1.95,.35,Math.cos(a)*1.95]))}return P}));
    u.crystal=rdAdd(g,new THREE.OctahedronGeometry(.6),RD_CORE,0,6.4,0);u.crystal.visible=false;
    u.ring=rdaWarnRing(g,new THREE.RingGeometry(.93,1,48),.12);
  }
  u.glow=rdaGlow(g,0,3.6,-1.1,3.6);
  return g;
}

/* ---------- Bog Leviathan: a coiled, horned swamp serpent with mushrooms and wreckage on its back ---------- */
const RDA_SCALE=0x5e4070,RDA_SCALE2=0x48305a,RDA_BELLY=0xb8b896,RDA_BONE=0xd8c898,RDA_WOOD=0x6a4a30;
function rdLeviathanMesh(){
  const g=new THREE.Group();
  g.add(rdaBake('leviathan',()=>{
    // one coil on the ground out to the side and round behind, then the neck in an S
    const coil=[[-2.9,1.7,-.3],[-3.1,.5,.2],[-2,.45,1.6],[0,.5,2.1],[1.9,.5,1.4],[1.8,.55,0],[.4,.65,-.25]],neck=[[.4,.65,-.25],[-.15,1.4,.2],[-.1,2.3,.75],[.15,3.2,.65],[.05,4,.15],[0,4.55,-.15]];
    const P=[...rdaTube(coil,.12,.72,26,[RDA_SCALE,RDA_SCALE2]),...rdaTube(neck,.74,.46,20,[RDA_SCALE,RDA_SCALE2])];
    const C=new THREE.CatmullRomCurve3(neck.map(p=>new THREE.Vector3(...p)));
    for(let i=0;i<15;i++){const k=i/15+.02,p=C.getPoint(k),t=C.getTangent(k),r=.74-.28*k,tilt=Math.atan2(t.z,t.y);
      // belly plates on the front, fins down the back
      P.push(rdaX(r*1.25,r*1.45,.27,.22,.3,RDA_BELLY,[p.x,p.y,p.z-r*.92],[tilt,0,0]),rdaK(.13,.55,RDA_SCALE2,[p.x,p.y+.12,p.z+r+.14],[1.15+tilt,0,0]))}
    const B=new THREE.CatmullRomCurve3(coil.map(p=>new THREE.Vector3(...p)));
    for(let i=1;i<12;i++){const p=B.getPoint(i/12),r=.12+.6*i/12;P.push(rdaK(r*.22,r*.8,RDA_SCALE2,[p.x,p.y+r,p.z]))}
    for(const [x,y,z,r] of [[-.75,3.75,.45,.34],[-.55,4.2,.55,.24],[-.95,3.2,.55,.24],[.7,2.4,1.1,.3],[-.7,1.7,.9,.22],[1.9,1.2,1.3,.26],[-1.4,1.05,1.7,.2]])
      P.push(rdaC(r*.28,r*.4,r*1.5,0xd0c8a0,[x,y,z],[.3,0,x<0?.4:-.4]),rdaS(r,0xa08858,[x+(x<0?-r*.3:r*.3),y+r*.8,z],[1.2,.55,1.2]));
    for(const [x,y,z,t] of [[.75,2.9,.95,.5],[.9,2.2,1,-.6],[.65,3.5,.8,.2],[.8,1.6,.75,.9]])P.push(rdaB(.13,1.4,.13,RDA_WOOD,[x,y,z],[.25,0,t]),rdaB(.85,.11,.2,RDA_WOOD,[x+.12,y-.2,z+.12],[0,.5,t*.6]),rdaB(.3,.4,.03,0x6a6a48,[x+.3,y-.05,z+.2],[0,0,t*.4]));
    for(const [x,y,z] of [[.55,3.1,1.15],[-.6,2.2,1.2],[.6,1.3,.9]])P.push(rdaS(.2,0x4a5a30,[x,y,z],[1.4,.5,1]));
    return P}));
  const head=rdaPivot(g,0,4.6,-.2,rdaBake('leviathan.head',()=>{const P=[
    rdaS(.72,RDA_SCALE,[0,.3,0],[1,.85,1.05]),
    // upper snout, roof of the mouth, open lower jaw, throat
    rdaX(.5,1,.45,1.25,1.4,RDA_SCALE,[0,.32,-1.05],[.06,0,0]),rdaX(.34,.5,.24,.5,.6,RDA_SCALE2,[0,.55,-1.55]),rdaB(.66,.08,1.25,0x9a4a58,[0,.08,-1.05]),
    rdaX(.9,.55,.26,1.4,1.05,RDA_SCALE2,[0,-.82,-.72],[.45,0,0]),rdaB(.6,.07,1.1,0x9a4a58,[0,-.68,-.75],[.45,0,0]),rdaS(.42,0x6a2c40,[0,-.25,-.15]),rdaB(.16,.05,.75,0xc86a78,[0,-.6,-.85],[.45,0,0])];
    for(const s of [-1,1]){
      P.push(rdaS(.13,0xf0fff8,[s*.54,.52,-.66],undefined,undefined,true),rdaL([s*.66,.72,-.3],[s*.45,.62,-1],.14,.07,RDA_SCALE2),rdaK(.08,.2,RDA_SCALE2,[s*.18,.68,-1.6]),
        // horns sweeping back, and frill spikes
        ...rdaTube([[s*.4,.75,-.15],[s*.85,1.3,.1],[s*.95,1.75,.6],[s*.7,2,1]],.19,.015,10,[RDA_BONE,0xc0b080]),
        rdaL([s*.6,.45,.2],[s*1.25,.7,.75],.15,.01,RDA_BONE),rdaL([s*.62,.05,.15],[s*1.2,-.05,.7],.12,.01,RDA_BONE),rdaL([s*.45,-.35,.1],[s*.9,-.55,.5],.1,.01,RDA_BONE),
        rdaL([s*.3,.85,.3],[s*.4,1.25,.95],.11,.01,RDA_SCALE2));
      for(const [i,z] of [-1.62,-1.3,-.98,-.68].entries()){P.push(rdaK(.085,i?.27:.55,RDA_BONE,[s*(.24+i*.08),.05-(i?.1:.24),z],[Math.PI,0,0]));
        P.push(rdaK(.07,i?.25:.45,RDA_BONE,[s*(.28+i*.06),-.95+(z+1.6)*.46+(i?.1:.2),z+.08],[.45,0,0]))}}
    return P}));
  const u=g.userData={arm:head};
  u.ring=rdaWarnRing(g,new THREE.RingGeometry(2,9.5,36),.15);
  const swirl=u.swirl=new THREE.Group();g.add(swirl);swirl.visible=false;
  for(let i=0;i<4;i++){const m=rdAdd(swirl,new THREE.RingGeometry(4+i*3.6,4.4+i*3.6,30,1,i*1.7,4.2),RD_CLOUD,0,.2+i*.02,0);m.rotation.x=-Math.PI/2}
  u.glow=rdaGlow(g,0,4.4,-1.8,4);
  return g;
}
function rdPylonMesh(){
  const g=new THREE.Group();
  g.add(rdaBake('pylon',()=>{const P=[...rdaTube([[0,0,0],[.3,.9,0],[-.25,1.8,0],[0,2.7,0]],.42,.2,10,[0x4a3a28,0x3a2c1e])];
    for(let i=0;i<5;i++){const a=i*1.257,s=Math.sin(a),c=Math.cos(a);P.push(rdaL([s*.2,2.55,c*.2],[s*.9,3,c*.9],.14,.1,0x6a3a68),rdaL([s*.9,3,c*.9],[s*.75,3.7,c*.75],.1,.01,0x8a4a82),rdaL([s*.3,.3,c*.3],[s*1.1,0,c*1.1],.18,.02,0x3a2c1e))}
    for(const [x,y,a] of [[.3,1,-1],[-.3,1.7,1],[.1,2.2,-.9]])P.push(rdaK(.08,.35,0x8a4a82,[x,y,0],[0,0,a]));
    return P}));
  rdAdd(g,new THREE.SphereGeometry(.65,10,8),RD_CORE,0,3.25,0);
  const tag=nameTag('PYLON',0xff8ae0);tag.position.y=4.4;g.add(tag);
  return g;
}

/* ---------- Signal Tyrant: a king built from broadcast gear ---------- */
const RDA_CASE=0x8e8a78,RDA_CASE2=0x5e5a4e,RDA_CABLE=0x26262c;
function rdTyrantMesh(){
  const g=new THREE.Group();
  g.add(rdaBake('tyrant',()=>{const P=[
    rdaX(1.75,1.05,.95,1.05,.8,RDA_CASE,[0,3.2,0]),rdaX(1,1.5,.35,.7,.95,RDA_CASE2,[0,3.85,0]),rdaX(1.1,.7,.5,.2,.15,RDA_CASE,[0,3.25,-.55]),rdaB(.3,.1,.05,RDA_CABLE,[-.25,3.35,-.68]),rdaB(.3,.1,.05,RDA_CABLE,[.25,3.35,-.68]),rdaC(.13,.13,.1,RDA_CASE2,[-.45,2.95,-.6],[Math.PI/2,0,0],10),
    rdaC(.34,.4,.6,RDA_CABLE,[0,2.45,0],[0,0,0],8),rdaT(.36,.06,RDA_CASE2,[0,2.55,0],[Math.PI/2,0,0]),rdaT(.38,.06,RDA_CASE2,[0,2.3,0],[Math.PI/2,0,0]),rdaX(1.15,.75,.5,.8,.6,RDA_CASE,[0,2,0]),
    // the screen head and its one eye
    rdaC(.17,.2,.3,RDA_CABLE,[0,4.1,0]),rdaB(1.4,1.15,.85,RDA_CASE,[0,4.75,0]),rdaB(1.52,.1,.9,RDA_CASE2,[0,5.32,0]),rdaB(1.14,.86,.06,0x14202a,[0,4.8,-.43]),
    rdaO(.42,0x5ff2ff,[0,4.82,-.47],[1.2,.6,.1],undefined,true),rdaC(.16,.16,.04,0x14202a,[0,4.82,-.53],[Math.PI/2,0,0],12),rdaC(.06,.06,.04,0x5ff2ff,[.05,4.86,-.56],[Math.PI/2,0,0],8,true),
    rdaB(.06,.06,.04,0xff2bd6,[.5,4.28,-.44],[0,0,0],true),rdaB(.06,.06,.04,0xff2bd6,[.36,4.28,-.44],[0,0,0],true),rdaC(.17,.17,.12,RDA_CASE2,[-.78,4.6,0],[0,0,Math.PI/2],10)];
    // the crown of aerials
    for(const [x,h,t] of [[-.62,.75,.3],[-.34,.6,.12],[0,1.35,0],[.3,.65,-.1],[.6,.9,-.3]]){const tx=x-Math.sin(t)*h,ty=5.35+Math.cos(t)*h;P.push(rdaL([x,5.35,0],[tx,ty,0],.04,.025,RDA_CASE2),rdaS(.09,0xff2bd6,[tx,ty+.05,0],undefined,undefined,true));
      for(let k=1;k<4;k++){const f=k/4;P.push(rdaB(.42-k*.08,.035,.035,RDA_CASE2,[x+(tx-x)*f,5.35+(ty-5.35)*f,0],[0,0,t]))}}
    for(const s of [-1,1]){P.push(
      // legs
      rdaL([s*.4,1.9,0],[s*.62,1.15,-.1],.2,.15,RDA_CABLE),rdaX(.55,.42,.72,.55,.45,RDA_CASE,[s*.52,1.5,-.05],[0,0,s*.22]),rdaC(.17,.17,.45,RDA_CASE2,[s*.64,1.08,-.1],[0,0,Math.PI/2],10),
      rdaX(.46,.64,.85,.5,.65,RDA_CASE,[s*.72,.6,-.05],[0,0,s*.08]),rdaX(.6,.72,.24,.75,1.05,RDA_CASE2,[s*.76,.12,-.18]),
      // shoulders
      rdaX(.55,.85,.55,.75,.95,RDA_CASE,[s*1.2,3.7,0],[0,0,-s*.3]),rdaX(.45,.65,.14,.65,.85,RDA_CASE2,[s*1.3,4,0],[0,0,-s*.3]),rdaC(.14,.14,.1,RDA_CASE2,[s*1.22,3.65,-.5],[Math.PI/2,0,0],10),
      rdaC(.09,.09,.45,RDA_CASE2,[s*1.55,4.15,0],[0,0,-s*.7]),rdaL([s*1.2,4,.1],[s*1.6,4.85,.15],.025,.02,RDA_CASE2),rdaS(.07,0xff2bd6,[s*1.6,4.88,.15],undefined,undefined,true));
      if(s<0)P.push(rdaL([-1.25,3.5,0],[-1.45,2.75,0],.17,.13,RDA_CABLE),rdaS(.17,RDA_CASE2,[-1.45,2.75,0]),rdaX(.42,.3,.7,.42,.3,RDA_CASE,[-1.52,2.35,-.1],[.2,0,-.1]),rdaB(.06,.4,.02,0xff2bd6,[-1.56,2.38,-.34],[.2,0,-.1],true),rdaB(.24,.22,.2,RDA_CABLE,[-1.56,1.92,-.18]))}
    // a ragged cape, and loose cables with plugs
    for(let i=0;i<9;i++){const x=(i-4)*.33,low=.55+(i*5%4)*.22;P.push(rdaX(.3,.44,3.6-low,.05,.05,i%2?0x3a3a34:0x46443a,[x*1.1,(3.6+low)/2,.72+(i%2)*.07],[-.12,0,-x*.09]))}
    for(let i=0;i<10;i++){const x=(i-4.5)*.34,c=[RDA_CABLE,0x5a2a2a,0x2a4a3a,0x4a3a5a][i%4],y=.3+(i*7%5)*.2,end=[x*1.55,y,.55-(i%3)*.2];
      P.push(...rdaTube([[x*.5,3.6,.5],[x*1.15,2.5,.85],end],.045,.035,7,[c]),rdaB(.11,.18,.11,RDA_CASE2,end))}
    return P}));
  const arm=rdaPivot(g,1.35,3.5,0,rdaBake('tyrant.arm',()=>{const P=[rdaL([0,.2,0],[.2,-.55,0],.17,.14,RDA_CABLE),rdaS(.18,RDA_CASE2,[.2,-.55,0]),rdaX(.4,.3,.6,.4,.3,RDA_CASE,[.2,-.9,-.05]),rdaB(.06,.35,.02,0xff2bd6,[.22,-.9,-.28],[0,0,0],true),rdaL([.2,-1.3,-.15],[.2,-1.3,-.75],.11,.1,RDA_CABLE),rdaB(.26,.24,.24,RDA_CABLE,[.2,-1.3,-.75])];
    // the glaive, held across: pink blade up and back, cyan blade down and forward
    const at=(k)=>[.2-k*.62,-1.3-k*.78,-.75];
    P.push(rdaL(at(-2.4),at(1.5),.06,.06,0x6a3a34));
    for(const [k,c,dir] of [[-2.4,0xff2bd6,-1],[1.5,0x22e6ff,1]]){const tip=at(k+dir*1.35),mid=at(k+dir*.55),ang=-Math.atan2(.62,.78);
      P.push(rdaB(.55,.13,.2,0xa89850,at(k),[0,0,ang]),rdaX(.34,.34,.9,.07,.07,c,mid,[0,0,ang],true),rdaL(at(k+dir*.98),tip,.17,.004,c),rdaB(.1,.55,.09,RDA_CASE2,mid,[0,0,ang]))}
    return P}));
  const glow=rdaGlow(g,0,3.4,-1.2,4.2);
  const ring=rdaWarnRing(g,new THREE.RingGeometry(1,4.6,20,1,Math.PI/2-1.05,2.1),.2);
  g.userData={arm,glow,ring};return g;
}

/* ---------- the Echo: you, in black glass with lit seams, the face breaking away ---------- */
function rdaEchoBody(){
  const c=0x0c0d16,d=0x07080e;
  const h=rdaRig('echo',{
    thigh:s=>[rdaL([0,0,0],[0,-.44,0],.12,.075,c),rdaS(.085,d,[0,-.45,0])],
    shin:s=>[rdaL([0,0,0],[0,-.4,0],.08,.05,c),rdaX(.11,.14,.09,.16,.34,c,[0,-.45,-.07])],
    torso:()=>[rdaX(.3,.34,.22,.19,.21,c,[0,.08,0]),rdaX(.3,.26,.22,.2,.18,d,[0,.28,0]),rdaX(.62,.32,.34,.3,.21,c,[0,.5,0]),rdaX(.3,.56,.12,.18,.26,c,[0,.72,0])],
    head:()=>[rdaC(.07,.09,.16,d,[0,-.1,0]),rdaS(.19,c,[0,.08,0],[.95,1.2,1])],
    arm:s=>[rdaS(.13,c,[0,0,0]),rdaL([0,0,0],[0,-.29,0],.09,.06,c)],
    fore:s=>[rdaS(.065,d,[0,0,0]),rdaL([0,0,0],[0,-.28,0],.075,.04,c),rdaB(.08,.11,.07,c,[0,-.33,0])]},1);
  const meshes=[];h.traverse(o=>{if(o.isMesh)meshes.push(o)});
  for(const o of meshes)o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,12),RDA_EDGE));
  h.userData.head.add(rdaBake('echo.shards',()=>[[.2,.18,-.1,.1],[.33,.3,0,.08],[.3,0,.05,.06],[.46,.14,-.04,.05],[.16,.4,.02,.07],[.4,-.1,0,.04]].map(([x,y,z,r],i)=>rdaO(r,i%2?0xeaf4fc:0x9ab0c8,[x,y,z],[1,1.5,.25],[0,i*.7,i*.9],true))));
  return h;
}

/* ---------- the Magpie: a clockwork crow with a ribcage full of loot ---------- */
function rdMagpieMesh(decoy){
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const BR=0xa8844a,BR2=0x6e5430,IR=0x2c2c38,F=[0x2e2c34,0x6a5438,0x34545a,0x46403a];
  body.add(rdaBake('magpie',()=>{const P=[
    // spine, hips, the back of the cage and its bars
    rdaL([0,1.6,.2],[0,3.6,.5],.14,.18,IR),rdaX(.8,.45,.45,.6,.4,BR,[0,1.55,.15]),rdaX(1.35,1,.35,.9,.8,BR2,[0,3.55,.15]),rdaS(.62,IR,[0,2.7,.55],[1,1.25,.75]),rdaX(.7,.95,.2,.55,.75,BR,[0,1.85,0]),
    rdaL([0,3.6,.2],[0,4.15,-.3],.26,.18,IR),rdaT(.27,.06,BR,[0,3.9,-.05],[Math.PI/2-.65,0,0]),rdaT(.22,.05,BR,[0,4.1,-.25],[Math.PI/2-.65,0,0])];
    for(const y of [2,2.4,2.8,3.2]){const r=y>2.9?.66:y<2.2?.6:.76;P.push(rdaT(r,.045,y%.8<.1?BR2:BR,[0,y,0],[Math.PI/2,0,Math.PI*1.5-1.95],3.9))}
    for(let i=0;i<7;i++){const a=(i/6-.5)*3.4,x=Math.sin(a),z=-Math.cos(a);P.push(...rdaTube([[x*.55,1.85,z*.55],[x*.82,2.6,z*.82],[x*.55,3.45,z*.55]],.035,.035,6,[BR]))}
    P.push(rdaT(.13,.015,0xf0c860,[.05,1.9,-.8],[0,0,0]),rdaO(.1,0xf0c860,[.05,1.68,-.82],[.8,1.2,.4]),rdaL([-.25,2.05,-.72],[.05,1.9,-.8],.012,.012,0xf0c860),rdaL([.35,2.05,-.7],[.05,1.9,-.8],.012,.012,0xf0c860));
    for(const s of [-1,1]){
      // stilt legs, bent like a bird's, with pistons and talons
      P.push(rdaC(.24,.24,.22,BR,[s*.48,1.5,.15],[0,0,Math.PI/2],10),rdaC(.1,.1,.25,IR,[s*.49,1.5,.15],[0,0,Math.PI/2],8),
        rdaL([s*.5,1.5,.15],[s*.68,.95,-.3],.13,.11,BR2),rdaC(.15,.15,.18,BR,[s*.69,.93,-.32],[0,0,Math.PI/2],10),rdaL([s*.69,.93,-.32],[s*.66,.25,.1],.09,.07,BR),rdaL([s*.6,1.4,.3],[s*.72,.6,.05],.03,.03,IR),rdaS(.1,IR,[s*.66,.22,.1]));
      for(const a of [-.55,0,.55,Math.PI]){const x=s*.66-Math.sin(a)*.42,z=.1-Math.cos(a)*.42;P.push(rdaL([s*.66,.2,.1],[x,.1,z],.07,.05,BR),rdaL([x,.1,z],[x-Math.sin(a)*.14,0,z-Math.cos(a)*.14],.05,.005,IR))}
      P.push(rdaS(.28,BR2,[s*.78,3.45,.2]),rdaT(.2,.05,BR,[s*.95,3.45,.2],[0,Math.PI/2,0]))}
    for(let i=0;i<7;i++)P.push(rdaX(.28,.06,1.9-Math.abs(i-3)*.2,.05,.03,F[i%4],[(i-3)*.2,1.35-Math.abs(i-3)*.04,.95],[-.7,0,(i-3)*.17]));
    return P}));
  const hoard=new THREE.Group();hoard.position.set(0,2.45,-.1);body.add(hoard);
  if(!decoy)body.add(rdaBake('magpie.loot',()=>{const P=[];for(let i=0;i<30;i++){const a=i*2.4,r=.45*Math.sqrt((i%11)/11);P.push(rdaC(.11,.11,.04,i%9===0?0x3ad0b0:i%3?0xe0b040:0xc08828,[Math.cos(a)*r,2+(i%6)*.14,Math.sin(a)*r-.15],[1.2+i%3*.3,a,i%5*.3],10))}return P}));
  // wings: a raised elbow, then layers of metal feathers hanging from it
  const wings=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.8,3.45,.2);body.add(w);
    w.add(rdaBake('magpie.wing'+s,()=>{const E=[s*1,1.15,0],T=[s*2.55,.55,.15],P=[rdaL([0,0,0],E,.14,.11,BR),rdaL(E,T,.11,.05,BR),
        rdaC(.19,.19,.2,BR2,E,[Math.PI/2,0,0],10),rdaC(.08,.08,.24,IR,E,[Math.PI/2,0,0],8),rdaK(.12,.4,BR,[T[0]+s*.15,T[1]-.02,T[2]],[0,0,-s*1.9])];
      const feather=(x,y,z,len,a,wd,c)=>P.push(rdaX(wd,wd*.95,len*.68,.04,.04,c,[x+s*Math.sin(a)*len*.34,y-Math.cos(a)*len*.34,z],[0,0,s*a]),
        rdaL([x+s*Math.sin(a)*len*.66,y-Math.cos(a)*len*.66,z],[x+s*Math.sin(a)*len,y-Math.cos(a)*len,z],wd*.5,.005,c));
      for(let i=0;i<9;i++){const k=i/8,p=k<.45?[s*(.15+k/.45*.85),.15+k/.45*1,0]:[s*(1+(k-.45)/.55*1.55),1.15-(k-.45)/.55*.6,.15];
        feather(p[0],p[1]-.05,p[2]+.12,[1.2,1.5,1.9,2.3,2.6,2.7,2.45,2.1,1.7][i],.06+k*.75,.36,F[i%4])}
      for(let i=0;i<7;i++){const k=i/6,p=[s*(.3+k*2),.45+Math.sin(k*2.6)*.7,-.02];feather(p[0],p[1],p[2]+.04*(i%2),.85+Math.sin(k*3)*.3,.15+k*.6,.3,F[(i+2)%4])}
      return P}));
    return w});
  const head=new THREE.Group();head.position.set(0,4.35,-.5);head.scale.setScalar(1.35);body.add(head);
  head.add(rdaBake('magpie.head',()=>{const P=[rdaS(.4,0x3c3c48,[0,.04,.05],[1,.95,1.15]),
    // a long heavy beak, slightly open
    rdaL([0,.02,-.25],[0,-.14,-.95],.22,.11,0xb8a878),rdaL([0,-.14,-.95],[0,-.42,-1.42],.11,.008,0xc8c0a0),rdaL([0,-.22,-.2],[0,-.5,-.95],.11,.02,0x8a7850),
    rdaT(.15,.03,0xd8b060,[.34,.1,-.26],[0,-.75,0]),rdaC(.12,.12,.02,0x9ff4ff,[.34,.1,-.27],[Math.PI/2,0,.75],10,true),rdaL([.4,-.02,-.28],[.45,-.55,-.05],.012,.012,0xd8b060),rdaS(.04,0xd8b060,[.45,-.57,-.05]),
    rdaS(.08,0x9ff4ff,[-.35,.1,-.22],undefined,undefined,true)];
    for(const [x,y,z,a,l] of [[-.18,.38,.15,.7,.6],[0,.45,.2,.9,.75],[.18,.38,.15,.7,.6],[-.1,.25,.4,1.3,.65],[.12,.25,.4,1.3,.65],[0,-.2,.3,1.9,.5],[-.25,-.1,.2,2,.45],[.25,-.1,.2,2,.45]])P.push(rdaK(.11,l,F[(x*10|0)&1?2:0],[x,y,z],[a,0,-x]));
    return P}));
  const u=g.userData={body,wings,head,hoard};
  if(!decoy){u.glint=new THREE.Sprite(RD_GLINT);u.glint.position.set(.3,2.9,-.95);body.add(u.glint)}
  const glow=u.glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,2.6,-1.3);glow.scale.setScalar(4.2);glow.visible=false;g.add(glow);
  return g;
}
/* ---------- rooms: shrine altar, market keeper, vault chest ---------- */
function rdaAltar(){
  return rdaBake('altar',()=>{const P=[rdaC(.95,1.05,.22,0x4a3864,[0,.11,0],[0,Math.PI/8,0],8),rdaC(.55,.72,.85,0x5a4278,[0,.65,0],[0,Math.PI/8,0],8),
    rdaC(.8,.62,.24,0x6a4a90,[0,1.18,0],[0,Math.PI/8,0],8),rdaC(.45,.45,.04,0xe0b8ff,[0,1.32,0],[0,0,0],8,true)];
    for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])P.push(rdaO(.17,0xb27bff,[x*.72,1.02,z*.72],[1,1.6,.6],[0,x?Math.PI/2:0,0],true));
    return P});
}
function rdaMerchant(){
  return rdaBake('merchant',()=>{const P=[
    rdaC(.3,.55,1.5,0x4a3c2c,[0,.75,0]),rdaC(.55,.3,.4,0x7a5c38,[0,1.55,0]),rdaS(.26,0x1a1410,[0,1.92,0]),rdaK(.42,.62,0x6a5034,[0,2.12,.06],[.15,0,0],6),
    rdaK(.13,.3,0xe8dcc0,[0,1.86,.27],[Math.PI/2+.3,0,0]),rdaB(.08,.04,.04,0x181008,[-.09,1.96,.25]),rdaB(.08,.04,.04,0x181008,[.09,1.96,.25])];
    for(const s of [-1,1])P.push(rdaL([s*.42,1.55,0],[s*.45,1.2,.5],.12,.09,0x5a4a30));
    for(const x of [-1.8,1.8])P.push(rdaL([x,3,.6],[x,2.55,.6],.015,.015,0x2a2018),rdaC(.14,.14,.28,0xffc860,[x,2.38,.6],[0,0,0],6,true),rdaK(.2,.18,0x3a2c1e,[x,2.62,.6],[0,0,0],6));
    return P});
}
function rdaChest(){
  return rdaBake('chest',()=>{const P=[rdaB(1.7,.75,1,0x4a3a44,[0,.375,0]),rdaC(.5,.5,1.7,0x5a4652,[0,.75,0],[0,0,Math.PI/2],8),rdaO(.2,0xb27bff,[0,.72,.54],[1,1.3,.6],undefined,true)];
    for(const x of [-.78,-.28,.28,.78])P.push(rdaB(.1,.8,1.06,0xa87a48,[x,.4,0]),rdaT(.52,.05,0xa87a48,[x,.75,0],[0,Math.PI/2,0],Math.PI));
    for(const x of [-.55,.55])P.push(rdaB(.05,.5,.03,0xb27bff,[x,.36,.51],[0,0,.5],true));
    return P});
}

/* ---------- far scenery, one set per biome, past the walls. Its own seed, so room layouts don't shift ---------- */
function rdaScenery(R){
  const bio=R.bio||'cinder',rand=srng(977+bio.length*31),at=(i,n,k)=>{const a=(i+.35+rand()*.3)/n*Math.PI*2;return [Math.sin(a)*HALF*k,Math.cos(a)*HALF*k,a+Math.PI]};
  const box=(x,z,t,w,h,d,lx,ly,lz,c,surf,rz,glow)=>_pbox(x,-8,z,t,w,h,d,lx,ly,lz,c,surf||'',0,0,rz||0,!!glow,false);
  if(bio==='cinder'){
    // hammer guardians, hanging chains and a pouring crucible
    for(let i=0;i<4;i++){const [x,z,t]=at(i,4,1.5);
      box(x,z,t,5,16,4,0,8,0,0x46546c,'stone');box(x,z,t,7,9,5,0,20.5,0,0x55647e,'stone');box(x,z,t,3.6,3.6,3.6,0,27,0,0x46546c,'stone');
      box(x,z,t,1.4,18,1.4,0,15,3.4,0x3b475c,'metal');box(x,z,t,7,4,3.4,0,7,3.4,0x70809a,'metal')}
    for(let i=0;i<6;i++){const [x,z,t]=at(i,6,1.28);for(let k=0;k<16;k++)box(x,z,t+(k%2?Math.PI/2:0),1,1.7,.3,0,20+k*1.6,0,0x2a2628,'metal')}
    const [x,z,t]=at(1,3,1.3);
    _pcyl(x,-8,z,t,5,3.6,6,8,0,30,0,0x4a3a38,'metal',0,0,.7,false,false);box(x,z,t,1.6,36,1,5,10,0,0xff7a14,'',0,true);
  }else if(bio==='frost'){
    // a radar dome on stilts, and something very large frozen in the ice
    let [x,z,t]=at(0,3,1.45);
    for(const s of [-1,1])for(const q of [-1,1])box(x,z,t,.9,18,.9,s*4,9,q*4,0x5a4a3a,'metal');
    box(x,z,t,11,1,11,0,18.5,0,0x6a5a48,'metal');_psph(x,-8,z,t,6,1,1,1,8,0,24.5,0,0xd8e4ec,'',0,0,0,false,false);
    [x,z,t]=at(1,3,1.55);
    box(x,z,t,30,34,3,0,17,-2.5,0x78a8c8,'ice');
    for(let k=0;k<9;k++){box(x,z,t,1,1.6,1,-11+k*2.6,24+Math.sin(k*.6)*3,0,0xe0dcc4);for(const s of [-1,1])if(k>1&&k<8)box(x,z,t,.6,7,.6,-11+k*2.6+s*.3,19.5+Math.sin(k*.6)*3,0,0xe0dcc4,'',s*.12)}
    box(x,z,t,6,4,2,12.5,25,0,0xe0dcc4);box(x,z,t,4,1.4,1.6,13.5,21.8,0,0xe0dcc4,'',-.3);
  }else if(bio==='mire'){
    // houses on crooked stilts, joined by rope bridges
    for(let i=0;i<5;i++){const [x,z,t]=at(i,5,1.42),h=15+rand()*7,lean=(rand()-.5)*.12;
      for(const s of [-1,1])for(const q of [-1,1])box(x,z,t,.6,h,.6,s*3,h/2,q*2.5,0x4a3826,'',lean+s*.05);
      box(x,z,t,8,.6,7,0,h,0,0x5a4630);box(x,z,t,6,5,5,0,h+2.8,0,0x6a5438,'',lean);
      _pcon(x,-8,z,t+Math.PI/4,5.4,4.5,4,0,h+7.4,0,0x42412c,'',0,0,0,false,false);box(x,z,t,1.3,2,.15,0,h+1.6,2.55,0x14120c);
      for(let k=-6;k<=6;k++)box(x,z,t,1,.25,1.6,5+k*1.05,h-Math.cos(k/6*Math.PI/2)*2,0,0x5a4630)}
  }else if(bio==='neon'){
    // a broken ring of light hanging over the city
    for(let i=0;i<15;i++){if(i===3||i===9||i===10)continue;const a=i/15*Math.PI*2,r=HALF*.55;
      _pbox(HALF*.4,58+(i%4===0?1.6:0),-HALF*1.2,0,r*.36,1.6,3,Math.cos(a)*r,0,Math.sin(a)*r,0x22e6ff,'',0,-a-Math.PI/2,0,true,false)}
  }
}

/* ---------- which foes wear what ---------- */
Object.assign(RD_FOE.bulwark,{build:rdaBulwarkMesh,tagY:2.5,dress:rdaBulwarkDress});
Object.assign(RD_FOE.striker,{build:rdaStrikerMesh,tagY:2.5,dress:rdaStrikerDress});
Object.assign(RD_FOE.mortar,{build:rdaMortarMesh,tagY:3.2,dress:(m,rd)=>{rd.die=rdaTopple}});
Object.assign(RD_FOE.jammer,{build:rdaJammerMesh,tagY:3.5,dress:(m,rd)=>{rd.dish=m.userData.dish;rd.die=rdaTopple}});
RD_FOE.rival.look=rdaRivalMesh;
RD_FOE.courier.look=rdaCourierMesh;
