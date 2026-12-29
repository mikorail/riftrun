/* ---------- Rift Descent biome Neon: theme, cover, three rooms, the arena, hub and vault. Enemies and the Signal Tyrant: descent-tyrant.js ---------- */
// No yellow or orange anywhere in here: gold means parry.
THEMES.rdneon={sky:[0x07061a,0x3b2a6e,0x0c0818],fog:0x2a2150,fogN:65,fogF:245,ground:0x565078,pal:[0x645e8c,0x2e2a4a,0x7d77a8,0x9f99c8,0xff2bd6,0x22e6ff,0x4a4470],hemi:[0xc8c0ff,0x2a1e44,.85],sun:[0xd8d0ff,.7],grav:1,surf:{floor:'asphalt',wall:'metal',cover:'metal'}};
const RD_PINK=0xff2bd6,RD_CYAN=0x22e6ff;
const rdTube=(x,y,z,t,w,h,d,lx,ly,lz,col)=>_pbox(x,y,z,t,w,h,d,lx,ly,lz,col,'',0,0,0,true,false); // a lit strip
RD_BIO.neon={moat:_rdm(0x0b0822),hot:_rdm(RD_PINK),crust:_rdm(0x1c1840),
  wall(x,y,z,t,h){
    const v=Math.abs(x*7+z*3)%5,c=v%2?RD_PINK:RD_CYAN;
    if(v<2)prop.neonSign(x,2.4+v*2.6,z,t,[0,1,3][Math.abs(x+z)%3],1.8,1.1);
    else{for(const s of [-.5,.5])rdTube(x,0,z,t,.09,2+v,.05,s,h-1.6-v/2,.05,c);rdTube(x,0,z,t,1.4,.09,.05,0,1.1,.05,c)}
  },
  far(x,z,h){const k=1.5+h%2.5;_pbox(x,-8,z,h,k,h*1.2,k,0,h*.6,0,0x1d1940,'',0,0,0,false,false);for(let y=3;y<h*1.1;y+=2.4)rdTube(x,-8,z,h,k+.06,.14,k+.06,0,y,0,(y+h|0)%3?0x3a7fb0:0x8a3a9a)},
  near(x,z,h){_pbox(x,-8,z,h,3.4,h,3.4,0,h/2,0,0x252048,'metal',0,0,0,false,false);for(const s of [-1,1])rdTube(x,-8,z,h,.16,h*.8,.16,s*1.72,h*.5,1.72,s>0?RD_PINK:RD_CYAN);
    _pcyl(x,-8,z,0,.12,.18,9,6,0,h+4.5,0,0x3c3766,'metal',0,0,0,false,false);rdTube(x,-8,z,h,2.2,.14,.14,0,h+6.5,0,RD_CYAN)},
  cover:[
    // vending machine, holo pylon, crates, server rack, planter rail, lamp post
    [1.4,2.6,1.1,(x,z,t,rand)=>{const c=rand()<.5?RD_PINK:RD_CYAN;_pbox(x,0,z,t,1.4,2.6,1,0,1.3,0,0x3a3468,'metal');rdTube(x,0,z,t,1,1.3,.04,0,1.6,.52,c);rdTube(x,0,z,t,1.45,.1,1.05,0,2.66,0,c)}],
    [1.8,1.8,1.8,(x,z,t,rand)=>{prop.hologram(x,0,z,rand()<.5?RD_PINK:RD_CYAN,3.4)}],
    [1.8,1.6,1.8,(x,z,t,rand)=>{rdProp('crate',1,x,0,z,t,1.6,rand()<.5?0x4c4488:0x2f6478);rdTube(x,0,z,t,1.66,.07,1.66,0,1.63,0,RD_CYAN)}],
    [3,1.1,.9,(x,z,t,rand)=>{_pbox(x,0,z,t,3,1.1,.85,0,.55,0,0x2c2850,'metal');for(let i=-2;i<=2;i++)rdTube(x,0,z,t,.34,.06,.02,i*.55,.55+rand()*.4,.44,i%2?RD_PINK:RD_CYAN)}],
    [2.6,1,1,(x,z,t,rand)=>{_pbox(x,0,z,t,2.6,.8,1,0,.4,0,0x6a649a,'concrete');rdTube(x,0,z,t,2.62,.12,.1,0,.68,.5,RD_PINK);for(const s of [-.8,0,.8])_psph(x,0,z,t,.34,1,.9,1,6,s,1,0,0x2a7a78,'grass')}],
    [1,4,1,(x,z,t,rand)=>{_pcyl(x,0,z,t,.1,.22,3.6,7,0,1.8,0,0x3c3766,'metal');rdTube(x,0,z,t,1.3,.14,.3,0,3.66,0,RD_CYAN);_pbox(x,0,z,t,.6,.9,.5,0,.45,0,0x2c2850,'metal')}]],
  litter(v,x,z,a,k,rand){
    if(v===0)rdProp('pallet',k+.4,x,0,z,a);else if(v===1){_pbox(x,0,z,a,k,k*.5,k*.8,0,k*.25,0,0x3a3468,'metal');rdTube(x,0,z,a,k*.6,.03,.03,0,k*.52,0,RD_CYAN)}
    else if(v===2)rdProp('rubble',k,x,0,z,a);else if(v===3)prop.ropeCoil(x,0,z,a);else if(v===4)_pbox(x,0,z,a,.12,.09,1.5+rand()*2,0,.05,0,0x1a1830,'metal',0,0,0,false,false);
    else rdDecal(x,0,z,1.5+rand()*4,.012+rand()*.006,1+rand()*3,rand()<.5?0x35306a:rand()<.5?0x7a3a86:0x2f6a86,a)}};

Object.assign(RDROOM,{
  rdn1:{bio:'neon',h:9,floor:[[-38,-10,-6,36],[-24,24,-18,14],[8,38,-36,-6]],holes:[[-6,4,-8,0]],start:[-26,31],doors:[[18,-31,0],[30,-31,0]],stall:[-16,12]},
  rdn2:{bio:'neon',h:9,floor:[[-24,24,-38,38],[-36,36,-20,20],[-30,30,-28,28]],holes:[[-22,-4,-6,6],[4,22,-6,6]],start:[0,31],doors:[[-8,-33,0],[8,-33,0]],stall:[0,23]},
  rdn3:{bio:'neon',h:10,floor:[[-36,-14,-30,36],[14,36,-36,30],[-14,14,-10,10],[-14,14,22,36],[-14,14,-36,-22]],holes:[],start:[0,31],doors:[[-6,-31,0],[6,-31,0]],stall:[-8,27]},
  rdnboss:{bio:'neon',h:11,floor:[[-30,30,-30,30],[-14,14,-42,42],[-42,42,-14,14],[-36,36,-22,22],[-22,22,-36,36]],holes:[],start:[0,36],doors:[],stall:[0,24],exits:[[-5,28,0],[5,28,0]]},
});
// A tower of lit signs: the landmark shape.
function rdSignTower(x,z,w,h){
  addBox(x,0,z,w,h,w,pc(1),'metal');addBox(x,h,z,w+1,.5,w+1,pc(3),'metal');
  for(const [dx,dz,t] of [[0,w/2+.02,0],[0,-w/2-.02,Math.PI],[w/2+.02,0,Math.PI/2],[-w/2-.02,0,-Math.PI/2]]){
    prop.neonSign(x+dx,h*.62,z+dz,t,[0,1,3][Math.abs(t*2|0)%3],w*.8,w*.45);rdTube(x+dx,0,z+dz,t,w*.9,.14,.08,0,h*.4,.04,RD_PINK);rdTube(x+dx,0,z+dz,t,w*.9,.14,.08,0,h*.86,.04,RD_CYAN)}
  _pcyl(x,h,z,0,.14,.26,6,7,0,3.5,0,0x3c3766,'metal');rdTube(x,h,z,0,2.4,.14,.14,0,5,0,RD_CYAN);
}
const rdMast=(x,z,h)=>{addBox(x,0,z,1.8,h,1.8,pc(0),'metal');rdTube(x,0,z,0,1.9,.16,1.9,0,h*.7,0,(x+z)&1?RD_PINK:RD_CYAN)};

// Signal Alley: three blocks stepping north east round a sign tower.
LAYOUTS.rdn1=()=>{const R=RDROOM.rdn1,rand=srng(10103);rdShell(R,rand);
  rdSignTower(-16,-6,5,15);
  rdDeck(-38,-30,4,16,3);rdStairs(-34,22,0,-1,0,3,6);rdDeck(-38,-34,4,10,6);rdStairs(-36,16,0,-1,3,6,3.8);
  rdDeck(12,20,2,12,2.5);rdStairs(7,7,1,0,0,2.5,5);
  rdDeck(30,38,-24,-12,3);rdStairs(24,-18,1,0,0,3,6);
  for(const [x,z] of [[-6,8],[14,-12],[-26,22],[22,-30]])rdMast(x,z,5+rand()*3);
  prop.neonStrip(0,2.2,-18,0,10,RD_PINK);
  rdClutter(R,rand,20,rdKeep(R,[-34,24],[5,7],[22,-18],[-1,-4],[0,4]));
};
// Transit Deck: a tram trench across the middle with platforms at both ends and a car hung over it.
LAYOUTS.rdn2=()=>{const R=RDROOM.rdn2,rand=srng(10207);rdShell(R,rand);
  for(const s of [-1,1]){const xr=(a,b)=>[s*a,s*b].sort((p,q)=>p-q);
    rdDeck(...xr(28,36),-12,12,3);rdStairs(s*32,18,0,-1,0,3,6);rdStairs(s*32,-18,0,1,0,3,6);
    rdDeck(...xr(32,36),-12,-4,6);rdStairs(s*34,2,0,-1,3,6,3.8);
    for(const z of [-10,10]){addBox(s*24,0,z,2,10,2,pc(0),'metal');rdTube(s*24,0,z,0,2.1,.16,2.1,0,7,0,RD_CYAN)}
    _pbox(s*24,0,0,0,1,.8,21,0,10.4,0,pc(3),'metal');
    for(const z of [-5,5])rdTube(s*13,0,z,0,18,.1,.16,0,.02,0,s*z>0?RD_PINK:RD_CYAN)}
  // the car, high over the west half of the trench
  _pbox(-13,0,0,0,12,3,3.4,0,7.6,0,0x6a649a,'metal');for(const z of [-1.73,1.73]){for(let i=-2;i<=2;i++)rdTube(-13,0,z,0,1.6,1,.04,i*2.2,8,0,0x6ae4ff);rdTube(-13,0,z,0,12,.18,.06,0,6.4,0,RD_PINK)}
  _pbox(0,0,0,0,50,.3,.4,0,10.9,0,pc(1),'metal');
  rdSignTower(0,-18,4,13);
  for(const [x,z] of [[-14,22],[16,-24],[18,20]])rdMast(x,z,5+rand()*3);
  rdClutter(R,rand,22,rdKeep(R,[0,0],[0,14],[0,-12],[-32,20],[32,20],[-32,-20],[32,-20]));
};
// Server Stacks: two long halls joined by three bridges round the core.
LAYOUTS.rdn3=()=>{const R=RDROOM.rdn3,rand=srng(10309);rdShell(R,rand);
  addBox(0,0,0,6,13,6,pc(1),'metal');for(let y=1.6;y<13;y+=1.5)rdTube(0,0,0,0,6.1,.18,6.1,0,y,0,(y/1.5|0)%2?RD_PINK:RD_CYAN);
  addBox(0,13,0,8,.6,8,pc(3),'metal');_pcon(0,13.6,0,Math.PI/4,3.4,8,4,0,4,0,pc(0),'metal');
  rdDeck(-36,-28,-12,4,3);rdStairs(-32,10,0,-1,0,3,6);rdDeck(-36,-32,-12,-6,6);rdStairs(-34,0,0,-1,3,6,3.8);
  rdDeck(28,36,-6,10,3);rdStairs(32,-12,0,1,0,3,6);
  rdDeck(18,26,-36,-30,2.5);rdStairs(31,-33,-1,0,0,2.5,5);
  for(const [x,z] of [[-22,-18],[-22,20],[22,18],[22,-18]]){addBox(x,0,z,2,4.5+rand()*2,4,pc(0),'metal');for(let y=1;y<4;y++)rdTube(x,0,z,0,2.06,.09,3.2,0,y,0,y%2?RD_CYAN:RD_PINK)}
  rdClutter(R,rand,20,rdKeep(R,[0,0],[-9,0],[9,0],[-32,13],[32,-15],[31,-33],[0,28],[-25,29],[25,25],[-25,-24],[25,-25]));
};
// Broadcast Crown, the Tyrant's arena. Four antenna towers to grapple, decks east, west and north.
const RD_CROWNS=[[-20,-20],[20,-20],[-20,20],[20,20]];
LAYOUTS.rdnboss=()=>{const R=RDROOM.rdnboss,rand=srng(10421);rdShell(R,rand);
  for(const [x,z] of RD_CROWNS){rdDeck(x-4,x+4,z-4,z+4,.5);addBox(x,0,z,2.2,11,2.2,pc(0),'metal');addBox(x,11,z,5,.6,5,pc(3),'metal');
    for(let y=3;y<11;y+=3)rdTube(x,0,z,0,2.3,.16,2.3,0,y,0,y%2?RD_PINK:RD_CYAN);_pcon(x,11.6,z,Math.PI/4,1.4,6,4,0,3,0,pc(1),'metal')}
  for(const s of [-1,1]){rdDeck(...[s*42,s*34].sort((a,b)=>a-b),-12,12,3);rdStairs(s*28,0,s,0,0,3,6)}
  rdDeck(38,42,-12,-4,5.5);rdStairs(40,1,0,-1,3,5.5,3.8);
  rdDeck(-12,12,-42,-36,2.5);rdStairs(0,-31,0,-1,0,2.5,5.8);
  // the broadcast spire behind the stage
  addBox(0,0,-46,10,26,3,pc(1),'metal');prop.neonSign(0,17,-44.4,0,0,9,4.5);
  for(const y of [8,12,24])rdTube(0,0,-44.4,0,10.2,.2,.1,0,y,0,y>12?RD_PINK:RD_CYAN);
  _pcyl(0,26,-46,0,.3,.7,16,8,0,8,0,0x3c3766,'metal');for(let k=1;k<4;k++)rdTube(0,26,-46,0,9-k*2,.2,.2,0,k*4,0,k%2?RD_CYAN:RD_PINK);
  for(const s of [-1,1])rdSignTower(s*26,-37,5,14+s*3);
  for(const [r,w,c] of [[9,.6,0x45407c],[18,.9,0x45407c],[19,.25,RD_CYAN]])for(let i=0;i<12;i++){const a=i*Math.PI/6;rdDecal(Math.sin(a)*r,0,Math.cos(a)*r,r*.55,.018,w,c,a)}
  rdClutter(R,rand,16,rdKeep(R,[0,0],[0,30],[0,-31],...RD_CROWNS,[-30,0],[30,0],[-12,0],[12,0],[0,14],[0,-14]),21);
};
for(const k of ['rdn1','rdn2','rdn3']){const build=LAYOUTS[k];LAYOUTS[k]=()=>{build();if(RD.flip)rdMirrorWorld()}}

// Appended after every older descent map, so MAPS positions never shift.
RD_BIOMES.neon={n:'Neon',rooms:[],arena:0,boss:'tyrant',waves:[
  [['grunt','striker'],['grunt','striker','jammer']],
  [['grunt','striker','walker'],['grunt','striker','jammer','walker']]]};
for(const [n,k,half] of [['Signal Alley','rdn1',42],['Transit Deck','rdn2',42],['Server Stacks','rdn3',42],['Broadcast Crown','rdnboss',48]]){
  if(k==='rdnboss')RD_BIOMES.neon.arena=RDMAPS.length;else RD_BIOMES.neon.rooms.push(RDMAPS.length);
  RDMAPS.push([n,'rdneon',k,64+RDMAPS.length,half,'descent']);LAYN[k]='Rift Descent';
}
rdHubVault('neon','rdneon','Neon',9411);

Object.assign(RD_FEATHERAT,{rdn1:[[-36,6,7],[34,3,-20]],rdn2:[[-34,6,-9],[32,3,8]],rdn3:[[-34,6,-9],[22,2.5,-33]]});
for(const [mode,list] of [['melee',['grunt','striker','jammer']],['nohit',['grunt','grunt','striker']],['blackout',['grunt','grunt','striker']]])RD_EVWAVE[mode].neon=list;
