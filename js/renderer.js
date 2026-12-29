/* ---------- renderer ---------- */
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.type=THREE.PCFShadowMap; // cheaper than PCFSoftShadowMap, the shadow camera moves every frame
function applyShadowSetting(){renderer.shadowMap.enabled=!!S.shadows;sun.castShadow=!!S.shadows}
renderer.autoClear=false;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xf0dcc0,80,240);
const camera=new THREE.PerspectiveCamera(85,1,0.18,1100);camera.rotation.order='YXZ';
// Removing an object from a scene does not free its GPU buffers. Call this on anything built per spawn or per match.
// Materials are left alone on purpose: they hold no buffers, and disposing them forces a shader recompile (a visible hitch).
// Shared cached geometries set geometry.userData.shared = true so freeGeo skips them.
function freeGeo(root){root.traverse(o=>{if(o.userData.ownMap&&o.material&&o.material.map)o.material.map.dispose();if(o.userData.texKey&&typeof releaseItemTex==='function')releaseItemTex(o.userData.texKey);if(!o.isSprite&&o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})}
// Joins an array of BufferGeometries (or {geo, pos, mat} entries) into one BufferGeometry.
// Supports indexed and non-indexed geometries, normals, UVs, optional vertex colors, and LineSegments (opts.line).
function mergeGeos(list,opts){
  const line=!!(opts&&opts.line);let hasCol=false,totalV=0,totalI=0;
  for(const item of list){const g=item.isBufferGeometry?item:item.geo;if(!g||!g.attributes.position)continue;
    const n=g.attributes.position.count;totalV+=n;
    if(!line)totalI+=g.index?g.index.count:n;
    if(g.attributes.color||item.col!==undefined)hasCol=true}
  const p=new Float32Array(totalV*3),nm=line?null:new Float32Array(totalV*3),uv=line?null:new Float32Array(totalV*2),cl=hasCol?new Float32Array(totalV*3):null;
  const ix=line?null:(totalV>65535?new Uint32Array(totalI):new Uint16Array(totalI));
  const v=new V3(),vn=new V3(),nmat=new THREE.Matrix3(),tc=new THREE.Color();let vo=0,io=0;
  for(const item of list){
    const g=item.isBufferGeometry?item:item.geo;if(!g||!g.attributes.position)continue;
    const mat=item.mat||null,pos=item.pos||null,a=g.attributes,ap=a.position,cnt=ap.count;
    if(!line&&!a.normal)g.computeVertexNormals();
    const an=a.normal,au=a.uv,ac=a.color;
    let cr=1,cg=1,cb=1;
    if(cl&&!ac&&item.col!==undefined){if(item.col.isColor)tc.copy(item.col);else tc.setHex(item.col);cr=tc.r;cg=tc.g;cb=tc.b}
    if(mat)nmat.getNormalMatrix(mat);
    const base=vo;
    for(let i=0;i<cnt;i++){
      const o3=(vo+i)*3;
      if(mat){v.fromBufferAttribute(ap,i).applyMatrix4(mat);p[o3]=v.x;p[o3+1]=v.y;p[o3+2]=v.z}
      else if(pos){p[o3]=ap.getX(i)+pos.x;p[o3+1]=ap.getY(i)+pos.y;p[o3+2]=ap.getZ(i)+pos.z}
      else{p[o3]=ap.getX(i);p[o3+1]=ap.getY(i);p[o3+2]=ap.getZ(i)}
      if(!line){
        if(an){if(mat){vn.fromBufferAttribute(an,i).applyMatrix3(nmat).normalize();nm[o3]=vn.x;nm[o3+1]=vn.y;nm[o3+2]=vn.z}else{nm[o3]=an.getX(i);nm[o3+1]=an.getY(i);nm[o3+2]=an.getZ(i)}}
        const o2=(vo+i)*2;if(au){uv[o2]=au.getX(i);uv[o2+1]=au.getY(i)}
      }
      if(cl){if(ac){cl[o3]=ac.getX(i);cl[o3+1]=ac.getY(i);cl[o3+2]=ac.getZ(i)}else{cl[o3]=cr;cl[o3+1]=cg;cl[o3+2]=cb}}
    }
    if(!line){if(g.index){const gi=g.index;for(let i=0;i<gi.count;i++)ix[io++]=base+gi.getX(i)}else{for(let i=0;i<cnt;i++)ix[io++]=base+i}}
    vo+=cnt;
  }
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(p,3));
  if(!line){out.setAttribute('normal',new THREE.BufferAttribute(nm,3));out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setIndex(new THREE.BufferAttribute(ix,1))}
  if(cl)out.setAttribute('color',new THREE.BufferAttribute(cl,3));
  return out;
}
const vmScene=new THREE.Scene();const vmCam=new THREE.PerspectiveCamera(62,1,0.01,10);
vmScene.add(new THREE.HemisphereLight(0xffffff,0x887766,0.95));
{const l=new THREE.DirectionalLight(0xfff2e0,0.6);l.position.set(1,2,1.5);vmScene.add(l)}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=vmCam.aspect=w/h;camera.updateProjectionMatrix();vmCam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

/* sky */
const skyGeo=new THREE.SphereGeometry(850,32,16);
const skyM=new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));scene.add(skyM);
function paintSky(t,h,b){const pos=skyGeo.attributes.position;const cols=[];const top=new THREE.Color(t),hor=new THREE.Color(h),bot=new THREE.Color(b),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/850;if(y>0)c.copy(hor).lerp(top,Math.pow(y,0.55));else c.copy(hor).lerp(bot,Math.min(1,-y*3));cols.push(c.r,c.g,c.b)}
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3))}
const sunM=new THREE.Mesh(new THREE.SphereGeometry(14,16,8),new THREE.MeshBasicMaterial({color:0xfff4d6,fog:false}));sunM.position.set(250,330,160);scene.add(sunM);
const hemi=new THREE.HemisphereLight(0xe4f2ff,0xc9a173,0.82);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,0.95);sun.position.set(70,110,45);sun.castShadow=true;
applyShadowSetting();
{const sc=sun.shadow.camera;sc.left=-95;sc.right=95;sc.top=95;sc.bottom=-95;sc.near=10;sc.far=320}
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0006;scene.add(sun);scene.add(sun.target);

/* ---------- textures ---------- */
function gridTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=3;g.strokeRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
const GRID=gridTex();
function softTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
const SOFT=softTex();

