/* ---------- preview ---------- */
const pvC=$('pv');let pvR=null;try{pvR=new THREE.WebGLRenderer({canvas:pvC,antialias:true,alpha:true})}catch(e){}
const pvS=new THREE.Scene();pvS.add(new THREE.HemisphereLight(0xffffff,0x665544,1.05));{const l=new THREE.DirectionalLight(0xffffff,.85);l.position.set(2,3,4);pvS.add(l)}
const pvCam=new THREE.PerspectiveCamera(30,1,.01,50);const pvPivot=new THREE.Group();pvS.add(pvPivot);
function setPv(obj,dist,y){while(pvPivot.children.length){const o=pvPivot.children[0];pvPivot.remove(o);freeGeo(o)}if(obj)pvPivot.add(obj);pvCam.position.set(0,y,dist);pvCam.lookAt(0,y,0)}
function previewGun(spec,item,dual){const g=buildGun(spec,item,null,false,dual);const w=new THREE.Group();w.add(g);g.rotation.y=Math.PI/2;const bb=new THREE.Box3().setFromObject(g);const c=bb.getCenter(new V3());g.position.sub(c);const sz=bb.getSize(new V3());setPv(w,Math.max(1.3,Math.max(sz.x,sz.z)*2.9),0);pvPivot.rotation.set(.15,.3,0)}
function previewHuman(sk){const h=makeHuman(sk);h.position.y=-1.15;setPv(h,5.4,0);pvPivot.rotation.set(0,Math.PI+.5,0)}
function renderPreview(dt){if(!pvR||tab==='play'||$('menu').style.display==='none')return;const w=pvC.clientWidth,h=pvC.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio,2),pw=(w*dpr)|0,ph=(h*dpr)|0;if(pvC.width!==pw||pvC.height!==ph){pvR.setPixelRatio(dpr);pvR.setSize(w,h,false);pvCam.aspect=w/h;pvCam.updateProjectionMatrix()}pvPivot.rotation.y+=dt*.5;pvR.render(pvS,pvCam)}

