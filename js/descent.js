/* ---------- Rift Descent: dash, parry, rooms, doors, relics. Enemies and gun rolls: descent-foes.js. Warden: descent-boss.js ---------- */
// Gold means "parry this" and nothing else in the mode's own art is gold.
const RD_GOLD=0xffd000;
const RD={on:false,phase:'fight',seq:[],boss:null,fx:[],room:0,wave:0,wait:0,t:0,go:false,ch:2,cd:0,dashT:0,dashEnd:false,dir:[0,0],inv:0,parryT:0,parryCd:0,blockT:0,buff:0,rel:{},offer:null,doors:[],sparks:[],rng:Math.random,nade:0,mel:null,charge:-1,lance:0,swings:0,stock:null,om:{},queue:[],picks:0,eliteN:0,armT:0,sky:{t:0,at:null,armed:false},strain:{},burst:{},melEl:null,after:'',sec:null,trap:null,bi:0,depth:0,keys:0,ex:null,omenShop:false,mod:null,flip:false,rush:0,finales:{},nest:null,echo:null,feather:null,leech:0,leechAt:0,sipAt:0,ledgerCd:0,ledgerHit:false,splinters:[],ev:null,side:false,teach:null};
const rdOn=()=>modeOf().id==='descent';
const rdN=id=>RD.rel[id]|0;
const RD_RELICS=[
  {id:'coil',n:'Recoil Coil',d:'Finishing a reload sends out a 6 m shockwave',ic:'load'},
  {id:'anklet',n:'Phase Anklet',d:'A dash leaves a spark that bursts',ic:'spd'},
  {id:'buckle',n:'Mirror Buckle',d:'A parry gives a dash charge and more damage',ic:'vest'},
  {id:'metro',n:'Iron Metronome',d:'Every 4th shot in a magazine hits harder',ic:'rate'},
  {id:'cinder',n:'Cinder Core',d:'Your hits can set enemies burning',ic:'frag'},
  {id:'vial',n:'Rime Vial',d:'A burning or chilled enemy dies in a frost ring',ic:'grav'},
  {id:'funnel',n:'Ash Funnel',d:'Stronger Shatter, Toxic blast and Rime + Volt',ic:'core'},
  {id:'plate',n:'Impact Plating',d:'A 30 point shield on entering each room',ic:'arm'},
];
const RD_FOE={
  grunt:{n:'Rift Grunt',kind:'rifle',gear:'rifle',body:'soldier',hp:80,sc:1,spd:5},
  charger:{n:'Cinder Charger',kind:'rusher',gear:'',body:'heavy',hp:170,sc:1.25,spd:4.6,elite:1}, // elite: paint takes a slice, not a kill
};
// Waves for the first and second fight room.
const RD_WAVES=[
  [['grunt','grunt'],['grunt','charger','drone']],
  [['grunt','lobber','drone'],['grunt','charger','lobber','drone']],
];

/* rooms. A cool theme of their own: blue-grey stone inside, lava below the walls, so the outline reads and gold tells stand out. */
THEMES.forge={sky:[0x0b1424,0x4a6890,0x0a0d14],fog:0x354862,fogN:70,fogF:260,ground:0x617087,pal:[0x70809a,0x3b475c,0x8796ad,0x94a5bf,0xff5a14,0x2f9bb0,0x57657b],hemi:[0xc8defc,0x40302a,.82],sun:[0xfff0dc,.85],grav:1,surf:{floor:'cobble',wall:'brick',cover:'metal'}};
const RD_MOAT=new THREE.MeshBasicMaterial({color:0x6e1e06}),RD_HOT=new THREE.MeshBasicMaterial({color:0xff5a14}),RD_CRUST=new THREE.MeshBasicMaterial({color:0x2c100a});
// floor and holes are [x0,x1,z0,z1] on even numbers. Walls are built wherever floor ends, holes get a low rim. h is the wall height.
const RDROOM={
  rd1:{h:9,floor:[[-2,30,-34,36],[-34,-2,-34,-2],[30,36,-14,6]],holes:[],start:[14,30],doors:[[-31,-10,Math.PI/2],[-31,-22,Math.PI/2]],stall:[14,18],secret:[-31,-16,Math.PI/2]},
  rd2:{h:9,floor:[[-16,16,-38,38],[-24,24,-32,32],[-30,30,-26,26],[-36,36,-18,18]],holes:[[-14,-4,-14,14],[4,14,-14,14]],start:[0,31],doors:[[-7,-32,0],[7,-32,0]],stall:[2,23],secret:[0,-36,0]},
  rd3:{h:9,floor:[[-18,18,-18,18],[-12,12,-40,-18],[-10,10,18,40],[18,40,-10,10],[-40,-18,-10,10],[-40,-28,-18,-10]],holes:[],start:[0,35],doors:[[-6,-36,0],[6,-36,0]],stall:[0,25],secret:[0,-38,0]},
};
// A mirrored room was flipped as it was built, so its spots are read flipped too.
const rdRoomNow=()=>{const k=MAPS[curMap][2];return worldG.userData.flip?rdFlipRoom(k):RDROOM[k]};
const rdInR=(list,x,z)=>list.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
const rdCell=(R,x,z)=>rdInR(R.floor,x,z)&&!rdInR(R.holes,x,z);
// True when the point, and m meters to each diagonal, is over floor.
const rdIn=(x,z,m=0,R=rdRoomNow())=>[[-m,-m],[m,-m],[-m,m],[m,m]].every(([a,b])=>rdCell(R,x+a,z+b));
// Greedy rectangles over the 2 m cells that pass, so floor and walls never overlap themselves.
function rdMerge(pred){
  const out=[],open=new Map();
  for(let z=-HALF;z<HALF;z+=2)for(let x=-HALF;x<HALF;){
    if(!pred(x+1,z+1)){x+=2;continue}
    const x0=x;while(x<HALF&&pred(x+1,z+1))x+=2;
    const k=x0+','+x,o=open.get(k);
    if(o&&o[3]===z)o[3]=z+2;else{const r=[x0,x,z,z+2];open.set(k,r);out.push(r)}
  }
  return out;
}
const rdDecal=(x,y,z,w,h,d,col,turn,lz)=>_pbox(x,y,z,turn||0,w,h,d,0,h/2,lz||0,col,'',0,0,0,false,false);
function rdProp(fn,k,x,y,z,turn,...rest){const n=worldG.children.length;prop[fn](x,y,z,turn,...rest);for(const m of worldG.children.slice(n))m.traverse(o=>{if(o.geometry)o.geometry.scale(k,k,k)})}
const rdHard=(x,y,z,w,h,d)=>solids.push({min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2],col:pc(1)});
const RD_LIP=0xb6c8e4;
function rdDeck(x0,x1,z0,z1,h,c){
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;addBox(x,0,z,w,h,d,c??pc(2),'stone');
  for(const [a,b,e,f] of [[0,.18-d/2,w,.36],[0,d/2-.18,w,.36],[.18-w/2,0,.36,d-.72],[w/2-.18,0,.36,d-.72]])rdDecal(x+a,h,z+b,e,.06,f,RD_LIP);
}
// Half-meter steps climbing from (x0,z0) toward (dx,dz), from one height to another.
function rdStairs(x0,z0,dx,dz,from,to,width){
  // Snap the sides .9 m outside the 2 m path grid lines they cover: a line near a side makes bots climb from the side.
  const c=dx?z0:x0,a=Math.ceil((c-width/2+.5)/2)*2-.9,b=Math.floor((c+width/2-.5)/2)*2+.9;width=b-a;if(dx)z0=(a+b)/2;else x0=(a+b)/2;
  for(let i=0,n=Math.round((to-from)*2);i<n;i++){const h=from+(i+1)*.5,x=x0+dx*(i+.5),z=z0+dz*(i+.5);
    addBox(x,0,z,dx?1:width,h,dz?1:width,pc(6),'stone');rdDecal(x-dx*.4,h,z-dz*.4,dx?.2:width,.05,dz?.2:width,RD_LIP)}
}
// Replaces the square floor and walls that loadMap made with the room's own outline, standing in a lava moat.
function rdShell(R,rand,banner){
  const B=R.bio&&RD_BIO[R.bio],moat=B?B.moat:RD_MOAT,hot=B?B.hot:RD_HOT,crust=B?B.crust:RD_CRUST;
  for(const m of worldG.children.slice()){worldG.remove(m);freeGeo(m)}
  solids.length=0;
  // gaps are floor with nothing under it: walls run past them, and the trap stage lays tiles over them
  for(const [a,b,c,d] of rdMerge((x,z)=>rdCell(R,x,z)&&!rdInR(R.gaps||[],x,z)))addBox((a+b)/2,-10,(c+d)/2,b-a,10,d-c,TH.ground,TH.surf.floor);
  const edge=(x,z)=>!rdCell(R,x,z)&&[-2,0,2].some(i=>[-2,0,2].some(j=>rdCell(R,x+i,z+j)));
  for(const rim of [false,true]){const h=rim?1.6:R.h;
    for(const [a,b,c,d] of rdMerge((x,z)=>edge(x,z)&&rdInR(R.holes,x,z)===rim)){
      addBox((a+b)/2,-10,(c+d)/2,b-a,10+h,d-c,pc(rim?0:1),'brick');rdDecal((a+b)/2,h,(c+d)/2,b-a,.3,d-c,pc(3))}}
  const piers=[];
  for(let z=1-HALF;z<HALF;z+=2)for(let x=1-HALF;x<HALF;x+=2){
    if(!edge(x,z)||rdInR(R.holes,x,z))continue;
    if(rand()<.16&&!piers.some(([a,b])=>hyp(x-a,z-b)<7)){const e=2.5+rand()*5;piers.push([x,z]);addBox(x,R.h,z,2.6,e,2.6,pc(1),'brick');rdDecal(x,R.h+e,z,3,.4,3,pc(3))}
    for(const [i,j,t] of [[0,1,0],[0,-1,Math.PI],[1,0,Math.PI/2],[-1,0,-Math.PI/2]]){
      if(!rdCell(R,x+i*2,z+j*2))continue;
      const fx=x+i,fz=z+j,v=rand();
      rdDecal(fx,0,fz,2,.02,.7,0x333c4c,t,.35); // dark foot line, so the floor edge reads from above
      if(B&&v<.14){if(v<.11)B.wall(fx,0,fz,t,R.h);else prop.vent(fx,1.8+rand()*3,fz,t,1.4)}
      else if(v<.07)prop.pipes(fx,0,fz,t,R.h-1.5,true);
      else if(v<.11)prop.vent(fx,1.8+rand()*3,fz,t,1.4+rand()*.6);
      else if(v<.14)prop.ladder(fx,0,fz,t,R.h-.4);
      else if(v<.19){if(B)B.wall(fx,0,fz,t,R.h); // the banner prop has a gold stripe, so only the Cinder rooms keep theirs
        else rdProp('banner',1,fx,R.h-.3,fz,t,1.6,3.5+rand()*2,banner||0x2f7f96)}
      else if(v<.23){for(const s of [-.4,.4])_pbox(fx,0,fz,t,.22,2.2+rand(),.06,s,R.h-3,.03,hot,'',0,0,0,false,false)}
    }
  }
  // the moat, then a skyline of our own: smokestacks near, jagged peaks far
  _pbox(0,-8,0,0,HALF*9,.2,HALF*9,0,0,0,moat,'',0,0,0,false,false);
  for(let i=0;i<150;i++){const x=(rand()*2-1)*HALF*2,z=(rand()*2-1)*HALF*2;
    if(i%3)_pcyl(x,-7.86+rand()*.05,z,rand()*3,2+rand()*4,2+rand()*4,.1,5+(rand()*3|0),0,0,0,crust,'',0,0,0,false,false);
    else _pbox(x,-7.7,z,0,2+rand()*7,.1,.25+rand()*.5,0,0,0,hot,'',0,rand()*3,0,false,false)}
  for(let i=0;i<60;i++){const x=(rand()*2-1)*HALF*1.3,z=(rand()*2-1)*HALF*1.3;if(rdIn(x,z,0,R)||edge(Math.floor(x/2)*2+1,Math.floor(z/2)*2+1))continue;
    const h=3+rand()*11,r=1+rand()*2;if(B){B.far(x,z,h);continue}_pcyl(x,-8,z,rand()*3,r*.7,r,h,6,0,h/2,0,pc(1),'basalt')}
  for(let i=0;i<34;i++){const a=(i+rand()*.7)/34*Math.PI*2,d=HALF*(2.1+rand()*.8),r=12+rand()*16,h=26+rand()*38;
    const x=Math.cos(a)*d,z=Math.sin(a)*d,c=i%2?0x2c3850:0x222c40,t=rand()*3;
    // every third one is a ruined stack of blocks, so the horizon is not a row of cones
    if(i%3)_pcyl(x,-8,z,t,r*(.08+rand()*.3),r,h,5+(rand()*3|0),0,h/2,0,c,'',0,0,0,false,false);
    else for(let k=0,y=0,w=r*1.2;k<3;k++,w*=.65){const e=h*(.55-k*.14);_pbox(x,-8+y,z,t+k*.3,w,e,w*.8,(rand()-.5)*w*.3,e/2,0,c,'',0,0,0,false,false);y+=e}}
  for(let i=0;i<7;i++){const a=(i+rand()*.6)/7*Math.PI*2,d=HALF*(1.5+rand()*.3),x=Math.cos(a)*d,z=Math.sin(a)*d,h=30+rand()*18;if(B)B.near(x,z,h);else prop.chimney(x,-8,z,h,i%2===0)}
  rdaScenery(R);
}

// Seeded cover and litter over the floor. keep holds spots to leave clear.
function rdClutter(R,rand,n,keep,outer){
  if(R.doors.length>1){const [[a,b,t],[c,d]]=R.doors;keep=[...keep,[(a+c)/2,(b+d)/2],[(a+c)/2+Math.sin(t)*5,(b+d)/2+Math.cos(t)*5]]}
  const spot=m=>{const x=(rand()*2-1)*HALF,z=(rand()*2-1)*HALF;
    return rdIn(x,z,m,R)&&!keep.some(([a,b])=>hyp(x-a,z-b)<7)&&!(outer&&Math.abs(x)<outer&&Math.abs(z)<outer)?[x,z]:null};
  if(R.bio)return rdBioClutter(RD_BIO[R.bio],n,spot,rand);
  for(let t=0,done=0;t<1500&&done<n;t++){
    const at=spot(2.6);if(!at)continue;
    const [x,z]=at,k=.85+rand()*.5,type=done%6,turn=(rand()*4|0)*Math.PI/2,side=turn%Math.PI>1;
    const [w,h,d]=type===2?side?[.8,.9,3]:[3,.9,.8]:type===0?[1.8*k,2.2*k,1.8*k]:type===4?[2.8,3.4,2.8]:type===5?[1.5,3.2,1.5]:[1.7*k,1.6*k,1.7*k];
    if(!boxFree(x,0,z,w+.6,h,d+.6,1.8))continue;done++;
    if(type===0)rdProp('basaltCols',1.25*k,x,0,z,rand()*6.28,1);
    else if(type===1){rdProp('crate',k,x,0,z,turn,1.6,rand()<.5?0x8a6a4a:0x57788c);if(rand()<.6){rdProp('crate',k,x,1.6*k,z,turn+rand()*.5,1,0x9c7c52);rdHard(x,1.6*k,z,k,k,k)}}
    else if(type===2)prop.sandbags(x,0,z,turn,3,3);
    else if(type===3)for(const [a,b] of [[-.4,-.35],[.42,-.2],[0,.45]])rdProp('barrel',k*.95,x+a*k,0,z+b*k,rand()*6.28,rand()<.5?0x3f8290:0x8a5238);
    else if(type===4)prop.tank(x,0,z,rand()*6.28,1.1,3.2,rand()<.5?0x57808c:0x8a6250);
    else prop.brokenColumn(x,0,z,rand()*6.28,2.4+rand()*2);
    if(type===4)rdHard(x,0,z,2,3.2,2);else if(type===5)rdHard(x,0,z,1.2,3,1.2);else rdHard(x,0,z,w,type===1?1.6*k:h,d);
  }
  for(let i=0;i<n*5;i++){const at=spot(1.2);if(!at||hitsAt(.8,1,at[0],.06,at[1]))continue;const [x,z]=at,a=rand()*6.28,k=.4+rand()*.5,v=i%7;
    if(v<2)rdProp('rubble',k,x,0,z,a);else if(v===2)rdProp('rock',k*.8,x,0,z,a);else if(v===3)rdProp('pallet',k+.4,x,0,z,a);else if(v===4)prop.ropeCoil(x,0,z,a);
    else if(v===5&&i%3===0)rdProp('lavaCrack',k+.3,x,0,z,a,3.5);else rdDecal(x,0,z,1.5+rand()*4,.012+rand()*.006,1+rand()*3,rand()<.5?0x55627a:0x8b9bb4,a)}
}

// Ash Court: an L. A bell tower on a plinth stands in the elbow, galleries climb the east side.
LAYOUTS.rd1=()=>{const R=RDROOM.rd1,rand=srng(5101);rdShell(R,rand);
  rdDeck(6,22,-26,-10,3);rdStairs(14,-4,0,-1,0,3,5);rdStairs(0,-18,1,0,0,3,4);
  addBox(14,3,-18,8,19,8,pc(1),'brick');for(const y of [9,15,22])rdDecal(14,y,-18,9,.6,9,pc(3));
  for(const [a,b] of [[-3,-3],[3,-3],[-3,3],[3,3]])addBox(14+a,22.6,-18+b,1.6,5,1.6,pc(0),'brick');
  addBox(14,27.6,-18,9,1.2,9,pc(3),'stone');_pcon(14,28.8,-18,Math.PI/4,5.6,8,4,0,4,0,pc(1),'metal');_pcyl(14,22.6,-18,0,1.6,1.1,2.4,8,0,1.6,0,RD_HOT,'');
  for(const [x,z,t] of [[14,-13.9,0],[9.9,-18,-Math.PI/2],[18.1,-18,Math.PI/2]])_pbox(x,0,z,t,1,3.4,.1,0,11.5,0,RD_HOT,'',0,0,0,false,false);
  rdDeck(22,30,-6,18,3);rdStairs(26,24,0,-1,0,3,7.8);rdStairs(26,0,0,-1,3,6,7.8);rdDeck(22,30,-24,-6,6);rdDeck(30,36,-14,-6,6);rdDeck(30,36,-6,6,3);
  rdDeck(-26,-8,-34,-28,3);rdStairs(-32,-31,1,0,0,3,5.8);rdStairs(-2,-31,-1,0,0,3,5.8);
  for(const [x,z] of [[-22,-8],[-11,-20],[4,4],[12,14]]){addBox(x,0,z,2.4,5+rand()*3,2.4,pc(0),'brick')}
  rdClutter(R,rand,20,[R.start,...R.doors,[14,-2],[26,26],[-3,-18]]);
};
// Slag Galleries: a stepped ring around a lava pit, crossed by one bridge, with a ladle crane over it.
LAYOUTS.rd2=()=>{const R=RDROOM.rd2,rand=srng(5203);rdShell(R,rand);
  rdDeck(26,36,-12,12,3);rdStairs(31,18,0,-1,0,3,7.8);rdStairs(31,-18,0,1,0,3,7.8);
  rdDeck(-36,-26,-10,10,3);rdStairs(-31,16,0,-1,0,3,7.8);rdStairs(-31,-16,0,1,0,3,7.8);rdStairs(-33.6,8,0,-1,3,6,4.6);rdDeck(-36,-31,-10,2,6);
  rdDeck(-24,-16,-30,-24,2.5);rdStairs(-11,-27,-1,0,0,2.5,5.8);rdDeck(16,24,24,30,2.5);rdStairs(11,27,1,0,0,2.5,5.8);
  for(const s of [-1,1]){addBox(s*18,0,0,3,21,3,pc(1),'metal');rdDecal(s*18,0,0,5,.5,5,pc(3));rdDecal(s*18,21,0,4,6,4,pc(0))}
  _pbox(0,0,0,0,40,1.8,2.2,0,22,0,0x2f9bb0,'metal',0,0,0,false,true);_pbox(0,0,0,0,40,.4,3,0,23.2,0,pc(3),'metal',0,0,0,false,true);
  for(const s of [-1,1])_pcyl(9,0,0,0,.12,.12,6.5,6,s*3.4,18,0,0x22282f,'metal',0,0,s*-.12,false,false);
  _pcyl(9,0,0,0,4.6,3,5.4,12,0,12.4,0,0x39414d,'metal');for(const y of [10.2,14.9])_pcyl(9,0,0,0,y>12?4.8:3.5,y>12?4.8:3.5,.5,12,0,y,0,pc(3),'metal');
  _pcyl(9,0,0,0,4.2,4.2,.2,12,0,15.15,0,RD_HOT,'');_pcyl(9,0,0,0,.5,.9,18,8,0,.9,0,RD_HOT,'');
  for(const [x,z] of [[-22,14],[22,-14],[-9,-22],[11,19]])addBox(x,0,z,2.4,4+rand()*3,2.4,pc(0),'brick');
  rdClutter(R,rand,22,[R.start,...R.doors,[31,20],[31,-20],[-31,18],[-31,-18],[0,14],[0,-14],[0,0]]);
};
// Kiln Heart: a lopsided cross around the great kiln, with decks at the ends of the side arms.
LAYOUTS.rd3=()=>{const R=RDROOM.rd3,rand=srng(5307);rdShell(R,rand);
  rdDeck(-10,10,-10,10,3);rdStairs(16,0,-1,0,0,3,5);rdStairs(-16,0,1,0,0,3,5);
  addBox(0,3,0,12,11,7.8,pc(1),'brick');addBox(0,3,0,7.8,11.02,12,pc(1),'brick');rdDecal(0,14,0,13,.7,13,pc(3));
  _pcyl(0,0,0,Math.PI/8,3.4,6,9,8,0,19.2,0,pc(0),'brick');_pcyl(0,0,0,0,3.8,3.8,.8,12,0,24,0,pc(3),'stone');
  _pcyl(0,0,0,0,1.8,2.6,13,10,0,30.8,0,pc(1),'brick');_pcyl(0,0,0,0,2.3,2.3,.9,10,0,37.6,0,pc(3),'metal');
  for(const [x,z,t] of [[0,6.02,0],[0,-6.02,Math.PI],[6.02,0,Math.PI/2],[-6.02,0,-Math.PI/2]]){_pbox(x,0,z,t,3.6,4,.1,0,8.5,0,RD_HOT,'',0,0,0,false,false);for(const a of [-1,0,1])_pbox(x,0,z,t,.3,4.4,.25,a*1.1,8.5,0,0x1c2028,'metal',0,0,0,false,false)}
  rdDeck(32,40,-10,10,3);rdStairs(26,0,1,0,0,3,6);rdStairs(38,6,0,-1,3,6,3.8);rdDeck(36,40,-10,0,6);
  rdDeck(-40,-32,-18,-2,3);rdStairs(-26,-6,-1,0,0,3,5.8);rdStairs(-36,4,0,-1,0,3,5.8);rdDeck(-40,-36,-18,-10,5.5);rdStairs(-38,-5,0,-1,3,5.5,3.8);
  for(const [x,z] of [[-13,-13],[13,13],[13,-13],[-13,13]]){addBox(x,0,z,2.2,6+rand()*3,2.2,pc(0),'brick')}
  rdClutter(R,rand,18,[R.start,...R.doors,[16,0],[-16,0],[26,0],[-26,-6],[-36,6]]);
};
const RDMAPS=[['Ash Court','forge','rd1',61,40,'descent'],['Slag Galleries','forge','rd2',62,40,'descent'],['Kiln Heart','forge','rd3',63,42,'descent']];
Object.assign(LAYN,{rd1:'Rift Descent',rd2:'Rift Descent',rd3:'Rift Descent'});
const rdMap=i=>MAPS.findIndex(m=>m[0]===RDMAPS[i][0]);

/* bolts are built here because effects.js only knows its own projectile types */
for(const [k,c] of [['rbolt',RD_GOLD],['rbolt2',0x5ff2ff]]){const g=new THREE.SphereGeometry(.2,10,8),t=new THREE.CylinderGeometry(.02,.11,.55,8),m=new THREE.Matrix4().makeRotationX(-Math.PI/2);m.setPosition(0,0,-.32);
  const geo=mergeGeos([{geo:g,col:c},{geo:t,mat:m,col:c}]);g.dispose();t.dispose();geo.userData.shared=true;_projGeos[k]={sGeo:null,gGeo:geo}}

const RD_GLOW=new THREE.SpriteMaterial({map:SOFT,color:RD_GOLD,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const RD_SHIELD=new THREE.MeshLambertMaterial({color:0x6d7880,emissive:0x151a1e}),RD_SHIELDG=new THREE.MeshLambertMaterial({color:RD_GOLD,emissive:0x9a7600}),RD_ORB=new THREE.MeshBasicMaterial({color:0xff4a3a});
const rdArrows=document.createElement('div');rdArrows.id='rdarrows';$('hud').appendChild(rdArrows);

/* run */
function rdStart(){
  RD.on=true;RD.rng=srng((Math.random()*233280)|0);rdSpeedStart();RD.rel={};RD.mel=null;RD.swings=0;RD.t=0;RD.nade=P.nade;P.nade=NADES.indexOf('frag');
  rdMetaStart();P.maxHp=P.hp=rdBaseHp();$('hud').classList.add('rd');buildAbil();
  RD.seq=rdSequence();RD.rush=RD.leech=RD.leechAt=RD.sipAt=RD.ledgerCd=0;RD.ledgerHit=false;
  RD.strain={};RD.burst={};RD.melEl=null;rdShrineStart();RD.depth=RD.keys=0;RD.omenShop=false;rdOmenReset();rdRollGuns();rdSecretRoll();RD.finales={};rdFeatherRoll();rdEventRoll();rdTeachStart();rdRoom(0);
}
function rdClear(){
  rdFreeFoes();rdFreeRoom();rdSpeedEnd();rdArrows.innerHTML='';
  if(RD.on){P.nade=RD.nade;panel('');applyDailyGrav()}
  RD.strain={};RD.burst={};rdShrineStart();rdOmenReset();RD.on=false;RD.mel=RD.melEl=null;RD.offer=null;RD.go=false;P.maxHp=100;$('hud').classList.remove('rd');
}
function rdFreeFoes(){RD.boss=null;RD.queue.length=0;for(let i=bots.length-1;i>=0;i--){const b=bots[i];if(!b.rd)continue;scene.remove(b.mesh);freeGeo(b.mesh);bots.splice(i,1)}}
function rdFreeRoom(){RD.splinters.length=0;rdFreeArena();rdArmsClear();rdStatusClear();rdSecretFree();rdTrapFree();rdOrbFree();rdExploreFree();rdShrineFree();rdNestFree();rdEchoFree();rdFeatherFree();rdEventFree();rdTeachFree();rdNeonFree();for(const list of [RD.doors,RD.sparks,RD.fx]){for(const o of list){scene.remove(o.g);freeGeo(o.g)}list.length=0}}
// Swaps in a map and puts the player at its start. Rooms and the secret stage both come through here.
function rdLoad(m){
  rdFreeFoes();rdFreeRoom();clearProjs();clearEffects();releaseGrapple();
  const flip=RD.mod==='mirror';
  if(curMap!==m||curStyle!==(S.style|0)||!!worldG.userData.flip!==flip){RD.flip=flip;loadMap(m);RD.flip=false;worldG.userData.flip=flip}
  applyDailyGrav();rdGrav();if(RD.mod==='lowg')GRAV*=.55;
  const R=rdRoomNow();
  // The stock skyline casts and takes no shadow; rdShell draws its own.
  for(const m of worldG.children.slice())if(m.isMesh&&!m.isInstancedMesh&&!m.castShadow&&!m.receiveShadow){worldG.remove(m);freeGeo(m)}
  // Clouds hang low enough to hide the outline, and the bots' spawn list must not reach the moat.
  for(let k=animItems.length-1;k>=0;k--){const a=animItems[k];if(a.t==='cloud'){animG.remove(a.m);a.m.geometry.dispose();animItems.splice(k,1)}}
  spawnPts=spawnPts.filter(p=>rdIn(p[0],p[2],1,R));
  RD.go=false;RD.offer=null;RD.ch=rdMaxCh();RD.sky={t:0,at:null,armed:false};RD.cd=RD.dashT=RD.inv=RD.parryT=RD.parryCd=RD.blockT=0;RD.dashEnd=false;RD.stock=null;RD.shield=30*rdN('plate');
  P.p=[R.start[0],.06,R.start[1]];RD.safe=P.p.slice();P.v=[0,0,0];P.yaw=0;P.pitch=0;P.wr=null;P.slide=0;P.prot=1;panel('');
}
// from: the node you left by a door, or 'secret' on the way back from the trap stage.
function rdRoom(i,from){
  const s=RD.seq[i];RD.mod=null;RD.room=i;RD.bi=(i/RD_PER)|0;rdDepthSet(s);rdShrineBiome();RD.mod=s.mod||null;rdLoad(rdMap(s.m));
  const fight=!s.done&&(s.k==='fight'||s.k==='boss'),first=!s.seen;s.seen=true;
  RD.wave=0;RD.wait=s.k==='boss'?2:1.5;RD.phase=fight?'fight':'doors';rdSecretPlace(i);rdOmenHud();
  if(!fight&&from!==undefined)rdArrive(from); // a fight starts at its own start spot, clear of the spawns
  if(s.boss==='warden')rdArena();
  rdExplorePlace(s);rdShrinePlace(s);rdFeatherPlace(s);rdEventPlace(s);
  if(s.k==='hub'||s.k==='vault'||s.done)rdExits();
  if(s.k==='market'){rdStall();
    // A free relic or heal the first time, as before. Omens are offered twice a run: after the first fight and at the first market.
    if(!s.done){if(first&&!RD.omenShop){RD.omenShop=true;rdOfferOmens()}else rdDoors()}}
  const name=RDMAPS[s.m][0],mod=RD.mod?' · '+RD_MODS[RD.mod]:'';
  banner(s.k==='hub'&&rdFeathers()?`${name} · ${rdFeatherText()}`:s.k==='hub'||s.k==='vault'?name:`Room ${RD.depth+1} of ${RD_DEPTHS} · ${s.k==='market'?'Market':name}${mod}`);
  if(s.d!==undefined)rdOrbPlace(s);
}
// A floor spot in the room's outline, clear of geometry, on the same nav area as the player and near enough to be found soon.
function rdSpot(fly){
  const y=fly?3.5:.06;NAV=NAVS[0];const me=navNear(P.p[0],P.p[2],0,P.p[1]),comp=me>=0?NAV.comp[me]:0;
  for(let k=0;k<400;k++){const x=(RD.rng()*2-1)*HALF,z=(RD.rng()*2-1)*HALF,d=hyp(x-P.p[0],z-P.p[2]);
    if(d<13||d>(k<250?36:100)||!rdIn(x,z,1.5)||hitsAt(.8,2.6,x,y,z)||k<300&&bots.some(b=>b.alive&&hyp(x-b.p[0],z-b.p[2])<3))continue;
    const n=navNear(x,z,0,0);if(n<0||NAV.nY[n]>.3||comp&&NAV.comp[n]!==comp)continue;
    return [x,y,z]}
  const [sx,sz]=rdRoomNow().stall;return [sx,y,sz]; // the player is somewhere with no floor path
}
function rdEnemy(type){
  const E=RD_FOE[type],p=rdSpot(E.fly),elite=rdEliteRoll(),name=elite?`★ ${RD_TRAITS[elite]} ${E.n.split(' ').pop()}`:E.n; // short: a name tag holds about 17 letters
  const hp=E.hp*(1+.15*(RD.depth%4))*(1+.35*RD.bi)*(RD.om.swarm?.5:1)*(elite?2:1),sc=E.sc*(elite?1.25:1);
  const sk=SHOOTERS.find(s=>s.b===E.body)||SHOOTERS[0],mesh=E.build?E.build():makeHuman(sk,false,1,{kind:E.gear,rank:''});const tag=nameTag(name,TEAMC[1]);if(E.fly||E.build)tag.position.y=E.tagY||2.2;if(!E.bare||elite)mesh.add(tag);
  let shield=null;
  if(type==='charger'){shield=new THREE.Mesh(new THREE.BoxGeometry(1,1.35,.1),RD_SHIELD);shield.position.set(0,1,-.6);mesh.add(shield);
    for(const s of [-1,1]){const h=new THREE.Mesh(new THREE.ConeGeometry(.08,.4,6),RD_SHIELD);h.position.set(s*.22,2.15,0);h.rotation.z=-s*.5;mesh.add(h)}}
  else if(type==='grunt'){const o=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),RD_ORB);o.position.set(0,2.35,0);mesh.add(o)}
  else if(type==='lobber'){const o=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.9,8),RD_SHIELD);o.position.set(0,1.75,.34);o.rotation.x=.45;mesh.add(o)}
  const extra={};if(E.dress)shield=E.dress(mesh,extra)||shield;
  const glow=new THREE.Sprite(RD_GLOW);glow.position.set(0,E.fly?.8:1.3,E.fly?-.65:E.build?-.9:-.35);glow.scale.setScalar(2.4);glow.visible=false;mesh.add(glow);
  const b=rdFoe(type,name,E.kind,sk,mesh,p,hp,sc,{glow,shield,ai:E.ai,elite,...extra});
  if(elite==='brutal')b.rd.dmg*=1.5;
  mesh.scale.setScalar(sc);botSize(b);b.r=Math.min(b.r,.44); // the path grid allows .45, a wider body wedges on corners
  animateHuman(mesh,{reset:true},0);
  burst([p[0],p[1]+1.2,p[2]],0xff4a12,14,5,.5);
  return b;
}
// The bot record every descent enemy and the boss share.
function rdFoe(type,name,kind,sk,mesh,p,hp,sc,rd){
  const ghost=new THREE.Object3D();ghost.visible=false;
  const yaw=Math.atan2(-(P.p[0]-p[0]),-(P.p[2]-p[2]));
  const b={i:bots.length,team:1,kind,sk,tit:null,drop:null,ab:{},abT:0,meter:0,phT:0,stimT:0,shT:0,blind:0,ride:0,steal:0,bp:0,silT:0,slowT:0,susT:0,tpCD:0,name,col:TEAMC[1],mesh,ghost,glint:null,
    p,v:[0,0,0],r:.4,h:1.95,sc,ground:false,hp,hpMax:hp,alive:true,noResp:1,respawnT:0,dyingT:0,kills:0,deaths:0,target:null,react:0,fireT:0,burst:0,scanT:0,strafe:RD.rng()<.5?-1:1,strafeT:0,goal:null,path:null,pi:0,wpT:0,wpD:1e9,
    stuck:0,jumpCD:0,yaw,yawT:yaw,walk:0,revealT:0,fireMark:0,stun:0,recoilT:0,flinchT:0,hitFx:0,hitFz:1,deathVar:0,deathFx:0,deathFz:1,slideT:0,cash:0,vest:false,
    rd:{type,block:0,cd:1+RD.rng()*1.2,rest:0,tell:0,burst:0,shotT:0,lunge:0,rec:0,stag:0,hit:false,dir:[0,0],dmg:(1+.12*(RD.depth%4))*(1+.25*RD.bi),strip:0,shcd:0,fimm:0,dizzyCd:0,zcd:0,tick:.5,...rd}};
  const hard=rdRiskMult();b.hp=b.hpMax=Math.round(b.hp*hard);b.rd.dmg*=hard; // shrine risk
  mesh.position.set(p[0],p[1],p[2]);mesh.rotation.y=yaw;scene.add(mesh);bots.push(b);
  return b;
}

/* enemies */
function rdChime(){tone(1560,1560,.2,.12,'sine');tone(2340,2340,.34,.07,'sine')}
function rdTurn(b,want,rate,dt){let d=want-b.yaw;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;b.yaw+=clamp(d,-rate*dt,rate*dt)}
function rdBot(b,dt){
  const E=b.rd;
  if(!b.alive){rdDead(b,dt);if(b.dyingT>0){b.dyingT-=dt;animateHuman(b.mesh,{dead:true,deathP:clamp(1-b.dyingT/.5,0,1),deathVar:b.deathVar,deathFx:b.deathFx,deathFz:b.deathFz},dt);if(b.dyingT<=0)b.mesh.visible=false}return}
  b.stun-=dt;b.slowT-=dt;if(b.slowT<=0)b.slowS=0;b.susT=Math.max(0,(b.susT||0)-dt);b.jumpCD-=dt;E.stag-=dt;
  b.recoilT=Math.max(0,b.recoilT-dt*5.5);b.flinchT=Math.max(0,b.flinchT-dt*4.5);
  rdStatus(b,dt);if(!b.alive)return;
  if(E.turn>0&&b.stun<=0){rdTurnedAI(b,dt);return}
  rdRetaliate(b,dt);
  if(E.ai){E.ai(b,dt);return}
  const live=state==='play'&&P.inMatch&&!P.dead,dx=P.p[0]-b.p[0],dz=P.p[2]-b.p[2],dy=P.p[1]-b.p[1],d=hyp(dx,dz)||.01,face=Math.atan2(-dx,-dz);
  const see=live&&los(botEye(b),[P.p[0],P.p[1]+1.2,P.p[2]]),busy=b.stun>0||b.susT>0;
  let wx=0,wz=0;
  if(busy){E.tell=E.burst=E.lunge=0}
  // Straight at the player only over walkable ground: a pit rim or a ledge means taking the path.
  const walk=()=>{NAV=NAVS[0];E.block-=dt;if(see&&!(E.block>0)&&navClear(b.p,P.p)){b.path=null;return [dx/d,dz/d]}
    if(!b.goal||hyp(b.goal[0]-P.p[0],b.goal[2]-P.p[2])>4){b.goal=P.p.slice();b.path=null}
    return followPath(b,dt)};
  const adt=dt*rdAtk(b); // Sluggish venom slows attacks
  if(live&&!busy){
    if(E.type==='grunt'){
      rdTurn(b,face,7,dt);
      if(E.tell>0){E.tell-=adt;if(E.tell<=0){E.burst=3;E.shotT=0}}
      else if(E.burst>0){E.shotT-=adt;if(E.shotT<=0){rdBolt(b);E.burst--;E.shotT=.16;if(!E.burst){E.cd=1.6+RD.rng()*.9;E.rest=1.5}}}
      else{E.cd-=adt;E.rest-=adt;
        if(E.cd<=0&&see&&d<34){E.tell=.6;rdChime()}
        // Holds still after a burst, so a bolt parried straight back can land.
        b.strafeT-=dt;if(b.strafeT<=0){b.strafe=-b.strafe;b.strafeT=.8+RD.rng()*1.2}
        if(E.rest>0){}else if(!see||d>18)[wx,wz]=walk();else{const f=d<9?-1:0;wx=dx/d*f-dz/d*b.strafe*.8;wz=dz/d*f+dx/d*b.strafe*.8}}
    }else{
      if(E.lunge>0){E.lunge-=dt;if(E.lunge<=0)rdLungeEnd(E)}
      else if(E.rec>0)E.rec-=adt;
      else if(E.tell>0){rdTurn(b,face,4,dt);E.tell-=adt;
        if(E.tell<=0){E.lunge=.55;E.hit=false;E.dir=[-Math.sin(b.yaw),-Math.cos(b.yaw)];b.v[1]=2;noise(.4,500,.6,.4)}}
      else{rdTurn(b,face,2.4,dt);E.cd-=adt;
        if(E.cd<=0&&see&&d<10&&Math.abs(dy)<2){E.tell=.6;rdChime()}
        else if(d>2.2||!see||Math.abs(dy)>1.2)[wx,wz]=walk()}
    }
    if(!see&&(wx||wz))rdTurn(b,Math.atan2(-wx,-wz),7,dt);
    for(const o of bots)if(o!==b&&o.alive){const ox=b.p[0]-o.p[0],oz=b.p[2]-o.p[2],od=hyp(ox,oz);if((wx||wz)&&od<1.8&&od>.01){wx+=ox/od;wz+=oz/od}}
  }
  const wl=hyp(wx,wz);if(wl>1){wx/=wl;wz/=wl}
  const sp=E.stag>0?0:RD_FOE[E.type].spd*rdEspd(E)*(b.slowT>0?1-(b.slowS||.45):1);
  if(E.lunge>0){b.v[0]=E.dir[0]*17;b.v[2]=E.dir[1]*17}
  else if(b.susT>0){b.v[0]=0;b.v[2]=0}
  else if(b.ground&&b.stun<=0){b.v[0]+=(wx*sp-b.v[0])*Math.min(1,dt*8);b.v[2]+=(wz*sp-b.v[2])*Math.min(1,dt*8)}
  b.v[1]-=GRAV*dt;
  const r=moveEntity(b,dt);
  // Clipped a corner on the straight line: take the path for a while instead of hopping against it.
  if((r.hx||r.hz)&&E.lunge<=0)E.block=1.2;
  if(r.hx||r.hz){if(E.lunge>0)rdLungeEnd(E);else if((wx||wz)&&b.ground&&b.jumpCD<=0){b.v[1]=9;b.jumpCD=.5}}
  if(E.lunge>0&&live){
    const lx=P.p[0]-b.p[0],lz=P.p[2]-b.p[2],ld=hyp(lx,lz),near=Math.abs(P.p[1]-b.p[1])<2;
    if(!E.hit&&near&&RD.parryT>0&&ld<2.6)rdStagger(b);
    else if(!E.hit&&near&&ld<1.5&&RD.inv<=0){E.hit=true;damagePlayer(26*E.dmg,b);P.v[0]+=E.dir[0]*12;P.v[2]+=E.dir[1]*12;P.v[1]+=4;P.shake=.5;rdLungeEnd(E)}
  }
  const gold=E.tell>0||E.lunge>0;E.glow.visible=gold;if(E.shield){E.shield.material=gold?RD_SHIELDG:RD_SHIELD;E.shield.visible=!(E.stag>0||E.strip>0)}
  b.fireMark=1;b.yawT=b.yaw;
  b.mesh.position.set(b.p[0],b.p[1],b.p[2]);b.mesh.rotation.y=b.yaw;
  const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
  animateHuman(b.mesh,{spd:hyp(b.v[0],b.v[2]),fwd:b.v[0]*-sy+b.v[2]*-cy,right:b.v[0]*cy-b.v[2]*sy,ground:b.ground,vy:b.v[1],aim:see?Math.atan2(dy-.4,d):0,recoil:b.recoilT,flinch:b.flinchT,flinchX:b.hitFx,flinchZ:b.hitFz,stun:busy,dist:d},dt);
}
// A lunge that ran out, hit a wall or landed leaves the Charger open for a moment.
function rdLungeEnd(E){E.lunge=0;E.rec=.8;E.cd=2.2}
function rdBolt(b,y){
  const o=[b.p[0]-Math.sin(b.yaw)*.7,y??b.p[1]+1.45,b.p[2]-Math.cos(b.yaw)*.7],q=[P.p[0]-o[0],P.p[1]+1.1-o[1],P.p[2]-o[2]],L=hyp(...q)||1;
  launch('rbolt',b,o,q.map(v=>v/L),{dmg:10*b.rd.dmg,t:40,name:'Rift bolt'});b.recoilT=1;tone(520,240,.14,.12,'sawtooth');
}
// Damage to a descent enemy: the Charger's shield stops frontal gunfire, its back and a stagger are weak.
function rdHurt(b,dmg,att,wname,tag,head){
  if(b.phT>0)return 0; // under the bog
  if(att!=='p')return b.boss?Math.max(0,Math.min(dmg,b.hp-rdFloor(b))):dmg; // a turned enemy can't skip a phase either
  if(rdEventBlocks(tag,wname))return 0;
  const hit=rdHit(b,dmg,wname,tag,head);dmg=hit.dmg*rdTaken(b);
  if(RD.om.glass&&wname!=='Paint burst')dmg*=1.6; // here so every source gets it; paint is a share of health
  if(RD.pearl.heart&&wname!=='Paint burst')dmg*=2;
  if(wname!=='Paint burst')dmg=rdRelicDmg(dmg);
  if(tag!=='auto')rdLeech();
  dmg=b.boss?rdBossHurt(b,dmg,wname,tag,hit.kind):rdArmor(b,rdShielded(b,dmg,wname,tag),hit.kind);
  if(b.rd.cut&&!b.boss)dmg=b.rd.cut(b,dmg); // the Rival's guard and plating
  if(RD.t<b.rd.nullT&&wname!=='Paint burst')dmg*=RD_NULLCUT; // under a Null Jammer's shield
  if(hit.zap&&dmg>0)rdZap(b,hit.zap);
  return dmg;
}
function rdShielded(b,dmg,wname,tag){
  const ice=b.rd.type==='bulwark';
  if(b.rd.type!=='charger'&&!ice||wname==='Paint burst')return dmg;
  const dx=b.p[0]-P.p[0],dz=b.p[2]-P.p[2],front=(Math.sin(b.yaw)*dx+Math.cos(b.yaw)*dz)/(hyp(dx,dz)||1);
  const melee=tag==='melee'||tag==='back',gun=!melee&&WEAP.some(w=>!w.melee&&w.name===wname),stag=b.rd.stag>0;
  if(gun&&!stag&&!(b.rd.strip>0)&&front>.35){if(ice){if(tag!=='auto')rdGuard(b,dmg,wname);return 0}if(tag!=='auto'){tone(700,500,.05,.07,'triangle');burst([b.p[0]-Math.sin(b.yaw)*.8,b.p[1]+1.3,b.p[2]-Math.cos(b.yaw)*.8],0xdfe8ee,4,4,.2)}return 0}
  // Melee cracks the ice from the front too.
  if(ice&&melee&&!(b.rd.strip>0))rdGuard(b,dmg,wname);
  return dmg*(front<-.35&&!melee?2:stag?1.5:1);
}

/* parry */
function rdParry(idx){
  if(!P.inMatch||P.dead||RD.parryCd>0)return;
  const tight=rdCursed('hands')?.65:1;RD.parryT=.18*tight;RD.parryCd=.18+.55;
  if(!RD.mel&&(MELEES[idx!==undefined?idx:S.melee|0]||MELEES[0]).parry)RD.blockT=.24*tight;
  rdRecall();
}
function rdParried(){
  RD.parryCd=.15;tone(1800,2700,.12,.18,'square');tone(900,900,.2,.1,'triangle');P.shake=Math.max(P.shake,.2);
  if(rdN('buckle')){RD.ch=Math.min(rdMaxCh(),RD.ch+1);RD.buff=4}
}
function rdStagger(b){
  const E=b.rd;rdLungeEnd(E);E.rec=0;E.stag=2;b.stun=2;b.v=[-E.dir[0]*6,3,-E.dir[1]*6];
  P.hp=Math.min(P.maxHp,P.hp+8);burst([b.p[0],b.p[1]+1.4,b.p[2]],0xffffff,12,6,.4);banner('Staggered');rdParried();
}
// Called for each enemy bolt before it moves. A parried one heads for whatever the crosshair is on.
function rdDeflect(q,dt){
  if(RD.parryT<=0||P.dead||!P.inMatch||!segSphere(q.p,q.p.map((v,a)=>v+q.v[a]*dt),[P.p[0],P.p[1]+1.2,P.p[2]],2.2))return;
  const o=eyePos(),d=viewDir(),w=rayWorld(o,d,90);let best=w?w.t:90;
  for(const b of bots){if(!b.alive)continue;for(const box of [bodyBox(b),headBox(b)]){const t=rayBox(o,d,box,best);if(t>=0)best=t}}
  const v=[0,1,2].map(a=>o[a]+d[a]*best-q.p[a]),L=hyp(...v)||1,sp=q.Q.sp*1.8;
  scene.remove(q.m);freeGeo(q.m);q.m=makeProjMesh('rbolt2');scene.add(q.m);
  q.type='rbolt2';q.Q=PROJ.rbolt2;q.ric=0;q.own='p';q.t=0;q.v=v.map(x=>x/L*sp);q.w={dmg:q.w.dmg*2.5,head:1,name:'Parried bolt'};
  RD.ch=Math.min(rdMaxCh(),RD.ch+1);burst(q.p,0x5ff2ff,8,5,.3);rdParried();
}

/* dash */
function rdDash(){
  if(state!=='play'||!P.inMatch||P.dead||RD.ch<=0&&!rdTide()||RD.dashT>0||P.susT>0)return;
  const f=moveWish();let dx=f[0],dz=f[1],L=hyp(dx,dz);if(!L){dx=-Math.sin(P.yaw);dz=-Math.cos(P.yaw);L=1}
  RD.dir=[dx/L,dz/L];if(rdTide())P.hp=Math.max(5,P.hp-5);else{RD.ch--;if(RD.cd<=0)RD.cd=2.6}RD.dashT=.24;RD.inv=.22;RD.lance=.9;releaseGrapple();P.wr=null;P.slide=0;SFX.wall();
  const n=rdN('anklet');
  if(n){const g=new THREE.Mesh(new THREE.OctahedronGeometry(.28),new THREE.MeshBasicMaterial({color:0xb27bff}));g.position.set(P.p[0],P.p[1]+.8,P.p[2]);scene.add(g);RD.sparks.push({g,p:[P.p[0],P.p[1],P.p[2]],t:.5,n})}
}
// Player timers, from updatePlayer.
function rdTimers(dt){
  RD.inv-=dt;RD.lance-=dt;RD.rush-=dt;RD.leech-=dt;RD.ledgerCd-=dt;RD.parryT-=dt;RD.parryCd-=dt;RD.blockT-=dt;RD.buff-=dt;rdTonicTick(dt);
  const max=rdMaxCh();if(RD.ch>=max)RD.cd=0;else{if(RD.cd<=0)RD.cd=2.6;RD.cd-=dt;if(RD.cd<=0){RD.ch++;RD.cd=RD.ch<max?2.6:0}}
  const n=rdN('buckle');P.dmgMul=n&&RD.buff>0?1.35+.15*(n-1):1;
}
// Overrides velocity while dashing, just before the player moves. No camera roll.
function rdMove(dt){
  if(RD.dashT>0){P.v[0]=RD.dir[0]*22;P.v[2]=RD.dir[1]*22;RD.dashT-=dt;RD.dashEnd=true}
  else if(RD.dashEnd){RD.dashEnd=false;const s=hyp(P.v[0],P.v[2]);const c=9.2*rdSpeed();if(s>c){P.v[0]*=c/s;P.v[2]*=c/s}}
}
// Takes the ability keys: Shift dashes, V drinks the tonic, grapple and grenade pass through, everything else is off.
function rdKey(k){if(!rdOn())return false;if(k==='stim')rdDash();else if(k==='titan')rdTonic();return k!=='grapple'&&k!=='smoke'}

/* relics */
function rdArea(p,r,dmg,label,col){
  spawnShockRing(p,col,r,.4);burst(p,col,14,7,.4);SFX.boomlet();
  for(const b of foesOf('p'))if(bdist(b,p)<r&&los([p[0],p[1]+1,p[2]],tCenter({kind:'b',ref:b})))damageBot(b,dmg,'p',false,label,'burst');
}
function rdReload(){const n=rdN('coil');if(n)rdArea([P.p[0],P.p[1]+.2,P.p[2]],6,45*n,'Recoil Coil',0x7fe8ff)}
// Damage multiplier for the shot just taken from the magazine.
function rdMetro(w){const n=rdN('metro');if(!n||!w.mag&&!w.energy)return 1;const k=w.energy?(P.metroN=(P.metroN|0)+1):w.mag-P.ammo[P.wi]; // heat guns have no round count
  return k>0&&k%4===0?1+.7*n:1}
function rdOffer(key='relic:'){
  const rand=rdGen(key+RD.room),pool=RD_RELICS.slice();RD.offer=[0,1,2].map(()=>pool.splice((rand()*pool.length)|0,1)[0]);RD.phase='pick';
  // One of the three is a venom or a burst when the run can use one.
  const more=rdExtras();if(more.length)RD.offer[(rand()*3)|0]=more[(rand()*more.length)|0];RD.picks=RD.om.swarm?2:1;rdRelicPanel();
}
function rdRelicPanel(){
  panel(`<h4 class="phead">${RD.picks>1?'Pick two relics':'Pick a relic'}</h4>`+RD.offer.map((r,i)=>`<div class="prow"><kbd>${i+1}</kbd>${uiIcon(r.ic,'pic')}<span><b>${r.n}${RD.om.blood&&!r.take?' ×2':''}</b><small>${r.d}${rdN(r.id)?` · have ${rdN(r.id)}`:''}</small></span></div>`).join(''));
}
// Number keys while a panel is open. Returns true when the key was used.
function rdPick(n){
  if(!rdOn()||!RD.offer||P.dead||!P.inMatch)return false;
  if(RD.offer[0].ev){rdEventPick(n);return true}
  if(RD.offer[0].om){rdPickOmen(n);return true}
  if(RD.offer[0].deal){rdShrinePick(n);return true}
  if(RD.offer[0].shop){rdBuy(n);return true}
  if(RD.offer[0].arm){rdPickArm(n);return true}
  if(RD.offer[0].strain){rdPickStrain(n);return true}
  const r=RD.offer[n];if(!r)return true;
  if(r.take)r.take();else rdGive(r.id,1);banner(r.n);tone(500,1000,.2,.14,'triangle');
  if(--RD.picks>0){RD.offer=RD.offer.filter(o=>o!==r);rdRelicPanel()}else{RD.offer=null;panel('');if(RD.side){RD.side=false;RD.phase='doors'}else RD.go=true} // an event's reward leaves the room as it was
  return true;
}

/* doors and room flow */
const rdHealAmt=()=>RD.om.blood?80:40;
// info is [sign, color] for a way out; rewards name their own.
function rdDoor([x,z,turn],kind,info,to){
  const [text,col]=info||{relic:['RELIC',0xb27bff],heal:[`HEAL ${rdHealAmt()} HP`,0x46d07a],weapon:['WEAPON',0x4a86ff],trap:['SECRET',0xff6ad5]}[kind];
  const g=new THREE.Group(),frame=new THREE.MeshLambertMaterial({color:0x2a2422,emissive:0x1a0806});
  for(const s of [-1,1])bx(g,.45,3.6,.6,s*1.55,1.8,0,frame);bx(g,3.55,.45,.6,0,3.8,0,frame);
  bx(g,2.65,3.55,.08,0,1.8,0,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4,depthWrite:false}));
  const tag=nameTag(text,col);tag.position.y=4.5;tag.scale.set(3.6,.9,1);g.add(tag);
  g.position.set(x,0,z);g.rotation.y=turn;scene.add(g);RD.doors.push({g,x,z,kind,to,armed:false}); // armed once you have been clear of it
}
// The reward for a fight, or the market's free one. A fight always offers a weapon against a relic or a heal; the market sells weapons itself.
function rdDoors(){rdDoorsFree();const rand=rdGen('doors:'+RD.room),fight=RD.seq[RD.room].k==='fight',k=fight?['weapon',rand()<.5?'relic':'heal']:['relic','heal'];if(rand()<.5)k.reverse();const d=rdRoomNow().doors;rdDoor(d[0],k[0]);rdDoor(d[1],k[1]);rdSecretDoor()}
function rdCleared(){
  clearProjs();P.hp=Math.min(P.maxHp,P.hp+(P.maxHp-P.hp)*.15);
  const mod=RD.seq[RD.room].k==='boss'?rdModGrant(RD.seq[RD.room].boss):'',split=RD.sr&&RD.seq[RD.room].k==='boss'?rdSpeedSplit():'';
  if(RD.room===RD.seq.length-1){
    if(!rdFinaleOffer()){rdRunWon(1.6,'Rift cleared');return}
    // patched up for what is left. A speedrun's clock runs on to the Echo.
    P.hp=Math.min(P.maxHp,P.hp+(P.maxHp-P.hp)*.6);RD.tonic=Math.max(RD.tonic,RD_TONICS);
    banner(`${RD.doors.length>1?'Two ways · the Echo ends the run':'A way has opened'}${mod?` · ${mod} unlocked`:''}${split}`);return}
  if(RD.seq[RD.room].k==='boss'){ // on to the next biome, patched up
    P.hp=Math.min(P.maxHp,P.hp+(P.maxHp-P.hp)*.6);RD.tonic=RD_TONICS;rdOffer();banner(`${RD_BIOMES[RD.seq[RD.room].bio].n} cleared · tonic refilled${mod?` · ${mod} unlocked`:''}${split}`)}
  else{if(RD.seq[RD.room].keyed)rdKeyDrop(); // a safety net: the Keybearer's death has normally done this
    if(RD.depth===0)rdOfferOmens();else{RD.phase='doors';rdDoors();banner('Room clear · pick a reward')}}
  tone(400,900,.3,.14,'triangle');
  if(RD.om.elite)rdRare('Rare relic');
  rdShrineCleared();
}
/* what can follow the last boss: {id,sign,col,ready(),enter()}. Each one ready is a door. The Echo is always ready and ends the run, so there is no door out. */
const RD_FINALES=[];
// True when a door was put up. Also call it after a finale is beaten, for the next one. The room needs `exits`.
function rdFinaleOffer(){
  const list=RD_FINALES.filter(f=>!RD.finales[f.id]&&f.ready());if(!list.length)return false;
  rdDoorsFree();RD.phase='doors';const spots=rdRoomNow().exits;list.slice(0,spots.length).forEach((f,i)=>rdDoor(spots[i],'finale',[f.sign,f.col],f));return true;
}
function rdRunWon(t,msg){rdDoorsFree();RD.phase='done';P.result='win';P.endT=t;rdSettle(true);banner(msg)}
// Past every floor rectangle, so on or beyond a wall. Pits are inside the rectangles.
const rdOutside=p=>!rdRoomNow().floor.some(([a,b,c,d])=>p[0]>=a&&p[0]<=b&&p[2]>=c&&p[2]<=d);
// Room flow, from updateModes.
function rdTick(dt){
  if(RD.sr&&rdSpeedTick(dt))return;
  if(!RD.on||P.dead||P.endT>0)return;RD.t+=dt;
  // Over the edge is the moat: it costs health and puts you back where you last stood.
  // Low gravity can carry a double jump over a wall: anything outside the outline goes back, like a fall into the moat.
  // The secret stage has its own falls and checkpoints.
  if(!RD.trap&&P.ground&&P.p[1]>-.5&&rdIn(P.p[0],P.p[2],.6))RD.safe=P.p.slice();
  else if(!RD.trap&&(P.p[1]<-2||rdOutside(P.p))){releaseGrapple();P.p=RD.safe.slice();P.p[1]+=.06;P.v=[0,0,0];damagePlayer(15,null)}
  for(const b of bots)if(b.rd&&b.alive&&!b.boss&&(b.p[1]<-2||rdOutside(b.p))){b.p=rdSpot(RD_FOE[b.rd.type]&&RD_FOE[b.rd.type].fly);b.v=[0,0,0]}
  for(let i=RD.sparks.length-1;i>=0;i--){const s=RD.sparks[i];s.t-=dt;s.g.rotation.y+=dt*9;if(s.t<=0){scene.remove(s.g);freeGeo(s.g);RD.sparks.splice(i,1);rdArea(s.p,3.5,65*s.n,'Phase Anklet',0xb27bff)}}
  // Clones and pylons come back within a room, so dead ones are cleared away.
  for(let i=bots.length-1;i>=0;i--){const b=bots[i];if(b.rd&&b.rd.prop&&!b.alive&&b.dyingT<=0){scene.remove(b.mesh);freeGeo(b.mesh);bots.splice(i,1)}}
  if(RD.go){rdOnward();return}
  if(RD.trap){rdArmsTick(dt);rdStatusTick(dt);rdOmenTick(dt);rdTrapTick(dt);return}
  rdHazards(dt);rdRelicTick();rdSecretTick(dt);rdArmsTick(dt);rdStatusTick(dt);rdOmenTick(dt);rdOrbTick(dt);rdExploreTick(dt);rdShrineTick();rdFeatherTick(dt);rdNestTick(dt);rdEchoTick(dt);rdEventTick(dt);rdTeachTick(dt);rdShellTick();const s=RD.seq[RD.room];if(s.k==='boss')rdArenaTick(dt);
  if(RD.phase==='fight'){
    rdFeed();
    if(RD.queue.length||bots.some(b=>b.rd&&(b.alive||b.dyingT>0)))return;
    RD.wait-=dt;if(RD.wait>0)return;
    const w=s.k==='boss'?(RD.wave<(RD.om.crown?3:1)?[]:null):RD_BIOMES[s.bio].waves[s.w][RD.wave];
    if(!w){rdCleared();return}
    rdFreeFoes();if(s.k==='boss'){const b=RD_BOSSES[s.boss]();if(RD.om.crown)rdCrown(b)}else{rdWave(w);if(s.keyed&&RD.wave===1)rdKeybearer()}RD.wave++;RD.wait=1.5;
  }else if(RD.phase==='doors'){
    const door=RD.doors.find(o=>{const d=hyp(P.p[0]-o.x,P.p[2]-o.z);if(d>2.4)o.armed=true;return o.armed&&d<1.5&&P.p[1]<2});if(!door)return;
    if(RD.ev&&RD.ev.live&&(door.kind==='relic'||door.kind==='weapon'||door.kind==='heal'))return; // taken after the event's fight
    if(door.kind==='go')rdGo(door);
    else if(door.kind==='trap')rdTrapEnter();
    else if(door.kind==='finale'){RD.finales[door.to.id]=true;door.to.enter()}
    else{rdDoorsFree();if(door.kind==='relic')rdOffer();else if(door.kind==='weapon')rdOfferArms();else{P.hp=Math.min(P.maxHp,P.hp+rdHealAmt());tone(600,900,.15,.12,'sine');RD.go=true}}
  }
}
// Every frame: gold arrows toward off-screen attackers, and a low-health tint since health never regenerates.
function rdHud(){
  if(!RD.on)return;
  camera.updateMatrixWorld();const v=new V3();let n=0;
  for(const b of bots){if(!b.rd||!b.alive||!(b.rd.tell>0||b.rd.lunge>0))continue;
    v.set(b.p[0],b.p[1]+1.2,b.p[2]).applyMatrix4(camera.matrixWorldInverse);const front=v.z<0,x=v.x,y=v.y;v.applyMatrix4(camera.projectionMatrix);
    if(front&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95)continue;
    let a=Math.atan2(x,y);if(!front&&Math.hypot(x,y)<.5)a=Math.PI;
    const el=rdArrows.children[n++]||rdArrows.appendChild(document.createElement('i'));el.style.display='block';el.style.transform=`rotate(${a}rad)`}
  for(let i=n;i<rdArrows.children.length;i++)rdArrows.children[i].style.display='none';
  rdBossHud();rdPurseHud();
  if(!P.dead&&perf()-P.lastHurt>.5)$('hurt').style.opacity=clamp(.55-P.hp/P.maxHp,0,.4);
}
