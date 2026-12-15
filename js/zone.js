/* ---------- team scores and king of the hill zone ---------- */
const teamScore=[0,0];
const ZONE={p:null,t:0,acc:0,mesh:new THREE.Mesh(new THREE.CylinderGeometry(8,8,6,40,1,true),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}))};
ZONE.mesh.visible=false;scene.add(ZONE.mesh);
function moveZone(){const s=spawnPts[(Math.random()*spawnPts.length)|0];ZONE.p=[s[0],0,s[2]];ZONE.t=45;ZONE.mesh.position.set(s[0],3,s[2]);ZONE.mesh.visible=true;banner('Zone moved')}
function updateZone(dt){if(modeOf().id!=='koth'||state!=='play'||!ZONE.p)return;ZONE.t-=dt;if(ZONE.t<=0)moveZone();ZONE.acc+=dt;if(ZONE.acc<1)return;ZONE.acc=0;
  const inZ=[0,0];const ins=p=>hyp(p[0]-ZONE.p[0],p[2]-ZONE.p[2])<8&&p[1]-ZONE.p[1]<5;
  if(!P.dead&&ins(P.p))inZ[0]++;for(const b of bots)if(b.alive&&b.team>=0&&ins(b.p))inZ[b.team]++;
  let col=0xffd24a;if(inZ[0]&&!inZ[1]){teamScore[0]+=3;col=TEAMC[0]}else if(inZ[1]&&!inZ[0]){teamScore[1]+=3;col=TEAMC[1]}else if(inZ[0])col=0xffffff;
  ZONE.mesh.material.color.setHex(col);checkEnd()}

