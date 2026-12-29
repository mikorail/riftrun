/* ---------- Rift Descent biomes: Frost and Mire rooms and arenas, the biome order and the room modifiers ---------- */
THEMES.rdfrost={sky:[0x0d1830,0x6f9bc0,0x1a2638],fog:0x4a6a88,fogN:70,fogF:250,ground:0x7088a0,pal:[0x8aa6bd,0x40546c,0xa9c4d8,0xc4dae8,0x3ad0ff,0x3a7fb0,0x667a90],hemi:[0xd8ecff,0x35485c,.8],sun:[0xe8f4ff,.75],grav:1,surf:{floor:'snow',wall:'brick',cover:'ice'}};
THEMES.rdmire={sky:[0x10180f,0x5a7450,0x0a0f08],fog:0x3a5038,fogN:55,fogF:230,ground:0x59654c,pal:[0x768068,0x3a4636,0x8a9878,0x9aa888,0xc05ad0,0x3f8a70,0x6a5a40],hemi:[0xd4f0cc,0x2c3420,.85],sun:[0xf0ffd8,.75],grav:1,surf:{floor:'moss',wall:'brick',cover:'planks'}};
const _rdm=c=>new THREE.MeshBasicMaterial({color:c});
// What rdShell and rdClutter swap in for a room with R.bio: the drop below the walls, the accent lights and the cover.
const RD_BIO={
  frost:{moat:_rdm(0x0a2438),hot:_rdm(0x7ae8ff),crust:_rdm(0x9fc8dc),
    wall(x,y,z,t,h){prop.icicles(x,h-.2,z,t,1.8)},
    far(x,z,h){_pcon(x,-8,z,0,h*.14,h,5,0,h/2,0,0x9fc4dc,'ice',0,0,0,false,false)},
    near(x,z,h){for(const [a,b,k] of [[0,0,1],[3,1,.6],[-2.5,2,.45]])_pcon(x+a,-8,z+b,0,h*.09*k,h*k,6,0,h*k/2,0,0xb8d8ec,'ice',0,0,0,false,false)},
    // [width, height, depth, draw]
    cover:[
      [2,2.6,2,(x,z,t,rand)=>{for(const [a,b,r,h] of [[0,0,.75,3.6],[.6,.4,.45,2.2],[-.55,.3,.4,1.7],[.1,-.6,.35,1.3]])_pcon(x,0,z,rand()*3,r,h,5,a,h/2,b,rand()<.5?0xa8d4ee:0xd8eefa,'ice')}],
      [1.8,1.6,1.8,(x,z,t,rand)=>{rdProp('crate',1.1,x,0,z,t,1.6,0x5a7a96);prop.snowPile(x,1.76,z,rand()*6,.55)}],
      [3,.9,.9,(x,z,t,rand)=>{rdProp('crate',1,x,0,z,t,[3,.9,.8],0x7ea4c4);prop.snowPile(x,.9,z,t,.7)}],
      [2.6,1,2.2,(x,z,t,rand)=>prop.snowPile(x,0,z,rand()*6,1.5)],
      [1.4,1.4,3,(x,z,t,rand)=>prop.snowmobile(x,0,z,t,rand()<.5?0xd05a3a:0x3a7fb0)],
      [1,3,1,(x,z,t,rand)=>prop.antenna(x,0,z,t,6+rand()*3,true)]],
    litter(v,x,z,a,k,rand){
      if(v<2)prop.snowPile(x,0,z,a,k*.55);else if(v===2)rdProp('rock',k*.8,x,0,z,a);else if(v===3)rdProp('pallet',k+.4,x,0,z,a);
      else if(v<6)_pcon(x,0,z,a,.18*k,.9*k,4,0,.4*k,0,0xc4e8fa,'ice',.25,0,.2,false,false);
      else rdDecal(x,0,z,1.5+rand()*4,.012+rand()*.006,1+rand()*3,rand()<.5?0x93b4cc:0x5c7892,a)}},
  mire:{moat:_rdm(0x14240e),hot:_rdm(0xd878ff),crust:_rdm(0x2c4418),
    wall(x,y,z,t,h){prop.vines(x,h,z,t,1.8,2.5+Math.abs(x*7+z*3)%4)},
    far(x,z,h){rdProp('deadTree',h/5,x,-8,z,h,5.2)},
    near(x,z,h){rdProp('jungleTree',h/11,x,-8,z,h,9.5)},
    cover:[
      [1.6,3,1.6,(x,z,t,rand)=>{rdMush(x,0,z,3+rand()*1.2)}],
      [1.6,1.5,1.4,(x,z,t,rand)=>rdProp('mossyStone',1.25,x,0,z,t)],
      [3,.9,.9,(x,z,t,rand)=>{rdProp('fallenLog',1.6,x,0,z,t,2.2);prop.fern(x,.5,z,rand()*6,.8)}],
      [1.6,1.2,1.6,(x,z,t,rand)=>{rdProp('barrel',1,x-.35,0,z,t,0x4c5a34);rdProp('barrel',1,x+.4,0,z+.2,t,0x6a4a30)}],
      [1.2,3.4,1.2,(x,z,t,rand)=>prop.deadTree(x,0,z,rand()*6,4.6+rand()*2)],
      [2.4,1.4,2.4,(x,z,t,rand)=>{rdProp('crate',.9,x,0,z,t,1.6,0x6a5a40);prop.roots(x,0,z,rand()*6,1.3);prop.reeds(x+1,0,z+.6,0)}]],
    litter(v,x,z,a,k,rand){
      if(v===0)prop.fern(x,0,z,a,k+.3);else if(v===1)prop.reeds(x,0,z,a);else if(v===2)rdProp('rock',k*.8,x,0,z,a);else if(v===3)prop.grassTuft(x,0,z,a);
      else if(v===4)rdMush(x,0,z,.35+k*.5);else if(v===5)prop.roots(x,0,z,a,k);
      else rdDecal(x,0,z,1.5+rand()*4,.012+rand()*.006,1+rand()*3,rand()<.5?0x2c4a34:0x6a7450,a)}},
};
// A mushroom: pale stem, violet cap with pale spots.
function rdMush(x,y,z,h){
  _pcyl(x,y,z,0,h*.07,h*.11,h*.75,7,0,h*.37,0,0xc8c4a8,'plaster');
  _psph(x,y,z,0,h*.3,1.25,.55,1.25,9,0,h*.8,0,0x8a4a9a,'plaster',0,0,0,false,true);
  for(const [a,b] of [[.18,.1],[-.14,.2],[.02,-.22]])_psph(x,y,z,0,h*.045,1,.6,1,6,a*h,h*.93,b*h,0xe4d8f0,'',0,0,0,false,false);
}
// Cover and litter for a biome room, from the same spots and counts as the Cinder rooms.
function rdBioClutter(B,n,spot,rand){
  for(let t=0,done=0;t<1500&&done<n;t++){
    const at=spot(2.6);if(!at)continue;
    const [x,z]=at,[w,h,d,draw]=B.cover[done%6],turn=(rand()*4|0)*Math.PI/2,side=turn%Math.PI>1,sw=side?d:w,sd=side?w:d;
    if(!boxFree(x,0,z,sw+.6,h,sd+.6,1.8))continue;done++;
    draw(x,z,turn,rand);rdHard(x,0,z,sw,h,sd);
  }
  for(let i=0;i<n*5;i++){const at=spot(1.2);if(!at||hitsAt(.8,1,at[0],.06,at[1]))continue;B.litter(i%7,at[0],at[1],rand()*6.28,.4+rand()*.5,rand)}
}
// A tall cluster of tilted prisms: the Frost landmark shape.
function rdCrystal(x,z,h,r){
  addBox(x,0,z,r*1.6,h*.35,r*1.6,pc(0),'ice');
  _pcon(x,0,z,0,r,h,6,0,h/2,0,0xb8e0f8,'ice');
  for(const [a,b,k,t] of [[.8,.3,.6,-.3],[-.7,.5,.5,.35],[.1,-.8,.45,.1],[-.4,-.5,.7,.18]])_pcon(x,0,z,0,r*.55,h*k,5,a*r,h*k*.45,b*r,0x8cc8ec,'ice',b*.3,0,t);
}

/* rooms. Same rules as the Cinder ones: floor and holes on even numbers, walls wherever the floor ends. */
Object.assign(RDROOM,{
  rdf1:{bio:'frost',h:9,floor:[[-36,-8,4,36],[-24,8,-12,20],[-8,24,-28,4],[8,36,-36,-12]],holes:[],start:[-26,31],doors:[[16,-30,0],[24,-30,0]],stall:[-16,12]},
  rdf2:{bio:'frost',h:9,floor:[[-28,28,-36,36],[-36,36,-24,24]],holes:[[-14,-4,-14,-4],[4,14,-14,-4],[-14,-4,4,14],[4,14,4,14]],start:[0,31],doors:[[-7,-30,0],[7,-30,0]],stall:[0,23]},
  rdf3:{bio:'frost',h:9,floor:[[-38,-16,-34,34],[16,38,-34,34],[-16,16,14,34],[-16,16,-34,-18]],holes:[],start:[0,29],doors:[[-6,-30,0],[6,-30,0]],stall:[0,20]},
  rdfboss:{bio:'frost',h:11,floor:[[-30,30,-30,30],[-12,12,-42,42],[-42,42,-12,12],[-38,-22,-38,-22],[22,38,-38,-22],[-38,-22,22,38],[22,38,22,38]],holes:[],start:[0,36],doors:[],stall:[0,24]},
  rdm1:{bio:'mire',h:9,floor:[[-38,38,-36,-12],[-12,12,-12,38],[-28,-12,2,22],[12,24,12,28]],holes:[],start:[0,33],doors:[[-6,-32,0],[6,-32,0]],stall:[0,23]},
  rdm2:{bio:'mire',h:9,floor:[[-32,32,-28,28],[-20,20,-38,38]],holes:[[-22,-8,-6,14],[8,22,-16,4],[-6,8,-22,-12]],start:[0,33],doors:[[-12,-33,0],[12,-33,0]],stall:[0,23]},
  rdm3:{bio:'mire',h:9,floor:[[-38,2,10,34],[-16,14,-14,22],[-2,38,-36,-6]],holes:[],start:[-30,27],doors:[[22,-32,0],[32,-32,0]],stall:[-14,18]},
  rdmboss:{bio:'mire',h:11,floor:[[-26,26,-42,42],[-42,42,-26,26],[-34,34,-34,34]],holes:[],start:[0,36],doors:[],stall:[0,24]},
});
const rdKeep=(R,...more)=>[R.start,...R.doors,R.stall,...more];
const rdPillar=(x,z,h,w=2.4)=>{addBox(x,0,z,w,h,w,pc(0),'brick');rdDecal(x,h,z,w+.4,.3,w+.4,pc(3))};

// Shiver Stairs: four overlapping courts stepping north east, round a giant crystal.
LAYOUTS.rdf1=()=>{const R=RDROOM.rdf1,rand=srng(7103);rdShell(R,rand);
  rdCrystal(1,-3,18,3);
  rdDeck(-36,-28,4,14,3);rdStairs(-32,20,0,-1,0,3,6);
  rdDeck(16,24,-6,4,3);rdStairs(10,-1,1,0,0,3,6);rdDeck(16,24,-12,-6,6);rdStairs(20,0,0,-1,3,6,3.8);
  rdDeck(28,36,-24,-12,3);rdStairs(22,-19,1,0,0,3,6);
  rdDeck(-24,-18,-12,-4,2.5);rdStairs(-13,-7,-1,0,0,2.5,5);
  for(const [x,z] of [[-18,14],[-2,10],[8,-18],[20,-20]])rdPillar(x,z,5+rand()*3);
  rdClutter(R,rand,20,rdKeep(R,[-32,22],[8,-1],[20,-19],[-11,-7],[-12,0]));
};
// Frozen Cistern: four drops with a cross of ledges between them.
LAYOUTS.rdf2=()=>{const R=RDROOM.rdf2,rand=srng(7207);rdShell(R,rand);
  rdCrystal(0,0,16,1.6);
  for(const s of [-1,1]){rdDeck(...[s*36,s*28].sort((a,b)=>a-b),-10,10,3);rdStairs(s*32,16,0,-1,0,3,6);rdStairs(s*32,-16,0,1,0,3,6);
    rdDeck(...[s*36,s*30].sort((a,b)=>a-b),-4,6,6);rdStairs(s*31,-10,0,1,3,6,3.8)}
  rdDeck(-28,-20,28,36,3);rdStairs(-14,32,-1,0,0,3,5.8);rdDeck(20,28,-36,-28,3);rdStairs(14,-32,1,0,0,3,5.8);
  for(const [x,z] of [[-20,-20],[20,20],[-20,18],[20,-18]])rdPillar(x,z,6+rand()*3,2.2);
  rdClutter(R,rand,22,rdKeep(R,[0,0],[0,18],[0,-18],[-18,0],[18,0],[-32,18],[32,18],[-32,-18],[32,-18],[-12,32],[12,-32]));
};
// Glacier Court: a ring of passages around an iceberg too big to see over.
LAYOUTS.rdf3=()=>{const R=RDROOM.rdf3,rand=srng(7309);rdShell(R,rand);
  addBox(0,0,-2,24,13,24,pc(2),'ice');rdDecal(0,13,-2,24.6,.4,24.6,pc(3));
  for(const [x,z,h,r] of [[-4,-4,16,6],[6,3,11,5],[-7,6,8,4],[6,-9,9,4]])_pcon(x,13,z,0,r,h,5,0,h/2,0,0xb8e0f8,'ice');
  rdDeck(-38,-30,-6,10,3);rdStairs(-34,16,0,-1,0,3,6);
  rdDeck(30,38,-12,4,3);rdStairs(34,-18,0,1,0,3,6);
  rdDeck(28,38,24,34,6);rdStairs(16,29,1,0,0,6,6);
  rdDeck(-38,-22,-34,-24,3);rdStairs(-16,-29,-1,0,0,3,6);rdStairs(-28,-29,-1,0,3,6,3.8);rdDeck(-38,-34,-34,-24,6);
  for(const [x,z] of [[-22,22],[22,14],[-22,-14],[21,-24]])rdPillar(x,z,6+rand()*3,2.2);
  rdClutter(R,rand,18,rdKeep(R,[-34,18],[34,-20],[14,29],[-20,-29],[-27,0],[27,0]));
};
// Mirror Hall, the Matriarch's arena. Eight ice pillars are the cover from her nova.
const RD_NOVACOVER=[[16,7],[7,16],[-7,16],[-16,7],[-16,-7],[-7,-16],[7,-16],[16,-7]];
LAYOUTS.rdfboss=()=>{const R=RDROOM.rdfboss,rand=srng(7411);rdShell(R,rand);
  for(const [x,z] of RD_NOVACOVER){addBox(x,0,z,2.4,7,2.4,pc(2),'ice');rdDecal(x,7,z,2.9,.4,2.9,pc(3));_pcon(x,7.4,z,Math.PI/4,1.2,3+rand()*2,4,0,2,0,0xb8e0f8,'ice')}
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*31,z=sz*31;
    rdDeck(...[sx*38,sx*30].sort((a,b)=>a-b),...[sz*38,sz*30].sort((a,b)=>a-b),3);rdStairs(sx*24,sz*34,sx,0,0,3,6);
    addBox(sx*25,0,sz*25,2.6,13,2.6,pc(0),'brick');addBox(sx*25,13,sz*25,4,.6,4,pc(3),'metal')}
  rdCrystal(0,-39,22,3);for(const s of [-1,1]){rdPillar(s*39,0,9,3);rdCrystal(s*9,-39,12,1.6)}
  for(const [r,w,c] of [[9,.7,0x45607c],[20,1,0x45607c],[20.9,.3,0x3ad0ff]])for(let i=0;i<8;i++){const a=i*Math.PI/4;rdDecal(Math.sin(a)*r,0,Math.cos(a)*r,r*.83,.018,w,c,a)}
  rdClutter(R,rand,16,rdKeep(R,[0,0],[0,30],...RD_NOVACOVER,[-24,34],[24,34],[-24,-34],[24,-34]),21);
};
// Sunk Chapel: a long nave into a wide crossing with galleries.
LAYOUTS.rdm1=()=>{const R=RDROOM.rdm1,rand=srng(8101);rdShell(R,rand);
  addBox(0,0,-19,6,15,6,pc(1),'brick');rdDecal(0,15,-19,7,.6,7,pc(3));_pcon(0,15.6,-19,Math.PI/4,4.4,7,4,0,3.5,0,pc(0),'planks');rdMush(0,9,-15.8,3);
  rdDeck(-38,-28,-36,-12,3);rdStairs(-22,-22,-1,0,0,3,6);rdDeck(-38,-31,-36,-24,6);rdStairs(-33,-18,0,-1,3,6,3.8);
  rdDeck(28,38,-36,-12,3);rdStairs(22,-22,1,0,0,3,6);
  rdDeck(-28,-22,2,12,2.5);rdStairs(-25,17,0,-1,0,2.5,5);
  rdDeck(16,24,20,28,3);rdStairs(20,14,0,1,0,3,6);
  for(const [x,z] of [[-8,0],[8,0],[-8,14],[8,14],[-18,-28],[18,-28]])rdPillar(x,z,4+rand()*4,2);
  rdClutter(R,rand,20,rdKeep(R,[-20,-22],[20,-22],[-25,19],[20,13],[0,10],[0,-28]));
};
// Root Bridges: bog pools with narrow ground between them, under one huge dead tree.
LAYOUTS.rdm2=()=>{const R=RDROOM.rdm2,rand=srng(8209);rdShell(R,rand);
  addBox(1,0,1,4,7,4,pc(6),'planks');rdProp('deadTree',3.6,1,6,1,0,5.2);
  for(let i=0;i<5;i++)rdProp('roots',2.4,1+Math.cos(i*1.26)*2,0,1+Math.sin(i*1.26)*2,i*1.26);
  rdDeck(-32,-24,-28,-16,3);rdStairs(-18,-22,-1,0,0,3,6);
  rdDeck(24,32,16,28,3);rdStairs(18,23,1,0,0,3,6);
  rdDeck(24,32,-28,-20,5);rdStairs(28,-10,0,-1,0,5,6);
  rdDeck(-32,-26,16,28,3);rdStairs(-20,23,-1,0,0,3,6);
  for(const [x,z] of [[-26,4],[26,10],[-14,-18],[14,18]])rdMush(x,0,z,7+rand()*4),rdHard(x,0,z,1.4,5,1.4);
  rdClutter(R,rand,20,rdKeep(R,[1,1],[-16,-22],[16,23],[28,-8],[-18,23],[0,16],[0,-28]));
};
// Drowned Market: a zigzag of three squares under leaning towers.
LAYOUTS.rdm3=()=>{const R=RDROOM.rdm3,rand=srng(8311);rdShell(R,rand);
  addBox(-1,0,4,5,13,5,pc(1),'brick');rdDecal(-1,13,4,6,.6,6,pc(3));rdMush(-1,13.6,4,7);
  rdDeck(-38,-30,10,18,3);rdStairs(-24,14,-1,0,0,3,6);
  rdDeck(-10,2,28,34,2.5);rdStairs(-15,31,1,0,0,2.5,3.8);
  rdDeck(30,38,-16,-6,3);rdStairs(34,-22,0,1,0,3,6);
  rdDeck(-2,6,-36,-28,3);rdStairs(12,-32,-1,0,0,3,5.8);
  for(const [x,z,t] of [[-22,28,0],[-9,-8,Math.PI/2],[22,-14,0],[10,-26,Math.PI/2]]){rdProp('marketStall',1,x,0,z,t,null,0x5a3a6a,0x3f8a70);rdHard(x,0,z,2.6,1.2,2.6)}
  for(const [x,z] of [[-14,22],[10,8],[16,-20]])rdPillar(x,z,6+rand()*3,2.2);
  rdClutter(R,rand,20,rdKeep(R,[-22,14],[-17,31],[34,-24],[14,-32],[0,16],[6,-12]));
};
// Leviathan Deep: an open round bog with four mushroom towers to grapple.
const RD_DEEP=[[-24,-24],[24,-24],[-24,24],[24,24]];
LAYOUTS.rdmboss=()=>{const R=RDROOM.rdmboss,rand=srng(8417);rdShell(R,rand);
  for(const [x,z] of RD_DEEP){rdDeck(x-4,x+4,z-4,z+4,.5);addBox(x,0,z,2.6,12,2.6,pc(6),'planks');addBox(x,12,z,6,.6,6,pc(3),'planks');rdMush(x,12.6,z,6)}
  for(const s of [-1,1]){rdDeck(...[s*42,s*34].sort((a,b)=>a-b),-12,12,3);rdStairs(s*28,8,s,0,0,3,6);rdStairs(s*28,-8,s,0,0,3,6);
    rdDeck(-12,12,...[s*42,s*38].sort((a,b)=>a-b),2.5);rdStairs(s*17,s*40,-s,0,0,2.5,3.8)}
  // the pool she lives in, and the places she comes up
  for(let i=0;i<14;i++){const a=i/14*6.283;rdDecal(Math.sin(a)*21,0,Math.cos(a)*21,9.6,.02,1,0x1c3a2a,a)}
  for(const [x,z] of RD_SPOTS){rdDecal(x,0,z,6,.016,6,0x2a4c34);rdDecal(x,0,z,6,.014,6,0x2a4c34,Math.PI/4)}
  for(let i=0;i<34;i++){const a=rand()*6.283,r=4+rand()*16;rdDecal(Math.sin(a)*r,0,Math.cos(a)*r,1+rand()*3,.012+rand()*.006,1+rand()*3,rand()<.5?0x2c4a34:0x3f6448,a)}
  rdClutter(R,rand,16,rdKeep(R,[0,0],[0,30],...RD_DEEP,[-26,8],[26,8],[-26,-8],[26,-8],[18,40],[-18,-40]),23);
};
// Indices 5 to 12, after the Cinder rooms (0 to 3) and the trap stage (4).
for(const [n,t,k,half] of [['Shiver Stairs','rdfrost','rdf1',42],['Frozen Cistern','rdfrost','rdf2',42],['Glacier Court','rdfrost','rdf3',42],['Mirror Hall','rdfrost','rdfboss',48],
  ['Sunk Chapel','rdmire','rdm1',42],['Root Bridges','rdmire','rdm2',42],['Drowned Market','rdmire','rdm3',42],['Leviathan Deep','rdmire','rdmboss',48]]){
  RDMAPS.push([n,t,k,64+RDMAPS.length,half,'descent']);LAYN[k]='Rift Descent';
}

/* biome order */
const RD_BIOMES={
  cinder:{n:'Cinder',rooms:[0,1,2],arena:3,boss:'warden',waves:RD_WAVES},
  frost:{n:'Frost',rooms:[5,6,7],arena:8,boss:'matriarch',waves:[
    [['grunt','lancer'],['grunt','lancer','bulwark']],
    [['grunt','lancer','lancer'],['grunt','grunt','lancer','bulwark']]]},
  mire:{n:'Mire',rooms:[9,10,11],arena:12,boss:'leviathan',waves:[
    [['grunt','swarmer','swarmer','swarmer'],['grunt','mortar','swarmer','swarmer','swarmer']],
    [['mortar','swarmer','swarmer','swarmer','swarmer'],['grunt','grunt','mortar','swarmer','swarmer','swarmer','swarmer']]]},
};
const RD_MODS={lowg:'Low gravity',mirror:'Mirrored',volatile:'Volatile dead'};
const rdShuffle=(a,rand)=>{for(let i=a.length-1;i>0;i--){const j=(rand()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// Three of the four biomes, in random order. Each six nodes in the order descent-explore.js links them: hub, two wings, market, vault, boss.
// Later fights may carry one modifier. One wing per biome holds the Rift Key.
function rdSequence(){
  const rand=rdGen('seq');
  return rdShuffle(Object.keys(RD_BIOMES),rand).slice(0,RD_DEPTHS/4).flatMap(bio=>{const B=RD_BIOMES[bio],[a,...rest]=B.rooms,[b,c]=rdShuffle(rest,rand),key=(rand()*2)|0;
    return [{k:'hub',m:B.hub},{k:'fight',m:a,keyed:key===0},{k:'fight',m:b,keyed:key===1},{k:'market',m:c},{k:'vault',m:B.vault},{k:'boss',m:B.arena,boss:B.boss}].map(s=>({...s,bio}))
  }).map(s=>{if(s.k==='fight'&&rand()<.6)s.mod=Object.keys(RD_MODS)[(rand()*3)|0];return s});
}

/* mirrored rooms: the built world is flipped east to west before it is merged, so no layout needs a second copy */
const RD_FLIPPED={};
function rdFlipRoom(key){
  const R=RDROOM[key],r=l=>l&&l.map(([a,b,c,d])=>[-b,-a,c,d]),p=q=>q&&[-q[0],q[1],...(q.length>2?[-q[2]]:[])];
  return RD_FLIPPED[key]||(RD_FLIPPED[key]={...R,floor:r(R.floor),holes:r(R.holes),gaps:r(R.gaps),start:p(R.start),stall:p(R.stall),secret:p(R.secret),doors:R.doors.map(p)});
}
function rdMirrorWorld(){
  const flip=o=>{
    if(o.geometry){const g=o.geometry.userData.shared?o.geometry.clone():o.geometry;g.userData.shared=false;g.scale(-1,1,1);
      if(o.isMesh){if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i+1];a[i+1]=a[i+2];a[i+2]=t}}
      o.geometry=g}
    for(const c of o.children)flip(c);
  };
  for(const o of worldG.children){
    if(o.isInstancedMesh){const m=new THREE.Matrix4(),f=new THREE.Matrix4().makeScale(-1,1,1);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);o.setMatrixAt(i,m.premultiply(f).multiply(f))}o.instanceMatrix.needsUpdate=true;continue}
    o.position.x*=-1;flip(o)}
  for(const o of animG.children)o.position.x*=-1;
  for(const a of animItems)if(a.x0!==undefined)a.x0*=-1;
  for(const b of solids){const x=b.min[0];b.min[0]=-b.max[0];b.max[0]=-x}
  _gHalf=0; // boxes moved in place: the collision grid has to be built again, or it keeps them where they were
}
// RD.flip is only set while rdLoad is loading the room, so menu thumbnails are never flipped.
for(const k of ['rd1','rd2','rd3','rdf1','rdf2','rdf3','rdm1','rdm2','rdm3']){const build=LAYOUTS[k];LAYOUTS[k]=()=>{build();if(RD.flip)rdMirrorWorld()}}
