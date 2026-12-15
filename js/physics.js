/* ---------- physics ---------- */
function stepAxis(e,a,d,res,canStep){
  if(!d)return;e.p[a]+=d;
  const b=hitsAt(e.r,e.h,e.p[0],e.p[1],e.p[2]);if(!b)return;
  if(a===1){if(d<0){e.p[1]=b.max[1]+1e-4;e.ground=true;e.v[1]=0}else{e.p[1]=b.min[1]-e.h-1e-3;if(e.v[1]>0)e.v[1]=0}res.hy=true;return}
  if(canStep&&b.max[1]-e.p[1]<=0.6&&!hitsAt(e.r,e.h,e.p[0],b.max[1]+0.01,e.p[2])){e.p[1]=b.max[1]+0.01;return}
  e.p[a]=d>0?b.min[a]-e.r-1e-3:b.max[a]+e.r+1e-3;e.v[a]=0;if(a===0)res.hx=true;else res.hz=true;
}
function moveEntity(e,dt){
  const res={hx:false,hz:false,hy:false};
  const dx=e.v[0]*dt,dy=e.v[1]*dt,dz=e.v[2]*dt;
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))/0.25));
  const was=e.ground;e.ground=false;
  for(let i=0;i<n;i++){stepAxis(e,0,dx/n,res,was);stepAxis(e,2,dz/n,res,was);stepAxis(e,1,dy/n,res,false)}
  return res;
}

