/* ---------- large static maps ---------- */
// Hand-placed maps for battle royale and extraction. The fifth MAPS field is the half-width in meters.
// Scattered trees and rocks use the seeded srand(), so every load looks the same.
THEMES.valley={sky:[0x3f8fd0,0xe6f1e2,0xb8cfa8],fog:0xcfe0cc,fogN:110,fogF:360,ground:0x7fa25a,road:0xb9a883,pal:[0xd9cdb4,0x8a8f86,0x8a6a44,0xf2ead8,0xe8833a,0x2f8f8a,0xb5503a],hemi:[0xf0f8ff,0x6f8a4a,.82],sun:[0xfff2d6,.95],grav:1,surf:{floor:'grass',wall:'plaster',cover:'planks'}};
THEMES.blacksite={sky:[0x53718c,0xd5dee4,0xaebbc4],fog:0xc3ced6,fogN:70,fogF:270,ground:0xdfe6ea,road:0x8d979d,pal:[0x6d7880,0x4c555c,0x8a5a3a,0xc9d1d6,0xf2a81d,0xd94f3a,0x3d5a6e],hemi:[0xf2f7ff,0x8c9aa6,.85],sun:[0xf4f8ff,.75],grav:1,surf:{floor:'snow',wall:'concrete',cover:'metal'}};
THEMES.sprawl={sky:[0x0b0820,0x3a1f5c,0x120a24],fog:0x1a1030,fogN:95,fogF:390,ground:0x221f36,road:0x2d2944,pal:[0x2e2a48,0x3c3760,0x1d1a30,0x514a7a,0xff2bd6,0x22e6ff,0xfff04a],hemi:[0x8a7cff,0x221a3a,.7],sun:[0xb9a8ff,.6],grav:1,glow:1,surf:{floor:'asphalt',wall:'metal',cover:'metal'}};
THEMES.sunspire={sky:[0x2f7fc0,0xffd7a3,0xe9c99c],fog:0xf0dcc0,fogN:115,fogF:410,ground:0xe2cca0,road:0xc2a878,pal:[0xd8be92,0xb39368,0x8f663c,0xf3ece0,0xe8732a,0x2ab3a3,0xb85432],hemi:[0xeaf4ff,0xc9a173,.84],sun:[0xfff0d6,.98],grav:1,surf:{floor:'sand',wall:'sandstone',cover:'planks'}};
THEMES.crossreach={sky:[0x3c7fb8,0xdbe8ec,0xa8bcc0],fog:0xc8d8dc,fogN:120,fogF:440,ground:0x7e8d68,road:0x86847c,pal:[0xc8c0b0,0x6f7a7e,0x8a6442,0xe8e4da,0xe67c32,0x2f8f8a,0x9c4a38],hemi:[0xecf5fc,0x6d7d64,.84],sun:[0xfff4de,.94],grav:1,surf:{floor:'grass',wall:'stone',cover:'planks'}};
THEMES.tundra={sky:[0x386694,0xd6e6f2,0xbecfd9],fog:0xcadbe6,fogN:105,fogF:400,ground:0xe6eef2,road:0x7e8d96,pal:[0xb8c8d4,0x687b8a,0x7c5c42,0xeef5f8,0xe86428,0x3ab8e8,0x344654],hemi:[0xf0f8ff,0x8ea4b4,.86],sun:[0xfff4e6,.88],grav:1,surf:{floor:'snow',wall:'concrete',cover:'metal'}};
THEMES.swamp={sky:[0x3d7c6c,0xc4dfc2,0x8aae84],fog:0x9fc29c,fogN:72,fogF:315,ground:0x4b633c,road:0x7c6848,pal:[0x6e7a5a,0x4c5c42,0x7a5938,0xc4cab6,0xe89b32,0x2e8e7a,0x48583e],hemi:[0xdff5d8,0x3c5432,.84],sun:[0xfff2cc,.88],grav:1,surf:{floor:'grass',wall:'moss',cover:'planks'}};
THEMES.farmland={sky:[0x4288c8,0xf2ecd6,0xc8d8a8],fog:0xdce4c8,fogN:110,fogF:410,ground:0x7d9852,road:0xb89c6c,pal:[0xdcccb0,0x8a867c,0x8c6239,0xf0e8d6,0xc44832,0x2f7d52,0xa4543a],hemi:[0xf4f8ff,0x7a8a48,.86],sun:[0xfff4d4,.98],grav:1,surf:{floor:'grass',wall:'plaster',cover:'planks'}};
THEMES.cinder={sky:[0x1c0d0a,0x943416,0x36160e],fog:0x4a2016,fogN:88,fogF:365,ground:0x2d2624,road:0x443b37,pal:[0x3d3533,0x584a44,0x703e2c,0x241f1d,0xff5214,0xffb22c,0x8d8278],hemi:[0xffb894,0x2c1612,.68],sun:[0xffa676,.86],grav:1,glow:1,surf:{floor:'basalt',wall:'basalt',cover:'metal'}};
THEMES.coastal={sky:[0x1c6ec4,0xbce6fa,0x6eb8df],fog:0xaddaf0,fogN:118,fogF:435,ground:0xd8c69e,road:0xa89b82,pal:[0xebe7dc,0x8d9599,0x7d6246,0xf6f4ee,0xd9563a,0x248ea8,0x4c6e58],hemi:[0xf6fbff,0x6aa0b8,.88],sun:[0xfff8e6,.96],grav:1,surf:{floor:'sand',wall:'stone',cover:'planks'}};
Object.assign(LAYN,{valley:'Eight regions',blacksite:'Military complex',sprawl:'Neon metropolis',sunspire:'Desert expanse',crossreach:'Three biomes',tundra:'Frozen tundra',swamp:'Tropical swamp',farmland:'Farmland & town',cinder:'Volcanic badlands',coastal:'Coastal archipelago'});
MAPS.push(['Rift Valley','valley','valley',27,180],['Blacksite','blacksite','blacksite',28,150]);
const TREEC=[0x3f6b35,0x4f7d3a,0x2f5a3a],TRUNK=0x6a4a30;
const poi=(n,x,z,r)=>POIS.push({n,x,z,r});
const loot=(x,y,z)=>lootPts.push([x,y+.06,z]);  // clear of the 0.04 m road slabs
// Roads stop either side of the centre line so their tops never overlap and flicker.
// Greedy union of overlapping [x0,x1,z0,z1] rectangles into disjoint boxes so water/ice sheets never double-blend or z-fight.
function _unionRects(rects,step){
  const s=step||2;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(const r of rects){if(r[0]<x0)x0=r[0];if(r[1]>x1)x1=r[1];if(r[2]<z0)z0=r[2];if(r[3]>z1)z1=r[3]}
  x0=Math.floor(x0/s)*s;z0=Math.floor(z0/s)*s;x1=Math.ceil(x1/s)*s;z1=Math.ceil(z1/s)*s;
  const W=Math.max(1,Math.round((x1-x0)/s)),H=Math.max(1,Math.round((z1-z0)/s));
  const f=new Uint8Array(W*H),done=new Uint8Array(W*H),out=[];
  for(const r of rects){
    const a=Math.max(0,Math.floor((r[0]-x0)/s)),b=Math.min(W,Math.ceil((r[1]-x0)/s));
    const c=Math.max(0,Math.floor((r[2]-z0)/s)),d=Math.min(H,Math.ceil((r[3]-z0)/s));
    for(let gz=c;gz<d;gz++)for(let gx=a;gx<b;gx++)f[gz*W+gx]=1;
  }
  for(let gz=0;gz<H;gz++)for(let gx=0;gx<W;gx++){
    if(!f[gz*W+gx]||done[gz*W+gx])continue;
    let w=1,h=1;while(gx+w<W&&f[gz*W+gx+w]&&!done[gz*W+gx+w])w++;
    grow:while(gz+h<H){for(let i=0;i<w;i++)if(!f[(gz+h)*W+gx+i]||done[(gz+h)*W+gx+i])break grow;h++}
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)done[(gz+j)*W+gx+i]=1;
    out.push([x0+gx*s,x0+(gx+w)*s,z0+gz*s,z0+(gz+h)*s]);
  }
  return out;
}
function _waterUnion(rects,y,col,ph){
  const parts=_unionRects(rects,2).map(([x0,x1,z0,z1])=>{
    const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);
    g.translate((x0+x1)/2,0,(z0+z1)/2);return g;
  });
  const mg=mergeGeos(parts);for(const g of parts)g.dispose();
  const wm=new THREE.Mesh(mg,_waterMat(col));wm.position.y=y;animG.add(wm);
  animItems.push({t:'water',m:wm,y0:y,ph:ph||0});return wm;
}
function roads(len){
  addBox(0,0,0,9,.04,len*2,TH.road,'asphalt');
  for(const s of [-1,1])addBox(s*(4.5+(len-4.5)/2),0,0,len-4.5,.04,9,TH.road,'asphalt');
  smallProps(()=>{
    for(let d=-len+12;d<=len-12;d+=14){
      if(Math.abs(d)<9)continue;
      _pbox(0,.055,d,0,.28,.016,5,0,0,0,0xead8a4,'',0,0,0,false,false);
      _pbox(d,.055,0,0,5,.016,.28,0,0,0,0xead8a4,'',0,0,0,false,false);
    }
  });
}
// Interior furniture tucked cleanly into building corners so doors (x+-1.5) and center loot stay clear.
function dressShell(x,y,z,w,d,kind){
  const lx=w/2-1.15,lz=d/2-1.55;
  smallProps(()=>{
    if(kind==='house'){
      prop.rug(x,y,z,0,Math.min(3.4,w*.34),Math.min(2.6,d*.28),((Math.abs(x+z)|0)%2)?0x9c3e32:0x346278);
      if(w>=9&&d>=9){
        prop.bed(x-lx,y,z-lz,0,0x48708a);
        prop.table(x+lx-.2,y,z+lz,Math.PI/2);
        prop.shelves(x+lx,y,z-lz,Math.PI);
      }
      prop.wallLamp(x,y+3.2,z-d/2+.3,0);
    }else if(kind==='barracks'){
      for(const sz of [-6.2,-2.2,2.2,6.2]){
        prop.bunk(x-lx,y,z+sz,Math.PI/2);
        if(sz!==2.2)prop.bunk(x+lx,y,z+sz,-Math.PI/2);
      }
      prop.table(x-lx+.2,y,z,Math.PI/2);
      prop.wallLamp(x,y+3.5,z-d/2+.3,0);prop.wallLamp(x,y+3.5,z+d/2-.3,Math.PI);
    }else if(kind==='garage'){
      prop.carLift(x-8,y,z-4.5,0);prop.carLift(x+8,y,z+4.5,0);
      prop.toolBench(x-13.6,y,z+4,Math.PI/2);prop.toolBench(x+13.6,y,z-4,-Math.PI/2);
      prop.cableDrum(x-12.5,y,z-6.5,0);prop.barrel(x+12.5,y,z+6.5,0,0xc84830);
    }else if(kind==='tech'){
      prop.controlBox(x-lx+.2,y+1.1,z-lz,Math.PI/2);prop.shelves(x+lx,y,z-lz,Math.PI,0x58626c);
      prop.table(x+lx-.2,y,z+lz,Math.PI/2);prop.wallLamp(x,y+3.4,z-d/2+.3,0);
    }
  });
}
// Building you can enter: a 3 m door on both z sides, a window strip on both x sides.
function shell(x,y,z,w,d,h,col,roof,wsf,rsf,furn){const side=(w-3)/2,L=d-1;
  for(const s of [-1,1]){const zz=z+s*(d/2-.25),xx=x+s*(w/2-.25);
    for(const e of [-1,1])addBox(x+e*(1.5+side/2),y,zz,side,h,.5,col,wsf);addBox(x,y+3,zz,3,h-3,.5,col,wsf);
    addBox(xx,y,z,.5,1.2,L,col,wsf);addBox(xx,y+2.6,z,.5,h-2.6,L,col,wsf);for(const e of [-1,0,1])addBox(xx,y+1.2,z+e*(L/2-.5),.5,1.4,1,col,wsf)}
  addBox(x,y+h,z,w+.8,.4,d+.8,roof,rsf||'roof');loot(x,y,z);
  if(furn)dressShell(x,y,z,w,d,furn)}
function house(x,z,w,d,col,loft,wsf){shell(x,0,z,w,d,4,col,pc(6),wsf||'plaster','roof','house');stairs(x+w/2+1.4,z+4,0,-1,8,2,pc(2));
  if(loft)shell(x,4.4,z,w*.55,d*.55,3.4,pc(3),pc(6),wsf||'plaster','roof');else{loot(x,4.4,z);addBox(x-w/2+.2,4.4,z,.4,1,d,pc(1),'stone')}}
function tree(x,z){
  const k=srand()*2,c=TREEC[(srand()*3)|0],h=5.8+k*1.5,turn=(x*13+z*7)%6.28;
  const isPine=TH===THEMES.blacksite||(x<-55&&z<-55),H=isPine?h+(TH===THEMES.blacksite?.8:1.2):h;
  solids.push({min:[x-.45,0,z-.45],max:[x+.45,3.6+k,z+.45],col:TRUNK});
  // Canopy hitbox sits above pilot head height (2 m) so walking stays clear while high-ground sightlines are blocked.
  const cr=isPine?1.35:Math.min(2.1,H*.27),cy0=isPine?Math.max(2.3,H*.32):H*.52;
  solids.push({min:[x-cr,cy0,z-cr],max:[x+cr,H*.92,z+cr],col:c,surf:'grass'});
  if(isPine){
    prop.pine(x,0,z,turn,H);
    if(TH===THEMES.blacksite)smallProps(()=>prop.snowPile(x,0,z,turn,.75));
  }else prop.leafyTree(x,0,z,turn,H);
}
function rock(x,z){
  const s=1.6+srand()*2.6,top=srand()<.4;
  solids.push({min:[x-s/2,0,z-s*.4],max:[x+s/2,s*.6,z+s*.4],col:pc(1)});
  prop.rock(x,0,z,(x*17+z*23)%6.28,s*(top?.62:.52));
}
// Places n props in a square around cx,cz, away from buildings, roads and extraction points.
function sprinkle(n,cx,cz,R,fn){const lim=HALF-8;let k=0;for(let t=0;t<n*12&&k<n;t++){const x=cx+(srand()*2-1)*R,z=cz+(srand()*2-1)*R;
  if(Math.abs(x)>lim||Math.abs(z)>lim||Math.abs(x)<7||Math.abs(z)<7||!boxFree(x,0,z,4,16,4,1)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<9))continue;fn(x,z);k++}}
function truck(x,z){
  solids.push({min:[x-1.5,0,z-4],max:[x+1.5,1,z+4],col:pc(1)},{min:[x-1.5,1,z-1.7],max:[x+1.5,3,z+3.9],col:pc(6)},{min:[x-1.3,1,z-3.9],max:[x+1.3,2.4,z-2.1],col:pc(4)});
  prop.truck(x,0,z,0,pc(6));
}
const cover=(x,z)=>{
  solids.push({min:[x-1,0,z-1],max:[x+1,2,z+1],col:pc(4)},{min:[x+1.4,0,z-.7],max:[x+3.4,1.2,z+1.3],col:pc(2)});
  prop.crate(x,0,z,0,[2,2,2],pc(4));
  smallProps(()=>{prop.crate(x+2.4,0,z+.3,0,[2,1.2,2],pc(2))});
};
// Helper to replace a static box's visual with a custom prop while preserving its exact solid footprint.
function bigBoxSolid(x,y,z,w,h,d,col){solids.push({min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2],col})}

function dressValley(){
  const rng=srng(27011);
  // 1. Citadel: banners on all 4 sides + lit rotating/pulsing beacon atop the central spire
  for(const [bx,bz,t] of [[0,6.6,0],[0,-6.6,Math.PI],[6.6,0,Math.PI/2],[-6.6,0,-Math.PI/2]]){
    prop.banner(bx,12.2,bz,t,2.4,4.6,0xc84430);
    prop.banner(bx*2.1,7.2,bz*2.1,t,2.0,4.2,0x2f8f8a);
  }
  prop.beacon(0,25.2,0,0xffaa2a);
  smallProps(()=>{
    for(const s of [-1,1]){prop.streetLamp(3.4,0,s*25.5,s>0?Math.PI:0,5.6);prop.streetLamp(-3.4,0,s*25.5,s>0?Math.PI:0,5.6)}
  });

  // 2. Northgate: residential cross streets (between house rows, split around main road), porches, gardens & fences
  for(const sz of [-129,-107])for(const s of [-1,1])_pbox(s*30,.02,sz,0,51,.04,5.4,0,0,0,TH.road,'asphalt',0,0,0,false,false);
  [-140,-118,-96].forEach((z,r)=>[-44,-22,22,44].forEach((x,c)=>{
    const fz=r===0?z+6:z-6,ft=r===0?0:Math.PI;
    prop.porch(x,0,fz,ft,5.4,0x7c5432);
    smallProps(()=>{
      prop.garden(x-5.2,0,fz+(r===0?2.6:-2.6),ft,3.4,2.0);
      prop.picketFence(x+4.8,0,fz+(r===0?3.4:-3.4),ft,4.4,0xf0eadc);
      prop.shutters(x-4.2,2.2,fz,ft,1.3,1.5,(r+c)%2?0x3e6a7a:0x5a7a4a);
      prop.shutters(x+4.2,2.2,fz,ft,1.3,1.5,(r+c)%2?0x3e6a7a:0x5a7a4a);
    });
  }));
  smallProps(()=>{
    for(const z of [-130,-107])for(const x of [-33,-11,11,33])prop.streetLamp(x,0,z,0,5.4);
  });

  // 3. Harbor Yard: quay water edge along east wall, crane truss detail, dock bollards & warehouse signs
  const hwg=new THREE.PlaneGeometry(16,112);hwg.rotateX(-Math.PI/2);
  const hwm=new THREE.Mesh(hwg,_waterMat(0x2884b4));hwm.position.set(170,.05,0);animG.add(hwm);
  animItems.push({t:'water',m:hwm,y0:.05,ph:2.1});
  _pbox(161.6,0,0,0,1.2,.45,112,0,.22,0,0x6e7478,'concrete',0,0,0,false,false);
  smallProps(()=>{
    for(let z=-48;z<=48;z+=16){
      prop.ropeCoil(161.4,.45,z,Math.PI/2);
      prop.buoy(167,.1,z+6,0,z%32===0?0xff5a4a:0xffd27a);
    }
    prop.shopSign(120,6.2,54.8,Math.PI,4,false);
    prop.forklift(102,0,52,Math.PI/4,0xd99e28);
    prop.forklift(138,0,52,-Math.PI/4,0xc84a30);
    prop.pipes(103,5.2,64,-Math.PI/2,14,false);
    prop.vent(137,5.4,64,Math.PI/2,2.0);
  });
  // Extra crane cables & blinking mast lights on the two Harbor cranes
  for(const x of [104,140]){
    _pbox(x,22.9,0,0,2.8,.4,48,0,0,0,0x343a40,'metal',0,0,0,false,false);
    prop.antenna(x,23.5,-22,0,4.5,true);prop.antenna(x,23.5,22,0,4.5,true);
    for(const sz of [-1.2,1.2])_pcyl(x,15,sz,0,.06,.06,7,5,0,3.5,0,0x2a2e32,'metal',0,0,0,false,false);
  }

  // 4. Silo Farm: crop rows (1 instanced mesh!), tractor, turning windmill & barn accents
  prop.windmill(8,0,134,.35,21);
  prop.tractor(-14,0,122,.4,0xc83e2a);
  prop.tractor(16,0,136,-.6,0x3f7a44);
  smallProps(()=>{
    prop.picketFence(-48,0,122,Math.PI/2,48,0x8a643c);
    prop.picketFence(50,0,122,Math.PI/2,48,0x8a643c);
    prop.cart(-14,0,104,0,[2.8,1.3,1.7]);
    prop.warnSign(-25,4.2,96.7,Math.PI,3,false);
  });
  // Instanced crop rows across open Silo Farm fields (1 draw call for ~320 golden stalks)
  const crops=[];
  for(const fx of [-66,-60,-54,58,64,70])for(let fz=92;fz<=148;fz+=2.8){
    if(!boxFree(fx,0,fz,1.2,1,1.2,.6))continue;
    crops.push({x:fx+(rng()-.5)*.4,y:.38,z:fz+(rng()-.5)*.4,ry:rng()*6.28,sx:.9,sy:.85+rng()*.35,sz:.9,col:fz%5.6<2.8?0xdcb848:0x9eb844});
  }
  for(let fx=-18;fx<=18;fx+=4)for(let fz=146;fz<=164;fz+=3.2){
    if(!boxFree(fx,0,fz,1.2,1,1.2,.6))continue;
    crops.push({x:fx,y:.38,z:fz,ry:rng()*6.28,sx:.9,sy:.9+rng()*.3,sz:.9,col:0xdcb848});
  }
  const cg=new THREE.ConeGeometry(.38,.82,5);addInstanced(cg,wmat(0xffffff,'grass'),crops,true);

  // 5. Quarry: yellow digger, inclined conveyor belt & gravel heaps
  prop.digger(-118,0,-3,.65);
  prop.conveyor(-128,0,4,Math.PI/2,20,7.2);
  prop.gravelHeap(-104,0,22,4.8,3.2,0xb4a07e);
  prop.gravelHeap(-134,0,-14,5.4,3.6,0xa89472);
  prop.gravelHeap(-106,0,-18,4.0,2.6,0xc2ae8c);
  smallProps(()=>{
    prop.mineCart(-112,0,4,.3);prop.warnSign(-102,0,0,Math.PI/2,1,true);
    prop.ropeBridge(-132.5,8.8,-32,-100.5,-32);prop.ropeBridge(-135.5,8.8,37,-102.5,37);
  });

  // 6. Relay: dishes on all 4 corner towers (offset from loot!) + giant central dish + blinking beacons
  for(const a of [-1,1])for(const b of [-1,1]){
    const tx=115+a*18,tz=-115+b*18;
    prop.satDish(tx+a*2.4,18.6,tz+b*2.4,Math.atan2(-a,-b),2.0);
    prop.antenna(tx-a*2.6,18.6,tz-b*2.6,0,6.5,true);
  }
  prop.satDish(115,5.4,-115,.55,4.2);
  prop.cable(97,17,-133,133,17,-133,1.2);prop.cable(97,17,-97,133,17,-97,1.2);
  prop.cable(97,17,-133,97,17,-97,1.2);prop.cable(133,17,-133,133,17,-97,1.2);

  // 7. Pine Rows: log piles, crackling campfire & log benches in the clearing between the 4 cabins
  prop.campfire(-115,0,-115);
  prop.logPile(-104,0,-115,Math.PI/2);prop.logPile(-126,0,-115,Math.PI/2);
  smallProps(()=>{
    prop.fallenLog(-115,0,-111.6,0,2.6);prop.fallenLog(-115,0,-118.4,0,2.6);
    prop.fallenLog(-111.6,0,-115,Math.PI/2,2.4);
  });

  // 8. Refinery: towering flare stack with animated flame + cylindrical pipework & ladders
  prop.flareStack(146,0,138,32);
  // Detailed pipe bundles with red valves along the overhead refinery pipeways
  for(const pz of [113,115.5]){
    _pcyl(114,5.55,pz,0,.52,.52,62,10,0,0,0,pz<114?0xb5503a:0x2f8f8a,'metal',0,0,Math.PI/2);
    for(let px=88;px<=140;px+=13){
      _pcyl(px,5.55,pz,0,.62,.62,.24,10,0,0,0,0x444c52,'metal',0,0,Math.PI/2);
      _pbox(px,2.5,pz,0,.45,5,.45,0,0,0,0x444c52,'metal',0,0,0,false,false);
    }
  }
  smallProps(()=>{
    prop.pipes(114,3.2,141.8,Math.PI,14,false);
    prop.warnSign(104,2.8,141.8,Math.PI,1,false);
    prop.barrel(95,0,113,0,0xd94f2b);prop.barrel(96.1,0,113.5,0,0x2f8f8a);
  });

  // 9. Old Ruins: broken fluted columns, hanging ivy/vines & guardian statues
  prop.statue(-115,0,108,Math.PI);
  prop.statue(-126,0,108,Math.PI/2);
  for(const [cx,cz,ch] of [[-122,94,5.4],[-108,94,4.2],[-122,122,4.8],[-108,122,5.8],[-136,108,4.0],[-94,108,4.6]]){
    if(boxFree(cx,0,cz,2,5,2,.4))prop.brokenColumn(cx,0,cz,rng()*6,ch);
  }
  for(const z of [94,122]){
    prop.vines(-115,8.0,z+1.0,0,8.5,5.5);
    prop.vines(-115,8.0,z-1.0,Math.PI,8.5,5.0);
  }
  smallProps(()=>{
    for(let k=0;k<12;k++){
      const x=-142+rng()*56,z=86+rng()*56;
      if(!boxFree(x,0,z,1.6,1,1.6,.4))continue;
      if(k%2)prop.mossyStone(x,0,z,rng()*6,.9);else prop.rubble(x,0,z,rng()*6);
    }
  });

  // 10. Terrain landmarks: Riftspire Peak summit beacon & Rift Chasm gorge rails/signs
  prop.beacon(130,5.5,-60.8,0xffaa2a);prop.antenna(134.5,5.5,-60.8,0,5.5,true);
  smallProps(()=>{
    prop.sandbags(126,5.5,-59.5,0,3.6,3);
    prop.railing(-134.4,2.5,-68,Math.PI/2,9.2,0x8a6a44);prop.railing(-129.6,2.5,-68,Math.PI/2,9.2,0x8a6a44);
    prop.warnSign(-127,2.5,-74,0,1,true);
  });

  // 11. Instanced meadow grass tufts scattered across Rift Valley (1 draw call for ~460 tufts)
  const tufts=[];
  for(let k=0;k<460;k++){
    const x=(rng()*2-1)*168,z=(rng()*2-1)*168;
    if(Math.abs(x)<10||Math.abs(z)<10||(x>80&&Math.abs(z)<56)||!boxFree(x,0,z,.8,.8,.8,.5))continue;
    tufts.push({x,y:.22,z,ry:rng()*6.28,sx:.8+rng()*.55,sy:.7+rng()*.55,sz:.8+rng()*.55,col:k%3===0?0x5c8c3c:k%3===1?0x6c9c44:0x4e7c34});
  }
  const gg=new THREE.ConeGeometry(.32,.52,4);addInstanced(gg,wmat(0xffffff,'grass'),tufts,true);
  dressWallFeet('valley',27);
}

function dressBlacksite(){
  const rng=srng(28019);
  // 1. Reactor hall details: catwalk safety railings, caution signs, wall pipes & vents
  smallProps(()=>{
    for(const s of [-1,1]){
      prop.railing(0,5.4,s*13.4,0,28,0xf2a81d);
      prop.railing(s*13.9,5.4,0,Math.PI/2,24,0xf2a81d);
      prop.warnSign(s*14,3.2,21.6,Math.PI,2,false);
      prop.warnSign(s*14,3.2,-21.6,0,2,false);
      prop.controlBox(s*21.2,1.2,8,s>0?-Math.PI/2:Math.PI/2);
      prop.pipes(s*21.5,8.5,0,s>0?-Math.PI/2:Math.PI/2,34,false);
    }
  });

  // 2. Barracks exterior icicles, lamps & snowdrifts
  smallProps(()=>{
    for(let i=0;i<6;i++){
      const x=-75+i*30;
      prop.icicles(x,4.5,-89.6,0,10);prop.icicles(x,4.5,-110.4,Math.PI,10);
      prop.wallLamp(x+3.5,3.2,-89.7,0);prop.snowPile(x-6.2,0,-89.2,0,.95);
    }
  });

  // 3. Motor Pool exterior signs, floodlights & vents
  smallProps(()=>{
    for(const s of [-1,1]){
      prop.warnSign(100,4.8,s*19.8,s>0?Math.PI:0,3,false);
      prop.vent(84.8,5.2,s*30,-Math.PI/2,2.2);prop.vent(115.2,5.2,s*30,Math.PI/2,2.2);
      prop.floodlight(83,0,s*18,s>0?Math.PI/4:3*Math.PI/4,6.4);
    }
  });

  // 4. Rail Yard: continuous steel rails & sleepers under all 3 tracks + signals + overhead cables
  for(const z of [88,100,112])prop.rails(-54,0,z,68,z);
  smallProps(()=>{
    for(const z of [84,94,106,116])prop.signalLight(-52,0,z,Math.PI/2);
    for(const x of [-30,0,30])prop.streetLamp(x,1,126.5,Math.PI,5.6);
    prop.crate(-14,1,124,0,[2.2,1.6,2.2],pc(2));prop.crate(14,1,124,0,[2.2,1.6,2.2],pc(4));
  });
  prop.cable(-48,7.8,88,-48,7.8,112,.8);prop.cable(0,7.8,88,0,7.8,112,.8);prop.cable(48,7.8,88,48,7.8,112,.8);

  // 5. Cold Storage exterior refrigeration pipes, vents & long eaves icicles
  smallProps(()=>{
    for(const s of [-1,1]){
      prop.icicles(-87.7,9.0,s*27,Math.PI/2,28);prop.icicles(-112.3,9.0,s*27,-Math.PI/2,28);
      prop.pipes(-87.7,6.2,s*27,Math.PI/2,26,false);
      prop.vent(-100,6.4,s*45.3,s>0?0:Math.PI,2.6);
      prop.warnSign(-94,3.4,s*8.8,s>0?Math.PI:0,1,false);
    }
  });

  // 6. Comms tower: giant rooftop dish, blinking beacon, deck dishes (clear of loot at x=111) & railings
  prop.satDish(106,34,-100,-.65,4.6);
  prop.antenna(106,34,-100,0,7.5,true);
  for(const y of [12.6,24.6]){
    prop.satDish(101.5,y,-104,Math.PI*.75,1.8);
    prop.railing(106,y,-106.8,0,13.6,0xc9d1d6);prop.railing(106,y,-93.2,0,13.6,0xc9d1d6);
  }
  prop.cable(106,24,-100,106,5,-78,1.2);

  // 7. Helipad: painted H pad circle + military helicopter parked cleanly beside the pad!
  _psign(100,.63,100,0,10,10,0,0,0,'e1',false,0,false,-Math.PI/2);
  prop.helicopter(82,0,113,.55);
  smallProps(()=>{
    for(const sx of [-11,11])for(const sz of [-11,11])_pcyl(100+sx,.6,100+sz,0,.28,.32,.22,8,0,.11,0,0xf2a81d,'',0,0,0,true,false);
    prop.floodlight(112,0,88,-Math.PI/4,6.4);prop.floodlight(88,0,88,Math.PI/4,6.4);
  });

  // 8. Bunkers: camo netting, roof vents & snowdrifts
  smallProps(()=>{
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=-98+a*16,z=100+b*16;
      prop.vent(x,3.8,z,0,1.6);prop.netting(x,0,z+b*5.2,b>0?0:Math.PI,4.2,2.6);
      prop.warnSign(x-3.2,2.2,z+b*5.1,b>0?0:Math.PI,3,false);
    }
  });

  // 9. Checkpoint: watchtower floodlights, ladders, raised striped boom barriers & parked snowmobiles
  for(const [tx,tz] of [[-108,-84],[-108,-116]]){
    prop.floodlight(tx+2.6,9.6,tz,Math.PI/2,2.4);
    prop.floodlight(tx-2.6,9.6,tz,-Math.PI/2,2.4);
    prop.railing(tx,9.6,tz-3.8,0,7.6,0xc9d1d6);prop.railing(tx,9.6,tz+3.8,0,7.6,0xc9d1d6);
    prop.ladder(tx-2.1,0,tz,-Math.PI/2,9.2);
  }
  prop.barrier(-108,0,-94,Math.PI/2,4.4);
  prop.barrier(-108,0,-106,-Math.PI/2,4.4);
  smallProps(()=>{
    prop.warnSign(-105.5,0,-90,Math.PI/2,3,true);
    prop.snowmobile(-122,0,-86,.35,0xe04f3a);
    prop.snowmobile(-122,0,-114,-.4,0x3aa0ff);
  });

  // 10. Terrain landmarks: Frostcrag Ridge summit beacon/antenna & Glacier Cut gorge rails/signs
  prop.beacon(52,4.0,-124,0xf2a81d);prop.antenna(56,4.0,-124,0,5.0,true);
  smallProps(()=>{
    prop.sandbags(48,4.0,-122,0,3.4,3);
    prop.railing(111.6,2.5,64,Math.PI/2,9.2,0xc9d1d6);prop.railing(116.4,2.5,64,Math.PI/2,9.2,0xc9d1d6);
    prop.warnSign(118,2.5,58,0,2,true);
  });

  // 11. Mark every extraction point with painted ground ring and blinking corner beacons
  EXTPTS.forEach((e,idx)=>{
    const ey=Math.max(e[1],.045);
    prop.extractZone(e[0],ey,e[2],idx===0);
  });

  // 11. Instanced frost/snowdrift mounds scattered across Blacksite (1 draw call for ~300 drifts)
  const drifts=[];
  for(let k=0;k<300;k++){
    const x=(rng()*2-1)*140,z=(rng()*2-1)*140;
    if(Math.abs(x)<10||Math.abs(z)<10||!boxFree(x,0,z,1.4,.8,1.4,.8)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    drifts.push({x,y:.14,z,ry:rng()*6.28,sx:.9+rng()*.8,sy:.28+rng()*.2,sz:.8+rng()*.7,col:k%2?0xf2f7fb:0xdbe6ef});
  }
  const sg=new THREE.SphereGeometry(.65,7,5);addInstanced(sg,wmat(0xffffff,'snow'),drifts,true);
  dressWallFeet('blacksite',28);
}

LAYOUTS.valley=()=>{
  roads(168);
  poi('Citadel',0,0,34);for(let k=0;k<6;k++){const s=44-k*5;addBox(0,0,0,s,(k+1)*1.2,s,pc(k%2?0:1),'stone')}
  stairs(0,24.5,0,-1,15,5,pc(2));stairs(0,-24.5,0,1,15,5,pc(2));shell(0,7.2,0,13,13,5,pc(3),pc(6),'stone','roof','tech');addBox(0,12.6,0,3,12,3,pc(5),'stone');addBox(0,24.6,0,7,.6,7,pc(4),'stone');
  poi('Northgate',0,-118,56);[-140,-118,-96].forEach((z,r)=>[-44,-22,22,44].forEach((x,c)=>house(x,z,12,12,pc([0,3,0,1][c]),(r+c)%2===0)));
  poi('Harbor Yard',120,0,52);
  for(let i=0;i<6;i++){const x=90+i*12;for(const z of [-40,-28,-16,16,28,40]){if(srand()<.2)continue;const n=1+((srand()*3)|0);for(let k=0;k<n;k++){const col=pc([4,5,6,0][(srand()*4)|0]);bigBoxSolid(x,k*2.6,z,3,2.6,8,col);prop.container(x,k*2.6,z,0,3,2.6,8,col)}}loot(x+6,0,-34);loot(x+6,0,22)}
  for(const x of [104,140]){addBox(x,0,-22,1.6,22,1.6,pc(4),'metal');addBox(x,0,22,1.6,22,1.6,pc(4),'metal');addBox(x,22,0,2.4,1.5,48,pc(4),'metal');addBox(x,15,0,4,4,3,pc(1),'metal')}
  shell(120,0,64,34,18,8,pc(1),pc(5),'corrugated','metal','tech');loot(110,0,64);loot(130,0,64);
  poi('Silo Farm',0,118,58);shell(-34,0,110,18,26,8,pc(6),pc(1),'planks','roof','tech');shell(34,0,126,18,26,8,pc(6),pc(1),'planks','roof','tech');loot(-34,0,102);loot(34,0,118);house(-30,146,12,12,pc(3),true);
  for(const x of [20,30]){bigBoxSolid(x,0,100,6,16,6,pc(3));bigBoxSolid(x,16,100,7,1,7,pc(1));prop.silo(x,0,100,3,17,pc(3))}
  for(let i=0;i<4;i++)for(const s of [-1,1]){const hx=s*(52+i*6),hz=100+(i%3)*14;bigBoxSolid(hx,0,hz,3,1.6,3,0xd8b84a);prop.hayBale(hx,0,hz,i*.7,3,1.6,3)}
  for(const x of [-48,50])addBox(x,0,122,.4,1.2,50,pc(2),'planks');
  poi('Quarry',-120,0,56);for(const [x,z,s] of [[-95,-34,26],[-140,-30,30],[-98,36,24],[-142,38,28]]){for(let k=0;k<4;k++)addBox(x,0,z,s-k*5,(k+1)*2.2,s-k*5,k%2?0xc7b48e:0xb09a74,'sandstone');loot(x,8.8,z)}
  addBox(-116.5,8.3,-32,32,.5,4,pc(2),'planks');addBox(-119,8.3,37,33,.5,4,pc(2),'planks');cover(-118,12);cover(-112,-14);loot(-118,0,-32);loot(-119,0,37);
  poi('Relay',115,-115,42);for(const a of [-1,1])for(const b of [-1,1]){addBox(115+a*18,0,-115+b*18,5,18,5,pc(1),'metal');addBox(115+a*18,18,-115+b*18,9,.6,9,pc(4),'metal');loot(115+a*18,18.6,-115+b*18)}
  for(const s of [-1,1]){addBox(115,18.1,-115+s*18,27,.5,3,pc(0),'metal');addBox(115+s*18,18.1,-115,3,.5,27,pc(0),'metal')}shell(115,0,-115,16,16,5,pc(3),pc(5),'concrete','metal','tech');cover(98,-112);cover(130,-120);
  poi('Pine Rows',-115,-115,48);for(const a of [-1,1])for(const b of [-1,1])house(-115+a*20,-115+b*20,10,10,pc(2),a===b,'planks');sprinkle(34,-115,-115,46,tree);
  poi('Refinery',115,115,46);for(let i=0;i<3;i++)for(const z of [98,128]){const tx=92+i*22,col=pc(i%2?3:0);bigBoxSolid(tx,0,z,10,9,10,col);bigBoxSolid(tx,9,z,7,1,7,pc(4));prop.tank(tx,0,z,0,4.9,10,col);loot(103+i*22,0,z)}
  bigBoxSolid(114,5,113,62,1,1.2,pc(6));bigBoxSolid(114,5,115.5,62,1,1.2,pc(5));shell(114,0,148,18,12,5,pc(1),pc(6),'corrugated','metal','tech');stairs(84,113.6,1,0,10,2,pc(2));
  poi('Old Ruins',-115,115,48);for(let i=0;i<5;i++)for(let j=0;j<5;j++){if(srand()<.25)continue;const x=-143+i*14,z=87+j*14,h=2+srand()*4;addBox(x,0,z,6,h,.9,pc(0),'moss');if(srand()<.6)addBox(x-2.5,0,z+3,.9,h*.7,5,pc(3),'stone');loot(x,0,z-3)}
  for(const z of [94,122]){for(const s of [-1,1])addBox(-115+s*4,0,z,1.6,8,1.6,pc(1),'stone');addBox(-115,8,z,11,1.4,2,pc(0),'moss')}
  for(const a of [-1,1])for(const b of [-1,1]){house(a*62,b*56,12,12,pc(a===b?0:3),a!==b);cover(a*38,b*36)}
  // Continuous terrain elevation: Riftspire Peak ridge, Rift Chasm gorge & rolling valley hills.
  terrainPeak(130,-68,60,42,11,0x769454,'grass',0x8a8f86,'stone',0x9a8b72,'stone');
  terrainGorge(-132,-68,46,10,15,5,0x9e8c6e,'sandstone',0x8a6a44,'planks');
  terrainHill(-68,-162,26,22,2,0x789854,'grass',5.4,5.4);
  terrainHill(74,-158,32,26,3,0x749452,'grass',5.4,5.2,0x8c8f82,'stone');
  terrainHill(76,-104,28,26,3,0x789854,'grass',5.4,5.4);
  terrainHill(-28,-68,28,24,3,0x749654,'grass',5.6,5.2);
  terrainHill(-64,-20,24,20,2,0x7b9a58,'grass',5.4,5.2);
  terrainHill(-68,22,26,22,3,0x769454,'grass',5.4,5.2);
  terrainHill(66,24,28,24,3,0x789854,'grass',5.4,5.2);
  terrainHill(-128,68,38,24,3,0x8e8670,'stone',5.6,5.2,0x789456,'grass');
  terrainHill(28,72,28,24,3,0x7a9a56,'grass',5.4,5.2);
  terrainHill(-26,72,26,22,2,0x7a9858,'grass',5.6,5.2);
  terrainHill(156,86,24,20,2,0x8a8e82,'stone',5.4,5.2);
  terrainHill(156,-154,32,28,4,0x769454,'grass',5.4,5.2,0x8a8f86,'stone');
  sprinkle(60,0,0,168,tree);sprinkle(46,0,0,168,rock);
  dressValley()};

LAYOUTS.blacksite=()=>{
  EXTPTS.push([100,.62,100],[-132,.02,-132],[132,.02,-132],[-132,.02,132],[0,.02,76]);
  roads(138);
  poi('Reactor',0,0,40);shell(0,0,0,44,44,12,pc(0),pc(1),'concrete','metal');
  bigBoxSolid(0,0,0,8,9,8,pc(6));bigBoxSolid(0,9,0,5,2,5,pc(4));prop.reactorCore(0,0,0);
  addBox(0,5,-16,38,.4,5,pc(3),'metal');addBox(0,5,16,38,.4,5,pc(3),'metal');addBox(-16.5,5,0,5,.4,27,pc(3),'metal');addBox(16.5,5,0,5,.4,27,pc(3),'metal');stairs(-13,12.2,1,0,10,2.5,pc(2));stairs(13,-12.2,-1,0,10,2.5,pc(2));
  loot(9,0,0);loot(-9,0,4);loot(0,5.4,-16);loot(0,5.4,16);loot(16.5,5.4,0);
  for(const s of [-1,1])for(const e of [-1,1]){addBox(s*62,0,e*34.5,1,5,55,pc(1),'concrete');addBox(e*34.5,0,s*62,55,5,1,pc(1),'concrete');cover(s*36,e*38);truck(s*48,e*20)}
  poi('Barracks',0,-100,70);for(let i=0;i<6;i++){const x=-75+i*30;shell(x,0,-100,14,20,4.5,pc(i%2?3:0),pc(6),'concrete','metal','barracks');loot(x,0,-105);addBox(x+3.5,0,-96,2,.8,4,pc(2),'planks')}
  poi('Motor Pool',100,0,46);for(const s of [-1,1]){shell(100,0,s*30,30,20,7,pc(6),pc(1),'corrugated','metal','garage');loot(92,0,s*30);loot(108,0,s*30)}for(let i=0;i<5;i++)truck(84+i*9,i%2?9:-9);
  poi('Rail Yard',0,108,62);[88,100,112].forEach((z,r)=>{for(let i=0;i<6;i++){if(srand()<.25)continue;const x=-42+i*17+r*3,col=pc([2,5,6][r]);bigBoxSolid(x,0,z,14,3.6,3.2,col);prop.wagon(x,0,z,0,14,3.6,3.2,col);if(srand()<.3)addBox(x,3.6,z,4,1,2,pc(1),'metal')}loot(-20,0,z+6);loot(24,0,z-6)});
  addBox(0,0,124,90,1,6,pc(3),'concrete');house(-28,138,12,12,pc(0),false,'concrete');house(28,138,12,12,pc(0),true,'concrete');
  poi('Cold Storage',-100,0,48);for(const s of [-1,1]){shell(-100,0,s*27,24,36,9,pc(3),pc(6),'corrugated','metal');for(const x of [-106,-94])for(const e of [-1,1]){bigBoxSolid(x,0,s*27+e*8,2,3,9,pc(2));prop.coldRack(x,0,s*27+e*8,0,2,3,9)}loot(-100,0,s*27+8);loot(-100,0,s*27-8)}
  poi('Comms',104,-100,34);addBox(106,0,-100,6,34,6,pc(1),'metal');for(const y of [12,24])addBox(106,y,-100,14,.6,14,pc(4),'metal');loot(111,12.6,-100);loot(111,24.6,-100);shell(106,0,-78,12,12,4.5,pc(0),pc(5),'concrete','metal','tech');
  poi('Helipad',100,100,32);addBox(100,0,100,24,.6,24,pc(1),'concrete');addBox(100,.6,88.5,24,.4,1,pc(4),'metal');shell(124,0,104,12,12,4.5,pc(0),pc(6),'concrete','metal','tech');cover(84,86);
  poi('Bunkers',-100,100,42);for(const a of [-1,1])for(const b of [-1,1]){const x=-98+a*16,z=100+b*16;shell(x,0,z,10,10,3.4,pc(1),pc(1),'concrete','concrete');bigBoxSolid(x,0,z+b*8.5,6,1.2,1,pc(2));prop.sandbags(x,0,z+b*8.5,0,5.8,4)}loot(-98,0,100);
  poi('Checkpoint',-112,-100,30);for(const [x,z] of [[-108,-84],[-108,-116]]){addBox(x,0,z,4,9,4,pc(1),'concrete');addBox(x,9,z,8,.6,8,pc(4),'metal');loot(x+3,9.6,z+3)}house(-124,-100,12,12,pc(3),true,'concrete');
  // Continuous terrain elevation (scaled to HALF=150): Frostcrag Ridge, Glacier Cut gorge & snow hills.
  terrainPeak(52,-129,44,34,8,0xd6e0e6,'snow',0x6d7880,'stone',0x8d979d,'concrete');
  terrainGorge(114,64,42,10,15,5,0x82909a,'stone',0x6d7880,'metal');
  terrainHill(-52,-129,32,24,3,0xdce4ea,'snow',5.4,5.2);
  terrainHill(-80,-64,24,20,2,0xd8e2e8,'snow',5.4,5.2);
  terrainHill(78,-64,22,20,2,0xd8e2e8,'snow',5.2,5.2);
  terrainHill(-128,-28,22,28,3,0xd6e0e6,'snow',5.2,5.4,0x8d979d,'stone');
  terrainHill(-128,28,22,28,2,0xdce4ea,'snow',5.2,5.4);
  terrainHill(-80,64,24,20,2,0xd8e2e8,'snow',5.4,5.2);
  terrainHill(76,134,32,22,3,0xd6e0e6,'snow',5.4,5.2,0x8d979d,'stone');
  terrainHill(-64,134,28,20,2,0xdce4ea,'snow',5.4,5.2);
  sprinkle(44,0,0,138,tree);sprinkle(36,0,0,138,rock);
  dressBlacksite()};

/* ---------- T24 large maps: Neon Sprawl & Sunspire ---------- */
// Stairs starting at an arbitrary floor height y0 (leaves headroom underneath when y0 > 0).
function stairsAt(x0,y0,z0,dx,dz,n,width,col,sf){
  for(let i=0;i<n;i++){
    const by=y0>0?y0+i*.5:0,bh=y0>0?.5:(i+1)*.5;
    if(dx)addBox(x0+dx*(i+.5),by,z0,1,bh,width,col,sf);
    else addBox(x0,by,z0+dz*(i+.5),width,bh,1,col,sf);
  }
}
// Multi-story enterable building (2 or 3 floors, 4.4 m per story) with switchback stairs, balconies and roof access.
function multiStory(x,z,w,d,floors,col,roofCol,wsf,rsf,furn){
  const stC=pc(2),bkC=pc(1);
  for(let f=0;f<floors;f++)shell(x,f*4.4,z,w,d,4,col,roofCol,wsf,rsf,f===0?furn:'tech');
  // Floor 0 -> Floor 1 (+x stair to +z balcony)
  addBox(x,4,z+d/2+1.6,w+6.4,.4,2.8,bkC,rsf);
  stairsAt(x+w/2+1.8,0,z+d/2-7.8,0,1,8,2.6,stC,rsf);
  if(floors>=2){
    // Floor 1 -> Floor 2 (-x stair from +z balcony toward -z)
    stairsAt(x-w/2-1.8,4.4,z+d/2+.2,0,-1,8,2.6,stC,rsf);
    if(floors===2){
      addBox(x-w/2-1.8,8.4,z+d/2-9.2,2.8,.4,3,bkC,rsf);
    }else{
      if(d>8)addBox(x-w/2-1.8,8.4,z-d/2-.2+(d-7.6)/2,2.8,.4,d-7.6,bkC,rsf);
      addBox(x,8.4,z-d/2-1.6,w+6.4,.4,2.8,bkC,rsf);
      // Floor 2 -> Roof (+x stair from -z balcony toward +z)
      stairsAt(x+w/2+1.8,8.8,z-d/2-.2,0,1,8,2.6,stC,rsf);
      addBox(x+w/2+1.8,12.8,z-d/2+9.2,2.8,.4,3,bkC,rsf);
    }
  }
  const ry=floors*4.4;
  loot(x,ry,z);
  addBox(x,ry,z+d/2-.2,w*.65,1,.4,bkC,wsf);
  addBox(x,ry,z-d/2+.2,w*.65,1,.4,bkC,wsf);
}
function palm(x,z){
  const h=7.4+srand()*3.2,turn=(x*19+z*11)%6.28;
  solids.push({min:[x-.4,0,z-.4],max:[x+.4,4.2,z+.4],col:0x8a643c});
  prop.palmTree(x,0,z,turn,h);
}
// Outer ring road split cleanly around the main cross avenues so slabs never overlap.
function ringRoad(R){
  const seg=R-9;
  for(const s of [-1,1])for(const e of [-1,1]){
    addBox(e*(4.5+seg/2),0,s*R,seg,.04,7,TH.road,'asphalt');
    addBox(s*R,0,e*(4.5+seg/2),7,.04,seg,TH.road,'asphalt');
  }
}

function dressSprawl(){
  const rng=srng(40013);
  // 1. Spire Core: glowing beacons, antennas, vertical neon strips, holograms & skybridge railings
  prop.beacon(0,13.6,0,0x22e6ff);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const tx=sx*30,tz=sz*30;
    prop.beacon(tx,30.6,tz,sx===sz?0xff2bd6:0x22e6ff);
    prop.antenna(tx+sx*3.2,30.6,tz+sz*3.2,0,8,true);
    prop.neonStrip(tx,14.2,tz-sz*7.2,sz>0?Math.PI:0,12,sx>0?0xff2bd6:0x22e6ff);
    prop.neonStrip(tx,22.5,tz-sz*5.2,sz>0?Math.PI:0,8,0xfff04a);
    smallProps(()=>{
      prop.neonSign(tx,10.2,tz-sz*7.3,sz>0?Math.PI:0,(sx>0?1:0)+(sz>0?2:0),4.2,1.8);
      prop.hologram(sx*14,0,sz*14,sx===sz?0xff2bd6:0x22e6ff,4.2);
      prop.streetLamp(sx*10,0,sz*52,0,6.2);
    });
  }
  smallProps(()=>{
    for(const z of [19.5,23.3,-40.5,-36.7])prop.railing(0,9.2,z,0,40,0x22e6ff);
    for(const x of [-22.9,-19.1,19.1,22.9])prop.railing(x,9.2,-8.6,Math.PI/2,58,0xff2bd6);
  });

  // 2. Neon Market: dense glowing signs, market stalls, awnings, holograms & overhead cables
  [-176,-146,-116].forEach((z,r)=>[-52,-20,20,52].forEach((x,c)=>{
    smallProps(()=>{
      prop.neonSign(x,3.4,z+6.3,0,(r+c)&3,3.8,1.5);
      prop.neonStrip(x,8.6,z+6.3,0,10,(r+c)%2?0xff2bd6:0x22e6ff);
      prop.awning(x,3.1,z-6.3,Math.PI,4.6,(r+c)%2?0xff2bd6:0x22e6ff,0x1d1a30);
      if((r+c)%2===0)prop.vent(x-6.3,5.8,z,-Math.PI/2,1.8);
    });
  }));
  smallProps(()=>{
    for(const x of [-36,36])for(const z of [-161,-131]){
      prop.marketStall(x,0,z,0,[3.6,2.8,2.2],0xff2bd6,0x22e6ff);
      prop.streetLamp(x,0,z+6,0,5.8);
    }
    prop.hologram(0,0,-146,0xfff04a,4.6);
  });
  for(const z of [-176,-146,-116]){
    prop.cable(-52,9.5,z,-20,9.5,z,1.1);prop.cable(20,9.5,z,52,9.5,z,1.1);
  }

  // 3. Skyport (NE): painted H pad, helicopter, control tower dish & floodlights
  _psign(178,.63,-168,0,10,10,0,0,0,'e1',false,0,false,-Math.PI/2);
  prop.helicopter(154,0,-174,.45);
  prop.satDish(146,13.6,-142,-.7,3.2);
  prop.antenna(146,13.6,-142,0,7,true);
  smallProps(()=>{
    for(const sx of [-11,11])for(const sz of [-11,11])_pcyl(178+sx,.6,-168+sz,0,.28,.32,.22,8,0,.11,0,0x22e6ff,'',0,0,0,true,false);
    prop.floodlight(164,0,-154,Math.PI/4,6.4);prop.floodlight(192,0,-154,-Math.PI/4,6.4);
    prop.warnSign(146,3.4,-168,Math.PI/2,3,false);
  });

  // 4. Data Vault (East): server cooling vents, cyan strips, antennas & control consoles
  smallProps(()=>{
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const x=166+sx*20,z=sz*22;
      prop.neonStrip(x,4.4,z+9.3,0,12,0x22e6ff);
      prop.vent(x+sx*9.3,5.2,z,sx>0?Math.PI/2:-Math.PI/2,2.4);
      prop.controlBox(x-sx*9.2,1.2,z,sx>0?-Math.PI/2:Math.PI/2);
    }
    prop.antenna(166,14.6,0,0,9,true);
  });

  // 5. Power Grid (SE): flare stack, chimneys, pipeways, warning signs & reactor catwalk rails
  prop.flareStack(198,0,186,34);
  prop.chimney(132,0,186,22,true);
  smallProps(()=>{
    for(const s of [-1,1]){
      prop.railing(156,5.4,154+s*11.4,0,22,0xfff04a);
      prop.warnSign(156+s*12,3.2,172.5,0,2,false);
      prop.pipes(156,5.4,132,0,28,false);
    }
  });

  // 6. Hab Blocks (South): residential neon trim, street lamps, vents & courtyard holograms
  smallProps(()=>{
    for(const z of [130,174])for(const x of [-54,-18,18,54]){
      prop.neonStrip(x,8.6,z-6.3,Math.PI,10,x<0?0x22e6ff:0xff2bd6);
      prop.vent(x+6.3,5.4,z,Math.PI/2,1.8);
    }
    for(const x of [-36,0,36]){prop.streetLamp(x,0,152,0,6);prop.hologram(x,0,152,0x22e6ff,3.4)}
  });

  // 7. Container Berth (SW): quay water strip along west rim, dock cranes, forklifts & buoys
  const cwg=new THREE.PlaneGeometry(18,108);cwg.rotateX(-Math.PI/2);
  const cwm=new THREE.Mesh(cwg,_waterMat(0x1b6d9e));cwm.position.set(-228,.05,162);animG.add(cwm);
  animItems.push({t:'water',m:cwm,y0:.05,ph:1.4});
  for(const x of [-184,-148]){
    prop.antenna(x,24.6,140,0,5,true);prop.antenna(x,24.6,184,0,5,true);
  }
  smallProps(()=>{
    for(let z=120;z<=204;z+=16){prop.ropeCoil(-218.5,.4,z,0);prop.buoy(-225,.1,z+5,0,0x22e6ff)}
    prop.forklift(-146,0,132,Math.PI/3,0xfff04a);prop.forklift(-182,0,192,-Math.PI/4,0xff2bd6);
  });

  // 8. Overpass (West): highway street lamps, railings, cables & neon signs
  smallProps(()=>{
    for(let z=-52;z<=52;z+=26){
      prop.streetLamp(-174,4.5,z,Math.PI/2,5.6);
      prop.streetLamp(-158,4.5,z,-Math.PI/2,5.6);
      prop.railing(-174.4,4.5,z,Math.PI/2,24,0x22e6ff);
      prop.railing(-157.6,4.5,z,Math.PI/2,24,0xff2bd6);
    }
    prop.neonSign(-166,7.2,-58,Math.PI,1,5.2,2.0);
    prop.neonSign(-166,7.2,58,0,2,5.2,2.0);
  });

  // 9. Transit Yard (NW): steel rails, signal lights, station lamps & overhead catenary cables
  for(const z of [-174,-162,-150])prop.rails(-212,0,z,-112,z);
  smallProps(()=>{
    for(const z of [-178,-168,-156,-146])prop.signalLight(-210,0,z,Math.PI/2);
    for(const x of [-190,-162,-134])prop.streetLamp(x,1,-134,0,5.6);
  });
  for(const x of [-196,-162,-128])prop.cable(x,7.6,-174,x,7.6,-150,.7);

  // 10. Terrain landmarks: Skyline Deck summit beacon/neon & Subway Cut overpass rails/signs
  prop.beacon(94,5.0,-32,0x22e6ff);prop.antenna(98,5.0,-32,0,6.0,true);
  smallProps(()=>{
    prop.neonStrip(94,5.0,-28.5,0,8,0xff2bd6);
    prop.railing(-96.4,3.0,38,Math.PI/2,11,0x22e6ff);prop.railing(-91.6,3.0,38,Math.PI/2,11,0xff2bd6);
    prop.neonSign(-88,4.6,31,0,1,3.6,1.4);
  });

  // 11. Extraction zones
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 11. Instanced glowing cyberpunk bollards along avenues & plazas (1 draw call for ~340 posts)
  const posts=[];
  for(let k=0;k<340;k++){
    const x=(rng()*2-1)*226,z=(rng()*2-1)*226;
    if(Math.abs(x)<7||Math.abs(z)<7||!boxFree(x,0,z,1,1.6,1,.8)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    posts.push({x,y:.55,z,ry:0,sx:.24,sy:1.1,sz:.24,col:k%3===0?0x22e6ff:k%3===1?0xff2bd6:0xfff04a});
  }
  const pg=new THREE.BoxGeometry(1,1,1);addInstanced(pg,wmat(0xffffff,'metal'),posts,true);
  dressWallFeet('sprawl',40);
}

LAYOUTS.sprawl=()=>{
  EXTPTS.push([0,.02,-88],[178,.62,-168],[-120,.02,-188],[184,.02,178],[-164,.02,162]);
  roads(228);ringRoad(148);

  // 1. Spire Core (center high-rise tower cluster, climbable to 13.2 m with skybridges + 30 m neon spires)
  poi('Spire Core',0,0,62);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const tx=sx*30,tz=sz*30;
    multiStory(tx,tz,14,14,3,pc(sx===sz?0:1),pc(3),'metal','metal','tech');
    // Non-playable upper skyscraper crown rising above the 13.2 m playable rooftop
    addBox(tx,13.6,tz,7,17,7,pc(2),'metal');
    addBox(tx,30.2,tz,9,.5,9,pc(sx===sz?4:5),'metal');
    loot(tx+sx*5,13.2,tz);
  }
  // Four wide skybridges at y = 8.8 linking all 4 towers' balconies in a walkable ring
  addBox(0,8.4,21.4,44,.4,4,pc(3),'metal');loot(0,8.8,21.4);
  addBox(0,8.4,-38.6,44,.4,4,pc(3),'metal');loot(0,8.8,-38.6);
  for(const s of [-1,1]){
    addBox(s*21,8.4,-8.6,4,.4,62,pc(3),'metal');loot(s*21,8.8,-8.6);
  }
  // Upper crossover catwalks at y = 13.2 meeting at the central Holo Hub (ground avenues stay open underneath)
  addBox(0,12.8,0,12,.4,12,pc(5),'metal');loot(0,13.2,0);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    addBox(sx*14,12.8,sz*14,10,.4,10,pc(3),'metal');
    addBox(sx*22,12.8,sz*22,10,.4,10,pc(3),'metal');
  }
  for(const sx of [-1,1])for(const sz of [-1,1])cover(sx*16,sz*16);

  // 2. Neon Market (North): tightly packed 4x3 city block of 2-story & 3-story shophouses + roof bridges
  poi('Neon Market',0,-148,68);
  [-176,-146,-116].forEach((z,r)=>[-52,-20,20,52].forEach((x,c)=>{
    multiStory(x,z,12,12,(r+c)%3===0?3:2,pc([0,1,3,0][c]),pc([4,5,6,5][c]),'metal','metal','house');
  }));
  // Rooftop skybridges connecting adjacent shophouse blocks at y = 8.8
  for(const z of [-176,-146,-116]){
    addBox(-36,8.4,z,20,.4,3.4,pc(5),'metal');loot(-36,8.8,z);
    addBox(36,8.4,z,20,.4,3.4,pc(4),'metal');loot(36,8.8,z);
  }
  for(const x of [-52,-20,20,52]){
    addBox(x,8.4,-161,3.4,.4,18,pc(3),'metal');
    addBox(x,8.4,-131,3.4,.4,18,pc(3),'metal');
  }

  // 3. Skyport (NE): raised helipad, 3-story control tower, twin hangars
  poi('Skyport',162,-162,56);
  addBox(178,0,-168,24,.6,24,pc(1),'concrete');
  multiStory(146,-142,12,12,3,pc(0),pc(5),'metal','metal','tech');
  shell(146,0,-182,24,18,7,pc(1),pc(4),'corrugated','metal','garage');loot(138,0,-182);loot(154,0,-182);
  shell(196,0,-136,22,16,7,pc(1),pc(5),'corrugated','metal','garage');loot(196,0,-136);
  for(const x of [130,130])cover(x,-162);
  truck(166,-194);

  // 4. Data Vault (East): 4 two-story server halls linked by elevated catwalks + central stack
  poi('Data Vault',166,0,58);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=166+sx*20,z=sz*22;
    multiStory(x,z,18,18,2,pc(0),pc(5),'metal','metal','tech');
    for(const ox of [-4,4]){bigBoxSolid(x+ox,0,z,2,3,8,pc(2));prop.coldRack(x+ox,0,z,0,2,3,8)}
  }
  addBox(166,4.0,-11.4,22,.4,3.6,pc(5),'metal');addBox(166,4.0,32.6,22,.4,3.6,pc(5),'metal');
  addBox(166,4.0,10.6,3.6,.4,44,pc(5),'metal');
  addBox(166,0,-10,6,14.6,6,pc(1),'metal');
  loot(166,4.4,-11.4);loot(166,4.4,32.6);

  // 5. Power Grid (SE): fusion reactor hall with upper catwalk ring + cooling tanks
  poi('Power Grid',162,162,56);
  shell(156,0,154,36,36,11,pc(0),pc(1),'concrete','metal');
  bigBoxSolid(156,0,154,8,9,8,pc(5));bigBoxSolid(156,9,154,5,2,5,pc(4));prop.reactorCore(156,0,154);
  addBox(156,5,140,30,.4,4.4,pc(3),'metal');addBox(156,5,168,30,.4,4.4,pc(3),'metal');
  addBox(142,5,154,4.4,.4,24,pc(3),'metal');addBox(170,5,154,4.4,.4,24,pc(3),'metal');
  stairsAt(146,0,164,1,0,10,2.6,pc(2),'metal');stairsAt(166,0,144,-1,0,10,2.6,pc(2),'metal');
  loot(156,5.4,140);loot(156,5.4,168);
  for(const tx of [126,142,170,186]){bigBoxSolid(tx,0,124,8,9,8,pc(1));prop.tank(tx,0,124,0,3.9,9.5,pc(1))}
  cover(190,154);

  // 6. Hab Blocks (South): 8 tightly packed 2-story & 3-story residential towers + roof skybridges
  poi('Hab Blocks',0,152,68);
  [130,174].forEach((z,r)=>[-54,-18,18,54].forEach((x,c)=>{
    multiStory(x,z,12,12,(r+c)%2===0?3:2,pc([0,3,1,0][c]),pc([5,4,6,5][c]),'concrete','metal','house');
  }));
  for(const x of [-54,-18,18,54]){addBox(x,8.4,152,3.6,.4,32,pc(3),'metal');loot(x,8.8,152)}
  for(const z of [130,174]){addBox(-36,8.4,z,24,.4,3.4,pc(4),'metal');addBox(36,8.4,z,24,.4,3.4,pc(5),'metal')}
  truck(-36,152);truck(36,152);

  // 7. Container Berth (SW): dense 3-tier stacked containers + twin dock cranes + quay warehouse
  poi('Container Berth',-164,162,56);
  for(let i=0;i<5;i++){
    const x=-200+i*14;
    for(const z of [132,146,178,192]){
      if(srand()<.18)continue;
      const n=1+((srand()*3)|0);
      for(let k=0;k<n;k++){
        const col=pc([4,5,6,3][(srand()*4)|0]);
        bigBoxSolid(x,k*2.6,z,3,2.6,8,col);prop.container(x,k*2.6,z,0,3,2.6,8,col);
      }
      if(n===1)loot(x,2.6,z);
    }
    loot(x+7,0,162);
  }
  for(const x of [-184,-148]){
    addBox(x,0,140,1.6,24,1.6,pc(4),'metal');addBox(x,0,184,1.6,24,1.6,pc(4),'metal');
    addBox(x,24,162,2.6,1.6,48,pc(4),'metal');
  }
  shell(-164,0,208,36,16,8,pc(1),pc(5),'corrugated','metal','tech');loot(-172,0,208);loot(-156,0,208);

  // 8. Overpass (West): elevated 120 m highway deck at y = 4.5 with climbable ramps & underpass garages
  poi('Overpass',-166,0,58);
  addBox(-166,4.1,0,16,.4,116,TH.road,'asphalt');
  for(let z=-50;z<=50;z+=25)for(const sx of [-1,1])addBox(-166+sx*6.5,0,z,2,4.1,2,pc(1),'concrete');
  stairsAt(-166,0,-67,0,1,9,5,pc(2),'concrete');stairsAt(-166,0,67,0,-1,9,5,pc(2),'concrete');
  stairsAt(-150,0,0,-1,0,9,3.6,pc(2),'concrete');
  for(const z of [-34,0,34]){loot(-166,4.5,z);addBox(-166,4.5,z+8,3,1.6,6,pc(4),'metal')}
  shell(-196,0,-26,20,16,6,pc(0),pc(6),'corrugated','metal','garage');
  shell(-196,0,26,20,16,6,pc(0),pc(5),'corrugated','metal','garage');
  truck(-166,-18);truck(-166,18);

  // 9. Transit Yard (NW): 3 rail tracks with wagons + station platform + 2-story dispatch tower
  poi('Transit Yard',-162,-162,56);
  [-174,-162,-150].forEach((z,r)=>{
    for(let i=0;i<5;i++){
      if(srand()<.2)continue;
      const x=-202+i*20+r*2,col=pc([4,5,6][r]);
      bigBoxSolid(x,0,z,14,3.6,3.2,col);prop.wagon(x,0,z,0,14,3.6,3.2,col);
    }
    loot(-162,0,z+6);
  });
  addBox(-162,0,-134,88,1,7,pc(3),'concrete');
  multiStory(-162,-116,14,12,2,pc(0),pc(5),'concrete','metal','tech');
  cover(-124,-140);

  // Mid-ring quadrant outposts (4 compact 2-story checkpoints for BR storm rotation)
  for(const sx of [-1,1])for(const sz of [-1,1]){
    multiStory(sx*94,sz*94,10,10,2,pc(sx===sz?0:1),pc(sx>0?5:4),'metal','metal','tech');
    cover(sx*74,sz*74);cover(sx*114,sz*74);
  }
  // Urban elevation: Skyline Deck terraced parking/plaza overlook, Subway Cut sunken trench & stepped city plazas.
  terrainPeak(94,-38,56,48,10,pc(0),'concrete',pc(1),'asphalt',pc(2),'metal');
  terrainGorge(-94,38,52,12,18,6,pc(1),'concrete',pc(3),'metal');
  terrainHill(-94,-38,48,38,4,pc(0),'concrete',5.6,5.4,pc(1),'asphalt');
  terrainHill(94,38,46,38,4,pc(0),'concrete',5.6,5.4,pc(1),'asphalt');
  terrainHill(92,-196,46,34,3,pc(1),'asphalt',5.6,5.4,pc(0),'concrete');
  terrainHill(-86,-214,44,28,3,pc(0),'concrete',5.6,5.2);
  terrainHill(98,198,48,34,4,pc(0),'concrete',5.6,5.4,pc(1),'asphalt');
  terrainHill(-98,198,48,34,3,pc(1),'asphalt',5.6,5.4,pc(0),'concrete');
  terrainHill(208,-76,38,42,4,pc(0),'concrete',5.4,5.4,pc(1),'asphalt');
  terrainHill(208,76,38,42,3,pc(1),'asphalt',5.4,5.4);
  terrainHill(-210,-82,36,38,3,pc(0),'concrete',5.4,5.4);
  terrainHill(-210,82,36,38,3,pc(1),'asphalt',5.4,5.4);
  sprinkle(42,0,0,224,rock);
  dressSprawl();
};

function dressSunspire(){
  const rng=srng(41017);
  // 1. Sunspire Keep: summit beacon, banners on all 4 watchtowers, palms in courtyard
  prop.beacon(0,26.4,0,0xffa62a);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const tx=sx*28,tz=sz*28;
    prop.banner(tx,18,tz-sz*4.6,sz>0?Math.PI:0,2.4,5,sx===sz?0xe8732a:0x2ab3a3);
    prop.banner(tx-sx*4.6,18,tz,sx>0?-Math.PI/2:Math.PI/2,2.4,5,0xb85432);
    prop.palmTree(sx*44,0,sz*44,rng()*6,9.5);
  }
  smallProps(()=>{
    for(const s of [-1,1]){
      prop.clayPots(s*14,0,14,0);prop.clayPots(s*14,0,-14,Math.PI);
      prop.streetLamp(s*8,0,42,0,5.6);prop.streetLamp(s*8,0,-42,Math.PI,5.6);
    }
  });

  // 2. Kasbah Bazaar (North): dense cloth shades, market stalls, awnings, shutters, pots & stone well
  prop.well(0,0,-144,0,[4.2,1.6,4.2]);
  [-172,-144,-116].forEach((z,r)=>[-48,-18,18,48].forEach((x,c)=>{
    smallProps(()=>{
      prop.awning(x,3.2,z+6.3,0,4.6,(r+c)%2?0xd8623a:0x2ab3a3,0xf2efe6);
      prop.shutters(x-3.8,2.2,z+6.3,0,1.3,1.5,0x2ab3a3);
      prop.shutters(x+3.8,2.2,z+6.3,0,1.3,1.5,0x2ab3a3);
      prop.clayPots(x+6.4,0,z+4.5,0);
    });
  }));
  smallProps(()=>{
    for(const x of [-33,33])for(const z of [-158,-130]){
      prop.marketStall(x,0,z,0,[3.8,2.8,2.4],0xd8623a,0xf2efe6);
      prop.clothShade(x,0,z+6,0,5.2,3.4,x<0?0x2ab3a3:0xe8732a);
      prop.rugStack(x-3,0,z+2,rng()*6);
    }
  });

  // 3. Oil Depot (NE): towering flare stack, overhead pipework & barrels
  prop.flareStack(192,0,-182,32);
  for(const pz of [-156,-153.5]){
    _pcyl(156,5.55,pz,0,.5,.5,58,10,0,0,0,pz<-155?0xb85432:0x2ab3a3,'metal',0,0,Math.PI/2);
  }
  smallProps(()=>{
    prop.pipes(156,3.2,-128,Math.PI,16,false);
    prop.warnSign(146,2.8,-128,Math.PI,1,false);
    prop.barrel(136,0,-156,0,0xe8732a);prop.barrel(137.2,0,-155,0,0x2ab3a3);
  });

  // 4. Aqueduct (East): ancient broken columns, statues, desert vines & wall rubble
  for(const z of [-44,-16,16,44]){
    prop.brokenColumn(144,0,z,rng()*6,4.8+rng()*2);
    prop.brokenColumn(172,0,z,rng()*6,4.4+rng()*2);
  }
  prop.statue(142,0,0,Math.PI/2);prop.statue(174,0,0,-Math.PI/2);
  smallProps(()=>{
    for(let k=0;k<12;k++){
      const x=136+rng()*44,z=-54+rng()*108;
      if(boxFree(x,0,z,1.8,1,1.8,.4))prop.rubble(x,0,z,rng()*6);
    }
  });

  // 5. Airstrip (SE): painted H pad, helicopter, radar dish & runway floodlights
  _psign(168,.63,162,0,10,10,0,0,0,'e1',false,0,false,-Math.PI/2);
  prop.helicopter(146,0,174,.5);
  prop.satDish(136,13.6,136,-.6,3.2);
  prop.antenna(136,13.6,136,0,7,true);
  smallProps(()=>{
    for(let z=118;z<=198;z+=20){prop.floodlight(186,0,z,-Math.PI/2,5.6)}
    prop.warnSign(138,3.4,158,Math.PI/2,3,false);
  });

  // 6. Oasis Village (South): animated turquoise oasis lake, palms, reeds, fountain & cloth shades
  const owg=new THREE.PlaneGeometry(36,28);owg.rotateX(-Math.PI/2);
  const owm=new THREE.Mesh(owg,_waterMat(0x2898b8));owm.position.set(0,.06,148);animG.add(owm);
  animItems.push({t:'water',m:owm,y0:.06,ph:.8});
  prop.fountain(0,.06,148,[4.6,2.2,4.6]);
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2,px=Math.cos(a)*22,pz=148+Math.sin(a)*18;
    if(boxFree(px,0,pz,2,6,2,.4))prop.palmTree(px,0,pz,a,8.2+rng()*3);
  }
  smallProps(()=>{
    for(let i=0;i<14;i++){
      const a=i/14*Math.PI*2;
      prop.reeds(Math.cos(a)*17,0,148+Math.sin(a)*13,a);
    }
    for(const sx of [-1,1]){
      prop.clothShade(sx*26,0,148,sx>0?Math.PI/2:-Math.PI/2,5,3.6,0x2ab3a3);
      prop.garden(sx*34,0,126,0,4,2.4);
    }
  });

  // 7. Canyon Mine (SW): digger, conveyor, gravel heaps, rope bridges, mine carts & wood supports
  prop.digger(-158,0,156,.6);
  prop.conveyor(-168,0,162,Math.PI/2,20,7.2);
  prop.gravelHeap(-140,0,178,5.2,3.4,0xc4a074);
  prop.gravelHeap(-178,0,136,5.6,3.6,0xb89468);
  smallProps(()=>{
    prop.mineCart(-150,0,152,.3);prop.mineCart(-166,0,144,-.4);
    prop.woodSupport(-158,0,136,0,4.2,4.6);prop.woodSupport(-158,0,176,0,4.2,4.6);
    prop.ropeBridge(-176,8.8,128,-140,128);prop.ropeBridge(-176,8.8,184,-140,184);
  });

  // 8. Fortress Wall (West): watchtower floodlights, ladders, banners & sandbags
  for(const [tx,tz] of [[-184,-34],[-184,34],[-132,-34],[-132,34]]){
    prop.floodlight(tx,9.6,tz,Math.PI/2,2.6);
    prop.banner(tx,6.5,tz+4.2,0,2,4,0xb85432);
    prop.railing(tx,9.6,tz-3.8,0,7.6,0xd8be92);prop.railing(tx,9.6,tz+3.8,0,7.6,0xd8be92);
  }
  smallProps(()=>{
    for(const z of [-18,18])prop.sandbags(-128,0,z,Math.PI/2,6,4);
    prop.warnSign(-128,0,0,Math.PI/2,3,true);
  });

  // 9. Solar Array (NW): collector tower beacon & angled solar panel field
  prop.beacon(-158,22.4,-156,0xfff08a);
  prop.antenna(-158,22.4,-156,0,6,true);
  for(let r=0;r<4;r++)for(let c=0;c<6;c++){
    const px=-194+c*14,pz=-190+r*14;
    if(Math.abs(px+158)<14&&Math.abs(pz+156)<14)continue;
    if(EXTPTS.some(e=>hyp(e[0]-px,e[2]-pz)<10))continue;
    prop.solarPanel(px,0,pz,0,4.4);
  }

  // 10. Terrain landmarks: Suncrest Mesa summit beacon/banners & Sirocco Gorge bridge rails/signs
  prop.beacon(-88,5.0,-32,0xe8732a);prop.banner(-84,5.0,-32,0,1.8,3.6,0x2ab3a3);
  smallProps(()=>{
    prop.sandbags(-92,5.0,-30.5,0,3.6,3);
    prop.railing(87.6,3.0,38,Math.PI/2,11,0x8f663c);prop.railing(92.4,3.0,38,Math.PI/2,11,0x8f663c);
    prop.warnSign(95.5,3.0,31,0,1,true);
  });

  // 11. Extraction zones
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 11. Instanced desert scrub & sandstone outcrops across open dunes (1 draw call for ~380 items)
  const scrubs=[];
  for(let k=0;k<380;k++){
    const x=(rng()*2-1)*216,z=(rng()*2-1)*216;
    if(Math.abs(x)<9||Math.abs(z)<9||!boxFree(x,0,z,1.2,1,1.2,.7)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    scrubs.push({x,y:.26,z,ry:rng()*6.28,sx:.7+rng()*.7,sy:.45+rng()*.45,sz:.7+rng()*.7,col:k%3===0?0x7c8a48:k%3===1?0xc9aa76:0x9c8254});
  }
  const sg=new THREE.DodecahedronGeometry(.48,0);addInstanced(sg,wmat(0xffffff,'sand'),scrubs,true);
  dressWallFeet('sunspire',41);
}

LAYOUTS.sunspire=()=>{
  EXTPTS.push([168,.62,162],[-166,.02,-164],[166,.02,-164],[-166,.02,164],[0,.02,-88]);
  roads(218);ringRoad(144);

  // 1. Sunspire Keep (center tiered sandstone fortress & 4 climbable watchtowers + battlement bridges)
  poi('Sunspire Keep',0,0,58);
  // Four corner 3-story sandstone watchtowers at (+-28, +-28)
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const tx=sx*28,tz=sz*28;
    multiStory(tx,tz,12,12,3,pc(0),pc(6),'sandstone','roof','tech');
    addBox(tx,13.6,tz,5.6,12.4,5.6,pc(1),'sandstone');
    addBox(tx,25.6,tz,7.6,.6,7.6,pc(4),'sandstone');
    loot(tx+sx*4.5,13.2,tz);
  }
  // Elevated sandstone battlement bridges at y = 8.8 linking all 4 watchtowers (ground avenues stay clear!)
  for(const s of [-1,1]){
    addBox(0,8.4,s*28,44,.4,4.2,pc(0),'sandstone');loot(0,8.8,s*28);
    addBox(s*28,8.4,0,4.2,.4,44,pc(0),'sandstone');loot(s*28,8.8,0);
  }
  // Central floating archway spire deck at y = 8.8 with stairways down to ground plaza
  addBox(0,8.4,0,12,.4,12,pc(4),'sandstone');
  addBox(0,8.8,0,4,17.2,4,pc(1),'sandstone');
  for(const sx of [-1,1])for(const sz of [-1,1])cover(sx*14,sz*14);

  // 2. Kasbah Bazaar (North): dense 4x3 old-town of 2-story & 3-story adobe buildings + roof bridges
  poi('Kasbah Bazaar',0,-144,66);
  [-172,-144,-116].forEach((z,r)=>[-48,-18,18,48].forEach((x,c)=>{
    multiStory(x,z,12,12,(r+c)%3===0?3:2,pc([0,3,0,1][c]),pc(6),'plaster','roof','house');
  }));
  for(const z of [-172,-144,-116]){
    addBox(-33,4.0,z+7.6,18,.4,3.2,pc(2),'planks');loot(-33,4.4,z+7.6);
    addBox(33,4.0,z+7.6,18,.4,3.2,pc(2),'planks');loot(33,4.4,z+7.6);
  }
  for(const x of [-48,-18,18,48])addBox(x,4.0,-150.4,3.2,.4,28,pc(2),'planks');

  // 3. Oil Depot (NE): 6 cylindrical tanks + overhead pipe catwalk + 2-story pump house
  poi('Oil Depot',158,-156,54);
  for(let i=0;i<3;i++)for(const z of [-174,-140]){
    const tx=136+i*20,col=pc(i%2?3:0);
    bigBoxSolid(tx,0,z,9,9,9,col);bigBoxSolid(tx,9,z,6.5,1,6.5,pc(4));prop.tank(tx,0,z,0,4.4,10,col);
    loot(tx+10,0,z);
  }
  bigBoxSolid(156,5,-156,58,1,1.2,pc(6));bigBoxSolid(156,5,-153.5,58,1,1.2,pc(5));
  stairsAt(126,0,-155,1,0,10,2.6,pc(2),'metal');
  multiStory(156,-116,14,12,2,pc(1),pc(6),'corrugated','metal','tech');
  truck(130,-128);

  // 4. Aqueduct (East): 116 m elevated sandstone viaduct at y = 6.0 with arches, stairs & ruined huts
  poi('Aqueduct',158,0,58);
  addBox(158,5.6,0,5.2,.4,116,pc(0),'sandstone');
  for(let z=-52;z<=52;z+=16)addBox(158,0,z,4.8,5.6,3.2,pc(1),'sandstone');
  stairsAt(158,0,-69,0,1,12,4,pc(2),'stone');stairsAt(158,0,69,0,-1,12,4,pc(2),'stone');
  stairsAt(143,0,0,1,0,12,3.4,pc(2),'stone');
  for(const z of [-36,0,36]){loot(158,6.0,z);addBox(158,6.0,z+6,1.4,1.2,3,pc(3),'stone')}
  house(136,-32,10,10,pc(0),false,'sandstone');house(180,32,10,10,pc(3),true,'sandstone');

  // 5. Airstrip (SE): asphalt runway, twin hangars, 3-story ATC tower, raised helipad
  poi('Airstrip',158,156,58);
  addBox(194,0,156,16,.06,104,0x4a4844,'asphalt');
  addBox(168,0,162,24,.6,24,pc(1),'concrete');
  multiStory(136,136,12,12,3,pc(3),pc(6),'concrete','metal','tech');
  shell(142,0,192,28,18,7,pc(1),pc(4),'corrugated','metal','garage');loot(134,0,192);loot(150,0,192);
  shell(168,0,122,26,16,7,pc(1),pc(5),'corrugated','metal','garage');loot(168,0,122);
  truck(178,190);

  // 6. Oasis Village (South): lakeside villas around central animated oasis water
  poi('Oasis Village',0,148,60);
  for(const [x,z,fl] of [[-38,132,2],[-38,166,2],[38,132,2],[38,166,2],[0,186,3],[-18,112,2],[18,112,2]]){
    multiStory(x,z,12,10,fl,pc(3),pc(6),'plaster','roof','house');
  }
  addBox(-38,4.0,149,3.2,.4,22,pc(2),'planks');addBox(38,4.0,149,3.2,.4,22,pc(2),'planks');
  loot(-38,4.4,149);loot(38,4.4,149);

  // 7. Canyon Mine (SW): stepped red-rock mesas + elevated ore bridges + quarry buildings
  poi('Canyon Mine',-158,156,56);
  for(const [x,z,s] of [[-136,128,24],[-180,128,26],[-136,184,24],[-180,184,26]]){
    for(let k=0;k<4;k++)addBox(x,0,z,s-k*5,(k+1)*2.2,s-k*5,k%2?0xc79468:0xa8724a,'sandstone');
    loot(x,8.8,z);
  }
  addBox(-158,8.3,128,36,.5,4,pc(2),'planks');addBox(-158,8.3,184,36,.5,4,pc(2),'planks');
  stairsAt(-158,0,145,0,-1,16,3.4,pc(2),'planks');
  cover(-154,162);cover(-164,146);

  // 8. Fortress Wall (West): perimeter battlement catwalk + 4 watchtowers + 4 interior barracks
  poi('Fortress Wall',-158,0,58);
  for(const [tx,tz] of [[-184,-34],[-184,34],[-132,-34],[-132,34]]){
    addBox(tx,0,tz,8,9,8,pc(1),'sandstone');addBox(tx,9,tz,10,.6,10,pc(4),'sandstone');
    loot(tx,9.6,tz);
  }
  // Climbable y = 4.5 wall-walk catwalks linking the fortress perimeter
  addBox(-184,4.1,0,4.2,.4,60,pc(0),'sandstone');addBox(-132,4.1,0,4.2,.4,60,pc(0),'sandstone');
  addBox(-158,4.1,-34,44,.4,4.2,pc(0),'sandstone');addBox(-158,4.1,34,44,.4,4.2,pc(0),'sandstone');
  stairsAt(-172,0,-34,-1,0,9,3,pc(2),'stone');stairsAt(-144,0,34,1,0,9,3,pc(2),'stone');
  // Stairs up to two watchtower tops from the wall-walk
  stairsAt(-184,4.5,-19,0,-1,9,2.8,pc(2),'stone');stairsAt(-132,4.5,19,0,1,9,2.8,pc(2),'stone');
  for(const sx of [-1,1])for(const sz of [-1,1]){
    shell(-158+sx*12,0,sz*14,12,16,4.5,pc(0),pc(6),'sandstone','roof','barracks');
  }

  // 9. Solar Array (NW): central 3-story collector tower + tech control houses
  poi('Solar Array',-158,-156,56);
  multiStory(-158,-156,12,12,3,pc(3),pc(5),'concrete','metal','tech');
  addBox(-158,13.6,-156,5,8.8,5,pc(4),'metal');
  shell(-194,0,-156,12,16,4.5,pc(0),pc(5),'concrete','metal','tech');
  shell(-122,0,-156,12,16,4.5,pc(0),pc(5),'concrete','metal','tech');
  cover(-142,-176);cover(-174,-136);

  // Mid-ring desert caravan outposts (4 compact 2-story adobe waypoints for BR storm rotation)
  for(const sx of [-1,1])for(const sz of [-1,1]){
    multiStory(sx*90,sz*90,10,10,2,pc(sx===sz?0:3),pc(6),'plaster','roof','house');
    cover(sx*72,sz*72);
  }
  // Desert terrain contour: Suncrest Mesa ridge, Sirocco Gorge canyon & rolling sand dunes.
  terrainPeak(-88,-38,56,48,10,0xd8be92,'sand',0xb87648,'sandstone',0x9c623a,'stone');
  terrainGorge(90,38,52,12,18,6,0xc49464,'sandstone',0x8f663c,'planks');
  terrainHill(88,-38,46,38,4,0xdcc498,'sand',5.6,5.4,0xc8a472,'sandstone');
  terrainHill(-88,38,46,38,4,0xdcc498,'sand',5.6,5.4,0xc8a472,'sandstone');
  terrainHill(92,-192,46,36,4,0xd8be92,'sand',5.6,5.4,0xc29e6c,'sandstone');
  terrainHill(-92,-192,46,36,3,0xdcc498,'sand',5.6,5.4);
  terrainHill(92,194,46,34,4,0xd8be92,'sand',5.6,5.4,0xc29e6c,'sandstone');
  terrainHill(-92,194,46,34,3,0xdcc498,'sand',5.6,5.4);
  terrainHill(200,-78,38,42,4,0xd8be92,'sand',5.4,5.4,0xc29e6c,'sandstone');
  terrainHill(200,78,38,42,3,0xdcc498,'sand',5.4,5.4);
  terrainHill(-200,-78,38,42,4,0xd8be92,'sand',5.4,5.4,0xc29e6c,'sandstone');
  terrainHill(-200,78,38,42,3,0xdcc498,'sand',5.4,5.4);
  sprinkle(34,0,0,214,palm);sprinkle(54,0,0,214,rock);
  dressSunspire();
};

/* ---------- T29 mega map: Crossreach (3 biomes, winding river, 2 bridges) ---------- */
function deadTreeSolid(x,z){
  const h=6.4+srand()*3.0,turn=(x*17+z*13)%6.28;
  solids.push({min:[x-.42,0,z-.42],max:[x+.42,4.4,z+.42],col:0x4a3e36});
  prop.deadTree(x,0,z,turn,h);
}
function pineTreeSolid(x,z){
  const h=6.6+srand()*3.2,turn=(x*13+z*7)%6.28;
  solids.push({min:[x-.45,0,z-.45],max:[x+.45,4.2,z+.45],col:TRUNK});
  solids.push({min:[x-1.35,Math.max(2.3,h*.32),z-1.35],max:[x+1.35,h*.92,z+1.35],col:0x2f5a3a,surf:'grass'});
  prop.pine(x,0,z,turn,h);
  smallProps(()=>prop.snowPile(x,0,z,turn,.75));
}
function leafyTreeSolid(x,z){
  const h=6.0+srand()*2.8,turn=(x*11+z*19)%6.28;
  solids.push({min:[x-.45,0,z-.45],max:[x+.45,3.8,z+.45],col:TRUNK});
  const cr=Math.min(2.1,h*.27);
  solids.push({min:[x-cr,h*.52,z-cr],max:[x+cr,h*.92,z+cr],col:TREEC[(srand()*3)|0],surf:'grass'});
  prop.leafyTree(x,0,z,turn,h);
}
// Stepped natural rock outcrop/hill that players and bots can climb or use as organic cover.
function rockOutcrop(x,z,w,d,tiers,col,surf){
  for(let k=0;k<tiers;k++){
    const f=1-k*.24;
    addBox(x,0,z,w*f,(k+1)*1.1,d*f,col,surf);
  }
}
// Generalized walkable terraced hill (0.5 m steps <= nav STEP 0.61) with varied footprint and optional upper-tier finish.
function terrainHill(x,z,w,d,tiers,col,surf,stepW,stepD,topCol,topSurf){
  const sw=Math.max(4.4,stepW||5.6),sd=Math.max(4.4,stepD||5.6),mid=tiers>>1;
  for(let k=0;k<tiers;k++){
    const nw=w-k*sw,nd=d-k*sd;
    if(nw<4||nd<4)break;
    const hi=topCol&&k>=mid;
    addBox(x,k*.5,z,nw,.5,nd,hi?topCol:col,hi?(topSurf||surf):surf);
  }
}
// High terraced mountain/ridge landmark (8+ tiers / 4+ m) with broad walkable foothills, steeper rocky peak, and direct stairs up the sheer front face.
function terrainPeak(x,z,w,d,tiers,col,surf,topCol,topSurf,stairCol,stairSurf){
  const lo=Math.min(4,Math.max(2,tiers-6)),hi=Math.max(4,tiers-lo);
  terrainHill(x,z,w,d,lo,col,surf,5.6,5.6);
  const pw=Math.max(hi*4.4+3,w-lo*5.6-8),pd=Math.max(hi*2.4+5,d-lo*5.6-10),y0=lo*.5,zFront=z+pd/2;
  for(let k=0;k<hi;k++){
    const nw=pw-k*4.4,nd=pd-k*2.4;
    if(nw<6||nd<6)break;
    addBox(x,y0+k*.5,zFront-nd/2,nw,.5,nd,k>=2?(topCol||col):col,k>=2?(topSurf||surf):surf);
  }
  stairsAt(x,y0,zFront+hi,0,-1,hi,3.8,stairCol||topCol||col,stairSurf||topSurf||surf);
  const topY=tiers*.5,topZ=zFront-Math.max(6,pd-(hi-1)*2.4)/2;
  loot(x,topY,topZ);
  return {y:topY,z:topZ};
}
// Carved canyon/gorge: two raised plateaus with terraced outer slopes, sheer inner cliff walls (<= 4.5 m for _navDrop), open floor gap, and a rim-to-rim bridge.
function terrainGorge(x,z,len,gap,rimW,tiers,col,surf,bridgeCol,bridgeSurf){
  const H=tiers*.5;
  for(const s of [-1,1]){
    const zIn=z+s*(gap/2);
    for(let k=0;k<tiers;k++){
      const tw=len-k*4.4,td=rimW-k*2.4;
      if(tw<6||td<5)break;
      addBox(x,k*.5,zIn+s*(td/2),tw,.5,td,col,surf);
    }
  }
  // Rim-to-rim bridge overlapping both inner cliff edges by 1.4 m for clean two-way bot pathing.
  addBox(x,H-.4,z,5.4,.4,gap+2.8,bridgeCol||col,bridgeSurf||surf);
  for(const sx of [-2.4,2.4])addBox(x+sx,H,z,.5,.9,gap*.55,bridgeCol||col,bridgeSurf||surf);
  loot(x,H,z);
}
// Winding river reaches [x0, x1, zNorth, zSouth] cutting organically from x=-298 to x=+298.
const _CR_REACH=[[-298,-172,-44,8],[-172,-16,-34,24],[-16,72,-22,34],[72,196,-36,18],[196,298,-44,12]];
function _crInRiver(x,z,pad){
  const p=pad||0;
  for(const [x0,x1,zn,zs] of _CR_REACH)if(x>=x0-p&&x<=x1+p&&z>=zn-p&&z<=zs+p)return true;
  return false;
}
function _crBankSeg(x0,x1,z,h,col,surf,gaps){
  const gs=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);
  let cur=x0;
  for(const [g0,g1] of gs){
    if(g0>cur+.5)addBox((cur+g0)/2,0,z,g0-cur,h,4,col,surf);
    cur=Math.max(cur,g1);
  }
  if(x1>cur+.5)addBox((cur+x1)/2,0,z,x1-cur,h,4,col,surf);
}

function dressCrossreach(){
  const rng=srng(42019);
  // 1. Cheap per-biome ground tint overlays (non-solid _pbox, staggered cleanly so overlapping layers never z-fight).
  // North: Frostpine Highlands snowfields + irregular frost-stone transition along north riverbank.
  _pbox(0,.015,-178,0,592,.02,236,0,0,0,0xe6eef4,'snow',0,0,0,false,false);
  [
    [-232,-56,124,26,.06,0xd8e4ec,'snow'],[-96,-50,118,30,-.05,0xdce8f0,'snow'],
    [24,-44,108,34,.08,0x9aa6a8,'stone'],[134,-52,126,28,-.06,0xd6e2ea,'snow'],
    [240,-58,112,24,.04,0xa2aeb0,'stone'],[-168,-88,96,44,.18,0xedf4f8,'snow'],
    [76,-94,104,48,-.14,0xedf4f8,'snow'],[-18,-78,86,36,.1,0xa4b0b4,'stone'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.034+i*.002,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));
  // South-West: deeper mossy timberland glades over base meadow TH.ground.
  [
    [-196,136,136,118,.12,0x5a7a42],[-96,204,128,96,-.1,0x648448],
    [-22,158,108,92,.08,0x5c7c46],[-168,236,116,74,-.08,0x68864c],
  ].forEach(([bx,bz,bw,bd,ry,col],i)=>_pbox(bx,.015+i*.003,bz,ry,bw,.02,bd,0,0,0,col,'grass',0,0,0,false,false));
  // South-East: arid scorched badlands sand + dark basalt ash fields.
  _pbox(168,.015,162,0,256,.02,268,0,0,0,0xc69864,'sand',0,0,0,false,false);
  [
    [54,96,52,118,.14,0xb88c5c,'sand'],[48,208,64,96,-.12,0xba8e60,'sand'],
    [156,148,128,112,.06,0x5a504a,'basalt'],[222,74,98,84,-.08,0x625852,'basalt'],
    [118,224,92,68,.12,0x6a5a4e,'basalt'],[236,216,88,82,-.1,0xba8856,'sand'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.034+i*.002,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));

  // 2. Winding organic roads/trails connecting POIs to both bridges (non-solid visual strips, cleanly above biome layers).
  let crRoadI=0;
  const segRoad=(x1,z1,x2,z2,w,col,sf)=>{
    const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
    _pbox((x1+x2)/2,.072+crRoadI++*.0015,(z1+z2)/2,ry,w,.02,L+1.2,0,0,0,col,sf,0,0,0,false,false);
  };
  // North frost highway
  segRoad(-148,-132,-88,-102,7,TH.road,'asphalt');segRoad(-88,-102,-68,-48,7,TH.road,'asphalt');
  segRoad(-88,-102,-18,-104,6.5,TH.road,'asphalt');segRoad(-18,-104,54,-128,6.5,TH.road,'asphalt');
  segRoad(54,-128,92,-142,6.5,TH.road,'asphalt');segRoad(92,-142,132,-49,6.5,TH.road,'asphalt');
  // SW dirt valley track
  segRoad(-68,38,-104,96,6.5,0xa49272,'sand');segRoad(-104,96,-152,126,6.5,0xa49272,'sand');
  segRoad(-104,96,-28,142,6,0xa49272,'sand');segRoad(-28,168,62,172,6,0x9a8868,'sand');
  // SE industrial road
  segRoad(132,31,148,96,7,0x625e5a,'asphalt');segRoad(148,96,156,128,7,0x625e5a,'asphalt');
  segRoad(148,96,212,68,6.5,0x625e5a,'asphalt');segRoad(62,172,136,158,6.5,0x6e665c,'asphalt');

  // 3. Single merged non-overlapping animated water mesh across all 5 reaches of The Reach.
  _waterUnion(_CR_REACH,.14,0x267aa8,.4);

  // 4. Ironspan Bridge overhead steel truss silhouette, cables, lamps & beacons (x = -68, z = -38..+28).
  for(const z of [-34,-18,-2,14,26]){
    for(const sx of [-1,1])_pbox(-68+sx*4.8,8.5,z,0,.55,7.4,.55,0,0,0,0x3c444c,'metal');
    _pbox(-68,12.1,z,0,10.2,.55,.55,0,0,0,0x3c444c,'metal');
  }
  for(const sx of [-1,1]){
    _pbox(-68+sx*4.8,12.1,-4,0,.45,.45,62,0,0,0,0x48525a,'metal');
    for(const z of [-26,-10,6,20]){
      _pbox(-68+sx*4.8,8.6,z,0,.35,9.6,.35,0,0,0,0x525c64,'metal',.78,0,0);
      _pbox(-68+sx*4.8,8.6,z,0,.35,9.6,.35,0,0,0,0x525c64,'metal',-.78,0,0);
    }
  }
  prop.beacon(-68,12.6,-34,0xe67c32);prop.beacon(-68,12.6,26,0xe67c32);
  smallProps(()=>{
    for(const z of [-26,-10,6,20]){
      prop.streetLamp(-72.4,5.0,z,Math.PI/2,4.8);
      prop.streetLamp(-63.6,5.0,z,-Math.PI/2,4.8);
    }
    prop.warnSign(-68,11.4,-34.4,Math.PI,3,false);prop.warnSign(-68,11.4,26.4,0,3,false);
  });

  // 5. Stone Viaduct lanterns, banners & buoys (x = +132, z = -40..+22).
  prop.banner(127.8,3.6,-9,-Math.PI/2,2.0,3.8,0x9c4a38);
  prop.banner(136.2,3.6,-9,Math.PI/2,2.0,3.8,0x2f8f8a);
  smallProps(()=>{
    for(const z of [-30,-14,2,16]){
      prop.streetLamp(128.4,4.5,z,Math.PI/2,4.6);
      prop.streetLamp(135.6,4.5,z,-Math.PI/2,4.6);
    }
    for(const [bx,bz] of [[-120,-6],[28,6],[78,-4],[232,-16]])prop.buoy(bx,.16,bz,0,bx<0?0xe67c32:0x2f8f8a);
  });

  // 6. Frostpeak Relay (NW Frostpine): giant radar dish, beacons, antennas, snowmobiles & icicles.
  prop.satDish(-148,13.6,-168,.55,4.4);
  prop.beacon(-148,13.8,-168,0x3aa0ff);
  prop.antenna(-143,13.6,-173,0,7.5,true);
  prop.antenna(-176,9.2,-168,0,6.5,true);
  prop.antenna(-120,9.2,-168,0,6.5,true);
  smallProps(()=>{
    prop.snowmobile(-162,0,-142,.4,0xe04f3a);prop.snowmobile(-132,0,-140,-.5,0x3aa0ff);
    prop.floodlight(-134,0,-152,-Math.PI/4,6.2);prop.floodlight(-162,0,-152,Math.PI/4,6.2);
    prop.railing(-162,8.8,-174.6,0,15,0xc9d1d6);prop.railing(-134,8.8,-174.6,0,15,0xc9d1d6);
    prop.icicles(-148,4.2,-161,0,12);prop.icicles(-176,4.2,-162,0,10);prop.icicles(-120,4.2,-162,0,10);
  });

  // 7. Timberfall (NE Frostpine): campfire, log piles, snow-dusted cabin porches & watchtower lamp.
  prop.campfire(94,0,-160);
  prop.logPile(82,0,-160,Math.PI/2);prop.logPile(106,0,-160,Math.PI/2);
  prop.beacon(96,9.2,-196,0xffaa2a);
  smallProps(()=>{
    prop.fallenLog(94,0,-156.5,0,2.8);prop.fallenLog(94,0,-163.5,0,2.8);
    prop.snowmobile(126,0,-168,.6,0xe67c32);
    for(const [cx,cz] of [[70,-178],[108,-172],[82,-142],[118,-146]])prop.icicles(cx,4.2,cz+5.2,0,9);
  });

  // 8. North Watch (North-Central ridge): comms antenna, floodlight & sandbags.
  prop.antenna(-18,5.2,-104,0,7.5,true);
  smallProps(()=>{
    prop.sandbags(-18,0,-92,0,8,4);prop.floodlight(-8,0,-96,Math.PI/4,5.8);
    prop.warnSign(-28,0,-94,0,3,true);
  });

  // 9. Millhaven (SW Timberlands): windmill, tractor, fences, porches & garden.
  prop.windmill(-134,0,162,.4,22);
  prop.tractor(-166,0,158,.55,0xc83e2a);
  prop.tractor(-142,0,126,-.45,0x3f7a44);
  smallProps(()=>{
    prop.picketFence(-198,0,152,Math.PI/2,36,0x8a643c);
    prop.picketFence(-118,0,148,Math.PI/2,32,0x8a643c);
    prop.cart(-162,0,136,.3,[2.8,1.3,1.7]);
    prop.porch(-152,0,152,0,5.2,0x7c5432);
  });

  // 10. Mosskeep (South-Central Timberlands): broken columns, statues, hanging vines & mossy rubble.
  prop.statue(-28,0,168,Math.PI);prop.statue(-40,0,168,Math.PI/2);
  for(const [cx,cz,ch] of [[-44,152,5.4],[-14,152,4.6],[-44,184,5.0],[-14,184,5.8],[-56,168,4.2]]){
    if(boxFree(cx,0,cz,2,5,2,.4))prop.brokenColumn(cx,0,cz,rng()*6,ch);
  }
  prop.vines(-28,7.6,154,0,8,5.2);prop.vines(-28,7.6,182,Math.PI,8,5.0);
  smallProps(()=>{
    for(let k=0;k<10;k++){
      const x=-54+rng()*52,z=146+rng()*46;
      if(boxFree(x,0,z,1.6,1,1.6,.4))prop.mossyStone(x,0,z,rng()*6,.9);
    }
  });

  // 11. Cinder Works (SE Badlands): towering flare stack, digger, conveyor, gravel heaps & pipes.
  prop.flareStack(192,0,178,36);
  prop.digger(120,0,192,.7);
  prop.conveyor(106,0,180,Math.PI/2,20,7.2);
  prop.gravelHeap(96,0,204,5.4,3.4,0x8a725c);prop.gravelHeap(138,0,208,4.8,3.0,0x7c6854);
  for(const pz of [126,128.5])_pcyl(156,5.55,pz,0,.5,.5,52,10,0,0,0,pz<127?0x9c4a38:0x2f8f8a,'metal',0,0,Math.PI/2);
  smallProps(()=>{
    prop.mineCart(116,0,176,.25);prop.warnSign(140,0,136,Math.PI,1,true);
    prop.barrel(142,0,126,0,0xd94f2b);prop.barrel(143.2,0,126.8,0,0x2f8f8a);
  });

  // 12. Rustport (East Estuary): dock crane antennas, forklifts, rope coils & warning signs.
  prop.antenna(212,21.4,48,0,5,true);prop.antenna(212,21.4,84,0,5,true);
  smallProps(()=>{
    prop.forklift(194,0,66,.5,0xe67c32);prop.forklift(232,0,72,-.6,0x2f8f8a);
    for(let x=196;x<=248;x+=16)prop.ropeCoil(x,.4,20,0);
    prop.warnSign(226,5.2,87.8,Math.PI,2,false);
  });

  // 13. Extraction zones.
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 13b. Terrain landmark dressing: Frostspire Peak summit beacon & Redrock Chasm bridge/floor details.
  prop.beacon(-32,5.7,-167.4,0x3aa0ff);
  prop.antenna(-28,5.5,-169,0,8.5,true);
  smallProps(()=>{
    prop.sandbags(-32,5.5,-162.5,0,6,3);
    prop.warnSign(90,3.5,79.5,Math.PI,2,true);
    prop.railing(87.3,3.5,86,Math.PI/2,12,0x8a6442);
    prop.railing(92.7,3.5,86,Math.PI/2,12,0x8a6442);
  });

  // 14. Three per-biome instanced scatter meshes (only 3 draw calls for ~660 items, distance-culled).
  const drifts=[],tufts=[],scrubs=[];
  for(let k=0;k<220;k++){
    const x=(rng()*2-1)*284,z=-54-rng()*230;
    if(!boxFree(x,0,z,1.4,.8,1.4,.8)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    drifts.push({x,y:.14,z,ry:rng()*6.28,sx:.9+rng()*.85,sy:.26+rng()*.2,sz:.8+rng()*.75,col:k%2?0xf2f7fb:0xdbe6ef});
  }
  for(let k=0;k<240;k++){
    const x=-284+rng()*308,z=40+rng()*244;
    if(_crInRiver(x,z,6)||!boxFree(x,0,z,.9,.8,.9,.6)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    tufts.push({x,y:.22,z,ry:rng()*6.28,sx:.8+rng()*.55,sy:.7+rng()*.55,sz:.8+rng()*.55,col:k%3===0?0x5c8c3c:k%3===1?0x6c9c44:0x4e7c34});
  }
  for(let k=0;k<200;k++){
    const x=42+rng()*242,z=32+rng()*252;
    if(_crInRiver(x,z,6)||!boxFree(x,0,z,1.2,1,1.2,.7)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    scrubs.push({x,y:.26,z,ry:rng()*6.28,sx:.7+rng()*.7,sy:.45+rng()*.45,sz:.7+rng()*.7,col:k%3===0?0x7c7a48:k%3===1?0xb88c5c:0x5e524a});
  }
  addInstanced(new THREE.SphereGeometry(.65,7,5),wmat(0xffffff,'snow'),drifts,true);
  addInstanced(new THREE.ConeGeometry(.32,.52,4),wmat(0xffffff,'grass'),tufts,true);
  addInstanced(new THREE.DodecahedronGeometry(.48,0),wmat(0xffffff,'sand'),scrubs,true);
  dressWallFeet('crossreach',42);
}

LAYOUTS.crossreach=()=>{
  EXTPTS.push([-212,.02,-214],[196,.02,-206],[-218,.02,198],[218,.02,212],[12,.02,-218],[4,.02,224]);

  // 1. Winding River ("The Reach") rocky embankments & bend connectors.
  // North bank: cove landing at x=-236 (8 m gap), Ironspan abutment at x=-68, Viaduct abutment at x=+132.
  _crBankSeg(-298,-172,-44,3.8,0x7d8a92,'stone',[[-240,-232]]);
  _crBankSeg(-172,-16,-34,3.8,0x7d8a92,'stone',[[-74,-62]]);
  _crBankSeg(-16,72,-22,3.8,0x849098,'stone',[]);
  _crBankSeg(72,196,-36,3.8,0x7d8a92,'stone',[[127,137]]);
  _crBankSeg(196,298,-44,3.8,0x7d8a92,'stone',[]);
  // South bank: Ironspan abutment at x=-68, Viaduct abutment at x=+132, east cove slipway at x=+246.
  _crBankSeg(-298,-172,8,3.8,0x6c7a62,'moss',[]);
  _crBankSeg(-172,-16,24,3.8,0x6c7a62,'moss',[[-74,-62]]);
  _crBankSeg(-16,32,34,3.8,0x6c7a62,'moss',[]);
  _crBankSeg(32,72,34,3.8,0x6a5446,'basalt',[]);
  _crBankSeg(72,196,18,3.8,0x6a5446,'basalt',[[127,137]]);
  _crBankSeg(196,298,12,3.8,0x6a5446,'basalt',[[242,250]]);
  // Stepped rock bend connectors sealing reach transitions cleanly.
  addBox(-172,0,-39,4,3.8,14,0x7d8a92,'stone');addBox(-172,0,16,4,3.8,20,0x6c7a62,'moss');
  addBox(-16,0,-28,4,3.8,16,0x7d8a92,'stone');addBox(-16,0,29,4,3.8,14,0x6c7a62,'moss');
  addBox(72,0,-29,4,3.8,18,0x7d8a92,'stone');addBox(72,0,26,4,3.8,20,0x6a5446,'basalt');
  addBox(196,0,-40,4,3.8,12,0x7d8a92,'stone');addBox(196,0,15,4,3.8,10,0x6a5446,'basalt');
  // Mid-stream rocky islet ("Shatter Islet") in Reach 3.
  addBox(28,0,6,16,.5,12,0x768078,'stone');addBox(28,.5,6,11,.5,8,0x828c84,'stone');
  loot(28,1.0,6);deadTreeSolid(32,4);

  // 2. Ironspan Bridge (x = -68, 66 m elevated deck at y = 5.0 over 58 m of open water + 20 m ramps).
  poi('Ironspan',-68,-5,46);
  addBox(-68,4.5,-5,10,.5,66,0x555d64,'asphalt');
  addBox(-68,0,-35,13,4.5,4.8,0x7a8086,'concrete');addBox(-68,0,25,13,4.5,4.8,0x7a8086,'concrete');
  for(const pz of [-22,-5,12])addBox(-68,0,pz,8.5,4.5,3.2,0x7a8086,'concrete');
  stairsAt(-68,0,-48,0,1,10,8,0x767e84,'concrete');
  stairsAt(-68,0,38,0,-1,10,8,0x767e84,'concrete');
  // Segmented low bridge barriers with open gaps so players can be knocked/shot off into the river.
  for(const bz of [-26,-10,6,20]){
    addBox(-72.6,5.0,bz,.6,1.1,6.5,0xc8c0b0,'concrete');
    addBox(-63.4,5.0,bz,.6,1.1,6.5,0xc8c0b0,'concrete');
  }
  addBox(-70.2,5.0,-16,2.2,1.6,3.2,pc(4),'metal');
  addBox(-65.8,5.0,8,2.2,1.6,3.2,pc(5),'metal');
  loot(-68,5.0,-20);loot(-68,5.0,10);

  // 3. Stone Viaduct (x = +132, 62 m elevated deck at y = 4.5 over 54 m of open water + 18 m ramps).
  poi('Stone Viaduct',132,-9,42);
  addBox(132,4.0,-9,8,.5,62,0xb8aa92,'stone');
  addBox(132,0,-37,11,4.0,4.8,0x988c78,'stone');addBox(132,0,19,11,4.0,4.8,0x988c78,'stone');
  for(const pz of [-24,-9,6])addBox(132,0,pz,6.8,4.0,3.2,0x988c78,'stone');
  stairsAt(132,0,-49,0,1,9,6.5,0x9c8e78,'stone');
  stairsAt(132,0,31,0,-1,9,6.5,0x9c8e78,'stone');
  for(const bz of [-28,-12,4,16]){
    addBox(128.3,4.5,bz,.6,1.0,5.5,0xb8aa92,'stone');
    addBox(135.7,4.5,bz,.6,1.0,5.5,0xb8aa92,'stone');
  }
  loot(132,4.5,-9);

  // 4. BIOME 1 — NORTH: FROSTPINE HIGHLANDS (z < -40)
  // 4a. Frostpeak Relay (NW, vertical 3-story radar citadel + twin 2-story wings linked by y=8.8 catwalks).
  poi('Frostpeak Relay',-148,-168,62);
  multiStory(-148,-168,14,14,3,0xc8d2d8,0x46525c,'concrete','metal','tech');
  multiStory(-176,-168,12,12,2,0xb8c4cc,0x525e68,'concrete','metal','barracks');
  multiStory(-120,-168,12,12,2,0xb8c4cc,0x525e68,'concrete','metal','barracks');
  // Catwalks at y = 8.8 linking both 2-story roofs to the 3-story Floor 2 north balcony (z = -176.6).
  addBox(-162,8.4,-173,16,.4,3.8,0x6f7a7e,'metal');loot(-162,8.8,-173);
  addBox(-134,8.4,-173,16,.4,3.8,0x6f7a7e,'metal');loot(-134,8.8,-173);
  shell(-148,0,-130,18,12,4.5,0xb8c4cc,0x46525c,'concrete','metal','tech');
  cover(-166,-142);cover(-130,-142);truck(-112,-144);

  // 4b. Timberfall (NE Frostpine logging camp, organic cabin cluster + 2-story lookout).
  poi('Timberfall',92,-162,58);
  house(70,-178,12,10,0x8a6a4a,false,'planks');
  house(108,-172,12,12,0x7c5e42,true,'planks');
  house(82,-142,10,12,0x8a6a4a,false,'planks');
  house(118,-146,12,10,0x7c5e42,false,'planks');
  multiStory(96,-196,10,10,2,0x7c5e42,0x46525c,'planks','roof','tech');
  cover(94,-174);truck(128,-162);

  // 4c. North Watch (North-Central rocky ridge overlooking Ironspan Bridge).
  poi('North Watch',-18,-104,48);
  rockOutcrop(-46,-118,24,18,3,0x88949c,'stone');
  rockOutcrop(16,-116,22,16,3,0x88949c,'stone');
  shell(-18,0,-104,14,12,4.5,0xc8d2d8,0x46525c,'concrete','metal','tech');
  addBox(-18,4.9,-104,5,.4,5,0x6f7a7e,'metal');
  stairsAt(-18,0,-120,0,1,9,3,0x88949c,'stone');
  loot(-18,4.9,-104);cover(-30,-94);

  // Alpine crags in open North terrain.
  rockOutcrop(-232,-112,26,20,3,0x849098,'stone');
  rockOutcrop(-88,-228,28,22,3,0x8a969e,'stone');
  rockOutcrop(208,-118,24,20,3,0x849098,'stone');

  // 5. BIOME 2 — SOUTH-WEST: VERDANT TIMBERLANDS (z > 24, x < 30)
  // 5a. Millhaven (SW riverside mill, barn, silos, farm cottages).
  poi('Millhaven',-152,146,62);
  multiStory(-152,146,14,12,2,0xd8cbb4,0x9c4a38,'planks','roof','house');
  shell(-184,0,134,16,22,7,0x9c4a38,0x6f7a7e,'planks','roof','tech');loot(-184,0,128);
  house(-126,184,12,10,0xe2d8c4,false,'plaster');
  house(-178,186,10,12,0xd8cbb4,true,'plaster');
  for(const sx of [-136,-126]){bigBoxSolid(sx,0,132,6,15,6,0xe8e4da);bigBoxSolid(sx,15,132,7,1,7,0x6f7a7e);prop.silo(sx,0,132,3,16,0xe8e4da)}
  for(const [hx,hz] of [[-168,164],[-162,170],[-114,154],[-114,162]]){bigBoxSolid(hx,0,hz,3,1.6,3,0xd8b84a);prop.hayBale(hx,0,hz,.4,3,1.6,3)}
  cover(-144,124);

  // 5b. Mosskeep (South-Central overgrown ancient stone ruins & climbable watchtower).
  poi('Mosskeep',-28,168,56);
  for(const [rx,rz,rw,rh,rd] of [[-48,154,10,4.2,1.1],[-10,154,10,3.6,1.1],[-48,182,11,4.8,1.1],[-10,182,9,3.4,1.1],[-56,168,1.1,4.0,12],[0,168,1.1,4.4,12]]){
    addBox(rx,0,rz,rw,rh,rd,0x8a9280,'moss');
  }
  for(const z of [154,182]){for(const s of [-1,1])addBox(-28+s*4.5,0,z,1.6,7.6,1.6,0x7c8476,'stone');addBox(-28,7.6,z,12,1.4,2,0x8a9280,'moss')}
  // Climbable ruined stone tower at (-28, 198)
  addBox(-28,0,198,10,6,10,0x828a7a,'moss');addBox(-28,6,198,11,.5,11,0x767e70,'stone');
  stairsAt(-28,0,215,0,-1,12,3,0x7c8476,'stone');
  loot(-28,6.5,198);loot(-28,0,168);cover(-38,142);

  // Open SW valley glade outcrop & riverside cabin.
  house(-224,78,12,10,0x8a6a4a,false,'planks');
  rockOutcrop(-114,72,22,16,2,0x7c8870,'moss');

  // 6. BIOME 3 — SOUTH-EAST: SCORCHED BADLANDS & COASTAL QUARRY (z > 18, x > 30)
  // Natural stepped rock ridge dividing Timberlands (SW) and Badlands (SE) with wide passes.
  rockOutcrop(38,84,22,28,3,0x7a6452,'sandstone');
  rockOutcrop(44,132,20,26,3,0x6e5848,'basalt');
  rockOutcrop(32,224,24,20,2,0x7a6452,'sandstone');

  // 6a. Cinder Works (SE refinery, 2-story foundry, tanks, pipe catwalk, red-rock quarry).
  poi('Cinder Works',156,148,64);
  multiStory(156,148,16,14,2,0x6a6e72,0x9c4a38,'corrugated','metal','tech');
  for(let i=0;i<2;i++)for(const tz of [112,140]){
    const tx=132+i*48,col=i?0xc8c0b0:0x6f7a7e;
    bigBoxSolid(tx,0,tz,9,9,9,col);bigBoxSolid(tx,9,tz,6.5,1,6.5,pc(4));prop.tank(tx,0,tz,0,4.4,10,col);
    loot(tx,0,tz+10);
  }
  addBox(156,4.6,127,52,.4,3.4,0x6f7a7e,'metal');
  stairsAt(120,0,127,1,0,10,2.8,0x8a6442,'metal');
  loot(156,5.0,127);
  // Stepped red-rock quarry mesas south-west of Cinder Works.
  rockOutcrop(112,188,26,22,4,0x9c6c4a,'sandstone');loot(112,4.4,188);
  rockOutcrop(158,208,24,20,3,0x885c3e,'sandstone');
  cover(182,138);truck(182,162);

  // 6b. Rustport (East coastal freight yard along the south bank of the East Estuary).
  poi('Rustport',212,68,52);
  for(let i=0;i<4;i++){
    const x=188+i*14;
    for(const z of [44,64]){
      if(srand()<.2)continue;
      const n=1+((srand()*2)|0);
      for(let k=0;k<n;k++){
        const col=pc([4,5,6,1][(srand()*4)|0]);
        bigBoxSolid(x,k*2.6,z,3,2.6,8,col);prop.container(x,k*2.6,z,0,3,2.6,8,col);
      }
    }
    loot(x+6,0,54);
  }
  addBox(212,0,48,1.6,20,1.6,pc(4),'metal');addBox(212,0,84,1.6,20,1.6,pc(4),'metal');
  addBox(212,20,66,2.4,1.4,40,pc(4),'metal');
  shell(226,0,96,26,16,7,0x6f7a7e,0x2f8f8a,'corrugated','metal','garage');loot(220,0,96);loot(232,0,96);

  // 7. Continuous terrain elevation: Frostspire Peak mountain, Redrock Chasm gorge & rolling hills across all 3 biomes.
  terrainPeak(-32,-174,68,58,11,0xd8e4ec,'snow',0x7d8a92,'stone',0x8a969e,'stone');
  terrainGorge(90,86,52,12,22,7,0x8c6244,'sandstone',0x6f7a7e,'metal');
  // Rolling hills across Frostpine Highlands (N), Verdant Timberlands (SW), and Scorched Badlands (SE).
  terrainHill(-222,-162,46,38,4,0xdce8f0,'snow',5.4,5.4,0xedf4f8,'snow');
  terrainHill(-180,-76,44,34,3,0xd6e2ea,'snow',5.8,5.2);
  terrainHill(48,-74,52,42,5,0xd8e4ec,'snow',5.6,5.2,0x8a969e,'stone');
  terrainHill(182,-82,40,34,3,0xdce8f0,'snow',5.4,5.4);
  terrainHill(-88,-148,36,32,2,0xe6eef4,'snow',6.0,5.6);
  terrainHill(-46,86,50,40,4,0x648448,'grass',5.6,5.4,0x5a7a42,'moss');
  terrainHill(-198,42,44,32,3,0x68864c,'grass',5.8,5.2);
  terrainHill(-92,224,54,42,5,0x5c7c46,'grass',5.6,5.4,0x768268,'moss');
  terrainHill(-236,152,38,44,3,0x648448,'grass',5.2,5.6);
  terrainHill(-2,108,34,30,2,0x68864c,'moss',5.6,5.4);
  terrainHill(84,166,38,32,3,0xb88c5c,'sand',5.8,5.4,0x9c6c4a,'sandstone');
  terrainHill(238,154,46,42,4,0x6a584c,'basalt',5.4,5.4,0x885c3e,'sandstone');
  terrainHill(106,248,56,40,5,0x9c6c4a,'sandstone',5.6,5.2,0x6e5848,'basalt');

  // 8. Per-biome organic foliage & boulders (staying clear of the river channel, bridges & POIs).
  const sprinkleZone=(n,x0,x1,z0,z1,fn)=>{
    let k=0;
    for(let t=0;t<n*14&&k<n;t++){
      const x=x0+srand()*(x1-x0),z=z0+srand()*(z1-z0);
      if(_crInRiver(x,z,8)||!boxFree(x,0,z,4.5,16,4.5,1.2)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<10))continue;
      fn(x,z);k++;
    }
  };
  sprinkleZone(48,-286,286,-286,-56,pineTreeSolid);
  sprinkleZone(22,-286,286,-286,-56,rock);
  sprinkleZone(44,-286,24,42,286,leafyTreeSolid);
  sprinkleZone(18,-286,24,42,286,rock);
  sprinkleZone(24,48,286,34,286,deadTreeSolid);
  sprinkleZone(24,48,286,34,286,rock);

  dressCrossreach();
};

/* ---------- T32 tundra map: Permafrost (open frozen expanse, organic hills, frozen lake, refinery) ---------- */
// Walkable stepped snow/rock hill (0.5 m per terrace step, <= nav STEP 0.61) so bots and players climb naturally.
function tundraHill(x,z,w,d,tiers,col,surf){
  for(let k=0;k<tiers;k++){
    const nw=w-k*5.6,nd=d-k*5.6;
    if(nw<4||nd<4)break;
    addBox(x,k*.5,z,nw,.5,nd,col,surf);
  }
}
// Multi-story enterable building anchored at elevation y0 (0 or raised plateau).
function multiStoryAt(x,y0,z,w,d,floors,col,roofCol,wsf,rsf,furn){
  const stC=pc(2),bkC=pc(1);
  for(let f=0;f<floors;f++)shell(x,y0+f*4.4,z,w,d,4,col,roofCol,wsf,rsf,f===0?furn:'tech');
  addBox(x,y0+4,z+d/2+1.6,w+6.4,.4,2.8,bkC,rsf);
  stairsAt(x+w/2+1.8,y0,z+d/2-7.8,0,1,8,2.6,stC,rsf);
  if(floors>=2){
    stairsAt(x-w/2-1.8,y0+4.4,z+d/2+.2,0,-1,8,2.6,stC,rsf);
    if(floors===2){
      addBox(x-w/2-1.8,y0+8.4,z+d/2-9.2,2.8,.4,3,bkC,rsf);
    }else{
      if(d>8)addBox(x-w/2-1.8,y0+8.4,z-d/2-.2+(d-7.6)/2,2.8,.4,d-7.6,bkC,rsf);
      addBox(x,y0+8.4,z-d/2-1.6,w+6.4,.4,2.8,bkC,rsf);
      stairsAt(x+w/2+1.8,y0+8.8,z-d/2-.2,0,1,8,2.6,stC,rsf);
      addBox(x+w/2+1.8,y0+12.8,z-d/2+9.2,2.8,.4,3,bkC,rsf);
    }
  }
  const ry=y0+floors*4.4;
  loot(x,ry,z);
  addBox(x,ry,z+d/2-.2,w*.65,1,.4,bkC,wsf);
  addBox(x,ry,z-d/2+.2,w*.65,1,.4,bkC,wsf);
}
function tundraPine(x,y,z){
  const h=6.2+srand()*3.2,turn=(x*13+z*7)%6.28;
  solids.push({min:[x-.42,y,z-.42],max:[x+.42,y+4.0,z+.42],col:TRUNK});
  solids.push({min:[x-1.35,y+Math.max(2.3,h*.32),z-1.35],max:[x+1.35,y+h*.92,z+1.35],col:0x294d3b,surf:'grass'});
  prop.pine(x,y,z,turn,h);
  smallProps(()=>prop.snowPile(x,y,z,turn,.75));
}
// Mirror Lake organic lobes [x0, x1, z0, z1] (non-solid ice sheets on y=0).
const _TD_LAKE=[[-102,-32,-18,36],[-136,-68,14,70],[-94,-18,32,106],[-66,-4,78,134]];
function _tdInLake(x,z,pad){
  const p=pad||0;
  for(const [x0,x1,z0,z1] of _TD_LAKE)if(x>=x0-p&&x<=x1+p&&z>=z0-p&&z<=z1+p)return true;
  return false;
}

function dressTundra(){
  const rng=srng(43021);
  // 1. Subtle wind-swept tundra ground patches (staggered cleanly so overlaps never z-fight).
  [
    [-162,-176,104,68,.12,0xd8e6f0,'snow'],[-46,-198,118,52,-.08,0xdce8f0,'snow'],
    [164,-192,98,62,.14,0x9aaab4,'stone'],[12,174,148,74,-.06,0xdde8f0,'snow'],
    [-148,182,124,78,.1,0xd8e5ef,'snow'],[178,64,84,96,-.12,0xa2b2bc,'stone'],
    [-196,12,72,116,.08,0xdce8f0,'snow'],[82,112,92,68,.15,0xd6e3ed,'snow'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.016+i*.002,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));
  // Snow cap atop North Overlook's rocky plateau.
  _pbox(148,3.025,-156,0,44,.02,38,0,0,0,0xe6eef4,'snow',0,0,0,false,false);

  // 2. Mirror Lake: disjoint union of glacial ice sheets + bright white pressure-crack lines (non-solid, zero z-fighting).
  _unionRects(_TD_LAKE,2).forEach(([x0,x1,z0,z1])=>{
    _pbox((x0+x1)/2,.054,(z0+z1)/2,0,x1-x0,.026,z1-z0,0,0,0,0x94cbe4,'ice',0,0,0,false,false);
  });
  for(const [cx,cz,L,ry] of [
    [-72,8,44,.42],[-96,42,48,-.55],[-56,48,38,.78],[-40,94,46,-.36],
    [-82,78,36,.28],[-28,112,32,.62],[-112,30,30,-.22],
  ])_pbox(cx,.086,cz,ry,.32,.016,L,0,0,0,0xeef8ff,'snow',0,0,0,false,false);
  // Timber pier pilings along Mirror Lake's north-east shore.
  smallProps(()=>{
    for(let z=-16;z<=6;z+=5.5){
      _pcyl(-48.0,0,z,0,.18,.2,1.1,6,0,.55,0,0x5a422c,'planks',0,0,0,false,false);
      _pcyl(-44.0,0,z,0,.18,.2,1.1,6,0,.55,0,0x5a422c,'planks',0,0,0,false,false);
    }
    prop.buoy(-88,.08,24,0,0xe86428);
  });

  // 3. Organic winding packed-gravel/snow trails connecting regions around hills and the lake.
  let tdRoadI=0;
  const segRoad=(x1,z1,x2,z2,w)=>{
    const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
    _pbox((x1+x2)/2,.072+tdRoadI++*.0012,(z1+z2)/2,ry,w,.02,L+1.4,0,0,0,TH.road,'stone',0,0,0,false,false);
  };
  // Loop around central snow knoll linking Boreal Station, Timberline, and Mirror Lake north shore.
  segRoad(-112,-104,-96,-116,6.0);segRoad(-96,-116,-68,-126,6.0);segRoad(-68,-126,-26,-116,6.0);
  segRoad(-26,-116,12,-102,6.0);segRoad(12,-102,76,-102,6.0);
  segRoad(-112,-104,-104,-68,5.8);segRoad(-104,-68,-88,-42,5.8);segRoad(-88,-42,-42,-46,5.8);
  segRoad(-42,-46,-26,-116,5.8);
  // Western lake road curving south to Drift Flats.
  segRoad(-104,-68,-146,-24,5.8);segRoad(-146,-24,-158,36,5.8);segRoad(-158,36,-132,96,5.8);
  segRoad(-132,96,-88,136,5.8);segRoad(-88,136,-16,154,5.8);
  // Eastern corridor linking North Overlook, Glacier Refinery, Crag Ridge pass, and Iceport Camp.
  segRoad(76,-102,114,-118,5.8);segRoad(114,-118,128,-132,5.6);
  segRoad(76,-102,102,-64,6.0);segRoad(102,-64,126,-28,6.0);
  segRoad(126,-28,136,42,6.0);segRoad(136,42,146,98,6.0);segRoad(146,98,142,126,6.0);
  // Southern open tundra track linking Iceport Camp back to Mirror Lake south & Drift Flats.
  segRoad(122,152,58,158,5.8);segRoad(58,158,-16,154,5.8);
  segRoad(-16,154,18,98,5.5);segRoad(18,98,-8,38,5.5);segRoad(-8,38,-42,-46,5.5);

  // 4. Boreal Station (NW bluff, y = 2.0): radar dish, beacons, antennas, snowmobiles, icicles & railings.
  prop.satDish(-164,6.6,-86,.6,3.8);
  prop.beacon(-138,15.6,-116,0xe86428);
  prop.antenna(-133,15.4,-121,0,7.5,true);
  prop.antenna(-166,11.0,-116,0,6.0,true);
  smallProps(()=>{
    prop.snowmobile(-150,2.0,-98,.45,0xe86428);
    prop.snowmobile(-126,2.0,-96,-.6,0x3ab8e8);
    prop.floodlight(-124,2.0,-108,-Math.PI/3,5.8);
    prop.floodlight(-176,2.0,-102,Math.PI/3,5.8);
    prop.railing(-152,6.4,-107.0,0,17,0xeef5f8);
    prop.railing(-152,6.4,-109.8,0,17,0xeef5f8);
    prop.icicles(-138,6.2,-109.8,0,11);
    prop.icicles(-166,6.2,-109.8,0,13);
    prop.icicles(-164,6.2,-79.8,0,13);
  });

  // 5. Timberline (North-Central moraine): campfire, log piles, fallen logs, snowmobile & icicles.
  prop.campfire(-8,2.0,-152);
  prop.logPile(-22,2.0,-158,Math.PI/3);prop.logPile(34,2.0,-148,-Math.PI/4);
  smallProps(()=>{
    prop.fallenLog(-8,2.0,-148.5,0,2.8);prop.fallenLog(-8,2.0,-155.5,0,2.8);
    prop.snowmobile(46,1.5,-128,.5,0xe86428);
    prop.icicles(-42,6.2,-156.8,0,11);prop.icicles(14,6.2,-146.8,0,11);prop.icicles(62,5.7,-116.8,0,11);
  });

  // 6. North Overlook (NE plateau, y = 3.0): radio mast, beacon, sat dish, sandbags & floodlight.
  prop.antenna(160,3.0,-152,0,14,true);
  prop.beacon(160,17.2,-152,0x3ab8e8);
  prop.satDish(142,7.6,-162,-.8,3.0);
  smallProps(()=>{
    prop.sandbags(144,3.0,-146,0,8,4);
    prop.sandbags(156,3.0,-164,Math.PI/2,6,3);
    prop.floodlight(130,3.0,-148,Math.PI/4,5.4);
    prop.warnSign(136,1.5,-124,0,3,true);
  });

  // 7. Crag Ridge (Center-East spine): survey beacon, antenna, snow piles & supply crates.
  prop.antenna(54,7.6,-8,0,8.0,true);
  prop.beacon(54,15.8,-8,0xe86428);
  smallProps(()=>{
    prop.floodlight(44,3.5,-4,Math.PI/4,5.2);
    prop.sandbags(60,3.5,-18,Math.PI/6,6,3);
    prop.warnSign(20,3.0,-44,0,2,true);
  });

  // 8. Glacier Refinery (East): flare stack, overhead pipes, beacons, catwalk rails & warning signs.
  prop.flareStack(196,0,8,34);
  prop.beacon(156,13.6,-14,0xe86428);
  prop.antenna(156,9.2,-48,0,7.0,true);
  for(const ox of [154.8,157.2])_pcyl(ox,9.1,-32,0,.38,.38,22,8,0,0,0,ox<156?0xe86428:0x3ab8e8,'metal',Math.PI/2,0,0);
  for(const oz of [-24,-36])_pcyl(171,4.8,oz,0,.36,.36,24,8,0,0,0,oz<-30?0x3ab8e8:0xe86428,'metal',0,0,Math.PI/2);
  smallProps(()=>{
    prop.railing(154.2,8.8,-32.3,Math.PI/2,20,0xe86428);
    prop.railing(157.8,8.8,-32.3,Math.PI/2,20,0xe86428);
    prop.railing(172.2,4.4,-6.8,0,12,0xb8c8d4);
    prop.warnSign(148,3.4,-6.8,0,2,false);
    prop.barrel(140,0,-24,0,0xe86428);prop.barrel(141.3,0,-24.8,0,0x3ab8e8);
    prop.floodlight(142,0,-34,Math.PI/4,6.0);
  });

  // 9. Iceport Camp (SE): forklifts, floodlights, antenna, fuel barrels & signs.
  prop.antenna(120,9.2,136,0,7.5,true);
  smallProps(()=>{
    prop.forklift(144,0,148,.4,0xe86428);
    prop.forklift(164,0,152,-.5,0x3ab8e8);
    prop.floodlight(112,0,154,Math.PI/4,6.0);
    prop.floodlight(176,0,152,-Math.PI/4,6.0);
    prop.warnSign(164,5.2,124.8,Math.PI,1,false);
    prop.barrel(150,0,130,0,0xe86428);prop.barrel(151.2,0,130.8,0,0x3ab8e8);
    prop.snowmobile(136,0,126,.3,0xe86428);
  });

  // 10. Drift Flats (SW): buried relay bunker antenna, snowdrifts & warning marker.
  prop.antenna(-154,4.0,146,0,9.0,true);
  smallProps(()=>{
    prop.snowPile(-161.2,0,146,Math.PI/2,1.6);
    prop.snowPile(-146.8,0,146,-Math.PI/2,1.5);
    prop.snowPile(-154,0,152.6,0,1.6);
    prop.warnSign(-144,0,138,Math.PI/4,3,true);
  });

  // 11. Extraction zones.
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 11b. Terrain landmark dressing: Whitefang Peak weather mast & Glacier Rift ice floor/bridge rails.
  prop.antenna(-182,5.5,-6,0,9.5,true);
  prop.beacon(-182,15.2,-6,0xe86428);
  _pbox(56,.026,126,0,50,.02,11.6,0,0,0,0x8ec6e0,'ice',0,0,0,false,false);
  smallProps(()=>{
    prop.sandbags(-182,5.5,-1,0,6,3);
    prop.railing(53.3,3.5,126,Math.PI/2,12,0xe86428);
    prop.railing(58.7,3.5,126,Math.PI/2,12,0xe86428);
    prop.warnSign(56,3.5,119.5,Math.PI,3,true);
  });

  // 12. Instanced tundra snowdrifts & frosted slate scree (2 draw calls for ~420 items, distance-culled).
  const drifts=[],scree=[];
  for(let k=0;k<280;k++){
    const x=(rng()*2-1)*216,z=(rng()*2-1)*216;
    if(_tdInLake(x,z,4)||!boxFree(x,0,z,1.6,.8,1.6,.8)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    drifts.push({x,y:.15,z,ry:rng()*6.28,sx:1.0+rng()*1.1,sy:.24+rng()*.22,sz:.85+rng()*.85,col:k%3===0?0xf2f8fc:k%3===1?0xdbe8f0:0xe6f0f6});
  }
  for(let k=0;k<140;k++){
    const x=(rng()*2-1)*214,z=(rng()*2-1)*214;
    if(_tdInLake(x,z,2)||!boxFree(x,0,z,1.0,.8,1.0,.7)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    scree.push({x,y:.22,z,ry:rng()*6.28,sx:.55+rng()*.65,sy:.35+rng()*.38,sz:.55+rng()*.65,col:k%2?0x687b8a:0x8294a2});
  }
  addInstanced(new THREE.SphereGeometry(.7,7,5),wmat(0xffffff,'snow'),drifts,true);
  addInstanced(new THREE.DodecahedronGeometry(.46,0),wmat(0xffffff,'stone'),scree,true);
  dressWallFeet('tundra',43);
}

LAYOUTS.tundra=()=>{
  EXTPTS.push([-174,.02,-178],[188,.02,-182],[188,.02,184],[-186,.02,196],[-12,.02,186]);

  // 1. Boreal Station (NW raised snow bluff, y = 2.0, 3-story watchtower + 2-story lab + radar dome).
  poi('Boreal Station',-154,-104,58);
  tundraHill(-154,-104,88,82,4,0xdbe6ee,'snow');
  // Natural basalt cliff outcrop along the outer NW bluff edge.
  rockOutcrop(-196,-116,18,28,3,0x5a6b78,'basalt');
  multiStoryAt(-138,2.0,-116,12,12,3,0xb8c8d4,0x344654,'concrete','metal','tech');
  multiStoryAt(-166,2.0,-116,14,12,2,0xc8d6e0,0xe86428,'metal','metal','barracks');
  // Sky-catwalk linking Watchtower & Research Lab Floor 1 balconies at y = 6.4.
  addBox(-152,6.0,-108.4,18,.4,3.2,0x687b8a,'metal');loot(-152,6.4,-108.4);
  shell(-164,2.0,-86,14,12,4.2,0xeef5f8,0x3ab8e8,'metal','metal','tech');
  shell(-138,2.0,-84,12,10,4.0,0x687b8a,0xe86428,'corrugated','metal','tech');
  addBox(-152,2.0,-96,2.2,1.6,2.2,0xe86428,'metal');
  loot(-152,2.0,-100);

  // 2. Central-North Snow Knoll (open rolling natural hill between Station, Timberline & Mirror Lake).
  tundraHill(-64,-84,52,46,3,0xeaf2f7,'snow');
  loot(-64,1.5,-84);

  // 3. Timberline (North-Central curved moraine ridge + windbreak pines + 3 timber cabins).
  poi('Timberline',12,-148,62);
  tundraHill(-42,-162,54,42,4,0xe0eaf0,'snow');
  tundraHill(14,-152,60,44,4,0xe0eaf0,'snow');
  tundraHill(62,-122,46,48,3,0xd8e4ec,'snow');
  shell(-42,2.0,-162,12,10,4,0x7c5c42,0x344654,'planks','roof','house');
  multiStoryAt(14,2.0,-152,12,10,2,0x7c5c42,0x344654,'planks','roof','house');
  shell(62,1.5,-122,12,10,4,0x6e5038,0x344654,'planks','roof','house');
  loot(-8,2.0,-152);
  // Windbreak treeline crowning the moraine slopes.
  for(const [px,pz] of [
    [-68,-172],[-58,-182],[-38,-184],[-16,-180],[6,-178],[28,-176],[48,-168],[66,-156],[78,-140],[86,-122],[84,-102],
    [-64,-150],[-52,-142],[-26,-142],[-6,-134],[26,-132],[42,-118],[52,-104],[72,-96],
    [-22,-168],[36,-162],[52,-142],[-58,-164],
  ]){
    const py=groundAt(px,pz,10,.5);
    if(boxFree(px,py,pz,2.2,8,2.2,.6))tundraPine(px,py,pz);
  }

  // 4. North Overlook (Far NE high stepped rocky plateau, y = 3.0, watchpost + radio mast).
  poi('North Overlook',148,-156,52);
  tundraHill(148,-156,74,68,6,0x8a9aa6,'stone');
  shell(142,3.0,-162,14,12,4.2,0xb8c8d4,0x344654,'concrete','metal','tech');
  stairsAt(151,3.0,-167,0,1,9,2.6,0x687b8a,'metal');
  loot(142,7.6,-162);
  shell(136,1.5,-130,10,8,3.6,0x687b8a,0xe86428,'concrete','metal','tech');
  loot(160,3.0,-152);

  // 5. Mirror Lake (Center-South-West irregular frozen lake, rocky islet, broken pier & ice ridges).
  poi('Mirror Lake',-68,56,68);
  tundraHill(-52,62,22,20,3,0x7c8c96,'stone');
  loot(-52,1.5,62);
  // Broken timber pier from north-east shore onto the ice.
  addBox(-46,0,-9,4.4,.45,16,0x7c5c42,'planks');
  addBox(-46,0,5,4.4,.45,7,0x7c5c42,'planks');
  loot(-46,.45,5);
  // Sparse glacial ice pressure ridges for tactical cover across the open lake.
  for(const [ix,iz,iw,ih,id] of [
    [-92,12,5.5,1.6,2.2],[-114,44,2.4,1.8,6.0],[-78,42,6.0,1.5,2.2],
    [-68,86,5.2,1.7,2.4],[-28,68,2.4,1.6,5.8],[-34,108,5.6,1.5,2.2],
  ])addBox(ix,0,iz,iw,ih,id,0xb4dff2,'ice');
  // Shoreline snowbanks along parts of the west and south rims.
  tundraHill(-148,46,20,38,2,0xdce8f0,'snow');
  tundraHill(-68,144,36,18,2,0xdce8f0,'snow');

  // 6. Crag Ridge (Center-East diagonal stepped basalt-and-snow spine, y = 3.0..3.5).
  poi('Crag Ridge',56,-4,58);
  tundraHill(20,-52,42,38,6,0x62727e,'basalt');
  tundraHill(54,-8,46,46,7,0x687884,'basalt');
  tundraHill(88,38,44,42,6,0x5c6c78,'basalt');
  // Mid-ridge survey shelter on the y = 3.5 crest.
  shell(54,3.5,-8,10,10,3.8,0xb8c8d4,0xe86428,'metal','metal','tech');
  loot(20,3.0,-52);loot(88,3.0,38);

  // 7. Glacier Refinery (Far East, 3-story processing tower + 2-story pump house + catwalks + tanks).
  poi('Glacier Refinery',162,-26,56);
  multiStoryAt(156,0,-14,14,14,3,0x687b8a,0xe86428,'corrugated','metal','tech');
  multiStoryAt(156,0,-48,14,12,2,0x788a98,0x344654,'corrugated','metal','tech');
  // High catwalk at y = 8.8 linking Processing Tower Floor 2 north balcony to Pump House roof.
  addBox(156,8.4,-32.3,4.0,.4,21,0xb8c8d4,'metal');loot(156,8.8,-32.3);
  // Tank gantry deck at y = 4.4 linked to Processing Tower Floor 1 balcony + south stair access.
  addBox(184,4.0,-30,12,.4,34,0x687b8a,'metal');
  addBox(172.2,4.0,-5.4,12.4,.4,2.8,0xb8c8d4,'metal');
  stairsAt(184,0,-4,0,-1,9,3,0x7c5c42,'metal');
  loot(184,4.4,-30);loot(172.2,4.4,-5.4);
  for(const [tx,tz,col] of [[186,-40,0xb8c8d4],[186,-20,0xeef5f8],[194,-56,0x687b8a]]){
    bigBoxSolid(tx,0,tz,8.4,9,8.4,col);bigBoxSolid(tx,9,tz,6,1,6,0xe86428);
    prop.tank(tx,0,tz,0,4.1,10,col);
  }
  truck(132,-26);cover(140,-4);
  // Glacial cliff backing east of the refinery.
  rockOutcrop(212,-46,20,44,4,0x8ca2b2,'ice');
  rockOutcrop(210,18,22,38,3,0x788e9e,'stone');

  // 8. Iceport Camp (SE freight depot: hangar, 2-story dispatch, stacked containers).
  poi('Iceport Camp',142,148,54);
  shell(164,0,134,24,18,7,0xb8c8d4,0xe86428,'corrugated','metal','garage');
  loot(156,0,134);loot(172,0,134);
  multiStoryAt(120,0,136,12,12,2,0x687b8a,0x3ab8e8,'metal','metal','tech');
  for(let i=0;i<4;i++){
    const cx=126+i*14;
    for(const cz of [162,174]){
      if(i===1&&cz===162)continue;
      const tiers=(i+cz)%3===0?2:1;
      for(let k=0;k<tiers;k++){
        const col=pc([4,5,0,6][(i+k)%4]);
        bigBoxSolid(cx,k*2.6,cz,3,2.6,8,col);prop.container(cx,k*2.6,cz,0,3,2.6,8,col);
      }
      if(tiers===1)loot(cx,2.6,cz);
    }
  }
  // Partial snow-banked camp perimeter walls with wide openings.
  addBox(110,0,164,1.2,2.6,24,0x7c8c96,'concrete');
  addBox(148,0,186,44,2.6,1.2,0x7c8c96,'concrete');
  addBox(182,0,160,1.2,2.6,28,0x7c8c96,'concrete');
  cover(142,148);

  // 9. Drift Flats (SW genuinely open windswept tundra + rolling snowdrifts + buried relay bunker).
  poi('Drift Flats',-154,146,62);
  tundraHill(-176,112,34,26,2,0xeef5f8,'snow');
  tundraHill(-126,168,38,28,2,0xe8f1f6,'snow');
  tundraHill(-188,178,32,30,3,0xe4edf4,'snow');
  shell(-154,0,146,14,12,3.6,0x7a8a96,0xdbe6ee,'concrete','snow','tech');
  loot(-176,1.0,112);loot(-126,1.0,168);

  // 10. Continuous terrain elevation: Whitefang Peak mountain, Glacier Rift gorge & rolling tundra hills.
  terrainPeak(-182,-12,64,58,11,0xdce8f0,'snow',0x687884,'basalt',0x7c8c96,'stone');
  terrainGorge(56,126,52,12,22,7,0x7c8c96,'stone',0x687b8a,'metal');
  terrainHill(172,68,52,46,5,0xdce8f0,'snow',5.6,5.4,0x8a9aa6,'stone');
  terrainHill(102,-82,44,38,4,0xe0eaf0,'snow',5.4,5.4);
  terrainHill(-112,-182,42,34,3,0xdbe6ee,'snow',5.6,5.2);
  terrainHill(18,86,36,34,3,0xe6eef4,'snow',5.8,5.6);
  terrainHill(-64,186,48,36,4,0xdce8f0,'snow',5.6,5.2,0x9aaab4,'stone');
  terrainHill(-184,62,38,34,3,0xe4edf4,'snow',5.4,5.4);
  terrainHill(88,-186,40,34,4,0x8a9aa6,'stone',5.4,5.2,0xdce8f0,'snow');
  terrainHill(44,192,44,30,2,0xe6eef4,'snow',6.0,5.4);

  // 11. Sparse organic tundra boulders & stunted pine copses in open flats (leaving wide sightlines).
  const sprinkleTundra=(n,x0,x1,z0,z1,fn)=>{
    let k=0;
    for(let t=0;t<n*14&&k<n;t++){
      const x=x0+srand()*(x1-x0),z=z0+srand()*(z1-z0);
      if(_tdInLake(x,z,7)||!boxFree(x,0,z,4.5,16,4.5,1.2)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<10))continue;
      fn(x,z);k++;
    }
  };
  sprinkleTundra(18,-214,-118,-214,-154,(x,z)=>tundraPine(x,0,z));
  sprinkleTundra(12,-214,-146,72,214,(x,z)=>tundraPine(x,0,z));
  sprinkleTundra(14,74,214,-214,-82,(x,z)=>tundraPine(x,0,z));
  sprinkleTundra(34,-214,214,-214,214,rock);

  dressTundra();
};

/* ---------- T33 tropical swamp/jungle map: Mirewood (dense canopy, blackwater marsh, ruins, log causeway) ---------- */
// Giant jungle canopy tree: narrow solid trunk only (or visual-only when solid===false) so bots never snag on foliage.
function swampTree(x,y,z,solid){
  const h=8.8+srand()*4.4,turn=(x*17+z*11)%6.28;
  if(solid!==false)solids.push({min:[x-.42,y,z-.42],max:[x+.42,y+4.2,z+.42],col:TRUNK});
  prop.jungleTree(x,y,z,turn,h);
}
// Walkable elevated timber boardwalk or footbridge with clean 0.5 m end ramps so bots cross smoothly.
function swampBridge(x1,z1,x2,z2,y,w,col){
  const dx=x2-x1,dz=z2-z1,horiz=Math.abs(dx)>=Math.abs(dz);
  const L=horiz?Math.abs(dx):Math.abs(dz),mx=(x1+x2)/2,mz=(z1+z2)/2,c=col||0x785838;
  const steps=Math.max(1,Math.round(y*2)),deckL=Math.max(2,L-steps*2);
  if(horiz){
    addBox(mx,y-.35,mz,deckL,.35,w,c,'planks');
    stairsAt(mx-deckL/2-steps,0,mz,1,0,steps,w,c,'planks');
    stairsAt(mx+deckL/2+steps,0,mz,-1,0,steps,w,c,'planks');
  }else{
    addBox(mx,y-.35,mz,w,.35,deckL,c,'planks');
    stairsAt(mx,0,mz-deckL/2-steps,0,1,steps,w,c,'planks');
    stairsAt(mx,0,mz+deckL/2+steps,0,-1,steps,w,c,'planks');
  }
}
// Blackwater Marsh basin + northern river inlet + SE stilt lagoon [x0, x1, z0, z1] (non-solid shallow water).
const _SW_WATER=[
  [-176,-84,18,128],[-118,-18,8,142],[-46,48,2,118],[28,118,22,102],[64,154,78,158],
  [44,76,-66,24],[50,78,-148,-58],[40,70,-218,-142],
];
function _swInWater(x,z,pad){
  const p=pad||0;
  for(const [x0,x1,z0,z1] of _SW_WATER)if(x>=x0-p&&x<=x1+p&&z>=z0-p&&z<=z1+p)return true;
  return false;
}

function dressSwamp(){
  const rng=srng(44029);
  // 1. Organic peat/mud shoreline tints & deep forest floor patches (staggered cleanly, non-solid).
  [
    [-144,-104,98,86,.08,0x3c5430,'grass'],[-18,-126,112,96,-.06,0x4a5b3c,'moss'],
    [126,-118,108,96,.12,0x354d2b,'grass'],[-154,116,96,92,-.1,0x4d4330,'sand'],
    [-58,162,126,64,.07,0x454f30,'moss'],[164,22,86,98,-.08,0x46583a,'moss'],
    [110,124,104,92,.06,0x3d4c32,'moss'],[-184,-18,62,88,.14,0x4a4430,'sand'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.016+i*.002,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));

  // 2. Single merged non-overlapping animated swamp water across Blackwater Marsh, northern river & Stilt Village lagoon.
  _waterUnion(_SW_WATER,.11,0x285646,.7);
  // Flooded inner reflection pools inside Sunken Temple's mossy courtyard (y = 2.06, non-solid).
  for(const [px,pz,pw,pd] of [[-16,-112,14,10],[12,-112,12,10],[-38,-112,10,10]]){
    const wg=new THREE.PlaneGeometry(pw,pd);wg.rotateX(-Math.PI/2);
    const wm=new THREE.Mesh(wg,_waterMat(0x2d6658));wm.position.set(px,2.06,pz);animG.add(wm);
    animItems.push({t:'water',m:wm,y0:2.06,ph:px*.1});
  }

  // 3. Organic winding mud/dirt jungle trails linking POIs around hills and waterways (cleanly above ground patches).
  let swTrailI=0;
  const segTrail=(x1,z1,x2,z2,w,col)=>{
    const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
    _pbox((x1+x2)/2,.068+swTrailI++*.0012,(z1+z2)/2,ry,w,.02,L+1.4,0,0,0,col||TH.road,'sand',0,0,0,false,false);
  };
  // NW trail: NW Extract -> Canopy Outpost -> West Marsh Rim -> Flooded Dredge
  segTrail(-176,-176,-156,-146,5.4);segTrail(-156,-146,-144,-118,5.4);
  segTrail(-144,-72,-162,-32,5.4);segTrail(-162,-32,-182,18,5.4);
  segTrail(-182,18,-178,68,5.4);segTrail(-178,68,-156,96,5.4);
  // North trail: Canopy Outpost -> Sunken Temple -> Northern River Footbridges -> Banyan Thicket -> NE Extract
  segTrail(-112,-104,-78,-116,5.4);segTrail(-78,-116,-56,-122,5.4);
  segTrail(20,-148,42,-152,5.2);segTrail(78,-152,114,-146,5.2);
  segTrail(114,-146,154,-158,5.2);segTrail(154,-158,182,-178,5.2);
  segTrail(22,-98,42,-78,5.0);segTrail(78,-78,108,-92,5.0);
  // Center to South trail: Sunken Temple south -> Log Causeway -> Stilt Village -> SE Extract
  segTrail(-18,-86,-10,-46,5.6);segTrail(-10,-46,-2,-12,5.6);
  segTrail(14,56,42,84,5.4);segTrail(42,84,68,104,5.4);
  segTrail(146,138,168,164,5.4);segTrail(168,164,182,182,5.4);
  // East rim trail: Banyan Thicket -> Emerald Bluff -> SE Extract
  segTrail(142,-76,156,-34,5.2);segTrail(156,-34,164,-4,5.2);
  segTrail(168,62,164,116,5.2);segTrail(164,116,168,164,5.2);
  // South marsh rim trail: Flooded Dredge -> South Extract -> Stilt Village
  segTrail(-128,142,-76,172,5.2);segTrail(-76,172,-12,188,5.2);
  segTrail(-12,188,56,178,5.2);segTrail(56,178,104,162,5.2);

  // 4. Sunken Temple (North-Central, y = 2.0): hanging vines, broken columns, statues & torches/beacons.
  prop.beacon(-32,15.6,-134,0xe89b32);
  prop.vines(-32,14.8,-127.8,0,10,6.5);prop.vines(0,10.4,-127.8,0,10,5.5);
  prop.vines(-16,6.3,-124.8,0,13,3.6);
  prop.statue(-26,2.0,-106,0);prop.statue(-6,2.0,-106,0);
  for(const [cx,cz,ch] of [[-48,-118,5.2],[14,-118,4.8],[-48,-146,5.6],[14,-146,4.6],[-16,-148,5.0]]){
    if(boxFree(cx,2.0,cz,2,5,2,.4))prop.brokenColumn(cx,2.0,cz,rng()*6,ch);
  }
  smallProps(()=>{
    for(const [sx,sz] of [[-42,-104],[10,-104],[-28,-118],[2,-118]])prop.mossyStone(sx,2.0,sz,rng()*6,1.0);
    prop.railing(-16,6.4,-128.0,0,14,0x6e7a5a);
  });

  // 5. Canopy Outpost (NW, y = 1.5): sat dish, comms antenna, solar panels, floodlights & crates.
  prop.satDish(-150,10.5,-112,.5,3.2);
  prop.antenna(-145,10.5,-116,0,7.5,true);
  prop.solarPanel(-138,1.5,-90,.2,4.2);prop.solarPanel(-132,1.5,-90,.2,4.2);
  smallProps(()=>{
    prop.floodlight(-138,1.5,-106,-Math.PI/4,5.4);
    prop.floodlight(-162,1.5,-104,Math.PI/4,5.4);
    prop.barrel(-120,1.5,-110,0,0xe89b32);prop.barrel(-121.2,1.5,-109,0,0x2e8e7a);
    prop.warnSign(-140,1.5,-78,0,3,true);
  });

  // 6. Banyan Thicket (NE): ranger watchtower lantern, fallen logs, roots & mossy stones.
  prop.beacon(90,9.0,-102,0xe89b32);
  smallProps(()=>{
    prop.railing(90,4.5,-105.8,0,7.6,0x6e4e30);
    prop.railing(86.2,4.5,-102,Math.PI/2,7.6,0x6e4e30);
    prop.railing(93.8,4.5,-102,Math.PI/2,7.6,0x6e4e30);
    prop.fallenLog(116,1.5,-132,.4,3.8);prop.fallenLog(138,1.0,-92,-.6,3.6);
    prop.campfire(104,0,-112);
  });

  // 7. Log Causeway (Center marsh chokepoint): giant decorative fallen-log flank, pilings, lanterns & rope rails.
  // Giant weathered fallen log lying beside the southern causeway span for iconic visual read.
  _pcyl(8,1.45,38,0,.65,.82,22,9,0,0,0,0x5e4228,'planks',Math.PI/2,0,.18);
  prop.beacon(0,5.8,22,0xe89b32);
  smallProps(()=>{
    for(let z=-6;z<=46;z+=8){
      _pcyl(-2.8,0,z,0,.18,.22,2.4,6,0,1.2,0,0x523822,'planks',0,0,0,false,false);
      _pcyl(2.8,0,z,0,.18,.22,2.4,6,0,1.2,0,0x523822,'planks',0,0,0,false,false);
    }
    prop.ropeBridge(-16,1.2,16,-4,16);
    prop.buoy(-32,.1,46,0,0xe89b32);prop.buoy(26,.1,52,0,0x2e8e7a);
  });

  // 8. Stilt Village (SE marsh): stilt pilings under huts & walkways, cloth shades, campfire, piers & palms.
  prop.campfire(136,0,148);
  for(const [px,pz] of [[78,154],[144,116],[122,162],[84,84]]){
    if(boxFree(px,0,pz,2,6,2,.4))prop.palmTree(px,0,pz,rng()*6,8.0+rng()*2.8);
  }
  smallProps(()=>{
    for(const [hx,hz] of [[116,102],[88,116],[112,134],[138,124]]){
      for(const sx of [-4.5,4.5])for(const sz of [-4.5,4.5])_pcyl(hx+sx,0,hz+sz,0,.22,.26,1.2,6,0,.6,0,0x563c26,'planks',0,0,0,false,false);
    }
    prop.clothShade(100,1.0,122,.2,4.4,3.4,0xe89b32);
    prop.clothShade(126,1.0,114,-.3,4.2,3.2,0x2e8e7a);
    prop.ropeCoil(78,1.0,116,0);prop.ropeCoil(138,1.0,132,Math.PI/2);
  });

  // 9. Flooded Dredge (Far-SW): rusted digger/crane arm atop the barge, floodlight, barrels & logs.
  prop.digger(-146,1.6,106,.35);
  prop.antenna(-146,5.2,96,0,6.5,true);
  smallProps(()=>{
    prop.floodlight(-134,0,116,-Math.PI/3,5.4);
    prop.barrel(-136,0,124,0,0xe89b32);prop.barrel(-134.8,0,124.8,0,0x2e8e7a);
    prop.fallenLog(-122,0,114,.5,4.0);
    prop.warnSign(-160,0,118,Math.PI/2,1,true);
  });

  // 10. Emerald Bluff (Far-East limestone ridge, y = 3.0): ruined watchpost vines, broken columns & beacon.
  prop.beacon(168,7.6,26,0x2e8e7a);
  prop.vines(168,7.0,32.2,0,9,4.2);
  prop.brokenColumn(156,3.0,18,rng()*6,4.2);prop.brokenColumn(180,3.0,34,rng()*6,3.8);
  smallProps(()=>{
    prop.sandbags(160,3.0,34,0,6,3);
    prop.mossyStone(176,3.0,18,rng()*6,1.0);
  });

  // 11. Extraction zones.
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 11b. Terrain landmark dressing: Serpent Peak overgrown shrine summit & Viper Gorge bridge/vines.
  prop.beacon(-98,5.2,-26.6,0xe89b32);
  prop.brokenColumn(-102,5.0,-29,0.5,3.8);prop.brokenColumn(-94,5.0,-29,2.1,3.4);
  smallProps(()=>{
    prop.mossyStone(-98,5.0,-23,1.2,1.0);
    prop.railing(105.3,3.0,-42,Math.PI/2,10,0x6e4e30);
    prop.railing(110.7,3.0,-42,Math.PI/2,10,0x6e4e30);
    prop.mossyStone(100,0,-42,0.4,1.1);prop.mossyStone(116,0,-42,2.0,1.0);
  });

  // 12. Four instanced swamp/jungle foliage meshes (only 4 draw calls for ~740 visual-only items, distance-culled).
  // Kept strictly non-solid so dense jungle undergrowth never traps bots.
  const ferns=[],pads=[],reeds=[],shrubs=[];
  for(let k=0;k<260;k++){
    const x=(rng()*2-1)*206,z=(rng()*2-1)*206;
    if(_swInWater(x,z,3)||!boxFree(x,0,z,1.0,.8,1.0,.5)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    const fy=groundAt(x,z,6,.5);
    ferns.push({x,y:fy+.28,z,ry:rng()*6.28,sx:.9+rng()*.8,sy:.7+rng()*.7,sz:.9+rng()*.8,col:k%3===0?0x3a6e2c:k%3===1?0x4d8436:0x2d5a24});
  }
  for(let k=0;k<180;k++){
    const lobe=_SW_WATER[(rng()*_SW_WATER.length)|0];
    const x=lobe[0]+3+rng()*Math.max(2,lobe[1]-lobe[0]-6),z=lobe[2]+3+rng()*Math.max(2,lobe[3]-lobe[2]-6);
    if(!boxFree(x,0,z,1.2,.6,1.2,.4))continue;
    const s=.65+rng()*1.15;
    pads.push({x,y:.11,z,ry:rng()*6.28,sx:s,sy:1,sz:s,col:k%3===0?0x457a34:k%3===1?0x588e3e:0x36662c});
  }
  for(let k=0;k<150;k++){
    const x=(rng()*2-1)*200,z=-196+rng()*370;
    if(!_swInWater(x,z,4)||_swInWater(x,z,-7)||!boxFree(x,0,z,.8,1.2,.8,.4))continue;
    reeds.push({x,y:.65,z,ry:rng()*6.28,sx:.75+rng()*.6,sy:.8+rng()*.75,sz:.75+rng()*.6,col:k%2?0x4b7434:0x5e7e3c});
  }
  for(let k=0;k<150;k++){
    const x=(rng()*2-1)*204,z=-204+rng()*220;
    if(_swInWater(x,z,5)||!boxFree(x,0,z,1.4,1.2,1.4,.6)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<9))continue;
    const sy=groundAt(x,z,6,.5);
    shrubs.push({x,y:sy+.55,z,ry:rng()*6.28,sx:1.1+rng()*1.1,sy:.65+rng()*.65,sz:1.1+rng()*1.1,col:k%3===0?0x2e5c26:k%3===1?0x3e6e2e:0x4a7836});
  }
  addInstanced(new THREE.ConeGeometry(.42,.62,5),wmat(0xffffff,'grass'),ferns,true);
  addInstanced(new THREE.CylinderGeometry(.75,.75,.04,8),wmat(0xffffff,'grass'),pads,true);
  addInstanced(new THREE.CylinderGeometry(.12,.22,1.3,5),wmat(0xffffff,'grass'),reeds,true);
  addInstanced(new THREE.DodecahedronGeometry(.68,0),wmat(0xffffff,'grass'),shrubs,true);
  dressWallFeet('swamp',44);
}

LAYOUTS.swamp=()=>{
  // 5 fixed extraction points matching the perimeter clearings in T33-concept.png.
  EXTPTS.push([-178,.02,-180],[184,.02,-180],[-186,.02,24],[-8,.02,192],[182,.02,184]);

  // 1. Sunken Temple (North-Central mossy stepped terrace y = 2.0, 3-story Sanctuary + 2-story Shrine + skybridge).
  poi('Sunken Temple',-18,-124,62);
  tundraHill(-18,-128,96,86,4,0x6a765a,'moss');
  multiStoryAt(-32,2.0,-134,12,12,3,0x7c866a,0x48583e,'moss','stone','tech');
  multiStoryAt(0,2.0,-134,12,12,2,0x828c70,0x48583e,'moss','stone','tech');
  // Mossy stone skybridge at y = 6.4 cleanly linking both Floor 1 south balconies (x = -22.8..-9.2).
  addBox(-16,6.0,-126.4,14.4,.4,3.2,0x768266,'stone');loot(-16,6.4,-126.4);
  // Ruined mossy courtyard enclosure along south terrace edge with wide 10 m central gateway.
  addBox(-38,2.0,-102,26,3.4,1.2,0x6e7a5e,'moss');
  addBox(6,2.0,-102,26,3.4,1.2,0x6e7a5e,'moss');
  addBox(-50,2.0,-116,1.2,3.2,26,0x6e7a5e,'moss');
  addBox(18,2.0,-116,1.2,3.2,26,0x6e7a5e,'moss');
  loot(-16,2.0,-112);

  // 2. Canopy Outpost (NW raised jungle ridge y = 1.5, buried research station + field cabins + dense trees).
  poi('Canopy Outpost',-144,-104,54);
  tundraHill(-144,-104,82,76,3,0x4e683c,'grass');
  multiStoryAt(-150,1.5,-112,14,12,2,0xc4cab6,0x3b5848,'concrete','metal','tech');
  shell(-126,1.5,-114,10,10,3.8,0x7a5938,0x48583e,'planks','roof','house');
  shell(-154,1.5,-86,10,10,3.8,0x725436,0x48583e,'planks','roof','barracks');
  addBox(-138,1.5,-100,2.2,1.5,2.2,0xe89b32,'metal');
  loot(-138,1.5,-104);

  // 3. Banyan Thicket (NE rolling jungle canopy hills + climbable wooden ranger watchtower + dense ambush grove).
  poi('Banyan Thicket',124,-116,62);
  tundraHill(112,-138,52,46,3,0x4a6638,'grass');
  tundraHill(146,-98,48,44,2,0x466236,'grass');
  // Climbable wooden ranger watchtower overlooking the northern river inlet (deck at y = 4.5, roof at y = 8.6).
  addBox(90,4.1,-102,8,.4,8,0x7a5938,'planks');
  for(const sx of [-3.4,3.4])for(const sz of [-3.4,3.4])addBox(90+sx,0,-102+sz,.6,8.4,.6,0x5a4028,'planks');
  addBox(90,8.4,-102,9,.4,9,0x48583e,'roof');
  stairsAt(90,0,-89,0,-1,9,2.8,0x7a5938,'planks');
  loot(90,4.5,-102);loot(112,1.5,-138);
  // Hand-placed giant banyan/jungle canopy trees framing tight ambush sightlines (narrow trunks, wide gaps).
  for(const [tx,tz] of [
    [98,-146],[126,-152],[148,-136],[104,-122],[132,-124],[160,-112],
    [118,-102],[144,-82],[112,-76],[168,-88],[136,-162],[84,-132],
    [172,-136],[154,-66],[96,-84],[124,-138],
  ]){
    const ty=groundAt(tx,tz,6,.5);
    if(boxFree(tx,ty,tz,2.4,8,2.4,.8))swampTree(tx,ty,tz,true);
  }

  // 4. Blackwater Marsh (Center-SW open shallow water basin with lily-pad-style mossy islets & cover logs).
  poi('Blackwater Marsh',-64,66,68);
  // Stepping-stone mossy mud islets rising 0.5..1.0 m above the shallow water.
  tundraHill(-108,34,24,18,2,0x526a3c,'moss');loot(-108,1.0,34);
  tundraHill(-54,96,26,22,2,0x4e663a,'moss');loot(-54,1.0,96);
  tundraHill(-22,68,14,12,1,0x587040,'moss');
  tundraHill(-84,68,14,14,1,0x546c3e,'moss');
  tundraHill(34,42,16,14,1,0x526a3c,'moss');
  tundraHill(26,76,12,12,1,0x587040,'moss');
  // Sparse cover stumps/rocks on the larger marsh islets.
  swampTree(-112,1.0,32,true);swampTree(-58,1.0,98,true);
  addBox(-48,1.0,92,3.2,1.4,1.4,0x6e7a5a,'moss');

  // 5. Log Causeway (Center signature river/marsh crossing chokepoint + central stilt watch-shack + river footbridges).
  poi('Log Causeway',2,22,48);
  // Central marsh island at (0, 22) anchoring the causeway chokepoint.
  tundraHill(0,22,24,22,2,0x526a3c,'moss');
  // Climbable stilt watch-shack atop the central island (floor at y = 1.0, roof at y = 5.4).
  shell(0,1.0,22,8,8,4.0,0x7a5938,0x48583e,'planks','roof','tech');
  stairsAt(5.6,1.0,18,0,1,8,2.2,0x7a5938,'planks');
  loot(0,5.4,22);
  // Elevated north & south timber boardwalk spans (y = 1.5) with smooth walkable ramps on both ends.
  swampBridge(0,-14,0,11,1.5,4.4,0x785838);
  swampBridge(0,33,0,58,1.5,4.4,0x785838);
  loot(0,1.5,-2);loot(0,1.5,46);
  // Two wooden footbridges crossing the northern river inlet between Sunken Temple & Banyan Thicket.
  swampBridge(40,-78,80,-78,1.5,4.0,0x785838);
  swampBridge(42,-152,82,-152,1.5,4.0,0x785838);
  loot(60,1.5,-78);loot(62,1.5,-152);

  // 6. Stilt Village (SE cluster of raised wooden huts on plank walkways over shallow lagoon).
  poi('Stilt Village',112,122,56);
  // Raised plank boardwalk network at y = 1.0 over the lagoon, with 2-step shore ramps.
  addBox(112,.7,118,52,.3,4.2,0x7a5938,'planks');
  addBox(102,.7,122,4.2,.3,44,0x7a5938,'planks');
  stairsAt(84,0,118,1,0,2,4.2,0x7a5938,'planks');
  stairsAt(140,0,118,-1,0,2,4.2,0x7a5938,'planks');
  stairsAt(102,0,98,0,1,2,4.2,0x7a5938,'planks');
  stairsAt(102,0,146,0,-1,2,4.2,0x7a5938,'planks');
  // Timber stilt deck platforms at y = 1.0 under each hut so interiors & stair landings stay level over the water.
  addBox(114,.7,102,26,.3,18,0x6e4e30,'planks');
  addBox(88,.7,116,13,.3,13,0x6e4e30,'planks');
  addBox(112,.7,134,13,.3,13,0x6e4e30,'planks');
  addBox(138,.7,124,13,.3,13,0x6e4e30,'planks');
  // 2-story Boatman's Lodge + 3 single-story stilt huts anchored at y = 1.0.
  multiStoryAt(116,1.0,102,12,10,2,0x7a5938,0x48583e,'planks','roof','house');
  shell(88,1.0,116,10,10,3.8,0x725436,0x48583e,'planks','roof','house');
  shell(112,1.0,134,10,10,3.8,0x7a5938,0x48583e,'planks','roof','house');
  shell(138,1.0,124,10,10,3.8,0x6e5034,0x48583e,'planks','roof','house');
  loot(102,1.0,118);

  // 7. Flooded Dredge (Far-SW muddy bank, rusted swamp barge with climbable deck, containers & open mud flats).
  poi('Flooded Dredge',-146,112,56);
  // Half-submerged rusted barge hull (deck at y = 1.6) with gangplank ramp from the mud bank.
  addBox(-146,0,102,14,1.6,24,0x5a4c42,'metal');
  stairsAt(-146,0,118,0,-1,3,3.8,0x7a5938,'planks');
  // Climbable barge wheelhouse/control cabin (floor at y = 1.6, roof at y = 5.2).
  shell(-146,1.6,96,8,8,3.2,0x685a50,0x444c4a,'corrugated','metal','tech');
  stairsAt(-140.4,1.6,92,0,1,7,2.2,0x5a4c42,'metal');
  loot(-146,5.2,96);loot(-146,1.6,108);
  // Muddy staging yard containers & low cover crates on the bank.
  for(const [cx,cz,tiers,col] of [[-168,108,2,0x2e8e7a],[-168,122,1,0xe89b32],[-130,126,1,0x8a4e36]]){
    for(let k=0;k<tiers;k++){bigBoxSolid(cx,k*2.6,cz,3,2.6,8,col);prop.container(cx,k*2.6,cz,0,3,2.6,8,col)}
    if(tiers===1)loot(cx,2.6,cz);
  }
  cover(-152,134);

  // 8. Emerald Bluff (Far-East stepped mossy limestone ridge y = 3.0 overlooking the marsh & Stilt Village).
  poi('Emerald Bluff',168,26,54);
  tundraHill(168,26,68,78,6,0x647258,'moss');
  // Ruined climbable stone watchpost crowning the y = 3.0 plateau (roof at y = 7.4).
  shell(168,3.0,26,12,10,4.0,0x788468,0x48583e,'moss','stone','tech');
  stairsAt(175.6,3.0,21,0,1,9,2.4,0x6e7a5e,'stone');
  loot(168,7.4,26);
  // Secondary limestone shoulder to the south-east.
  tundraHill(178,76,42,38,4,0x5c6a52,'moss');
  loot(178,2.0,76);

  // 9. Continuous terrain elevation: Serpent Peak mountain, Viper Gorge & rolling jungle hills.
  terrainPeak(-98,-32,60,54,10,0x4e683c,'grass',0x647258,'moss',0x768266,'stone');
  terrainGorge(108,-42,44,10,20,6,0x5c6a52,'moss',0x785838,'planks');
  terrainHill(-154,-22,40,36,4,0x4a6638,'grass',5.4,5.2,0x5c6a52,'moss');
  terrainHill(-14,-48,42,34,3,0x526a3c,'moss',5.8,5.4);
  terrainHill(-82,168,50,38,5,0x4e663a,'moss',5.6,5.2,0x647258,'stone');
  terrainHill(54,178,46,34,4,0x4a6638,'grass',5.6,5.2);
  terrainHill(-102,-176,44,36,4,0x486436,'grass',5.4,5.4,0x5c6a52,'moss');
  terrainHill(172,-142,38,34,3,0x466236,'grass',5.4,5.2);
  terrainHill(-178,168,36,34,3,0x546c3e,'moss',5.4,5.2);

  // 10. Organic jungle trees & mossy boulders across dry terrain (keeping marsh open & clear of POIs/extracts).
  const sprinkleSwamp=(n,x0,x1,z0,z1,fn)=>{
    let k=0;
    for(let t=0;t<n*14&&k<n;t++){
      const x=x0+srand()*(x1-x0),z=z0+srand()*(z1-z0);
      if(_swInWater(x,z,6)||!boxFree(x,0,z,4.8,16,4.8,1.2)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<11))continue;
      const y=groundAt(x,z,6,.5);
      fn(x,y,z);k++;
    }
  };
  // Dense canopy clusters around NW Canopy Outpost, north perimeter, and eastern ridge.
  sprinkleSwamp(20,-206,-76,-206,-14,swampTree);
  sprinkleSwamp(16,82,206,-206,-24,swampTree);
  sprinkleSwamp(12,-206,206,156,206,swampTree);
  sprinkleSwamp(26,-206,206,-206,206,(x,y,z)=>rock(x,z));

  dressSwamp();
};

/* ---------- T34 farmland, town & jungle map: Heartland (open farming plains, dense multi-story town, eastern jungle fringe) ---------- */
// Winding shallow jungle creek along the eastern fringe [x0, x1, z0, z1] (non-solid water so players & bots wade freely).
const _FL_CREEK=[[108,144,-34,-12],[136,178,-22,4],[170,222,-10,20]];
function _flInCreek(x,z,pad){
  const p=pad||0;
  for(const [x0,x1,z0,z1] of _FL_CREEK)if(x>=x0-p&&x<=x1+p&&z>=z0-p&&z<=z1+p)return true;
  return false;
}
// Solid farm hay bale cover (visual prop.hayBale matching its exact solid box).
function _flHay(x,y,z,turn){
  solids.push({min:[x-1.5,y,z-1.5],max:[x+1.5,y+1.6,z+1.5],col:0xdcb848,surf:'sand'});
  prop.hayBale(x,y,z,turn||0,3,1.6,3);
}
// Low wooden pasture fence segment with real waist-high cover (1.1 m tall) and wide gates left open between calls.
function _flFence(x,y,z,len,horiz,col){
  const c=col||0x8c6239;
  if(horiz){
    solids.push({min:[x-len/2,y,z-.22],max:[x+len/2,y+1.1,z+.22],col:c,surf:'planks'});
    prop.picketFence(x,y,z,0,len,c);
  }else{
    solids.push({min:[x-.22,y,z-len/2],max:[x+.22,y+1.1,z+len/2],col:c,surf:'planks'});
    prop.picketFence(x,y,z,Math.PI/2,len,c);
  }
}

function dressFarmland(){
  const rng=srng(45037);
  // 1. Irregular patchwork farmland fields (golden wheat, tilled brown loam, sage pasture) + deep emerald eastern jungle floor.
  [
    // NW & North golden wheat & tilled loam fields around Redbarn Homestead and Millers Knoll
    [-184,-186,58,44,.12,0xc9a84c,'sand'],[-104,-176,66,54,-.08,0x73563a,'sand'],
    [-186,-88,56,64,-.1,0x785a3c,'sand'],[-102,-88,54,48,.14,0x73563a,'sand'],
    [-142,-44,58,42,.08,0xc9a84c,'sand'],[-48,-182,58,56,.1,0xd0b052,'sand'],
    [-36,-116,52,44,-.06,0xc8a64a,'sand'],[26,-112,56,40,.08,0x8ea252,'grass'],
    // West Pasture rolling meadows & SW Southgrain wheat/loam patchwork
    [-168,8,74,84,.06,0x739048,'grass'],[-112,38,56,64,-.08,0x7c984e,'grass'],
    [-178,108,58,56,.12,0x74583c,'sand'],[-118,86,58,46,-.1,0x785c3e,'sand'],
    [-192,162,56,52,.08,0xc9a84c,'sand'],[-114,186,66,46,-.08,0xd0b052,'sand'],
    [-76,124,52,52,.1,0x73563a,'sand'],
    // Open greenbelt meadow buffer around Heartland Town & Old Station
    [4,10,126,118,.02,0x889e5c,'grass'],[-10,136,88,62,-.04,0x829856,'grass'],
    // Eastern Jungle Fringe deep emerald/mossy floor (x > 102)
    [164,-128,118,176,.04,0x3c5a2e,'grass'],[164,126,118,178,-.04,0x3a562d,'grass'],
    [166,-4,116,96,.02,0x425e34,'moss'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.015+i*.0015,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));

  // 2. Single merged non-overlapping animated water along the eastern Jungle Creek.
  _waterUnion(_FL_CREEK,.11,0x2b7478,.9);

  // 3. Organic curving paved country road + forking dirt farm & jungle lanes (cleanly above field patches).
  let flRoadI=0;
  const segRoad=(x1,z1,x2,z2,w,col,sf)=>{
    const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
    _pbox((x1+x2)/2,.072+flRoadI++*.0011,(z1+z2)/2,ry,w,.02,L+1.4,0,0,0,col,sf,0,0,0,false,false);
  };
  const paved=(x1,z1,x2,z2,w)=>segRoad(x1,z1,x2,z2,w||7.2,0x666866,'asphalt');
  const dirt=(x1,z1,x2,z2,w)=>segRoad(x1,z1,x2,z2,w||5.4,TH.road,'sand');
  // Paved highway: NW edge -> bends past Redbarn -> enters Heartland Town Main Street -> Market Square -> curves south past Old Station
  paved(-222,-158,-182,-142,7.2);paved(-182,-142,-148,-96,7.2);paved(-148,-96,-94,-68,7.2);
  paved(-94,-68,-44,-52,7.2);paved(-44,-52,-12,-28,7.2);
  // Heartland Town Main Street & Market Square plaza pavement (curvilinear street feel)
  paved(-12,-28,-4,-6,8.0);paved(-4,-6,0,10,9.5);paved(0,10,6,30,8.0);paved(6,30,18,56,7.6);
  paved(-40,10,48,10,6.6); // cross-street through Market Square
  _pcyl(0,.12,10,0,15,15,.02,16,0,0,0,0x8e8a80,'stone',0,0,0,false,false);
  // Southern highway exit past Old Station
  paved(18,56,30,94,7.2);paved(30,94,24,146,7.2);paved(24,146,24,222,7.2);
  // Forking dirt farm roads: Redbarn -> Millers Knoll -> North Extract -> Tanglewood Fringe
  dirt(-128,-102,-88,-126,5.2);dirt(-88,-126,-48,-146,5.2);
  dirt(22,-142,46,-176,5.2);dirt(46,-176,56,-116,5.2);
  dirt(56,-116,102,-114,5.2);dirt(102,-114,132,-112,5.0);
  // Town -> North-East lane -> Tanglewood & Jungle Creek bridges -> Overgrown Ruins
  dirt(24,-28,56,-68,5.4);dirt(56,-68,56,-116,5.4);
  dirt(48,10,92,16,5.4);dirt(92,16,128,-4,5.2);dirt(142,-36,144,-82,5.0);
  dirt(142,10,180,14,5.0);dirt(180,-18,176,-68,4.8);
  dirt(92,16,108,68,5.2);dirt(108,68,128,104,5.2);
  dirt(108,68,148,54,5.0);dirt(148,54,186,44,5.0);
  // Town -> West Pasture -> Southgrain Silos -> Old Station
  dirt(-40,10,-94,16,5.4);dirt(-94,16,-146,24,5.2);
  dirt(-42,42,-82,82,5.4);dirt(-82,82,-116,114,5.4);
  dirt(-116,114,-154,148,5.2);dirt(-154,148,-188,166,5.2);
  dirt(-104,132,-54,144,5.2);dirt(-54,144,-14,146,5.2);

  // 4. Heartland Town / Market Square dressing: central fountain, Town Hall clocktower spire, awnings, porches, shop signs, lamps & shutters.
  prop.fountain(0,.03,10,[4.8,2.4,4.8]);
  // Clocktower belfry & pyramid roof atop the 3-story Town Hall (-28, 13.6, -14).
  _pbox(-28,13.6,-14,0,4.6,5.6,4.6,0,2.8,0,0xdcccb0,'brick');
  _pbox(-28,17.2,-14,0,2.4,2.4,4.76,0,0,0,0xf5ead2,'plaster',0,0,0,false,false);
  _pbox(-28,17.2,-14,0,4.76,2.4,2.4,0,0,0,0xf5ead2,'plaster',0,0,0,false,false);
  _pcon(-28,19.2,-14,Math.PI/4,3.8,4.6,4,0,2.3,0,0x8e3c2a,'roof');
  prop.beacon(-28,24.0,-14,0xffc24a);
  prop.antenna(26,13.6,-12,0,6.0,true);
  smallProps(()=>{
    // Street lamps lining Market Square & Main Street
    for(const [lx,lz,lt] of [
      [-14,-2,0],[14,-2,0],[-14,22,Math.PI],[14,22,Math.PI],
      [-10,-24,Math.PI/2],[10,-24,-Math.PI/2],[-10,36,Math.PI/2],[16,38,-Math.PI/2],
    ])prop.streetLamp(lx,0,lz,lt,5.6);
    // Shop awnings, signs & shutters giving the town rich street-level character
    prop.awning(20,3.8,16,-Math.PI/2,5.6,0xc44832,0xf0e8d6);
    prop.awning(-22,3.8,16,Math.PI/2,5.6,0x2f7d52,0xf0e8d6);
    prop.awning(0,3.8,-29,0,5.8,0xc44832,0xf0e8d6);
    prop.awning(20,3.8,-12,-Math.PI/2,5.6,0x3a6a8a,0xf0e8d6);
    prop.shopSign(20,4.6,12,-Math.PI/2,1,false);
    prop.shopSign(-22,4.6,12,Math.PI/2,2,false);
    prop.shopSign(10,5.2,40,Math.PI,4,false);
    prop.porch(-22,0,39,Math.PI,5.4,0x7c5432);
    prop.porch(46,0,33,Math.PI,5.4,0x7c5432);
    prop.railing(24.2,4.4,4.0,Math.PI/2,14,0x5c422c);
    prop.railing(27.8,4.4,4.0,Math.PI/2,14,0x5c422c);
    prop.railing(-29.8,4.4,3.0,Math.PI/2,16,0x5c422c);
    prop.railing(-26.2,4.4,3.0,Math.PI/2,16,0x5c422c);
    prop.cart(-12,0,26,.4,[2.6,1.3,1.6]);
    prop.garden(-16,0,46,0,3.6,2.2);
  });

  // 5. Redbarn Homestead (NW, y = 1.5): windmill, barn pitched roof crest, tractor, porch, garden & water trough.
  prop.windmill(-132,1.5,-138,.4,21);
  prop.tractor(-136,1.5,-110,.5,0xc83e2a);
  // Decorative barn roof peak above the big red barn (-148, 8.1, -132).
  _pbox(-148,8.1,-132,0,18.4,1.8,9.6,0,.9,0,0x5c4636,'roof',0,0,0,false,false);
  smallProps(()=>{
    prop.porch(-120,1.5,-109,0,5.2,0x7c5432);
    prop.garden(-112,1.5,-106,0,3.8,2.2);
    prop.cart(-156,1.5,-114,-.3,[2.6,1.3,1.6]);
    prop.well(-130,1.5,-122,0,[2.2,2.5,2.2]);
  });

  // 6. Millers Knoll (North ridge, y = 2.0): spinning windmill, stone well, tractor & timber carts.
  prop.windmill(8,2.0,-146,.55,22);
  prop.tractor(-26,2.0,-144,-.4,0x3f7a44);
  smallProps(()=>{
    prop.well(-20,2.0,-156,0,[2.2,2.5,2.2]);
    prop.cart(4,2.0,-158,.3,[2.6,1.3,1.6]);
    prop.logPile(-24,2.0,-166,Math.PI/3);
  });

  // 7. West Pasture (Far-West open fields): green tractor, cart & scattered wooden fence lines.
  prop.tractor(-146,0,30,.6,0x3f7a44);
  smallProps(()=>{
    prop.cart(-154,1.5,14,-.5,[2.6,1.3,1.6]);
    prop.logPile(-174,1.5,14,Math.PI/2);
  });

  // 8. Southgrain Silos (SW): tractor, overhead grain chute pipes, warning signs & barrels.
  prop.tractor(-134,0,152,-.4,0xc83e2a);
  for(const pz of [122,134])_pcyl(-146,11.5,pz,0,.35,.35,24,8,0,0,0,0x8a8e92,'metal',0,0,Math.PI/2);
  smallProps(()=>{
    prop.railing(-134.2,4.4,128,Math.PI/2,22,0x6c7276);
    prop.warnSign(-122,4.2,135.8,Math.PI,2,false);
    prop.barrel(-112,0,136,0,0xc44832);prop.barrel(-110.8,0,136.8,0,0xdcb848);
  });

  // 9. Old Station (South-Central): rural rail tracks curving along z = 166, signal light, floodlight & crates.
  prop.rails(-112,.02,174,-48,166);prop.rails(-48,.02,166,36,166);prop.rails(36,.02,166,94,174);
  prop.signalLight(-28,0,162,0);prop.signalLight(14,0,162,Math.PI);
  smallProps(()=>{
    prop.floodlight(-22,0,152,Math.PI/4,5.6);
    prop.shopSign(-12,4.2,140.8,Math.PI,4,false);
    prop.barrel(2,0,148,0,0xc44832);prop.barrel(3.2,0,148.8,0,0x2f7d52);
  });

  // 10. Tanglewood Fringe (NE Jungle edge) & East Creek: watchtower beacon, campfire, fallen logs, vines & bridge pilings.
  prop.beacon(126,9.0,-118,0xe89b32);
  prop.campfire(142,1.5,-118);
  smallProps(()=>{
    prop.railing(126,4.5,-121.8,0,7.6,0x6e4e30);
    prop.railing(122.2,4.5,-118,Math.PI/2,7.6,0x6e4e30);
    prop.railing(129.8,4.5,-118,Math.PI/2,7.6,0x6e4e30);
    prop.fallenLog(138,1.5,-138,.4,3.8);prop.fallenLog(168,1.0,-92,-.5,3.6);
    prop.vines(156,5.2,-120.8,0,10,3.6);
    for(const bx of [142,180])for(const bz of [-22,-8,6]){
      _pcyl(bx-2.4,0,bz,0,.18,.22,2.2,6,0,1.1,0,0x523822,'planks',0,0,0,false,false);
      _pcyl(bx+2.4,0,bz,0,.18,.22,2.2,6,0,1.1,0,0x523822,'planks',0,0,0,false,false);
    }
  });

  // 11. Overgrown Ruins (SE Jungle edge, y = 2.0): mossy columns, guardian statues, hanging vines & beacon.
  prop.beacon(152,11.2,124,0x2f7d52);
  prop.vines(152,10.2,130.2,0,10,5.2);prop.vines(152,6.0,117.8,Math.PI,10,3.8);
  prop.statue(136,2.0,114,Math.PI/2);prop.statue(136,2.0,134,Math.PI/2);
  for(const [cx,cz,ch] of [[132,102,4.8],[168,104,5.2],[132,142,4.4],[170,142,5.0]]){
    if(boxFree(cx,2.0,cz,2,5,2,.4))prop.brokenColumn(cx,2.0,cz,rng()*6,ch);
  }
  smallProps(()=>{
    for(const [sx,sz] of [[140,108],[164,112],[142,138],[164,136]])prop.mossyStone(sx,2.0,sz,rng()*6,1.0);
  });

  // 12. Extraction zones.
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 12b. Terrain landmark dressing: Ironwood Ridge hilltop beacon & Hollow Creek Cut bridge/stream.
  prop.antenna(76,5.0,-72.6,0,8.0,true);
  prop.beacon(76,13.2,-72.6,0xffc24a);
  _pbox(76,.026,112,0,46,.02,9.2,0,0,0,0x347478,'ice',0,0,0,false,false);
  smallProps(()=>{
    prop.sandbags(76,5.0,-68,0,6,3);
    prop.railing(73.3,3.0,112,Math.PI/2,10,0x6e4e30);
    prop.railing(78.7,3.0,112,Math.PI/2,10,0x6e4e30);
    prop.mossyStone(66,0,112,.8,1.0);prop.mossyStone(86,0,112,2.1,1.0);
  });

  // 13. Four instanced visual-only scatter meshes (wheat stalks, pasture tufts, jungle ferns, jungle shrubs — 4 draw calls, distance-culled).
  const wheat=[],tufts=[],ferns=[],shrubs=[];
  // Golden wheat stalks across NW, North & SW farmland patches (staying clear of town, roads & buildings).
  for(let k=0;k<320;k++){
    const patch=k%5;
    const [x0,x1,z0,z1]=patch===0?[-210,-158,-206,-166]:patch===1?[-168,-116,-62,-26]:patch===2?[-74,-18,-208,-158]:patch===3?[-214,-166,138,188]:[-144,-84,166,208];
    const x=x0+rng()*(x1-x0),z=z0+rng()*(z1-z0);
    if(!boxFree(x,0,z,.8,1,.8,.6)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<9))continue;
    const wy=groundAt(x,z,4,.5);
    wheat.push({x,y:wy+.42,z,ry:rng()*6.28,sx:.65+rng()*.45,sy:.85+rng()*.55,sz:.65+rng()*.45,col:k%3===0?0xd8b848:k%3===1?0xc9a43c:0xe2c85c});
  }
  // Meadow/pasture grass tufts across West Pasture & open greenbelt.
  for(let k=0;k<180;k++){
    const x=-208+rng()*296,z=-208+rng()*416;
    if((Math.abs(x-2)<56&&Math.abs(z-10)<56)||!boxFree(x,0,z,.9,.8,.9,.6)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<8))continue;
    const ty=groundAt(x,z,4,.5);
    tufts.push({x,y:ty+.22,z,ry:rng()*6.28,sx:.8+rng()*.55,sy:.7+rng()*.5,sz:.8+rng()*.55,col:k%3===0?0x688c3e:k%3===1?0x7ca04a:0x94a84c});
  }
  // Jungle ferns & undergrowth shrubs concentrated in the eastern Jungle Fringe (x > 104).
  for(let k=0;k<220;k++){
    const x=104+rng()*108,z=-208+rng()*416;
    if(_flInCreek(x,z,3)||!boxFree(x,0,z,1.0,.8,1.0,.5)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<9))continue;
    const fy=groundAt(x,z,6,.5);
    ferns.push({x,y:fy+.28,z,ry:rng()*6.28,sx:.9+rng()*.8,sy:.75+rng()*.7,sz:.9+rng()*.8,col:k%3===0?0x35682a:k%3===1?0x467e32:0x2a5622});
  }
  for(let k=0;k<140;k++){
    const x=108+rng()*104,z=-208+rng()*416;
    if(_flInCreek(x,z,4)||!boxFree(x,0,z,1.4,1.2,1.4,.6)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<10))continue;
    const sy=groundAt(x,z,6,.5);
    shrubs.push({x,y:sy+.55,z,ry:rng()*6.28,sx:1.1+rng()*1.0,sy:.65+rng()*.6,sz:1.1+rng()*1.0,col:k%3===0?0x2b5824:k%3===1?0x3a6a2c:0x447434});
  }
  addInstanced(new THREE.ConeGeometry(.24,.88,4),wmat(0xffffff,'sand'),wheat,true);
  addInstanced(new THREE.ConeGeometry(.32,.5,4),wmat(0xffffff,'grass'),tufts,true);
  addInstanced(new THREE.ConeGeometry(.42,.62,5),wmat(0xffffff,'grass'),ferns,true);
  addInstanced(new THREE.DodecahedronGeometry(.68,0),wmat(0xffffff,'grass'),shrubs,true);
  dressWallFeet('farmland',45);
}

LAYOUTS.farmland=()=>{
  // 5 fixed extraction points around the perimeter clearings (matching T34-concept.png).
  EXTPTS.push([-196,.02,-148],[44,.02,-192],[-194,.02,168],[24,.02,198],[192,.02,42]);

  // 1. Heartland Town / Market Square (Center: dense multi-story close-quarters & verticality hub).
  poi('Market Square',2,10,66);
  // Central fountain stone curb solid (visual prop.fountain sits cleanly on top).
  bigBoxSolid(0,0,10,4.6,1.1,4.6,0x8a867c);
  // 3-story Town Hall & Clocktower (NW of plaza, roof y = 13.2) + 2-story West Market Row (SW of plaza, roof y = 8.8).
  multiStoryAt(-28,0,-14,14,12,3,0xdcccb0,0xa4543a,'brick','roof','tech');
  multiStoryAt(-28,0,16,12,10,2,0xf0e8d6,0xa4543a,'plaster','roof','house');
  // West street skybridge at y = 4.4 linking Town Hall Floor 1 south balcony (z = -5.0) to West Market Row Floor 1 north door (z = 11.0).
  addBox(-28,4.0,3.0,3.6,.4,16.4,0x8c6239,'planks');loot(-28,4.4,3.0);
  // 3-story Corner Hotel (NE of plaza, roof y = 13.2) + 2-story General Store (SE of plaza, roof y = 8.8).
  multiStoryAt(26,0,-12,12,12,3,0xe8d9be,0x9c4832,'plaster','roof','house');
  multiStoryAt(26,0,16,12,10,2,0xd6c4a4,0xa4543a,'brick','roof','house');
  // East street skybridge at y = 4.4 linking Corner Hotel Floor 1 south balcony (z = -3.0) to General Store Floor 1 north door (z = 11.0).
  addBox(26,4.0,4.0,3.6,.4,14.4,0x8c6239,'planks');loot(26,4.4,4.0);
  // North Tavern (2-story, y = 8.8), SW Corner Block (2-story, y = 8.8), East Terrace House (2-story, y = 8.8).
  multiStoryAt(0,0,-34,12,10,2,0xd4bea0,0x8e4430,'plaster','roof','house');
  multiStoryAt(-22,0,44,12,10,2,0xe0d0b4,0xa4543a,'brick','roof','house');
  multiStoryAt(46,0,38,12,10,2,0xf0e8d6,0x9c4832,'plaster','roof','house');
  // Town Garage / Workshop on the south edge of town with climbable roof (y = 5.6).
  shell(10,0,46,18,12,5.2,0x8a867c,0xc44832,'corrugated','metal','garage');
  stairsAt(20.6,0,40,0,1,11,2.6,0x8c6239,'metal');
  loot(10,5.6,46);
  // Street-level market cover crates & town supply truck.
  cover(-10,2);cover(12,24);truck(-6,28);

  // 2. Redbarn Homestead (NW raised farm knoll y = 1.5: big red barn, twin silos, 2-story farmhouse, fences & hay).
  poi('Redbarn Homestead',-142,-124,56);
  tundraHill(-142,-124,78,70,3,0x869e58,'grass');
  shell(-148,1.5,-132,18,14,6.2,0xb83c2c,0x5c4636,'planks','roof','garage');
  stairsAt(-137.4,1.5,-138,0,1,13,2.6,0x8c6239,'planks');
  loot(-148,8.1,-132);
  multiStoryAt(-120,1.5,-114,12,10,2,0xf0e8d6,0x7c4a32,'planks','roof','house');
  for(const sz of [-124,-136]){
    bigBoxSolid(-166,1.5,sz,6.4,15,6.4,0xe4ded0);
    prop.silo(-166,1.5,sz,3.1,16,0xe4ded0);
  }
  _flHay(-136,1.5,-122,.2);_flHay(-156,1.5,-118,-.4);
  _flFence(-142,1.5,-100,22,true);_flFence(-172,1.5,-112,18,false);

  // 3. Millers Knoll (North rolling wheat ridge y = 2.0: 2-story stone granary, windmill & hay stacks).
  poi('Millers Knoll',-8,-152,54);
  tundraHill(-8,-152,74,62,4,0x9aa454,'grass');
  tundraHill(-54,-142,44,38,2,0xa8a852,'grass');
  multiStoryAt(-8,2.0,-156,12,10,2,0xc8bca6,0x7c4e32,'stone','roof','house');
  _flHay(-28,2.0,-152,.3);_flHay(10,2.0,-162,-.2);_flHay(-54,1.0,-142,.5);
  _flFence(-34,2.0,-136,18,true);_flFence(14,2.0,-138,16,true);
  loot(-54,1.0,-142);

  // 4. West Pasture (Far-West genuinely open rolling countryside with low fences, hay bales & weathered shed).
  poi('West Pasture',-154,18,62);
  tundraHill(-168,22,48,44,3,0x7e9a50,'grass');
  tundraHill(-126,48,36,32,2,0x86a054,'grass');
  shell(-164,1.5,18,10,8,3.8,0x8c6239,0x5c4636,'planks','roof','house');
  _flHay(-148,0,8,.4);_flHay(-126,1.0,48,-.3);_flHay(-176,0,58,.2);_flHay(-108,0,-8,.6);
  _flHay(-186,0,-16,-.2);_flHay(-138,0,-32,.5);
  // Open pasture fence segments with wide vehicle/bot gaps between them.
  _flFence(-144,0,-12,24,true);_flFence(-102,0,26,22,false);_flFence(-156,0,66,26,true);
  loot(-126,1.0,48);

  // 5. Southgrain Silos (SW grain elevator depot: 4 tall silos, climbable gantry, loading warehouse & 2-story dispatch).
  poi('Southgrain Silos',-138,134,58);
  for(const sx of [-158,-146])for(const sz of [122,134]){
    bigBoxSolid(sx,0,sz,6.4,16,6.4,0xe4ded0);
    prop.silo(sx,0,sz,3.1,17,0xe4ded0);
  }
  // Climbable grain-chute gantry deck at y = 4.4 beside the silos.
  addBox(-136,4.0,128,4.2,.4,22,0x8a867c,'metal');
  stairsAt(-136,0,108,0,1,9,3.0,0x8c6239,'metal');
  loot(-136,4.4,128);
  shell(-122,0,142,18,12,5.4,0xb8b0a0,0x9c4832,'corrugated','metal','garage');
  multiStoryAt(-120,0,114,10,10,2,0xdcccb0,0x7c4e32,'plaster','roof','tech');
  truck(-142,154);_flHay(-168,0,148,.3);_flHay(-104,0,152,-.4);

  // 6. Old Station (South-Central rural rail/freight depot along the southern tracks).
  poi('Old Station',-12,146,52);
  shell(-12,0,146,16,10,4.4,0xc85a42,0x5c4636,'brick','roof','tech');
  stairsAt(-2.4,0,141,0,1,9,2.4,0x8c6239,'planks');
  loot(-12,4.8,146);
  // Parked freight wagon on the southern track at z = 166 (solid box matching prop.wagon).
  bigBoxSolid(-16,0,166,14,3.4,3.2,0xa83a2c);
  prop.wagon(-16,0,166,0,14,3.4,3.2,0xa83a2c);
  truck(-36,146);cover(6,154);

  // 7. Tanglewood Fringe (NE Jungle edge: mossy mounds, climbable wooden ranger watchtower, cabin & dense canopy).
  poi('Tanglewood Fringe',148,-118,60);
  tundraHill(146,-124,62,56,3,0x486838,'grass');
  tundraHill(176,-86,44,42,2,0x426234,'grass');
  // Climbable wooden ranger watchtower at (126, 0, -118) overlooking the meadow-jungle transition.
  addBox(126,4.1,-118,8,.4,8,0x7a5938,'planks');
  for(const sx of [-3.4,3.4])for(const sz of [-3.4,3.4])addBox(126+sx,0,-118+sz,.6,8.4,.6,0x5a4028,'planks');
  addBox(126,8.4,-118,9,.4,9,0x3e5834,'roof');
  stairsAt(126,0,-105,0,-1,9,2.8,0x7a5938,'planks');
  loot(126,4.5,-118);
  shell(156,1.5,-126,12,10,4.0,0x785838,0x3e5834,'planks','roof','tech');
  loot(176,1.0,-86);

  // 8. East Jungle Creek footbridges (two walkable y = 1.5 timber crossings linking NE & SE jungle).
  swampBridge(142,-36,142,8,1.5,4.2,0x785838);
  swampBridge(180,-22,180,22,1.5,4.2,0x785838);
  loot(142,1.5,-14);loot(180,1.5,0);

  // 9. Overgrown Ruins (SE Jungle edge: stepped mossy terrace y = 2.0, 2-story jungle temple watchhouse & ruined walls).
  poi('Overgrown Ruins',148,122,60);
  tundraHill(148,122,74,68,4,0x566a44,'moss');
  multiStoryAt(152,2.0,124,12,12,2,0x788468,0x425838,'moss','stone','tech');
  // Ruined mossy enclosure walls with wide 10 m openings so bots move cleanly through the ruins.
  addBox(126,2.0,104,1.2,3.0,20,0x647256,'moss');
  addBox(126,2.0,140,1.2,3.0,18,0x647256,'moss');
  addBox(148,2.0,96,24,3.0,1.2,0x647256,'moss');
  addBox(148,2.0,150,24,3.0,1.2,0x647256,'moss');
  loot(136,2.0,124);

  // 10. Continuous terrain elevation: Ironwood Ridge mountain, Hollow Creek Cut gorge & rolling countryside hills.
  terrainPeak(76,-78,60,54,10,0x7e9a50,'grass',0x6c7a5c,'stone',0x8c6239,'planks');
  terrainGorge(76,112,48,10,20,6,0x7a8a58,'moss',0x8c6239,'planks');
  terrainHill(-82,-52,46,38,4,0x869e58,'grass',5.6,5.4,0x9aa454,'grass');
  terrainHill(-68,92,50,40,5,0x7e9a50,'grass',5.6,5.4,0x8a9c54,'grass');
  terrainHill(146,56,38,34,3,0x4a6838,'moss',5.4,5.2);
  terrainHill(-86,188,48,34,4,0x9aa454,'grass',5.6,5.2);
  terrainHill(88,-174,44,36,4,0x5c7c42,'grass',5.4,5.4);
  terrainHill(-188,-68,36,38,3,0x86a054,'grass',5.2,5.6);
  terrainHill(78,22,34,30,2,0x889e5c,'grass',5.8,5.4);

  // 11. Dense jungle canopy trees along the entire Eastern Jungle Fringe (narrow trunk solids only, so bots never snag).
  for(const [tx,tz] of [
    [118,-184],[144,-188],[174,-178],[198,-162],[122,-154],[172,-152],[196,-124],
    [114,-92],[144,-78],[194,-78],[118,-52],[166,-48],[198,-38],
    [116,28],[154,32],[196,68],[118,64],[162,64],[198,104],[196,154],
    [114,166],[144,182],[178,186],[202,188],[118,122],[184,132],
  ]){
    const ty=groundAt(tx,tz,6,.5);
    if(!_flInCreek(tx,tz,5)&&boxFree(tx,ty,tz,2.4,8,2.4,.8))swampTree(tx,ty,tz,true);
  }
  const sprinkleFarmland=(n,x0,x1,z0,z1,fn)=>{
    let k=0;
    for(let t=0;t<n*14&&k<n;t++){
      const x=x0+srand()*(x1-x0),z=z0+srand()*(z1-z0);
      if(_flInCreek(x,z,6)||(Math.abs(x-2)<58&&Math.abs(z-10)<58)||!boxFree(x,0,z,4.8,16,4.8,1.2)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<11))continue;
      const y=groundAt(x,z,6,.5);
      fn(x,y,z);k++;
    }
  };
  // Extra jungle canopy trees in the East fringe (x > 110).
  sprinkleFarmland(28,110,214,-210,210,swampTree);
  // Sparse countryside shade trees & field boulders across the open farmland (keeping sightlines wide & open).
  sprinkleFarmland(24,-212,92,-210,210,(x,y,z)=>leafyTreeSolid(x,z));
  sprinkleFarmland(22,-212,212,-210,210,(x,y,z)=>rock(x,z));

  dressFarmland();
};

/* ---------- T37 volcanic map: Cinderfall (ash badlands, Magma Rift lava river, Caldera Peak, Smelter Works) ---------- */
// Winding Magma Rift lava river reaches [x0, x1, zNorth, zSouth] cutting diagonally from NW to SE.
const _CF_LAVA=[
  [-228,-132,-56,-34],
  [-132,-62,-44,-14],
  [-62,24,-22,12],
  [24,108,4,38],
  [108,228,28,58],
];
function _cfInLava(x,z,pad){
  const p=pad||0;
  for(const [x0,x1,zn,zs] of _CF_LAVA)if(x>=x0-p&&x<=x1+p&&z>=zn-p&&z<=zs+p)return true;
  return false;
}
function _cfLavaPool(x0,x1,z0,z1,yTop){
  const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,y=yTop||.72;
  // Solid crust at y = 0.72 (> nav STEP 0.61) prevents spawns & bot pathing into lava while avoiding invisible holes.
  bigBoxSolid(cx,0,cz,w,y,d,0xff4a10);
  _pbox(cx,y-.01,cz,0,w,.04,d,0,0,0,0xff4a10,'',0,0,0,true,false);
  _pbox(cx,y+.016,cz,0,w*.68,.02,d*.36,0,0,0,0xffa824,'',0,0,0,true,false);
  HAZARDS.push({x0:x0-.2,x1:x1+.2,z0:z0-.2,z1:z1+.2,yMax:y+.55,dmg:12,tdmg:38,name:'Lava',col:0xff5214});
}

function dressCinder(){
  const rng=srng(46021);
  // 1. Scorched ash, charcoal slag & rusted iron-oxide ground patches (staggered non-solid).
  [
    [-146,-132,124,116,.08,0x241f1d,'basalt'],[-142,116,136,128,-.06,0x362f2c,'sand'],
    [134,-122,128,118,.06,0x2e2826,'asphalt'],[128,136,122,116,-.08,0x342c29,'basalt'],
    [24,-108,96,82,.04,0x26201e,'basalt'],[8,132,108,92,-.04,0x3a322f,'sand'],
    [-156,22,82,66,.05,0x282220,'basalt'],[168,-26,84,72,-.06,0x322a27,'basalt'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.015+i*.0015,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));

  // 2. Winding unpaved ash & slag haul roads connecting all 7 regions across the 3 bridges.
  let cfRoadI=0;
  const road=(x1,z1,x2,z2,w)=>{
    const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
    _pbox((x1+x2)/2,.068+cfRoadI++*.0011,(z1+z2)/2,ry,w||6.4,.02,L+1.4,0,0,0,TH.road,'asphalt',0,0,0,false,false);
  };
  // North volcanic ridge loop: Caldera foothills -> Obsidian Spire -> Smelter Works
  road(-128,-74,-96,-58,6.4);road(-96,-58,-46,-68,6.4);road(-46,-68,24,-74,6.4);
  road(24,-74,78,-84,6.4);road(78,-84,126,-92,6.4);road(126,-92,166,-44,6.0);
  // Central Slag Span corridor: Obsidian Spire -> Slag Span -> South Badlands -> Ashwind
  road(24,-74,-16,-38,7.2);road(-16,28,-12,86,7.2);road(-12,86,62,118,6.6);road(62,118,124,128,6.6);
  // West crossing & Scorch Flats loop: Obsidian Arch -> Fissure Gorge -> Scorch Flats -> South Badlands
  road(-96,-4,-108,44,6.2);road(-108,44,-132,102,6.4);road(-132,102,-68,124,6.4);road(-68,124,-12,86,6.4);
  // East crossing: Smelter Works -> Cinder Causeway -> Ashwind Outpost
  road(114,-74,76,-8,6.4);road(76,50,118,108,6.4);

  // 3. Magma Rift bridge dressing: steel truss towers, amber beacons, railings & lava vents along the channel.
  // Slag Span (central landmark bridge at x = -16, y = 4.5)
  for(const bz of [-22,12]){
    for(const sx of [-20.8,-11.2]){
      _pbox(sx,4.5,bz,0,.8,7.2,.8,0,3.6,0,0x3d3533,'metal');
    }
    _pbox(-16,11.5,bz,0,10.8,.8,.8,0,0,0,0x3d3533,'metal');
    prop.beacon(-16,12.0,bz,0xff7a1c);
  }
  smallProps(()=>{
    for(const sx of [-20.7,-11.3])prop.railing(sx,4.5,-5,Math.PI/2,38,0x703e2c);
    for(const sx of [-99.7,-92.3])prop.railing(sx,3.5,-29,Math.PI/2,32,0x584a44);
    for(const sx of [72.3,79.7])prop.railing(sx,3.5,21,Math.PI/2,36,0x703e2c);
    // Glowing lava cracks along Scorch Flats, Fissure Gorge & Caldera flanks
    for(const [lx,lz,lt,ll] of [
      [-148,22,0,28],[-162,92,.4,11],[-108,136,-.5,10],[-72,74,.3,9],
      [-168,-88,.7,10],[48,-52,-.4,9],[162,-18,.6,10],[68,154,-.3,9],
    ])prop.lavaCrack(lx,.02,lz,lt,ll);
  });

  // 4. Caldera Peak summit magma glow, basalt columns & rising volcanic steam/smoke plumes.
  prop.beacon(-128,6.2,-142,0xff5214);
  for(let k=0;k<3;k++){
    const g=new THREE.SphereGeometry(2.6+k*1.1,7,5),m=new THREE.Mesh(g,_cloudMat(k===0?0xff6a24:0x4a3a36));
    m.position.set(-128,7.2+k*3.8,-128);animG.add(m);
    animItems.push({t:'smoke',m,x0:-128,y0:7.2,z0:-128,ph:k*.33,sc:1.4});
  }
  for(const [bx,bz,bs] of [[-144,-132,1.6],[-112,-130,1.5],[-138,-108,1.3],[-118,-108,1.4]]){
    const by=groundAt(bx,bz,8,.5);
    prop.basaltCols(bx,by,bz,(bx+bz)%6,bs);
  }

  // 5. Obsidian Spire (Center-North) rooftop radar mast, glowing strip accents & floodlights.
  prop.antenna(24,15.2,-104,0,8.5,true);
  prop.beacon(24,23.8,-104,0xff5214);
  smallProps(()=>{
    prop.floodlight(12,2.0,-92,.6,5.6);prop.floodlight(36,2.0,-92,-.6,5.6);
    prop.sandbags(24,2.0,-88,0,8,3);
  });

  // 6. Smelter Works (NE): flare stacks, smoking chimneys, ore conveyor, pipes, digger & warning signs.
  prop.flareStack(116,0,-134,16);prop.flareStack(164,0,-104,15);
  prop.chimney(148,0,-138,20,true);
  prop.conveyor(122,0,-116,0,18,5.5);
  prop.digger(104,0,-102,.5);
  smallProps(()=>{
    prop.pipes(136,4.5,-106,0,14,false);
    prop.warnSign(118,4.0,-100,0,1,false);prop.warnSign(146,4.0,-100,0,2,false);
    prop.barrel(108,0,-116,0,0xff5214);prop.barrel(109.2,0,-115.2,0,0x584a44);
    prop.floodlight(112,0,-96,.4,6.0);prop.floodlight(158,0,-96,-.4,6.0);
  });

  // 7. Scorch Flats (SW): ruined geothermal drill rig frame, basalt columns, cable drums & barrels.
  prop.flareStack(-152,0,118,12);
  prop.digger(-114,0,104,-.6);
  smallProps(()=>{
    prop.cableDrum(-142,0,124,.3);prop.barrel(-146,0,112,0,0xff5214);
    prop.basaltCols(-164,0,136,1.2,1.6);prop.basaltCols(-118,0,148,2.4,1.5);
    prop.basaltCols(-96,0,92,.8,1.4);
  });

  // 8. Ashwind Outpost (SE): sat dish, geothermal tanks, floodlights, antenna & camp barriers.
  prop.satDish(142,1.5,146,-.8,3.0);
  prop.antenna(124,10.3,128,0,6.5,true);
  smallProps(()=>{
    prop.floodlight(110,1.5,118,.7,5.4);prop.floodlight(144,1.5,118,-.7,5.4);
    prop.sandbags(116,1.5,114,0,7,3);prop.warnSign(124,4.2,120,0,3,false);
  });

  // 9. Extraction zones.
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 10. Two instanced visual-only scatter meshes: jagged obsidian shards & glowing ember rocks (2 draw calls).
  const shards=[],embers=[];
  for(let k=0;k<280;k++){
    const x=-216+rng()*432,z=-216+rng()*432;
    if(_cfInLava(x,z,5)||!boxFree(x,0,z,1.1,1.2,1.1,.5)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<10))continue;
    const y=groundAt(x,z,7,.5);
    shards.push({x,y:y+.42,z,ry:rng()*6.28,sx:.6+rng()*.7,sy:.7+rng()*1.1,sz:.6+rng()*.7,col:k%3===0?0x26201e:k%3===1?0x3c3432:0x4e423d});
  }
  for(let k=0;k<110;k++){
    const x=-212+rng()*424,z=-212+rng()*424;
    if(_cfInLava(x,z,3)||!boxFree(x,0,z,1.0,.8,1.0,.5)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<10))continue;
    const y=groundAt(x,z,7,.5);
    embers.push({x,y:y+.18,z,ry:rng()*6.28,sx:.7+rng()*.6,sy:.45+rng()*.35,sz:.7+rng()*.6,col:k%2?0xff5214:0xff9a24});
  }
  addInstanced(new THREE.ConeGeometry(.38,.95,5),wmat(0xffffff,'basalt'),shards,true);
  addInstanced(new THREE.DodecahedronGeometry(.36,0),wmat(0xffffff,'',true),embers,true);
  dressWallFeet('cinder',46);
}

LAYOUTS.cinder=()=>{
  // 5 fixed extraction points in open perimeter clearings well clear of lava channels.
  EXTPTS.push([-198,.02,-178],[194,.02,-184],[-196,.02,186],[192,.02,184],[6,.02,198]);

  // 1. Winding Magma Rift lava river + solid glowing crust + basalt embankments with bridge gaps.
  for(const [x0,x1,zn,zs] of _CF_LAVA)_cfLavaPool(x0,x1,zn,zs,.72);
  // North embankments (height 2.8 m, gaps at Obsidian Arch x=-96, Slag Span x=-16, Cinder Causeway x=76).
  _crBankSeg(-228,-132,-56,2.8,0x342c2a,'basalt',[]);
  _crBankSeg(-132,-62,-44,2.8,0x342c2a,'basalt',[[-103,-89]]);
  _crBankSeg(-62,24,-22,2.8,0x342c2a,'basalt',[[-24,-8]]);
  _crBankSeg(24,108,4,2.8,0x342c2a,'basalt',[[69,83]]);
  _crBankSeg(108,228,28,2.8,0x342c2a,'basalt',[]);
  // South embankments.
  _crBankSeg(-228,-132,-34,2.8,0x342c2a,'basalt',[]);
  _crBankSeg(-132,-62,-14,2.8,0x342c2a,'basalt',[[-103,-89]]);
  _crBankSeg(-62,24,12,2.8,0x342c2a,'basalt',[[-24,-8]]);
  _crBankSeg(24,108,38,2.8,0x342c2a,'basalt',[[69,83]]);
  _crBankSeg(108,228,58,2.8,0x342c2a,'basalt',[]);
  // Stepped basalt bend connectors sealing reach joints cleanly.
  addBox(-132,0,-50,4,2.8,14,0x342c2a,'basalt');addBox(-132,0,-24,4,2.8,22,0x342c2a,'basalt');
  addBox(-62,0,-33,4,2.8,24,0x342c2a,'basalt');addBox(-62,0,-1,4,2.8,28,0x342c2a,'basalt');
  addBox(24,0,-9,4,2.8,28,0x342c2a,'basalt');addBox(24,0,25,4,2.8,28,0x342c2a,'basalt');
  addBox(108,0,16,4,2.8,26,0x342c2a,'basalt');addBox(108,0,48,4,2.8,22,0x342c2a,'basalt');

  // 2. Three wide, clearly marked bridges over Magma Rift.
  // 2a. Slag Span (Central named landmark bridge at x = -16, deck y = 4.5, width 10 m).
  poi('Slag Span',-16,-5,48);
  addBox(-16,4.1,-5,10.0,.4,40,0x443b37,'metal');
  addBox(-16,0,-24,12,4.1,3.2,0x3d3533,'basalt');addBox(-16,0,14,12,4.1,3.2,0x3d3533,'basalt');
  addBox(-16,0,-5,8.2,4.1,3.0,0x3d3533,'basalt');
  stairsAt(-16,0,-34,0,1,9,9.2,0x584a44,'metal');
  stairsAt(-16,0,24,0,-1,9,9.2,0x584a44,'metal');
  for(const bz of [-18,-5,8]){
    addBox(-20.6,4.5,bz,.6,1.1,6.0,0x584a44,'metal');
    addBox(-11.4,4.5,bz,.6,1.1,6.0,0x584a44,'metal');
  }
  addBox(-18.2,4.5,-11,2.2,1.5,3.0,pc(2),'metal');addBox(-13.8,4.5,4,2.2,1.5,3.0,pc(2),'metal');
  loot(-16,4.5,-14);loot(-16,4.5,6);

  // 2b. Obsidian Arch (West basalt crossing at x = -96, deck y = 3.5, width 8 m).
  addBox(-96,3.1,-29,8.0,.4,34,0x3d3533,'basalt');
  addBox(-96,0,-45,10,3.1,2.8,0x342c2a,'basalt');addBox(-96,0,-13,10,3.1,2.8,0x342c2a,'basalt');
  stairsAt(-96,0,-53,0,1,7,7.6,0x584a44,'basalt');
  stairsAt(-96,0,-5,0,-1,7,7.6,0x584a44,'basalt');
  for(const bz of [-38,-20]){
    addBox(-99.6,3.5,bz,.6,1.0,5.2,0x584a44,'basalt');
    addBox(-92.4,3.5,bz,.6,1.0,5.2,0x584a44,'basalt');
  }
  loot(-96,3.5,-29);

  // 2c. Cinder Causeway (East-SE steel crossing at x = 76, deck y = 3.5, width 8 m).
  addBox(76,3.1,21,8.0,.4,38,0x443b37,'metal');
  addBox(76,0,3,10,3.1,2.8,0x342c2a,'basalt');addBox(76,0,39,10,3.1,2.8,0x342c2a,'basalt');
  stairsAt(76,0,-5,0,1,7,7.6,0x584a44,'metal');
  stairsAt(76,0,47,0,-1,7,7.6,0x584a44,'metal');
  for(const bz of [10,32]){
    addBox(72.4,3.5,bz,.6,1.0,5.2,0x584a44,'metal');
    addBox(79.6,3.5,bz,.6,1.0,5.2,0x584a44,'metal');
  }
  loot(76,3.5,21);

  // 3. Caldera Peak (NW towering stepped volcanic cone & crater rim landmark, up to y = 6.0 + summit vent).
  poi('Caldera Peak',-128,-124,68);
  const cp=terrainPeak(-128,-124,86,78,12,0x3a3230,'basalt',0x26201e,'basalt',0x584a44,'basalt');
  // Glowing summit magma vent inside the crater rim (solid crust at cp.y + 0.04, low basalt rim blocks around it).
  _pbox(-128,cp.y+.03,cp.z,0,9,.06,9,0,0,0,0xff4e12,'',0,0,0,true,false);
  _pbox(-128,cp.y+.06,cp.z,0,5,.04,5,0,0,0,0xffb42a,'',0,0,0,true,false);
  HAZARDS.push({x0:-132.5,x1:-123.5,z0:cp.z-4.5,z1:cp.z+4.5,yMax:cp.y+.65,dmg:14,tdmg:42,name:'Caldera Vent',col:0xff5214});
  // Basalt bunker on the lower NW foothill terrace.
  shell(-164,0,-156,12,10,4.0,0x3d3533,0x241f1d,'basalt','metal','tech');
  cover(-128,-74);

  // 4. Obsidian Spire (Center-North terraced basalt ridge y = 2.0 + 3-story obsidian watchtower, roof y = 15.2).
  poi('Obsidian Spire',24,-104,54);
  tundraHill(24,-104,68,60,4,0x38302e,'basalt');
  multiStoryAt(24,2.0,-104,12,12,3,0x26201e,0x584a44,'basalt','metal','tech');
  shell(46,2.0,-106,10,8,3.8,0x3d3533,0x241f1d,'basalt','metal','barracks');
  cover(8,-90);

  // 5. Smelter Works (NE dense geothermal foundry: 3-story smelter + 2-story control house + y = 8.8 catwalk + silos).
  poi('Smelter Works',136,-116,64);
  multiStory(136,-118,14,14,3,0x48403c,0x703e2c,'metal','metal','tech');
  multiStory(162,-118,12,12,2,0x3d3533,0x584a44,'corrugated','metal','barracks');
  // Steel catwalk at y = 8.8 linking 2-story control roof to 3-story Floor 2 balcony.
  addBox(149,8.4,-123,14,.4,3.6,0x584a44,'metal');loot(149,8.8,-123);
  shell(128,0,-88,18,12,5.0,0x3d3533,0x703e2c,'corrugated','metal','garage');
  stairsAt(138.6,0,-94,0,1,10,2.6,0x584a44,'metal');loot(128,5.4,-88);
  for(const sx of [112,122]){
    bigBoxSolid(sx,0,-124,6.0,14,6.0,0x584a44);
    prop.silo(sx,0,-124,2.9,15,0x584a44);
  }
  truck(144,-92);cover(116,-102);

  // 6. Scorch Flats (SW open ash badlands with rolling volcanic hills, basalt outcrops & ruined rig bunker).
  poi('Scorch Flats',-134,108,68);
  terrainHill(-154,132,54,46,4,0x3c3432,'basalt',5.6,5.6,0x2a2422,'basalt');
  terrainHill(-98,144,44,38,3,0x3a3230,'basalt',5.6,5.6);
  shell(-136,0,108,14,10,4.2,0x3d3533,0x703e2c,'corrugated','metal','garage');
  stairsAt(-127.4,0,103,0,1,9,2.4,0x584a44,'metal');loot(-136,4.6,108);
  rockOutcrop(-168,86,10,8,3,0x2e2826,'basalt');
  rockOutcrop(-106,82,9,8,2,0x38302e,'basalt');
  cover(-124,122);truck(-156,106);

  // 7. Ashwind Outpost (SE terraced mining & research camp y = 1.5).
  poi('Ashwind Outpost',126,134,60);
  tundraHill(126,134,76,68,3,0x3c3432,'basalt');
  multiStoryAt(124,1.5,128,12,10,2,0x48403c,0x703e2c,'metal','metal','barracks');
  shell(148,1.5,134,12,10,4.2,0x3d3533,0x241f1d,'basalt','metal','tech');
  for(const sz of [146,154]){
    bigBoxSolid(112,1.5,sz,4.8,6.5,4.8,0x584a44);
    prop.tank(112,1.5,sz,0,2.3,6.5,0x584a44);
  }
  cover(134,116);

  // 8. Fissure Gorge (West-Central bridged canyon) + rolling basalt hills across the open gaps.
  poi('Fissure Gorge',-148,22,52);
  terrainGorge(-148,22,54,10,20,6,0x3c3432,'basalt',0x584a44,'metal');
  terrainHill(6,128,58,48,5,0x3c3432,'basalt',5.6,5.4,0x282220,'basalt');
  terrainHill(168,-26,52,44,4,0x38302e,'basalt',5.6,5.4,0x2a2422,'basalt');
  terrainHill(-44,-154,50,42,4,0x3a3230,'basalt',5.6,5.4);
  terrainHill(64,-176,46,38,3,0x3c3432,'basalt',5.6,5.4);
  terrainHill(64,178,48,38,3,0x3a3230,'basalt',5.6,5.4);
  terrainHill(-192,-12,38,40,3,0x362e2c,'basalt',5.4,5.4);

  // 9. Scattered charred dead trees & jagged basalt boulders across clear volcanic ground.
  const sprinkleCinder=(n,fn)=>{
    let k=0;
    for(let t=0;t<n*14&&k<n;t++){
      const x=(srand()*2-1)*214,z=(srand()*2-1)*214;
      if(_cfInLava(x,z,8)||!boxFree(x,0,z,4.8,16,4.8,1.2)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<11))continue;
      fn(x,z);k++;
    }
  };
  sprinkleCinder(34,deadTreeSolid);
  sprinkleCinder(42,rock);

  dressCinder();
};

/* ---------- T37 coastal archipelago map: Saltbreak (jagged islands, Beacon Cliffs lighthouse, Sea-Stack Bridge, docks) ---------- */
// Winding turquoise ocean straits & outer coastal bays [x0, x1, z0, z1] (non-solid shallow/open coastal water).
const _SB_WATER=[
  [-82,-46,-138,86],    // West-Center Strait
  [42,74,-64,114],      // East-Center Strait
  [-82,46,-132,-52],    // North-Center Channel (between North Watch Islet & Sea-Stack Citadel)
  [-232,232,-232,-200], // Northern open sea edge
  [-68,74,46,232],      // South Sound
  [-232,-62,48,88],     // West Inlet (between Breakwater Docks & Smuggler's Cove)
  [68,232,-46,66],      // East Sound (between Beacon Cliffs & Reef Atoll)
];
function _sbInWater(x,z,pad){
  const p=pad||0;
  for(const [x0,x1,z0,z1] of _SB_WATER)if(x>=x0-p&&x<=x1+p&&z>=z0-p&&z<=z1+p)return true;
  return false;
}
// Wide, clearly marked coastal bridge/causeway with 0.5 m approach ramps, support pilings & low side curbs.
function _sbBridge(x1,z1,x2,z2,y,w,col,sf){
  const dx=x2-x1,dz=z2-z1,horiz=Math.abs(dx)>=Math.abs(dz);
  const L=horiz?Math.abs(dx):Math.abs(dz),mx=(x1+x2)/2,mz=(z1+z2)/2;
  const c=col||0xb8b2a4,s=sf||'stone',steps=Math.max(1,Math.round(y*2)),deckL=Math.max(4,L-steps*2);
  if(horiz){
    addBox(mx,y-.4,mz,deckL,.4,w,c,s);
    stairsAt(mx-deckL/2-steps,0,mz,1,0,steps,w-.4,c,s);
    stairsAt(mx+deckL/2+steps,0,mz,-1,0,steps,w-.4,c,s);
    for(const t of [-.38,0,.38])addBox(mx+t*deckL,0,mz,2.2,y-.4,w-.6,0x7c8488,'stone');
    for(const sz of [-w/2+.3,w/2-.3])for(const t of [-.32,.32])addBox(mx+t*deckL,y,mz+sz,deckL*.28,.9,.5,0xebe7dc,'stone');
  }else{
    addBox(mx,y-.4,mz,w,.4,deckL,c,s);
    stairsAt(mx,0,mz-deckL/2-steps,0,1,steps,w-.4,c,s);
    stairsAt(mx,0,mz+deckL/2+steps,0,-1,steps,w-.4,c,s);
    for(const t of [-.38,0,.38])addBox(mx,0,mz+t*deckL,w-.6,y-.4,2.2,0x7c8488,'stone');
    for(const sx of [-w/2+.3,w/2-.3])for(const t of [-.32,.32])addBox(mx+sx,y,mz+t*deckL,.5,.9,deckL*.28,0xebe7dc,'stone');
  }
}

function dressCoastal(){
  const rng=srng(47031);
  // 1. Irregular island interiors: coastal grass, weathered limestone & cobble plaza tints (staggered non-solid).
  [
    // Breakwater Docks (West/NW mainland)
    [-158,-96,134,158,.06,0x6e8c54,'grass'],[-164,-12,126,102,-.05,0xa4a096,'cobble'],
    [-112,-46,66,118,.03,0x94989a,'concrete'],
    // Beacon Cliffs (NE highland island)
    [138,-128,136,128,-.06,0x6c8a52,'grass'],[146,-132,76,68,.08,0xb8b4a6,'stone'],
    // Sea-Stack Citadel (Center island)
    [-2,-4,74,80,.05,0x708a56,'grass'],[-2,-4,48,52,-.04,0xa8a498,'cobble'],
    // Smuggler's Cove (SW island)
    [-148,154,132,116,.07,0x749258,'grass'],[-142,116,96,52,-.05,0xdccaa2,'sand'],
    // Reef Atoll (SE island)
    [148,144,132,124,-.06,0x6e8c54,'grass'],[142,102,88,52,.04,0xdccaa2,'sand'],
    // North Watch Islet & mid-channel shoals
    [-12,-162,56,48,.06,0x6c8854,'grass'],[4,132,26,24,-.05,0xdccaa2,'sand'],
  ].forEach(([bx,bz,bw,bd,ry,col,sf],i)=>_pbox(bx,.015+i*.0015,bz,ry,bw,.02,bd,0,0,0,col,sf,0,0,0,false,false));

  // 2. Single merged non-overlapping animated turquoise ocean across all straits & channels.
  _waterUnion(_SB_WATER,.12,0x1a7ca8,.55);

  // 3. Winding coastal cobble & dirt island roads linking every bridgehead and landmark.
  let sbRoadI=0;
  const road=(x1,z1,x2,z2,w,col,sf)=>{
    const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
    _pbox((x1+x2)/2,.072+sbRoadI++*.0011,(z1+z2)/2,ry,w||6.2,.02,L+1.4,0,0,0,col||TH.road,sf||'cobble',0,0,0,false,false);
  };
  // Breakwater Docks waterfront road & northern headland curve
  road(-188,-168,-146,-154,6.2);road(-146,-154,-92,-162,6.2);
  road(-146,-154,-138,-82,6.4);road(-138,-82,-124,-14,6.8);road(-124,-14,-90,-10,6.8);
  road(-124,-14,-134,38,6.4);
  // Sea-Stack Citadel ring road
  road(-38,-10,32,-24,6.4);
  // Beacon Cliffs highland road
  road(56,-162,104,-146,6.0);road(84,-24,116,-62,6.4);road(116,-62,136,-54,6.2);
  road(116,-62,144,-108,6.0);
  // Smuggler's Cove beach track
  road(-134,98,-138,142,5.8,0xc8b488,'sand');road(-138,142,-78,132,5.8,0xc8b488,'sand');
  // Reef Atoll coastal loop
  road(136,76,128,128,6.0);road(128,128,82,132,6.0);road(128,128,186,178,5.8);

  // 4. Saltbreak Lighthouse landmark atop Beacon Cliffs summit (146, 6.0, -142): red-and-white striped tower + rotating beacon!
  const lx=146,ly=6.0,lz=-142;
  _pcyl(lx,ly,lz,0,3.4,4.2,3.6,12,0,1.8,0,0xebe7dc,'stone');
  _pcyl(lx,ly+3.6,lz,0,2.9,3.4,3.4,12,0,1.7,0,0xd94832,'plaster');
  _pcyl(lx,ly+7.0,lz,0,2.5,2.9,3.4,12,0,1.7,0,0xf6f4ee,'plaster');
  _pcyl(lx,ly+10.4,lz,0,2.1,2.5,3.2,12,0,1.6,0,0xd94832,'plaster');
  _pcyl(lx,ly+13.6,lz,0,2.7,2.7,.5,12,0,.25,0,0x2e363c,'metal');
  _pcyl(lx,ly+14.1,lz,0,1.8,1.8,2.4,10,0,1.2,0,0xfff2a8,'',0,0,0,true,false);
  _pcon(lx,ly+16.5,lz,0,2.3,2.4,10,0,1.2,0,0xd94832,'roof');
  prop.beacon(lx,ly+14.2,lz,0xffe478);

  // 5. Dramatic rocky sea-stack pillars flanking the Sea-Stack Bridge & outer straits.
  for(const [sx,sz,sr,sh] of [
    [56,-38,4.6,14.5],[58,-10,5.2,16.0],[46,16,3.8,11.0],[66,-44,3.6,10.5],
    [-64,-34,4.0,11.5],[-62,24,4.4,12.5],[24,-94,4.2,13.0],[-44,-92,3.8,11.0],
    [118,12,4.4,12.0],[156,6,4.0,11.0],[-22,94,3.6,10.5],[38,176,4.2,12.0],
  ]){
    _pcon(sx,0,sz,(sx+sz)%6,sr,sh,7,0,sh/2,0,0x7e8482,'stone');
    _pcon(sx+sr*.3,0,sz-sr*.2,(sx*3)%6,sr*.62,sh*.64,6,0,sh*.32,0,0x90948e,'stone');
  }

  // 6. Bridge edge railings, harbor lanterns & channel marker buoys (making every water crossing unmistakable).
  smallProps(()=>{
    // Harbor Span railings (x=-86..-42, z=-10, y=2.5)
    for(const sz of [-14.0,-6.0])prop.railing(-64,2.5,sz,0,34,0xebe7dc);
    // Sea-Stack Bridge railings (x=36..80, z=-24, y=3.0)
    for(const sz of [-28.3,-19.7])prop.railing(58,3.0,sz,0,32,0xd9563a);
    // North Causeways railings (z=-162, y=2.0)
    for(const sz of [-165.6,-158.4]){prop.railing(-64,2.0,sz,0,36,0xebe7dc);prop.railing(36,2.0,sz,0,28,0xebe7dc)}
    // Cove Timber Bridge railings (x=-134, z=42..94, y=2.5)
    for(const sx of [-137.8,-130.2])prop.railing(sx,2.5,68,Math.PI/2,42,0x7d6246);
    // Atoll Causeway railings (x=136, z=-52..72, y=2.5)
    for(const sx of [132.2,139.8]){prop.railing(sx,2.5,-22,Math.PI/2,44,0xebe7dc);prop.railing(sx,2.5,42,Math.PI/2,44,0xebe7dc)}
    // South Ferry Bridge railings (z=132, y=2.5)
    for(const sz of [128.2,135.8]){prop.railing(-38,2.5,sz,0,54,0xebe7dc);prop.railing(46,2.5,sz,0,50,0xebe7dc)}
    // Bridgehead street lamps / harbor beacons
    for(const [bx,bz] of [
      [-84,-14],[-44,-14],[38,-28],[78,-28],[-84,-166],[52,-166],
      [-138,44],[-138,92],[132,-50],[132,70],[-72,128],[76,128],
    ])prop.streetLamp(bx,0,bz,0,5.6);
    // Floating red/yellow channel buoys in the turquoise straits
    for(const [bx,bz,col] of [
      [-64,-78,0xd9563a],[-64,44,0xffd24a],[58,-48,0xd9563a],[58,56,0xffd24a],
      [-168,68,0xd9563a],[98,26,0xffd24a],[182,12,0xd9563a],[-32,172,0xffd24a],
      [34,88,0xd9563a],[-14,-88,0xffd24a],
    ])prop.buoy(bx,.06,bz,(bx+bz)%6,col);
  });

  // 7. Breakwater Docks harbor dressing: gantry crane, mooring bollards, rope coils, netting, awnings & shop signs.
  prop.gantry(-104,0,-24,0,18,12,0xd9563a);
  smallProps(()=>{
    for(const [rx,rz] of [[-86,-38],[-86,-22],[-86,8],[-86,26],[-112,38],[-154,38]])prop.ropeCoil(rx,0,rz,(rx+rz)%6);
    prop.awning(-132,3.8,-44,0,5.6,0x248ea8,0xf6f4ee);
    prop.awning(-118,3.8,-64,-Math.PI/2,5.6,0xd9563a,0xf6f4ee);
    prop.shopSign(-132,4.6,-44,0,0,false);
    prop.netting(-100,0,16,Math.PI/2,3.4,2.2);
    prop.floodlight(-98,0,-36,.5,5.8);prop.floodlight(-98,0,22,-.5,5.8);
  });

  // 8. Sea-Stack Citadel, Smuggler's Cove, Reef Atoll & North Watch Islet dressing.
  prop.banner(-2,10.2,2.6,0,2.2,4.4,0x248ea8);
  prop.banner(-2,10.2,-10.6,Math.PI,2.2,4.4,0xd9563a);
  prop.satDish(162,8.8,162,-.6,3.0);
  prop.antenna(-12,10.0,-162,0,6.5,true);
  prop.campfire(-148,0,126);
  smallProps(()=>{
    prop.porch(-158,0,136,0,5.0,0x7d6246);
    prop.porch(-126,0,148,Math.PI,5.0,0x7d6246);
    prop.ropeCoil(-138,0,104,.4);prop.ropeCoil(128,0,84,-.6);
    prop.netting(-162,0,142,.2,3.2,2.2);
    prop.railing(143.3,3.0,128,Math.PI/2,10,0x7d6246);
    prop.railing(148.7,3.0,128,Math.PI/2,10,0x7d6246);
    prop.railing(-12,4.5,-165.8,0,7.6,0x7d6246);
    prop.railing(-15.8,4.5,-162,Math.PI/2,7.6,0x7d6246);
    prop.railing(-8.2,4.5,-162,Math.PI/2,7.6,0x7d6246);
  });

  // 9. Extraction zones.
  EXTPTS.forEach((e,idx)=>prop.extractZone(e[0],Math.max(e[1],.045),e[2],idx===0));

  // 10. Two instanced visual-only scatter meshes: coastal sea-oats/reeds & limestone beach pebbles (2 draw calls).
  const scrub=[],pebbles=[];
  for(let k=0;k<220;k++){
    const x=-216+rng()*432,z=-216+rng()*432;
    if(_sbInWater(x,z,4)||!boxFree(x,0,z,1.0,.9,1.0,.5)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<10))continue;
    const y=groundAt(x,z,7,.5);
    scrub.push({x,y:y+.32,z,ry:rng()*6.28,sx:.8+rng()*.6,sy:.7+rng()*.6,sz:.8+rng()*.6,col:k%3===0?0x5e824c:k%3===1?0x769454:0xa29c5c});
  }
  for(let k=0;k<180;k++){
    const x=-216+rng()*432,z=-216+rng()*432;
    if(_sbInWater(x,z,2)||!boxFree(x,0,z,.9,.7,.9,.5)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<9))continue;
    const y=groundAt(x,z,7,.5);
    pebbles.push({x,y:y+.18,z,ry:rng()*6.28,sx:.8+rng()*.9,sy:.4+rng()*.4,sz:.8+rng()*.9,col:k%3===0?0xb8b4a6:k%3===1?0x989c9a:0xd4cbb6});
  }
  addInstanced(new THREE.ConeGeometry(.34,.68,5),wmat(0xffffff,'grass'),scrub,true);
  addInstanced(new THREE.DodecahedronGeometry(.42,0),wmat(0xffffff,'stone'),pebbles,true);
  dressWallFeet('coastal',47);
}

LAYOUTS.coastal=()=>{
  // 5 fixed extraction points on dry coastal clearings across the archipelago.
  EXTPTS.push([-196,.02,-172],[196,.02,-174],[-188,.02,194],[194,.02,188],[-12,.02,-162]);

  // 1. Seven wide, clearly marked bridges & causeways connecting all islands into a full multi-route network.
  // 1a. Harbor Span (Breakwater Docks <-> Sea-Stack Citadel, y = 2.5, width 8.4 m).
  _sbBridge(-86,-10,-42,-10,2.5,8.4,0xb8b2a4,'stone');
  loot(-64,2.5,-10);
  // 1b. Sea-Stack Bridge (Named landmark: Sea-Stack Citadel <-> Beacon Cliffs, y = 3.0, width 9.0 m).
  poi('Sea-Stack Bridge',58,-24,42);
  _sbBridge(36,-24,80,-24,3.0,9.0,0xc4beb0,'stone');
  addBox(54,3.0,-26.5,2.4,1.3,2.0,pc(4),'metal');addBox(62,3.0,-21.5,2.4,1.3,2.0,pc(5),'metal');
  loot(58,3.0,-24);
  // 1c. North Causeways (Breakwater Docks <-> North Watch Islet <-> Beacon Cliffs, y = 2.0, width 7.6 m).
  _sbBridge(-86,-162,-42,-162,2.0,7.6,0xa8a498,'stone');
  _sbBridge(18,-162,54,-162,2.0,7.6,0xa8a498,'stone');
  // 1d. Cove Timber Bridge (Breakwater Docks <-> Smuggler's Cove, y = 2.5, width 8.0 m).
  _sbBridge(-134,42,-134,94,2.5,8.0,0x8a6a44,'planks');
  loot(-134,2.5,68);
  // 1e. Atoll Causeway (Beacon Cliffs <-> Reef Atoll via mid-sound rocky islet at [136, 10], y = 2.5, width 8.0 m).
  tundraHill(136,10,26,28,3,0x8d9599,'stone');
  _sbBridge(136,-52,136,-2,2.5,8.0,0xb8b2a4,'stone');
  _sbBridge(136,22,136,72,2.5,8.0,0xb8b2a4,'stone');
  loot(136,1.5,10);
  // 1f. South Ferry Bridge (Smuggler's Cove <-> Reef Atoll via mid-sound sandy shoal at [4, 132], y = 2.5, width 8.0 m).
  _sbBridge(-74,132,-8,132,2.5,8.0,0x8a6a44,'planks');
  _sbBridge(16,132,78,132,2.5,8.0,0x8a6a44,'planks');
  shell(4,0,132,10,8,3.6,0xebe7dc,0xd9563a,'planks','roof','house');

  // 2. Breakwater Docks (West/NW mainland harbor: docks, warehouses, containers & NW headland bluff).
  poi('Breakwater Docks',-144,-54,76);
  multiStory(-132,-52,14,12,2,0xebe7dc,0xd9563a,'plaster','roof','house');
  multiStory(-118,-72,12,10,2,0xd8d2c4,0x248ea8,'stone','roof','tech');
  shell(-112,0,-24,18,12,5.2,0x8d9599,0x248ea8,'corrugated','metal','garage');
  stairsAt(-101.4,0,-30,0,1,11,2.6,0x7d6246,'metal');loot(-112,5.6,-24);
  shell(-126,0,14,14,10,4.2,0xebe7dc,0xd9563a,'plaster','roof','house');
  // Shipping containers along the harbor quay.
  for(const [cx,cz,cw,cd,col] of [
    [-96,-34,3.2,8.2,0xd9563a],[-96,-18,3.2,8.2,0x248ea8],[-96,12,3.2,8.2,0x4c6e58],
    [-108,24,8.2,3.2,0xd9563a],[-146,-18,3.2,8.2,0x248ea8],
  ]){
    bigBoxSolid(cx,0,cz,cw,2.8,cd,col);
    prop.container(cx,0,cz,0,cw,2.8,cd,col);
  }
  // Wooden pier jutting east into the harbor strait + NW rocky headland hill.
  addBox(-84,0,18,16,.4,6.4,0x7d6246,'planks');loot(-78,.4,18);
  terrainHill(-176,-116,58,52,5,0x8d9599,'stone',5.6,5.6,0x6e8c54,'grass');
  terrainHill(-176,12,46,42,4,0x8d9599,'stone',5.6,5.6,0x6e8c54,'grass');
  truck(-128,-4);cover(-104,-4);

  // 3. Beacon Cliffs (NE highland island: towering sea cliffs + Saltbreak Lighthouse landmark + keeper's house).
  poi('Beacon Cliffs',144,-126,72);
  const bc=terrainPeak(146,-136,84,76,12,0x989c94,'stone',0xb8b4a6,'stone',0x7d6246,'planks');
  // Solid lighthouse base column on the summit (visual tower in dressCoastal).
  bigBoxSolid(146,bc.y,-142,7.2,17,7.2,0xebe7dc);
  multiStory(112,-102,12,10,2,0xf6f4ee,0xd9563a,'plaster','roof','house');
  shell(168,0,-82,12,10,4.0,0xebe7dc,0x248ea8,'stone','roof','tech');
  terrainHill(94,-162,48,42,4,0x8d9599,'stone',5.6,5.6,0x6e8c54,'grass');
  cover(122,-84);

  // 4. Sea-Stack Citadel (Center island plateau y = 2.0 + coastal stone fortress keep).
  poi('Sea-Stack Citadel',-2,-4,54);
  tundraHill(-2,-4,74,76,4,0x8d9599,'stone');
  multiStoryAt(-2,2.0,-4,14,12,2,0xb8b4a6,0x7d6246,'stone','stone','barracks');
  // Weathered stone battlement walls with wide openings toward all approach lanes.
  addBox(-24,2.0,-24,1.2,2.4,16,0x989c94,'stone');addBox(20,2.0,-24,1.2,2.4,16,0x989c94,'stone');
  addBox(-24,2.0,16,1.2,2.4,16,0x989c94,'stone');addBox(20,2.0,16,1.2,2.4,16,0x989c94,'stone');
  cover(-14,8);cover(12,-16);

  // 5. North Watch Islet (North-Central rocky stack island with climbable timber lookout tower).
  poi('North Watch Islet',-12,-162,36);
  tundraHill(-12,-162,54,48,3,0x8d9599,'stone');
  addBox(-12,5.6,-162,8,.4,8,0x7d6246,'planks');
  for(const sx of [-3.4,3.4])for(const sz of [-3.4,3.4])addBox(-12+sx,1.5,-162+sz,.6,8.2,.6,0x5c442c,'planks');
  addBox(-12,9.7,-162,9,.4,9,0xd9563a,'roof');
  stairsAt(-12,1.5,-150,0,-1,9,2.8,0x7d6246,'planks');
  loot(-12,6.0,-162);

  // 6. Smuggler's Cove (SW sandy cove island: fishing shacks, wooden boat dock & southern coastal bluff).
  poi("Smuggler's Cove",-144,152,66);
  shell(-158,0,130,12,10,4.0,0xebe7dc,0xd9563a,'planks','roof','house');
  shell(-126,0,154,12,10,4.0,0xd8d2c4,0x248ea8,'planks','roof','house');
  multiStory(-168,164,12,10,2,0xebe7dc,0x7d6246,'plaster','roof','barracks');
  addBox(-134,0,98,6.4,.4,12,0x7d6246,'planks');
  terrainHill(-114,186,52,44,5,0x8d9599,'stone',5.6,5.6,0x6e8c54,'grass');
  terrainHill(-192,126,44,42,4,0x8d9599,'stone',5.6,5.6,0x6e8c54,'grass');
  cover(-144,142);

  // 7. Reef Atoll (SE island: carved sea-cliff gorge, 2-story radar station & coastal ridges).
  poi('Reef Atoll',148,144,68);
  terrainGorge(146,128,48,10,20,6,0x989c94,'stone',0x7d6246,'planks');
  multiStory(162,162,12,12,2,0xebe7dc,0x248ea8,'concrete','metal','tech');
  shell(116,0,156,14,10,4.2,0xd8d2c4,0xd9563a,'plaster','roof','barracks');
  terrainHill(188,104,46,42,4,0x8d9599,'stone',5.6,5.6,0x6e8c54,'grass');
  terrainHill(110,186,44,38,3,0x989c94,'stone',5.6,5.6,0x6e8c54,'grass');
  cover(134,152);truck(144,166);

  // 8. Scattered coastal palms, shade trees & limestone boulders on dry island land only.
  const sprinkleCoastal=(n,fn)=>{
    let k=0;
    for(let t=0;t<n*14&&k<n;t++){
      const x=(srand()*2-1)*216,z=(srand()*2-1)*216;
      if(_sbInWater(x,z,6)||!boxFree(x,0,z,4.8,16,4.8,1.2)||EXTPTS.some(e=>hyp(e[0]-x,e[2]-z)<11))continue;
      fn(x,z);k++;
    }
  };
  sprinkleCoastal(32,palm);
  sprinkleCoastal(22,leafyTreeSolid);
  sprinkleCoastal(36,rock);

  dressCoastal();
};
