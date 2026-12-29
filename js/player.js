/* ---------- player ---------- */
const P={p:[0,0,0],v:[0,0,0],r:.4,h:1.8,ground:false,yaw:0,pitch:0,roll:0,eye:1.62,
  hp:100,maxHp:100,dead:true,deathT:0,kills:0,deaths:0,lastHurt:-99,prot:0,name:'You',
  dj:true,slide:0,wr:null,wrB:null,wrT:0,wrCD:0,wrEx:null,grap:null,grapSide:1,grapId:0,jumpBuf:0,
  stimT:0,tbT:0,phT:0,titan:false,dashCh:2,shake:0,kick:0,kickX:0,spray:0,sprayT:-9,wi:0,ammo:[],heat:[],overheat:[],heatT:[],spin:0,dualSide:1,reloadT:0,fireCD:0,ads:0,meter:0,inMatch:false,lastKillT:-9,streak:0,
  melCD:0,melT:0,melS:.3,res:[],heads:0,life:0,nem:null,mb:{},endT:0,
  pc:0,nade:0,blind:0,rodeo:null,shT:0,silT:0,slowT:0,slowS:0,susT:0,coreT:0,tpCD:0,gCD:[0,0,0],gAnim:[0,0,0],
  pk:{},offer:null,offers:0,cash:0,prim:null,vest:false,kit:0,veh:null};
const CD={grapple:5,time:16,smoke:12,stim:10,pulse:15,frag:10,flash:12,mine:15,emp:16,grav:14,harpoon:13,phase:14,holo:12,portal:10,dash:3.5,rocket:6,esmoke:15};
const cd={};for(const k in CD)cd[k]=0;
P.ammo=WEAP.map(w=>w.energy?0:w.mag);P.heat=WEAP.map(()=>0);P.overheat=WEAP.map(()=>false);P.heatT=WEAP.map(()=>-9);
const TITAN={state:'none',cls:0,autoT:0,core:0,p:[0,0,0],hp:3000,max:3000,fallY:0,mesh:null,beacon:null,rocketQ:0,rocketT:0,spin:0,susT:0};
const keys={};let mouseL=false,mouseR=false;

