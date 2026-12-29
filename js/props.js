/* ---------- map props, wall details, skyline and animated ambience ---------- */
// Every static prop adds flat meshes with baked transforms to worldG so mergeWorld joins them.
// Wall-mounted items face +Z at turn=0 (north wall), +X at PI/2 (west), -Z at PI (south), -X at -PI/2 (east).
const _pm4=new THREE.Matrix4(),_pq=new THREE.Quaternion(),_pe=new THREE.Euler(),_pv=new V3(),_ps=new V3(1,1,1);
const _signMatC={},_cloudMatC={},_holoMatC={},_waterMatC={};
let _smallProp=false;
function smallProps(fn){const prev=_smallProp;_smallProp=true;try{fn()}finally{_smallProp=prev}}
function _redMotion(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}
function _signMat(glow){
 const st=S.style|0,k=st+(glow?'g':'');if(_signMatC[k])return _signMatC[k];
 const o={map:signAtlas(),alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
 if(glow)return _signMatC[k]=new THREE.MeshBasicMaterial(o);
 return _signMatC[k]=st===1?new THREE.MeshToonMaterial({...o,gradientMap:TOONG}):new THREE.MeshLambertMaterial(o);
}
function _cloudMat(col){
 const st=S.style|0,k=st+'|'+col;if(_cloudMatC[k])return _cloudMatC[k];
 return _cloudMatC[k]=st===1?new THREE.MeshToonMaterial({color:col,gradientMap:TOONG,fog:false}):new THREE.MeshLambertMaterial({color:col,fog:false});
}
function _holoMat(col){
 if(_holoMatC[col])return _holoMatC[col];
 return _holoMatC[col]=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.48,side:THREE.DoubleSide,depthWrite:false});
}
function _waterMat(col){
 const st=S.style|0,k=st+'|'+col;if(_waterMatC[k])return _waterMatC[k];
 return _waterMatC[k]=st===1?new THREE.MeshToonMaterial({color:col,gradientMap:TOONG,transparent:true,opacity:.86}):new THREE.MeshLambertMaterial({color:col,transparent:true,opacity:.86});
}
function _addP(g,x,y,z,turn,lx,ly,lz,rx,ry,rz,col,surf,glow,sh){
 if(rx||ry||rz){_pe.set(rx||0,ry||0,rz||0,'YXZ');_pq.setFromEuler(_pe);_pm4.compose(_pv.set(lx||0,ly||0,lz||0),_pq,_ps);g.applyMatrix4(_pm4)}
 else if(lx||ly||lz)g.translate(lx,ly,lz);
 if(turn)g.rotateY(turn);
 const m=new THREE.Mesh(g,typeof col==='object'?col:wmat(col,surf,glow));
 m.position.set(x,y,z);m.castShadow=sh!==false&&sh!=='none';m.receiveShadow=sh!=='none';
 if(_smallProp)m.userData.small=true;
 worldG.add(m);return m;
}
function _pbox(x,y,z,turn,w,h,d,lx,ly,lz,col,surf,rx,ry,rz,glow,sh){
 const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w,h,d);
 return _addP(g,x,y,z,turn,lx,ly,lz,rx,ry,rz,col,surf,glow,sh);
}
function _pcyl(x,y,z,turn,rt,rb,h,seg,lx,ly,lz,col,surf,rx,ry,rz,glow,sh){
 const g=new THREE.CylinderGeometry(rt,rb,h,seg||10);
 return _addP(g,x,y,z,turn,lx,ly,lz,rx,ry,rz,col,surf,glow,sh);
}
function _psph(x,y,z,turn,r,sx,sy,sz,seg,lx,ly,lz,col,surf,rx,ry,rz,glow,sh){
 const g=new THREE.SphereGeometry(r,seg||9,Math.max(5,(seg||9)-2));
 if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz);
 return _addP(g,x,y,z,turn,lx,ly,lz,rx,ry,rz,col,surf,glow,sh);
}
function _pcon(x,y,z,turn,r,h,seg,lx,ly,lz,col,surf,rx,ry,rz,glow,sh){
 const g=new THREE.ConeGeometry(r,h,seg||8);
 return _addP(g,x,y,z,turn,lx,ly,lz,rx,ry,rz,col,surf,glow,sh);
}
function _psign(x,y,z,turn,w,h,lx,ly,lz,id,sh,ry,glow,rx){
 const g=new THREE.PlaneGeometry(w,h);
 const [cx,cy]=SIGN_UV[id]||[0,0],e=.003,rh=1/(typeof SIGN_ROWS==='number'?SIGN_ROWS:4);
 const u0=cx*.25+e,u1=(cx+1)*.25-e,v0=1-(cy+1)*rh+e,v1=1-cy*rh-e;
 const uv=g.attributes.uv;uv.setXY(0,u0,v1);uv.setXY(1,u1,v1);uv.setXY(2,u0,v0);uv.setXY(3,u1,v0);
 return _addP(g,x,y,z,turn,lx,ly,lz,rx||0,ry||0,0,_signMat(glow),'',false,sh===undefined?false:sh);
}
// Builds one THREE.InstancedMesh for props that repeat hundreds of times (grass, crops, ferns).
function addInstanced(geo,mat,items,small){
 if(!items.length){geo.dispose();return null}
 const im=new THREE.InstancedMesh(geo,mat,items.length);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),p=new V3(),sc=new V3(),tc=new THREE.Color();
 let hasCol=false;
 for(let i=0;i<items.length;i++){
  const it=items[i];
  p.set(it.x,it.y,it.z);eu.set(it.rx||0,it.ry||0,it.rz||0,'YXZ');q.setFromEuler(eu);
  sc.set(it.sx||1,it.sy||1,it.sz||1);m4.compose(p,q,sc);im.setMatrixAt(i,m4);
  if(it.col!==undefined&&im.setColorAt){im.setColorAt(i,tc.setHex(it.col));hasCol=true}
 }
 im.instanceMatrix.needsUpdate=true;if(hasCol&&im.instanceColor)im.instanceColor.needsUpdate=true;
 im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;
 if(small)im.userData.small=true;
 worldG.add(im);return im;
}
function _dim(sz,dw,dh,dd){return Array.isArray(sz)?sz:typeof sz==='number'?[sz,sz,sz]:[dw,dh,dd]}
const _dk=c=>{const r=((c>>16)&255)*.72|0,g=((c>>8)&255)*.72|0,b=(c&255)*.72|0;return (r<<16)|(g<<8)|b};
const _lt=c=>{const r=Math.min(255,(((c>>16)&255)*1.18)|0),g=Math.min(255,(((c>>8)&255)*1.18)|0),b=Math.min(255,((c&255)*1.18)|0);return (r<<16)|(g<<8)|b};

const prop={
 /* ---- Common ---- */
 crate(x,y,z,turn,sz,col){
  const [w,h,d]=_dim(sz,1.5,1.5,1.5),c=col||0xb58652,tr=_dk(c),bt=Math.min(.16,Math.min(w,h,d)*.13);
  _pbox(x,y,z,turn,w-bt*.6,h-bt*.6,d-bt*.6,0,h/2,0,c,'planks');
  // Top and bottom frame rails + corner posts
  for(const sy of [bt/2,h-bt/2]){
   for(const sz2 of [-d/2+bt/2,d/2-bt/2])_pbox(x,y,z,turn,w,bt,bt,0,sy,sz2,tr,'planks');
   for(const sx of [-w/2+bt/2,w/2-bt/2])_pbox(x,y,z,turn,bt,bt,d-bt*2,sx,sy,0,tr,'planks');
  }
  for(const sx of [-w/2+bt/2,w/2-bt/2])for(const sz2 of [-d/2+bt/2,d/2-bt/2])_pbox(x,y,z,turn,bt,h-bt*2,bt,sx,h/2,sz2,tr,'planks');
  // Diagonal brace on front and back + steel corner straps
  const dl=hyp(w-bt*2,h-bt*2),ang=Math.atan2(h-bt*2,w-bt*2);
  for(const s of [-1,1])_pbox(x,y,z,turn,dl,bt*.85,bt*.45,0,h/2,s*(d/2-bt*.3),tr,'planks',0,0,s*ang);
 },
 barrel(x,y,z,turn,col){
  const c=col||0x4a7a8a,rk=0x2e3438;
  _pcyl(x,y,z,turn,.36,.36,1.12,10,0,.56,0,c,'metal');
  for(const hy of [.06,.38,.74,1.06])_pcyl(x,y,z,turn,.385,.385,.065,10,0,hy,0,rk,'metal');
  _pcyl(x,y,z,turn,.33,.33,.03,10,0,1.12,0,_dk(c),'metal');
  _pcyl(x,y,z,turn,.045,.045,.05,6,.16,1.14,.08,rk,'metal');
 },
 pallet(x,y,z,turn){
  const w=0x9c7648,d=0x7c5a34;
  for(const sx of [-.55,0,.55])_pbox(x,y,z,turn,.12,.11,1.18,sx,.055,0,d,'planks');
  for(let i=-2;i<=2;i++)_pbox(x,y,z,turn,1.34,.045,.18,0,.132,i*.24,w,'planks');
 },
 sandbags(x,y,z,turn,len,rows){
  const L=len||2.8,R=rows||3,n=Math.max(2,Math.round(L/.62)),bw=L/n,c1=0xc4ae82,c2=0xb59c70;
  const rng=srng((Math.abs(x*31+z*17)|0)+11);
  for(let r=0;r<R;r++){
   const cnt=n-(r&1?1:0),y0=.14+r*.26;
   for(let i=0;i<cnt;i++){
    const lx=(i-(cnt-1)/2)*bw+(rng()-.5)*.05,lz=(rng()-.5)*.08;
    _psph(x,y,z,turn,.22,bw/.38,.74,1.05,8,lx,y0,lz,((i+r)&1)?c1:c2,'sand',0,(rng()-.5)*.22,0);
   }
  }
 },
 tarpPile(x,y,z,turn,sz,col){
  const [w,h,d]=_dim(sz,2.6,1.5,2.2),tc=col||0x4d6b52,cr=0x9e7548;
  // Stacked supply crates underneath
  _pbox(x,y,z,turn,w*.88,h*.5,d*.86,0,h*.25,0,cr,'planks');
  _pbox(x,y,z,turn,w*.56,h*.3,d*.6,-w*.08,h*.6,0,_dk(cr),'planks');
  // Draped tented canvas tarp with clean ridge peak, sloped skirts and tie-down straps
  const th=Math.max(.18,h*.22);
  _pbox(x,y,z,turn,w*.94,th,d*.5,0,h*.76,-d*.2,tc,'plaster',-.24,0,0);
  _pbox(x,y,z,turn,w*.94,th,d*.5,0,h*.76,d*.2,_lt(tc),'plaster',.24,0,0);
  _pbox(x,y,z,turn,w*.92,h*.34,.08,0,h*.48,d*.44,tc,'plaster',.08,0,0);
  _pbox(x,y,z,turn,w*.92,h*.34,.08,0,h*.48,-d*.44,_dk(tc),'plaster',-.08,0,0);
  for(const sx of [-w*.44,w*.44])for(const sz2 of [-d*.43,d*.43])_pbox(x,y,z,turn,.16,.14,.16,sx,.07,sz2,0x3a3e42,'metal');
 },
 rubble(x,y,z,turn){
  const rng=srng((Math.abs(x*43+z*29)|0)+7),c1=pc(1),c2=pc(0),br=0x9c553b;
  for(let i=0;i<7;i++){
   const a=rng()*6.28,r=rng()*.95,s=.22+rng()*.34;
   _pbox(x,y,z,turn,s*1.4,s*.75,s,Math.cos(a)*r,s*.28,Math.sin(a)*r,i%3===0?br:(i%2?c1:c2),i%3===0?'brick':'stone',rng()*.45,rng()*3,rng()*.45,false,false);
  }
 },
 streetLamp(x,y,z,turn,h){
  const H=h||5.4,dk=0x2d3338,gl=0xffe4a0;
  _pcyl(x,y,z,turn,.22,.28,.45,8,0,.225,0,dk,'metal');
  _pcyl(x,y,z,turn,.065,.11,H-.45,8,0,.45+(H-.45)/2,0,dk,'metal');
  _pbox(x,y,z,turn,.1,.1,1.15,0,H-.15,.52,dk,'metal');
  _pbox(x,y,z,turn,.06,.55,.06,0,H-.45,.3,dk,'metal',-.65,0,0);
  _pcon(x,y,z,turn,.26,.18,6,0,H-.05,1.02,dk,'metal');
  _pcyl(x,y,z,turn,.14,.11,.28,6,0,H-.28,1.02,gl,'',0,0,0,true,false);
 },
 wallLamp(x,y,z,turn){
  const dk=0x2c3034,gl=0xffe098;
  _pbox(x,y,z,turn,.22,.34,.08,0,0,.04,dk,'metal',0,0,0,false,false);
  _pbox(x,y,z,turn,.07,.07,.48,0,.08,.28,dk,'metal',0,0,0,false,false);
  _pcon(x,y,z,turn,.18,.14,6,0,.06,.48,dk,'metal',0,0,0,false,false);
  _pcyl(x,y,z,turn,.11,.08,.22,6,0,-.1,.48,gl,'',0,0,0,true,false);
 },
 cable(x1,y1,z1,x2,y2,z2,sag,mode){
  const S=sag||.7,N=8,dx=x2-x1,dy=y2-y1,dz=z2-z1,dk=0x262a2e;
  const cols=[0xd95638,0xe6b83e,0x3a82a0,0xe8e0d0,0x4a8252];
  const pt=t=>[x1+dx*t,y1+dy*t-4*S*t*(1-t),z1+dz*t];
  const yaw=Math.atan2(dx,dz);
  for(let i=0;i<N;i++){
   const a=pt(i/N),b=pt((i+1)/N),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,mz=(a[2]+b[2])/2;
   const sx=b[0]-a[0],sy=b[1]-a[1],sz=b[2]-a[2],len=hyp(sx,sy,sz)||.01;
   const g=new THREE.CylinderGeometry(.022,.022,len,5);
   const q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(sx/len,sy/len,sz/len));
   g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));
   const m=new THREE.Mesh(g,wmat(dk,'metal'));m.position.set(mx,my,mz);m.castShadow=false;worldG.add(m);
   if(mode&&i>0&&i<N-1){
    const c=cols[(i+(Math.abs(x1+z2)|0))%cols.length];
    if(mode==='pennants')_pcon(mx,my-.2,mz,yaw,.18,.34,4,0,0,0,c,'plaster',Math.PI,0,0,false,false);
    else if(mode==='laundry'){
     const cw=.48+(i%2)*.22,ch=.62+(i%3)*.16;
     _pbox(mx,my-ch/2-.03,mz,yaw,.04,ch,cw,0,0,0,c,'plaster',0,0,(i%2?1:-1)*.1,false,false);
    }
   }
  }
 },

 /* ---- Old town and desert ---- */
 marketStall(x,y,z,turn,sz,col1,col2){
  const [w,h,d]=_dim(sz,3,2.4,3),wd=0x7c5432,c1=col1||0xc95238,c2=col2||0xf2e8d4;
  // Counter base and front apron
  _pbox(x,y,z,turn,w-.2,.96,d-.24,0,.48,0,wd,'planks');
  _pbox(x,y,z,turn,w-.08,.1,d-.08,0,1.01,0,_lt(wd),'planks');
  // Four corner posts + side crossbars
  const px=w/2-.12,pz=d/2-.12;
  for(const sx of [-px,px])for(const sz2 of [-pz,pz])_pbox(x,y,z,turn,.12,h-.22,.12,sx,(h-.22)/2,sz2,_dk(wd),'planks');
  // Small baskets/crates of goods on the counter
  _pcyl(x,y,z,turn,.24,.18,.26,8,-w*.24,1.19,0,0xb8763e,'planks');
  _psph(x,y,z,turn,.2,1,.6,1,7,-w*.24,1.32,0,0xd99b2a,'sand',0,0,0,false,false);
  _pbox(x,y,z,turn,.55,.28,.45,w*.2,1.2,0,0x8c5e34,'planks');
  // Striped sloped cloth canopy + hanging front valance
  const stripes=6,sw=(w+.16)/stripes;
  for(let i=0;i<stripes;i++){
   const lx=(i-(stripes-1)/2)*sw,cc=(i&1)?c2:c1;
   _pbox(x,y,z,turn,sw-.01,.09,d+.2,lx,h-.1,0,cc,'plaster',.12,0,0);
   _pbox(x,y,z,turn,sw-.01,.28,.05,lx,h-.32,d/2+.08,cc,'plaster',0,0,0,false,false);
  }
 },
 clayPots(x,y,z,turn){
  const pots=[[0,0,.32,.78,0xc46b42],[.54,.2,.24,.58,0xb35c36],[-.46,.24,.21,.46,0xd07c50]];
  for(const [lx,lz,r,h,c] of pots){
   _pcyl(x,y,z,turn,r*.7,r*.52,h*.28,10,lx,h*.14,lz,c,'plaster');
   _pcyl(x,y,z,turn,r,r*.7,h*.36,10,lx,h*.44,lz,c,'plaster');
   _pcyl(x,y,z,turn,r*.46,r,h*.24,10,lx,h*.72,lz,_dk(c),'plaster');
   _pcyl(x,y,z,turn,r*.58,r*.44,h*.14,10,lx,h*.91,lz,c,'plaster');
  }
 },
 awning(x,y,z,turn,w,col1,col2){
  const W=w||3.2,c1=col1||0xc44c36,c2=col2||0xf2ead8,n=Math.max(4,Math.round(W/.5)),sw=W/n,dk=0x33383c;
  for(let i=0;i<n;i++){
   const lx=(i-(n-1)/2)*sw,c=(i&1)?c2:c1;
   _pbox(x,y,z,turn,sw-.01,.07,1.3,lx,.18,.6,c,'plaster',.36,0,0);
   _pbox(x,y,z,turn,sw-.01,.26,.04,lx,-.16,1.2,c,'plaster',0,0,0,false,false);
  }
  for(const sx of [-W/2+.12,W/2-.12])_pbox(x,y,z,turn,.06,.06,1.15,sx,-.1,.55,dk,'metal',.18,0,0,false,false);
 },
 shutters(x,y,z,turn,w,h,col){
  const W=w||1.4,H=h||1.7,c=col||0x3e6a7a,fr=0x6b4c32,gl=0x1e2830;
  _pbox(x,y,z,turn,W-.14,H-.14,.06,0,0,.03,gl,'',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.22,.12,.14,0,H/2+.04,.07,fr,'stone',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.26,.1,.15,0,-H/2-.04,.075,fr,'stone',0,0,0,false,false);
  _pbox(x,y,z,turn,.07,H-.14,.09,0,0,.05,fr,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,W-.14,.07,.09,0,.12,.05,fr,'planks',0,0,0,false,false);
  // Open hinged shutters flanking left and right
  const sw=W*.44;
  for(const s of [-1,1]){
   _pbox(x,y,z,turn,sw,H-.08,.06,s*(W/2+sw/2+.02),0,.08,c,'planks',0,-s*.22,0,false,false);
   _pbox(x,y,z,turn,sw-.12,.08,.075,s*(W/2+sw/2+.02),0,.09,_dk(c),'planks',0,-s*.22,0,false,false);
  }
 },
 balcony(x,y,z,turn,w,col){
  const W=w||3.4,D=1.05,st=col||0xc8baa2,ir=0x2a3036;
  _pbox(x,y,z,turn,W,.18,D,0,0,D/2,st,'stone');
  for(const sx of [-W/2+.3,0,W/2-.3])_pbox(x,y,z,turn,.2,.38,D*.72,sx,-.28,D*.36,_dk(st),'stone',.35,0,0);
  // Corner posts + top rail + vertical balusters
  _pbox(x,y,z,turn,W,.07,.07,0,1.02,D-.04,ir,'metal',0,0,0,false,false);
  for(const sx of [-W/2+.04,W/2-.04]){
   _pbox(x,y,z,turn,.07,.07,D,sx,1.02,D/2,ir,'metal',0,0,0,false,false);
   _pbox(x,y,z,turn,.08,.96,.08,sx,.54,D-.04,ir,'metal',0,0,0,false,false);
  }
  const nb=Math.max(4,Math.round(W/.42));
  for(let i=1;i<nb;i++)_pbox(x,y,z,turn,.04,.9,.04,-W/2+i*W/nb,.54,D-.04,ir,'metal',0,0,0,false,false);
 },
 woodDoor(x,y,z,turn,w,h,col){
  const W=w||1.6,H=h||2.5,c=col||0x73492c,st=0xb8a68e,ir=0x2a2e32;
  _pbox(x,y,z,turn,W-.24,H-.16,.07,0,H/2,.035,c,'planks',0,0,0,false,false);
  for(const sx of [-W/2+.08,W/2-.08])_pbox(x,y,z,turn,.18,H,.14,sx,H/2,.07,st,'stone',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.22,.22,.15,0,H+.05,.075,st,'stone',0,0,0,false,false);
  for(const hy of [H*.26,H*.74])_pbox(x,y,z,turn,W*.45,.07,.09,-W*.2,hy,.06,ir,'metal',0,0,0,false,false);
  _psph(x,y,z,turn,.06,1,1,1,6,W*.26,H*.46,.1,0xd4a442,'metal',0,0,0,false,false);
 },
 well(x,y,z,turn,sz){
  const [w,h,d]=_dim(sz,2.2,2.6,2.2),r=Math.min(w,d)*.42,ch=Math.min(1.05,h*.5),st=0xb2a592,wd=0x6e4a2c,rf=0xb0543a;
  // Octagonal stone curb wall + water inside
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,segW=2*r*Math.tan(Math.PI/8)+.06;
   _pbox(x,y,z,turn,segW,ch,.28,Math.sin(a)*r,ch/2,Math.cos(a)*r,i%2?st:_dk(st),'stone',0,a,0);
  }
  _pcyl(x,y,z,turn,r-.18,r-.18,.08,8,0,ch*.68,0,0x2a5468,'plaster',0,0,0,false,false);
  // Two timber posts + windlass + pitched tiled roof (sized to stay inside cover height)
  if(h>=1.8){
   const rr=Math.min(r,1.15),ph=Math.max(.55,Math.min(1.5,h-ch-rr*.52));
   for(const sx of [-rr*.92,rr*.92])_pbox(x,y,z,turn,.14,ph,.14,sx,ch+ph/2,0,wd,'planks');
   _pcyl(x,y,z,turn,.08,.08,rr*1.85,8,0,ch+ph*.5,0,_lt(wd),'planks',0,0,Math.PI/2);
   for(const s of [-1,1])_pbox(x,y,z,turn,rr*2.25,.12,rr*1.15,0,ch+ph+rr*.16,s*rr*.38,rf,'roof',s*.48,0,0);
  }
 },
 rugStack(x,y,z,turn){
  const cols=[0xb83c30,0x2e6478,0xd49638,0x7a384c];
  for(let i=0;i<4;i++)_pbox(x,y,z,turn,1.35-i*.06,.11,1.05-i*.04,0,.055+i*.11,0,cols[i],'plaster',0,(i%2?1:-1)*.08,0);
  _pcyl(x,y,z,turn,.13,.13,1.25,10,.88,.13,0,cols[1],'plaster',Math.PI/2,0,.15);
  _pcyl(x,y,z,turn,.12,.12,1.15,10,1.08,.12,.12,cols[0],'plaster',Math.PI/2,0,-.12);
 },
 palmTree(x,y,z,turn,h){
  const H=h||7.4,bk=0x7c5c3e,lf=0x4a7a34,lf2=0x5c8f3e;
  const segs=5,sh=H/segs;let cx=0,cy=0;
  for(let i=0;i<segs;i++){
   const t=i/segs,r0=.28*(1-t*.48),r1=.28*(1-(t+.2)*.48),lean=.06*(i+1);
   const dx=Math.sin(lean)*sh,dy=Math.cos(lean)*sh;
   _pcyl(x,y,z,turn,r1,r0,sh+.12,8,cx+dx/2,cy+dy/2,0,i%2?bk:_dk(bk),'planks',0,0,-lean);
   cx+=dx;cy+=dy;
  }
  const topY=cy-.05;
  for(let k=0;k<3;k++){const a=k*2.1;_psph(x,y,z,turn,.16,1,1.15,1,6,cx+Math.cos(a)*.2,topY-.2,Math.sin(a)*.2,0x5a3e24,'plaster',0,0,0,false,false)}
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+.2,c=(i&1)?lf:lf2;
   _pbox(x,y,z,turn,.52,.07,1.65,cx+Math.sin(a)*.85,topY+.18,Math.cos(a)*.85,c,'grass',-.25,a,0,false,true);
   _pbox(x,y,z,turn,.36,.06,1.35,cx+Math.sin(a)*2.05,topY-.18,Math.cos(a)*2.05,_lt(c),'grass',.35,a,0,false,true);
  }
 },
 cart(x,y,z,turn,sz){
  const [w,h,d]=_dim(sz,2.6,1.35,1.7),wd=0x845834,dk=0x563820,ir=0x2e3236;
  const wr=Math.min(.52,h*.4),by=wr+.08,bw=w*.74,bd=d-.3,ox=-w*.13;
  // Cargo bed + side stake rails
  _pbox(x,y,z,turn,bw,.12,bd,ox,by,0,wd,'planks');
  for(const sz2 of [-bd/2+.05,bd/2-.05]){
   _pbox(x,y,z,turn,bw,.42,.08,ox,by+.26,sz2,wd,'planks');
   for(const sx of [-bw*.4,0,bw*.4])_pbox(x,y,z,turn,.08,.52,.1,ox+sx,by+.28,sz2,dk,'planks');
  }
  _pbox(x,y,z,turn,.08,.42,bd,ox-bw/2+.05,by+.26,0,wd,'planks');
  // Cargo sacks/crates in the bed
  _pbox(x,y,z,turn,bw*.42,Math.max(.35,h-by-.18),bd*.68,ox-bw*.14,by+(Math.max(.35,h-by-.18))/2+.06,0,0xb58652,'planks');
  _psph(x,y,z,turn,.26,1.2,.85,1,7,ox+bw*.22,by+.24,0,0xcbb486,'sand');
  // Two spoked wheels + axle
  _pcyl(x,y,z,turn,.05,.05,d-.06,6,ox,wr,0,ir,'metal',Math.PI/2,0,0);
  for(const sz2 of [-d/2+.09,d/2-.09]){
   _pcyl(x,y,z,turn,wr,wr,.1,12,ox,wr,sz2,dk,'planks',Math.PI/2,0,0);
   _pcyl(x,y,z,turn,wr*.3,wr*.3,.12,8,ox,wr,sz2,ir,'metal',Math.PI/2,0,0);
   for(let k=0;k<4;k++)_pbox(x,y,z,turn,.06,wr*1.8,.11,ox,wr,sz2,wd,'planks',0,0,k*Math.PI/4);
  }
  // Front pull shafts + rear resting legs
  for(const sz2 of [-bd*.35,bd*.35]){
   _pbox(x,y,z,turn,w*.3,.07,.07,ox+bw/2+w*.12,by-.06,sz2,dk,'planks',0,0,-.15);
   _pbox(x,y,z,turn,.07,by,.07,ox-bw*.38,by/2,sz2,dk,'planks');
  }
 },
 fountain(x,y,z,sz){
  const [w,h,d]=_dim(sz,3,2.4,3),r=Math.min(w,d)*.48,st=0xc8bca8,dk=0x9c907e;
  // Stepped octagonal base & outer basin rim
  _pcyl(x,y,z,0,r,r*1.04,.24,8,0,.12,0,dk,'stone');
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,sw=2*(r-.12)*Math.tan(Math.PI/8)+.06;
   _pbox(x,y,z,0,sw,.62,.24,Math.sin(a)*(r-.12),.55,Math.cos(a)*(r-.12),i%2?st:_lt(st),'stone',0,a,0);
  }
  // Central sculpted column + upper water bowl + finial
  _pcyl(x,y,z,0,.34,.46,1.1,8,0,.85,0,st,'stone');
  _pcyl(x,y,z,0,.78,.28,.34,8,0,1.55,0,_lt(st),'stone');
  _pcyl(x,y,z,0,.22,.28,.42,8,0,1.92,0,st,'stone');
  _psph(x,y,z,0,.2,1,1.3,1,8,0,2.22,0,_lt(st),'stone');
  // Animated shimmering water surface in animG
  const wg=new THREE.CylinderGeometry(r-.2,r-.2,.06,12);
  const wm=new THREE.Mesh(wg,wmat(0x3ea6c4,'plaster'));wm.position.set(x,y+.66,z);wm.receiveShadow=true;
  const g2=new THREE.CylinderGeometry(.64,.64,.05,10);
  const w2=new THREE.Mesh(g2,wmat(0x52bce0,'plaster'));w2.position.set(x,y+1.7,z);
  animG.add(wm,w2);
  animItems.push({t:'water',m:wm,m2:w2,y0:y+.66,y1:y+1.7,ph:x+z});
 },

 /* ---- Rail and industry ---- */
 wagon(x,y,z,turn,w,h,d,col){
  const W=w||12,H=h||3.4,D=d||3,c=col||0xa83a2c,dk=0x2c3034,st=0x484e54,rf=_dk(c);
  // Heavy dark steel underframe + end coupler buffers
  _pbox(x,y,z,turn,W-.2,.3,D-.24,0,.72,0,dk,'metal');
  for(const sx of [-W/2+.06,W/2-.06]){
   for(const sz2 of [-D*.3,D*.3])_pcyl(x,y,z,turn,.12,.12,.18,8,sx,.72,sz2,st,'metal',0,0,Math.PI/2);
   _pbox(x,y,z,turn,.16,.18,.34,sx,.72,0,dk,'metal');
  }
  // Two bogie trucks with 4 axles and 8 flanged wheels resting at y=0.06
  for(const bx of [-W*.32,W*.32]){
   _pbox(x,y,z,turn,2.1,.28,D-.36,bx,.46,0,dk,'metal');
   for(const ax of [-.68,.68]){
    _pcyl(x,y,z,turn,.07,.07,D-.22,6,bx+ax,.38,0,st,'metal',Math.PI/2,0,0);
    for(const sz2 of [-.82,.82])_pcyl(x,y,z,turn,.34,.34,.14,12,bx+ax,.38,sz2,st,'metal',Math.PI/2,0,0);
   }
  }
  // Main corrugated freight car body
  const bh=H-1.08;
  _pbox(x,y,z,turn,W-.32,bh,D-.16,0,.87+bh/2,0,c,'corrugated');
  // Vertical structural side ribs + sliding center cargo door on rails
  const ribs=Math.max(4,Math.round(W/1.8));
  for(let i=0;i<=ribs;i++){
   const rx=-W/2+.22+i*(W-.44)/ribs;
   for(const s of [-1,1])_pbox(x,y,z,turn,.1,bh+.02,.08,rx,.87+bh/2,s*(D/2-.06),_dk(c),'metal');
  }
  const dw=Math.min(2.8,W*.26);
  for(const s of [-1,1]){
   _pbox(x,y,z,turn,dw,bh-.16,.12,0,.87+bh/2,s*(D/2-.04),_lt(c),'metal');
   _pbox(x,y,z,turn,dw*1.6,.08,.12,0,.87+bh-.04,s*(D/2-.02),dk,'metal');
   _pbox(x,y,z,turn,dw*1.6,.08,.12,0,.92,s*(D/2-.02),dk,'metal');
  }
  // Beveled roof + center catwalk + end ladder
  _pbox(x,y,z,turn,W-.18,.18,D-.04,0,H-.16,0,rf,'metal');
  _pbox(x,y,z,turn,W-.36,.08,D*.34,0,H-.04,0,st,'metal');
  for(const sz2 of [-.24,.24])_pbox(x,y,z,turn,.05,bh,.05,W/2-.12,.87+bh/2,sz2,dk,'metal',0,0,0,false,false);
  for(let r=0;r<5;r++)_pbox(x,y,z,turn,.05,.05,.48,W/2-.1,1.1+r*.42,0,dk,'metal',0,0,0,false,false);
 },
 rails(x1,y,z1,x2,z2){
  const dx=x2-x1,dz=z2-z1,L=hyp(dx,dz);if(L<.5)return;
  const mx=(x1+x2)/2,mz=(z1+z2)/2,turn=Math.atan2(dx,dz),g=.8;
  // Dark gravel ballast bed + wooden sleepers + twin steel rails (<= 0.08m high, no collision)
  _pbox(mx,y,mz,turn,2.5,.025,L,0,.012,0,0x585c60,'asphalt',0,0,0,false,false);
  const n=Math.max(2,Math.floor(L/1.1));
  for(let i=0;i<=n;i++){
   const lz=-L/2+i*(L/n);
   _pbox(mx,y,mz,turn,2.15,.045,.22,0,.032,lz,0x524034,'planks',0,0,0,false,false);
  }
  for(const sx of [-g,g])_pbox(mx,y,mz,turn,.09,.065,L,sx,.065,0,0x9aa2a8,'metal',0,0,0,false,false);
 },
 signalLight(x,y,z,turn){
  const dk=0x343a40,cn=0x8d9296;
  _pbox(x,y,z,turn,.55,.35,.55,0,.175,0,cn,'concrete');
  _pcyl(x,y,z,turn,.09,.12,4.4,8,0,2.5,0,dk,'metal');
  _pbox(x,y,z,turn,.44,1.1,.34,0,4.2,.18,dk,'metal');
  for(const [ly,col] of [[4.52,0xff3b28],[4.2,0xffb824],[3.88,0x32e868]]){
   _pcyl(x,y,z,turn,.11,.11,.08,8,0,ly,.36,col,'',Math.PI/2,0,0,true,false);
   _pbox(x,y,z,turn,.26,.05,.18,0,ly+.12,.4,dk,'metal',0,0,0,false,false);
  }
 },
 pipes(x,y,z,turn,len,vert){
  const L=len||6,mt=0x6a7278,fl=0x464c52,vl=0xc93a2b;
  for(const off of [-.2,.2]){
   if(vert){
    _pcyl(x,y,z,turn,.09,.09,L,6,off,L/2,.12,mt,'metal',0,0,0,false,false);
    for(let k=1;k<L;k+=2.4)_pcyl(x,y,z,turn,.125,.125,.08,6,off,k,.12,fl,'metal',0,0,0,false,false);
   }else{
    _pcyl(x,y,z,turn,.09,.09,L,6,0,off,.12,mt,'metal',0,0,Math.PI/2,false,false);
    for(let k=-L/2+1.2;k<L/2;k+=2.6){
     _pcyl(x,y,z,turn,.125,.125,.08,6,k,off,.12,fl,'metal',0,0,Math.PI/2,false,false);
     _pbox(x,y,z,turn,.08,.16,.14,k,off,.06,fl,'metal',0,0,0,false,false);
    }
   }
  }
  // Red valve handwheel
  _pcyl(x,y,z,turn,.18,.18,.04,8,0,vert?L*.5:.2,.24,vl,'metal',Math.PI/2,0,0,false,false);
  _pcyl(x,y,z,turn,.04,.04,.12,5,0,vert?L*.5:.2,.18,fl,'metal',Math.PI/2,0,0,false,false);
 },
 ladder(x,y,z,turn,h){
  const H=h||4.4,mt=0x484e54;
  for(const sx of [-.26,.26]){
   _pbox(x,y,z,turn,.055,H,.055,sx,H/2,.1,mt,'metal',0,0,0,false,false);
   for(const hy of [.5,H-.5])_pbox(x,y,z,turn,.05,.05,.12,sx,hy,.05,mt,'metal',0,0,0,false,false);
  }
  for(let ry=.35;ry<H-.1;ry+=.42)_pbox(x,y,z,turn,.5,.045,.045,0,ry,.1,mt,'metal',0,0,0,false,false);
 },
 vent(x,y,z,turn,w){
  const W=w||1.4,mt=0x828a90,dk=0x383e44;
  _pbox(x,y,z,turn,W,.85,.42,0,.425,.21,mt,'metal');
  _pbox(x,y,z,turn,W-.16,.65,.06,0,.425,.42,dk,'metal',0,0,0,false,false);
  for(let i=0;i<5;i++)_pbox(x,y,z,turn,W-.18,.05,.09,0,.18+i*.12,.44,mt,'metal',.35,0,0,false,false);
  _pbox(x,y,z,turn,W+.1,.08,.5,0,.88,.24,_dk(mt),'metal');
 },
 controlBox(x,y,z,turn){
  const mt=0x6e767c,dk=0x32383e;
  _pbox(x,y,z,turn,.85,1.15,.3,0,.575,.15,mt,'metal');
  _pbox(x,y,z,turn,.68,.95,.05,0,.575,.31,_lt(mt),'metal',0,0,0,false,false);
  _pcyl(x,y,z,turn,.04,.04,.6,6,-.2,1.4,.12,dk,'metal',0,0,0,false,false);
  _pcyl(x,y,z,turn,.04,.04,.55,6,.2,-.25,.12,dk,'metal',0,0,0,false,false);
  _pbox(x,y,z,turn,.08,.24,.1,.46,.62,.15,0xc93a2b,'metal',0,0,0,false,false);
  _pcyl(x,y,z,turn,.04,.04,.04,6,-.18,.86,.34,0x32e868,'',Math.PI/2,0,0,true,false);
  _pcyl(x,y,z,turn,.04,.04,.04,6,.0,.86,.34,0xffb42a,'',Math.PI/2,0,0,true,false);
 },
 forklift(x,y,z,turn,col){
  const c=col||0xd99e28,dk=0x282c30,st=0x585e64,oz=-.42;
  // Counterweighted chassis + rear bumper
  _pbox(x,y,z,turn,1.35,.68,1.95,0,.64,oz-.15,c,'metal');
  _pbox(x,y,z,turn,1.25,.55,.55,0,.92,oz-.85,_dk(c),'metal');
  // 4 wheels with hubs
  for(const [wx,wz,r] of [[-.66,.55,.32],[.66,.55,.32],[-.62,-.78,.26],[.62,-.78,.26]]){
   _pcyl(x,y,z,turn,r,r,.22,10,wx,r,oz+wz,dk,'asphalt',0,0,Math.PI/2);
   _pcyl(x,y,z,turn,r*.45,r*.45,.24,8,wx,r,oz+wz,st,'metal',0,0,Math.PI/2);
  }
  // Driver seat + steering wheel + overhead roll cage
  _pbox(x,y,z,turn,.5,.16,.48,0,1.06,oz-.28,dk,'plaster');
  _pbox(x,y,z,turn,.5,.46,.12,0,1.32,oz-.48,dk,'plaster');
  _pcyl(x,y,z,turn,.035,.035,.55,6,0,1.22,oz+.22,dk,'metal',-.4,0,0);
  for(const [px,pz] of [[-.56,.45],[.56,.45],[-.56,-.7],[.56,-.7]])_pbox(x,y,z,turn,.08,1.05,.08,px,1.5,oz+pz,dk,'metal');
  _pbox(x,y,z,turn,1.2,.08,1.25,0,2.04,oz-.12,dk,'metal');
  // Front vertical mast rails + horizontal forks
  for(const mx of [-.38,.38])_pbox(x,y,z,turn,.12,2.15,.14,mx,1.22,oz+.92,st,'metal');
  _pbox(x,y,z,turn,.96,.38,.12,0,.38,oz+1.0,dk,'metal');
  for(const fx of [-.28,.28])_pbox(x,y,z,turn,.14,.06,1.05,fx,.12,oz+1.52,st,'metal');
 },
 cableDrum(x,y,z,turn){
  const wd=0x9c7444,cb=0x262a2e,st=0x52585e;
  // Standing large cable reel (diameter 1.36 m, width 0.86 m)
  for(const sx of [-.38,.38]){
   _pcyl(x,y,z,turn,.68,.68,.09,14,sx,.68,0,wd,'planks',0,0,Math.PI/2);
   _pbox(x,y,z,turn,.11,1.15,.18,sx,.68,0,_dk(wd),'planks');
  }
  _pcyl(x,y,z,turn,.48,.48,.7,14,0,.68,0,cb,'corrugated',0,0,Math.PI/2);
  _pcyl(x,y,z,turn,.14,.14,.92,8,0,.68,0,st,'metal',0,0,Math.PI/2);
 },
 fence(x,y,z,turn,len,h){
  const L=len||4,H=h||2.4,st=0x606870;
  const posts=Math.max(2,Math.round(L/2)+1);
  for(let i=0;i<posts;i++){
   const lx=-L/2+i*(L/(posts-1));
   _pcyl(x,y,z,turn,.05,.05,H,6,lx,H/2,0,st,'metal',0,0,0,false,false);
  }
  for(const ry of [.15,H*.5,H-.08])_pbox(x,y,z,turn,L,.05,.05,0,ry,0,st,'metal',0,0,0,false,false);
  // Crisp diagonal lattice bars
  const n=Math.max(3,Math.round(L/.75));
  for(let i=0;i<n;i++){
   const lx=-L/2+(i+.5)*(L/n),dl=hyp(L/n,H-.3);
   _pbox(x,y,z,turn,.03,dl,.03,lx,H/2,0,0x7c848c,'metal',0,0,.38,false,false);
   _pbox(x,y,z,turn,.03,dl,.03,lx,H/2,0,0x7c848c,'metal',0,0,-.38,false,false);
  }
 },

 /* ---- Nature ---- */
 leafyTree(x,y,z,turn,h){
  const H=h||5.5,tr=0x6a4a30,c1=0x467236,c2=0x58883e,c3=0x385e2e;
  _pcyl(x,y,z,turn,.22,.36,H*.58,8,0,H*.29,0,tr,'planks');
  _pcyl(x,y,z,turn,.1,.16,H*.28,6,.36,H*.54,.1,tr,'planks',0,0,-.45);
  _pcyl(x,y,z,turn,.1,.16,H*.26,6,-.34,H*.52,-.15,tr,'planks',0,0,.42);
  _psph(x,y,z,turn,H*.28,1.1,.9,1.1,9,0,H*.76,0,c1,'grass');
  _psph(x,y,z,turn,H*.22,1,.88,1,8,.7,H*.68,.4,c2,'grass');
  _psph(x,y,z,turn,H*.21,1,.88,1,8,-.68,H*.66,-.35,c3,'grass');
  _psph(x,y,z,turn,H*.19,1,.9,1,8,-.2,H*.92,.3,c2,'grass');
 },
 pine(x,y,z,turn,h){
  const H=h||6.2,tr=0x5c3e28,c1=0x2e5834,c2=0x3a6a3e;
  _pcyl(x,y,z,turn,.16,.28,H*.38,7,0,H*.19,0,tr,'planks');
  for(let i=0;i<4;i++){
   const t=i/4,r=(1.65-t*1.1)*(H/6.2),ch=H*.34;
   _pcon(x,y,z,turn,r,ch,8,0,H*.34+i*H*.17,0,i%2?c2:c1,'grass',0,i*.5,0);
  }
 },
 bush(x,y,z,turn,s){
  const S=s||1,c1=0x467236,c2=0x5a8642;
  _psph(x,y,z,turn,.58*S,1.15,.85,1.1,8,0,.42*S,0,c1,'grass',0,0,0,false,true);
  _psph(x,y,z,turn,.44*S,1,.85,1,7,.42*S,.34*S,.2*S,c2,'grass',0,0,0,false,false);
  _psph(x,y,z,turn,.42*S,1,.82,1,7,-.4*S,.32*S,-.18*S,_dk(c1),'grass',0,0,0,false,false);
 },
 grassTuft(x,y,z,turn){
  const c1=0x5a863a,c2=0x6e9c46;
  for(let i=0;i<6;i++){
   const a=i*1.05;
   _pcon(x,y,z,turn,.07,.48+(i%2)*.14,4,Math.cos(a)*.12,.22,Math.sin(a)*.12,i%2?c1:c2,'grass',.3,a,.18,false,false);
  }
 },
 rock(x,y,z,turn,s){
  const S=s||1,c1=0x88847c,c2=0x747068;
  _psph(x,y,z,turn,.68*S,1.25,.72,1.05,7,0,.32*S,0,c1,'stone',0,.3,.1);
  _psph(x,y,z,turn,.46*S,1.1,.68,.95,6,.42*S,.22*S,.28*S,c2,'stone',.15,1.1,0);
  _psph(x,y,z,turn,.38*S,1,.65,1.1,6,-.38*S,.18*S,-.22*S,_lt(c1),'stone',0,2.2,.12);
 },
 fallenLog(x,y,z,turn,len){
  const L=len||2.8,bk=0x6a4b32,ct=0xc6a87c;
  _pcyl(x,y,z,turn,.24,.28,L,9,0,.22,0,bk,'planks',0,0,Math.PI/2);
  _pcyl(x,y,z,turn,.22,.22,.03,9,-L/2-.01,.22,0,ct,'plaster',0,0,Math.PI/2,false,false);
  _pcyl(x,y,z,turn,.26,.26,.03,9,L/2+.01,.22,0,ct,'plaster',0,0,Math.PI/2,false,false);
  _pcyl(x,y,z,turn,.07,.11,.55,6,L*.16,.44,.14,bk,'planks',.5,0,.35);
 },
 reeds(x,y,z,turn){
  const gr=0x4c7436,hd=0x583622;
  for(let i=0;i<6;i++){
   const a=i*1.08,r=.08+(i%3)*.1,h=1.15+(i%3)*.32;
   _pcyl(x,y,z,turn,.02,.03,h,5,Math.cos(a)*r,h/2,Math.sin(a)*r,gr,'grass',(i%2?1:-1)*.08,0,.06,false,false);
   if(i%2===0)_pcyl(x,y,z,turn,.048,.048,.24,6,Math.cos(a)*r,h-.16,Math.sin(a)*r,hd,'plaster',0,0,0,false,false);
  }
 },

 /* ---- Signs ---- */
 siteSign(x,y,z,turn,letter,s){
  const S=s||2.5;_psign(x,y,z,turn,S,S,0,0,.04,letter==='B'?'B':'A');
 },
 siteArrow(x,y,z,turn,letter,dir){
  const id=(letter==='B'?'B':'A')+(dir<0?'L':'R');
  _psign(x,y,z,turn,1.8,1.0,0,0,.04,id);
 },
 poster(x,y,z,turn,idx){
  _psign(x,y,z,turn,.95,1.2,0,0,.035,'p'+((idx|0)&3));
 },
 shopSign(x,y,z,turn,idx,hang){
  const id='s'+((idx|0)%6),fr=0x3a322c;
  if(hang){
   // Wrought-iron wall bracket with sign hanging perpendicular to the wall
   _pbox(x,y,z,turn,.07,.07,1.45,0,.52,.72,fr,'metal',0,0,0,false,false);
   _pbox(x,y,z,turn,.06,.55,.06,0,.28,.24,fr,'metal',-.7,0,0,false,false);
   _pbox(x,y,z,turn,.07,.76,1.22,0,.08,.78,fr,'planks',0,0,0,false,false);
   _psign(x,y,z,turn,1.16,.72,.045,.08,.78,id,false,Math.PI/2);
   _psign(x,y,z,turn,1.16,.72,-.045,.08,.78,id,false,-Math.PI/2);
  }else{
   _pbox(x,y,z,turn,2.1,.84,.08,0,0,.04,fr,'planks',0,0,0,false,false);
   _psign(x,y,z,turn,1.98,.76,0,0,.09,id);
  }
 },

 /* ---- Theme & large-map props (T11) ---- */
 clothShade(x,y,z,turn,w,d,col){
  const W=w||4.2,D=d||3.4,H=3.2,c=col||0xd8623a,wd=0x7c5432;
  for(const sx of [-W/2+.12,W/2-.12])for(const sz2 of [-D/2+.12,D/2-.12])_pcyl(x,y,z,turn,.06,.07,H,6,sx,H/2,sz2,wd,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.2,.07,D+.2,0,H+.05,0,c,'plaster',.1,0,0,false,true);
  _pbox(x,y,z,turn,W*.4,.08,D+.22,0,H+.07,0,0xf2e8d4,'plaster',.1,0,0,false,false);
 },
 sandDrift(x,y,z,turn,len,col,surf){
  const L=len||4.2,c=col||TH.ground,sf=surf||'sand';
  _psph(x,y,z,turn,.5,L*.92,.55,.9,8,0,.08,.22,c,sf,0,0,0,false,false);
  _psph(x,y,z,turn,.36,L*.52,.45,.75,7,L*.22,.05,.32,c,sf,0,.12,0,false,false);
 },
 snowPile(x,y,z,turn,s){
  const S=s||1,c=0xf4f8fc,c2=0xe2ecf4;
  _psph(x,y,z,turn,.85*S,1.3,.52,1.1,8,0,.22*S,0,c,'snow',0,0,0,false,false);
  _psph(x,y,z,turn,.58*S,1.2,.48,1,7,.6*S,.14*S,.24*S,c2,'snow',0,0,0,false,false);
  _psph(x,y,z,turn,.48*S,1.1,.45,.95,7,-.56*S,.12*S,-.2*S,c,'snow',0,0,0,false,false);
 },
 icicles(x,y,z,turn,len){
  const L=len||3.2,n=Math.max(4,Math.round(L/.48)),c=0xd6eefc;
  for(let i=0;i<n;i++){
   const lx=-L/2+(i+.5)*(L/n),h=.36+((i*37)%5)*.14;
   _pcon(x,y,z,turn,.065,h,5,lx,-h/2,.08,c,'ice',Math.PI,0,0,false,false);
  }
 },
 antenna(x,y,z,turn,h,blink){
  const H=h||8.5,mt=0x586470,ac=0xd94f3a;
  _pbox(x,y,z,turn,.9,.35,.9,0,.175,0,0x485058,'concrete');
  _pcyl(x,y,z,turn,.06,.14,H,7,0,H/2,0,mt,'metal');
  for(const fy of [.55,.76,.92])_pbox(x,y,z,turn,1.8*(1.15-fy),.06,.06,0,H*fy,0,mt,'metal',0,fy*4,0,false,false);
  _pcyl(x,y,z,turn,.12,.12,.2,6,0,H+.1,0,ac,'',0,0,0,true,false);
  if(blink){
   const g=new THREE.SphereGeometry(.22,8,6),m=new THREE.Mesh(g,wmat(0xff3828,'',true));
   m.position.set(x,y+H+.22,z);animG.add(m);animItems.push({t:'blink',m,ph:x*.3+z*.2,sp:2.6});
  }
 },
 snowmobile(x,y,z,turn,col){
  const c=col||0xe04f3a,dk=0x262c32,st=0x606870;
  // Rear tread track + two front skis
  _pbox(x,y,z,turn,.78,.32,1.65,0,.22,-.45,dk,'asphalt');
  for(const sx of [-.42,.42]){
   _pbox(x,y,z,turn,.18,.06,1.25,sx,.04,1.0,st,'metal');
   _pbox(x,y,z,turn,.18,.06,.32,sx,.12,1.65,st,'metal',-.45,0,0);
   _pcyl(x,y,z,turn,.04,.04,.46,6,sx,.32,.92,dk,'metal',.2,0,0);
  }
  // Sculpted hood, seat, windshield and handlebars
  _pbox(x,y,z,turn,.88,.48,1.55,0,.62,.45,c,'metal');
  _pbox(x,y,z,turn,.76,.26,.95,0,.92,.72,_lt(c),'metal',.25,0,0);
  _pbox(x,y,z,turn,.66,.28,1.1,0,.68,-.65,dk,'plaster');
  _pbox(x,y,z,turn,.62,.4,.06,0,1.12,.52,0x8ad0f0,'',-.45,0,0,false,false);
  _pcyl(x,y,z,turn,.03,.03,.76,6,0,1.04,.22,dk,'metal',0,0,Math.PI/2);
 },
 neonSign(x,y,z,turn,idx,w,h){
  const id='n'+((idx|0)&3),W=w||2.8,H=h||1.35,fr=0x1d1a30;
  _pbox(x,y,z,turn,W+.18,H+.16,.12,0,0,.06,fr,'metal',0,0,0,false,false);
  _psign(x,y,z,turn,W,H,0,0,.135,id,false,0,true);
 },
 neonStrip(x,y,z,turn,len,col){
  _pbox(x,y,z,turn,len||4,.14,.1,0,0,.05,col||0x22e6ff,'',0,0,0,true,false);
 },
 hologram(x,y,z,col,h){
  const H=h||3.6,c=col||0x22e6ff;
  _pcyl(x,y,z,0,.78,.92,.24,8,0,.12,0,0x2a2844,'metal');
  _pcyl(x,y,z,0,.55,.55,.06,8,0,.25,0,c,'',0,0,0,true,false);
  // Translucent floating rotating wireframe-like holo prism in animG
  const g1=new THREE.ConeGeometry(.72,1.6,6),g2=new THREE.CylinderGeometry(.55,.55,.12,8);
  g2.translate(0,-1.05,0);const mg=mergeGeos([g1,g2]);g1.dispose();g2.dispose();
  const m=new THREE.Mesh(mg,_holoMat(c));m.position.set(x,y+H*.58,z);animG.add(m);
  animItems.push({t:'holo',m,y0:y+H*.58,ph:x+z});
 },
 jungleTree(x,y,z,turn,h){
  const H=h||9.5,tr=0x5c3e26,c1=0x38662c,c2=0x4c7e34,c3=0x2c5222;
  _pcyl(x,y,z,turn,.34,.56,H*.62,8,0,H*.31,0,tr,'planks');
  // Buttress roots flaring at the trunk base
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;_pbox(x,y,z,turn,.24,1.3,1.1,Math.sin(a)*.55,.5,Math.cos(a)*.55,_dk(tr),'planks',.38,a,0)}
  // Broad multi-tiered jungle canopy high overhead
  _psph(x,y,z,turn,H*.34,1.35,.55,1.3,9,0,H*.78,0,c1,'grass');
  _psph(x,y,z,turn,H*.26,1.2,.55,1.2,8,1.3,H*.72,.8,c2,'grass');
  _psph(x,y,z,turn,H*.25,1.2,.55,1.15,8,-1.2,H*.7,-.9,c3,'grass');
  _psph(x,y,z,turn,H*.22,1.15,.6,1.15,8,0,H*.94,0,c2,'grass');
 },
 vines(x,y,z,turn,w,h){
  const W=w||2.4,H=h||4.5,c1=0x3b6a2c,c2=0x4e8238,n=Math.max(3,Math.round(W/.55));
  for(let i=0;i<n;i++){
   const lx=-W/2+(i+.5)*(W/n),lh=H*(.55+((i*29)%5)*.11);
   _pbox(x,y,z,turn,.12,lh,.08,lx,-lh/2,.06,i%2?c1:c2,'grass',0,0,(i%2?1:-1)*.04,false,false);
   for(let k=0;k<3;k++)_pbox(x,y,z,turn,.32,.22,.09,lx+(k%2?-.14:.14),-lh*(.25+k*.28),.08,c2,'grass',0,0,(k%2?-.3:.3),false,false);
  }
 },
 roots(x,y,z,turn,s){
  const S=s||1,tr=0x63452c;
  for(let i=0;i<4;i++){const a=i*1.55+.2;_pcyl(x,y,z,turn,.08*S,.16*S,1.7*S,6,Math.cos(a)*.7*S,.14*S,Math.sin(a)*.7*S,tr,'planks',Math.PI/2-.18,a,0,false,false)}
 },
 mossyStone(x,y,z,turn,s){
  const S=s||1;
  _pbox(x,y,z,turn,1.5*S,.65*S,1.2*S,0,.32*S,0,0x7c7a70,'moss',0,.15,0,false,false);
  _psph(x,y,z,turn,.55*S,1.3,.45,1.1,7,0,.62*S,0,0x487634,'grass',0,0,0,false,false);
 },
 fern(x,y,z,turn,s){
  const S=s||1,c1=0x3f7830,c2=0x528e3c;
  for(let i=0;i<6;i++){const a=i*Math.PI/3;_pbox(x,y,z,turn,.24*S,.04,1.1*S,Math.sin(a)*.45*S,.28*S,Math.cos(a)*.45*S,i%2?c1:c2,'grass',-.35,a,0,false,false)}
 },
 tank(x,y,z,turn,r,h,col){
  const R=r||3.2,H=h||8,c=col||0xb8c0c6,dk=0x464e54,ac=0xd95a2b;
  _pcyl(x,y,z,turn,R,R,H-.9,14,0,(H-.9)/2,0,c,'metal');
  _psph(x,y,z,turn,R,1,.32,1,12,0,H-.9,0,_lt(c),'metal');
  for(const hy of [.25,H*.5,H-1.1])_pcyl(x,y,z,turn,R+.08,R+.08,.18,14,0,hy,0,dk,'metal');
  _pcyl(x,y,z,turn,R+.06,R+.06,.65,14,0,H*.72,0,ac,'metal');
  prop.ladder(x+Math.sin(turn)*(R+.04),y,z+Math.cos(turn)*(R+.04),turn,H-1);
 },
 gantry(x,y,z,turn,span,h,col){
  const W=span||12,H=h||7.5,c=col||0xd99628,dk=0x3a4046;
  for(const sx of [-W/2,W/2]){
   _pbox(x,y,z,turn,.5,H,.5,sx,H/2,0,c,'metal');
   _pbox(x,y,z,turn,.9,.35,.9,sx,.175,0,dk,'concrete');
  }
  _pbox(x,y,z,turn,W+.8,.7,.7,0,H-.2,0,c,'metal');
  _pbox(x,y,z,turn,W,.14,1.2,0,H+.22,0,dk,'metal');
  for(const sz2 of [-.55,.55])_pbox(x,y,z,turn,W,.06,.06,0,H+1.1,sz2,c,'metal',0,0,0,false,false);
 },
 chimney(x,y,z,h,smoke){
  const H=h||14,c=0x7c746c,ac=0xc84630;
  _pbox(x,y,z,0,2.2,2.2,2.2,0,1.1,0,0x52585e,'brick');
  _pcyl(x,y,z,0,.62,1.05,H-1.8,10,0,1.8+(H-1.8)/2,0,c,'brick');
  _pcyl(x,y,z,0,.74,.78,1.1,10,0,H-2.2,0,ac,'metal');
  _pcyl(x,y,z,0,.78,.68,.4,10,0,H-.1,0,0x34383c,'metal');
  if(smoke){
   for(let k=0;k<3;k++){
    const g=new THREE.SphereGeometry(.75+k*.28,7,5),m=new THREE.Mesh(g,_cloudMat(0xc8ccd0));
    m.position.set(x,y+H+.8+k*2.4,z);animG.add(m);
    animItems.push({t:'smoke',m,x0:x,y0:y+H+.4,z0:z,ph:k/3+(Math.abs(x+z)%7)*.1});
   }
  }
 },
 flareStack(x,y,z,h){
  const H=h||28,mt=0x485058,ac=0xd9562a;
  _pbox(x,y,z,0,2.8,1.2,2.8,0,.6,0,0x586066,'concrete');
  _pcyl(x,y,z,0,.38,.78,H,8,0,H/2,0,mt,'metal');
  for(let ky=4;ky<H-3;ky+=5)_pbox(x,y,z,0,1.8-ky/H*.7,.14,1.8-ky/H*.7,0,ky,0,ac,'metal',0,ky,0,false,false);
  _pcyl(x,y,z,0,.65,.42,1.1,8,0,H+.4,0,0x30363c,'metal');
  // Animated blazing orange/yellow flare flame visible across the entire map
  const g=new THREE.ConeGeometry(1.3,4.2,7),m=new THREE.Mesh(g,wmat(0xff7218,'',true));
  m.position.set(x,y+H+2.6,z);animG.add(m);
  animItems.push({t:'flame',m,y0:y+H+2.6,ph:x});
 },
 woodSupport(x,y,z,turn,w,h){
  const W=w||3.4,H=h||4.2,wd=0x78502e,dk=0x56381e;
  for(const sx of [-W/2+.16,W/2-.16]){
   _pbox(x,y,z,turn,.26,H,.26,sx,H/2,.12,wd,'planks',0,0,0,false,false);
   _pbox(x,y,z,turn,.2,.95,.2,sx*(.72),H-.55,.12,dk,'planks',0,0,sx>0?.72:-.72,false,false);
  }
  _pbox(x,y,z,turn,W+.3,.3,.3,0,H-.15,.12,dk,'planks',0,0,0,false,false);
 },
 mineCart(x,y,z,turn){
  const mt=0x525860,dk=0x2e3236,ore=0x8a5634;
  _pbox(x,y,z,turn,1.5,.12,1.0,0,.38,0,dk,'metal');
  _pbox(x,y,z,turn,1.65,.72,1.15,0,.78,0,mt,'metal');
  _pbox(x,y,z,turn,1.76,.1,1.24,0,1.14,0,_dk(mt),'metal');
  _psph(x,y,z,turn,.52,1.3,.55,.88,7,0,1.16,0,ore,'stone',0,0,0,false,false);
  for(const sx of [-.48,.48])for(const sz2 of [-.48,.48])_pcyl(x,y,z,turn,.22,.22,.08,8,sx,.22,sz2,dk,'metal',Math.PI/2,0,0);
  // Short track ties beneath
  for(let i=-2;i<=2;i++)_pbox(x,y,z,turn,.16,.04,1.32,i*.45,.02,0,0x66462a,'planks',0,0,0,false,false);
 },
 ropeBridge(x1,y,z1,x2,z2){
  const dx=x2-x1,dz=z2-z1,L=hyp(dx,dz);if(L<1)return;
  const mx=(x1+x2)/2,mz=(z1+z2)/2,turn=Math.atan2(dx,dz),wd=0x845c36,rp=0xc6a874;
  // Side posts + suspended rope handrails + wood plank decking visually dressing a bridge span
  for(const sz2 of [-L/2,0,L/2])for(const sx of [-1.45,1.45])_pcyl(mx,y,mz,turn,.08,.09,1.25,6,sx,.62,sz2,wd,'planks',0,0,0,false,false);
  for(const sx of [-1.45,1.45]){
   _pbox(mx,y,mz,turn,.06,.06,L,sx,1.15,0,rp,'plaster',0,0,0,false,false);
   _pbox(mx,y,mz,turn,.05,.05,L,sx,.62,0,rp,'plaster',0,0,0,false,false);
  }
  const n=Math.max(4,Math.floor(L/.65));
  for(let i=0;i<=n;i++){const lz=-L/2+i*(L/n);_pbox(mx,y,mz,turn,2.9,.05,.38,0,.025,lz,i%2?wd:_dk(wd),'planks',0,0,0,false,false)}
 },
 crater(x,y,z,r){
  const R=r||3.2,c1=0x787b80,c2=0x5a5d62;
  // Low raised ring of 10 rim segments around a darker sunken basin (<=0.26 m tall, no collision)
  _pcyl(x,y,z,0,R*.82,R*.82,.04,12,0,.02,0,c2,'sand',0,0,0,false,false);
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5;
   _psph(x,y,z,0,R*.24,1.2,.42,1.1,6,Math.sin(a)*R*.88,.08,Math.cos(a)*R*.88,i%2?c1:_lt(c1),'sand',0,a,0,false,false);
  }
 },
 lunarDome(x,y,z,turn,r){
  const R=r||3.2,w=0xdce0e6,dk=0x484e58,gl=0x4ad6ff;
  _pcyl(x,y,z,turn,R*1.04,R*1.08,.36,12,0,.18,0,dk,'metal');
  _psph(x,y,z,turn,R,1,.78,1,12,0,.32,0,w,'metal');
  // Airlock vestibule + glowing cyan viewport
  _pbox(x,y,z,turn,1.5,1.6,1.4,0,.85,R*.82,dk,'metal');
  _pbox(x,y,z,turn,.9,.7,.08,0,1.0,R*.82+.72,gl,'',0,0,0,true,false);
 },
 rover(x,y,z,turn){
  const gd=0xd8a832,w=0xdce0e6,dk=0x383d44;
  _pbox(x,y,z,turn,1.45,.32,2.4,0,.62,0,gd,'metal');
  _pbox(x,y,z,turn,1.1,.45,1.1,0,.95,-.35,w,'metal');
  for(const sx of [-.82,.82])for(const sz2 of [-.85,0,.85])_pcyl(x,y,z,turn,.3,.3,.2,9,sx,.3,sz2,dk,'asphalt',0,0,Math.PI/2);
  _pcyl(x,y,z,turn,.04,.04,1.1,6,.35,1.45,.55,w,'metal');
  _pbox(x,y,z,turn,.44,.26,.28,.35,1.98,.55,dk,'metal');
  _pcyl(x,y,z,turn,.45,.08,.16,10,-.3,1.45,-.65,w,'metal',.6,0,0);
 },
 solarPanel(x,y,z,turn,w){
  const W=w||2.8,bl=0x1f4888,fr=0xc2c8d0;
  _pcyl(x,y,z,turn,.09,.12,1.4,7,0,.7,0,fr,'metal');
  _pbox(x,y,z,turn,W,.08,1.55,0,1.45,0,fr,'metal',.48,0,0);
  _pbox(x,y,z,turn,W-.14,.09,1.4,0,1.47,0,bl,'metal',.48,0,0);
 },
 leakDrum(x,y,z,turn){
  const dk=0x38422c,oo=0xb6ff3a;
  _pcyl(x,y,z,turn,.34,.34,1.08,10,0,.34,0,dk,'metal',Math.PI/2,0,.22);
  _pcyl(x,y,z,turn,.36,.36,.06,10,.08,.34,-.24,0x242820,'metal',Math.PI/2,0,.22);
  _pcyl(x,y,z,turn,.75,.75,.04,10,.45,.02,.42,oo,'',0,0,0,true,false);
  _pcyl(x,y,z,turn,.45,.45,.04,8,.85,.02,.7,oo,'',0,0,0,true,false);
 },
 glowPool(x,y,z,r,col){
  const R=r||2.4,c=col||0xb6ff3a;
  _pcyl(x,y,z,0,R,R,.04,12,0,.03,0,c,'',0,0,0,true,false);
  _pcyl(x,y,z,0,R*.62,R*.62,.04,10,R*.52,.048,R*.28,c,'',0,0,0,true,false);
 },
 warnSign(x,y,z,turn,idx,post){
  const id='w'+((idx|0)&3),mt=0x464e54;
  if(post){
   _pcyl(x,y,z,turn,.05,.05,2.2,6,0,1.1,0,mt,'metal',0,0,0,false,false);
   _pbox(x,y,z,turn,1.5,.85,.06,0,2.1,.03,mt,'metal',0,0,0,false,false);
   _psign(x,y,z,turn,1.42,.78,0,2.1,.07,id);
  }else{
   _pbox(x,y,z,turn,1.7,.92,.06,0,0,.03,mt,'metal',0,0,0,false,false);
   _psign(x,y,z,turn,1.62,.86,0,0,.07,id);
  }
 },
 deadTree(x,y,z,turn,h){
  const H=h||5.2,bk=0x38342c;
  _pcyl(x,y,z,turn,.15,.34,H*.68,7,0,H*.34,0,bk,'planks',0,0,.06);
  _pcyl(x,y,z,turn,.06,.14,H*.42,6,.6,H*.68,.15,bk,'planks',.25,0,-.72);
  _pcyl(x,y,z,turn,.05,.12,H*.38,6,-.55,H*.62,-.2,bk,'planks',-.2,0,.68);
  _pcyl(x,y,z,turn,.04,.09,H*.3,5,.25,H*.84,-.45,bk,'planks',-.65,0,-.25);
 },
 buoy(x,y,z,turn,col){
  const c=col||0xff5a4a,w=0xf2f2ee;
  _pcyl(x,y,z,turn,.65,.52,.9,10,0,.45,0,c,'metal');
  _pcyl(x,y,z,turn,.67,.67,.22,10,0,.65,0,w,'metal');
  _pcon(x,y,z,turn,.46,1.1,8,0,1.4,0,c,'metal');
  _pcyl(x,y,z,turn,.12,.12,.22,6,0,2.05,0,0xffd24a,'',0,0,0,true,false);
 },
 railing(x,y,z,turn,len,col){
  const L=len||6,c=col||0xd8dce0,n=Math.max(2,Math.round(L/2)+1);
  for(let i=0;i<n;i++)_pcyl(x,y,z,turn,.04,.04,1.05,6,-L/2+i*(L/(n-1)),.525,0,c,'metal',0,0,0,false,false);
  _pbox(x,y,z,turn,L,.06,.06,0,1.02,0,c,'metal',0,0,0,false,false);
  _pbox(x,y,z,turn,L,.045,.045,0,.52,0,c,'metal',0,0,0,false,false);
 },
 ropeCoil(x,y,z,turn){
  const rp=0xcbb07e,ir=0x30363c;
  // Mooring bollard + coiled dock rope
  _pcyl(x,y,z,turn,.22,.26,.65,8,0,.325,0,ir,'metal');
  _pcyl(x,y,z,turn,.32,.26,.12,8,0,.68,0,ir,'metal');
  for(let i=0;i<3;i++)_pcyl(x,y,z,turn,.42-i*.05,.44-i*.05,.12,10,.62,.06+i*.11,.2,rp,'planks',0,0,0,false,false);
 },
 netting(x,y,z,turn,w,h){
  const W=w||2.8,H=h||2.2,rp=0x7c8e6a;
  for(let i=0;i<=4;i++)_pbox(x,y,z,turn,.05,H,.04,-W/2+i*(W/4),H/2,.08,rp,'plaster',0,0,.16,false,false);
  for(let j=0;j<=3;j++)_pbox(x,y,z,turn,W,.05,.04,0,j*(H/3)+.1,.08,rp,'plaster',0,0,0,false,false);
 },
 basaltCols(x,y,z,turn,s){
  const S=s||1,c1=0x3a3432,c2=0x4a423e,c3=0x282422;
  const pts=[[0,0,1.8],[.55,.22,1.25],[-.5,.3,1.45],[.22,-.52,.95],[-.46,-.38,.78]];
  pts.forEach(([lx,lz,h],i)=>_pcyl(x,y,z,turn,.34*S,.36*S,h*S,6,lx*S,h*S/2,lz*S,i%3===0?c1:i%3===1?c2:c3,'basalt'));
 },
 lavaCrack(x,y,z,turn,len){
  const L=len||4.5,gl=0xff5214,cr=0xffb42a;
  _pbox(x,y,z,turn,L,.04,.46,0,.03,0,gl,'',0,0,0,true,false);
  _pbox(x,y,z,turn,L*.75,.04,.18,0,.052,0,cr,'',0,0,0,true,false);
  _pbox(x,y,z,turn,L*.45,.04,.32,L*.22,.038,.48,gl,'',0,.55,0,true,false);
 },
 container(x,y,z,turn,w,h,d,col){
  const W=w||3,H=h||2.6,D=d||8,c=col||0xd95830,dk=_dk(c),lt=_lt(c),st=0x343a40;
  _pbox(x,y,z,turn,W-.06,H-.08,D-.06,0,H/2,0,c,'corrugated');
  // Steel frame rails & corner castings
  for(const sx of [-W/2+.08,W/2-.08])for(const sy of [.08,H-.08])_pbox(x,y,z,turn,.16,.16,D,sx,sy,0,dk,'metal');
  for(const sz2 of [-D/2+.08,D/2-.08])for(const sx of [-W/2+.08,W/2-.08])_pbox(x,y,z,turn,.18,H,.18,sx,H/2,sz2,dk,'metal');
  // Double end doors with vertical locking bars
  for(const sz2 of [-D/2+.03,D/2-.03]){
   _pbox(x,y,z,turn,W*.42,H-.32,.07,-W*.23,H/2,sz2,lt,'metal',0,0,0,false,false);
   _pbox(x,y,z,turn,W*.42,H-.32,.07,W*.23,H/2,sz2,lt,'metal',0,0,0,false,false);
   for(const bx of [-W*.1,W*.1])_pbox(x,y,z,turn,.05,H-.36,.1,bx,H/2,sz2,st,'metal',0,0,0,false,false);
  }
 },
 banner(x,y,z,turn,w,h,col){
  const W=w||2.2,H=h||5.6,c=col||0xc84630,ac=0xf0c248,wd=0x5c3e26;
  _pcyl(x,y,z,turn,.06,.06,W+.5,6,0,0,.14,wd,'planks',0,0,Math.PI/2,false,false);
  _pbox(x,y,z,turn,W,H*.78,.05,0,-H*.39,.14,c,'plaster',0,0,0,false,false);
  _pbox(x,y,z,turn,W*.3,H*.65,.06,0,-H*.38,.15,ac,'plaster',0,0,0,false,false);
  _pcon(x,y,z,turn,W*.5,H*.24,4,0,-H*.9,.14,c,'plaster',Math.PI,Math.PI/4,0,false,false);
 },
 beacon(x,y,z,col){
  const c=col||0xffaa2a,dk=0x343a40;
  _pcyl(x,y,z,0,1.2,1.5,.7,8,0,.35,0,dk,'metal');
  for(let i=0;i<4;i++){const a=i*Math.PI/2;_pbox(x,y,z,0,.22,2.4,.22,Math.sin(a)*.9,1.8,Math.cos(a)*.9,dk,'metal')}
  _pcyl(x,y,z,0,1.3,1.2,.3,8,0,3.1,0,dk,'metal');
  const g=new THREE.SphereGeometry(.78,10,8),m=new THREE.Mesh(g,wmat(c,'',true));
  m.position.set(x,y+1.8,z);animG.add(m);
  const g2=new THREE.CylinderGeometry(1.5,1.5,.28,12,1,true),m2=new THREE.Mesh(g2,_holoMat(c));
  m2.position.set(x,y+1.8,z);animG.add(m2);
  animItems.push({t:'beacon',m,m2,ph:x});
 },
 porch(x,y,z,turn,w,col){
  const W=w||5.2,wd=col||0x7c5432,rf=0x9c4a32;
  for(const sx of [-W/2+.2,W/2-.2])_pbox(x,y,z,turn,.18,2.9,.18,sx,1.45,1.4,wd,'planks');
  _pbox(x,y,z,turn,W+.3,.14,1.8,0,3.05,.82,rf,'roof',.24,0,0);
  _pbox(x,y,z,turn,W,.14,1.65,0,.07,.82,_lt(wd),'planks',0,0,0,false,false);
 },
 garden(x,y,z,turn,w,d){
  const W=w||3.6,D=d||2.2,wd=0x6e4a2c,dt=0x523c28,fl=[0xe85a4a,0xf2c83a,0x78a8f0,0xe888c0];
  _pbox(x,y,z,turn,W,.28,D,0,.14,0,wd,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,W-.26,.22,D-.26,0,.18,0,dt,'sand',0,0,0,false,false);
  for(let i=0;i<5;i++){
   const lx=-W*.36+i*(W*.72/4);
   _psph(x,y,z,turn,.26,1.1,.8,1,6,lx,.42,(i%2?-.28:.28),0x467834,'grass',0,0,0,false,false);
   _psph(x,y,z,turn,.12,1,1,1,5,lx,.62,(i%2?-.28:.28),fl[i&3],'plaster',0,0,0,false,false);
  }
 },
 picketFence(x,y,z,turn,len,col){
  const L=len||6,c=col||0xece6d8,n=Math.max(4,Math.round(L/.48));
  for(const ry of [.26,.78])_pbox(x,y,z,turn,L,.07,.06,0,ry,0,c,'planks',0,0,0,false,false);
  for(let i=0;i<=n;i++)_pbox(x,y,z,turn,.12,1.06,.05,-L/2+i*(L/n),.53,.04,c,'planks',0,0,0,false,false);
 },
 silo(x,y,z,r,h,col){
  const R=r||3,H=h||17,c=col||0xe8e2d2,dk=0x6c7276;
  _pcyl(x,y,z,0,R,R,H-2.2,14,0,(H-2.2)/2,0,c,'corrugated');
  _psph(x,y,z,0,R,1,.75,1,12,0,H-2.2,0,dk,'metal');
  for(let hy=2;hy<H-2;hy+=3.2)_pcyl(x,y,z,0,R+.08,R+.08,.12,14,0,hy,0,dk,'metal');
  _pcyl(x,y,z,0,.38,.38,H-3.4,8,R+.16,(H-3.4)/2,0,dk,'metal');
 },
 hayBale(x,y,z,turn,w,h,d){
  const W=w||3,H=h||1.6,D=d||3,c=0xdcb848,bd=0x9c7634;
  _pcyl(x,y,z,turn,H*.5,H*.5,W*.96,12,0,H*.5,0,c,'sand',0,0,Math.PI/2);
  for(const sx of [-W*.3,W*.3])_pcyl(x,y,z,turn,H*.515,H*.515,.08,12,sx,H*.5,0,bd,'plaster',0,0,Math.PI/2);
  if(D>2.4)_pcyl(x,y,z,turn,H*.48,H*.48,W*.92,12,0,H*.48,D*.32,_dk(c),'sand',0,0,Math.PI/2);
 },
 tractor(x,y,z,turn,col){
  const c=col||0xc83e2a,dk=0x262a2e,wh=0x22262a,rm=0xe8c43a;
  _pbox(x,y,z,turn,1.3,.9,2.8,0,1.05,.2,c,'metal');
  _pbox(x,y,z,turn,1.45,1.3,1.25,0,1.9,-.55,_dk(c),'metal');
  _pbox(x,y,z,turn,1.3,.65,1.1,0,2.05,-.55,0x8ac4e0,'',0,0,0,false,false);
  _pcyl(x,y,z,turn,.08,.08,1.2,6,.52,1.95,.95,dk,'metal');
  // Big rear tires + smaller front tires
  for(const sx of [-.86,.86]){
   _pcyl(x,y,z,turn,.74,.74,.38,12,sx,.74,-.65,wh,'asphalt',0,0,Math.PI/2);
   _pcyl(x,y,z,turn,.36,.36,.42,8,sx,.74,-.65,rm,'metal',0,0,Math.PI/2);
   _pcyl(x,y,z,turn,.42,.42,.26,10,sx,.42,1.1,wh,'asphalt',0,0,Math.PI/2);
   _pcyl(x,y,z,turn,.2,.2,.28,8,sx,.42,1.1,rm,'metal',0,0,Math.PI/2);
  }
 },
 windmill(x,y,z,turn,h){
  const H=h||19,st=0x828a90,ac=0xc84830,wd=0x9c7244;
  // Tapered lattice tower
  for(const [sx,sz2] of [[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])_pcyl(x,y,z,turn,.12,.22,H,6,sx*.6,H/2,sz2*.6,st,'metal',sz2*.045,0,-sx*.045);
  for(let ly=3;ly<H-1;ly+=3.5){const w=2.5*(1-ly/H*.62);_pbox(x,y,z,turn,w,.14,w,0,ly,0,st,'metal',0,0,0,false,false)}
  _pbox(x,y,z,turn,1.4,1.4,2.2,0,H+.4,0,ac,'metal');
  // Rotating 4-blade sail wheel in animG
  const parts=[];
  const hub=new THREE.CylinderGeometry(.35,.35,.6,8);hub.rotateX(Math.PI/2);parts.push(hub);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,sp=new THREE.BoxGeometry(.22,6.4,.12);sp.translate(0,3.2,0);sp.rotateZ(a);parts.push(sp);
   const sail=new THREE.BoxGeometry(1.15,4.8,.08);sail.translate(.56,3.6,.06);sail.rotateZ(a);parts.push(sail);
  }
  const mg=mergeGeos(parts);for(const p of parts)p.dispose();
  const m=new THREE.Mesh(mg,wmat(wd,'planks'));
  m.position.set(x+Math.sin(turn)*1.25,y+H+.4,z+Math.cos(turn)*1.25);m.rotation.y=turn;
  animG.add(m);animItems.push({t:'spin',m,sp:.75});
 },
 digger(x,y,z,turn){
  const yl=0xe6a824,dk=0x2a2e32,st=0x586066;
  // Heavy treads + rotating body + cab + articulated boom + scoop bucket
  for(const sx of [-1.25,1.25])_pbox(x,y,z,turn,.65,.62,3.8,sx,.31,0,dk,'asphalt');
  _pbox(x,y,z,turn,2.4,1.15,2.9,0,1.2,-.2,yl,'metal');
  _pbox(x,y,z,turn,1.15,1.2,1.4,-.65,2.25,.25,dk,'metal');
  _pbox(x,y,z,turn,1.02,.72,1.25,-.65,2.35,.28,0x82bcd8,'',0,0,0,false,false);
  _pbox(x,y,z,turn,.42,3.8,.48,.4,2.8,1.5,yl,'metal',.58,0,0);
  _pbox(x,y,z,turn,.34,2.8,.4,.4,2.6,3.55,_dk(yl),'metal',-.45,0,0);
  _pbox(x,y,z,turn,1.35,.85,1.05,.4,1.05,4.25,st,'metal',.35,0,0);
 },
 conveyor(x,y,z,turn,len,rise){
  const L=len||18,R=rise||7,ang=Math.atan2(R,L),sl=hyp(L,R),st=0x606870,bt=0x2a2e32;
  _pbox(x,y,z,turn,1.8,.32,sl,0,R/2+.8,0,st,'metal',-ang,0,0);
  _pbox(x,y,z,turn,1.4,.14,sl,0,R/2+.98,0,bt,'asphalt',-ang,0,0);
  for(const t of [-.35,0,.35]){const hy=R*(.5+t)+.8;_pbox(x,y,z,turn,1.9,hy,.24,0,hy/2,t*L,st,'metal',0,0,0,false,false)}
  // Hopper at bottom end
  _pcon(x,y,z,turn,1.8,1.6,4,0,1.2,-L/2,0xc8742a,'metal',Math.PI,Math.PI/4,0);
 },
 gravelHeap(x,y,z,r,h,col){
  const R=r||4.5,H=h||2.8,c=col||0xb4a486;
  _pcon(x,y,z,0,R,H,9,0,H/2,0,c,'sand');
  _pcon(x,y,z,0,R*.65,H*.72,8,R*.42,H*.36,R*.24,_dk(c),'sand');
 },
 satDish(x,y,z,turn,r){
  const R=r||2.4,w=0xdce2e8,dk=0x464e56;
  _pcyl(x,y,z,turn,.24,.38,1.8,8,0,.9,0,dk,'metal');
  _pcyl(x,y,z,turn,R,R*.18,R*.42,12,0,2.2,0,w,'metal',.55,0,0);
  _pcyl(x,y,z,turn,.06,.06,R*.9,6,0,2.5,R*.38,dk,'metal',.55,0,0);
  _psph(x,y,z,turn,.22,1,1,1,7,0,2.85,R*.66,0xff6a2a,'metal',0,0,0,true,false);
 },
 logPile(x,y,z,turn){
  const bk=0x68482e,ct=0xc8aa7e;
  const rows=[[3,0],[2,.42],[1,.84]];
  for(const [n,ry] of rows)for(let i=0;i<n;i++){
   const lz=(i-(n-1)/2)*.52;
   _pcyl(x,y,z,turn,.24,.25,3.2,8,0,.24+ry,lz,i%2?bk:_dk(bk),'planks',0,0,Math.PI/2);
   _pcyl(x,y,z,turn,.22,.22,.04,8,1.62,.24+ry,lz,ct,'plaster',0,0,Math.PI/2,false,false);
   _pcyl(x,y,z,turn,.22,.22,.04,8,-1.62,.24+ry,lz,ct,'plaster',0,0,Math.PI/2,false,false);
  }
 },
 campfire(x,y,z){
  const st=0x7c7872,wd=0x583a24;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;_psph(x,y,z,0,.22,1.2,.75,1,6,Math.sin(a)*.85,.12,Math.cos(a)*.85,i%2?st:_dk(st),'stone',0,a,0,false,false)}
  for(let i=0;i<3;i++)_pcyl(x,y,z,i*1.05,.09,.1,1.3,6,0,.2,0,wd,'planks',.3,0,Math.PI/2,false,false);
  _pcyl(x,y,z,0,.48,.52,.1,8,0,.06,0,0xff4812,'',0,0,0,true,false);
  const g=new THREE.ConeGeometry(.38,1.05,6),m=new THREE.Mesh(g,wmat(0xff921e,'',true));
  m.position.set(x,y+.58,z);animG.add(m);animItems.push({t:'flame',m,y0:y+.58,ph:x+z});
 },
 brokenColumn(x,y,z,turn,h){
  const H=h||5.2,st=0xc8bea8,dk=0xa89e8a;
  _pbox(x,y,z,turn,1.5,.42,1.5,0,.21,0,dk,'stone');
  _pcyl(x,y,z,turn,.52,.58,H-.4,10,0,.4+(H-.4)/2,0,st,'stone');
  _pcyl(x,y,z,turn,.46,.52,.55,10,0,H+.1,0,_dk(st),'stone',.28,0,.18);
  // Fallen drum beside base
  _pcyl(x,y,z,turn,.46,.48,1.15,10,1.45,.46,.55,st,'stone',Math.PI/2,.4,0);
 },
 statue(x,y,z,turn){
  const st=0xb6ae9c,dk=0x8e8676;
  _pbox(x,y,z,turn,2.2,.6,2.2,0,.3,0,dk,'stone');
  _pbox(x,y,z,turn,1.6,1.4,1.6,0,1.3,0,st,'stone');
  // Stylized weathered guardian torso, head & spear
  _pbox(x,y,z,turn,1.15,1.8,.75,0,2.9,0,st,'moss');
  _psph(x,y,z,turn,.44,1,1.15,1,8,0,4.25,0,_lt(st),'stone');
  _pbox(x,y,z,turn,1.65,.34,.5,0,3.45,0,dk,'stone');
  _pcyl(x,y,z,turn,.07,.08,3.4,6,.95,3.4,.12,dk,'stone');
 },
 /* ---- Interior furniture (no collision, tucked in corners) ---- */
 table(x,y,z,turn){
  const wd=0x7c5432,dk=0x5c3c22;
  _pbox(x,y,z,turn,1.5,.09,.9,0,.78,0,wd,'planks',0,0,0,false,false);
  for(const sx of [-.64,.64])for(const sz2 of [-.34,.34])_pbox(x,y,z,turn,.09,.74,.09,sx,.37,sz2,dk,'planks',0,0,0,false,false);
  // Two tucked chairs
  for(const sz2 of [-.62,.62]){
   _pbox(x,y,z,turn,.44,.07,.44,0,.46,sz2,dk,'planks',0,0,0,false,false);
   _pbox(x,y,z,turn,.44,.48,.07,0,.72,sz2+(sz2>0?.2:-.2),wd,'planks',0,0,0,false,false);
  }
 },
 shelves(x,y,z,turn,col){
  const c=col||0x6e4e32,bx=0xb48650;
  for(const sx of [-.72,.72])_pbox(x,y,z,turn,.09,2.1,.46,sx,1.05,0,c,'planks',0,0,0,false,false);
  for(const sy of [.32,.95,1.55,2.06])_pbox(x,y,z,turn,1.52,.07,.46,0,sy,0,c,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,.42,.36,.34,-.34,1.16,0,bx,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,.36,.3,.32,.32,1.74,0,0x4a7a8a,'metal',0,0,0,false,false);
 },
 bed(x,y,z,turn,col){
  const wd=0x6e4a2c,bl=col||0x48708a,pl=0xf0ece2;
  _pbox(x,y,z,turn,1.15,.32,2.1,0,.22,0,wd,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,1.15,.95,.1,0,.48,-1.0,wd,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,1.04,.22,1.94,0,.48,0,pl,'plaster',0,0,0,false,false);
  _pbox(x,y,z,turn,1.06,.16,1.3,0,.54,.32,bl,'plaster',0,0,0,false,false);
  _pbox(x,y,z,turn,.76,.14,.38,0,.64,-.68,0xffffff,'plaster',0,0,0,false,false);
 },
 rug(x,y,z,turn,w,d,col){
  const W=w||3.2,D=d||2.4,c=col||0x9c3e32;
  _pbox(x,y,z,turn,W,.03,D,0,.032,0,c,'plaster',0,0,0,false,false);
  _pbox(x,y,z,turn,W-.45,.03,D-.45,0,.048,0,0xdca642,'plaster',0,0,0,false,false);
  _pbox(x,y,z,turn,W-.9,.03,D-.9,0,.064,0,_dk(c),'plaster',0,0,0,false,false);
 },
 /* ---- Blacksite military props ---- */
 bunk(x,y,z,turn){
  const mt=0x485058,bl=0x3f5e4a,pl=0xe8ece8;
  for(const sx of [-.52,.52])for(const sz2 of [-.98,.98])_pbox(x,y,z,turn,.08,2.1,.08,sx,1.05,sz2,mt,'metal',0,0,0,false,false);
  for(const by of [.48,1.52]){
   _pbox(x,y,z,turn,1.08,.12,2.0,0,by,0,mt,'metal',0,0,0,false,false);
   _pbox(x,y,z,turn,.96,.18,1.86,0,by+.14,0,bl,'plaster',0,0,0,false,false);
   _pbox(x,y,z,turn,.72,.12,.34,0,by+.26,-.68,pl,'plaster',0,0,0,false,false);
  }
 },
 carLift(x,y,z,turn){
  const rd=0xc83e2a,dk=0x32383e;
  for(const sx of [-1.85,1.85]){
   _pbox(x,y,z,turn,.32,3.6,.34,sx,1.8,0,rd,'metal');
   _pbox(x,y,z,turn,.6,.14,.6,sx,.07,0,dk,'metal');
   _pbox(x,y,z,turn,.9,.12,1.6,sx*.68,.45,0,dk,'metal',0,0,0,false,false);
  }
  _pbox(x,y,z,turn,4.0,.24,.28,0,3.6,0,rd,'metal');
 },
 toolBench(x,y,z,turn){
  const rd=0xc43828,mt=0x606870,dk=0x2c3034;
  _pbox(x,y,z,turn,2.2,.95,.75,0,.475,0,rd,'metal',0,0,0,false,false);
  _pbox(x,y,z,turn,2.3,.09,.82,0,.98,0,mt,'metal',0,0,0,false,false);
  for(const dy of [.28,.54,.78])_pbox(x,y,z,turn,1.9,.05,.06,0,dy,.39,dk,'metal',0,0,0,false,false);
  _pbox(x,y,z,turn,.85,.65,.42,-.5,1.35,-.12,rd,'metal',0,0,0,false,false);
 },
 coldRack(x,y,z,turn,w,h,d){
  const W=w||2,H=h||3,D=d||9,mt=0x52606c,cr1=0xb8c8d4,cr2=0x8298a8;
  for(const sx of [-W/2+.1,W/2-.1])for(let lz=-D/2+.2;lz<=D/2-.1;lz+=D/3)_pbox(x,y,z,turn,.14,H,.14,sx,H/2,lz,mt,'metal');
  for(const sy of [.22,H*.5,H-.14])_pbox(x,y,z,turn,W,.1,D,0,sy,0,mt,'metal');
  for(let i=0;i<5;i++){
   const lz=-D*.38+i*(D*.76/4);
   _pbox(x,y,z,turn,W*.78,H*.36,1.25,0,.3+H*.18,lz,i%2?cr1:cr2,'ice');
   _pbox(x,y,z,turn,W*.72,H*.34,1.15,0,H*.5+H*.18,lz,i%2?cr2:cr1,'metal');
  }
 },
 helicopter(x,y,z,turn){
  const ol=0x465448,dk=0x262c30,gl=0x66a8c8,ac=0xd99e28;
  // Twin landing skids
  for(const sx of [-1.2,1.2]){
   _pcyl(x,y,z,turn,.08,.08,5.6,6,sx,.12,.2,dk,'metal',Math.PI/2,0,0);
   for(const sz2 of [-1.2,1.4])_pbox(x,y,z,turn,.12,.9,.12,sx*.85,.56,sz2,dk,'metal',0,0,sx>0?.32:-.32);
  }
  // Armored fuselage + sloped cockpit nose + twin engine nacelles
  _pbox(x,y,z,turn,2.5,2.0,5.2,0,1.95,.2,ol,'metal');
  _pbox(x,y,z,turn,2.2,1.45,1.8,0,1.72,3.4,ol,'metal',.22,0,0);
  _pbox(x,y,z,turn,1.9,.85,1.1,0,2.2,3.35,gl,'',.48,0,0,false,false);
  _pbox(x,y,z,turn,2.6,.22,5.3,0,1.25,.2,ac,'metal');
  // Tail boom + vertical fin + tail rotor
  _pbox(x,y,z,turn,.78,.85,5.8,0,2.15,-5.1,ol,'metal');
  _pbox(x,y,z,turn,.24,2.1,1.3,0,2.9,-7.6,_dk(ol),'metal',-.24,0,0);
  _pcyl(x,y,z,turn,.78,.78,.08,8,.28,3.2,-7.6,dk,'metal',0,0,Math.PI/2);
  // Rotor mast + 4 wide rotor blades (slow idle rotation in animG)
  _pcyl(x,y,z,turn,.22,.26,.9,8,0,3.3,.4,dk,'metal');
  const parts=[];
  for(let i=0;i<2;i++){const b=new THREE.BoxGeometry(10.8,.08,.44);b.rotateY(i*Math.PI/2);parts.push(b)}
  const mg=mergeGeos(parts);for(const p of parts)p.dispose();
  const m=new THREE.Mesh(mg,wmat(dk,'metal'));m.position.set(x+Math.sin(turn)*.4,y+3.72,z+Math.cos(turn)*.4);
  animG.add(m);animItems.push({t:'rotor',m,sp:1.4});
 },
 barrier(x,y,z,turn,len){
  const L=len||4.2,c1=0xd9422a,c2=0xf2f0e8,dk=0x383e44;
  _pbox(x,y,z,turn,.75,1.25,.75,-L/2,0.625,0,c1,'metal');
  _pbox(x,y,z,turn,.85,.35,.85,-L/2,.175,0,dk,'concrete');
  // Raised striped gate arm (tilted up 45 deg so lanes stay wide open!)
  const segs=4,sw=L/segs;
  for(let i=0;i<segs;i++)_pbox(x,y,z,turn,sw-.02,.14,.1,-L/2+.4+i*sw*.7,1.25+i*sw*.7,0,i%2?c2:c1,'metal',0,0,.78);
 },
 floodlight(x,y,z,turn,h){
  const H=h||5.8,dk=0x363c42;
  _pcyl(x,y,z,turn,.1,.14,H,7,0,H/2,0,dk,'metal');
  _pbox(x,y,z,turn,1.5,.16,.16,0,H,0,dk,'metal');
  for(const sx of [-.48,.48]){
   _pbox(x,y,z,turn,.52,.36,.28,sx,H-.05,.18,dk,'metal',.35,0,0);
   _pbox(x,y,z,turn,.44,.28,.06,sx,H-.07,.33,0xfff6d8,'',.35,0,0,true,false);
  }
 },
 reactorCore(x,y,z){
  const dk=0x343c44,st=0x606c76,gl=0x38d8ff,am=0xffa828;
  // Base pedestal + heavy steel containment cage framing the 8x9x8 core
  _pcyl(x,y,z,0,3.8,4.0,1.2,12,0,.6,0,dk,'metal');
  _pcyl(x,y,z,0,2.5,2.5,7.4,14,0,4.8,0,gl,'',0,0,0,true,false);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;_pbox(x,y,z,0,.55,8.2,.65,Math.sin(a)*3.4,4.5,Math.cos(a)*3.4,st,'metal',0,a,0)}
  _pcyl(x,y,z,0,3.6,3.8,1.0,12,0,8.7,0,dk,'metal');
  _pcyl(x,y,z,0,2.2,2.5,2.0,10,0,10.0,0,am,'metal');
  // Four radial overhead coolant pipes connecting the reactor core to the perimeter catwalks
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+Math.PI/4;
   _pcyl(x,y,z,a,.42,.42,14,8,0,8.2,9.5,st,'metal',Math.PI/2,0,0);
   _pcyl(x,y,z,a,.52,.52,.25,8,0,8.2,6.5,am,'metal',Math.PI/2,0,0);
  }
  // Pulsing energy rings in animG
  const g=new THREE.CylinderGeometry(3.05,3.05,.38,16,1,true);
  const m=new THREE.Mesh(g,_holoMat(gl));m.position.set(x,y+4.6,z);animG.add(m);
  animItems.push({t:'holo',m,y0:y+4.6,ph:0});
 },
 truck(x,y,z,turn,col){
  const c=col||0x4c6250,cab=0xd98a2a,dk=0x262a2e,st=0x586066;
  // Chassis + 6 wheels + cargo bed with ribs + cab with windshield (fits exact 3 x 3 x 8 solid)
  _pbox(x,y,z,turn,2.7,.55,7.8,0,.68,0,dk,'metal');
  for(const sx of [-1.28,1.28])for(const sz2 of [-2.8,.8,2.5]){
   _pcyl(x,y,z,turn,.46,.46,.34,10,sx,.46,sz2,dk,'asphalt',0,0,Math.PI/2);
   _pcyl(x,y,z,turn,.22,.22,.36,8,sx,.46,sz2,st,'metal',0,0,Math.PI/2);
  }
  _pbox(x,y,z,turn,2.9,1.95,5.4,0,1.95,1.1,c,'corrugated');
  _pbox(x,y,z,turn,2.94,.16,5.46,0,2.96,1.1,_dk(c),'metal');
  _pbox(x,y,z,turn,2.55,1.42,1.8,0,1.7,-2.95,cab,'metal');
  _pbox(x,y,z,turn,2.15,.62,.1,0,1.95,-3.84,0x82bcd8,'',0,0,0,false,false);
  for(const sx of [-.86,.86])_pbox(x,y,z,turn,.34,.22,.08,sx,1.15,-3.86,0xffe8a0,'',0,0,0,true,false);
 },
 extractZone(x,y,z,skipCenter){
  const gr=0x3aff8a,yl=0xf2c12e,dk=0x343a40;
  // Flat painted octagonal border + center pad markings (height <= 0.04 m, keeps center 5 m completely clear)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   _pbox(x,y,z,a,2.6,.035,.32,0,.02,5.0,i%2?gr:yl,'',0,0,0,true,false);
  }
  if(!skipCenter)_psign(x,y,z,0,3.6,3.6,0,.04,0,'e0',false,0,true,-Math.PI/2);
  // 4 corner glowing beacon posts just outside the 5.2 m hold circle
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+Math.PI/4,px=x+Math.sin(a)*5.5,pz=z+Math.cos(a)*5.5;
   _pcyl(px,y,pz,0,.1,.14,1.6,6,0,.8,0,dk,'metal',0,0,0,false,false);
   const g=new THREE.SphereGeometry(.2,7,6),m=new THREE.Mesh(g,wmat(gr,'',true));
   m.position.set(px,y+1.72,pz);animG.add(m);
   animItems.push({t:'blink',m,ph:i*1.5,sp:3.2});
  }
 },
};

/* ---- Wall and roof detail helpers (<= 0.15 m proud, no collision) ---- */
const wallDetail={
 baseTrim(x,y,z,turn,len,col,surf){
  const c=col||pc(1),sf=surf||'stone';
  _pbox(x,y,z,turn,len,.44,.12,0,.22,.06,c,sf,0,0,0,false,false);
  _pbox(x,y,z,turn,len,.08,.14,0,.46,.07,_lt(c),sf,0,0,0,false,false);
 },
 topEdge(x,y,z,turn,len,col,surf){
  const c=col||pc(3),sf=surf||'stone';
  _pbox(x,y,z,turn,len,.28,.14,0,0,.07,c,sf,0,0,0,false,false);
  _pbox(x,y,z,turn,len,.1,.1,0,-.19,.05,_dk(c),sf,0,0,0,false,false);
 },
 winFrame(x,y,z,turn,w,h,col){
  const W=w||1.5,H=h||1.8,fr=col||0x6e5a46,gl=0x1e2832;
  _pbox(x,y,z,turn,W-.14,H-.14,.05,0,0,.025,gl,'',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.22,.12,.14,0,H/2+.04,.07,fr,'stone',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.26,.12,.15,0,-H/2-.04,.075,fr,'stone',0,0,0,false,false);
  for(const sx of [-W/2+.04,W/2-.04])_pbox(x,y,z,turn,.1,H,.1,sx,0,.05,fr,'stone',0,0,0,false,false);
  _pbox(x,y,z,turn,.06,H-.14,.07,0,0,.04,fr,'planks',0,0,0,false,false);
  _pbox(x,y,z,turn,W-.14,.06,.07,0,.1,.04,fr,'planks',0,0,0,false,false);
 },
 doorFrame(x,y,z,turn,w,h,col){
  const W=w||1.8,H=h||2.8,fr=col||pc(1);
  _pbox(x,y,z,turn,W-.26,H-.16,.05,0,H/2,.025,0x22201e,'',0,0,0,false,false);
  for(const sx of [-W/2+.08,W/2-.08])_pbox(x,y,z,turn,.18,H,.14,sx,H/2,.07,fr,'stone',0,0,0,false,false);
  _pbox(x,y,z,turn,W+.24,.24,.15,0,H+.06,.075,_lt(fr),'stone',0,0,0,false,false);
 },
 pillar(x,y,z,turn,h,col,surf){
  const H=h||9,c=col||pc(1),sf=surf||'stone';
  _pbox(x,y,z,turn,.52,H,.12,0,H/2,.06,c,sf,0,0,0,false,false);
  _pbox(x,y,z,turn,.66,.55,.15,0,.275,.075,_dk(c),sf,0,0,0,false,false);
  _pbox(x,y,z,turn,.68,.38,.15,0,H-.19,.075,_lt(c),sf,0,0,0,false,false);
 },
 brickPatch(x,y,z,turn,w,h){
  const W=w||1.8,H=h||1.2,br=0xa8583e;
  _pbox(x,y,z,turn,W,H*.56,.04,0,0,.02,br,'brick',0,0,0,false,false);
  _pbox(x,y,z,turn,W*.65,H*.34,.045,-W*.12,H*.36,.022,_dk(br),'brick',0,0,0,false,false);
  _pbox(x,y,z,turn,W*.58,H*.3,.042,W*.15,-H*.35,.021,br,'brick',0,0,0,false,false);
 },
};

/* ---- Beyond the walls: low-poly skyline silhouettes, weather and drifting clouds ---- */
function buildSkyline(theme,half){
 const r=srng(half*13+theme.length*97+5);
 const rim=half+12,far=half+72;
 // Push large skyline shapes past half + 5 + radius so none clip through the perimeter wall.
 const out=(x,z,fr)=>{const lim=half+5+fr;if(Math.abs(x)<lim&&Math.abs(z)<lim){if(Math.abs(x)>=Math.abs(z))x=(x<0?-1:1)*lim;else z=(z<0?-1:1)*lim}return [x,z]};
 const b=(x,y,z,w,h,d,col,sf,ry,gl)=>{[x,z]=out(x,z,Math.max(w,d)*.65);_pbox(x,y,z,ry||0,w,h,d,0,h/2,0,col,sf,0,0,0,!!gl,'none')};
 const dome=(x,y,z,rad,col)=>{[x,z]=out(x,z,rad);_psph(x,y,z,0,rad,1,.85,1,10,0,0,0,col,'plaster',0,0,0,false,'none')};
 const mesa=(x,z,rad,h,col)=>{[x,z]=out(x,z,rad);_pcyl(x,-2,z,r()*3,rad*.52,rad,h,7,0,h/2,0,col,'sand',0,0,0,false,'none')};
 const hill=(x,z,rad,h,col,sf)=>{[x,z]=out(x,z,rad*1.25);_psph(x,-2,z,r()*3,rad,1.2,h/rad,1,8,0,0,0,col,sf||'sand',0,0,0,false,'none')};
 const peak=(x,z,rad,h,col,sf)=>{[x,z]=out(x,z,rad);_pcon(x,-2,z,r()*3,rad,h,6,0,h/2,0,col,sf||'stone',0,0,0,false,'none')};
 // Place silhouettes around all 4 sides outside the map walls
 const around=(n,d0,d1,fn)=>{for(let i=0;i<n;i++){
  const side=i%4,t=(r()*2-1)*(half+34),dist=d0+r()*(d1-d0);
  const x=side===0?t:side===1?t:side===2?dist:-dist;
  const z=side===0?-dist:side===1?dist:t;
  fn(x,z,side);
 }};
 if(theme==='sandstone'){
  around(18,rim+44,far+40,(x,z)=>mesa(x,z,26+r()*24,14+r()*18,TH.ground));
  around(24,rim+4,rim+34,(x,z)=>{
   const w=8+r()*10,d=8+r()*10,h=12+r()*14,c=pc(r()*4);
   b(x,0,z,w,h,d,c,'sandstone');
   if(r()<.45)dome(x,h,z,Math.min(w,d)*.42,pc(3));
   else if(r()<.4){b(x,h,z,3.4,10+r()*10,3.4,pc(0),'sandstone');dome(x,h+10+r()*6,z,1.9,pc(4))}
  });
 }else if(theme==='desert'||theme==='sunspire'){
  // Sweeping layered sand dunes on the horizon + distant outpost towers & oasis palms
  around(24,rim+26,far+54,(x,z)=>hill(x,z,34+r()*30,12+r()*16,r()<.5?TH.ground:0xd9bc8c,'sand'));
  around(12,rim+6,rim+28,(x,z)=>{
   const w=8+r()*8,h=12+r()*12;b(x,0,z,w,h,w,pc(2),'sandstone');
   if(r()<.5)dome(x,h,z,w*.4,pc(3));else prop.antenna(x,h,z,0,7);
  });
  around(10,rim+4,rim+18,(x,z)=>prop.palmTree(x,0,z,r()*6,8.5+r()*3));
 }else if(theme==='tundra'){
  // Sweeping subarctic glacial ranges, dark slate ridges & distant wind-swept weather masts
  around(26,rim+34,far+64,(x,z)=>{
   const ice=r()<.48;
   peak(x,z,30+r()*34,30+r()*44,ice?0xc6dce8:0x788a96,ice?'ice':'stone');
   if(r()<.6)peak(x+16,z-12,20+r()*18,22+r()*26,0xeaf4fa,'snow');
  });
  around(10,rim+10,rim+34,(x,z)=>prop.pine(x,0,z,r()*6,8.5+r()*3.5));
  around(6,rim+14,rim+42,(x,z)=>prop.antenna(x,0,z,0,12+r()*8,true));
 }else if(theme==='arctic'||theme==='blacksite'){
  // Towering icy glaciers, snowy peaks & distant research radar masts
  around(22,rim+36,far+58,(x,z)=>{
   peak(x,z,24+r()*26,28+r()*38,r()<.55?0xd8e8f2:0xb2cde0,'ice');
   if(r()<.5)peak(x+14,z-10,16+r()*14,18+r()*22,0xf2f8fc,'snow');
  });
  around(12,rim+8,rim+32,(x,z)=>{
   const w=9+r()*10,h=10+r()*12;b(x,0,z,w,h,w,pc(0),'metal');
   if(r()<.55)prop.antenna(x,h,z,0,9+r()*6,true);
  });
 }else if(theme==='neon'||theme==='sprawl'){
  // Night city skyscrapers with glowing lit window bands & rooftop spires
  const wCols=[0xff2bd6,0x22e6ff,0xfff04a,0x9b6eff];
  around(34,rim+6,rim+58,(x,z,side)=>{
   const w=10+r()*14,d=10+r()*14,h=26+r()*52,yaw=side<2?0:Math.PI/2,wc=wCols[(r()*4)|0];
   b(x,0,z,w,h,d,pc(r()<.5?0:2),'metal',yaw);
   // Lit window strips on front & sides
   for(let wy=8;wy<h-4;wy+=6.5){
    if(r()<.3)continue;
    _pbox(x,wy,z,yaw,w+.16,1.35,d*.82,0,0,0,wc,'',0,0,0,true,'none');
   }
   if(r()<.45)_pcyl(x,h,z,0,.15,.45,10+r()*14,6,0,5,0,wc,'',0,0,0,true,'none');
  });
 }else if(theme==='jungle'){
  // Dense perimeter giant canopy + distant mossy ruin pyramids & jungle ridges
  around(20,rim+34,far+52,(x,z)=>hill(x,z,32+r()*26,20+r()*24,0x3c662e,'grass'));
  around(24,rim+4,rim+26,(x,z)=>prop.jungleTree(x,0,z,r()*6,13+r()*8));
  around(6,rim+22,rim+46,(x,z)=>{
   for(let k=0;k<4;k++)b(x,k*4.5,z,24-k*4.5,4.5,24-k*4.5,0x6e7858,'moss');
  });
 }else if(theme==='swamp'){
  // Humid misty jungle mountain ring, dense perimeter canopy wall & distant sunken temple silhouettes
  around(22,rim+42,far+84,(x,z)=>hill(x,z,46+r()*36,26+r()*34,r()<.55?0x2b4e2c:0x365b32,'grass'));
  around(28,rim+6,rim+34,(x,z)=>prop.jungleTree(x,0,z,r()*6,14+r()*10));
  around(5,rim+34,rim+72,(x,z)=>{
   for(let k=0;k<4;k++)b(x,k*5,z,26-k*5,5,26-k*5,0x5a6850,'moss');
  });
 }else if(theme==='farmland'){
  // Sunlit rolling countryside hills & distant farm silos on W/N/S, lush jungle ridge & giant canopy wall on East (+X).
  around(22,rim+42,far+82,(x,z,side)=>{
   if(side===2)hill(x,z,44+r()*34,26+r()*30,r()<.55?0x2d542c:0x3a6434,'grass');
   else hill(x,z,48+r()*40,18+r()*22,r()<.5?0x7b964c:0xa89c54,r()<.5?'grass':'sand');
  });
  around(16,rim+6,rim+30,(x,z,side)=>{
   if(side===2)prop.jungleTree(x,0,z,r()*6,14+r()*9);
   else if(r()<.45)prop.silo(x,0,z,3.2,16+r()*6,0xe4ded0);
   else prop.leafyTree(x,0,z,r()*6,8+r()*3.5);
  });
 }else if(theme==='railyard'||theme==='industrial'){
  around(16,rim+44,far+36,(x,z)=>hill(x,z,32+r()*24,14+r()*16,pc(1),'stone'));
  around(20,rim+4,rim+34,(x,z)=>{
   const w=10+r()*14,d=10+r()*12,h=11+r()*12;
   b(x,0,z,w,h,d,pc(r()<.5?0:1),'corrugated');
   if(r()<.42)prop.chimney(x+w*.3,0,z,20+r()*14,theme==='industrial');
  });
  around(8,rim+10,rim+30,(x,z,side)=>{
   const yaw=side<2?0:Math.PI/2,ch=26+r()*10,col=pc(4);
   _pbox(x,0,z,yaw,1.4,ch,1.4,0,ch/2,0,col,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,18,1.5,1.6,4,ch-.8,0,col,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,4.5,2.2,2.4,-6,ch-.8,0,pc(1),'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,.35,10,.35,9,ch-6,0,0x33383e,'metal',0,0,0,false,'none');
  });
 }else if(theme==='canyon'){
  // Towering layered red rock mesas + timber mining headframes
  around(22,rim+28,far+58,(x,z)=>{
   const rad=22+r()*24,h=22+r()*28;
   mesa(x,z,rad,h,r()<.5?0xb8623c:0x9c4d2e);
   mesa(x+rad*.35,z-rad*.2,rad*.58,h*.62,0xc9784c);
  });
  around(10,rim+8,rim+28,(x,z)=>{
   const h=16+r()*10;
   for(const [ox,oz] of [[-2.2,-2.2],[2.2,-2.2],[-2.2,2.2],[2.2,2.2]])_pbox(x,0,z,0,.55,h,.55,ox,h/2,oz,0x78502e,'planks',0,0,0,false,'none');
   _pbox(x,h,z,0,6,.8,6,0,0,0,0x664024,'planks',0,0,0,false,'none');
  });
 }else if(theme==='lunar'){
  // Low lunar crater rim hills + giant ringed planet hanging in the dark sky
  around(24,rim+20,far+52,(x,z)=>hill(x,z,26+r()*24,8+r()*14,r()<.5?0x72757c:0x5c5f66,'sand'));
  around(8,rim+8,rim+26,(x,z)=>prop.lunarDome(x,0,z,r()*6,5.5+r()*3));
  // Giant banded planet + tilted ring (fog:false in animG so it sits high in the starless lunar sky)
  const pg=new THREE.SphereGeometry(52,18,12),pm=new THREE.Mesh(pg,_cloudMat(0x5288c4));
  pm.position.set(-180,155,-230);animG.add(pm);
  const rg=new THREE.CylinderGeometry(84,84,1.2,24,1,true);
  const rm=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:0xd8caa8,side:THREE.DoubleSide,transparent:true,opacity:.65,fog:false}));
  rm.position.set(-180,155,-230);rm.rotation.set(.42,0,-.34);animG.add(rm);
 }else if(theme==='toxic'){
  // Bleak bluffs, rusted chemical silos, dead trees & glowing toxic horizon vents
  around(18,rim+34,far+48,(x,z)=>hill(x,z,28+r()*24,14+r()*18,0x3c4828,'stone'));
  around(14,rim+8,rim+30,(x,z)=>{
   const h=14+r()*14;_pcyl(x,0,z,0,4,4.5,h,10,0,h/2,0,0x465232,'corrugated',0,0,0,false,'none');
   if(r()<.5)_pcyl(x,h,z,0,2.2,2.2,.6,10,0,.3,0,0xb6ff3a,'',0,0,0,true,'none');
  });
  around(12,rim+4,rim+18,(x,z)=>prop.deadTree(x,0,z,r()*6,6+r()*4));
 }else if(theme==='ocean'){
  // Animated moving ocean water surrounding the harbor rig + distant cargo ships far off
  const wg=new THREE.PlaneGeometry(760,760);wg.rotateX(-Math.PI/2);
  const wm=new THREE.Mesh(wg,_waterMat(0x1f7db0));wm.position.set(0,-.8,0);animG.add(wm);
  animItems.push({t:'water',m:wm,y0:-.8,ph:0});
  // Distant cargo ships & tankers along the horizon
  around(8,rim+48,far+58,(x,z,side)=>{
   const yaw=side<2?0:Math.PI/2,hl=0x3a4854,rd=0xb84232,wh=0xf2f0ea;
   _pbox(x,0,z,yaw,32,6,9,0,2.2,0,hl,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,33,1.6,9.2,0,-.2,0,rd,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,7,11,7.5,-9,8.5,0,wh,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,15,4.2,7,5,6.6,0,pc(4),'corrugated',0,0,0,false,'none');
  });
  // Far-off sea buoys & offshore rig towers
  around(6,rim+24,rim+44,(x,z)=>{b(x,0,z,10,18,10,pc(2),'metal');prop.antenna(x,18,z,0,10,true)});
 }else if(theme==='coastal'){
  // Endless animated ocean around the archipelago + distant rocky sea stacks & ships
  const span=Math.max(820,half*4.4);
  const wg=new THREE.PlaneGeometry(span,span);wg.rotateX(-Math.PI/2);
  const wm=new THREE.Mesh(wg,_waterMat(0x1b76a8));wm.position.set(0,-.65,0);animG.add(wm);
  animItems.push({t:'water',m:wm,y0:-.65,ph:.8});
  around(20,rim+34,far+82,(x,z)=>{
   const rad=18+r()*24,h=18+r()*28;
   peak(x,z,rad,h,r()<.55?0x8c8a7e:0x727874,'stone');
   if(r()<.5)hill(x+rad*.3,z-rad*.2,rad*.7,h*.48,0x587a4e,'grass');
  });
  around(8,rim+56,far+80,(x,z,side)=>{
   const yaw=side<2?0:Math.PI/2,hl=0x3a4854,rd=0xb84232,wh=0xf2f0ea;
   _pbox(x,0,z,yaw,32,6,9,0,2.2,0,hl,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,33,1.6,9.2,0,-.2,0,rd,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,7,11,7.5,-9,8.5,0,wh,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,15,4.2,7,5,6.6,0,pc(4),'corrugated',0,0,0,false,'none');
  });
 }else if(theme==='volcanic'||theme==='cinder'){
  // Jagged obsidian/basalt peaks + towering erupting volcano mountain far off!
  around(20,rim+30,far+48,(x,z)=>peak(x,z,24+r()*24,22+r()*28,r()<.5?0x282220:0x3a2e2a,'basalt'));
  // Giant erupting volcano on the northern horizon
  const vx=-38,vz=-half-108;
  _pcyl(vx,-4,vz,0,18,74,78,10,0,39,0,0x2a201e,'basalt',0,0,0,false,'none');
  _pcyl(vx,73,vz,0,16,12,2.5,10,0,0,0,0xff4e12,'',0,0,0,true,'none');
  // Glowing lava rivers running down the volcano flanks
  for(let i=0;i<3;i++){const a=-.4+i*.42;_pbox(vx,36,vz,a,3.8,64,2.2,0,0,38,0xff5214,'',-.52,0,0,true,'none')}
  // Animated rising volcanic ash/glow plume above the caldera
  for(let k=0;k<4;k++){
   const g=new THREE.SphereGeometry(7+k*3.2,8,6),m=new THREE.Mesh(g,_cloudMat(k<2?0xff6a24:0x4a3834));
   m.position.set(vx,78+k*10,vz);animG.add(m);animItems.push({t:'smoke',m,x0:vx,y0:78,z0:vz,ph:k*.25,sc:4});
  }
 }else if(theme==='oldtown'){
  around(18,rim+46,far+40,(x,z)=>hill(x,z,30+r()*26,18+r()*22,0x8e9a78,'grass'));
  around(26,rim+4,rim+34,(x,z,side)=>{
   const w=8+r()*8,d=8+r()*8,h=12+r()*11,c=pc(r()*4),yaw=side<2?0:Math.PI/2;
   b(x,0,z,w,h,d,c,'plaster',yaw);
   _pcon(x,h,z,yaw+Math.PI/4,Math.max(w,d)*.76,4+r()*3,4,0,2.2,0,pc(6),'roof',0,0,0,false,'none');
  });
  const tx=-half-22,tz=-half-24;
  b(tx,0,tz,6.5,28,6.5,pc(3),'stone');
  _pbox(tx,22,tz,0,3.2,3.2,6.8,0,0,0,0xf5ead2,'plaster',0,0,0,false,'none');
  _pcon(tx,28,tz,Math.PI/4,5.4,8,4,0,4,0,pc(6),'roof',0,0,0,false,'none');
 }else if(theme==='valley'){
  // Lush rolling hills & alpine mountain ridges around Rift Valley + open harbor bay to the east
  around(24,rim+40,far+75,(x,z,side)=>{
   if(side===2)return; // keep eastern (+X) harbor ocean view open!
   hill(x,z,46+r()*38,24+r()*34,r()<.55?0x5c8444:0x6e9452,'grass');
  });
  around(14,rim+90,far+110,(x,z,side)=>{if(side!==2)peak(x,z,44+r()*30,48+r()*40,0x7c8a82,'stone')});
  // Distant harbor bay water & ships beyond Harbor Yard (+X)
  const wg=new THREE.PlaneGeometry(240,560);wg.rotateX(-Math.PI/2);
  const wm=new THREE.Mesh(wg,_waterMat(0x2884b4));wm.position.set(half+122,-.6,0);animG.add(wm);
  animItems.push({t:'water',m:wm,y0:-.6,ph:1.2});
  for(const sz2 of [-95,25,110]){
   _pbox(half+75,0,sz2,Math.PI/2,36,6.5,10,0,2.2,0,0x3a4854,'metal',0,0,0,false,'none');
   _pbox(half+75,0,sz2,Math.PI/2,7.5,12,8,-10,9,0,0xf2f0ea,'metal',0,0,0,false,'none');
   _pbox(half+75,0,sz2,Math.PI/2,16,4.5,7.5,5,7,0,pc(4),'corrugated',0,0,0,false,'none');
  }
 }else if(theme==='crossreach'){
  // North snowy alpine peaks, West/South verdant hills, East coastal estuary bay & distant basalt crags.
  around(22,rim+50,far+95,(x,z,side)=>{
   if(side===1)peak(x,z,46+r()*36,52+r()*46,r()<.65?0xdce8f0:0x8c9ca6,r()<.65?'snow':'stone');
   else if(side===2){if(z>40)peak(x,z,38+r()*28,34+r()*30,0x5a4c44,'basalt')}
   else hill(x,z,48+r()*40,26+r()*34,z>20&&x>40?0xb88c5c:r()<.55?0x5c8444:0x6e9452,z>20&&x>40?'sand':'grass');
  });
  const wg=new THREE.PlaneGeometry(240,680);wg.rotateX(-Math.PI/2);
  const wm=new THREE.Mesh(wg,_waterMat(0x267aa8));wm.position.set(half+122,-.5,0);animG.add(wm);
  animItems.push({t:'water',m:wm,y0:-.5,ph:1.5});
  for(const sz2 of [-80,65]){
   _pbox(half+85,0,sz2,Math.PI/2,38,6.5,10,0,2.2,0,0x3a4854,'metal',0,0,0,false,'none');
   _pbox(half+85,0,sz2,Math.PI/2,7.5,12,8,-10,9,0,0xf2f0ea,'metal',0,0,0,false,'none');
  }
 }else{
  around(18,rim+30,far+30,(x,z)=>hill(x,z,28+r()*26,20+r()*28,pc(1),'stone'));
  around(14,rim+8,rim+28,(x,z)=>b(x,0,z,9+r()*10,14+r()*18,9+r()*10,pc(r()*3),'metal'));
 }
}

// Single camera-following weather particle group (<= 600 points). Respects prefers-reduced-motion.
function buildWeather(theme){
 const cfg={
  desert:{n:420,col:0xeed4a2,sz:.38,op:.48,vel:[9.5,-1.4,3.2],sway:.6},
  sunspire:{n:420,col:0xeed4a2,sz:.38,op:.48,vel:[9.5,-1.4,3.2],sway:.6},
  sprawl:{n:440,col:0x88d8ff,sz:.34,op:.46,vel:[1.2,-10.5,.8],sway:.35},
  arctic:{n:480,col:0xffffff,sz:.42,op:.75,vel:[1.8,-3.8,1.1],sway:1.4},
  blacksite:{n:500,col:0xf2f8ff,sz:.46,op:.72,vel:[2.4,-4.2,1.4],sway:1.6},
  tundra:{n:520,col:0xf0f7fc,sz:.44,op:.70,vel:[6.8,-3.2,2.4],sway:1.8},
  crossreach:{n:320,col:0xeef6fa,sz:.34,op:.42,vel:[3.2,-2.2,1.2],sway:1.1},
  jungle:{n:260,col:0xd8ff6a,sz:.44,op:.85,vel:[.6,.35,.5],sway:1.8},
  swamp:{n:380,col:0xc8e898,sz:.46,op:.54,vel:[1.3,-1.05,.85],sway:2.2},
  farmland:{n:300,col:0xf4e4a8,sz:.36,op:.44,vel:[1.6,-.35,.9],sway:1.5},
  volcanic:{n:400,col:0xff741c,sz:.44,op:.85,vel:[1.8,3.6,1.2],sway:1.5},
  cinder:{n:460,col:0xc8b4a8,sz:.42,op:.58,vel:[3.8,-2.4,1.6],sway:1.6},
  coastal:{n:320,col:0xeaf6ff,sz:.52,op:.36,vel:[4.8,-.25,1.8],sway:1.4},
  toxic:{n:280,col:0xb6ff3a,sz:.38,op:.52,vel:[.8,1.2,.6],sway:1.2},
 }[theme];
 if(!cfg||_redMotion())return;
 const N=Math.min(600,cfg.n),sx=58,sy=26,sz=58,pos=new Float32Array(N*3),r=srng(theme.length*431+N);
 for(let i=0;i<N;i++){pos[i*3]=(r()-.5)*sx;pos[i*3+1]=(r()-.5)*sy;pos[i*3+2]=(r()-.5)*sz}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.PointsMaterial({color:cfg.col,size:cfg.sz,map:SOFT,transparent:true,opacity:cfg.op,depthWrite:false});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;animG.add(pts);
 animItems.push({t:'weather',pts,pos,n:N,span:[sx,sy,sz],vel:cfg.vel,sway:cfg.sway});
}

function buildClouds(half){
 const r=srng(half*7+31);
 // Two merged cloud layers (only 2 draw calls for the entire sky)
 const span=half*3.6,col=TH.glow?pc(3):0xfdfaf4;
 for(let layer=0;layer<2;layer++){
  const parts=[];
  for(let i=0;i<7;i++){
   const cx=(r()*2-1)*span*.55,cz=(r()*2-1)*span*.55,cy=58+layer*14+r()*10,sc=1+r()*1.1;
   for(const [ox,oy,oz,rx,ry,rz] of [[0,0,0,9,3.2,6],[6,-.6,1,6.5,2.6,5],[-6.2,-.4,-.8,6,2.5,4.8],[1.5,1.8,.4,5.5,2.4,4.4]]){
    const g=new THREE.SphereGeometry(1,7,5);g.scale(rx*sc,ry*sc,rz*sc);g.translate(cx+ox*sc,cy+oy*sc,cz+oz*sc);parts.push(g);
   }
  }
  const mg=mergeGeos(parts);for(const g of parts)g.dispose();
  const m=new THREE.Mesh(mg,_cloudMat(col));m.castShadow=m.receiveShadow=false;
  animG.add(m);
  animItems.push({t:'cloud',m,spd:layer?.9:1.5,span});
 }
}

// Wall-foot gathering: sand, snow, moss, rubble or theme accents tucked against major wall bases (no collision).
function dressWallFeet(theme,mapSeed){
 const rng=srng((mapSeed|0)*313+theme.length*59+17);
 const boxes=solids.filter(b=>!b.sky&&b.min[1]<=.1&&b.max[1]>=2.6&&(b.max[0]-b.min[0])<HALF*1.8&&(b.max[2]-b.min[2])<HALF*1.8);
 const lim=isBig()?110:42;
 let n=0;
 smallProps(()=>{
  for(const b of boxes){
   if(n>=lim)break;
   const w=b.max[0]-b.min[0],d=b.max[2]-b.min[2];
   if(w<2.5&&d<2.5)continue;
   if(rng()>(isBig()?.45:.72))continue;
   const side=(rng()*4)|0;
   const cx=(b.min[0]+b.max[0])/2,cz=(b.min[2]+b.max[2])/2;
   const fx=side===0?cx:side===1?cx:side===2?b.max[0]:b.min[0];
   const fz=side===0?b.max[2]:side===1?b.min[2]:cz;
   const turn=side===0?0:side===1?Math.PI:side===2?Math.PI/2:-Math.PI/2;
   const L=Math.min(5.2,(side<2?w:d)*.72);if(L<1.8)continue;
   if(theme==='desert'||theme==='canyon'||theme==='sunspire')prop.sandDrift(fx,0,fz,turn,L);
   else if(theme==='arctic'||theme==='blacksite'||theme==='tundra')prop.snowPile(fx+Math.sin(turn)*.45,0,fz+Math.cos(turn)*.45,turn,.8+rng()*.5);
   else if(theme==='crossreach'){
    if(fz<-35)prop.snowPile(fx+Math.sin(turn)*.45,0,fz+Math.cos(turn)*.45,turn,.8+rng()*.45);
    else if(fx<35){prop.mossyStone(fx+Math.sin(turn)*.4,0,fz+Math.cos(turn)*.4,turn,.6+rng()*.4);if(rng()<.5)prop.fern(fx+Math.sin(turn)*.7,0,fz+Math.cos(turn)*.7,rng()*6,.7+rng()*.35)}
    else if(rng()<.55)prop.basaltCols(fx+Math.sin(turn)*.45,0,fz+Math.cos(turn)*.45,rng()*6,.55+rng()*.3);
    else prop.sandDrift(fx,0,fz,turn,L);
   }else if(theme==='jungle'||theme==='valley'||theme==='swamp'){
    prop.mossyStone(fx+Math.sin(turn)*.4,0,fz+Math.cos(turn)*.4,turn,.6+rng()*.4);
    if(rng()<.5)prop.fern(fx+Math.sin(turn)*.7,0,fz+Math.cos(turn)*.7,rng()*6,.7+rng()*.35);
    if(theme==='swamp'&&rng()<.28)prop.roots(fx+Math.sin(turn)*.6,0,fz+Math.cos(turn)*.6,turn,.85);
   }else if(theme==='farmland'){
    if(fx>95){
     prop.mossyStone(fx+Math.sin(turn)*.4,0,fz+Math.cos(turn)*.4,turn,.6+rng()*.4);
     if(rng()<.65)prop.fern(fx+Math.sin(turn)*.7,0,fz+Math.cos(turn)*.7,rng()*6,.75+rng()*.35);
    }else if(rng()<.5)prop.sandDrift(fx,0,fz,turn,L);
    else prop.mossyStone(fx+Math.sin(turn)*.4,0,fz+Math.cos(turn)*.4,turn,.5+rng()*.35);
   }else if(theme==='toxic')prop.glowPool(fx+Math.sin(turn)*1.1,0,fz+Math.cos(turn)*1.1,1.2+rng()*.8,0xb6ff3a);
   else if(theme==='volcanic'||theme==='cinder'){
    if(rng()<.55)prop.basaltCols(fx+Math.sin(turn)*.45,0,fz+Math.cos(turn)*.45,rng()*6,.55+rng()*.3);
    else prop.lavaCrack(fx+Math.sin(turn)*.9,0,fz+Math.cos(turn)*.9,turn,Math.min(4,L));
   }else if(theme==='coastal'){
    if(rng()<.5)prop.sandDrift(fx,0,fz,turn,L);
    else if(rng()<.55)prop.ropeCoil(fx+Math.sin(turn)*.55,0,fz+Math.cos(turn)*.55,turn);
    else prop.rock(fx+Math.sin(turn)*.5,0,fz+Math.cos(turn)*.5,rng()*6,.55);
   }else if(theme==='neon'||theme==='sprawl')prop.neonStrip(fx,.3,fz,turn,L,rng()<.5?0x22e6ff:0xff2bd6);
   else if(theme==='industrial')prop.pipes(fx,.5,fz,turn,Math.min(5,L),false);
   else if(theme==='ocean')prop.ropeCoil(fx+Math.sin(turn)*.55,0,fz+Math.cos(turn)*.55,turn);
   else if(theme==='lunar')prop.rock(fx+Math.sin(turn)*.5,0,fz+Math.cos(turn)*.5,rng()*6,.55);
   n++;
  }
 });
}

// Dresses the 26 arenas from their layout's decoration spots + theme prop set using the map's own seed.
function dressArena(theme,layoutName,mapSeed){
 const rng=srng((mapSeed|0)*1013+theme.length*37+19);
 const spots=decorSpots||{corners:[],walls:[],tops:[],gaps:[],ground:[]};
 const H=HALF-2.1;
 // Add perimeter wall middles & corners so every arena feels framed uniquely by its theme
 const periCorners=[[-H+3,-H+3,Math.PI/4],[H-3,-H+3,-Math.PI/4],[-H+3,H-3,3*Math.PI/4],[H-3,H-3,-3*Math.PI/4]];
 const periWalls=[
  [0,0,-H,0,34,14],[0,0,H,Math.PI,34,14],[-H,0,0,Math.PI/2,34,14],[H,0,0,-Math.PI/2,34,14],
  [-36,0,-H,0,22,14],[36,0,-H,0,22,14],[-36,0,H,Math.PI,22,14],[36,0,H,Math.PI,22,14],
  [-H,0,-36,Math.PI/2,22,14],[-H,0,36,Math.PI/2,22,14],[H,0,-36,-Math.PI/2,22,14],[H,0,36,-Math.PI/2,22,14],
 ];
 const allCorners=[...periCorners,...spots.corners];
 const allWalls=[...periWalls,...spots.walls];
 // 1. Corner & tucked ground props (verified free of cover/spawns, never blocking lanes)
 allCorners.forEach(([x,z,turn],i)=>{
  const t=turn!==undefined?turn:rng()*6.28;
  const r=rng();
  if(theme==='desert'){
   if(r<.38)prop.palmTree(x,0,z,t,7.2+rng()*2.6);
   else if(r<.7)prop.clothShade(x,0,z,t,3.8,3.2,i%2?0xd8623a:0x2ab3a3);
   else{prop.clayPots(x,0,z,t);prop.rugStack(x+1.3,0,z+.5,t)}
  }else if(theme==='arctic'){
   if(r<.36)prop.snowPile(x,0,z,t,1.3+rng()*.6);
   else if(r<.68)prop.snowmobile(x,0,z,t,i%2?0xe04f3a:0x3aa0ff);
   else prop.antenna(x,0,z,t,8.5+rng()*3,true);
  }else if(theme==='neon'||theme==='sprawl'){
   if(r<.42)prop.hologram(x,0,z,i%2?0x22e6ff:0xff2bd6,3.6);
   else if(r<.72)prop.streetLamp(x,0,z,t,6.2);
   else prop.controlBox(x,0,z,t);
  }else if(theme==='jungle'){
   if(r<.42)prop.jungleTree(x,0,z,t,8.5+rng()*3.5);
   else if(r<.72){prop.roots(x,0,z,t,1.2);prop.fern(x+.9,0,z-.6,t,1.1)}
   else{prop.mossyStone(x,0,z,t,1.2);prop.bush(x-1.1,0,z+.8,t,1.0)}
  }else if(theme==='industrial'){
   if(r<.38)prop.tank(x,0,z,t,2.1,5.6,i%2?0x8a9298:0xa0522d);
   else if(r<.68)prop.chimney(x,0,z,11+rng()*5,i<4);
   else{prop.cableDrum(x,0,z,t);prop.barrel(x+1.3,0,z+.4,t,pc(4))}
  }else if(theme==='canyon'){
   if(r<.4)prop.mineCart(x,0,z,t);
   else if(r<.72)prop.woodSupport(x,0,z,t,3.4,4.2);
   else{prop.rock(x,0,z,t,1.2);prop.barrel(x+1.4,0,z+.5,t,0x8f4a2e)}
  }else if(theme==='lunar'){
   if(r<.36)prop.lunarDome(x,0,z,t,2.6);
   else if(r<.68)prop.rover(x,0,z,t);
   else prop.solarPanel(x,0,z,t,3.0);
  }else if(theme==='toxic'){
   if(r<.36)prop.leakDrum(x,0,z,t);
   else if(r<.68)prop.deadTree(x,0,z,t,5.2+rng()*2);
   else{prop.warnSign(x,0,z,t,i%2,true);prop.glowPool(x+1.4,0,z+1.1,1.6,0xb6ff3a)}
  }else if(theme==='ocean'){
   if(r<.38)prop.buoy(x,0,z,t,i%2?0xff5a4a:0xffd27a);
   else if(r<.7)prop.ropeCoil(x,0,z,t);
   else{prop.crate(x,0,z,t,1.4,pc(2));prop.netting(x,0,z+.75,t,2.2,1.6)}
  }else if(theme==='coastal'){
  // Endless animated ocean around the archipelago + distant rocky sea stacks & ships
  const span=Math.max(820,half*4.4);
  const wg=new THREE.PlaneGeometry(span,span);wg.rotateX(-Math.PI/2);
  const wm=new THREE.Mesh(wg,_waterMat(0x1b76a8));wm.position.set(0,-.65,0);animG.add(wm);
  animItems.push({t:'water',m:wm,y0:-.65,ph:.8});
  around(20,rim+34,far+82,(x,z)=>{
   const rad=18+r()*24,h=18+r()*28;
   peak(x,z,rad,h,r()<.55?0x8c8a7e:0x727874,'stone');
   if(r()<.5)hill(x+rad*.3,z-rad*.2,rad*.7,h*.48,0x587a4e,'grass');
  });
  around(8,rim+56,far+80,(x,z,side)=>{
   const yaw=side<2?0:Math.PI/2,hl=0x3a4854,rd=0xb84232,wh=0xf2f0ea;
   _pbox(x,0,z,yaw,32,6,9,0,2.2,0,hl,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,33,1.6,9.2,0,-.2,0,rd,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,7,11,7.5,-9,8.5,0,wh,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,15,4.2,7,5,6.6,0,pc(4),'corrugated',0,0,0,false,'none');
  });
 }else if(theme==='volcanic'||theme==='cinder'){
   if(r<.52)prop.basaltCols(x,0,z,t,1.25+rng()*.5);
   else prop.lavaCrack(x,0,z,t,4.2);
  }
 });
 // 2. Wall faces (base trim, top edge, signs, vines, icicles, vents, pipes, wooden supports)
 allWalls.forEach(([x,y,z,turn,len,h],i)=>{
  const r=rng(),ey=Math.min(h-1.4,Math.max(4.5,h*.62));
  wallDetail.baseTrim(x,y,z,turn,Math.min(len,22),pc(1),TH.surf?TH.surf.wall:'stone');
  if(theme==='desert'){
   if(r<.45)prop.awning(x,y+4.4,z,turn,Math.min(4.2,len*.5),i%2?0xd8623a:0x2ab3a3,0xf2efe6);
   else if(r<.8)prop.shutters(x,y+ey,z,turn,1.5,1.7,pc(5));
  }else if(theme==='arctic'){
   if(r<.55)prop.icicles(x,y+h-.1,z,turn,Math.min(6,len*.6));
   else prop.vent(x,y+ey,z,turn,1.6);
  }else if(theme==='neon'||theme==='sprawl'){
   if(r<.48)prop.neonSign(x,y+ey,z,turn,(i+(mapSeed|0))&3,3.2,1.5);
   else if(r<.78)prop.vent(x,y+ey,z,turn,1.8);
   prop.neonStrip(x,y+h-.5,z,turn,Math.min(10,len*.7),i%2?0xff2bd6:0x22e6ff);
  }else if(theme==='jungle'){
   if(r<.65)prop.vines(x,y+h-.2,z,turn,Math.min(4.8,len*.5),Math.min(5.5,h*.65));
   else wallDetail.brickPatch(x,y+3.2,z,turn,2.2,1.5);
  }else if(theme==='industrial'){
   if(r<.48)prop.pipes(x,y+ey,z,turn,Math.min(8,len*.7),false);
   else if(r<.78)prop.vent(x,y+ey,z,turn,1.8);
   else prop.warnSign(x,y+2.6,z,turn,1+(i&1),false);
  }else if(theme==='canyon'){
   if(r<.55)prop.woodSupport(x,y,z,turn,Math.min(4.4,len*.55),Math.min(5.2,h*.7));
   else prop.poster(x,y+2.6,z,turn,i&3);
  }else if(theme==='lunar'){
   if(r<.5)prop.vent(x,y+ey,z,turn,1.6);
   else prop.neonStrip(x,y+ey,z,turn,Math.min(7,len*.6),0x4ad6ff);
  }else if(theme==='toxic'){
   if(r<.52)prop.warnSign(x,y+2.8,z,turn,i&1,false);
   else prop.pipes(x,y+ey,z,turn,Math.min(7,len*.65),false);
  }else if(theme==='ocean'){
   if(r<.5)prop.netting(x,y+1.2,z,turn,3.4,2.8);
   else prop.pipes(x,y+ey,z,turn,Math.min(7,len*.65),false);
  }else if(theme==='coastal'){
  // Endless animated ocean around the archipelago + distant rocky sea stacks & ships
  const span=Math.max(820,half*4.4);
  const wg=new THREE.PlaneGeometry(span,span);wg.rotateX(-Math.PI/2);
  const wm=new THREE.Mesh(wg,_waterMat(0x1b76a8));wm.position.set(0,-.65,0);animG.add(wm);
  animItems.push({t:'water',m:wm,y0:-.65,ph:.8});
  around(20,rim+34,far+82,(x,z)=>{
   const rad=18+r()*24,h=18+r()*28;
   peak(x,z,rad,h,r()<.55?0x8c8a7e:0x727874,'stone');
   if(r()<.5)hill(x+rad*.3,z-rad*.2,rad*.7,h*.48,0x587a4e,'grass');
  });
  around(8,rim+56,far+80,(x,z,side)=>{
   const yaw=side<2?0:Math.PI/2,hl=0x3a4854,rd=0xb84232,wh=0xf2f0ea;
   _pbox(x,0,z,yaw,32,6,9,0,2.2,0,hl,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,33,1.6,9.2,0,-.2,0,rd,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,7,11,7.5,-9,8.5,0,wh,'metal',0,0,0,false,'none');
   _pbox(x,0,z,yaw,15,4.2,7,5,6.6,0,pc(4),'corrugated',0,0,0,false,'none');
  });
 }else if(theme==='volcanic'||theme==='cinder'){
   if(r<.55)wallDetail.pillar(x,y,z,turn,h,0x3a3230,'basalt');
   else prop.neonStrip(x,y+2.4,z,turn,Math.min(6,len*.5),0xff4a12);
  }
 });
 // 3. Tower & roof tops (antennas, solar panels, holograms, vents, dishes, railings, basalt)
 spots.tops.forEach(([x,y,z,w,d],i)=>{
  const r=rng();
  if(theme==='arctic')prop.antenna(x,y,z,rng()*6,6.5+rng()*3,true);
  else if(theme==='lunar'){if(r<.55)prop.solarPanel(x,y,z,rng()*6,Math.min(3.2,w*.6));else prop.satDish(x,y,z,rng()*6,1.6)}
  else if(theme==='neon'){if(r<.5)prop.hologram(x,y,z,i%2?0x22e6ff:0xff2bd6,3.2);else prop.antenna(x,y,z,0,6,true)}
  else if(theme==='industrial'){if(r<.45)prop.chimney(x,y,z,8+rng()*4,i<3);else prop.vent(x,y,z,rng()*6,1.6)}
  else if(theme==='desert'){if(r<.55)prop.clothShade(x,y,z,rng()*6,Math.min(3.8,w*.6),Math.min(3.2,d*.6),pc(4));else prop.banner(x,y,z,0,1.6,3.8,pc(4))}
  else if(theme==='jungle'){if(r<.55)prop.bush(x,y,z,rng()*6,1.1);else prop.vines(x,y,z+d/2,0,Math.min(3.6,w*.7),4.2)}
  else if(theme==='ocean')prop.railing(x,y,z-d/2+.15,0,Math.min(w-.4,10),0xf2f2ee);
  else if(theme==='canyon')prop.woodSupport(x,y,z,rng()*6,Math.min(3.4,w*.6),3.6);
  else if(theme==='toxic')prop.leakDrum(x,y,z,rng()*6);
  else if(theme==='volcanic')prop.basaltCols(x,y,z,rng()*6,1.0);
 });
 // 4. Overhead gaps & spans (cables, rope bridges, gantries, vines)
 spots.gaps.forEach(([x1,y1,z1,x2,y2,z2,kind],i)=>{
  if(kind==='bridge'){
   if(theme==='canyon'||theme==='jungle')prop.ropeBridge(x1,y1,z1,x2,z2);
   else if(theme==='ocean'||theme==='industrial'||theme==='lunar'){
    const dx=x2-x1,dz=z2-z1,L=hyp(dx,dz),mx=(x1+x2)/2,mz=(z1+z2)/2,turn=Math.atan2(dx,dz);
    prop.railing(mx+Math.cos(turn)*1.4,y1,mz-Math.sin(turn)*1.4,turn+Math.PI/2,L,pc(3));
    prop.railing(mx-Math.cos(turn)*1.4,y1,mz+Math.sin(turn)*1.4,turn+Math.PI/2,L,pc(3));
   }
  }else{
   const mode=theme==='desert'?'pennants':theme==='neon'?null:null;
   if(theme==='industrial'&&i===0){
    const mx=(x1+x2)/2,mz=(z1+z2)/2,L=hyp(x2-x1,z2-z1);
    if(L<18)prop.gantry(mx,0,mz,Math.atan2(z2-z1,x2-x1),L,Math.min(y1,8.5),pc(4));
   }else prop.cable(x1,y1,z1,x2,y2,z2,.9,mode);
  }
 });
 // 5. Open ground decals (craters, glowing pools, lava cracks, puddles — <=0.22 m tall, zero collision)
 spots.ground.forEach(([x,z],i)=>{
  if(theme==='lunar')prop.crater(x,0,z,2.4+rng()*1.8);
  else if(theme==='toxic')prop.glowPool(x,0,z,2.0+rng()*1.4,i%2?0xb6ff3a:0xffe23a);
  else if(theme==='volcanic')prop.lavaCrack(x,0,z,rng()*6.28,3.8+rng()*2.6);
  else if(theme==='desert')prop.sandDrift(x,0,z,rng()*6.28,3.6);
  else if(theme==='arctic')prop.snowPile(x,0,z,rng()*6.28,1.0);
  else if(theme==='ocean')prop.ropeCoil(x,0,z,rng()*6.28);
 });
 // 6. Instanced ferns/grass tufts on jungle arenas (1 draw call for 140 tufts!)
 if(theme==='jungle'){
  const items=[];
  for(let k=0;k<140;k++){
   const x=(rng()*2-1)*(HALF-6),z=(rng()*2-1)*(HALF-6);
   if(!boxFree(x,0,z,.8,.8,.8,.4))continue;
   items.push({x,y:.22,z,ry:rng()*6.28,sx:.8+rng()*.6,sy:.7+rng()*.6,sz:.8+rng()*.6,col:k%2?0x467a32:0x5c903e});
  }
  const fg=new THREE.ConeGeometry(.34,.55,5);addInstanced(fg,wmat(0xffffff,'grass'),items,true);
 }
 dressWallFeet(theme,mapSeed);
}

function updateAnim(dt){
 const t=performance.now()*.001,rm=_redMotion();
 // Distance-cull small prop 80 m chunks on large maps only beyond near-total fog so nothing pops in visibly
 if(typeof smallChunks!=='undefined'&&smallChunks.length){
  const cx=camera.position.x,cz=camera.position.z;
  const maxR=Math.max(220,(scene.fog?scene.fog.far:260)*.92),maxR2=maxR*maxR;
  for(const c of smallChunks){
   const dx=cx<c.minX?c.minX-cx:cx>c.maxX?cx-c.maxX:0;
   const dz=cz<c.minZ?c.minZ-cz:cz>c.maxZ?cz-c.maxZ:0;
   c.m.visible=dx*dx+dz*dz<=maxR2;
  }
 }
 if(rm)return;
 for(const a of animItems){
  if(a.t==='cloud'){a.m.position.x+=a.spd*dt;if(a.m.position.x>a.span*.5)a.m.position.x-=a.span}
  else if(a.t==='water'){const w=Math.sin(t*2.4+a.ph)*.024;a.m.position.y=a.y0+w;if(a.m2)a.m2.position.y=a.y1-w*.7}
  else if(a.t==='holo'){a.m.rotation.y+=dt*1.1;a.m.position.y=a.y0+Math.sin(t*2.2+a.ph)*.18}
  else if(a.t==='beacon'){a.m2.rotation.y+=dt*1.8;const s=1+Math.sin(t*3.2+a.ph)*.16;a.m.scale.setScalar(s)}
  else if(a.t==='blink'){a.m.visible=Math.sin(t*a.sp+a.ph)>0}
  else if(a.t==='spin'){a.m.rotation.z+=a.sp*dt}
  else if(a.t==='rotor'){a.m.rotation.y+=a.sp*dt}
  else if(a.t==='flame'){const s=.88+Math.sin(t*11+a.ph)*.16;a.m.scale.set(s,1+Math.cos(t*9+a.ph)*.22,s);a.m.position.y=a.y0+Math.sin(t*13+a.ph)*.08}
  else if(a.t==='smoke'){
   const u=(t*.16+a.ph)%1,sc=a.sc||1;
   a.m.position.set(a.x0+u*3.6*sc,a.y0+u*8.5*sc,a.z0+u*1.8*sc);
   a.m.scale.setScalar(.55+u*1.25);
  }else if(a.t==='weather'){
   const p=a.pos,n=a.n,[sx,sy,sz]=a.span,[vx,vy,vz]=a.vel,sw=a.sway;
   const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
   const hx=sx*.5,hy=sy*.5,hz=sz*.5;
   for(let i=0;i<n;i++){
    const k=i*3;
    let x=p[k]+(vx+Math.sin(t*1.5+i)*sw)*dt;
    let y=p[k+1]+vy*dt;
    let z=p[k+2]+(vz+Math.cos(t*1.3+i)*sw)*dt;
    // Wrap seamlessly around camera volume
    x=cx+((((x-cx+hx)%sx)+sx)%sx)-hx;
    y=cy+((((y-cy+hy)%sy)+sy)%sy)-hy;
    z=cz+((((z-cz+hz)%sz)+sz)%sz)-hz;
    p[k]=x;p[k+1]=y;p[k+2]=z;
   }
   a.pts.geometry.attributes.position.needsUpdate=true;
  }
 }
}
