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
function loFromId(id,dual){if(isMeleeId(id))return {melee:meleeIdx(id),item:null,rar:0};if(isGauntletId(id))return {gauntlet:gauntletIdx(id),item:null,rar:0};const spec=getSpec(id);return {spec,item:equippedItem(id),rar:0,dual:!!(dual&&canDual(spec))}}
function weapOf(l){
  if(l.rd)return rdWeapOf(l.rd,l.el); // Rift Descent weapon, for this run only
  if(l.melee!==undefined){const i=MELEES[l.melee]?l.melee:0,m=MELEES[i];return {name:m.n,melee:true,meleeIdx:i,auto:0,energy:false,heat:0,cool:0,mag:0,rel:0,rate:m.rate,dmg:m.dmg,spread:0,ads:0,zoom:1,kick:0,rvert:0,rhoriz:0,pattern:[]}}
  if(l.gauntlet!==undefined){const i=GAUNTLETS[l.gauntlet]?l.gauntlet:0,g=GAUNTLETS[i];return {name:g.n,gauntlet:true,gauntletIdx:i,auto:0,energy:false,heat:0,cool:0,mag:0,rel:0,rate:g.fire.cd,dmg:g.fire.dmg,spread:0,ads:0,zoom:1,kick:0,rvert:0,rhoriz:0,pattern:[]}}
  const w=makeWeapon(l.spec,l.dual);const t=l.rar|0;if(t){w.dmg*=1+.1*t;if(w.energy){w.heat=Math.round(w.heat*(1+.08*t));w.mag=w.heat}else w.mag=Math.round(w.mag*(1+.08*t));w.spread*=1-.05*t;w.ads*=1-.05*t;w.rvert*=1-.05*t;w.rhoriz*=1-.05*t;w.rate*=1-.03*t;w.name=RAR[t][0]+' '+w.name}w.tier=t;return w}
function rebuildGuns(){for(const g of guns){vmRoot.remove(g);freeGeo(g)}const sh=SHOOTERS[S.shooter]||SHOOTERS[0];guns=LO.map(l=>{const g=l.rd?rdArmModel(l.rd,sh):l.melee!==undefined?buildBlade(l.melee|0,sh):l.gauntlet!==undefined?buildGauntlets(l.gauntlet|0,sh):buildGun(l.spec,l.item,sh,true,l.dual);if(S.style===1)addOutlines(g,1.06);if(l.melee===undefined&&l.gauntlet===undefined)g.scale.setScalar(.72);g.visible=false;vmRoot.add(g);return g});
  if(blade){vmRoot.remove(blade);freeGeo(blade)}blade=typeof rdBlade==='function'&&rdBlade(sh)||buildBlade(S.melee|0,sh);if(S.style===1)addOutlines(blade,1.06);blade.visible=false;vmRoot.add(blade)}
function equippedItem(id){if(isMeleeId(id)||isGauntletId(id))return null;const u=S.wskin[id];return u?S.inv.find(it=>it.u===u)||null:null}
function setLO(list){LO=list;WEAP=LO.map(weapOf);P.ammo=WEAP.map(w=>w.energy||w.melee||w.gauntlet?0:w.mag);P.heat=WEAP.map(()=>0);P.overheat=WEAP.map(()=>false);P.heatT=WEAP.map(()=>-9);P.spin=0;P.dualSide=1;P.res=WEAP.map(w=>w.melee||w.gauntlet?Infinity:startRes(w));P.reloadT=0;P.burstQ=0;P.spray=0;P.kick=0;P.kickX=0;P.melSlot=-1;if(P.wi>=WEAP.length)P.wi=0;rebuildGuns();buildAbil()}
function applyLoadout(){const m=modeOf();P.wi=0;
  if(m.id==='gun')setLO([loFromId(GUNLADDER[P.gg||0])]);
  else if(m.id==='snipe')setLO(['c22','c23','c24','c25'].map(id=>loFromId(id)));
  else if(m.id==='br')setLO([{spec:CAT[55],item:null,rar:0}]);
  else if(m.id==='loot')setLO([{spec:CAT[55],item:null,rar:0},{spec:CAT[0],item:null,rar:0}]);
  else if(m.id==='descent'){const sig=pcls().sig,l=S.load.slice(0,4);if(sig)l[0]=sig; // two guns, three with the unlock: melee and gauntlet slots are skipped
    setLO(l.map((id,i)=>[id,!(i===0&&sig)&&S.dual[i]]).filter(([id])=>!isMeleeId(id)&&!isGauntletId(id)).concat([['c0'],['c11'],['c22']]).slice(0,2+(typeof RDSR!=='undefined'&&RDSR.on?0:S.rd.up.slot)).map(([id,d])=>loFromId(id,d)))}
  else if(m.id==='bomb')setLO((P.prim?[P.prim,'c55']:['c55']).map(id=>loFromId(id)));
  else{const l=(DAILY_RUN?DAILY_RUN.load:S.load).slice(0,4),sig=pcls().sig;if(sig)l[0]=sig;setLO(l.map((id,i)=>loFromId(id,!DAILY_RUN&&!(i===0&&sig)&&S.dual[i])))}}
const rope=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]),new THREE.LineBasicMaterial({color:0x1d2326}));rope.visible=false;rope.frustumCulled=false;scene.add(rope);

