/* ---------- map surfaces and sign atlas ---------- */
// Seamless 256 px procedural textures, drawn near-white so wmat(color, surface) tints them cleanly.
// One repeat covers 4 m (handled by scaleUV). Cached once on first use.
const SURF_TEX={};
const _ST=256;
// Helper to draw a shape wrapped across all 3x3 periodic offsets so edges never seam.
function _wrap(g,x,y,r,fn){for(let ox=-_ST;ox<=_ST;ox+=_ST)for(let oy=-_ST;oy<=_ST;oy+=_ST){if(x+ox+r<0||x+ox-r>_ST||y+oy+r<0||y+oy-r>_ST)continue;fn(x+ox,y+oy)}}
function _speck(g,r,n,lo,hi,sz){for(let i=0;i<n;i++){const v=(lo+r()*(hi-lo))|0;g.fillStyle=`rgb(${v},${v},${v})`;const s=1+(r()*sz|0);g.fillRect(r()*_ST|0,r()*_ST|0,s,s)}}
function _wash(g,r,n,rad,alpha,dark){for(let i=0;i<n;i++){const x=r()*_ST,y=r()*_ST,rd=rad*(.5+r()*.8),v=dark?185:255;g.fillStyle=`rgba(${v},${v},${v},${alpha})`;_wrap(g,x,y,rd,(px,py)=>{g.beginPath();g.arc(px,py,rd,0,7);g.fill()})}}

const SURF_DRAW={
 plaster(g,r){
  g.fillStyle='#f3f3f1';g.fillRect(0,0,_ST,_ST);
  _wash(g,r,22,38,.09,true);_wash(g,r,16,32,.11,false);
  g.strokeStyle='rgba(155,152,146,.16)';g.lineWidth=1.2;
  for(let i=0;i<18;i++){const x=r()*_ST,y=r()*_ST,l=18+r()*36,a=r()*6.28;_wrap(g,x,y,l,(px,py)=>{g.beginPath();g.arc(px,py,l*.4,a,a+1.2);g.stroke()})}
  // Fine hairline cracks
  g.strokeStyle='rgba(120,115,108,.22)';g.lineWidth=1;
  for(let c=0;c<3;c++){let x=r()*_ST,y=r()*_ST;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=(r()-.5)*18;y+=6+r()*12;g.lineTo(x,y)}g.stroke()}
  _speck(g,r,1200,218,254,2);
 },
 brick(g,r){
  g.fillStyle='#c4c2be';g.fillRect(0,0,_ST,_ST);
  const rh=16,bw=32;
  for(let row=0;row<_ST/rh;row++){
   const off=(row&1)?bw/2:0,y=row*rh;
   for(let col=-1;col<=_ST/bw;col++){
    const x=col*bw+off,v=224+((r()*28)|0),v2=v-14;
    g.fillStyle=`rgb(${v},${v-2},${v-4})`;g.fillRect(x+1.5,y+1.5,bw-3,rh-3);
    g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+1.5,y+1.5,bw-3,2);
    g.fillStyle=`rgb(${v2},${v2-2},${v2-3})`;g.fillRect(x+1.5,y+rh-3.5,bw-3,2);
   }
  }
  _wash(g,r,10,36,.07,true);_speck(g,r,900,195,250,2);
 },
 stone(g,r){
  g.fillStyle='#bcbab6';g.fillRect(0,0,_ST,_ST);
  const rh=32;
  for(let row=0;row<8;row++){
   const y=row*rh;let x=0;const pat=row%3===0?[64,32,64,32,64]:row%3===1?[32,64,64,32,64]:[64,64,32,64,32];
   for(const w of pat){
    const v=222+((r()*28)|0);
    g.fillStyle=`rgb(${v},${v},${v-2})`;g.fillRect(x+2,y+2,w-4,rh-4);
    g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+2,y+2,w-4,3);g.fillRect(x+2,y+2,3,rh-4);
    g.fillStyle='rgba(90,90,95,.24)';g.fillRect(x+2,y+rh-5,w-4,3);g.fillRect(x+w-5,y+2,3,rh-4);
    x+=w;
   }
  }
  _wash(g,r,14,32,.08,true);_speck(g,r,1000,200,252,2);
 },
 sandstone(g,r){
  g.fillStyle='#d4d0c8';g.fillRect(0,0,_ST,_ST);
  const rh=32;
  for(let row=0;row<8;row++){
   const y=row*rh,off=(row&1)?32:0;
   for(let col=-1;col<=4;col++){
    const x=col*64+off,v=230+((r()*22)|0);
    g.fillStyle=`rgb(${v},${v-1},${v-4})`;g.fillRect(x+1.5,y+1.5,61,rh-3);
    g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+1.5,y+1.5,61,2.5);
    g.fillStyle='rgba(115,108,96,.2)';g.fillRect(x+1.5,y+rh-4,61,2.5);
   }
  }
  // Sedimentary horizontal strata (period 256 so zero seam)
  for(let k=0;k<18;k++){
   const y0=r()*_ST,amp=2+r()*4,ph=r()*6.28,f=1+((r()*3)|0);
   g.strokeStyle=k%2?'rgba(165,155,140,.14)':'rgba(255,255,250,.18)';g.lineWidth=1.5+r()*2.5;
   g.beginPath();for(let x=0;x<=_ST;x+=8){const y=y0+Math.sin(x/_ST*Math.PI*2*f+ph)*amp;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  }
  _speck(g,r,1400,205,254,2);
 },
 concrete(g,r){
  g.fillStyle='#eceeed';g.fillRect(0,0,_ST,_ST);
  _wash(g,r,24,42,.1,true);_wash(g,r,14,34,.1,false);
  // 2x4 architectural formwork panels with joints and tie holes
  g.strokeStyle='rgba(115,120,124,.34)';g.lineWidth=2;
  for(let x=0;x<_ST;x+=128){g.beginPath();g.moveTo(x+1,0);g.lineTo(x+1,_ST);g.stroke()}
  for(let y=0;y<_ST;y+=64){g.beginPath();g.moveTo(0,y+1);g.lineTo(_ST,y+1);g.stroke()}
  g.strokeStyle='rgba(255,255,255,.24)';g.lineWidth=1;
  for(let y=0;y<_ST;y+=64){g.beginPath();g.moveTo(0,y+3);g.lineTo(_ST,y+3);g.stroke()}
  for(let px=0;px<_ST;px+=128)for(let py=0;py<_ST;py+=64)for(const [dx,dy] of [[14,14],[114,14],[14,50],[114,50]]){
   g.fillStyle='rgba(95,100,104,.35)';g.beginPath();g.arc(px+dx,py+dy,2.4,0,7);g.fill();
   g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(px+dx-1,py+dy-1,1.2,0,7);g.fill();
  }
  _speck(g,r,1100,212,252,2);
 },
 metal(g,r){
  g.fillStyle='#e5e8eb';g.fillRect(0,0,_ST,_ST);
  // Subtle horizontal brushed sheen
  for(let y=0;y<_ST;y+=2){const a=.03+r()*.04;g.fillStyle=r()<.5?`rgba(255,255,255,${a})`:`rgba(120,128,136,${a})`;g.fillRect(0,y,_ST,1)}
  // Bolted steel plates (128x64)
  for(let px=0;px<_ST;px+=128)for(let py=0;py<_ST;py+=64){
   const v=224+((r()*18)|0);g.fillStyle=`rgba(${v},${v+2},${v+4},.35)`;g.fillRect(px+2,py+2,124,60);
   g.strokeStyle='rgba(80,88,96,.48)';g.lineWidth=2;g.strokeRect(px+1,py+1,126,62);
   g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.strokeRect(px+3,py+3,122,58);
   for(const [dx,dy] of [[10,10],[64,10],[118,10],[10,54],[64,54],[118,54]]){
    g.fillStyle='rgba(75,82,90,.55)';g.beginPath();g.arc(px+dx,py+dy,2.3,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(px+dx-.8,py+dy-.8,1.1,0,7);g.fill();
   }
  }
  _speck(g,r,500,200,255,1);
 },
 corrugated(g,r){
  // 16 vertical ribs (16 px each = 25 cm), bold read at 20 m
  for(let x=0;x<_ST;x++){
   const t=(x%16)/16,w=Math.sin(t*Math.PI*2);
   const v=Math.round(224+w*26);
   g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,0,1,_ST);
  }
  // Horizontal sheet overlap seams with rivets
  for(const y of [0,128]){
   g.fillStyle='rgba(70,74,78,.36)';g.fillRect(0,y,_ST,3);
   g.fillStyle='rgba(255,255,255,.32)';g.fillRect(0,y+3,_ST,2);
   for(let x=4;x<_ST;x+=16){g.fillStyle='rgba(80,84,88,.45)';g.beginPath();g.arc(x,y+9,1.8,0,7);g.fill()}
  }
  _wash(g,r,12,30,.08,true);_speck(g,r,500,195,250,1);
 },
 planks(g,r){
  g.fillStyle='#ded9d0';g.fillRect(0,0,_ST,_ST);
  const ph=32;
  for(let row=0;row<8;row++){
   const y=row*ph,v=218+((r()*30)|0);
   g.fillStyle=`rgb(${v},${v-2},${v-5})`;g.fillRect(0,y+1,256,ph-2);
   // Wood grain streaks (period 256)
   for(let k=0;k<7;k++){
    const gy=y+4+r()*(ph-8),a=.08+r()*.1;
    g.strokeStyle=k%2?`rgba(110,95,78,${a})`:`rgba(255,252,245,${a})`;g.lineWidth=1+r()*1.5;
    g.beginPath();for(let x=0;x<=_ST;x+=16){const yy=gy+Math.sin(x/_ST*Math.PI*2+row+k)*1.6;x?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke();
   }
   // Plank seam + vertical butt joint + nails
   g.fillStyle='rgba(85,74,62,.42)';g.fillRect(0,y,_ST,2);
   g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,y+2,_ST,1.5);
   const jx=((row*97+40)%224)+16;
   g.fillStyle='rgba(85,74,62,.45)';g.fillRect(jx,y,2,ph);
   for(const dx of [-6,7])for(const dy of [8,ph-8]){g.fillStyle='rgba(75,68,60,.5)';g.beginPath();g.arc(jx+dx,y+dy,1.8,0,7);g.fill()}
  }
  _speck(g,r,600,200,248,1);
 },
 roof(g,r){
  g.fillStyle='#c8c2ba';g.fillRect(0,0,_ST,_ST);
  const rh=32,tw=32;
  for(let row=0;row<8;row++){
   const y=row*rh,off=(row&1)?tw/2:0;
   for(let col=-1;col<=8;col++){
    const x=col*tw+off,v=218+((r()*28)|0);
    const gr=g.createLinearGradient(x,y,x+tw,y);
    gr.addColorStop(0,`rgb(${v-22},${v-22},${v-22})`);gr.addColorStop(.45,`rgb(${Math.min(255,v+12)},${Math.min(255,v+12)},${Math.min(255,v+12)})`);gr.addColorStop(1,`rgb(${v-18},${v-18},${v-18})`);
    g.fillStyle=gr;g.fillRect(x+1,y,tw-2,rh-3);
    g.beginPath();g.arc(x+tw/2,y+rh-4,tw*.48,0,Math.PI);g.fill();
    g.fillStyle='rgba(70,64,58,.32)';g.fillRect(x,y+rh-3,tw,3);
   }
  }
  _speck(g,r,600,198,250,1);
 },
 sand(g,r){
  g.fillStyle='#ded8cc';g.fillRect(0,0,_ST,_ST);
  // Wind ripples (period 256 both X and Y, mid-bright so sunlit desert floors don't clip to flat white)
  for(let y=0;y<_ST;y+=2){
   const wy=Math.sin(y/_ST*Math.PI*2*8);
   const v=Math.round(218+wy*18);
   g.fillStyle=`rgb(${v},${v-2},${v-7})`;g.fillRect(0,y,_ST,2);
  }
  for(let k=0;k<12;k++){
   const y0=r()*_ST,ph=r()*6.28;
   g.strokeStyle=k%2?'rgba(145,134,116,.28)':'rgba(255,250,242,.26)';g.lineWidth=3+r()*3;
   g.beginPath();for(let x=0;x<=_ST;x+=8){const y=y0+Math.sin(x/_ST*Math.PI*2*2+ph)*5;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  }
  _wash(g,r,12,44,.11,true);_speck(g,r,1600,185,244,2);
 },
 grass(g,r){
  g.fillStyle='#e8ece4';g.fillRect(0,0,_ST,_ST);
  _wash(g,r,24,34,.11,true);_wash(g,r,18,28,.12,false);
  for(let i=0;i<260;i++){
   const x=r()*_ST,y=r()*_ST,h=5+r()*8;
   g.strokeStyle=r()<.5?'rgba(155,165,150,.32)':'rgba(255,255,250,.35)';g.lineWidth=1.3;
   _wrap(g,x,y,10,(px,py)=>{g.beginPath();g.moveTo(px,py);g.lineTo(px+(r()-.5)*4,py-h);g.stroke()});
  }
  _speck(g,r,1000,205,254,2);
 },
 snow(g,r){
  g.fillStyle='#dce5ee';g.fillRect(0,0,_ST,_ST);
  _wash(g,r,22,52,.16,true);_wash(g,r,18,44,.22,false);
  for(let k=0;k<10;k++){
   const y0=r()*_ST,ph=r()*6.28;
   g.strokeStyle=k%2?'rgba(138,162,184,.32)':'rgba(255,255,255,.35)';g.lineWidth=5+r()*6;
   g.beginPath();for(let x=0;x<=_ST;x+=12){const y=y0+Math.sin(x/_ST*Math.PI*2+ph)*8;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  }
  _speck(g,r,1000,196,248,2);
 },
 asphalt(g,r){
  g.fillStyle='#e2e4e6';g.fillRect(0,0,_ST,_ST);
  _wash(g,r,20,40,.1,true);_wash(g,r,12,34,.08,false);
  // Aggregate tarmac grain
  _speck(g,r,2600,192,254,2);
  // Subtle expansion seams
  g.strokeStyle='rgba(110,114,118,.22)';g.lineWidth=1.5;
  for(let c=0;c<2;c++){let x=r()*_ST,y=0;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=(r()-.5)*14;y+=32;g.lineTo(x,y)}g.stroke()}
 },
 cobble(g,r){
  g.fillStyle='#b6b2ac';g.fillRect(0,0,_ST,_ST);
  const rh=16,sw=32;
  for(let row=0;row<16;row++){
   const y=row*rh,off=(row&1)?sw/2:0;
   const vals=[];for(let c=0;c<8;c++)vals.push(218+((r()*32)|0));
   for(let col=-1;col<=8;col++){
    const x=col*sw+off,v=vals[(col+8)%8];
    g.fillStyle=`rgb(${v},${v-1},${v-3})`;
    g.beginPath();g.roundRect?g.roundRect(x+2,y+2,sw-4,rh-3.5,3):g.fillRect(x+2,y+2,sw-4,rh-3.5);g.fill();
    g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+4,y+2.5,sw-10,2);
   }
  }
  _wash(g,r,12,36,.08,true);_speck(g,r,700,195,250,1);
 },
 moss(g,r){
  // Weathered stone blocks with organic moss gathering along joints
  SURF_DRAW.stone(g,r);
  for(let i=0;i<26;i++){
   const x=r()*_ST,y=r()*_ST,rd=10+r()*22;
   g.fillStyle='rgba(175,205,165,.26)';
   _wrap(g,x,y,rd,(px,py)=>{g.beginPath();g.arc(px,py,rd,0,7);g.fill()});
  }
  for(let y=0;y<_ST;y+=32){
   g.fillStyle='rgba(148,184,136,.35)';g.fillRect(0,y,256,5);
   for(let x=0;x<_ST;x+=8)if(r()<.6){const h=3+r()*10;g.fillRect(x,y+2,5,h)}
  }
  _speck(g,r,900,188,242,2);
 },
 basalt(g,r){
  // Angular fractured volcanic stone plates
  g.fillStyle='#cfccc8';g.fillRect(0,0,_ST,_ST);
  const rh=32;
  for(let row=0;row<8;row++){
   const y=row*rh,off=(row&1)?24:0;
   for(let col=-1;col<=6;col++){
    const x=col*48+off,v=208+((r()*36)|0);
    g.fillStyle=`rgb(${v},${v-2},${v-4})`;
    g.beginPath();g.moveTo(x+4,y+2);g.lineTo(x+44,y+4);g.lineTo(x+46,y+rh-3);g.lineTo(x+2,y+rh-2);g.closePath();g.fill();
    g.strokeStyle='rgba(70,66,64,.52)';g.lineWidth=2.5;g.stroke();
   }
  }
  _wash(g,r,16,32,.1,true);_speck(g,r,1200,175,244,2);
 },
 ice(g,r){
  // Crisp faceted glacial ice with pale fracture lines
  g.fillStyle='#eef5fa';g.fillRect(0,0,_ST,_ST);
  _wash(g,r,20,44,.12,true);_wash(g,r,16,36,.16,false);
  for(let i=0;i<22;i++){
   const x=r()*_ST,y=r()*_ST,l=24+r()*56,a=r()*6.28;
   g.strokeStyle=i%2?'rgba(255,255,255,.55)':'rgba(155,190,215,.32)';g.lineWidth=1+r()*1.8;
   _wrap(g,x,y,l,(px,py)=>{g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);g.stroke()});
  }
  _speck(g,r,700,224,255,2);
 },
};

function surfTex(name){
 if(!name||!SURF_DRAW[name])return GRID;
 if(SURF_TEX[name])return SURF_TEX[name];
 const c=document.createElement('canvas');c.width=c.height=_ST;
 const g=c.getContext('2d');
 let h=17;for(let i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))%9973;
 SURF_DRAW[name](g,srng(h));
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.anisotropy=renderer.capabilities.getMaxAnisotropy();
 return SURF_TEX[name]=t;
}

// Single 512x1024 atlas (4x8 cells) for site letters, arrows, posters, shop signs, neon and hazard signs.
// Sharing one texture lets every sign on the map merge into a single draw call.
let SIGN_ATLAS=null;
const SIGN_ROWS=8;
const SIGN_UV={
 A:[0,0],B:[1,0],AR:[2,0],AL:[3,0],BR:[0,1],BL:[1,1],
 p0:[2,1],p1:[3,1],p2:[0,2],p3:[1,2],
 s0:[2,2],s1:[3,2],s2:[0,3],s3:[1,3],s4:[2,3],s5:[3,3],
 n0:[0,4],n1:[1,4],n2:[2,4],n3:[3,4],
 w0:[0,5],w1:[1,5],w2:[2,5],w3:[3,5],
 e0:[0,6],e1:[1,6],e2:[2,6],e3:[3,6],
};
function signAtlas(){
 if(SIGN_ATLAS)return SIGN_ATLAS;
 const W=512,H=1024,N=128,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.clearRect(0,0,W,H);
 const cell=(id,fn)=>{const [cx,cy]=SIGN_UV[id];g.save();g.translate(cx*N,cy*N);fn(g,N);g.restore()};
 // Painted stencil A and B site markers
 const site=(lt,col)=>cell(lt,(g,n)=>{
  g.fillStyle='rgba(22,20,18,.78)';g.fillRect(6,6,n-12,n-12);
  g.strokeStyle=col;g.lineWidth=7;g.strokeRect(10,10,n-20,n-20);
  g.fillStyle=col;g.font='700 84px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(lt,n/2,n/2+5);
  // Subtle stencil drips
  g.fillRect(28,n-12,4,9);g.fillRect(n-36,n-12,3,7);
 });
 site('A','#ffb42a');site('B','#44d4ff');
 // Directional arrows (A right, A left, B right, B left)
 const arr=(id,lt,dir,col)=>cell(id,(g,n)=>{
  g.fillStyle='rgba(24,22,20,.82)';g.fillRect(4,24,n-8,n-48);
  g.strokeStyle=col;g.lineWidth=4;g.strokeRect(7,27,n-14,n-54);
  g.fillStyle=col;g.font='700 44px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(lt,dir>0?34:n-34,n/2+2);
  g.beginPath();
  if(dir>0){g.moveTo(62,n/2-7);g.lineTo(88,n/2-7);g.lineTo(88,n/2-18);g.lineTo(114,n/2);g.lineTo(88,n/2+18);g.lineTo(88,n/2+7);g.lineTo(62,n/2+7)}
  else{g.moveTo(n-62,n/2-7);g.lineTo(n-88,n/2-7);g.lineTo(n-88,n/2-18);g.lineTo(n-114,n/2);g.lineTo(n-88,n/2+18);g.lineTo(n-88,n/2+7);g.lineTo(n-62,n/2+7)}
  g.closePath();g.fill();
 });
 arr('AR','A',1,'#ffb42a');arr('AL','A',-1,'#ffb42a');arr('BR','B',1,'#44d4ff');arr('BL','B',-1,'#44d4ff');
 // 4 fictional posters
 const poster=(id,bg,acc,t1,t2)=>cell(id,(g,n)=>{
  g.fillStyle=bg;g.fillRect(10,6,n-20,n-12);
  g.fillStyle=acc;g.fillRect(10,6,n-20,28);
  g.strokeStyle='#222';g.lineWidth=3;g.strokeRect(12,8,n-24,n-16);
  g.beginPath();g.arc(n/2,64,22,0,7);g.fillStyle=acc;g.fill();
  g.fillStyle='#fff';g.font='700 15px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t1,n/2,20);
  g.fillStyle='#1f2226';g.font='700 13px sans-serif';g.fillText(t2,n/2,102);
  g.fillStyle='rgba(0,0,0,.22)';g.fillRect(24,110,n-48,4);
 });
 poster('p0','#f0e6d2','#d95a38','MARKET','DAWN FAIR');
 poster('p1','#e6eef2','#2f7898','RAIL LINE','YARD 04');
 poster('p2','#f2e2b8','#3a6b48','SAFETY','HARD HATS');
 poster('p3','#efe4d8','#b84434','RIFT CUP','GRAND RUN');
 // 6 fictional shop/depot signs
 const shop=(id,bg,fg,bd,t1,t2)=>cell(id,(g,n)=>{
  g.fillStyle=bg;g.fillRect(4,22,n-8,n-44);
  g.strokeStyle=bd;g.lineWidth=5;g.strokeRect(7,25,n-14,n-50);
  g.fillStyle=fg;g.font='700 22px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t1,n/2,n/2-10);
  g.font='600 15px sans-serif';g.fillText(t2,n/2,n/2+15);
 });
 shop('s0','#2c4c58','#f5e4c0','#d99a3a','KHORA','SPICES');
 shop('s1','#7a3022','#f8ecd4','#e0b468','ALBA','BAKERY');
 shop('s2','#243c2e','#f2ead8','#c99e48','VERDANT','CAFE');
 shop('s3','#2d3a54','#f2e8cc','#d4a848','SOLAR','CLOCKS');
 shop('s4','#32383e','#f2c138','#d98424','IRON','DEPOT');
 shop('s5','#5c2620','#f0ebe0','#b8b2a6','RAIL','FREIGHT');
 // 4 glowing neon city signs
 const neon=(id,bg,fg,bd,t1,t2)=>cell(id,(g,n)=>{
  g.fillStyle=bg;g.fillRect(4,16,n-8,n-32);
  g.strokeStyle=bd;g.lineWidth=6;g.strokeRect(8,20,n-16,n-40);
  g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(13,25,n-26,n-50);
  g.fillStyle=fg;g.font='700 22px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t1,n/2,n/2-11);
  g.fillStyle='#fff';g.font='700 15px sans-serif';g.fillText(t2,n/2,n/2+15);
 });
 neon('n0','#160c28','#ff3ee6','#22e6ff','ARCADE','24 HRS');
 neon('n1','#0a1c28','#22e6ff','#ff2bd6','SYNTH','LABS');
 neon('n2','#1e120a','#fff04a','#ff4a2a','DRIFT','ZONE');
 neon('n3','#120a24','#a86eff','#22e6ff','CYBER','DATA');
 // 4 hazard / warning / military signs
 const warn=(id,bg,stripe,fg,t1,t2)=>cell(id,(g,n)=>{
  g.fillStyle=bg;g.fillRect(6,18,n-12,n-36);
  g.fillStyle=stripe;
  for(let k=-n;k<n*2;k+=22){g.beginPath();g.moveTo(k,18);g.lineTo(k+10,18);g.lineTo(k-4,34);g.lineTo(k-14,34);g.closePath();g.fill();
   g.beginPath();g.moveTo(k,n-34);g.lineTo(k+10,n-34);g.lineTo(k-4,n-18);g.lineTo(k-14,n-18);g.closePath();g.fill()}
  g.strokeStyle='#181a1c';g.lineWidth=4;g.strokeRect(6,18,n-12,n-36);
  g.fillStyle=fg;g.font='700 19px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t1,n/2,n/2-8);
  g.font='700 14px sans-serif';g.fillText(t2,n/2,n/2+12);
 });
 warn('w0','#d4f238','#1d2414','#14180c','HAZARD','BIO SPILL');
 warn('w1','#f2c12e','#202020','#161616','DANGER','HIGH VOLT');
 warn('w2','#f29224','#201a16','#161616','CAUTION','REACTOR');
 warn('w3','#343c42','#f2b024','#f2f4f6','SECTOR 04','RESTRICTED');
 // 4 region / extraction / pad signs
 shop('e0','#1a3a2a','#5cff9a','#3aff8a','EXTRACT','ZONE');
 cell('e1',(g,n)=>{
  g.fillStyle='rgba(36,42,48,.85)';g.fillRect(6,6,n-12,n-12);
  g.strokeStyle='#f2c12e';g.lineWidth=7;g.beginPath();g.arc(n/2,n/2,n*.4,0,7);g.stroke();
  g.fillStyle='#f2c12e';g.font='700 66px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',n/2,n/2+3);
 });
 shop('e2','#243648','#f2e4c8','#d98a34','HARBOR','DOCK 07');
 shop('e3','#4e3a28','#f4ead2','#c9963a','VALLEY','SILO FARM');
 const t=new THREE.CanvasTexture(c);t.anisotropy=renderer.capabilities.getMaxAnisotropy();
 return SIGN_ATLAS=t;
}
