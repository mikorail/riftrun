/* ---------- T vs CT maps ---------- */
// Each map is a solid block with rooms carved out. Rectangles are [x0,z0,x1,z1] in meters, on even numbers.
// cover: [x,z,w,h,d,palette index]. roof: rectangles covered at 4.5 m. arch: doorway beams.
const WALLH=9;
const BOMBMAPS={
 sandgate:{
  t:[-18,38,18,50],ct:[-14,-50,14,-36],a:[38,-30],b:[-38,-30],
  rooms:[[-50,-42,-24,-16],[24,-42,50,-16],[-26,-42,-12,-36],[12,-42,26,-36], // sites, CT links
   [-8,-38,8,-4],[-4,-6,10,40],                 // mid
   [16,40,50,48],[42,-4,50,42],[38,-18,50,-2],  // long A
   [6,-12,34,-6],[26,-18,34,-6],                // short A
   [-44,38,-16,46],[-44,14,-36,42],[-46,2,-28,16],[-40,-18,-34,4], // B tunnels
   [-30,6,-2,12],[-26,-26,-6,-20]],             // mid to tunnels, B window
  roof:[[-44,14,-36,38],[-46,2,-28,16],[-40,-16,-34,2],[-28,6,-4,12]],
  arch:[[-24,-39,1,6],[24,-39,1,6],[46,-3,8,1],[-7,-23,1,6],[30,-17,8,1]],
  cover:[[-38,-24,4,2.4,2,4],[-46,-38,3,3,3,4],[-29,-36,3,1.4,3,2],[-44,-21,2,1.4,4,2],[34,-25,3,3,3,4],[45,-38,4,2.4,3,4],[31,-38,2,1.4,4,2],[46,-24,3,1.4,2,2],
   [-4,-20,2,2.4,4,4],[5,-30,3,1.4,2,2],[6,12,3,2.4,3,4],[-1,26,3,1.4,2,2],[46,18,3,2.4,3,4],[44,34,2,1.4,2,2],[-32,10,3,1.4,3,2],[-40,24,2,1.4,2,2],[20,-9,2,1.4,2,2],[0,-42,4,1.4,2,2]]},
 railhead:{
  t:[-50,36,-26,50],ct:[14,-50,40,-36],a:[38,22],b:[-38,-32],
  rooms:[[24,10,50,34],[-50,-44,-26,-20],[-28,38,36,46],[28,32,36,46],
   [-44,8,-36,38],[-44,-6,10,10],[8,0,28,12],[-18,-34,-10,-4],[-28,-34,-10,-26], // yard to B, around the corner
   [36,-46,46,-36],
   [38,-38,46,12],[-28,-48,26,-40],[0,-42,8,-4],[-8,8,0,40]],
  roof:[[-28,-48,0,-40],[8,-48,14,-40],[-8,12,0,38]],
  arch:[[-27,-44,1,8],[13,-44,1,8],[42,10,8,1],[-14,-8,8,1],[32,35,8,1]],
  cover:[[32,16,12,3.4,3,5],[43,27,12,3.4,3,6],[29,27,2,1.4,3,2],[47,14,3,1.4,3,2],[-38,-26,12,3.4,3,5],[-46,-38,3,2.4,3,4],[-31,-38,3,1.4,2,2],[-46,-30,2,1.4,2,2],[-12,-31,2,1.4,2,2],
   [-24,2,12,3.4,3,2],[-8,-3,3,1.4,2,2],[3,5,3,2.4,3,4],[-40,24,3,1.4,2,2],[4,43,3,2.4,3,4],[-12,40,3,1.4,2,2],[4,-24,3,1.4,3,2],[42,-14,3,2.4,3,4],[43,-28,2,1.4,2,2],[-12,-45,2,1.4,2,2],[18,8,2,1.4,3,2]]},
 quarter:{
  t:[-14,40,22,50],ct:[4,-50,28,-36],a:[36,-8],b:[-36,-36],
  rooms:[[22,-20,50,6],[-50,-48,-22,-24],[0,6,10,42],[-6,-10,24,8],
   [20,38,46,46],[38,4,46,40],[24,-38,34,-18],[-24,-44,6,-36],
   [-34,30,-12,46],[-36,0,-26,32],[-44,-26,-30,2],[8,-38,16,-8],[-28,16,2,22]],
  roof:[[-26,16,0,22],[-24,-44,4,-36],[38,8,46,36]],
  arch:[[-23,-40,1,8],[5,-40,1,8],[42,5,8,1],[-37,-25,14,1],[12,-9,8,1],[29,-19,10,1]],
  cover:[[36,-15,3,2.4,3,4],[44,0,4,1.4,2,2],[28,0,2,2.4,4,4],[46,-14,2,1.4,3,2],[30,-9,2,1.4,2,2],[-36,-30,4,2,4,3],[-46,-42,3,3,3,4],[-27,-32,3,1.4,2,2],[-44,-28,3,1.4,2,2],
   [5,26,3,1.4,2,2],[8,3,3,2.4,3,4],[-2,-4,2,1.4,3,2],[-31,12,3,1.4,2,2],[-28,24,2,2.4,3,4],[-40,-10,3,1.4,3,2],[-22,38,3,2.4,3,4],[42,22,3,1.4,2,2],[12,-24,2,1.4,3,2],[-8,-39,2,1.4,2,2]]},
 frostwatch:{
  t:[-16,38,16,50],ct:[-14,-50,14,-36],a:[38,-26],b:[-38,-26],
  rooms:[[-50,-40,-24,-14],[24,-40,50,-14],[-26,-44,-12,-36],[12,-44,26,-36], // sites, CT links
   [-8,6,8,40],[-12,-16,12,8],[-6,-38,6,-14],                                 // mid radar court
   [14,38,48,46],[40,2,48,40],[34,-16,44,4],[10,-10,36,-2],                   // east snowfield, A bunker, short
   [-48,38,-14,46],[-48,4,-40,40],[-44,-16,-34,6],[-42,4,-10,12],[-26,-24,-10,-16]], // cryo lab & airlock
  roof:[[-48,6,-40,36],[-44,-14,-34,6],[-40,4,-12,12],[34,-14,44,2]],
  arch:[[25,-40,1,8],[-25,-40,1,8],[39,-15,10,1],[-39,-15,10,1],[0,-15,12,1]],
  cover:[[32,-20,6,2.6,3,4],[45,-34,3,2.6,6,5],[30,-34,3,1.4,2,2],[46,-18,2,1.4,3,2],
   [-32,-20,2,2.8,6,2],[-46,-34,6,2.6,3,4],[-30,-35,3,1.4,2,2],[-45,-18,3,1.4,2,2],
   [0,-4,3,3.0,3,5],[-7,2,3,1.4,2,5],[6,-11,2,1.4,3,4],[4,22,3,1.4,2,4],[-4,30,2,1.4,3,2],
   [44,20,3,2.4,3,4],[44,32,2,1.4,3,5],[-44,22,2,2.2,3,2],[-26,8,3,1.4,2,2],[22,-6,3,1.4,2,2],[0,-42,4,1.4,2,2]]},
 mossgate:{
  t:[-26,38,8,50],ct:[-8,-50,22,-36],a:[36,-16],b:[-36,-32],
  rooms:[[22,-32,50,-2],[-50,-46,-22,-18],[20,-46,36,-30],[-24,-46,-6,-38],   // sites, CT causeways
   [-8,10,4,40],[-14,-14,12,12],[2,-38,12,-12],                               // sunken shrine mid
   [6,38,46,46],[36,-4,46,40],[10,-10,24,-2],                                 // east ruins, vine arch
   [-46,36,-24,46],[-46,0,-36,38],[-42,-20,-32,2],[-38,0,-12,8],[-24,-24,-12,-12]], // catacomb, B overlook
  roof:[[-46,2,-36,34],[-42,-18,-32,2],[36,6,46,34]],
  arch:[[28,-31,14,1],[-23,-42,1,8],[41,-3,10,1],[-37,-19,10,1],[23,-6,1,8]],
  cover:[[30,-24,3,2.6,3,3],[45,-25,3,2.8,3,4],[29,-8,3,1.4,2,2],[44,-7,2,1.4,3,2],
   [-30,-39,3,2.6,3,3],[-45,-24,3,2.8,3,4],[-44,-40,3,1.4,2,2],[-29,-24,2,1.4,3,2],
   [-1,-1,2.4,3.6,2.4,3],[-9,6,3,1.4,2,2],[7,-8,2,1.4,3,2],[-2,24,2,1.4,3,2],
   [41,18,2,2.2,3,2],[24,42,3,1.4,2,2],[-41,18,2,2.2,3,2],[-25,4,3,1.4,2,2],[7,-26,2,1.4,3,2],[-15,-42,3,1.4,2,2]]},
 drydock:{
  t:[-20,38,20,50],ct:[-18,-50,18,-38],a:[36,-12],b:[-36,-28],
  rooms:[[22,-28,50,4],[-50,-44,-22,-12],[16,-46,44,-38],[34,-40,44,-26],[-24,-46,-16,-38], // sites, piers
   [-6,12,8,40],[-12,-18,12,14],[-6,-40,6,-16],                               // crane alley mid
   [18,36,48,46],[38,2,48,38],[10,-6,24,2],                                   // east wharf, gantry cut
   [-48,36,-18,46],[-48,-14,-38,38],[-40,6,-10,14],[-24,-20,-10,-12]],        // west shed, cargo links
  roof:[[-48,-12,-38,34],[-50,-44,-36,-12],[34,-38,44,-28]],
  arch:[[39,-27,10,1],[43,3,10,1],[-23,-42,1,8],[-43,-13,10,1],[23,-2,1,8]],
  cover:[[30,-20,7,2.6,3,4],[44,-4,3,2.6,7,2],[28,-4,3,1.4,2,5],[45,-22,3,2.4,3,3],
   [-30,-20,7,2.6,3,2],[-44,-36,3,2.6,6,4],[-28,-36,3,1.4,2,3],[-45,-18,3,1.4,2,5],
   [-4,-4,7,2.6,3,4],[6,6,3,2.4,3,3],[5,-12,3,1.4,2,2],[1,26,3,1.4,2,2],
   [43,20,3,2.4,3,3],[32,41,3,1.4,2,2],[-43,12,2,2.2,3,2],[-32,41,3,1.4,2,2],[-25,10,3,1.4,2,2],[0,-28,3,1.4,2,2],[0,-44,4,1.4,2,2]]},
 redpass:{
  t:[-16,38,16,50],ct:[-16,-50,16,-38],a:[-36,-24],b:[36,-22],
  rooms:[[-50,-40,-22,-8],[22,-38,50,-6],[-32,-46,-14,-38],[14,-46,34,-36],   // A quarry (west), B smelter (east)
   [-6,10,6,40],[-10,-16,10,12],[-6,-40,6,-14],                               // central gorge
   [-48,36,-14,46],[-48,-10,-38,38],[-24,-14,-8,-6],[-40,8,-4,16],            // west rim, mine shaft, lower drift
   [14,36,48,46],[38,-8,48,38],[8,-12,24,-4],[4,8,40,16]],                    // east haul, smelter tunnel
  roof:[[38,-6,48,34],[-24,-14,-10,-6],[-38,8,-8,16]],
  arch:[[-23,-41,1,8],[28,-37,12,1],[-43,-9,10,1],[43,-7,10,1],[0,-15,12,1]],
  cover:[[-30,-32,3,2.4,3,4],[-44,-16,2.4,1.4,1.6,1],[-29,-15,3,1.4,2,2],[-45,-33,3,2.6,3,3],
   [30,-30,3,3.0,3,4],[45,-14,3,2.4,3,2],[29,-14,2.4,1.4,1.6,1],[45,-31,3,1.4,2,2],
   [-4,-4,3,2.4,3,4],[5,4,3,1.4,2,2],[0,24,2,1.4,3,2],[-43,14,3,2.4,3,2],
   [-43,28,2,1.4,3,2],[43,16,2,2.2,3,2],[24,12,3,1.4,2,2],[-24,12,3,1.4,2,2],[0,-28,3,1.4,2,2],[0,-44,4,1.4,2,2]]},
 neonway:{
  t:[-48,34,-22,50],ct:[12,-50,42,-34],a:[36,14],b:[-36,-32],
  rooms:[[22,0,50,28],[-50,-46,-22,-18],[34,-36,44,2],[-24,-46,20,-38],       // sites, skywalk, north overpass
   [-14,-14,14,14],[12,-38,22,-12],[-24,12,-10,38],[12,6,24,14],[-24,-20,-12,-12], // holo square mid
   [-24,38,44,46],[34,26,44,40],                                              // south arcade
   [-46,-20,-36,36],[-38,4,-12,12]],                                          // west boulevard
  roof:[[-22,38,34,46],[-22,-46,18,-38],[12,6,24,14]],
  arch:[[39,1,10,1],[39,27,10,1],[-23,-42,1,8],[-41,-19,10,1],[17,-13,10,1]],
  cover:[[30,6,3,2.6,3,4],[45,21,3,2.4,3,5],[29,21,3,1.4,2,6],[45,7,2,1.4,3,4],
   [-30,-25,3,2.6,3,5],[-45,-39,3,2.4,3,4],[-29,-39,3,1.4,2,6],[-45,-25,2,1.4,3,5],
   [0,0,3,2.2,3,5],[-8,7,3,1.4,2,4],[8,-7,2,1.4,3,6],[39,-18,2,2.2,3,4],
   [-41,18,2,2.2,3,5],[-41,-4,3,1.4,2,4],[6,42,3,1.4,2,6],[-14,42,3,1.4,2,5],[-4,-42,3,1.4,2,4],[17,-26,2,1.4,3,5]]},
};
THEMES.sandstone={sky:[0x4f94cc,0xffe4b8,0xe0c08a],fog:0xf0dcb4,fogN:70,fogF:200,ground:0xd9bd88,pal:[0xd2b078,0xb8935c,0x9a6a3c,0xe6cf9e,0x8a5a2e,0x4a7a8a,0xa8794a],hemi:[0xfff4dc,0xb8935c,.86],sun:[0xffedc8,.95],grav:1,surf:{floor:'sand',wall:'sandstone',cover:'planks'}};
THEMES.railyard={sky:[0x7a8e9c,0xd0d4d2,0x9aa0a0],fog:0xbcc2c2,fogN:60,fogF:190,ground:0x83878a,pal:[0x7c8488,0x656d72,0x9a6238,0xa8adb0,0xd9a02a,0xa83a2c,0x35607a],hemi:[0xe6eef4,0x6f7478,.85],sun:[0xfff6e6,.75],grav:1,surf:{floor:'asphalt',wall:'concrete',cover:'corrugated'}};
THEMES.oldtown={sky:[0x5a9fd4,0xfbe6cf,0xd8bfa4],fog:0xeed9c4,fogN:65,fogF:190,ground:0xa89a88,pal:[0xd98a5a,0xe0b070,0x7a4a30,0xe8d8c0,0x5a7a4a,0x3f6a8a,0xb85a40],hemi:[0xfff2e6,0x9a8068,.86],sun:[0xffe8c8,.9],grav:1,surf:{floor:'cobble',wall:'plaster',cover:'stone'}};
Object.assign(LAYN,{sandgate:'Long lane, tunnels, open mid',railhead:'Train yards, diagonal spawns',quarter:'Narrow streets, tight mid',
 frostwatch:'Radar court, cryo lab, frozen halls',mossgate:'Temple ruins, vine arches, catacombs',drydock:'Container berth, dock shed, crane alley',
 redpass:'Canyon gorge, mine shaft, smelter',neonway:'Skywalk, neon arcade, holo square'});
MAPS.push(['Sandgate','sandstone','sandgate',31,56,'bomb'],['Railhead','railyard','railhead',32,56,'bomb'],['Old Quarter','oldtown','quarter',33,56,'bomb']);
MAPS.push(['Frostwatch','arctic','frostwatch',34,56,'bomb'],['Mossgate','jungle','mossgate',35,56,'bomb'],['Drydock','ocean','drydock',36,56,'bomb'],['Redpass','canyon','redpass',37,56,'bomb'],['Neonway','neon','neonway',38,56,'bomb']);

// Replaces a cover box's look with a prop while keeping its exact collision footprint and map color.
function bombCover(x,z,w,h,d,c,kind,rng){
 const col=c<0?-c:pc(c);solids.push({min:[x-w/2,0,z-d/2],max:[x+w/2,h,z+d/2],col});
 const turn=d>w?Math.PI/2:0,L=Math.max(w,d),W=Math.min(w,d);
 if(kind==='wagon'){prop.wagon(x,0,z,turn,L,h,W,col);return}
 if(kind==='container'){prop.container(x,0,z,0,w,h,d,col);return}
 if(kind==='snowmobile'){prop.snowmobile(x,0,z,w>d?Math.PI/2:0,col);return}
 if(kind==='coldRack'){prop.coldRack(x,0,z,w>d?Math.PI/2:0,W,h,L);return}
 if(kind==='mineCart'){prop.mineCart(x,0,z,turn);return}
 if(kind==='tank'){prop.tank(x,0,z,turn,Math.min(w,d)*.46,h,col);return}
 if(kind==='statue'){prop.statue(x,0,z,0);return}
 if(kind==='mossy'){prop.mossyStone(x,0,z,turn,Math.min(w,d)*.52);if(h>1.8)prop.brokenColumn(x,0,z,turn,h);return}
 if(kind==='holo'){prop.crate(x,0,z,0,[w,h*.6,d],col);prop.hologram(x,h*.6,z,col,2.6);return}
 if(kind==='fountain'){prop.fountain(x,0,z,[w,h,d]);return}
 if(kind==='stall'){prop.marketStall(x,0,z,turn,[L,h,W],col,0xf2e8d4);return}
 if(kind==='well'){prop.well(x,0,z,0,[w,h,d]);if(w>=3.5){prop.clayPots(x-w*.36,0,z+d*.3,0);prop.crate(x+w*.34,0,z-d*.3,0,.85,pc(2))}return}
 if(kind==='cart'){prop.cart(x,0,z,turn,[L,h,W]);return}
 if(kind==='forklift'){prop.forklift(x,0,z,turn+Math.PI/2,col);return}
 if(kind==='sandbags'){prop.sandbags(x,0,z,turn,L-.2,h>1.8?5:4);if(h>1.8)prop.crate(x,0,z,turn,[L*.55,h,W*.55],col);return}
 if(kind==='tarp'){prop.tarpPile(x,0,z,turn,[L,h,W],col);return}
 if(kind==='drum'){
  prop.cableDrum(x-(d>w?0:.55),0,z-(d>w?.55:0),turn);
  prop.pallet(x+(d>w?0:.45),0,z+(d>w?.45:0),turn);
  prop.barrel(x+(d>w?0:.45),.16,z+(d>w?.45:0),0,col);return}
 if(kind==='barrels'){
  prop.pallet(x,0,z,turn);
  // Keep barrels seated cleanly inside the pallet (or on floor beside it) so nothing overhangs.
  const off=.34;
  prop.barrel(x+(d>w?0:-off),.155,z+(d>w?-off:0),0,col);
  prop.barrel(x+(d>w?0:off),.155,z+(d>w?off:0),0,pc(5));
  if(h>=2)prop.crate(x,.155,z,turn,[W*.56,h-.18,W*.56],pc(2));return}
 // Default: multi-crate stack fitting exact [w,h,d]
 if(h>=2.2){
  const bh=h*.54;prop.crate(x,0,z,0,[w,bh,d],col);
  prop.crate(x+(rng()-.5)*.2,bh,z+(rng()-.5)*.2,0,[w*.78,h-bh,d*.78],pc(2));
 }else prop.crate(x,0,z,0,[w,h,d],col);
}

// Reserved wall spots (site letters, arrows, landmark shop signs/awnings) so auto wall decor never overlaps them.
const BOMB_RES={
 sandgate:[[38,-42],[50,-30],[-38,-42],[-50,-30],[10,34],[-4,34],[46,-3.5],[-34,-6],[14,-42],[-14,-42],[10,15],[-4,22],[10,26]],
 railhead:[[31,10],[50,22],[-38,-44],[-50,-32],[-26,39],[-44,24],[46,-6],[8,-20],[50,13],[-26,-38],[-44,4]],
 quarter:[[42,-20],[50,-8],[-36,-48],[-50,-36],[10,28],[0,28],[24,2],[-22,-30],[0,12],[10,20],[22,-12],[-22,-38],[0,24],[50,-15],[0,18],[10,14]],
 frostwatch:[[38,-40],[50,-26],[-38,-40],[-50,-26],[8,32],[-8,32],[14,-44],[-14,-44],[48,14],[-48,14]],
 mossgate:[[36,-32],[50,-16],[-36,-46],[-50,-32],[4,30],[-8,30],[20,-46],[-8,-46],[46,12],[-46,12]],
 drydock:[[36,-28],[50,-12],[-36,-44],[-50,-28],[8,30],[-6,30],[18,-46],[-18,-46],[48,14],[-48,14]],
 redpass:[[-36,-40],[-50,-24],[36,-38],[50,-22],[-6,30],[6,30],[-16,-46],[16,-46],[-48,14],[48,14]],
 neonway:[[36,0],[50,14],[-36,-46],[-50,-32],[-10,30],[-24,30],[34,-26],[18,-46],[44,-14],[-46,14]],
};

// Scans exposed wall faces from the carved 2 m grid so trim and upper facade details never float or block doorways.
function dressBombWalls(key,open,N,M,rng){
 const isOpen=(gx,gz)=>gx>=0&&gz>=0&&gx<N&&gz<N&&open[gz*N+gx]===1;
 const isRoof=(wx,wz)=>M.roof.some(([x0,z0,x1,z1])=>wx>x0-.2&&wx<x1+.2&&wz>z0-.2&&wz<z1+.2);
 const res=BOMB_RES[key]||[],nearRes=(wx,wz,rad)=>res.some(([rx,rz])=>hyp(wx-rx,wz-rz)<rad);
 const baseCol=key==='railhead'?0x586066:key==='quarter'?0x9c907e:key==='frostwatch'?0x8ea6b8:key==='mossgate'?0x4d6836:key==='drydock'?0x3b5870:key==='redpass'?0x8a482c:key==='neonway'?0x241e3a:0xb48e58;
 const topCol=key==='railhead'?0x484f56:key==='quarter'?0xb85a40:key==='frostwatch'?0xe8f3fa:key==='mossgate'?0x6c8648:key==='drydock'?0xd8d4c8:key==='redpass'?0xc9784c:key==='neonway'?0x22e6ff:0xdcc292;
 const baseSf=key==='railhead'||key==='drydock'?'concrete':key==='frostwatch'||key==='neonway'?'metal':key==='mossgate'?'moss':'stone';
 const topSf=key==='quarter'?'roof':key==='railhead'||key==='frostwatch'||key==='drydock'||key==='neonway'?'metal':key==='mossgate'?'moss':'sandstone';
 const shutCols=[0x467082,0x5a7a4a,0xa8523a,0x7a5436];
 let shopI=0,postI=0;
 // Helper to decorate one continuous exposed wall run of length L (m) at world (cx,cz) facing turn.
 const run=(cx,cz,L,turn,underRoof)=>{
  wallDetail.baseTrim(cx,0,cz,turn,L,baseCol,baseSf);
  if(!underRoof)wallDetail.topEdge(cx,WALLH-.14,cz,turn,L,topCol,topSf);
  if(L<4)return;
  const tx=Math.cos(turn),tz=-Math.sin(turn),n=Math.floor(L/8);
  for(let k=0;k<n;k++){
   const off=(k-(n-1)/2)*(L/Math.max(1,n));
   const wx=cx+tx*off,wz=cz+tz*off;
   if(isRoof(wx+Math.sin(turn)*1.2,wz+Math.cos(turn)*1.2)){
    if((key==='railhead'||key==='frostwatch'||key==='drydock')&&!nearRes(wx,wz,3.5))prop.pipes(wx,3.0,wz,turn,Math.min(5.5,L/n-.6),false);
    else if(key==='neonway'&&!nearRes(wx,wz,3.5))prop.neonStrip(wx,3.2,wz,turn,Math.min(5,L/n-.6),k%2?0xff2bd6:0x22e6ff);
    continue;
   }
   const busy=nearRes(wx,wz,4.2);
   const r=rng();
   if(key==='sandgate'){
    if(!busy&&r<.36)wallDetail.winFrame(wx,5.8,wz,turn,1.5,1.8,0x8a643c);
    else if(!busy&&r<.62)prop.shutters(wx,5.8,wz,turn,1.4,1.6,shutCols[(k+shopI++)&3]);
    else if(!busy&&r<.8)wallDetail.pillar(wx,0,wz,turn,WALLH,0xc29c64,'sandstone');
    if(!busy&&r>.72&&L>=8)wallDetail.brickPatch(wx+tx*1.6,2.8,wz+tz*1.6,turn,1.8,1.2);
   }else if(key==='railhead'){
    if(!busy&&r<.34)wallDetail.pillar(wx,0,wz,turn,WALLH,0x484f56,'metal');
    else if(!busy&&r<.62)prop.vent(wx,6.2,wz,turn,1.6);
    else if(!busy&&r<.82)prop.pipes(wx,5.6,wz,turn,Math.min(5.5,L/n-.8),false);
    else if(!busy)prop.ladder(wx,0,wz,turn,6.2);
    if(!busy&&rng()<.25)prop.controlBox(wx+tx*1.4,1.1,wz+tz*1.4,turn);
    else if(!busy&&rng()<.22)prop.poster(wx-tx*1.4,2.4,wz-tz*1.4,turn,1+(postI++%2));
   }else if(key==='quarter'){
    // Old Quarter: balconies, colorful shutters, cafe awnings, shop doors and signs
    if(!busy&&r<.42){prop.balcony(wx,4.7,wz,turn,3.2,0xc8baa2);prop.shutters(wx,6.2,wz,turn,1.4,1.7,shutCols[(k+shopI++)&3])}
    else if(!busy&&r<.76)prop.shutters(wx,5.8,wz,turn,1.4,1.7,shutCols[(k+shopI++)&3]);
    else if(!busy)wallDetail.pillar(wx,0,wz,turn,WALLH,0xc2b29c,'stone');
    if(!busy&&r<.32&&L>=8){prop.awning(wx,3.5,wz,turn,3.0,k%2?0xb84634:0x3e6b54,0xf2ead8);prop.woodDoor(wx,0,wz,turn,1.6,2.5,0x6e462a)}
    else if(!busy&&r<.52&&L>=8)prop.shopSign(wx,3.8,wz,turn,shopI++%4,rng()<.45);
    else if(!busy&&r>.78)wallDetail.brickPatch(wx,2.6,wz,turn,1.9,1.3);
    if(!busy&&rng()<.22)prop.poster(wx+tx*1.8,2.2,wz+tz*1.8,turn,postI++%4);
   }else if(key==='frostwatch'){
    if(!busy&&r<.36)prop.icicles(wx,WALLH-.15,wz,turn,Math.min(5.2,L/n-.8));
    else if(!busy&&r<.64)prop.vent(wx,6.0,wz,turn,1.6);
    else if(!busy&&r<.84)wallDetail.pillar(wx,0,wz,turn,WALLH,0x8ea6b8,'metal');
    else if(!busy)prop.ladder(wx,0,wz,turn,6.0);
    if(!busy&&rng()<.25)prop.controlBox(wx+tx*1.4,1.1,wz+tz*1.4,turn);
   }else if(key==='mossgate'){
    if(!busy&&r<.45)prop.vines(wx,WALLH-.3,wz,turn,Math.min(4.2,L/n-.8),3.8+rng()*2.2);
    else if(!busy&&r<.75)wallDetail.pillar(wx,0,wz,turn,WALLH,0x6e8250,'moss');
    else if(!busy)wallDetail.brickPatch(wx,3.2,wz,turn,2.0,1.4);
    if(!busy&&rng()<.25)prop.banner(wx+tx*1.4,5.4,wz+tz*1.4,turn,1.2,2.6,k%2?0xe8c547:0x2f8f6a);
   }else if(key==='drydock'){
    if(!busy&&r<.34)wallDetail.pillar(wx,0,wz,turn,WALLH,0x3a5468,'metal');
    else if(!busy&&r<.62)prop.pipes(wx,5.6,wz,turn,Math.min(5.5,L/n-.8),false);
    else if(!busy&&r<.82)prop.netting(wx,2.6,wz,turn,2.4,2.8);
    else if(!busy)prop.ladder(wx,0,wz,turn,6.2);
    if(!busy&&rng()<.22)prop.controlBox(wx+tx*1.4,1.1,wz+tz*1.4,turn);
   }else if(key==='redpass'){
    if(!busy&&r<.4)prop.woodSupport(wx,0,wz,turn,3.6,6.4);
    else if(!busy&&r<.72)wallDetail.pillar(wx,0,wz,turn,WALLH,0x9e5434,'sandstone');
    else if(!busy)wallDetail.brickPatch(wx,3.0,wz,turn,2.0,1.4);
    if(!busy&&rng()<.22)prop.poster(wx+tx*1.5,2.3,wz+tz*1.5,turn,postI++%4);
   }else if(key==='neonway'){
    if(!busy&&r<.42)prop.neonSign(wx,5.6,wz,turn,(k+shopI++)&3,2.8,1.3);
    else if(!busy&&r<.74)prop.neonStrip(wx,6.4,wz,turn,Math.min(5.5,L/n-.8),k%2?0xff2bd6:0x22e6ff);
    else if(!busy)prop.vent(wx,5.8,wz,turn,1.6);
    if(!busy&&rng()<.28)prop.neonStrip(wx+tx*1.2,1.6,wz+tz*1.2,turn,2.8,k%2?0x22e6ff:0xfff04a);
   }
  }
 };
 // Scan horizontal wall faces (+Z north walls, -Z south walls)
 for(let gz=0;gz<N;gz++){
  for(const dz of [1,-1]){
   const turn=dz>0?0:Math.PI;
   for(let gx=0;gx<N;){
    if(isOpen(gx,gz)||!isOpen(gx,gz+dz)){gx++;continue}
    const x0=gx;while(gx<N&&!isOpen(gx,gz)&&isOpen(gx,gz+dz))gx++;
    const cx=(x0+gx)-HALF,cz=(gz+(dz>0?1:0))*2-HALF,L=(gx-x0)*2;
    run(cx,cz,L,turn,isRoof(cx,cz+dz));
   }
  }
 }
 // Scan vertical wall faces (+X west walls, -X east walls)
 for(let gx=0;gx<N;gx++){
  for(const dx of [1,-1]){
   const turn=dx>0?Math.PI/2:-Math.PI/2;
   for(let gz=0;gz<N;){
    if(isOpen(gx,gz)||!isOpen(gx+dx,gz)){gz++;continue}
    const z0=gz;while(gz<N&&!isOpen(gx,gz)&&isOpen(gx+dx,gz))gz++;
    const cx=(gx+(dx>0?1:0))*2-HALF,cz=(z0+gz)-HALF,L=(gz-z0)*2;
    run(cx,cz,L,turn,isRoof(cx+dx,cz));
   }
  }
 }
 // Tunnel/corridor ceiling beams and warm wall lamps so no roofed area feels dark or bare
 for(const [x0,z0,x1,z1] of M.roof){
  const w=x1-x0,d=z1-z0,col=key==='railhead'||key==='frostwatch'||key==='drydock'?0x484e54:key==='neonway'?0x2a2448:key==='mossgate'?0x586842:0x6b482c;
  const sf=key==='railhead'||key==='frostwatch'||key==='drydock'||key==='neonway'?'metal':key==='mossgate'?'stone':'planks';
  if(d>=w){
   for(let z=z0+2;z<=z1-2;z+=4){
    _pbox((x0+x1)/2,4.36,z,0,w-.04,.28,.24,0,0,0,col,sf,0,0,0,false,false);
    if(((z-z0)|0)%8===2)prop.wallLamp(x0,3.4,z,Math.PI/2);
   }
   if(key==='railhead')prop.pipes(x1,3.2,(z0+z1)/2,-Math.PI/2,d-2,false);
  }else{
   for(let x=x0+2;x<=x1-2;x+=4){
    _pbox(x,4.36,(z0+z1)/2,0,.24,.28,d-.04,0,0,0,col,sf,0,0,0,false,false);
    if(((x-x0)|0)%8===2)prop.wallLamp(x,3.4,z0,0);
   }
   if(key==='railhead')prop.pipes((x0+x1)/2,3.2,z1,Math.PI,w-2,false);
  }
 }
}

// Hand-placed landmarks, site signs, arrows, rails, cables, palms and callout details per map.
function dressBombLandmarks(key){
 if(key==='sandgate'){
  // Large painted A and B site letters
  prop.siteSign(38,4.0,-42,0,'A',2.8);prop.siteSign(50,4.0,-30,-Math.PI/2,'A',2.8);
  prop.siteSign(-38,4.0,-42,0,'B',2.8);prop.siteSign(-50,4.0,-30,Math.PI/2,'B',2.8);
  // Directional arrows
  prop.siteArrow(10,3.2,34,-Math.PI/2,'A',-1);prop.siteArrow(-4,3.2,34,Math.PI/2,'B',1);
  prop.siteArrow(46,5.8,-3.5,Math.PI,'A',1);prop.siteArrow(-34,3.2,-6,-Math.PI/2,'B',-1);
  prop.siteArrow(14,3.2,-42,0,'A',1);prop.siteArrow(-14,3.2,-42,0,'B',-1);
  // Palms along Long A and corners (tucked cleanly against walls away from the archway, fronds high overhead)
  prop.palmTree(49.3,0,26,-Math.PI/2,7.6);prop.palmTree(49.3,0,12,-Math.PI/2,7.4);
  prop.palmTree(49.1,0,-40.5,-Math.PI/2,8.0);prop.palmTree(25.2,0,-17.5,Math.PI/2,7.8);
  prop.palmTree(9.2,0,20,-Math.PI/2,7.8);
  // Overhead market pennants and cables across Mid and Site B
  prop.cable(-4,7.4,24,10,7.2,18,.9,'pennants');
  prop.cable(-4,7.5,8,10,7.4,2,.8,'pennants');
  prop.cable(-8,7.4,-14,8,7.3,-22,.8,'pennants');
  prop.cable(-50,7.6,-26,-24,7.4,-34,1.1,'pennants');
  // Market detail: rug stacks, clay pots, shop signs, street lamps, rubble tucked flush to walls
  prop.shopSign(10,3.6,15,-Math.PI/2,0,false);prop.shopSign(-4,3.6,22,Math.PI/2,3,true);
  prop.awning(10,3.6,26,-Math.PI/2,3.4,0xb84a32,0xf2e8d4);
  prop.clayPots(-3.1,0,34,0);prop.rugStack(8.8,0,32,Math.PI/2);
  prop.clayPots(25.2,0,-17.2,0);prop.rugStack(-48.6,0,-17.5,0);
  prop.streetLamp(-7.2,0,-12,Math.PI/2,5.6);prop.streetLamp(25,0,-35,Math.PI/2,5.6);
  prop.rubble(9.0,0,4,0);prop.rubble(-48.8,0,-40.5,1);prop.rubble(48.8,0,40.5,2);
  prop.poster(10,2.2,6,-Math.PI/2,0);prop.poster(-8,2.2,-10,Math.PI/2,3);
 }else if(key==='railhead'){
  // Large painted A and B site letters
  prop.siteSign(31,4.0,10,0,'A',2.8);prop.siteSign(50,4.0,22,-Math.PI/2,'A',2.8);
  prop.siteSign(-38,4.0,-44,0,'B',2.8);prop.siteSign(-50,4.0,-32,Math.PI/2,'B',2.8);
  // Arrows
  prop.siteArrow(-26,3.2,39,Math.PI,'A',-1);prop.siteArrow(-44,3.2,24,Math.PI/2,'B',-1);
  prop.siteArrow(46,3.2,-6,-Math.PI/2,'A',-1);prop.siteArrow(8,3.2,-20,-Math.PI/2,'B',1);
  // Steel rails and timber sleepers running right under every freight wagon
  prop.rails(24.5,0,16,49.5,16);prop.rails(24.5,0,27,49.5,27);
  prop.rails(-49.5,0,-26,-26.5,-26);prop.rails(-43.5,0,2,9.5,2);
  // Railway signal lights tucked by track ends/walls
  prop.signalLight(25.2,0,20.6,Math.PI/2);prop.signalLight(48.8,0,21.5,-Math.PI/2);
  prop.signalLight(-27.2,0,-21.4,-Math.PI/2);prop.signalLight(-42.5,0,-4.8,Math.PI/2);
  prop.signalLight(8.6,0,-4.8,-Math.PI/2);
  // Overhead industrial power lines across the yards
  prop.cable(24,7.8,14,50,7.8,24,.9);prop.cable(24,7.8,29,50,7.8,19,.8);
  prop.cable(-50,7.8,-22,-26,7.8,-38,.9);prop.cable(-44,7.8,-6,10,7.8,10,1.1);
  // Depot signs, vents, chain-link fences flush to walls, pipes, lamps, rubble
  prop.shopSign(50,4.2,13,-Math.PI/2,5,false);prop.shopSign(-26,4.2,-38,-Math.PI/2,4,false);
  prop.shopSign(-44,4.2,4,Math.PI/2,5,false);
  prop.fence(37,0,33.7,0,10,2.4);prop.fence(-38,0,-20.3,0,8,2.4);
  prop.streetLamp(25.2,0,33,Math.PI/2,5.8);prop.streetLamp(-27.2,0,-42.8,0,5.8);
  prop.streetLamp(-42.8,0,9,Math.PI,5.8);
  prop.rubble(48.6,0,32.6,0);prop.rubble(-48.6,0,-42.6,1);prop.rubble(-42.6,0,34.5,2);
 }else if(key==='quarter'){
  // Old Quarter: site A & B letters, arrows, laundry lines, lamps, shop fronts, foliage in corners
  prop.siteSign(42,4.0,-20,0,'A',2.8);prop.siteSign(50,4.0,-8,-Math.PI/2,'A',2.8);
  prop.siteSign(-36,4.0,-48,0,'B',2.8);prop.siteSign(-50,4.0,-36,Math.PI/2,'B',2.8);
  prop.siteArrow(10,3.2,28,-Math.PI/2,'A',-1);prop.siteArrow(0,3.2,28,Math.PI/2,'B',1);
  prop.siteArrow(24,3.2,2,-Math.PI/2,'A',-1);prop.siteArrow(-22,3.2,-30,-Math.PI/2,'B',-1);
  // Laundry lines strung high across Mid alley and both squares (y = 6.6-7.4 m, well above sightlines)
  prop.cable(0,6.8,15,10,6.6,17,.65,'laundry');
  prop.cable(0,7.0,25,10,6.9,23,.6,'laundry');
  prop.cable(0,6.8,35,10,7.0,33,.65,'laundry');
  prop.cable(22,7.5,-2,50,7.3,-14,1.1,'laundry');
  prop.cable(-50,7.4,-32,-22,7.5,-40,1.0,'laundry');
  // Signature balconies, hanging shop signs, awnings along Mid street
  prop.balcony(0,4.6,18,Math.PI/2,3.8,0xc8baa2);prop.balcony(10,4.6,14,-Math.PI/2,3.8,0xc8baa2);
  prop.shopSign(0,3.7,12,Math.PI/2,1,true);prop.shopSign(10,3.7,20,-Math.PI/2,2,true);
  prop.shopSign(22,3.8,-12,Math.PI/2,3,true);prop.shopSign(-22,3.8,-38,-Math.PI/2,0,true);
  prop.awning(0,3.5,24,Math.PI/2,3.2,0xb84634,0xf2ead8);
  prop.awning(50,3.5,-15,-Math.PI/2,3.6,0x3f6a8a,0xf2ead8);
  // Warm street lamps & tucked corner greenery/pots/rubble
  prop.streetLamp(.8,0,8,Math.PI/2,5.4);prop.streetLamp(23.2,0,5,Math.PI/2,5.4);
  prop.streetLamp(-23.2,0,-25,-Math.PI/2,5.4);prop.streetLamp(14,0,-37,Math.PI,5.4);
  prop.clayPots(9.1,0,34,0);prop.clayPots(23.0,0,-19.0,0);prop.clayPots(-48.8,0,-25.2,0);
  prop.bush(23.0,0,4.8,0,.95);prop.bush(-48.8,0,-46.8,1,.95);prop.bush(48.8,0,4.8,2,.9);
  prop.leafyTree(48.8,0,-18.8,0,5.6);prop.leafyTree(-48.8,0,-46.5,1,5.8);
  prop.rubble(.8,0,38,0);prop.rubble(-34.8,0,28,1);
 }else if(key==='frostwatch'){
  // Frostwatch: A/B signs, arrows, radar antennas, snow piles, floodlights, overhead arctic cables
  prop.siteSign(38,4.0,-40,0,'A',2.8);prop.siteSign(50,4.0,-26,-Math.PI/2,'A',2.8);
  prop.siteSign(-38,4.0,-40,0,'B',2.8);prop.siteSign(-50,4.0,-26,Math.PI/2,'B',2.8);
  prop.siteArrow(8,3.2,32,-Math.PI/2,'A',-1);prop.siteArrow(-8,3.2,32,Math.PI/2,'B',1);
  prop.siteArrow(14,3.2,-44,0,'A',1);prop.siteArrow(-14,3.2,-44,0,'B',-1);
  prop.antenna(0,3.0,-4,0,8.5,true);prop.antenna(48.8,0,-39,0,9.5,true);prop.antenna(-48.8,0,-39,0,9.5,true);
  prop.floodlight(25.2,0,-38.8,Math.PI/4,6.2);prop.floodlight(-25.2,0,-38.8,-Math.PI/4,6.2);
  prop.floodlight(-10.8,0,-14.8,Math.PI/4,6.0);prop.floodlight(10.8,0,6.8,-3*Math.PI/4,6.0);
  prop.cable(-12,7.6,-6,12,7.6,2,.9);prop.cable(24,7.8,-34,50,7.8,-20,.9);prop.cable(-50,7.8,-34,-24,7.8,-20,.9);
  prop.snowPile(48.6,0,38.4,0,1.2);prop.snowPile(-48.6,0,-15.2,1,1.1);prop.snowPile(25.4,0,-15.2,2,1.0);
  prop.snowPile(-10.6,0,6.6,3,1.1);prop.snowPile(14.5,0,48.6,0,1.2);
  prop.beacon(38,0,-39.2,0x3aa0ff);prop.beacon(-38,0,-39.2,0xe04f5f);
  prop.pine(48.6,0,14,0,6.4);prop.pine(48.6,0,28,1,6.0);
 }else if(key==='mossgate'){
  // Mossgate: A/B signs, arrows, jungle canopy corners, mossy stones, ferns, temple banners, overhead vines/cables
  prop.siteSign(36,4.0,-32,0,'A',2.8);prop.siteSign(50,4.0,-16,-Math.PI/2,'A',2.8);
  prop.siteSign(-36,4.0,-46,0,'B',2.8);prop.siteSign(-50,4.0,-32,Math.PI/2,'B',2.8);
  prop.siteArrow(4,3.2,30,-Math.PI/2,'A',-1);prop.siteArrow(-8,3.2,30,Math.PI/2,'B',1);
  prop.siteArrow(20,3.2,-46,0,'A',1);prop.siteArrow(-8,3.2,-46,0,'B',-1);
  prop.jungleTree(48.6,0,-30.6,0,8.2);prop.jungleTree(-48.6,0,-44.6,1,8.0);
  prop.jungleTree(23.4,0,-3.4,2,7.6);prop.jungleTree(-12.6,0,10.6,3,7.8);
  prop.cable(-14,7.5,-8,12,7.4,8,1.0,'pennants');prop.cable(22,7.6,-26,50,7.5,-8,1.1,'pennants');
  prop.cable(-50,7.5,-38,-22,7.4,-24,1.0,'pennants');
  prop.fern(48.8,0,-3.2,0,1.1);prop.fern(-48.8,0,-19.2,1,1.1);prop.fern(10.8,0,-12.8,2,1.0);
  prop.fern(-12.8,0,-12.8,3,1.0);prop.fern(23.2,0,-30.8,0,1.1);
  prop.mossyStone(48.6,0,-10,0,.9);prop.mossyStone(-48.6,0,-38,1,.9);prop.roots(23.2,0,-16,Math.PI/2,1.0);
  prop.banner(36,5.8,-31.8,0,1.4,3.0,0xe8c547);prop.banner(-36,5.8,-45.8,0,1.4,3.0,0x2f8f6a);
  prop.streetLamp(10.8,0,10.8,-Math.PI/2,5.4);prop.streetLamp(-23.2,0,-44.8,Math.PI/2,5.4);
 }else if(key==='drydock'){
  // Drydock: A/B signs, arrows, harbor gantry, buoys, rope coils, floodlights, railings, overhead crane cables
  prop.siteSign(36,4.0,-28,0,'A',2.8);prop.siteSign(50,4.0,-12,-Math.PI/2,'A',2.8);
  prop.siteSign(-36,4.0,-44,0,'B',2.8);prop.siteSign(-50,4.0,-28,Math.PI/2,'B',2.8);
  prop.siteArrow(8,3.2,30,-Math.PI/2,'A',-1);prop.siteArrow(-6,3.2,30,Math.PI/2,'B',1);
  prop.siteArrow(18,3.2,-46,0,'A',1);prop.siteArrow(-18,3.2,-46,0,'B',-1);
  prop.gantry(0,0,-2,0,22,7.8,0xff5a4a);prop.gantry(36,0,-12,Math.PI/2,24,7.8,0xffd27a);
  prop.cable(22,7.8,-24,50,7.8,-2,.9);prop.cable(-12,7.8,-14,12,7.8,10,.9);
  prop.buoy(48.6,0,2.6,0,0xff5a4a);prop.buoy(23.4,0,-26.6,0,0xffd27a);prop.buoy(-23.4,0,-13.4,0,0xff5a4a);
  prop.ropeCoil(48.8,0,-26.6,0);prop.ropeCoil(-23.4,0,-42.6,1);prop.ropeCoil(10.6,0,12.6,2);
  prop.floodlight(23.2,0,2.8,Math.PI/4,6.4);prop.floodlight(-23.2,0,-42.8,-Math.PI/4,6.4);
  prop.floodlight(-10.8,0,-16.8,Math.PI/4,6.2);
  prop.fence(36,0,3.6,0,10,2.2);prop.railing(48.8,0,24,Math.PI/2,8,0xffd27a);
  prop.shopSign(50,4.2,-20,-Math.PI/2,5,false);prop.shopSign(-22,4.2,-34,-Math.PI/2,4,false);
 }else if(key==='redpass'){
  // Redpass: A/B signs, arrows, mine rails under carts, wood supports, sand drifts, rocks, floodlights
  prop.siteSign(-36,4.0,-40,0,'A',2.8);prop.siteSign(-50,4.0,-24,Math.PI/2,'A',2.8);
  prop.siteSign(36,4.0,-38,0,'B',2.8);prop.siteSign(50,4.0,-22,-Math.PI/2,'B',2.8);
  prop.siteArrow(-6,3.2,30,Math.PI/2,'A',1);prop.siteArrow(6,3.2,30,-Math.PI/2,'B',-1);
  prop.siteArrow(-16,3.2,-46,0,'A',-1);prop.siteArrow(16,3.2,-46,0,'B',1);
  prop.rails(-49.5,0,-16,-23,-16);prop.rails(23,0,-14,49.5,-14);
  prop.cable(-50,7.6,-34,-22,7.6,-14,.9);prop.cable(22,7.6,-32,50,7.6,-12,.9);prop.cable(-10,7.6,-10,10,7.6,6,.8);
  prop.sandDrift(-48.8,0,-9.2,0,4.5);prop.sandDrift(48.8,0,-7.2,Math.PI,4.5);
  prop.sandDrift(-8.8,0,10.8,Math.PI/2,4.0);prop.sandDrift(8.8,0,-14.8,-Math.PI/2,4.0);
  prop.rock(-48.6,0,-38.6,0,.95);prop.rock(48.6,0,-36.6,1,.95);prop.rock(-46.8,0,36.8,2,.9);
  prop.streetLamp(-23.2,0,-38.8,-Math.PI/2,5.6);prop.streetLamp(23.2,0,-36.8,Math.PI/2,5.6);
  prop.streetLamp(-8.8,0,-14.8,Math.PI/2,5.6);prop.rubble(48.6,0,36.6,0);prop.rubble(-48.6,0,-20,1);
 }else if(key==='neonway'){
  // Neonway: A/B signs, arrows, neon signs, glowing overhead cables, beacons, rooftop vents & floodlights
  prop.siteSign(36,4.0,0,0,'A',2.8);prop.siteSign(50,4.0,14,-Math.PI/2,'A',2.8);
  prop.siteSign(-36,4.0,-46,0,'B',2.8);prop.siteSign(-50,4.0,-32,Math.PI/2,'B',2.8);
  prop.siteArrow(-10,3.2,30,-Math.PI/2,'A',-1);prop.siteArrow(-24,3.2,30,Math.PI/2,'B',1);
  prop.siteArrow(34,3.2,-26,Math.PI/2,'A',1);prop.siteArrow(18,3.2,-46,0,'B',-1);
  prop.neonSign(50,5.2,6,-Math.PI/2,0,3.4,1.5);prop.neonSign(-50,5.2,-24,Math.PI/2,1,3.4,1.5);
  prop.neonSign(14,5.4,0,-Math.PI/2,2,3.4,1.5);prop.neonSign(-14,5.4,0,Math.PI/2,3,3.4,1.5);
  prop.cable(-14,7.6,-10,14,7.6,10,.9);prop.cable(22,7.6,4,50,7.6,24,.9);prop.cable(-50,7.6,-42,-22,7.6,-22,.9);
  prop.beacon(36,0,27.2,0xff2bd6);prop.beacon(-36,0,-45.2,0x22e6ff);
  prop.beacon(12.8,0,-12.8,0xfff04a);prop.beacon(-12.8,0,12.8,0x22e6ff);
  prop.antenna(48.8,0,26.8,0,8.8,true);prop.antenna(-48.8,0,-44.8,0,8.8,true);
  prop.floodlight(23.2,0,1.2,Math.PI/4,6.0);prop.floodlight(-23.2,0,-19.2,-3*Math.PI/4,6.0);
 }
}

// Per-map cover prop styles matching each cover entry's exact order and dimensions.
const BOMB_COV={
 sandgate:['sandbags','crate','well','tarp','crate','stall','cart','barrels','crate','cart','stall','tarp','crate','barrels','crate','barrels','sandbags','sandbags'],
 railhead:['wagon','wagon','barrels','drum','wagon','forklift','drum','crate','crate','wagon','drum','forklift','crate','tarp','barrels','crate','tarp','barrels','crate','barrels'],
 quarter:['stall','cart','tarp','barrels','crate','well','crate','barrels','sandbags','cart','fountain','barrels','crate','tarp','sandbags','crate','barrels','crate','sandbags'],
 frostwatch:['container','container','snowmobile','barrels','coldRack','container','barrels','drum','tank','snowmobile','snowmobile','snowmobile','barrels','crate','tarp','coldRack','drum','barrels','sandbags'],
 mossgate:['mossy','mossy','sandbags','barrels','mossy','mossy','tarp','barrels','statue','sandbags','crate','tarp','crate','barrels','crate','sandbags','barrels','sandbags'],
 drydock:['container','container','barrels','forklift','container','container','drum','barrels','container','forklift','barrels','tarp','forklift','barrels','crate','tarp','drum','barrels','sandbags'],
 redpass:['crate','mineCart','sandbags','crate','tank','crate','mineCart','barrels','crate','sandbags','barrels','crate','barrels','crate','tarp','sandbags','barrels','sandbags'],
 neonway:['holo','crate','barrels','drum','holo','crate','barrels','drum','holo','drum','barrels','crate','crate','barrels','drum','barrels','sandbags','drum'],
};

function carveMap(M,key){const N=HALF,open=new Uint8Array(N*N); // 2 m cells
  for(const [x0,z0,x1,z1] of [M.t,M.ct,...M.rooms])for(let z=(z0+HALF)/2;z<(z1+HALF)/2;z++)for(let x=(x0+HALF)/2;x<(x1+HALF)/2;x++)open[z*N+x]=1;
  // Cover the solid part with as few boxes as possible: grow each one right, then down.
  const done=new Uint8Array(N*N),solid=(x,z)=>!open[z*N+x]&&!done[z*N+x];let n=0;
  const wallSfs=key==='railhead'?['concrete','concrete','brick','metal']:key==='quarter'?['plaster','plaster','stone','brick']:key==='frostwatch'?['metal','concrete','metal','ice']:key==='mossgate'?['moss','stone','moss','plaster']:key==='drydock'?['corrugated','metal','concrete','corrugated']:key==='redpass'?['sandstone','stone','sandstone','planks']:key==='neonway'?['metal','metal','concrete','metal']:['sandstone','sandstone','plaster','stone'];
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(!solid(x,z))continue;let w=1,d=1;while(x+w<N&&solid(x+w,z))w++;
    grow:while(z+d<N){for(let i=0;i<w;i++)if(!solid(x+i,z+d))break grow;d++}
    for(let j=0;j<d;j++)for(let i=0;i<w;i++)done[(z+j)*N+x+i]=1;
    const ci=n++;addBox((x+w/2)*2-HALF,0,(z+d/2)*2-HALF,w*2,WALLH,d*2,pc([0,3,0,1][ci%4]),wallSfs[ci%4])}
  const roofSf=key==='railhead'||key==='drydock'?'corrugated':key==='frostwatch'||key==='neonway'?'metal':key==='mossgate'?'stone':'planks';
  const archSf=key==='railhead'||key==='frostwatch'||key==='drydock'||key==='neonway'?'metal':key==='mossgate'?'moss':'stone';
  for(const [x0,z0,x1,z1] of M.roof)addBox((x0+x1)/2,4.5,(z0+z1)/2,x1-x0,.4,z1-z0,pc(1),roofSf);
  for(const [x,z,w,d] of M.arch)addBox(x,4,z,w,WALLH-4,d,pc(6),archSf);
  // Use a dedicated srng for decoration so layout srand() is never shifted.
  const BOMB_SEED={sandgate:311,railhead:322,quarter:333,frostwatch:344,mossgate:355,drydock:366,redpass:377,neonway:388};
  const rng=srng(BOMB_SEED[key]||399);
  const kinds=BOMB_COV[key]||[];
  M.cover.forEach(([x,z,w,h,d,c],idx)=>{
   // Give Railhead wagons and Drydock/Frostwatch containers distinct colors for radio callouts.
   const colArg=key==='railhead'&&idx===1?-0x3d6e4c:key==='railhead'&&idx===4?-0x35607a:
    key==='drydock'&&idx===0?-0xd94f30:key==='drydock'&&idx===1?-0x2d6898:key==='drydock'&&idx===4?-0x3b7a52:key==='drydock'&&idx===5?-0xd99b2a:key==='drydock'&&idx===8?-0x35607a:
    key==='frostwatch'&&idx===0?-0x3a84c8:key==='frostwatch'&&idx===1?-0xd64848:key==='frostwatch'&&idx===5?-0x3a84c8:c;
   bombCover(x,z,w,h,d,colArg,kinds[idx]||'crate',rng);
  });
  dressBombWalls(key,open,N,M,rng);
  dressBombLandmarks(key);
  // Invisible lid, so nobody runs along the tops of the walls.
  solids.push({min:[-HALF,WALLH,-HALF],max:[HALF,WALLH+1,HALF],col:0,sky:true});
  const inside=([x0,z0,x1,z1])=>{const a=[];for(let x=x0+2;x<=x1-2;x+=3)for(let z=z0+2;z<=z1-2;z+=3)if(!hitsAt(.6,2.1,x,.06,z))a.push([x,.06,z]);return a};
  ENDS=[inside(M.ct),inside(M.t)];SITES=[[M.a[0],.06,M.a[1]],[M.b[0],.06,M.b[1]]]}
for(const k in BOMBMAPS)LAYOUTS[k]=()=>carveMap(BOMBMAPS[k],k);
