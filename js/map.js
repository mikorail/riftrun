/* ---------- full-screen map ---------- */
// Held open with the map key. The level is drawn once per map; moving things are drawn on top.
let mapBase=null,mapBaseId=-1;
function drawMapBase(){const N=900,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),k=N/(HALF*2);
  g.fillStyle=hx(TH.ground);g.fillRect(0,0,N,N);g.fillStyle='rgba(8,14,17,.45)';g.fillRect(0,0,N,N);
  for(const b of solids.filter(b=>b.max[1]>0&&!b.sky).sort((a,b)=>a.max[1]-b.max[1])){g.fillStyle=hx(b.col);const x=(b.min[0]+HALF)*k,y=(b.min[2]+HALF)*k,w=(b.max[0]-b.min[0])*k,h=(b.max[2]-b.min[2])*k;g.fillRect(x,y,w,h);if(b.max[1]>1){g.strokeStyle='rgba(0,0,0,.4)';g.strokeRect(x,y,w,h)}}
  mapBase=c;mapBaseId=curMap}
function drawMap(){const cvs=$('map');const on=!!keys.KeyM&&state==='play';cvs.style.display=on?'block':'none';if(!on)return;
  const g=cvs.getContext('2d'),N=cvs.width;if(rdDrawMap(g,N))return;
  if(mapBaseId!==curMap)drawMapBase();
k=N/(HALF*2),X=x=>(x+HALF)*k;g.clearRect(0,0,N,N);g.drawImage(mapBase,0,0);
  const ring=(x,z,r,col,w,dash)=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.arc(X(x),X(z),Math.max(1,r*k),0,7);g.stroke();g.setLineDash([])};
  const dot=(x,z,col,r)=>{g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(X(x),X(z),r,0,7);g.fill();g.stroke()};
  const label=(t,x,z,col,s)=>{g.font=`700 ${s}px "Chakra Petch",sans-serif`;g.textAlign='center';g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(t,X(x),X(z));g.fillStyle=col;g.fillText(t,X(x),X(z))};
  for(const q of POIS)label(q.n,q.x,q.z,'#fff',21);
  if(STORM.on){ring(STORM.c[0],STORM.c[2],STORM.r,'#c070ff',5);const nx=STORMR[Math.min((STORM.ph>>1)+1,STORMR.length-1)]*HALF/72;if(nx<STORM.r)ring(STORM.c[0],STORM.c[2],nx,'#fff',3,[10,8])}
  if(modeOf().id==='koth'&&ZONE.p){ring(ZONE.p[0],ZONE.p[2],8,'#ffd24a',4)}
  if(modeOf().id==='ext'){for(const q of EXTPTS)if(!EXT.p)ring(q[0],q[2],6,'#3aff8a',3,[6,5]);if(EXT.p){dot(EXT.p[0],EXT.p[2],'#3aff8a',11);label('Extract',EXT.p[0],EXT.p[2]-16/k,'#3aff8a',20)}}
  if(TITAN.state!=='none'&&!P.titan)dot(TITAN.p[0],TITAN.p[2],'#ff7a2e',9);
  for(const v of VEHICLES)if(v.alive&&v!==P.veh)dot(v.p[0],v.p[2],'#48e0d0',6);
  if(BOMB.on){BOMB.sites.forEach((s,i)=>label('Site '+'AB'[i],s[0],s[2],'#ffb02a',26));if(BOMB.at&&BOMB.st==='planted')dot(BOMB.at[0],BOMB.at[2],'#ff3b30',10)}
  if(PAYLOAD.on){
    if(PAYLOAD.pts.length>1){g.strokeStyle='#ffb02a';g.lineWidth=4;g.setLineDash([12,8]);g.beginPath();PAYLOAD.pts.forEach((p,i)=>{if(i)g.lineTo(X(p[0]),X(p[1]));else g.moveTo(X(p[0]),X(p[1]))});g.stroke();g.setLineDash([])}
    const end=PAYLOAD.pts[PAYLOAD.pts.length-1];if(end){ring(end[0],end[1],PAY_R,'#ffb02a',4);label('Goal',end[0],end[1]-14/k,'#ffb02a',18)}
    for(const tur of PAYLOAD.turrets){dot(tur.p[0],tur.p[2],tur.alive?(PAYLOAD.def===0?'#3e8bff':'#ff5a4a'):'#777',7)}
    ring(PAYLOAD.p[0],PAYLOAD.p[2],PAY_R,'#ffd24a',3);dot(PAYLOAD.p[0],PAYLOAD.p[2],'#ffd24a',10);label('Cart',PAYLOAD.p[0],PAYLOAD.p[2]-14/k,'#ffd24a',18);
  }
  for(const b of bots)if(b.alive&&b.tit)dot(b.p[0],b.p[2],isFoe(b)?'#ff3b30':'#3e8bff',11);
  const tm=modeOf().team;for(const b of bots){if(!b.alive)continue;if(tm&&b.team===0)dot(b.p[0],b.p[2],'#3e8bff',6);else if(b.revealT>0||b.fireMark>0)dot(b.p[0],b.p[2],'#ff3b30',6)}
  g.save();g.translate(X(P.p[0]),X(P.p[2]));g.rotate(-P.yaw);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.moveTo(0,-16);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.stroke();g.fill();g.restore()}
