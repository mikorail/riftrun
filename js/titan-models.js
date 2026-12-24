/* ---------- titan models, damage, animation & viewmodels ---------- */
const _tTexCache={},_tBodyMat={},_tGeoCache={},_tArmCache={};
const _tMatPos=new V3(),_tMatQuat=new THREE.Quaternion(),_tMatSc=new THREE.Vector3(),_tMatEul=new THREE.Euler();
const TITAN_GLOW_MAT=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true});
const TITAN_SHIELD_MAT=new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide});
const TITAN_SHIELD_GEO=(()=>{const g=new THREE.SphereGeometry(3.9,20,14);g.userData.shared=true;return g})();
const _tRingGeo=(()=>{const g=new THREE.RingGeometry(.55,1,24);g.rotateX(-Math.PI/2);g.userData.shared=true;return g})();
const _tStreakGeo=(()=>{const g=new THREE.CylinderGeometry(.18,2.1,44,10,1,true);g.translate(0,22,0);g.userData.shared=true;return g})();
const _tBeamGeo=(()=>{const g=new THREE.CylinderGeometry(.45,.6,160,8,1,true);g.userData.shared=true;return g})();
const TITAN_SHIMMER_MAT=new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const _tShmGeo=(()=>{
  const a=[];
  for(const [x,y,z,ry] of [[-.92,2.9,.42,0],[.92,2.9,.42,0],[0,1.25,-1.28,0],[-.92,2.9,.42,1.57],[.92,2.9,.42,1.57]]){
    const g=new THREE.PlaneGeometry(.75,1.25),m=new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeRotationY(ry));
    a.push({geo:g,mat:m});
  }
  const out=mergeGeos(a);for(const it of a)it.geo.dispose();out.userData.shared=true;return out;
})();
const _tUnitBox=new THREE.BoxGeometry(1,1,1);
const _tUnitSph=new THREE.SphereGeometry(.5,10,8);
const _tUnitCyl={};
const _tUnitC=(s=8)=>_tUnitCyl[s]||(_tUnitCyl[s]=new THREE.CylinderGeometry(.5,.5,1,s));
const TITAN_TAG=['VGD','EMB','LGB','DLS','BST','STR'];

function _tWrapAng(a){while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a}
function _tLerpAng(a,b,k){return a+_tWrapAng(b-a)*Math.min(1,k)}
function _tShade(hex,f){
  const r=clamp(Math.round(((hex>>16)&255)*f),0,255);
  const g=clamp(Math.round(((hex>>8)&255)*f),0,255);
  const b=clamp(Math.round((hex&255)*f),0,255);
  return (r<<16)|(g<<8)|b;
}

/* ---------- self-contained sculpted geometry helpers (runs before pilots.js & guns.js) ---------- */
function _tChamfGeo(w,h,d,bev){
  const hw=w/2,hh=h/2,hd=d/2,b=Math.min(bev||Math.min(w,h)*.16,hw*.4,hh*.4),bz=Math.min(b*.7,hd*.35);
  const ring=[[hw-b,hh],[-hw+b,hh],[-hw,hh-b],[-hw,-hh+b],[-hw+b,-hh],[hw-b,-hh],[hw,-hh+b],[hw,hh-b]];
  const inS=1-Math.min(.22,b/Math.max(.005,Math.min(hw,hh))*.55);
  const z0=-hd,z1=-hd+bz,z2=hd-bz,z3=hd;
  const pos=[],uv=[],idx=[];let vc=0;
  const quad=(a,b_,c,d_,u0,v0,u1,v1)=>{
    pos.push(a[0],a[1],a[2],b_[0],b_[1],b_[2],c[0],c[1],c[2],d_[0],d_[1],d_[2]);
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4;
  };
  for(let i=0;i<8;i++){
    const p0=ring[i],p1=ring[(i+1)&7],isB=i&1,v0=isB?.02:.06,v1=isB?.06:.94;
    quad([p0[0],p0[1],z2],[p0[0],p0[1],z1],[p1[0],p1[1],z1],[p1[0],p1[1],z2],.06,v0,.94,v1);
    quad([p0[0]*inS,p0[1]*inS,z3],[p0[0],p0[1],z2],[p1[0],p1[1],z2],[p1[0]*inS,p1[1]*inS,z3],0,0,.06,1);
    quad([p0[0],p0[1],z1],[p0[0]*inS,p0[1]*inS,z0],[p1[0]*inS,p1[1]*inS,z0],[p1[0],p1[1],z1],.94,0,1,1);
  }
  const fc=vc;pos.push(0,0,z3);uv.push(.5,.5);vc++;
  for(let i=0;i<8;i++){const p=ring[i];pos.push(p[0]*inS,p[1]*inS,z3);uv.push(.5+p[0]/w*.86,.5+p[1]/h*.86);vc++}
  for(let i=0;i<8;i++)idx.push(fc,fc+1+i,fc+1+((i+1)&7));
  const bc=vc;pos.push(0,0,z0);uv.push(.5,.5);vc++;
  for(let i=0;i<8;i++){const p=ring[i];pos.push(p[0]*inS,p[1]*inS,z0);uv.push(.5-p[0]/w*.86,.5+p[1]/h*.86);vc++}
  for(let i=0;i<8;i++)idx.push(bc,bc+1+((i+1)&7),bc+1+i);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
function _tTrapGeo(wb,wt,h,d){
  const hwb=wb/2,hwt=wt/2,hh=h/2,hd=d/2;
  const r=[[hwt,hh],[-hwt,hh],[-hwb,-hh],[hwb,-hh]];
  const pos=[],uv=[],idx=[];let vc=0;
  const quad=(a,b,c,d_,u0,v0,u1,v1)=>{
    pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d_[0],d_[1],d_[2]);
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4;
  };
  for(let i=0;i<4;i++){const p0=r[i],p1=r[(i+1)&3];quad([p0[0],p0[1],hd],[p0[0],p0[1],-hd],[p1[0],p1[1],-hd],[p1[0],p1[1],hd],0,0,1,1)}
  quad([r[0][0],r[0][1],hd],[r[1][0],r[1][1],hd],[r[2][0],r[2][1],hd],[r[3][0],r[3][1],hd],0,0,1,1);
  quad([r[1][0],r[1][1],-hd],[r[0][0],r[0][1],-hd],[r[3][0],r[3][1],-hd],[r[2][0],r[2][1],-hd],0,0,1,1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
function _tTaperGeo(rxT,rzT,rxB,rzB,h,seg){
  const s=seg||8,g=new THREE.CylinderGeometry(1,1,h,s,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const t=p.getY(i)>=0?1:0;p.setX(i,p.getX(i)*(t?rxT:rxB));p.setZ(i,p.getZ(i)*(t?rzT:rzB))}
  p.needsUpdate=true;g.computeVertexNormals();return g;
}
function _tAddOutline(geo,thick){
  const pos=geo.attributes.position,nrm=geo.attributes.normal,uv=geo.attributes.uv,col=geo.attributes.color,idx=geo.index;
  if(!pos||!nrm||!idx)return geo;
  const vc=pos.count,ic=idx.count,avg=new Map();
  for(let i=0;i<vc;i++){
    const k=Math.round(pos.getX(i)*200)+','+Math.round(pos.getY(i)*200)+','+Math.round(pos.getZ(i)*200);
    let a=avg.get(k);if(!a){a=[0,0,0];avg.set(k,a)}
    a[0]+=nrm.getX(i);a[1]+=nrm.getY(i);a[2]+=nrm.getZ(i);
  }
  for(const a of avg.values()){const l=Math.hypot(a[0],a[1],a[2])||1;a[0]/=l;a[1]/=l;a[2]/=l}
  const np=new Float32Array(vc*6),nn=new Float32Array(vc*6),nu=new Float32Array(vc*4),nc=new Float32Array(vc*6);
  const ni=vc*2>65535?new Uint32Array(ic*2):new Uint16Array(ic*2);
  np.set(pos.array,0);nn.set(nrm.array,0);if(uv)nu.set(uv.array,0);if(col)nc.set(col.array,0);
  for(let i=0;i<vc;i++){
    const k=Math.round(pos.getX(i)*200)+','+Math.round(pos.getY(i)*200)+','+Math.round(pos.getZ(i)*200);
    const a=avg.get(k),o3=(vc+i)*3,o2=(vc+i)*2;
    np[o3]=pos.getX(i)+a[0]*thick;np[o3+1]=pos.getY(i)+a[1]*thick;np[o3+2]=pos.getZ(i)+a[2]*thick;
    nn[o3]=-a[0];nn[o3+1]=-a[1];nn[o3+2]=-a[2];
    nu[o2]=.93;nu[o2+1]=.5;
    nc[o3]=.035;nc[o3+1]=.04;nc[o3+2]=.048;
  }
  for(let i=0;i<ic;i++)ni[i]=idx.getX(i);
  for(let i=0;i<ic;i+=3){ni[ic+i]=vc+idx.getX(i);ni[ic+i+1]=vc+idx.getX(i+2);ni[ic+i+2]=vc+idx.getX(i+1)}
  const out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.BufferAttribute(np,3));
  out.setAttribute('normal',new THREE.BufferAttribute(nn,3));
  out.setAttribute('uv',new THREE.BufferAttribute(nu,2));
  out.setAttribute('color',new THREE.BufferAttribute(nc,3));
  out.setIndex(new THREE.BufferAttribute(ni,1));
  geo.dispose();return out;
}

/* ---------- procedural Titan surface atlas (panels, warning stripes, unit numbers, hatch, scorch) ---------- */
function titanAtlas(cls,dmg){
  const k=cls+'|'+(dmg?1:0);
  if(_tTexCache[k])return _tTexCache[k];
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const g=cv.getContext('2d'),rng=srng(7100+cls*137+(dmg?911:0));
  // 1. Panel metal region [0..192, 0..256]
  g.fillStyle=dmg?'#d2cfc9':'#f2f2ee';g.fillRect(0,0,192,256);
  // Subtle panel grid seams & rivets
  g.strokeStyle='rgba(15,20,24,.34)';g.lineWidth=3;
  g.strokeRect(4,4,184,248);g.beginPath();g.moveTo(4,128);g.lineTo(188,128);g.moveTo(96,4);g.lineTo(96,252);g.stroke();
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.5;
  g.beginPath();g.moveTo(6,131);g.lineTo(186,131);g.moveTo(99,6);g.lineTo(99,250);g.stroke();
  g.fillStyle='rgba(20,24,28,.45)';
  for(const x of [14,86,106,178])for(const y of [14,118,138,242]){g.beginPath();g.arc(x,y,2.6,0,6.3);g.fill()}
  // Brushed streaks
  for(let i=0;i<60;i++){g.fillStyle=rng()<.5?'rgba(0,0,0,.045)':'rgba(255,255,255,.06)';g.fillRect(rng()*188,rng()*252,18+rng()*40,2)}

  // 2. Hazard warning stripes [196..344, 0..124]
  g.save();g.beginPath();g.rect(196,0,148,124);g.clip();
  g.fillStyle=dmg?'#c48c1c':'#f0b323';g.fillRect(196,0,148,124);
  g.fillStyle='#161a1d';
  for(let x=-120;x<260;x+=28){g.beginPath();g.moveTo(196+x,0);g.lineTo(196+x+14,0);g.lineTo(196+x-52,124);g.lineTo(196+x-66,124);g.closePath();g.fill()}
  g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=4;g.strokeRect(198,2,144,120);
  g.restore();

  // 3. Unit number stencil [196..344, 132..256] (white background tinted by vertex color!)
  g.fillStyle=dmg?'#d0ccc5':'#f2f2ee';g.fillRect(196,132,148,124);
  g.strokeStyle='rgba(16,20,24,.35)';g.lineWidth=3;g.strokeRect(200,136,140,116);
  g.fillStyle='#14181b';g.fillRect(206,144,128,8);g.fillRect(206,238,128,6);
  g.font='700 62px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('0'+(cls+1),270,192);
  g.font='700 17px "Chakra Petch",sans-serif';g.fillText(TITAN_TAG[cls]||'TITAN',270,228);

  // 4. Cockpit hatch & vents [348..440, 0..256]
  g.fillStyle=dmg?'#c8c4bc':'#ecebe6';g.fillRect(348,0,92,256);
  g.strokeStyle='#151a1e';g.lineWidth=5;g.strokeRect(354,8,80,240);
  g.fillStyle='#242a30';for(let y=26;y<90;y+=14)g.fillRect(364,y,60,7);
  g.fillStyle='#e8a820';g.fillRect(362,118,64,14);
  g.fillStyle='#151a1e';for(let x=366;x<422;x+=12)g.fillRect(x,118,5,14);
  g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=2;g.strokeRect(362,150,64,84);

  // 5. Pure white solid strip [444..512, 0..256] for solid vertex-colored hydraulics/cables/stripes
  g.fillStyle=dmg?'#dedbd6':'#ffffff';g.fillRect(444,0,68,256);

  // Scratches, carbon scorch & battle pitting for damaged stage (<60% hull)
  if(dmg){
    for(let i=0;i<18;i++){
      const x=rng()*440,y=rng()*256,r=14+rng()*34;
      const gr=g.createRadialGradient(x,y,2,x,y,r);
      gr.addColorStop(0,'rgba(12,10,10,.72)');gr.addColorStop(.5,'rgba(32,24,20,.38)');gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.3);g.fill();
    }
    for(let i=0;i<36;i++){
      const x=rng()*435,y=rng()*256,dx=(rng()-.5)*64,dy=(rng()-.5)*46;
      g.strokeStyle='rgba(15,15,15,.65)';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
      g.strokeStyle='rgba(235,240,245,.55)';g.lineWidth=1;g.beginPath();g.moveTo(x+1,y+1);g.lineTo(x+dx+1,y+dy+1);g.stroke();
    }
  }
  const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return _tTexCache[k]=t;
}

function titanBodyMat(cls,st,dmg){
  const k=cls+'|'+st+'|'+(dmg?1:0);
  if(_tBodyMat[k])return _tBodyMat[k];
  if(st===2){
    const c=dmg?0xd4cfc6:0xffffff;
    return _tBodyMat[k]=new THREE.MeshLambertMaterial({color:c,vertexColors:true});
  }
  const map=titanAtlas(cls,dmg);
  let m;
  if(st===1)m=new THREE.MeshToonMaterial({color:0xffffff,map,vertexColors:true,gradientMap:TOONG});
  else if(st===3)m=new THREE.MeshLambertMaterial({color:0xffffff,map,vertexColors:true});
  else m=new THREE.MeshPhongMaterial({color:0xffffff,map,vertexColors:true,shininess:st===4?74:42,specular:st===4?0x506070:0x323a40});
  return _tBodyMat[k]=m;
}

/* ---------- Titan mesh builder (maps primitives into atlas UV zones & merges per moving part) ---------- */
const _TUV={panel:[.02,.36,.02,.98],hazard:[.40,.66,.02,.47],num:[.40,.66,.53,.97],hatch:[.70,.84,.03,.97],solid:[.91,.96,.30,.70]};
function _tMaker(comic){
  const temps=[];
  const mapUV=(geo,reg)=>{
    const r=_TUV[reg||'solid'],g=geo.clone(),au=g.attributes.uv;
    if(au){
      if(reg==='solid'||!reg){for(let i=0;i<au.count;i++)au.setXY(i,.93,.5)}
      else{for(let i=0;i<au.count;i++)au.setXY(i,r[0]+au.getX(i)*(r[1]-r[0]),r[2]+au.getY(i)*(r[3]-r[2]))}
      au.needsUpdate=true;
    }
    temps.push(g);return g;
  };
  const push=(arr,geo,x,y,z,sx,sy,sz,rx,ry,rz,col)=>{
    const m=new THREE.Matrix4();
    _tMatPos.set(x||0,y||0,z||0);_tMatEul.set(rx||0,ry||0,rz||0);
    _tMatQuat.setFromEuler(_tMatEul);_tMatSc.set(sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz);
    m.compose(_tMatPos,_tMatQuat,_tMatSc);
    arr.push({geo,mat:m,col});
  };
  const B={
    box(arr,w,h,d,x,y,z,col,rx,ry,rz,reg){push(arr,mapUV(_tUnitBox,reg),x,y,z,w,h,d,rx,ry,rz,col)},
    chamf(arr,w,h,d,x,y,z,col,rx,ry,rz,reg,bev){const g=_tChamfGeo(w,h,d,bev);temps.push(g);push(arr,mapUV(g,reg||'panel'),x,y,z,1,1,1,rx,ry,rz,col)},
    trap(arr,wb,wt,h,d,x,y,z,col,rx,ry,rz,reg){const g=_tTrapGeo(wb,wt,h,d);temps.push(g);push(arr,mapUV(g,reg||'panel'),x,y,z,1,1,1,rx,ry,rz,col)},
    taper(arr,rxT,rzT,rxB,rzB,h,x,y,z,col,rx,ry,rz,reg,seg){const g=_tTaperGeo(rxT,rzT,rxB,rzB,h,seg||8);temps.push(g);push(arr,mapUV(g,reg||'solid'),x,y,z,1,1,1,rx,ry,rz,col)},
    cyl(arr,rt,rb,h,x,y,z,col,ax,seg,rx,ry,rz,reg){
      const s=seg||8,arx=(ax==='z'?Math.PI/2:0)+(rx||0),ary=ry||0,arz=(ax==='x'?Math.PI/2:0)+(rz||0);
      if(Math.abs(rt-rb)<1e-4)push(arr,mapUV(_tUnitC(s),reg||'solid'),x,y,z,rt*2,h,rt*2,arx,ary,arz,col);
      else{const g=new THREE.CylinderGeometry(rt,rb,h,s);temps.push(g);push(arr,mapUV(g,reg||'solid'),x,y,z,1,1,1,arx,ary,arz,col)}
    },
    sph(arr,r,x,y,z,col,sx,sy,sz,reg){push(arr,mapUV(_tUnitSph,reg||'solid'),x,y,z,r*2*(sx||1),r*2*(sy||1),r*2*(sz||1),0,0,0,col)},
    ring(arr,r,tube,x,y,z,col,ax,seg,rx,ry,rz){
      const g=new THREE.TorusGeometry(r,tube,6,seg||10);temps.push(g);
      push(arr,mapUV(g,'solid'),x,y,z,1,1,1,(ax==='y'?Math.PI/2:0)+(rx||0),(ax==='x'?Math.PI/2:0)+(ry||0),rz||0,col);
    },
    // Hydraulic cylinder sleeve + chrome piston rod spanning two 3D points
    piston(arr,p0,p1,r,cCol,rCol){
      const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2],L=Math.hypot(dx,dy,dz)||.01;
      const dir=new V3(dx/L,dy/L,dz/L),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),dir);
      const put=(f0,f1,rad,col)=>{
        const m=new THREE.Matrix4(),mid=(f0+f1)/2,len=L*(f1-f0);
        _tMatPos.set(p0[0]+dx*mid,p0[1]+dy*mid,p0[2]+dz*mid);
        _tMatSc.set(rad*2,len,rad*2);m.compose(_tMatPos,q,_tMatSc);
        arr.push({geo:mapUV(_tUnitC(6),'solid'),mat:m,col});
      };
      put(0,.56,r,cCol||0x252c30);put(.5,1,r*.58,rCol||0xc8d2d8);
    },
    // Segmented drooping armored power cable between two 3D points
    cable(arr,p0,p1,sag,r,col){
      const segs=4;
      for(let i=0;i<segs;i++){
        const t0=i/segs,t1=(i+1)/segs;
        const pt=t=>[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t-Math.sin(t*Math.PI)*sag,p0[2]+(p1[2]-p0[2])*t];
        const a=pt(t0),b=pt(t1),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||.01;
        const q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(dx/L,dy/L,dz/L));
        const m=new THREE.Matrix4();_tMatPos.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
        _tMatSc.set(r*2,L*1.08,r*2);m.compose(_tMatPos,q,_tMatSc);
        arr.push({geo:mapUV(_tUnitC(5),'solid'),mat:m,col:col||0x161a1e});
      }
    },
    finish(arr,outThick){
      if(!arr.length)return null;
      let geo=mergeGeos(arr);
      if(comic&&outThick)geo=_tAddOutline(geo,outThick);
      geo.userData.shared=true;return geo;
    },
    disposeTemps(){for(const g of temps)g.dispose();temps.length=0}
  };
  return B;
}

/* ---------- build & cache 14-draw-call articulated Titan rig per (class, style, ownerColor) ---------- */
function buildTitanRigGeos(cls,st,teamHex){
  const K=TCLASS[cls]||TCLASS[0],key=cls+'|'+st+'|'+teamHex;
  if(_tGeoCache[key])return _tGeoCache[key];

  const comic=(st===1);
  const B=_tMaker(comic);
  const arm=K.col,arm2=_tShade(K.col,.76),armH=_tShade(K.col,1.16);
  const dk=0x1e2428,dk2=0x2f373c,chr=0xbcc6ce,haz=0xe8a820,team=teamHex,trim=K.trim;
  const visCol=cls===1?0xffb830:cls===2?0x9fe8ff:cls===3?0x9ff3ff:cls===4?0xffe066:cls===5?0x42f5c5:0x8cf4ff;
  const hipX=[.72,.78,.64,.64,.90,.56][cls]||.72;
  const armW=[1,1.08,.82,.82,1.18,.74][cls]||1;
  const shX=[1.48,1.58,1.26,1.28,1.64,1.12][cls]||1.48;

  // 1. PELVIS (root space, waist turret at y=2.80, hip sockets at y=2.55)
  const pelA=[];
  B.chamf(pelA,hipX*2.15,.52,1.15,0,2.56,0,dk,0,0,0,'solid',.08);
  B.chamf(pelA,hipX*1.75,.42,1.28,0,2.58,-.04,arm,0,0,0,'panel',.06);
  B.chamf(pelA,.74,.58,.46,0,2.38,-.48,arm2,0,0,0,'panel',.06); // center codpiece armor
  B.box(pelA,.58,.14,.08,0,2.44,-.72,0xffffff,0,0,0,'hazard'); // front hazard stripe
  B.box(pelA,.54,.12,.06,0,2.58,.62,team,0,0,0,'solid'); // rear team bar
  B.cyl(pelA,.54,.62,.32,0,2.82,0,dk2,'y',10); // waist turret ring
  B.cyl(pelA,.24,.24,hipX*2.25,0,2.55,0,dk,'x',8); // hip axle beam
  for(const s of [-1,1]){
    B.sph(pelA,.26,s*hipX,2.55,0,dk2);
    B.piston(pelA,[s*(hipX-.18),2.84,-.25],[s*(hipX-.05),2.34,-.34],.065,dk,chr);
    B.cable(pelA,[s*.35,2.82,.38],[s*(hipX-.1),2.42,.42],.18,.055,0x14181c);
  }

  // 2-7. LEGS: THIGH (pivot at y=2.55) -> SHIN (pivot at local y=-1.20) -> FOOT (pivot at local y=-1.08, sole at -0.27)
  const mkThigh=s=>{
    const a=[];
    const tw=cls===4?.78:cls===1?.72:cls===5?.48:cls===2||cls===3?.54:.64;
    B.chamf(a,tw*.75,1.12,tw*.82,0,-.58,0,dk,0,0,0,'solid',.06); // inner dark femur
    B.chamf(a,tw,1.02,tw*.95,s*.04,-.56,-.04,arm,0,0,s*-.06,'panel',.09); // outer thigh armor with gap
    B.chamf(a,tw*.66,.46,.22,0,-.28,-tw*.48,arm2,0,0,0,'panel',.04); // upper thigh shield
    B.box(a,tw*.54,.14,.06,0,-.96,-tw*.48,0xffffff,0,0,0,'hazard'); // knee warning band
    B.box(a,.08,.74,.14,s*(tw*.52),-.56,0,team,0,0,0,'solid'); // side team trim
    B.piston(a,[s*tw*.44,-.12,-.22],[s*tw*.36,-1.12,-.24],.075,dk2,chr); // front hydraulic
    B.piston(a,[0,-.15,.36],[0,-1.08,.34],.065,dk,chr); // rear hydraulic
    B.cable(a,[s*tw*.35,-.2,.32],[s*tw*.26,-1.15,.28],.14,.045,0x14181c);
    B.cyl(a,.24,.24,tw*.92,0,-1.20,0,dk,'x',8); // knee joint drum
    B.chamf(a,tw*.78,.42,.26,0,-1.16,-tw*.46,cls===4?arm:arm2,0,0,0,'panel',.05); // armored kneepad
    if(cls===3)B.trap(a,.32,.10,.42,.22,0,-1.04,-tw*.56,armH,-.2,0,0,'panel'); // Duelist pointed knight knee
    if(cls===4)B.chamf(a,.86,.56,.34,0,-1.14,-tw*.54,arm,0,0,0,'panel',.06); // Bastion bunker knee slab
    return B.finish(a,.035);
  };
  const mkShin=s=>{
    const a=[];
    const sw=cls===4?.72:cls===1?.64:cls===5?.42:cls===2||cls===3?.46:.56;
    B.chamf(a,sw*.68,1.04,sw*.72,0,-.54,.04,dk,0,0,0,'solid',.05); // dark lower strut
    B.chamf(a,sw,.86,sw*.78,0,-.52,-.08,arm,cls===2?.12:0,0,0,'panel',.08); // front greave armor
    if(cls===4)B.chamf(a,.82,.76,.52,0,-.54,-.16,arm2,0,0,0,'panel',.07); // Bastion heavy shin shield
    if(cls===2)B.trap(a,.22,.08,.76,.34,s*.24,-.52,.22,arm2,-.18,0,0,'panel'); // Longbow aero leg fin
    if(cls===3)B.trap(a,.2,.08,.78,.28,s*.22,-.52,.2,armH,-.12,0,0,'panel'); // Duelist greave fin
    B.piston(a,[0,-.12,.38],[0,-.98,.26],.07,dk2,chr); // calf actuator
    B.piston(a,[s*sw*.42,-.18,-.02],[s*sw*.34,-.98,-.08],.055,dk,chr);
    B.cable(a,[s*-.24,-.12,.34],[s*-.2,-.96,.24],.16,.042,0x14181c);
    B.cyl(a,.20,.20,sw*.88,0,-1.08,0,dk2,'x',8); // ankle knuckle
    return B.finish(a,.032);
  };
  const mkFoot=()=>{
    const a=[];
    const fw=cls===4?1.02:cls===1?.90:cls===5?.66:cls===2||cls===3?.72:.82;
    B.chamf(a,fw*.78,.22,.62,0,-.14,-.04,dk2,0,0,0,'solid',.04); // ankle bridge
    B.chamf(a,fw,.10,1.26,0,-.22,-.12,dk,0,0,0,'solid',.02); // heavy treaded sole (bottom at y=-0.27!)
    // Twin splayed front armored toes + rear heel stabilizer spur
    for(const t of [-1,1])B.chamf(a,fw*.42,.18,.58,t*fw*.28,-.16,-.44,arm,0,t*.12,0,'panel',.04);
    B.chamf(a,fw*.54,.18,.44,0,-.16,.38,arm2,0,0,0,'panel',.04); // heel spur
    B.box(a,fw*.62,.08,.12,0,-.06,-.36,0xffffff,0,0,0,'hazard');
    return B.finish(a,.028);
  };

  // 8-10. TORSO (inner chassis), ARMOR (detachable outer plates <35% hull), GLOW (visor + vents + rodeo battery)
  // Torso pivot is at world y=2.80! So visor at world (0, 4.20, -1.10) = torso local (0, 1.40, -1.10).
  // Strictly inside bodyBox: x in [-1.55, 1.55], y_local in [-0.15, 2.50] (world <= 5.30), z in [-1.45, 1.45]!
  const torA=[],armA=[],glowA=[];

  // Inner dark endoskeleton core (always visible even when outer armor plates blow off below 35%!)
  const tw=cls===4?2.55:cls===1?2.38:cls===5?1.66:cls===2?1.86:cls===3?1.92:2.22;
  const td=cls===4?1.88:cls===1?1.84:cls===5?1.28:cls===2?1.52:cls===3?1.56:1.72;
  B.chamf(torA,tw*.82,1.88,td*.84,0,1.18,.04,dk,0,0,0,'solid',.12); // inner chassis ribcage
  for(let k=0;k<3;k++)B.box(torA,tw*.88,.12,td*.88,0,.46+k*.52,.04,dk2); // structural armor-gap ribs
  B.chamf(torA,tw*.64,1.35,.54,0,1.14,-.46,0x14181c,0,0,0,'solid',.08); // recessed dark cockpit bay behind hatch
  // Exposed internal glowing reactor core ribs (visible through armor gaps & exposed below 35%!)
  B.box(glowA,.52,.14,.16,0,.92,-.82,trim);
  for(const s of [-1,1])B.box(glowA,.10,.62,.10,s*(tw*.43),1.16,-.15,trim);

  // Shared hydraulics & cables across waist, shoulders & back
  for(const s of [-1,1]){
    B.piston(torA,[s*.62,.02,-.42],[s*.78,.72,-.56],.075,dk2,chr);
    B.piston(torA,[s*.56,.06,.48],[s*.72,.84,.58],.075,dk2,chr);
    B.cable(torA,[s*(tw*.38),1.72,.52],[s*(shX-.12),1.48,.12],.22,.06,0x14181c);
    B.cyl(torA,.26,.26,.48,s*(tw*.48+.12),1.42,0,dk2,'x',8); // shoulder mount axles
    // Rear dash thruster pods (glowing core in glowA)
    B.taper(torA,.24,.24,.34,.34,.52,s*.58,.72,td*.52+.12,dk,.45,0,0,'solid',8);
    B.cyl(glowA,.22,.22,.08,s*.58,.46,td*.52+.24,cls===1?0xff7a22:0x6ce4ff,'y',8,.45);
  }

  // BOLD TEAM-COLOR STRIPES clearly visible from BOTH front and back!
  B.chamf(torA,tw*.92,.26,.32,0,1.98,-.58,team,0,0,0,'solid',.04); // front upper chest team yoke
  B.chamf(torA,tw*.86,.32,.26,0,1.96,td*.46+.06,team,0,0,0,'solid',.04); // rear upper back team band
  B.chamf(torA,.34,1.18,.18,0,1.16,td*.48+.08,team,0,0,0,'solid',.03); // rear vertical team spine
  for(const s of [-1,1])B.box(torA,.12,.22,td*.72,s*(tw*.48),1.88,0,team); // side team stripes

  // UNIT NUMBER plate + WARNING STRIPES on front upper chest & back
  B.box(torA,.54,.44,.06,-.52,1.62,-td*.48-.04,armH,0,0,0,'num'); // front unit number 01..05
  B.box(torA,.58,.48,.06,0,1.42,td*.48+.18,armH,0,0,0,'num'); // rear unit number
  B.box(torA,tw*.66,.14,.06,0,.24,-td*.48-.02,0xffffff,0,0,0,'hazard'); // lower chest hazard band

  // TOP RODEO HATCH & GLOWING BATTERY CELL (at world y=5.06..5.25, z=+0.26 — right where riding pilot clings!)
  B.chamf(torA,.86,.16,.82,0,2.18,.26,dk2,0,0,0,'solid',.04); // recessed rodeo maintenance collar
  B.box(torA,.92,.06,.88,0,2.22,.26,0xffffff,0,0,0,'hazard'); // hazard rim around battery bay
  B.cyl(torA,.19,.19,.34,0,2.28,.26,dk,'y',8); // battery casing
  B.cyl(glowA,.15,.15,.22,0,2.32,.26,0x48ff8a,'y',8); // glowing green Titan battery core!
  B.chamf(torA,.36,.06,.10,0,2.42,.26,chr,0,0,0,'solid',.015); // battery pull handle

  // EXACT WEAK-SPOT VISOR EYE at torso local (0, 1.40, -1.10) => world (0, 4.20, -1.10) on ALL FIVE!
  B.chamf(torA,.96,.52,.44,0,1.40,-.94,dk,0,0,0,'solid',.06); // dark armored visor socket

  // CLASS-SPECIFIC SILHOUETTES, VISOR FRAMES & DETACHABLE ARMOR PLATES (armA hidden below 35% hull!)
  if(cls===0){
    // VANGUARD: Squared military armor, rocket pod on left shoulder, armored collar, glowing optical visor
    B.chamf(torA,1.18,.62,.42,0,1.44,-.92,arm,0,0,0,'panel',.07);
    B.chamf(glowA,.84,.26,.12,0,1.40,-1.10,visCol,0,0,0,'solid',.03); // exact (0,1.40,-1.10) visor
    B.sph(glowA,.15,0,1.40,-1.14,0xffffff); // bright optic pupil
    // Left shoulder 6-tube rocket pod (distinct silhouette!)
    B.chamf(torA,.72,.64,.88,-1.12,2.04,.08,dk2,0,0,.1,'solid',.06);
    B.chamf(armA,.78,.20,.92,-1.12,2.32,.08,arm,0,0,.1,'panel',.04);
    for(let r=0;r<2;r++)for(let c=0;c<3;c++)B.cyl(glowA,.065,.065,.12,-1.30+c*.18,1.94+r*.2,-.36,0xff7a2e,'z',6);
    // Right shoulder comms fin + squared armor slabs (detachable armA)
    B.trap(torA,.12,.04,.54,.46,1.12,2.14,.18,arm2,-.18,0,-.12,'panel');
    for(const s of [-1,1]){
      B.chamf(armA,.76,1.18,.28,s*.96,1.18,-.78,arm,0,s*-.18,0,'panel',.08); // chest side reactive plates
      B.chamf(armA,.64,.52,1.18,s*1.24,1.88,0,arm,0,0,s*-.24,'panel',.08); // squared pauldrons
      B.chamf(armA,.48,.94,1.02,s*1.22,.82,.04,arm2,0,0,s*.1,'panel',.06); // flank skirt armor
    }
    B.chamf(armA,1.62,.34,.58,0,2.18,-.22,arm,0,0,0,'panel',.06); // top collar brow
  }else if(cls===1){
    // EMBER: Furnace on legs, glowing molten vents, twin huge vertical fuel tanks & exhaust stacks
    B.chamf(torA,1.34,.68,.52,0,1.40,-.88,arm,0,0,0,'panel',.10);
    B.chamf(glowA,.96,.30,.12,0,1.40,-1.10,visCol,0,0,0,'solid',.03); // molten furnace visor at (0,1.40,-1.10)
    for(let k=-2;k<=2;k++)B.box(torA,.06,.34,.15,k*.2,1.40,-1.12,dk); // vertical furnace grate bars over visor
    // Glowing furnace chest & flank vents
    for(const s of [-1,1]){
      for(let v=0;v<3;v++){
        B.box(glowA,.44,.11,.10,s*.82,.64+v*.28,-.92,v===1?0xffd040:0xff5a18);
        B.box(glowA,.10,.14,.56,s*1.24,.88+v*.26,-.08,0xff6a1a);
      }
      // Huge twin pressurized fuel tanks on back (capped <= z=1.42, y<=5.28!)
      B.cyl(torA,.42,.42,1.68,s*.64,1.26,1.00,trim,'y',10);
      B.sph(torA,.42,s*.64,2.08,1.00,arm2);B.sph(torA,.42,s*.64,.44,1.00,dk2);
      B.ring(torA,.44,.045,s*.64,1.68,1.00,0xffffff,'y',10); // hazard tank collar
      B.ring(torA,.44,.045,s*.64,.82,1.00,dk,'y',10);
      // Dorsal furnace exhaust chimneys
      B.cyl(torA,.18,.24,.58,s*.92,2.18,.42,dk,'y',8);
      B.cyl(glowA,.14,.14,.08,s*.92,2.46,.42,0xff7a22,'y',8);
      // Heavy rounded boiler pauldrons & furnace belly plates (detachable armA)
      B.chamf(armA,.74,.58,1.24,s*1.12,1.82,-.04,arm,0,0,s*-.24,'panel',.13);
      B.chamf(armA,.74,1.12,.32,s*.94,1.06,-.78,arm2,0,s*-.22,0,'panel',.10);
    }
    B.chamf(armA,1.92,.44,.86,0,2.14,-.18,arm,0,0,0,'panel',.12); // furnace hood cowling
  }else if(cls===2){
    // LONGBOW: Tall and thin angular sniper chassis, cyclops optical sensor, tall asymmetric sensor mast
    B.chamf(torA,.92,.58,.64,0,1.40,-.82,arm,0,0,0,'panel',.08);
    B.cyl(torA,.24,.28,.34,0,1.40,-.98,dk,'z',10); // sniper optic turret housing
    B.cyl(glowA,.19,.19,.10,0,1.40,-1.10,visCol,'z',10); // exact (0,1.40,-1.10) cyclops optic
    B.cyl(glowA,.07,.07,.08,.34,1.44,-1.08,0xff4a3a,'z',6); // secondary laser rangefinder dot
    // Tall asymmetric recon sensor mast & radar dish rising above left shoulder!
    B.cyl(torA,.07,.10,1.45,-.84,2.62,.36,dk2,'y',6);
    B.chamf(torA,.44,.32,.22,-.84,3.16,.24,arm,0,.25,0,'panel',.04); // mast sensor pod
    B.cyl(torA,.28,.06,.12,-.84,3.26,.10,chr,'z',10); // parabolic dish
    B.sph(glowA,.09,-.84,3.44,.36,visCol); // mast beacon
    // Slim faceted chest/shoulder armor plates (detachable armA)
    for(const s of [-1,1]){
      B.trap(armA,.58,.32,.96,.24,s*.78,1.16,-.68,arm,0,s*-.24,0,'panel');
      B.chamf(armA,.48,.42,1.04,s*1.06,1.88,.02,arm,0,0,s*-.18,'panel',.06);
      B.trap(torA,.16,.06,.68,.48,s*.72,2.04,.38,arm2,-.22,0,s*-.12,'panel'); // aero shoulder fins
    }
    B.chamf(armA,1.24,.28,.96,0,2.16,-.06,armH,0,0,0,'panel',.05);
  }else if(cls===3){
    // DUELIST: Lean knight, sculpted narrow crested helmet protruding cleanly to visor at (0,1.40,-1.10), twin back jets
    B.chamf(torA,.72,.82,.96,0,1.48,-.72,arm,0,0,0,'panel',.10); // narrow knight helmet cowl
    B.trap(torA,.14,.04,.64,.72,0,2.08,-.64,team,.24,0,0,'solid'); // samurai/knight crest fin (y_local max 2.40 <= 2.50)
    B.chamf(glowA,.66,.16,.12,0,1.42,-1.10,visCol,0,0,0,'solid',.02); // horizontal knight visor slit at (0,1.40,-1.10)
    B.box(glowA,.14,.32,.12,0,1.34,-1.10,visCol); // vertical T-visor drop
    // Sleek angled V-chest & layered knight pauldrons (detachable armA)
    B.trap(armA,1.18,1.62,.92,.36,0,1.08,-.72,arm,-.12,0,0,'panel');
    for(const s of [-1,1]){
      B.trap(armA,.64,.36,.52,1.16,s*1.12,1.84,0,arm,0,0,s*-.34,'panel'); // layered knight pauldrons
      B.trap(armA,.54,.24,.36,.96,s*1.18,1.56,0,arm2,0,0,s*-.24,'panel');
      B.trap(torA,.14,.05,.86,.52,s*.68,1.52,1.02,arm2,-.35,s*.22,s*-.28,'panel'); // swept back booster wings
      B.box(glowA,.06,.56,.08,s*.72,1.54,1.22,trim,-.35,s*.22,s*-.28);
    }
    // Diagonal scabbard clamp on back
    B.chamf(torA,.24,1.24,.18,0,1.22,.88,dk2,0,0,.56,'solid',.03);
  }else if(cls===4){
    // BASTION: Walking bunker, thick fortress plates, pillbox visor at (0,1.40,-1.10), chest shield projectors
    B.chamf(torA,1.82,.64,.52,0,1.42,-.88,arm2,0,0,0,'panel',.06); // recessed pillbox visor bunker
    B.chamf(glowA,1.12,.22,.10,0,1.40,-1.10,visCol,0,0,0,'solid',.02); // wide bunker slit at (0,1.40,-1.10)
    // Heavy bunker glacis & thick reactive fortress armor slabs (detachable armA, strictly inside x<=1.55, y<=2.50!)
    B.chamf(armA,2.38,.78,.34,0,.64,-.96,arm,.14,0,0,'panel',.08); // heavy angled lower glacis
    B.chamf(armA,2.52,.44,1.38,0,2.24,-.06,arm,0,0,0,'panel',.08); // flat fortress roof slab
    for(const s of [-1,1]){
      B.chamf(armA,.68,1.04,1.56,s*1.20,1.76,-.02,arm,0,0,s*-.12,'panel',.08); // towering bunker corner pauldrons
      B.chamf(armA,.56,.88,1.36,s*1.22,.78,0,arm2,0,0,0,'panel',.06); // flank fortress skirts
      // Chest/shoulder shield projector emitter prongs
      B.cyl(torA,.18,.22,.34,s*1.04,1.62,-.92,dk2,'z',6);
      B.ring(glowA,.18,.04,s*1.04,1.62,-1.10,0x7fe8ff,'z',6);
    }
  }else{
    // STRIDER: Sleek humanoid power armor exo-suit, sculpted armored helmet, wraparound visor & twin dorsal jump-jets
    B.chamf(torA,.86,.82,.92,0,1.46,-.74,arm,0,0,0,'panel',.14); // sculpted armored exo-helmet
    B.chamf(torA,.72,.28,.42,0,1.08,-.94,arm2,0,0,0,'panel',.05); // armored jaw/chin guard
    B.chamf(glowA,.78,.24,.14,0,1.40,-1.10,visCol,0,0,0,'solid',.04); // wraparound tactical visor at (0,1.40,-1.10)
    B.cyl(torA,.04,.05,.62,.46,1.92,-.44,chr,'y',6,-.22); // helmet comms antenna
    // Compact exo-frame chest harness & twin angled dorsal jump-pack thrusters
    B.trap(armA,1.12,1.48,.94,.32,0,1.04,-.64,arm,-.08,0,0,'panel');
    B.chamf(armA,1.18,.26,.68,0,1.98,-.06,armH,0,0,0,'panel',.06); // padded exo collar
    for(const s of [-1,1]){
      B.chamf(armA,.44,.42,.88,s*.94,1.76,-.02,arm,0,0,s*-.28,'panel',.08); // compact sloped exo pauldrons
      B.chamf(torA,.34,.92,.44,s*.46,1.24,.78,dk2,-.16,0,s*.1,'solid',.06); // twin dorsal jump-jet pods
      B.cyl(torA,.16,.22,.36,s*.48,.70,.92,dk,'y',8,.32); // thruster bell
      B.cyl(glowA,.14,.14,.08,s*.48,.52,.98,visCol,'y',8,.32); // glowing jump-jet exhaust
    }
  }

  // 14. HINGED FRONT COCKPIT HATCH (pivoted at torso local (0, 0.36, -0.90), swings open when kneeling/boarding!)
  const hatA=[];
  B.chamf(hatA,cls===4?1.32:cls===2||cls===3?.88:1.06,.76,.18,0,.40,-.04,arm,0,0,0,'hatch',.05);
  B.chamf(hatA,.48,.07,.10,0,.64,-.15,chr,0,0,0,'solid',.015); // top grab bar
  B.chamf(hatA,.36,.07,.10,0,.18,-.15,haz,0,0,0,'solid',.015); // bottom release handle
  for(const s of [-1,1])B.piston(hatA,[s*.44,.04,.06],[s*.44,.32,-.02],.038,dk,chr);

  // 11. LEFT ARM (pivoted at (-shX, 1.48, 0) in torso space)
  const armLA=[];
  B.sph(armLA,.28*armW,0,0,0,dk2);
  B.chamf(armLA,.54*armW,.92,.56*armW,-.06,-.46,0,arm,0,0,.08,'panel',.07);
  B.piston(armLA,[-.28*armW,-.12,.16],[-.24*armW,-.86,.18],.06,dk,chr);
  B.cyl(armLA,.22*armW,.22*armW,.56*armW,-.08,-.94,0,dk,'x',8); // elbow
  B.chamf(armLA,.52*armW,.48,1.16,-.10,-1.02,-.52,arm2,0,0,0,'panel',.07); // heavy forearm
  B.chamf(armLA,.46*armW,.42,.44,-.10,-1.02,-1.22,dk2,0,0,0,'solid',.05); // armored fist / fingers
  B.box(armLA,.44*armW,.10,.10,-.10,-.82,-1.02,team);
  if(cls===4){
    // Bastion heavy left bulwark shield projector arm!
    B.chamf(armLA,.32,1.22,1.38,-.44,-.96,-.66,arm,0,0,0,'panel',.07);
    B.box(armLA,.36,.16,1.26,-.46,-1.44,-.66,0xffffff,0,0,0,'hazard');
    for(const y of [-.66,-1.26])B.cyl(armLA,.14,.18,.28,-.46,y,-1.38,0x7fe8ff,'z',6);
  }else if(cls===2){
    // Longbow forearm cluster missile pod
    B.chamf(armLA,.38,.36,.64,-.36,-.96,-.56,dk2,0,0,0,'solid',.04);
    B.box(armLA,.40,.10,.56,-.36,-.76,-.56,team);
  }else if(cls===1){
    // Ember heavy thermal gauntlet spikes
    B.chamf(armLA,.56,.54,.58,-.10,-1.02,-1.24,arm,0,0,0,'panel',.06);
    for(const k of [-1,0,1])B.box(armLA,.10,.14,.22,-.10+k*.16,-1.02,-1.56,trim);
  }else if(cls===5){
    // Strider kinetic power-fist gauntlet with glowing knuckle emitter
    B.chamf(armLA,.48,.48,.62,-.10,-1.02,-1.18,arm,0,0,0,'panel',.07);
    B.box(armLA,.42,.18,.12,-.10,-1.02,-1.52,visCol);
    B.piston(armLA,[-.26,-.82,-.34],[-.26,-1.02,-1.18],.05,dk,chr);
  }

  // 12. RIGHT GUN ARM (pivoted at (+shX, 1.48, 0) in torso space)
  const armRA=[];
  B.sph(armRA,.28*armW,0,0,0,dk2);
  B.chamf(armRA,.54*armW,.86,.56*armW,.06,-.44,0,arm,0,0,-.08,'panel',.07);
  B.piston(armRA,[.28*armW,-.12,.16],[.24*armW,-.82,.18],.06,dk,chr);
  B.cyl(armRA,.22*armW,.22*armW,.56*armW,.08,-.90,0,dk,'x',8);
  B.cable(armRA,[.22*armW,-.22,.28],[.14,-.94,.18],.22,.055,0x14181c);
  if(cls===0){
    // Vanguard chaingun receiver & ammo drum (barrels are in rotating `weapon` mesh!)
    B.chamf(armRA,.64,.62,1.56,.10,-.96,-.64,dk2,0,0,0,'panel',.07);
    B.chamf(armRA,.68,.24,.96,.10,-.66,-.52,arm,0,0,0,'panel',.05);
    B.cyl(armRA,.32,.32,.46,.42,-1.12,-.36,arm2,'x',10); // side ammo drum
    B.box(armRA,.58,.12,.12,.10,-.66,-1.24,0xffffff,0,0,0,'hazard');
  }else if(cls===1){
    // Ember thermite flame cannon chassis & pressurized side tank
    B.chamf(armRA,.74,.72,1.62,.10,-.96,-.66,arm2,0,0,0,'panel',.09);
    B.cyl(armRA,.22,.22,1.12,.48,-.96,-.56,trim,'z',8); // side fuel cylinder
    B.cable(armRA,[.48,-.86,.08],[.12,-.68,-.22],.14,.05,0x14181c);
    B.box(armRA,.68,.12,.56,.10,-.58,-.82,0xffffff,0,0,0,'hazard');
  }else if(cls===2){
    // Longbow extra-long twin electromagnetic rail cannon!
    B.chamf(armRA,.52,.52,1.42,.08,-.96,-.56,arm,0,0,0,'panel',.06);
    B.chamf(armRA,.24,.28,.96,.08,-.64,-.68,dk2,0,0,0,'solid',.04); // top optic rail
    for(const s of [-1,1]){
      B.chamf(armRA,.11,.22,3.15,.08+s*.17,-.96,-2.45,dk2,0,0,0,'solid',.025); // long twin rails
      B.box(armRA,.06,.08,2.85,.08+s*.10,-.96,-2.35,visCol); // inner glowing accelerator track
    }
    for(let k=0;k<4;k++)B.box(armRA,.46,.08,.12,.08,-.96,-1.55-k*.62,arm2); // rail clamps
  }else if(cls===3){
    // Duelist quad-bore scatter cannon
    B.chamf(armRA,.64,.52,1.52,.10,-.96,-.66,arm,0,0,0,'panel',.07);
    B.chamf(armRA,.72,.28,.96,.10,-.96,-1.36,dk,0,0,0,'solid',.05);
    for(const x of [-.18,.18])for(const y of [-.08,.08])B.cyl(armRA,.085,.085,.62,.10+x,-.96+y,-1.88,dk2,'z',6);
    B.box(armRA,.66,.08,.48,.10,-.76,-1.36,trim);
  }else if(cls===4){
    // Bastion heavy siege cannon breech & autoloader drum (barrel kicks back in `weapon` mesh!)
    B.chamf(armRA,.84,.82,1.76,.14,-.96,-.62,arm,0,0,0,'panel',.09);
    B.cyl(armRA,.38,.38,.56,.54,-1.04,-.24,dk2,'x',10); // artillery drum
    for(const s of [-1,1])B.piston(armRA,[.14+s*.32,-.56,-.06],[.14+s*.32,-.56,-1.42],.075,dk,chr);
    B.box(armRA,.78,.14,.14,.14,-.56,-1.36,0xffffff,0,0,0,'hazard');
  }else{
    // Strider compact forearm pulse carbine chassis & energy capacitor
    B.chamf(armRA,.44,.42,1.18,.08,-.94,-.56,arm,0,0,0,'panel',.06);
    B.chamf(armRA,.24,.18,.74,.08,-.68,-.66,dk2,0,0,0,'solid',.03); // top optic rail
    B.box(armRA,.48,.09,.56,.08,-.94,-.72,visCol); // side pulse accelerator strip
  }

  // 13. CLASS-SPECIFIC MOVABLE WEAPON / STABILIZER / SWORD MESH
  const wepA=[];
  if(cls===0){
    // Vanguard rotating 6-barrel chaingun cluster (mounted on armR at [.10, -.96, -1.42])
    for(let k=0;k<6;k++){const an=k/6*Math.PI*2;B.cyl(wepA,.065,.065,1.65,Math.cos(an)*.18,Math.sin(an)*.18,-.82,dk2,'z',6)}
    B.cyl(wepA,.28,.28,.14,0,0,-.42,dk,'z',10);B.cyl(wepA,.28,.28,.14,0,0,-1.28,chr,'z',10);
  }else if(cls===1){
    // Ember wide-bore furnace burner nozzle (mounted on armR at [.10, -.96, -1.46])
    B.cyl(wepA,.34,.28,.92,0,0,-.46,dk,'z',10);
    B.ring(wepA,.32,.05,0,0,-.90,trim,'z',10);
    for(let k=0;k<4;k++){const an=k*Math.PI/2+.4;B.box(wepA,.08,.08,.44,Math.cos(an)*.32,Math.sin(an)*.32,-.86,chr)}
    B.cyl(wepA,.22,.22,.08,0,0,-.88,0xffa82a,'z',8);
  }else if(cls===2){
    // Longbow folding dorsal recoil stabilizers (mounted on torso upper back [0, 1.88, 0.88] — pivots open when firing/flying!)
    for(const s of [-1,1]){
      B.trap(wepA,.24,.08,1.58,.36,s*.74,.28,.16,arm,-.18,s*.24,s*-1.18,'panel');
      B.box(wepA,.08,1.22,.10,s*.82,.34,.22,visCol,-.18,s*.24,s*-1.18);
      B.box(wepA,.22,.22,.38,s*1.22,.56,.18,0xffffff,-.18,s*.24,s*-1.18,'hazard');
    }
  }else if(cls===3){
    // Duelist 3.8 m Long Titan Sword (stowed on back, drawn forward to strike!)
    B.chamf(wepA,.14,.68,.16,0,-.42,0,dk,0,0,0,'solid',.02); // hilt
    B.chamf(wepA,.48,.12,.22,0,-.06,0,arm2,0,0,0,'panel',.03); // crossguard
    B.chamf(wepA,.08,2.65,.34,0,1.32,0,chr,0,0,0,'panel',.02); // broad blade fuller
    B.trap(wepA,.34,.04,.58,.08,0,2.92,0,chr,0,Math.PI/2,0,'solid'); // pointed tip
    B.box(wepA,.10,2.85,.07,0,1.42,-.18,visCol); // glowing energy edge!
  }else if(cls===4){
    // Bastion heavy recoiling siege artillery barrel (mounted on armR at [.14, -.96, -1.48])
    B.cyl(wepA,.24,.28,1.88,0,0,-.94,dk2,'z',10);
    B.chamf(wepA,.62,.48,.52,0,0,-1.88,dk,0,0,0,'solid',.06); // slotted muzzle brake
    B.ring(wepA,.30,.05,0,0,-1.48,haz,'z',10);
  }else{
    // Strider twin-shroud pulse carbine barrel (mounted on armR at [.08, -.94, -1.18])
    B.cyl(wepA,.11,.13,1.18,0,0,-.58,dk2,'z',8);
    B.chamf(wepA,.32,.14,.86,0,.14,-.46,arm2,0,0,0,'panel',.03);
    B.box(wepA,.08,.08,.96,0,0,-.62,visCol);
    B.ring(wepA,.14,.03,0,0,-1.12,visCol,'z',8);
  }

  const rig={
    hipX,shX,
    pelvis:B.finish(pelA,.04),
    thighL:mkThigh(-1),shinL:mkShin(-1),footL:mkFoot(),
    thighR:mkThigh(1),shinR:mkShin(1),footR:mkFoot(),
    torso:B.finish(torA,.045),
    armor:B.finish(armA,.045),
    glow:B.finish(glowA,0),
    armL:B.finish(armLA,.038),
    armR:B.finish(armRA,.038),
    weapon:B.finish(wepA,.032),
    hatch:B.finish(hatA,.03),
  };
  B.disposeTemps();
  return _tGeoCache[key]=rig;
}

/* ---------- makeTitan(i, col): <= 14 body draw calls (+ optional shield), all 5 styles ---------- */
function makeTitan(i,col){
  const cls=clamp(i|0,0,TCLASS.length-1),K=TCLASS[cls],st=S.style|0;
  const teamHex=col!==undefined?col:K.trim;
  const rig=buildTitanRigGeos(cls,st,teamHex);
  const bodyMat=titanBodyMat(cls,st,false);
  const g=new THREE.Group();
  const bodyMeshes=[];
  const mkM=(geo,mat,shadow,trackBody)=>{
    if(!geo)return null;
    const m=new THREE.Mesh(geo,mat);
    if(shadow)m.castShadow=true;
    m.userData.ol=1; // Comic outlines already baked into geometry (0 extra draw calls)
    if(trackBody)bodyMeshes.push(m);
    return m;
  };

  // Pelvis (1)
  const pelvis=new THREE.Group();g.add(pelvis);
  pelvis.add(mkM(rig.pelvis,bodyMat,true,true));

  // Legs with Hip -> Knee -> Ankle hierarchy (6 meshes)
  const mkLeg=(s,tG,sG,fG)=>{
    const hip=new THREE.Group();hip.position.set(s*rig.hipX,2.55,0);g.add(hip);
    hip.add(mkM(tG,bodyMat,true,true));
    const knee=new THREE.Group();knee.position.set(0,-1.20,0);hip.add(knee);
    knee.add(mkM(sG,bodyMat,true,true));
    const ankle=new THREE.Group();ankle.position.set(0,-1.08,0);knee.add(ankle);
    ankle.add(mkM(fG,bodyMat,true,true));
    return {hip,knee,ankle};
  };
  const L=mkLeg(-1,rig.thighL,rig.shinL,rig.footL);
  const R=mkLeg(1,rig.thighR,rig.shinR,rig.footR);

  // Torso group pivots at waist y=2.80 (allows torso-turns-before-legs + recoil!)
  const torso=new THREE.Group();torso.position.set(0,2.80,0);g.add(torso);
  const torsoM=mkM(rig.torso,bodyMat,true,true);torso.add(torsoM); // (8)
  const armorM=mkM(rig.armor,bodyMat,true,true);torso.add(armorM); // (9) hidden below 35% hull
  const glowM=mkM(rig.glow,TITAN_GLOW_MAT,false,false);torso.add(glowM); // (10) visor + vents + battery

  // Hinged front cockpit hatch (11)
  const hatch=new THREE.Group();hatch.position.set(0,.36,-.90);torso.add(hatch);
  hatch.add(mkM(rig.hatch,bodyMat,true,true));

  // Articulated Left & Right arms (12, 13)
  const armL=new THREE.Group();armL.position.set(-rig.shX,1.48,0);torso.add(armL);
  armL.add(mkM(rig.armL,bodyMat,true,true));
  const armR=new THREE.Group();armR.position.set(rig.shX,1.48,0);torso.add(armR);
  armR.add(mkM(rig.armR,bodyMat,true,true));

  // Class-specific movable weapon / stabilizers / sword (14)
  const weapon=new THREE.Group();
  const wM=mkM(rig.weapon,bodyMat,true,true);weapon.add(wM);
  if(cls===0){weapon.position.set(.10,-.96,-1.42);armR.add(weapon)}
  else if(cls===1){weapon.position.set(.10,-.96,-1.46);armR.add(weapon)}
  else if(cls===2){weapon.position.set(0,1.88,.82);torso.add(weapon)}
  else if(cls===3){weapon.position.set(0,1.25,1.02);weapon.rotation.set(.08,0,.56);torso.add(weapon)}
  else if(cls===4){weapon.position.set(.14,-.96,-1.48);armR.add(weapon)}
  else{weapon.position.set(.08,-.94,-1.18);armR.add(weapon)}
  if(K.sc)g.scale.setScalar(K.sc);

  // Ember furnace heat shimmer effect (marked fx=1)
  let shimmer=null;
  if(cls===1){shimmer=new THREE.Mesh(_tShmGeo,TITAN_SHIMMER_MAT);shimmer.userData.fx=1;shimmer.userData.ol=1;torso.add(shimmer)}

  // Shield dome effect (kept hidden unless b.shT > 0)
  const sh=new THREE.Mesh(TITAN_SHIELD_GEO,TITAN_SHIELD_MAT);
  sh.position.y=3;sh.visible=false;sh.userData.fx=1;g.add(sh);

  g.userData.cls=cls;g.userData.style=st;g.userData.hipX=rig.hipX;g.userData.shX=rig.shX;
  g.userData.legs=[L.hip,R.hip];g.userData.knees=[L.knee,R.knee];g.userData.ankles=[L.ankle,R.ankle];
  g.userData.pelvis=pelvis;g.userData.torso=torso;g.userData.armor=armorM;g.userData.glow=glowM;
  g.userData.hatch=hatch;g.userData.arms=[armL,armR];g.userData.weapon=weapon;g.userData.shimmer=shimmer;
  g.userData.shield=sh;g.userData.bodyMeshes=bodyMeshes;g.userData.dmgStage=0;
  g.userData.anim={t:Math.random()*6,walk:0,stepSide:0,legYaw:null,kneel:0,spinV:0,swordT:0,smokeT:0,sparkT:0,heatT:0,dashT:0,prevSpd:0,collapseP:0};

  // Start in grounded combat-ready stance (no T-pose in menu preview!)
  animateTitan(g,{ground:true,spd:0,preview:true},0);
  return g;
}

/* ---------- 4-stage visible hull damage (clean, <60% scratched+smoke, <35% armor off, <25% fire+sparks) ---------- */
function updateTitanDamage(mesh,hpR,dt,pos){
  const u=mesh.userData;if(!u||!u.bodyMeshes)return;
  const stage=hpR<=.25?3:hpR<=.35?2:hpR<=.60?1:0;
  if(stage!==u.dmgStage){
    const prev=u.dmgStage;u.dmgStage=stage;
    const mat=titanBodyMat(u.cls,u.style,stage>=1);
    for(const m of u.bodyMeshes)m.material=mat;
    if(u.armor)u.armor.visible=stage<2;
    // Burst of blown armor plates when crossing below 35% hull!
    if(stage>=2&&prev<2&&pos){
      burst([pos[0],pos[1]+3.8,pos[2]],TCLASS[u.cls].col,10,7,.9);
      burst([pos[0],pos[1]+3.8,pos[2]],0xffa830,8,6,.5);
    }
  }
  if(!pos||dt<=0)return;
  const A=u.anim;
  if(stage>=1){
    A.smokeT-=dt;
    if(A.smokeT<=0){
      A.smokeT=stage>=3?.09:stage>=2?.14:.26;
      burst([pos[0]+rnd(-.9,.9),pos[1]+4.2+rnd(-.4,.8),pos[2]+rnd(-.9,.9)],stage>=2?0x2d3034:0x585c60,stage>=2?2:1,2.2,.95);
    }
  }
  if(stage>=3){
    A.sparkT-=dt;
    if(A.sparkT<=0){
      A.sparkT=.08;
      burst([pos[0]+rnd(-1,1),pos[1]+3.6+rnd(-.6,1.2),pos[2]+rnd(-1,1)],Math.random()<.5?0xff5a18:0xffd84a,3,5.5,.45);
      if(Math.random()<.5)burst([pos[0]+rnd(-1,1),pos[1]+4.1,pos[2]+rnd(-1,1)],0x9ff3ff,2,6.5,.28);
    }
  }
}

/* ---------- code-driven Titan animation (heavy steps, landing pause, torso lead, recoil, dash, kneel, land, collapse) ---------- */
function animateTitan(mesh,st,dt){
  const u=mesh.userData;if(!u||!u.torso)return;
  const A=u.anim;st=st||{};dt=dt||0;A.t+=dt;
  const [legL,legR]=u.legs,[kneeL,kneeR]=u.knees,[ankL,ankR]=u.ankles;
  const [armL,armR]=u.arms,torso=u.torso,pelvis=u.pelvis,hatch=u.hatch,wep=u.weapon;
  const cls=u.cls,hx_=u.hipX,far=(st.dist||0)>75;

  // --- Collapse on death ---
  if(st.collapse){
    const p=clamp(st.collapseP||0,0,1),e=p*p*(3-2*p),k1=clamp(p*2.1,0,1),fall=clamp((p-.18)/.82,0,1),f2=fall*fall;
    const drop=k1*1.35+f2*.9;
    pelvis.position.set(0,-drop,0);
    legL.position.set(-hx_,2.55-drop,0);legR.position.set(hx_,2.55-drop,0);
    legL.rotation.set(.95*k1,0,-.15*e);kneeL.rotation.set(-1.55*k1,0,0);ankL.rotation.set(.6*k1,0,0);
    legR.rotation.set(.55*k1,0,.18*e);kneeR.rotation.set(-1.35*k1,0,0);ankR.rotation.set(.8*k1,0,0);
    torso.position.set(0,2.80-drop,0);
    torso.rotation.set(-1.28*f2,.28*e,(st.collapseSide||1)*.48*f2);
    armL.rotation.set(.45*e,0,-.55*e);armR.rotation.set(.65*e,0,.45*e);
    hatch.rotation.x=.65*f2;
    return;
  }

  // Damage update when hpR supplied
  if(st.hpR!==undefined)updateTitanDamage(mesh,st.hpR,dt,far?null:st.pos);

  // Torso turns BEFORE the legs (torso world yaw stays EXACTLY st.yaw so visor stays locked on headBox!)
  let torsoLead=0;
  if(st.yaw!==undefined){
    if(A.legYaw===null||dt<=0)A.legYaw=st.yaw;
    else A.legYaw=_tLerpAng(A.legYaw,st.yaw,dt*((st.spd||0)>1?5.5:3.2));
    const diff=_tWrapAng(st.yaw-A.legYaw);
    torsoLead=clamp(diff,-.62,.62);
    A.legYaw=_tWrapAng(st.yaw-torsoLead);
    mesh.rotation.y=A.legYaw;
  }

  // --- Falling from sky ---
  if(st.falling){
    pelvis.position.set(0,.2,0);
    legL.position.set(-hx_,2.75,0);legR.position.set(hx_,2.75,0);
    legL.rotation.set(.48,0,-.1);kneeL.rotation.set(-.88,0,0);ankL.rotation.set(.4,0,0);
    legR.rotation.set(.32,0,.1);kneeR.rotation.set(-.72,0,0);ankR.rotation.set(.4,0,0);
    torso.position.set(0,3.0,0);torso.rotation.set(-.18,0,0);
    armL.rotation.set(.35,0,-.32);armR.rotation.set(.25,0,.22);
    hatch.rotation.x=0;
    return;
  }

  // Smooth kneel (boarding/ready) & landing stand-up blend
  const targetKneel=st.kneel?1:0;
  A.kneel+=(targetKneel-A.kneel)*(dt?Math.min(1,dt*4.5):1);
  const landK=clamp((st.landT||0)/.95,0,1),landPose=landK*landK*(3-2*landK);
  const crouch=Math.max(A.kneel,landPose);

  const spd=st.spd||0,ground=st.ground!==false,rec=clamp(st.recoil||0,0,1);
  // Detect burst speed / dash thruster flare
  if(spd-A.prevSpd>4.5&&dt>0)A.dashT=.32;
  A.prevSpd=spd;if(A.dashT>0)A.dashT=Math.max(0,A.dashT-dt);
  const dashK=clamp(A.dashT/.32,0,1);

  let hipY=0,ux=0,uy=torsoLead,uz=0;
  let lRx=0,lkRx=0,laRx=0,rRx=0,rkRx=0,raRx=0;
  let alX=0,alZ=0,arX=0,arZ=0;

  if(crouch>.02){
    // Deep heavy kneel for boarding OR three-point landing crouch
    const c=crouch;
    hipY=-1.05*c;
    lRx=1.08*c;lkRx=-1.52*c;laRx=.44*c;
    rRx=-.38*c;rkRx=-1.18*c;raRx=1.12*c;
    ux=-.24*c;
    alX=landPose>.2?.85*landPose:.28*c;alZ=-.16*c;
    arX=-.18*c;arZ=.12*c;
  }else if(!ground){
    // Airborne / Flight Core hover
    hipY=.08;
    lRx=.32;lkRx=-.62;laRx=.30;
    rRx=-.16;rkRx=-.44;raRx=.52;
    ux=-.08;
  }else if(spd>.35){
    // Heavy mech stride with distinct weighted landing pause & foot dust!
    const runK=clamp(spd/7,0,1),fwdSign=(st.fwd||0)<-.5?-1:1;
    const prevW=A.walk;
    A.walk+=spd*dt*(cls===5?.64:.48);
    // Shaped wave: dwells briefly near ±1 so each footstep feels heavy & planted
    const shape=p=>{const s=Math.sin(p);return Math.sign(s)*Math.pow(Math.abs(s),.72)};
    const sL=shape(A.walk),sR=shape(A.walk+Math.PI);
    const liftL=Math.max(0,Math.cos(A.walk)*fwdSign),liftR=Math.max(0,Math.cos(A.walk+Math.PI)*fwdSign);

    lRx=sL*.52*runK*fwdSign;
    rRx=sR*.52*runK*fwdSign;
    lkRx=-(liftL*.86+.08)*runK;
    rkRx=-(liftR*.86+.08)*runK;
    // Ankles counter-rotate so planted foot stays flat on the ground
    laRx=-(lRx+lkRx)*.85;
    raRx=-(rRx+rkRx)*.85;

    // Heavy impact dip right when each foot strikes ground
    const impact=Math.pow(Math.abs(Math.sin(A.walk)),3);
    hipY=-.18*impact*runK+.04*runK;
    ux=-.06*runK*fwdSign-dashK*.18;
    uz=sL*.045*runK; // subtle weight shift onto planted foot
    alX=-sL*.22*runK;

    // Trigger footstep dust puff at each heavy landing
    const stepIdx=Math.floor((A.walk+Math.PI/2)/Math.PI);
    if(stepIdx!==Math.floor((prevW+Math.PI/2)/Math.PI)&&st.pos&&!far){
      const side=(stepIdx&1)?1:-1,sy=Math.sin(mesh.rotation.y),cy=Math.cos(mesh.rotation.y);
      const fx=st.pos[0]+cy*side*hx_,fz=st.pos[2]-sy*side*hx_;
      burst([fx,st.pos[1]+.15,fz],0xb8aa94,4,3.0,.45);
    }
  }else{
    // Idle mechanical breathing & hydraulic settle
    const br=Math.sin(A.t*1.6)*.025;
    hipY=br;
    lRx=.05;lkRx=-.10;laRx=.05;
    rRx=-.05;rkRx=-.10;raRx=.15;
    if(st.preview)uy=Math.sin(A.t*.7)*.08;
  }

  // Recoil through torso & gun arm + aim pitch
  const aim=clamp(st.aim||0,-.48,.48);
  ux+=rec*.08;uy+=rec*.05;
  arX+=aim+rec*.24;
  if(st.shield&&cls===4){alX=.55;alZ=.25} // Bastion raises shield projector arm

  // Apply transforms
  pelvis.position.set(0,hipY,0);
  legL.position.set(-hx_,2.55+hipY,0);legR.position.set(hx_,2.55+hipY,0);
  legL.rotation.set(lRx,0,0);legR.rotation.set(rRx,0,0);
  if(!far){
    kneeL.rotation.set(lkRx,0,0);kneeR.rotation.set(rkRx,0,0);
    ankL.rotation.set(laRx,0,0);ankR.rotation.set(raRx,0,0);
  }else{
    kneeL.rotation.set(0,0,0);kneeR.rotation.set(0,0,0);
    ankL.rotation.set(0,0,0);ankR.rotation.set(0,0,0);
  }
  torso.position.set(0,2.80+hipY,0);
  torso.rotation.set(clamp(ux,-.32,.25),uy,clamp(uz,-.15,.15));
  armL.rotation.set(alX,0,alZ);
  armR.rotation.set(arX,0,arZ);

  // Cockpit hatch opens smoothly when kneeling for boarding
  hatch.rotation.x=A.kneel*1.05;

  // Class-specific animated weapons & signature effects
  if(cls===0){
    // Vanguard rotating chaingun
    if(rec>.1||st.core===0)A.spinV=26;
    A.spinV*=Math.exp(-dt*4);
    wep.rotation.z+=A.spinV*dt;
  }else if(cls===1){
    // Ember furnace heat shimmer planes + molten embers
    if(u.shimmer){
      const p=Math.sin(A.t*7.5);
      u.shimmer.scale.set(1+p*.08,1+Math.cos(A.t*9.2)*.14,1+p*.08);
      u.shimmer.position.y=Math.sin(A.t*6)*.08;
    }
    if(st.pos&&!far&&dt>0){
      A.heatT-=dt;
      if(A.heatT<=0){
        A.heatT=st.core===1?.05:.18;
        burst([st.pos[0]+rnd(-.9,.9),st.pos[1]+4.9,st.pos[2]+rnd(-.7,.7)],Math.random()<.5?0xff9a3a:0xffd88a,1,1.6,.55);
      }
    }
  }else if(cls===2){
    // Longbow folding dorsal stabilizers (fold sleekly back while walking, snap wide when firing or Flight Core!)
    const open=(rec>.05||st.core===2||!ground)?1:0;
    wep.rotation.x+=(-open*.68-wep.rotation.x)*(dt?Math.min(1,dt*10):1);
  }else if(cls===3){
    // Duelist draws long sword from back to strike during close combat or Sword Core!
    const draw=(st.core===3||rec>.15)?1:0;
    A.swordT+=(draw-A.swordT)*(dt?Math.min(1,dt*9):1);
    if(A.swordT>.05){
      const k=A.swordT,sl=Math.sin(A.t*9)*(.45*k);
      wep.position.set(k*-1.25,1.25-k*.65,1.02-k*2.35);
      wep.rotation.set(.08-k*1.55+sl,k*.4,.56-k*1.15);
    }else{
      wep.position.set(0,1.25,1.02);wep.rotation.set(.08,0,.56);
    }
  }else if(cls===4){
    // Bastion heavy siege barrel kicks backward along +Z on shot
    wep.position.z=-1.48+rec*.45;
  }else if(cls===5){
    // Strider pulse carbine crisp barrel recoil
    wep.position.z=-1.18+rec*.18;
  }

  // Dash, Flight Core & Overdrive Core rear thruster bursts
  if((dashK>.2||st.core===2||st.core===5)&&st.pos&&!far&&dt>0&&Math.random()<dt*26){
    const sy=Math.sin(mesh.rotation.y),cy=Math.cos(mesh.rotation.y),tsc=TCLASS[cls].sc||1;
    burst([st.pos[0]+sy*1.3*tsc,st.pos[1]+3.1*tsc,st.pos[2]+cy*1.3*tsc],cls===1?0xff7a22:cls===5?0x42f5c5:0x7fe8ff,2,4.5,.28);
  }
  // Rodeo active sparks on top battery bay
  if((st.rodeo||0)>0&&st.pos&&!far&&dt>0&&Math.random()<dt*16){
    burst([st.pos[0]+rnd(-.3,.3),st.pos[1]+5.25,st.pos[2]+rnd(-.3,.3)],0x48ff8a,2,3.5,.35);
  }
}

/* ---------- 1st-person class-specific Titan guns, Duelist sword / fist, and 3D hands on controls ---------- */
const titanArm=new THREE.Group();titanArm.visible=false;vmRoot.add(titanArm);
const titanLeftArm=new THREE.Group();titanLeftArm.visible=false;vmRoot.add(titanLeftArm);
const titanControls=new THREE.Group();titanControls.visible=false;vmRoot.add(titanControls);
const _tArmModels=[],_tLeftModels=[];
let _tArmCls=-1;

function _buildTitanVM(cls){
  const st=S.style|0,key='vm|'+cls+'|'+st;
  if(_tArmCache[key])return _tArmCache[key];
  const K=TCLASS[cls]||TCLASS[0],B=_tMaker(st===1);
  const arm=K.col,arm2=_tShade(K.col,.74),dk=0x1d2327,dk2=0x30383e,chr=0xc2ccd4,trim=K.trim;
  const vis=cls===1?0xffa82a:cls===2?0x9fe8ff:cls===3?0x9ff3ff:cls===4?0xffe066:cls===5?0x42f5c5:0x8cf4ff;
  const bodyA=[],spinA=[],recA=[],glowA=[],leftA=[],leftG=[];

  if(cls===0){
    // Vanguard 6-barrel rotating chaingun + side micro-rocket rail
    B.chamf(bodyA,.46,.46,1.34,.06,-.06,.24,arm,0,0,0,'panel',.06);
    B.chamf(bodyA,.38,.36,.78,0,0,-.62,dk2,0,0,0,'solid',.05);
    B.chamf(bodyA,.24,.24,.56,-.28,.22,-.22,dk,0,0,0,'solid',.03); // upper rocket rail pod
    B.box(bodyA,.42,.08,.12,.06,.20,-.48,0xffffff,0,0,0,'hazard');
    B.box(glowA,.06,.10,.34,-.22,.02,-.54,vis);
    for(let i=0;i<6;i++){const an=i/6*Math.PI*2;B.cyl(spinA,.042,.042,1.18,Math.cos(an)*.12,Math.sin(an)*.12,0,dk2,'z',6)}
    B.cyl(spinA,.18,.18,.08,0,0,-.38,chr,'z',10);B.cyl(spinA,.18,.18,.08,0,0,.32,dk,'z',10);
  }else if(cls===1){
    // Ember furnace flame cannon with glowing louver vents, fuel canister & spinning igniter vortex
    B.chamf(bodyA,.54,.52,1.28,.06,-.04,.16,arm,0,0,0,'panel',.08);
    B.cyl(bodyA,.26,.22,.92,0,0,-.84,dk,'z',10); // wide flame barrel
    B.cyl(bodyA,.14,.14,.86,.32,-.14,-.24,trim,'z',8); // pressurized side fuel tank
    B.box(bodyA,.46,.08,.24,.06,.26,-.24,0xffffff,0,0,0,'hazard');
    for(let k=0;k<3;k++)B.box(glowA,.08,.07,.16,-.22,-.02+k*.09,-.38-k*.2,0xff6a1a);
    B.ring(glowA,.23,.035,0,0,-1.32,0xffb830,'z',10); // glowing igniter ring
    for(let i=0;i<4;i++){const an=i*Math.PI/2;B.box(spinA,.04,.18,.08,Math.cos(an)*.09,Math.sin(an)*.09,0,0xff9a2a,0,0,an)}
  }else if(cls===2){
    // Longbow long twin-rail electromagnetic sniper cannon + glowing plasma channel
    B.chamf(bodyA,.38,.38,1.18,.04,-.06,.22,arm,0,0,0,'panel',.05);
    B.chamf(bodyA,.16,.18,.68,0,.22,-.36,dk2,0,0,0,'solid',.03); // top rangefinder optic
    for(const s of [-1,1]){
      B.chamf(recA,.085,.15,1.88,s*.13,0,-.94,dk2,0,0,0,'solid',.02); // twin recoiling rails
      B.box(glowA,.04,.05,1.62,s*.07,0,-.98,vis); // glowing plasma rail strips
    }
    for(let k=0;k<3;k++)B.box(bodyA,.34,.05,.09,0,.04,-.64-k*.42,arm2);
    B.ring(spinA,.08,.018,-.22,.02,0,vis,'x',8); // side inductor gyro ring
  }else if(cls===3){
    // Duelist wide quad-bore scatter cannon + glowing arc-wave prongs
    B.chamf(bodyA,.52,.42,1.14,.04,-.06,.2,arm,0,0,0,'panel',.06);
    B.chamf(recA,.56,.26,.78,0,0,-.66,dk,0,0,0,'solid',.04);
    for(const x of [-.14,.14])for(const y of [-.06,.06])B.cyl(recA,.062,.062,.52,x,y,-1.18,chr,'z',6);
    B.box(glowA,.48,.05,.46,0,.15,-.64,vis);
    B.ring(spinA,.06,.016,-.28,0,0,trim,'x',8);
  }else if(cls===4){
    // Bastion heavy siege artillery breech, hydraulic pistons & recoiling cannon barrel
    B.chamf(bodyA,.62,.58,1.32,.08,-.06,.24,arm,0,0,0,'panel',.08);
    B.cyl(bodyA,.24,.24,.36,.36,-.12,.06,dk2,'x',10);
    for(const s of [-1,1])B.piston(bodyA,[s*.26,.22,.22],[s*.26,.22,-.76],.045,dk,chr);
    B.box(bodyA,.52,.08,.12,.08,.26,-.36,0xffffff,0,0,0,'hazard');
    B.cyl(recA,.17,.20,1.28,0,0,-.96,dk2,'z',10); // recoiling heavy siege barrel
    B.chamf(recA,.42,.34,.36,0,0,-1.56,dk,0,0,0,'solid',.05); // slotted muzzle brake
    B.box(glowA,.06,.12,.22,-.26,.04,-.38,0xffe066);
    B.ring(spinA,.07,.018,-.32,-.04,0,0xffe066,'x',8);
  }else{
    // Strider compact exo-suit Pulse Carbine with twin glowing teal rails & spinning capacitor ring
    B.chamf(bodyA,.34,.34,1.04,.04,-.04,.16,arm,0,0,0,'panel',.05);
    B.chamf(bodyA,.16,.12,.58,0,.18,-.22,dk2,0,0,0,'solid',.025); // holographic rail
    B.cyl(recA,.085,.095,.96,0,0,-.78,dk2,'z',8); // recoiling pulse barrel
    B.chamf(recA,.26,.11,.68,0,.12,-.68,arm2,0,0,0,'panel',.025);
    for(const s of [-1,1])B.box(glowA,.035,.045,1.02,s*.13,0,-.64,vis); // twin glowing pulse strips
    B.ring(glowA,.10,.022,0,0,-1.28,vis,'z',8); // glowing muzzle ring
    B.ring(spinA,.07,.018,-.22,0,0,vis,'x',8); // side pulse inductor ring
  }

  // Left melee weapon: Duelist gets the giant glowing Titan Sword; Strider gets a kinetic Power Fist; others get a massive armored Titan Fist!
  if(cls===3){
    B.chamf(leftA,.11,.42,.12,0,-.34,0,dk,0,0,0,'solid',.02);
    B.chamf(leftA,.34,.09,.16,0,-.08,0,arm2,0,0,0,'panel',.02);
    B.chamf(leftA,.06,1.65,.22,0,.78,0,chr,0,0,0,'panel',.015);
    B.trap(leftA,.22,.03,.38,.06,0,1.78,0,chr,0,Math.PI/2,0,'solid');
    B.box(leftG,.075,1.82,.05,0,.86,-.12,0x8cf4ff);
  }else if(cls===5){
    B.chamf(leftA,.34,.32,.76,0,0,.28,arm,0,0,0,'panel',.05);
    B.chamf(leftA,.40,.36,.40,0,0,-.24,dk2,0,0,0,'solid',.05);
    B.box(leftA,.38,.12,.12,0,.02,-.44,chr);
    B.box(leftG,.36,.12,.08,0,.02,-.48,vis); // glowing kinetic knuckle emitter
    B.box(leftG,.08,.08,.54,-.18,.14,-.04,vis);
  }else{
    B.chamf(leftA,.42,.40,.84,0,0,.32,arm,0,0,0,'panel',.06);
    B.chamf(leftA,.46,.42,.44,0,0,-.26,dk2,0,0,0,'solid',.05);
    B.box(leftA,.44,.14,.14,0,.04,-.48,chr); // brass/steel knuckle plate
    B.box(leftG,.34,.06,.08,0,.22,-.18,trim);
  }

  const out={
    body:B.finish(bodyA,.016),spin:B.finish(spinA,.012),recoil:B.finish(recA,.014),
    glow:B.finish(glowA,0),left:B.finish(leftA,.014),leftG:B.finish(leftG,0),
    mzZ:[ -1.85, -1.45, -2.05, -1.55, -1.82, -1.58 ][cls],
    spinPos:[ [0,0,-1.18], [0,0,-1.28], [0,0,-.34], [0,0,-.38], [0,0,-.36], [0,0,-.32] ][cls]
  };
  B.disposeTemps();
  return _tArmCache[key]=out;
}

function buildTitanControls(){
  while(titanControls.children.length){const o=titanControls.children[0];titanControls.remove(o);freeGeo(o)}
  const st=S.style|0,sk=SHOOTERS[S.shooter]||SHOOTERS[0];
  const B=_tMaker(st===1),mat=titanBodyMat(0,st,false);
  const glv=0x1a2024,arm=sk.a,mt=0x58626a,acc=0xff7a2e;
  const mkStick=isR=>{
    const a=[],g=[],s=isR?1:-1;
    // Console base boot
    B.chamf(a,.22,.10,.26,0,-.14,.02,0x14181c,0,0,0,'solid',.02);
    // Control grip shaft & trigger guard
    B.cyl(a,.036,.042,.22,0,-.02,0,mt,'y',8,.18);
    B.chamf(a,.09,.12,.09,0,.08,-.03,glv,0,0,0,'solid',.02); // gloved palm & fingers
    B.chamf(a,.095,.05,.055,0,.11,-.07,arm,0,0,0,'solid',.012); // armored knuckle guard
    B.chamf(a,.085,.085,.26,s*.04,.02,.14,arm,-.22,s*-.25,0,'panel',.018); // pilot wrist bracer
    B.box(g,.03,.02,.04,0,.14,-.04,isR?acc:0x48e8d0); // grip status LED
    const grp=new THREE.Group();
    const bm=new THREE.Mesh(B.finish(a,.008),mat);bm.userData.ol=1;grp.add(bm);
    const gm=new THREE.Mesh(B.finish(g,0),TITAN_GLOW_MAT);gm.userData.ol=1;grp.add(gm);
    return grp;
  };
  const leftStick=mkStick(false);leftStick.position.set(-.44,-.44,-.52);
  const rightStick=mkStick(true);rightStick.position.set(.40,-.44,-.52);
  titanControls.add(leftStick);titanControls.add(rightStick);
  titanControls.userData={left:leftStick,right:rightStick,style:st,shooter:S.shooter};
  B.disposeTemps();
}

function setTitanArmClass(cls){
  cls=clamp(cls|0,0,TCLASS.length-1);_tArmCls=cls;
  const st=S.style|0,g=_buildTitanVM(cls),mat=titanBodyMat(cls,st,false);
  while(titanArm.children.length){const o=titanArm.children[0];titanArm.remove(o);freeGeo(o)}
  while(titanLeftArm.children.length){const o=titanLeftArm.children[0];titanLeftArm.remove(o);freeGeo(o)}
  const addM=(p,geo,m)=>{if(!geo)return null;const x=new THREE.Mesh(geo,m);x.userData.ol=1;p.add(x);return x};
  addM(titanArm,g.body,mat);
  const recG=new THREE.Group();addM(recG,g.recoil,mat);titanArm.add(recG);
  addM(titanArm,g.glow,TITAN_GLOW_MAT);
  const spin=new THREE.Group();spin.position.set(...g.spinPos);addM(spin,g.spin,mat);titanArm.add(spin);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),flashMat);f.position.set(0,0,g.mzZ);f.visible=false;titanArm.add(f);
  titanArm.userData.spin=spin;titanArm.userData.flash=f;titanArm.userData.recG=recG;titanArm.userData.cls=cls;titanArm.userData.rec=0;
  titanArm.scale.setScalar(.62);
  addM(titanLeftArm,g.left,mat);addM(titanLeftArm,g.leftG,TITAN_GLOW_MAT);
  titanLeftArm.scale.setScalar(.62);titanLeftArm.userData.cls=cls;
  buildTitanControls();
}

function updateTitanVM(dt,sx,sy,by,bobVal){
  const cls=TITAN.cls|0;
  if(_tArmCls!==cls||(titanControls.userData&&titanControls.userData.shooter!==S.shooter))setTitanArmClass(cls);
  const u=titanArm.userData;
  const boardK=clamp((TITAN.boardT||0)/.78,0,1),bs=boardK*boardK*(3-2*boardK);
  if(flashT>0)u.rec=1;
  u.rec=(u.rec||0)*Math.exp(-dt*14);
  const hs=hyp(P.v[0],P.v[2]),stepDip=P.ground&&hs>1?Math.pow(Math.abs(Math.sin(bobVal*.55)),3)*.04:0;

  // Position bespoke class weapon on lower-right (lifts up smoothly during boarding!)
  titanArm.position.set(.62-sx,-.60+sy+by*1.6-stepDip-bs*.45,-.68+u.rec*.08+bs*.18);
  titanArm.rotation.set(u.rec*.08-bs*.35,0,bs*.18);
  if(u.recG)u.recG.position.z=u.rec*(cls===4?.34:cls===2?.14:.08);
  u.flash.visible=flashT>0;u.flash.rotation.z=Math.random()*3;

  // 3D pilot hands gripping left throttle & right firing stick (hidden for Strider power armor, which is worn rather than piloted)
  titanControls.visible=cls!==5;
  const cu=titanControls.userData;
  if(cu&&cu.left&&cu.right){
    const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0),rt=(keys.KeyD?1:0)-(keys.KeyA?1:0);
    cu.left.rotation.set(-fw*.28-bs*.3,0,-rt*.22);
    cu.left.position.set(-.44-sx*.25,-.45+sy*.25-stepDip*.5-bs*.22,-.52);
    cu.right.rotation.set(clamp(sy*3,-.25,.25)+u.rec*.14-bs*.3,0,clamp(-sx*3,-.28,.28));
    cu.right.position.set(.40-sx*.25,-.45+sy*.25-stepDip*.5-bs*.22,-.52+u.rec*.03);
  }

  // Left Titan melee fist / Duelist Titan Sword / Strider Power Fist (visible during melee swing, Duelist Sword Core, or Strider Overdrive Core!)
  const swordCore=(cls===3&&P.coreT>0),overCore=(cls===5&&P.coreT>0);
  const melOn=P.melT>0;
  titanLeftArm.visible=melOn||swordCore||overCore;
  if(melOn){
    const k=clamp(1-P.melT/P.melS,0,1),s=k*k*(3-2*k),up=Math.sin(k*Math.PI);
    if(cls===3){
      // Giant diagonal Titan Sword cleave!
      titanLeftArm.position.set(-.72+1.52*s,-.12-.36*s+.14*up,-.74-.24*up);
      titanLeftArm.rotation.set(.35-1.15*s,-.9+2.1*s,-.65+1.95*s);
    }else{
      // Heavy hydraulic Titan Fist punch!
      titanLeftArm.position.set(-.58+.42*up,-.42+.18*up,-.56-.72*up);
      titanLeftArm.rotation.set(.18*up,.32*up,-.12*up);
    }
  }else if(swordCore){
    // Duelist holds glowing Titan Sword ready along left edge during Sword Core
    titanLeftArm.position.set(-.68-sx*.4,-.42+sy*.4+by*1.4,-.72);
    titanLeftArm.rotation.set(-.32,.28,-.38+Math.sin(performance.now()*.008)*.04);
  }else if(overCore){
    // Strider holds glowing Power Fist raised along left edge during Overdrive Core
    titanLeftArm.position.set(-.62-sx*.35,-.44+sy*.35+by*1.2,-.64);
    titanLeftArm.rotation.set(.12,.22,-.14+Math.sin(performance.now()*.012)*.05);
  }
}

/* ---------- 3D Titan effects: shockwave dust rings, Titanfall re-entry streak, collapsing wrecks ---------- */
const TITAN_FX=[],TITAN_WRECKS=[];

function spawnTitanRing(p,col,r0,r1,life){
  const mat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(_tRingGeo,mat);
  m.position.set(p[0],p[1]+.14,p[2]);m.scale.setScalar(r0);scene.add(m);
  TITAN_FX.push({m,mat,t:0,life:life||.65,r0,r1,kind:'ring'});
}
function spawnTitanPillar(p,col,r,life){
  const mat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(_tBeamGeo,mat);
  m.position.set(p[0],p[1]+80,p[2]);m.scale.set(r||1.6,1,r||1.6);scene.add(m);
  TITAN_FX.push({m,mat,t:0,life:life||.7,r0:r||1.6,r1:(r||1.6)*2.4,kind:'pillar'});
}
function makeDropStreak(col){
  const mat=new THREE.MeshBasicMaterial({color:col||0xffaa44,transparent:true,opacity:.78,depthWrite:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(_tStreakGeo,mat);m.userData.fx=1;return m;
}
function spawnTitanWreck(mesh,pos,yaw,cls){
  if(!mesh){mesh=makeTitan(cls);scene.add(mesh)}
  // Strip any floating nameTag sprite from dying wreck
  for(let i=mesh.children.length-1;i>=0;i--)if(mesh.children[i].isSprite){const sp=mesh.children[i];mesh.remove(sp);freeGeo(sp)}
  if(mesh.userData.shield)mesh.userData.shield.visible=false;
  mesh.visible=true;mesh.position.set(pos[0],pos[1],pos[2]);mesh.rotation.set(0,yaw||0,0);
  updateTitanDamage(mesh,.1,0,null);
  TITAN_WRECKS.push({mesh,p:pos.slice(),t:0,dur:1.8,side:Math.random()<.5?-1:1,hitG:false});
}
function updateTitanFx(dt){
  for(let i=TITAN_FX.length-1;i>=0;i--){
    const f=TITAN_FX[i];f.t+=dt;const k=clamp(f.t/f.life,0,1);
    if(f.kind==='ring'){
      const s=f.r0+(f.r1-f.r0)*(1-(1-k)*(1-k));
      f.m.scale.setScalar(s);f.mat.opacity=.82*(1-k);
    }else if(f.kind==='pillar'){
      const s=f.r0+(f.r1-f.r0)*k;
      f.m.scale.set(s,1,s);f.mat.opacity=.65*(1-k);
    }
    if(k>=1){scene.remove(f.m);f.mat.dispose();TITAN_FX.splice(i,1)}
  }
  for(let i=TITAN_WRECKS.length-1;i>=0;i--){
    const w=TITAN_WRECKS[i];w.t+=dt;const p=clamp(w.t/w.dur,0,1);
    animateTitan(w.mesh,{collapse:true,collapseP:Math.min(1,p*1.45),collapseSide:w.side},dt);
    if(p>.55&&!w.hitG){w.hitG=true;spawnTitanRing(w.p,0x9e9280,1.2,7,.55);burst([w.p[0],w.p[1]+1.2,w.p[2]],0x887d6e,10,5,.7)}
    if(Math.random()<dt*16)burst([w.p[0]+rnd(-1.2,1.2),w.p[1]+1.5,w.p[2]+rnd(-1.2,1.2)],Math.random()<.5?0xff6a1a:0x33363a,2,3.5,.6);
    if(p>=1){explosion([w.p[0],w.p[1]+2,w.p[2]],5);scene.remove(w.mesh);freeGeo(w.mesh);TITAN_WRECKS.splice(i,1)}
  }
}
function clearTitanFx(){
  for(const f of TITAN_FX){scene.remove(f.m);f.mat.dispose()}TITAN_FX.length=0;
  for(const w of TITAN_WRECKS){scene.remove(w.mesh);freeGeo(w.mesh)}TITAN_WRECKS.length=0;
}

/* ---------- initialize player Titan mesh, drop beacon & default viewmodel at load time ---------- */
TITAN.mesh=makeTitan(0);TITAN.mesh.visible=false;scene.add(TITAN.mesh);
TITAN.beacon=new THREE.Mesh(_tBeamGeo,new THREE.MeshBasicMaterial({color:0xff7a2e,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide}));TITAN.beacon.visible=false;scene.add(TITAN.beacon);
TITAN.streak=makeDropStreak(0xffb44c);TITAN.streak.visible=false;scene.add(TITAN.streak);
setTitanArmClass(0);
