/* ---------- Rift Descent training: a harmless drill in the hub until dash and parry have each been done, and the parry prompt in boss duels. Only S.rd.learned is saved ---------- */
const RD_TEACHN=2,RD_TEACHEVERY=2.4,RD_TEACHTELL=.7,RD_TEACHORB=new THREE.MeshBasicMaterial({color:0x8fa4c8});
const rdTeachEl=document.createElement('div');rdTeachEl.id='rdteach';rdTeachEl.className='box';$('hud').appendChild(rdTeachEl);
function rdTeachSay(html){if(rdTeachEl.dataset.t!==html){rdTeachEl.dataset.t=rdTeachEl.innerHTML=html;rdTeachEl.style.display=html?'block':'none'}}
function rdTeachStart(){RD.teach=S.rd.learned||RD.sr?null:{dash:0,parry:0,was:false,t:1.5,shot:null,orb:null,who:null}}
function rdTeachFree(){const T=RD.teach;if(T&&T.orb){scene.remove(T.orb);freeGeo(T.orb);T.orb=T.who=T.shot=null}rdTeachSay('')}
// A clear spot a few meters off, ahead of the player where possible.
function rdTeachPlace(T){
  for(const r of [9,6,12])for(let i=0;i<13;i++){
    const a=P.yaw+(i?Math.ceil(i/2)*.48*(i%2?1:-1):0),p=[P.p[0]-Math.sin(a)*r,P.p[1]+2.2,P.p[2]-Math.cos(a)*r];
    if(!rdIn(p[0],p[2],1.5)||hitsAt(.6,1.2,p[0],p[1]-.6,p[2])||!los(p,[P.p[0],P.p[1]+1.2,P.p[2]]))continue;
    const orb=new THREE.Group();orb.add(new THREE.Mesh(new THREE.OctahedronGeometry(.45),RD_TEACHORB));
    const glow=new THREE.Sprite(RD_GLOW);glow.scale.setScalar(2.2);glow.visible=false;orb.add(glow);orb.position.set(...p);scene.add(orb);
    // the orb shoots like any enemy: its bolt is gold and can be parried, but does next to no harm
    T.orb=orb;T.who={p:[p[0],p[1]-1,p[2]],team:1,name:'Training orb',rd:{dmg:1}};return true;
  }
  return false;
}
// From rdTick.
function rdTeachTick(dt){
  const E=RD.boss&&RD.boss.alive&&RD.boss.rd;
  if(E&&(E.duel||E.dark)){rdTeachSay(`<b>Parry it</b> ${kb('KeyZ')} (R3) as it strikes. Nothing else hurts it now.`);return}
  const T=RD.teach;if(!T||RD.seq[RD.room].k!=='hub'||RD.nest||RD.echo||RD.trap){rdTeachSay('');return}
  const dashing=RD.dashT>0;if(dashing&&!T.was&&T.dash<RD_TEACHN){T.dash++;tone(700,1100,.1,.1,'triangle')}T.was=dashing;
  if(T.shot&&T.shot.own==='p'){T.shot=null;if(T.parry<RD_TEACHN)T.parry++}
  if(T.dash>=RD_TEACHN&&T.parry>=RD_TEACHN){rdTeachFree();RD.teach=null;S.rd.learned=1;saveS();banner('Training done · gold means parry');return}
  if(T.orb&&hyp(T.orb.position.x-P.p[0],T.orb.position.z-P.p[2])>22){scene.remove(T.orb);freeGeo(T.orb);T.orb=T.who=null}
  if(T.parry<RD_TEACHN){
    if(!T.orb&&!rdTeachPlace(T))return;
    T.orb.rotation.y+=dt*2;T.t-=dt;
    const glow=T.orb.children[1],tell=T.t<RD_TEACHTELL;if(tell&&!glow.visible)rdChime();glow.visible=tell;
    if(T.t<=0){T.t=RD_TEACHEVERY;T.shot=rdShoot(T.who,T.orb.position.toArray(),0,.01,'Training bolt')}
  }else if(T.orb){scene.remove(T.orb);freeGeo(T.orb);T.orb=T.who=null}
  const row=(n,what,key)=>`<span${n>=RD_TEACHN?' class="done"':''}>${what} ${key} <b>${n}/${RD_TEACHN}</b></span>`;
  rdTeachSay(`<b>Training</b>${row(T.dash,'Dash: tap',kb('ShiftLeft')+' (L3)')}${row(T.parry,'Parry: as the gold bolt arrives, tap',kb('KeyZ')+' (R3)')}<small>Gold always means parry. A parried bolt flies back where you aim.</small>`);
}
