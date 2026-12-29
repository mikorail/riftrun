/* ---------- Rift Descent modules: one per boss beaten, kept in S.rd.mods. Each opens one optional alcove in another biome's hub ---------- */
const RD_MODULES={
  seal:{n:'Heat Seal',boss:'warden',by:'Furnace Warden',at:'frost',way:'lava channel',tag:'NEEDS HEAT SEAL',col:0xff7a3a,hint:'Lava channel · needs the Heat Seal'},
  piton:{n:'Cryo Piton',boss:'matriarch',by:'Glass Matriarch',at:'mire',way:'crystal ring',tag:'NEEDS CRYO PITON',col:0x8fe8ff,hint:'Crystal wall · needs the Cryo Piton'},
  filter:{n:'Spore Filter',boss:'leviathan',by:'Bog Leviathan',at:'neon',way:'toxic curtain',tag:'NEEDS FILTER',col:0x8ae85a,hint:'Toxic curtain · needs the Spore Filter'},
  signal:{n:'Signal Key',boss:'tyrant',by:'Signal Tyrant',at:'cinder',way:'signal fence',tag:'NEEDS SIGNAL KEY',col:0xff5ae8,hint:'Signal fence · needs the Signal Key'},
};
const rdModAt=bio=>Object.keys(RD_MODULES).find(k=>RD_MODULES[k].at===bio);
// A speedrun opens every gate without writing to the save.
const rdHasMod=id=>!!(RD.sr||S.rd.mods[id]);
// From rdCleared on a boss. Saved at once, so dying or leaving later keeps it. Returns the name when it is new.
function rdModGrant(boss){
  const id=Object.keys(RD_MODULES).find(k=>RD_MODULES[k].boss===boss);if(!id||rdHasMod(id))return '';
  S.rd.mods[id]=1;saveS();RD.newMods.push(RD_MODULES[id].n);return RD_MODULES[id].n;
}
const rdSheet=(col,opacity)=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide});
const RD_HEAT=rdSheet(0xff5a14,.6),RD_FUME=rdSheet(0x6ad03a,.6),RD_FUMEOPEN=rdSheet(0x6ad03a,.25),RD_ICEWALL=rdSheet(0x9fdcff,.75),RD_SIGNAL=rdSheet(0xff3ad8,.9),RD_RING=new THREE.MeshBasicMaterial({color:0x3ad0ff}),RD_RINGOFF=new THREE.MeshLambertMaterial({color:0x56626e});
// The alcove is in the west of every hub: a neck from x -18 to -22, z -18 to -12, then the room. The ring hangs on the near face.
const RD_RINGAT=[-18,4,-15],RD_GATEREWARD={
  seal:()=>{RD.scrap+=80;banner('Lava cache · 80 scrap')},
  piton:()=>{const r=RD_RELICS[(rdGen('cache:'+RD.room)()*RD_RELICS.length)|0],k=rdGive(r.id,1);banner(`Crystal cache · ${r.n}${k>1?' ×2':''}`)},
  signal:()=>{RD.scrap+=40;RD.pearls++;banner('Signal cache · 40 scrap and a pearl')},
  filter:()=>{RD.souls+=30;RD.tonic=Math.min(RD_TONICS+1,RD.tonic+1);banner('Spore cache · 30 souls and a tonic')},
};
// From rdExplorePlace in a hub. The box goes in X.boxes and the meshes in X.g, so rdExploreFree removes both.
function rdModPlace(s,X,cache){
  const id=rdModAt(s.bio),M=RD_MODULES[id],have=rdHasMod(id);
  // a lid, so nobody grapples over the walls and drops in
  const lid=rdSolid(X.g,-25,9,-16,14,.6,12,RD_BARS);X.boxes.push(lid);X.g.children[X.g.children.length-1].castShadow=false;
  cache('got4',-26,0,-15,'CACHE',RD_GATEREWARD[id]);
  const g=new THREE.Group();X.g.add(g);
  const open=id==='piton'?!!s.gate:have,G=X.mod={id,g,have,open,box:null,flames:[],t:0,told:false};
  const sheet=(x,m)=>{const o=rdtBox(g,.15,9,6,x,4.5,-15,m);o.castShadow=false};
  if(id==='seal'){
    rdtBox(g,4,.04,6,-20,.02,-15,RDT_MAT.lava).castShadow=false;
    for(let z=-17;z<=-13;z+=2)for(const x of [-21,-19]){const f=new THREE.Mesh(RDT_GEO.flame,RDT_MAT.flame);f.position.set(x,0,z);g.add(f);G.flames.push(f)}
    if(!open)sheet(-18.1,RD_HEAT);
  }else if(id==='filter'){
    for(const x of [-18.2,-20,-21.8])sheet(x,open?RD_FUMEOPEN:RD_FUME);
    for(const z of [-17.8,-12.2])rdtBox(g,.5,9,.4,-18.2,4.5,z,RDT_MAT.iron);
  }else if(id==='signal'){
    for(const z of [-17.8,-12.2])rdtBox(g,.5,9,.4,-18.2,4.5,z,RDT_MAT.iron);
    if(!open)for(let y=.5;y<9;y+=1.1)rdtBox(g,.1,.1,5.4,-18.1,y,-15,RD_SIGNAL).castShadow=false;
  }else if(!open){
    sheet(-18.1,RD_ICEWALL);for(let z=-17;z<=-13;z+=2)rdtBox(g,.3,9,.2,-18.2,4.5,z,RD_RINGOFF);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.9,.16,8,24),have?RD_RING:RD_RINGOFF);ring.position.set(-17.85,RD_RINGAT[1],RD_RINGAT[2]);ring.rotation.y=Math.PI/2;g.add(ring);
  }
  if(!open){G.box={min:[-22,0,-18],max:[-18,9,-12],col:M.col,surf:''};solids.push(G.box);X.boxes.push(G.box)}
  // a name tag holds about 17 letters
  const tag=nameTag(open?M.n.toUpperCase():have?'GRAPPLE THE RING':M.tag,M.col);tag.position.set(-17,6,-15);tag.scale.set(4,1,1);X.g.add(tag);
}
function rdModTick(dt,s){
  const G=RD.ex.mod;if(!G)return;
  G.t+=dt;
  G.flames.forEach((f,i)=>f.scale.set(G.open?.3:1,(G.open?.12:2.4)*(1+.12*Math.sin(G.t*14+i*2)),G.open?.3:1));
  if(G.open)return;
  if(!G.told&&P.p[0]<-14&&P.p[0]>-18.8&&P.p[2]>-19&&P.p[2]<-11){G.told=true;banner(G.have?'Grapple the crystal ring':RD_MODULES[G.id].hint);tone(180,120,.18,.12,'square')}
  const q=P.grap;
  if(G.id==='piton'&&G.have&&q&&!q.b&&hyp(...q.pt.map((v,a)=>v-RD_RINGAT[a]))<1.4){
    G.open=s.gate=true;releaseGrapple();rdBreak({box:G.box,g:G.g});burst(RD_RINGAT,0xbfeeff,34,9,.8);SFX.boom();tone(900,2400,.4,.16,'triangle');banner('The crystal wall shatters');
  }
}
// One line on the Descent map: the gate in this biome and whether you can open it.
function rdModMapLine(H){
  const id=rdModAt(H.bio),M=RD_MODULES[id],have=rdHasMod(id);
  const t=H.got4?'cache taken':!have?`needs ${M.n}`:id==='piton'&&!H.gate?'grapple the ring':'open';
  return [`${M.way[0].toUpperCase()+M.way.slice(1)} · ${t}`,have||H.got4?M.col:0xff5a4a];
}
// For the Unlocks box on the Play screen.
const rdModMenu=()=>'<b>Modules</b>'+Object.entries(RD_MODULES).map(([id,M])=>
  `<div class="unlock"><span>${M.n}<small>Opens the ${M.way} in ${RD_BIOMES[M.at].n}</small></span><em>${S.rd.mods[id]?'Owned':'Beat the '+M.by}</em></div>`).join('');
