/* ---------- models ---------- */
const mLam=c=>S.style===1?new THREE.MeshToonMaterial({color:c,gradientMap:TOONG}):new THREE.MeshLambertMaterial({color:c});
function bx(g,w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
const mPh=(c,s)=>new THREE.MeshPhongMaterial({color:c,shininess:s||40,specular:0x2a2a2a});
function cy(g,rt,rb,h,x,y,z,mat,ax,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||12),mat);if(ax==='z')m.rotation.x=Math.PI/2;else if(ax==='x')m.rotation.z=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
function bxr(g,w,h,d,x,y,z,mat,rx,ry,rz){const m=bx(g,w,h,d,x,y,z,mat);m.rotation.set(rx||0,ry||0,rz||0);return m}
const OLMAT=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide});
function addOutlines(root,k){const list=[];root.traverse(o=>{if(o.isMesh&&!o.userData.ol&&o.geometry.type!=='PlaneGeometry'&&!(o.material&&o.material.transparent))list.push(o)});for(const o of list){const m=new THREE.Mesh(o.geometry,OLMAT);m.scale.setScalar(k||1.12);m.userData.ol=1;o.add(m)}}

/* viewmodels */
const vmRoot=new THREE.Group();vmScene.add(vmRoot);
const flashMat=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95});
let blade=null;
let guns=[];
let LO=[];
function loFromId(id){return {spec:getSpec(id),item:equippedItem(id),rar:0}}
function weapOf(l){const w=makeWeapon(l.spec);const t=l.rar|0;if(t){w.dmg*=1+.1*t;w.mag=Math.round(w.mag*(1+.08*t));w.spread*=1-.05*t;w.ads*=1-.05*t;w.rate*=1-.03*t;w.name=RAR[t][0]+' '+w.name}w.tier=t;return w}
function rebuildGuns(){for(const g of guns){vmRoot.remove(g);freeGeo(g)}guns=LO.map(l=>{const g=buildGun(l.spec,l.item,SHOOTERS[S.shooter]||SHOOTERS[0],true);if(S.style===1)addOutlines(g,1.06);g.scale.setScalar(.72);g.visible=false;vmRoot.add(g);return g});
  if(blade){vmRoot.remove(blade);freeGeo(blade)}blade=buildBlade(S.melee|0,SHOOTERS[S.shooter]||SHOOTERS[0]);blade.visible=false;vmRoot.add(blade)}
function equippedItem(id){const u=S.wskin[id];return u?S.inv.find(it=>it.u===u)||null:null}
function setLO(list){LO=list;WEAP=LO.map(weapOf);P.ammo=WEAP.map(w=>w.mag);P.res=WEAP.map(startRes);P.reloadT=0;P.burstQ=0;if(P.wi>=WEAP.length)P.wi=0;rebuildGuns();buildAbil()}
function applyLoadout(){const m=modeOf();P.wi=0;
  if(m.id==='gun')setLO([loFromId(GUNLADDER[P.gg||0])]);
  else if(m.id==='snipe')setLO(['c22','c23','c24','c25'].map(loFromId));
  else if(m.id==='br')setLO([{spec:CAT[55],item:null,rar:0}]);
  else if(m.id==='loot')setLO([{spec:CAT[55],item:null,rar:0},{spec:CAT[0],item:null,rar:0}]);
  else if(m.id==='bomb')setLO((P.prim?[P.prim,'c55']:['c55']).map(loFromId));
  else{const l=S.load.slice(0,4);if(pcls().sig)l[0]=pcls().sig;setLO(l.map(loFromId))}}
const rope=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]),new THREE.LineBasicMaterial({color:0x1d2326}));rope.visible=false;rope.frustumCulled=false;scene.add(rope);

