/* ---------- skins ---------- */
const RAR=[['Common','#b8c4cf'],['Uncommon','#5fa8e8'],['Rare','#4f6bff'],['Epic','#9a55ff'],['Legendary','#e04ad8'],['Mythic','#ff5148']];
const PALS=[['Ember','#ff5a1f','#2a0d05','#ffb347'],['Glacier','#bfe8ff','#2a5d80','#ffffff'],['Toxin','#b6ff3a','#1d2b0e','#3aff9a'],['Midnight','#2a3060','#05060d','#5a6cff'],['Sakura','#ffb7d0','#fff0f5','#d6406f'],['Gilded','#e8b923','#5a3e05','#fff0a8'],['Jungle','#4f6b2a','#a68a52','#2a3a18'],['Arctic','#f2f5f7','#9aa8b2','#5a6670'],['Crimson','#c0182b','#1a0306','#ff6b6b'],['Abyss','#0f6ba8','#9fe0ff','#073454'],['Royal','#6a2bd6','#1a0a3a','#e8c6ff'],['Dune','#d9bf8a','#8a6a3a','#f2e3c2']];
const PATS=[['solid','Matte',0],['twotone','Two-tone',0],['camo','Camo',1],['digital','Digital',1],['hazard','Hazard',1],['topo','Contour',2],['carbon','Carbon',2],['hex','Hexcell',2],['splatter','Splatter',2],['tiger','Tiger',3],['damascus','Damascus',3],['circuit','Circuit',3],['scales','Scales',3],['marble','Marble',4],['fade','Fade',4],['web','Webbed',4],['flames','Inferno',4],['galaxy','Galaxy',5],['glitch','Glitch',5],['stripe','Racing',1],['shard','Facet',2],['plasma','Plasma',3],['goldleaf','Gildwork',4],['holo','Prism',4],['void','Singularity',5]];
const SKINS=[];PATS.forEach((p,pi)=>{for(let j=0;j<4;j++){const k=(pi*5+j*3)%PALS.length;SKINS.push({id:SKINS.length,pat:p[0],pal:k,name:PALS[k][0]+' '+p[1],tier:Math.min(5,p[2]+(k===5||k===10?1:0))})}});
const TW=512;
function shade(hex,a){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>clamp(Math.round(a<0?v*(1+a):v+(255-v)*a),0,255);return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
function blob(g,x,y,rx,ry,rot){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()}
function brushGrain(g,r,a){g.globalAlpha=a||.06;for(let i=0;i<240;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect(r()*TW,r()*TW,24+r()*80,1.5)}g.globalAlpha=1}
const DRAW={
 solid(g,r,a,b,c){const gr=g.createLinearGradient(0,0,TW,TW);gr.addColorStop(0,shade(a,.12));gr.addColorStop(.5,a);gr.addColorStop(1,shade(a,-.14));g.fillStyle=gr;g.fillRect(0,0,TW,TW);brushGrain(g,r,.055);
  g.globalAlpha=.14;for(let i=0;i<1600;i++){g.fillStyle=r()<.5?b:c;g.fillRect(r()*TW,r()*TW,2,2)}
  g.globalAlpha=.18;g.strokeStyle=shade(a,-.5);g.lineWidth=3;g.strokeRect(10,10,TW-20,TW-20);g.strokeStyle=shade(a,.35);g.lineWidth=1.5;g.strokeRect(13,13,TW-26,TW-26);g.globalAlpha=1},
 twotone(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);brushGrain(g,r,.05);const y=140+r()*220,sl=(r()-.5)*90;
  g.fillStyle=b;g.beginPath();g.moveTo(0,y);g.lineTo(TW,y+sl);g.lineTo(TW,TW);g.lineTo(0,TW);g.closePath();g.fill();
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=18;g.beginPath();g.moveTo(0,y+4);g.lineTo(TW,y+sl+4);g.stroke();
  g.strokeStyle=c;g.lineWidth=12;g.beginPath();g.moveTo(0,y-4);g.lineTo(TW,y+sl-4);g.stroke();
  g.strokeStyle=shade(c,.45);g.lineWidth=3;g.beginPath();g.moveTo(0,y-9);g.lineTo(TW,y+sl-9);g.stroke();brushGrain(g,r,.04)},
 camo(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);for(const [col,cnt,sc] of [[shade(a,-.26),16,1.25],[b,18,1],[c,14,.8],[shade(b,-.45),12,.65]]){
   for(let i=0;i<cnt;i++){const x=r()*TW,y=r()*TW;g.fillStyle='rgba(0,0,0,.22)';for(let k=0;k<5;k++){const ox=(r()-.5)*72*sc,oy=(r()-.5)*56*sc,rx=(18+r()*40)*sc,ry=(12+r()*28)*sc,rt=r()*3;blob(g,x+ox+3,y+oy+3,rx,ry,rt);g.fillStyle=col;blob(g,x+ox,y+oy,rx,ry,rt);g.fillStyle='rgba(0,0,0,.22)'}}}
  g.globalAlpha=.06;g.fillStyle='#000';for(let y=0;y<TW;y+=4)g.fillRect(0,y,TW,1);for(let x=0;x<TW;x+=4)g.fillRect(x,0,1,TW);g.globalAlpha=1},
 digital(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);for(const [col,sz,cnt] of [[shade(a,-.3),16,32],[b,16,34],[c,12,26],[shade(b,-.4),8,40]]){
   g.fillStyle=col;for(let i=0;i<cnt;i++){const cx=(r()*(TW/sz)|0)*sz,cy=(r()*(TW/sz)|0)*sz;for(let k=0;k<7;k++)g.fillRect(cx+((r()*6|0)-3)*sz,cy+((r()*6|0)-3)*sz,sz,sz)}}
  g.globalAlpha=.12;g.strokeStyle='#000';g.lineWidth=1;for(let i=0;i<TW;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,TW);g.moveTo(0,i);g.lineTo(TW,i);g.stroke()}g.globalAlpha=1},
 hazard(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);const w=34+r()*22;
  for(let x=-TW;x<TW*2;x+=w*2){g.fillStyle=b;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w-TW,TW);g.lineTo(x-TW,TW);g.closePath();g.fill();
   g.strokeStyle=shade(b,-.45);g.lineWidth=3;g.stroke();g.strokeStyle=shade(a,.3);g.lineWidth=2;g.beginPath();g.moveTo(x+w+2,0);g.lineTo(x+w-TW+2,TW);g.stroke()}
  g.fillStyle=shade(b,-.3);g.fillRect(0,0,TW,20);g.fillRect(0,TW-20,TW,20);g.fillStyle=c;g.fillRect(0,18,TW,8);g.fillRect(0,TW-26,TW,8);brushGrain(g,r,.07)},
 topo(g,r,a,b,c){const gr=g.createLinearGradient(0,0,0,TW);gr.addColorStop(0,shade(a,.08));gr.addColorStop(1,shade(a,-.12));g.fillStyle=gr;g.fillRect(0,0,TW,TW);
  for(let n=0;n<6;n++){const cx=r()*TW,cy=r()*TW,ph=r()*6,fr=2+(r()*3|0);for(let k=15;k>=1;k--){
   g.beginPath();for(let t=0;t<=80;t++){const an=t/80*Math.PI*2,rr=k*16+Math.sin(an*fr+ph)*k*2.4+Math.cos(an*(fr+2)-ph)*k*1.1;const x=cx+Math.cos(an)*rr,y=cy+Math.sin(an)*rr;t?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();
   if(k%4===0){g.fillStyle=shade(a,k>8?-.08:.12);g.globalAlpha=.28;g.fill()}
   g.globalAlpha=k%4?0.68:0.95;g.strokeStyle=k%4?b:c;g.lineWidth=k%4?2.2:4;g.stroke()}}g.globalAlpha=1},
 carbon(g,r,a,b,c){g.fillStyle=shade(b,-.35);g.fillRect(0,0,TW,TW);const s=12;
  for(let y=0;y<TW;y+=s)for(let x=0;x<TW;x+=s){const p=((x/s+y/s)%2+2)%2;
   const gr=g.createLinearGradient(x,y,p?x+s:x,p?y:y+s);gr.addColorStop(0,shade(b,-.25));gr.addColorStop(.5,shade(b,.26));gr.addColorStop(1,shade(b,-.3));
   g.fillStyle=gr;g.fillRect(x+.8,y+.8,s-1.6,s-1.6);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+1,y+1,p?s-2:3,p?3:s-2)}
  const ov=g.createLinearGradient(0,0,TW,TW);ov.addColorStop(0,a);ov.addColorStop(.5,c);ov.addColorStop(1,a);g.globalAlpha=.24;g.fillStyle=ov;g.fillRect(0,0,TW,TW);g.globalAlpha=1},
 hex(g,r,a,b,c){g.fillStyle=shade(b,-.4);g.fillRect(0,0,TW,TW);const s=26;
  for(let row=-1;row<16;row++)for(let col=-1;col<15;col++){const x=col*s*1.52,y=row*s*1.74+(col%2?s*.87:0);
   const hi=r()<.16,mid=r()<.35;
   g.beginPath();for(let k=0;k<6;k++){const an=k/6*Math.PI*2;g.lineTo(x+Math.cos(an)*(s-2.5),y+Math.sin(an)*(s-2.5))}g.closePath();
   const gr=g.createLinearGradient(x-s,y-s,x+s,y+s);gr.addColorStop(0,hi?shade(c,.25):mid?shade(b,.22):shade(b,.08));gr.addColorStop(1,hi?shade(c,-.3):shade(b,-.22));
   g.fillStyle=gr;g.fill();g.strokeStyle=hi?shade(c,.5):a;g.lineWidth=hi?3:2;g.stroke()}},
 splatter(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);brushGrain(g,r,.05);
  for(let i=0;i<56;i++){const col=r()<.55?b:r()<.85?c:shade(b,-.35),x=r()*TW,y=r()*TW,s=10+r()*34;
   g.fillStyle='rgba(0,0,0,.22)';blob(g,x+3,y+4,s,s*(.65+r()*.5),r()*3);
   g.fillStyle=col;blob(g,x,y,s,s*(.65+r()*.5),r()*3);
   for(let k=0;k<11;k++){const an=r()*6.28,d=s+r()*s*1.8,ds=2+r()*6;blob(g,x+Math.cos(an)*d,y+Math.sin(an)*d,ds,ds*(.6+r()*.6),an)}}},
 tiger(g,r,a,b,c){const bg=g.createLinearGradient(0,0,TW,TW);bg.addColorStop(0,shade(a,.12));bg.addColorStop(1,shade(a,-.18));g.fillStyle=bg;g.fillRect(0,0,TW,TW);
  for(let i=0;i<22;i++){const col=i%5?b:c,y0=r()*TW*1.35-70,sl=(r()-.5)*.65,ph=r()*6,th=8+r()*20;
   const trace=(dy)=>{g.beginPath();for(let x=-16;x<=TW+16;x+=12)g.lineTo(x,y0+dy+Math.sin(x*.02+ph)*22+x*sl);for(let x=TW+16;x>=-16;x-=12)g.lineTo(x,y0+dy+Math.sin(x*.02+ph)*22+x*sl+th*(.35+Math.abs(Math.sin(x*.012+ph))));g.closePath()};
   trace(4);g.fillStyle='rgba(0,0,0,.32)';g.fill();trace(0);g.fillStyle=col;g.fill();g.strokeStyle=shade(col,.35);g.lineWidth=1.5;g.stroke()}brushGrain(g,r,.04)},
 damascus(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);const ph=r()*6;
  for(let k=-6;k<74;k++){g.strokeStyle=k%4===0?c:k%2?b:shade(a,-.35);g.lineWidth=k%4===0?3.5:2.2;g.globalAlpha=k%4===0?.85:.62;
   g.beginPath();for(let x=0;x<=TW;x+=8){const y=k*8+Math.sin(x*.018+k*.35+ph)*22+Math.sin(x*.065+k*.9)*7+Math.cos(x*.01-k*.2)*10;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.globalAlpha=1;brushGrain(g,r,.05)},
 circuit(g,r,a,b,c){g.fillStyle=shade(b,-.25);g.fillRect(0,0,TW,TW);
  g.strokeStyle=shade(b,.12);g.lineWidth=1;for(let i=0;i<TW;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,TW);g.moveTo(0,i);g.lineTo(TW,i);g.stroke()}
  for(let i=0;i<56;i++){let x=(r()*32|0)*16,y=(r()*32|0)*16;const bright=i%4===0;
   g.beginPath();g.moveTo(x,y);for(let k=0;k<4+r()*5;k++){const d=r()*6|0,l=16*(1+(r()*3|0));if(d===0)x+=l;else if(d===1)x-=l;else if(d===2)y+=l;else if(d===3)y-=l;else if(d===4){x+=l;y+=l}else{x-=l;y+=l}g.lineTo(x,y)}
   g.strokeStyle=bright?c:a;g.lineWidth=bright?6:4;g.globalAlpha=.22;g.stroke();
   g.globalAlpha=.95;g.lineWidth=bright?2.8:2;g.stroke();
   g.fillStyle=bright?shade(c,.35):c;g.beginPath();g.arc(x,y,5,0,7);g.fill();g.fillStyle=shade(b,-.4);g.beginPath();g.arc(x,y,2,0,7);g.fill()}g.globalAlpha=1},
 scales(g,r,a,b,c){g.fillStyle=shade(a,-.2);g.fillRect(0,0,TW,TW);
  for(let row=-1;row<26;row++)for(let x=-1;x<16;x++){const cx=x*36+(row%2?18:0),cy=row*22,hi=r()<.16;
   g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(cx,cy+4,21,0,Math.PI);g.fill();
   const gr=g.createRadialGradient(cx,cy+6,2,cx,cy+10,22);gr.addColorStop(0,hi?shade(c,.3):shade(b,.28));gr.addColorStop(1,hi?shade(c,-.3):shade(b,-.28));
   g.beginPath();g.arc(cx,cy,20,0,Math.PI);g.fillStyle=gr;g.fill();g.strokeStyle=hi?shade(c,.5):shade(b,-.5);g.lineWidth=2.4;g.stroke()}},
 marble(g,r,a,b,c){const bg=g.createLinearGradient(0,0,TW,TW);bg.addColorStop(0,shade(a,.1));bg.addColorStop(.5,a);bg.addColorStop(1,shade(a,-.14));g.fillStyle=bg;g.fillRect(0,0,TW,TW);
  for(let i=0;i<14;i++){const x=r()*TW,y=r()*TW,s=70+r()*150,gr=g.createRadialGradient(x,y,0,x,y,s);gr.addColorStop(0,b);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.14;g.fillStyle=gr;g.fillRect(0,0,TW,TW)}
  for(let i=0;i<68;i++){const gold=i%5===0;g.strokeStyle=gold?c:b;g.globalAlpha=gold?.72:.28+r()*.42;g.lineWidth=gold?1.4+r()*2.5:.8+r()*5;
   g.beginPath();let x=r()*TW,y=r()*TW;g.moveTo(x,y);for(let k=0;k<3;k++){const cx1=r()*TW,cy1=r()*TW,cx2=r()*TW,cy2=r()*TW;x=r()*TW;y=r()*TW;g.bezierCurveTo(cx1,cy1,cx2,cy2,x,y)}g.stroke()}g.globalAlpha=1},
 fade(g,r,a,b,c){const an=r()*Math.PI,cs=Math.cos(an)*280,sn=Math.sin(an)*280;
  const gr=g.createLinearGradient(256-cs,256-sn,256+cs,256+sn);gr.addColorStop(0,a);gr.addColorStop(.38,shade(a,.2));gr.addColorStop(.55,c);gr.addColorStop(.78,shade(b,.15));gr.addColorStop(1,b);
  g.fillStyle=gr;g.fillRect(0,0,TW,TW);brushGrain(g,r,.07);
  g.globalAlpha=.22;g.strokeStyle='#fff';g.lineWidth=2;for(let i=-TW;i<TW*2;i+=48){g.beginPath();g.moveTo(i,0);g.lineTo(i-140,TW);g.stroke()}g.globalAlpha=1},
 web(g,r,a,b,c){const bg=g.createRadialGradient(256,256,10,256,256,360);bg.addColorStop(0,shade(a,.12));bg.addColorStop(1,shade(a,-.32));g.fillStyle=bg;g.fillRect(0,0,TW,TW);
  const cx=80+r()*352,cy=80+r()*352,sp=16;
  for(let k=0;k<sp;k++){const an=k/sp*Math.PI*2;g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=4;g.beginPath();g.moveTo(cx+2,cy+2);g.lineTo(cx+Math.cos(an)*700+2,cy+Math.sin(an)*700+2);g.stroke();
   g.strokeStyle=b;g.lineWidth=2.2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(an)*700,cy+Math.sin(an)*700);g.stroke()}
  for(let ring=1;ring<20;ring++){const acc=ring%4===0;g.strokeStyle=acc?c:b;g.lineWidth=acc?3.2:2;g.beginPath();
   for(let k=0;k<=sp;k++){const an=k/sp*Math.PI*2,rr=ring*34*(1+(r()-.5)*.12),x=cx+Math.cos(an)*rr,y=cy+Math.sin(an)*rr;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}},
 flames(g,r,a,b,c){const bg=g.createLinearGradient(0,0,0,TW);bg.addColorStop(0,shade(b,-.25));bg.addColorStop(1,b);g.fillStyle=bg;g.fillRect(0,0,TW,TW);
  for(let pass=0;pass<2;pass++)for(let i=0;i<24;i++){const x=r()*TW,h=(pass?110:190)+r()*(pass?200:260),w=(pass?18:30)+r()*(pass?28:46);
   const gr=g.createLinearGradient(0,TW,0,TW-h);gr.addColorStop(0,pass?c:a);gr.addColorStop(.55,pass?shade(c,.35):c);gr.addColorStop(1,pass?'#fff':shade(c,.4));
   g.fillStyle=gr;g.beginPath();g.moveTo(x-w,TW);g.quadraticCurveTo(x-w*.5,TW-h*.45,x+(r()-.5)*w*1.1,TW-h);g.quadraticCurveTo(x+w*.5,TW-h*.45,x+w,TW);g.closePath();g.fill();
   if(!pass){g.strokeStyle=shade(a,-.4);g.lineWidth=2;g.stroke()}}
  for(let i=0;i<60;i++){g.fillStyle=r()<.5?c:'#fff';g.globalAlpha=.5+r()*.5;blob(g,r()*TW,r()*TW*.85,1.5+r()*3,1.5+r()*3,0)}g.globalAlpha=1},
 galaxy(g,r,a,b,c){g.fillStyle=shade(b,-.45);g.fillRect(0,0,TW,TW);
  for(let i=0;i<11;i++){const x=r()*TW,y=r()*TW,s=70+r()*180,gr=g.createRadialGradient(x,y,0,x,y,s);gr.addColorStop(0,i%3===0?c:i%2?a:shade(a,.35));gr.addColorStop(.55,i%2?b:a);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.42;g.fillStyle=gr;g.fillRect(0,0,TW,TW)}
  g.globalAlpha=1;for(let i=0;i<420;i++){const x=r()*TW,y=r()*TW,s=r()<.05?3.5:r()<.2?2:1.2;g.fillStyle=r()<.18?c:'#fff';g.fillRect(x,y,s,s);
   if(s>3){g.strokeStyle='#fff';g.lineWidth=1;g.globalAlpha=.75;g.beginPath();g.moveTo(x-8,y+1.5);g.lineTo(x+11,y+1.5);g.moveTo(x+1.5,y-8);g.lineTo(x+1.5,y+11);g.stroke();g.globalAlpha=1}}},
 glitch(g,r,a,b,c){g.fillStyle=a;g.fillRect(0,0,TW,TW);
  for(let i=0;i<84;i++){const x=r()*TW-60,y=r()*TW,w=30+r()*240,h=3+r()*20,col=[b,c,shade(a,.42),shade(c,.3)][i%4];
   g.globalAlpha=.45;g.fillStyle='#ff2a6d';g.fillRect(x-5,y,w,h);g.fillStyle='#05d9e8';g.fillRect(x+5,y,w,h);
   g.globalAlpha=.7+r()*.3;g.fillStyle=col;g.fillRect(x,y,w,h)}
  g.globalAlpha=.26;g.fillStyle='#000';for(let y=0;y<TW;y+=4)g.fillRect(0,y,TW,1.5);g.globalAlpha=1},
 // 6 new patterns appended at the end of PATS
 stripe(g,r,a,b,c){const bg=g.createLinearGradient(0,0,TW,TW);bg.addColorStop(0,shade(a,.1));bg.addColorStop(1,shade(a,-.15));g.fillStyle=bg;g.fillRect(0,0,TW,TW);brushGrain(g,r,.06);
  const cx=180+r()*152;g.fillStyle=b;g.fillRect(0,cx-44,TW,88);g.fillStyle=c;g.fillRect(0,cx-58,TW,9);g.fillRect(0,cx+49,TW,9);g.fillStyle=shade(c,.35);g.fillRect(0,cx-8,TW,16);
  for(let k=0;k<3;k++){const sx=90+k*140;g.fillStyle=c;g.beginPath();g.moveTo(sx,0);g.lineTo(sx+26,0);g.lineTo(sx-34,cx-58);g.lineTo(sx-60,cx-58);g.closePath();g.fill()}},
 shard(g,r,a,b,c){g.fillStyle=b;g.fillRect(0,0,TW,TW);const N=6,st=TW/N,pts=[];
  for(let y=0;y<=N;y++)for(let x=0;x<=N;x++)pts.push([x===0||x===N?x*st:x*st+(r()-.5)*st*.7,y===0||y===N?y*st:y*st+(r()-.5)*st*.7]);
  const tri=(p0,p1,p2)=>{const pick=r();const base=pick<.16?c:pick<.55?a:b;const lit=shade(base,(r()-.45)*.45);
   g.fillStyle=lit;g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.closePath();g.fill();
   g.strokeStyle=shade(lit,pick<.16?.45:-.35);g.lineWidth=2;g.stroke()};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*(N+1)+x,p0=pts[i],p1=pts[i+1],p2=pts[i+N+1],p3=pts[i+N+2];if((x+y)%2){tri(p0,p1,p3);tri(p0,p3,p2)}else{tri(p0,p1,p2);tri(p1,p3,p2)}}},
 plasma(g,r,a,b,c){g.fillStyle=shade(b,-.35);g.fillRect(0,0,TW,TW);
  g.strokeStyle=shade(b,.12);g.lineWidth=3;for(let i=64;i<TW;i+=128){g.strokeRect(12,i-50,TW-24,100)}
  for(let n=0;n<12;n++){let x=r()*TW,y=0;const pts=[[x,y]];while(y<TW){y+=22+r()*28;x+=(r()-.5)*64;pts.push([x,y])}
   for(const [lw,col,al] of [[14,a,.22],[7,c,.55],[2.4,'#fff',.95]]){g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=al;g.beginPath();pts.forEach((p,idx)=>idx?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}}g.globalAlpha=1},
 goldleaf(g,r,a,b,c){const bg=g.createLinearGradient(0,0,TW,TW);bg.addColorStop(0,shade(b,.08));bg.addColorStop(1,shade(b,-.25));g.fillStyle=bg;g.fillRect(0,0,TW,TW);
  g.strokeStyle=c;g.lineWidth=4;g.strokeRect(18,18,TW-36,TW-36);g.strokeStyle=a;g.lineWidth=2;g.strokeRect(28,28,TW-56,TW-56);
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){const cx=64+col*128,cy=64+row*128;
   for(let k=0;k<8;k++){const an=k/8*Math.PI*2;g.save();g.translate(cx,cy);g.rotate(an);
    g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5;g.beginPath();g.moveTo(10,0);g.bezierCurveTo(26,-16,44,-12,52,0);g.stroke();
    g.strokeStyle=k%2?c:a;g.lineWidth=3;g.beginPath();g.moveTo(10,0);g.bezierCurveTo(26,-16,44,-12,52,0);g.stroke();g.restore()}
   g.fillStyle=c;g.beginPath();g.arc(cx,cy,10,0,7);g.fill();g.strokeStyle=shade(c,.45);g.lineWidth=2;g.stroke()}},
 holo(g,r,a,b,c){const gr=g.createLinearGradient(0,0,TW,TW);gr.addColorStop(0,a);gr.addColorStop(.25,c);gr.addColorStop(.5,shade(a,.35));gr.addColorStop(.75,b);gr.addColorStop(1,c);g.fillStyle=gr;g.fillRect(0,0,TW,TW);
  const s=28;for(let y=-s;y<TW+s;y+=s)for(let x=-s;x<TW+s;x+=s){const d=(x+y)/TW;
   g.fillStyle=(x/s+y/s)%2?shade(c,.3*(Math.sin(d*9)*.5+.5)):shade(a,.25*(Math.cos(d*7)*.5+.5));g.globalAlpha=.32;
   g.beginPath();g.moveTo(x,y-s/2);g.lineTo(x+s/2,y);g.lineTo(x,y+s/2);g.lineTo(x-s/2,y);g.closePath();g.fill();
   g.strokeStyle='rgba(255,255,255,.32)';g.lineWidth=1.2;g.stroke()}
  g.globalAlpha=.28;for(let i=0;i<6;i++){const sx=r()*TW,sy=r()*TW,rg=g.createRadialGradient(sx,sy,0,sx,sy,110);rg.addColorStop(0,'#fff');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,TW,TW)}g.globalAlpha=1},
 void(g,r,a,b,c){g.fillStyle=shade(b,-.55);g.fillRect(0,0,TW,TW);const cx=256+(r()-.5)*90,cy=256+(r()-.5)*90;
  for(let k=14;k>=1;k--){const rr=k*26,al=k<4?.85:.38;g.strokeStyle=k%3===0?c:a;g.lineWidth=k%3===0?5:2.5;g.globalAlpha=al;
   g.beginPath();for(let t=0;t<=72;t++){const an=t/72*Math.PI*2+k*.35,rad=rr+Math.sin(an*3+k)*10;const x=cx+Math.cos(an)*rad,y=cy+Math.sin(an)*rad*.78;t?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  const core=g.createRadialGradient(cx,cy,8,cx,cy,130);core.addColorStop(0,'#020206');core.addColorStop(.32,'#05040d');core.addColorStop(.45,c);core.addColorStop(.62,a);core.addColorStop(1,'rgba(0,0,0,0)');
  g.globalAlpha=.95;g.fillStyle=core;g.fillRect(0,0,TW,TW);
  g.globalAlpha=1;for(let i=0;i<180;i++){const an=r()*6.28,dd=55+r()*240;g.fillStyle=r()<.4?c:'#fff';g.fillRect(cx+Math.cos(an)*dd,cy+Math.sin(an)*dd*.85,1.5+r()*2.5,1.5+r()*2.5)}},
};
function srng(s){let x=(s*9301+49297)%233280+1;return()=>{x=(x*16807)%2147483647;return x/2147483647}}
const canCache={},canOrder=[],texCache={},texRefs={},thumbCache={};
function patternCanvas(pat,cols,seedN,wear,nocache){
  const key=pat+cols.join('')+seedN+'|'+Math.round(wear*20);
  if(!nocache&&canCache[key])return canCache[key];
  const cv2=document.createElement('canvas');cv2.width=cv2.height=TW;const g=cv2.getContext('2d');const r=srng(seedN+7);
  (DRAW[pat]||DRAW.solid)(g,r,cols[0],cols[1],cols[2]);
  // Wear shows on UV borders (bevelled edges and corners) first, then creeps into flat areas.
  if(wear>.05){
    const rw=srng(seedN+99),ew=clamp((wear-.05)*110,6,72);
    // Edge primer & bare metal chips along all four borders
    for(let i=0;i<Math.round(wear*460);i++){
      const side=i&3,pos=rw()*TW,depth=Math.pow(rw(),1.9)*ew,w=3+rw()*16,h=2+rw()*10;
      const x=side===0?depth:side===1?TW-depth-w:pos,y=side===2?depth:side===3?TW-depth-h:pos;
      g.globalAlpha=Math.min(.78,.28+wear*.55);
      g.fillStyle='#24282c';g.fillRect(x-1,y-1,w+2,h+2);
      g.fillStyle=rw()<.6?'#a8b0b8':'#7a828a';g.fillRect(x,y,w,h);
    }
    // Corner scuffs
    for(const [cx,cy] of [[0,0],[TW,0],[0,TW],[TW,TW]]){
      const cr=ew*1.15,gr=g.createRadialGradient(cx,cy,0,cx,cy,cr);
      gr.addColorStop(0,`rgba(165,172,178,${Math.min(.75,wear*1.1).toFixed(2)})`);gr.addColorStop(1,'rgba(165,172,178,0)');
      g.globalAlpha=1;g.fillStyle=gr;g.fillRect(cx-cr,cy-cr,cr*2,cr*2);
    }
    // Flat-area scratches and scuffs only build up at higher wear
    if(wear>.16){
      const fw=(wear-.16)/.84;
      g.globalAlpha=Math.min(.55,fw*.65);g.fillStyle='#8c9298';
      for(let i=0;i<fw*900;i++)g.fillRect(rw()*TW,rw()*TW,2+rw()*5,1.5+rw()*2);
      g.strokeStyle='rgba(218,224,230,.68)';g.lineWidth=1.4;
      for(let i=0;i<fw*170;i++){const x=rw()*TW,y=rw()*TW,an=rw()*6.28,l=8+rw()*42;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*l,y+Math.sin(an)*l);g.stroke()}
    }
    g.globalAlpha=1;
  }
  if(wear>.38){g.fillStyle=`rgba(38,31,24,${((wear-.38)*.52).toFixed(3)})`;g.fillRect(0,0,TW,TW)}
  if(!nocache){
    canCache[key]=cv2;canOrder.push(key);
    while(canOrder.length>12){const old=canOrder.shift();if(old!==key)delete canCache[old]}
  }
  return cv2;
}
const skinOf=it=>SKINS[it.s]||SKINS[0];
const itemCols=it=>{const p=PALS[skinOf(it).pal];return [p[1],p[2],p[3]]};
function itemTex(it){
  const k='i'+it.u;if(texCache[k])return texCache[k];
  const t=new THREE.CanvasTexture(patternCanvas(skinOf(it).pat,itemCols(it),it.seed,it.wear));
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  return texCache[k]=t;
}
function retainItemTex(k){if(!k)return;texRefs[k]=(texRefs[k]|0)+1}
function releaseItemTex(k){
  if(!k)return;const n=(texRefs[k]|0)-1;
  if(n<=0){delete texRefs[k];if(texCache[k]){texCache[k].dispose();delete texCache[k]}}
  else texRefs[k]=n;
}
function thumb(it){
  const k=it.s+'|'+it.seed+'|'+Math.round(it.wear*20);if(thumbCache[k])return thumbCache[k];
  const src=patternCanvas(skinOf(it).pat,itemCols(it),it.seed,it.wear,true);
  const c=document.createElement('canvas');c.width=96;c.height=64;c.getContext('2d').drawImage(src,0,0,TW,TW*2/3,0,0,96,64);
  return thumbCache[k]=c.toDataURL();
}
const wearName=w=>w<.07?'Pristine':w<.15?'Light wear':w<.38?'Field used':w<.45?'Worn':'Battle-scarred';
const SHOOTERS=[
 {n:'Vanguard',a:0xff7a2e,s:0x2a3236,v:0xffd27a,h:'std'},{n:'Glacier',a:0x9fd8ff,s:0x24344a,v:0xffffff,h:'dome'},{n:'Viper',a:0x46a758,s:0x1d2a1f,v:0xb6ff3a,h:'crest'},
 {n:'Crimson',a:0xc0182b,s:0x1a0f12,v:0xffe0a0,h:'horn'},{n:'Phantom',a:0x2a2d38,s:0x101216,v:0xff2bd6,h:'hood'},{n:'Solar',a:0xe8b923,s:0x3a2a10,v:0x22e6ff,h:'crest'},
 {n:'Tide',a:0x0f6ba8,s:0x0b2235,v:0x9fe0ff,h:'std'},{n:'Sakura',a:0xffb7d0,s:0x3a2430,v:0xffffff,h:'dome'},{n:'Basalt',a:0x55585e,s:0x1e1f22,v:0xff4a12,h:'horn'},
 {n:'Ivory',a:0xf2efe6,s:0x6a6e72,v:0x2ab3a3,h:'std'},{n:'Monarch',a:0x6a2bd6,s:0x1a0a3a,v:0xe8c6ff,h:'crest'},{n:'Nomad',a:0xd9bf8a,s:0x5a4a30,v:0x3a2a10,h:'hood'},
 {n:'Tigerline',a:0xff8a1f,s:0x221a12,v:0xffffff,h:'std',pat:'tiger'},{n:'Woodland',a:0x4f6b2a,s:0x2a3a18,v:0xffd27a,h:'hood',pat:'camo'},{n:'Mainframe',a:0x1b1f3a,s:0x05060d,v:0x22e6ff,h:'dome',pat:'circuit'},
 {n:'Nebula',a:0x1b1f3a,s:0x0a0b12,v:0xff2bd6,h:'crest',pat:'galaxy'},{n:'Magma',a:0x2a1410,s:0x120806,v:0xff4a12,h:'horn',pat:'flames'},{n:'Snowfield',a:0xf2f5f7,s:0x5a6670,v:0x3aa0ff,h:'dome',pat:'digital'},
 {n:'Bulwark',b:'heavy',a:0x7a8a5a,s:0x2a3020,v:0xffb02a,h:'std'},{n:'Juggernaut',b:'heavy',a:0xc0392b,s:0x1e1f22,v:0xffffff,h:'horn'},{n:'Ironclad',b:'heavy',a:0x9aa3aa,s:0x2a2d30,v:0x22e6ff,h:'dome',pat:'hex'},
 {n:'Drifter',b:'scout',a:0xd9bf8a,s:0x4a3a2a,v:0x22e6ff,h:'hood'},{n:'Outrider',b:'scout',a:0x3aa0ff,s:0x1a2a3a,v:0xffffff,h:'std'},{n:'Bandit',b:'scout',a:0xe8b923,s:0x3a2a10,v:0xff4a12,h:'crest',pat:'splatter'},
 {n:'Warlock',b:'mystic',a:0x6a2bd6,s:0x1a0a3a,v:0xe8c6ff,h:'hood'},{n:'Dawnblade',b:'mystic',a:0xf2efe6,s:0xc89a3a,v:0xffd27a,h:'crest'},{n:'Riftwalker',b:'mystic',a:0x1b1f3a,s:0x05060d,v:0x5ff2e0,h:'hood',pat:'galaxy'},
 {n:'Synth',b:'cyber',a:0xe8ecef,s:0x2a2d38,v:0xff2bd6,h:'dome'},{n:'Chrome',b:'cyber',a:0x9aa3aa,s:0x15191b,v:0x22e6ff,h:'std'},{n:'Glitchborn',b:'cyber',a:0x1d1a30,s:0x0a0b12,v:0xb6ff3a,h:'std',pat:'glitch'},
 {n:'Ranger',b:'soldier',a:0x5a6b3a,s:0x3a3a2a,v:0x222222,h:'std'},{n:'Night ops',b:'soldier',a:0x2a2d30,s:0x1a1c1e,v:0x3aff6a,h:'std'},{n:'Dune patrol',b:'soldier',a:0xc8a46a,s:0x6a5a3a,v:0x222222,h:'hood',pat:'camo'},
 {n:'Apex',a:0xd92638,s:0x1b1e24,v:0xffd24a,h:'crest',pat:'stripe'},{n:'Aegis',b:'heavy',a:0x3a424c,s:0x1c2026,v:0xffb830,h:'std',pat:'goldleaf'},{n:'Wraith',b:'scout',a:0x221638,s:0x0b0812,v:0x4ff2ff,h:'hood',pat:'void'},
 {n:'Oracle',b:'mystic',a:0xe8eef4,s:0x34465c,v:0x78f6ff,h:'dome',pat:'holo'},{n:'Volt',b:'cyber',a:0x1c3a6e,s:0x0e1422,v:0x42e8ff,h:'crest',pat:'plasma'},{n:'Valkyrie',b:'scout',a:0xf0ece2,s:0x6e1a28,v:0xffd27a,h:'horn',pat:'shard'},
 {n:'Sapper',b:'soldier',a:0x343940,s:0x1c1f24,v:0xff7a1a,h:'dome',pat:'hazard'},
];
const hx=n=>'#'+n.toString(16).padStart(6,'0');
const TEAMC=[0x3e8bff,0xff4a3a];
