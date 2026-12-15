/* ---------- fx: particles, tracers (backed by pooled effects.js) ---------- */
const pMats={};
const pmat=c=>pMats[c]||(pMats[c]=new THREE.MeshBasicMaterial({color:c}));
function burst(p,col,n,spd,life){spawnBurst(p,col,n,spd,life)}
function tracer(a,b,col){spawnTracer(a,b,col)}
function explosion(p,r){spawnBlast(p,r)}
function updateFx(dt,ts){updateEffects(dt,ts)}
