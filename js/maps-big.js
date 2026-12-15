/* ---------- large static maps ---------- */
// Hand-placed maps for battle royale and extraction. The fifth MAPS field is the half-width in meters.
// Scattered trees and rocks use the seeded srand(), so every load looks the same.
THEMES.valley={sky:[0x3f8fd0,0xe6f1e2,0xb8cfa8],fog:0xcfe0cc,fogN:110,fogF:360,ground:0x7fa25a,road:0xb9a883,pal:[0xd9cdb4,0x8a8f86,0x8a6a44,0xf2ead8,0xe8833a,0x2f8f8a,0xb5503a],hemi:[0xf0f8ff,0x6f8a4a,.82],sun:[0xfff2d6,.95],grav:1,surf:{floor:'grass',wall:'plaster',cover:'planks'}};
THEMES.blacksite={sky:[0x53718c,0xd5dee4,0xaebbc4],fog:0xc3ced6,fogN:70,fogF:270,ground:0xdfe6ea,road:0x8d979d,pal:[0x6d7880,0x4c555c,0x8a5a3a,0xc9d1d6,0xf2a81d,0xd94f3a,0x3d5a6e],hemi:[0xf2f7ff,0x8c9aa6,.85],sun:[0xf4f8ff,.75],grav:1,surf:{floor:'snow',wall:'concrete',cover:'metal'}};
Object.assign(LAYN,{valley:'Eight regions',blacksite:'Military complex'});
MAPS.push(['Rift Valley','valley','valley',27,180],['Blacksite','blacksite','blacksite',28,150]);
const TREEC=[0x3f6b35,0x4f7d3a,0x2f5a3a],TRUNK=0x6a4a30;
const poi=(n,x,z,r)=>POIS.push({n,x,z,r});
const loot=(x,y,z)=>lootPts.push([x,y+.06,z]);  // clear of the 0.04 m road slabs
// Roads stop either side of the centre line so their tops never overlap and flicker.
function roads(len){
  addBox(0,0,0,9,.04,len*2,TH.road,'asphalt');
  for(const s of [-1,1])addBox(s*(4.5+(len-4.5)/2),0,0,len-4.5,.04,9,TH.road,'asphalt');
  smallProps(()=>{
    for(let d=-len+12;d<=len-12;d+=14){
      if(Math.abs(d)<9)continue;
      _pbox(0,.048,d,0,.28,.015,5,0,0,0,0xead8a4,'',0,0,0,false,false);
      _pbox(d,.048,0,0,5,.015,.28,0,0,0,0xead8a4,'',0,0,0,false,false);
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

  // 10. Instanced meadow grass tufts scattered across Rift Valley (1 draw call for ~460 tufts)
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

  // 10. Mark every extraction point with painted ground ring and blinking corner beacons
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
  sprinkle(44,0,0,138,tree);sprinkle(36,0,0,138,rock);
  dressBlacksite()};
