#!/usr/bin/env node
// Headless smoke run and helpers for Riftrun. Node built-ins and the installed Firefox (WebDriver BiDi) only. See README.md.
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),net=require('net'),path=require('path'),{pathToFileURL}=require('url');
const FIREFOX=process.env.FIREFOX||'/Applications/Firefox.app/Contents/MacOS/firefox';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// A free port each time, so agents running this at once don't collide.
const freePort=()=>new Promise((ok,no)=>{const s=net.createServer().on('error',no).listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p))})});

// Runs in the page before any game script. The clock and requestAnimationFrame are ours, so the real loop() only advances when stepped.
function preload(seed){return `()=>{
  let a=${seed}>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  let vt=1000,id=0,q=new Map();performance.now=()=>vt;
  window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>{q.delete(i)};
  const errs=[],note=m=>{if(errs.length<200)errs.push(String(m))};
  addEventListener('error',e=>{const t=e.target;note(t&&t!==window?'failed to load '+(t.src||t.href||t.tagName):e.message+' ('+String(e.filename).split('/').pop()+':'+e.lineno+')')},true);
  addEventListener('unhandledrejection',e=>note('unhandled rejection: '+(e.reason&&e.reason.message||e.reason)));
  const pump=()=>{const c=q;q=new Map();vt+=1000/60;for(const f of c.values())try{f(vt)}catch(e){note(e.message+' '+String(e.stack).split('\\n')[0].split('/').pop())}};
  window.smoke={errs,pump,
    god(){P.hp=P.maxHp;P.prot=1},
    // Plays sec seconds at 60 fps and stops early if the match leaves 'play'. Draws every 30th frame and the last: drawing all of them is slow.
    step(sec,god,each){const draw=window.render,n=Math.max(1,Math.round(sec*60));let i=0;
      try{for(;i<n&&state==='play';i++){if(god)smoke.god();window.render=i%30===29||i===n-1?draw:()=>{};pump();if(each)each()}}finally{window.render=draw}
      return i/60},
    key(code,up){dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true}))},
    tap(code){smoke.key(code);smoke.key(code,true)},
  };
}`}

// opts: root (game folder), seed, width, height
async function launch(opts={}){
  const root=path.resolve(opts.root||path.join(__dirname,'..')),seed=opts.seed??1,width=opts.width||1280,height=opts.height||800;
  if(!fs.existsSync(FIREFOX))throw new Error('Firefox not found at '+FIREFOX+' (set FIREFOX=/path/to/firefox)');
  const port=await freePort(),prof=fs.mkdtempSync(path.join(os.tmpdir(),'riftrun-smoke-'));
  const ff=spawn(FIREFOX,['--headless','--no-remote','--profile',prof,'--remote-debugging-port',String(port)],{stdio:'ignore'});
  let dead=false,ws=null,spawnErr=null;ff.on('error',e=>{spawnErr=e;dead=true});
  const exited=new Promise(r=>ff.on('exit',()=>{dead=true;r()}));
  const cleanup=()=>{if(!dead)ff.kill();try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:3})}catch(e){}};
  const onSignal=()=>{cleanup();process.exit(130)};
  process.on('exit',cleanup);process.once('SIGINT',onSignal);process.once('SIGTERM',onSignal);
  const close=async()=>{if(ws&&!dead)try{await send('browser.close',{},5000)}catch(e){}if(!dead)ff.kill();await Promise.race([exited,sleep(5000)]);cleanup();
    process.off('exit',cleanup);process.off('SIGINT',onSignal);process.off('SIGTERM',onSignal)};

  let id=0;const wait=new Map(),logs=[];
  const send=(method,params={},ms=300000)=>new Promise((ok,no)=>{const n=++id,t=setTimeout(()=>{wait.delete(n);no(new Error(method+' timed out'))},ms);
    wait.set(n,{ok:v=>{clearTimeout(t);ok(v)},no:e=>{clearTimeout(t);no(e)}});ws.send(JSON.stringify({id:n,method,params}))});
  try{
    for(let i=0;i<120&&!ws&&!dead;i++){await sleep(250);try{const s=new WebSocket(`ws://127.0.0.1:${port}/session`);await new Promise((ok,no)=>{s.onopen=ok;s.onerror=no});ws=s}catch(e){}}
    if(!ws)throw new Error('could not reach Firefox over WebDriver BiDi'+(spawnErr?': '+spawnErr.message:''));
    ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait.has(d.id)){const w=wait.get(d.id);wait.delete(d.id);d.type==='error'?w.no(new Error(d.error+': '+d.message)):w.ok(d.result)}
      else if(d.method==='log.entryAdded')logs.push(d.params)};
    ws.onclose=()=>{for(const w of wait.values())w.no(new Error('Firefox closed the connection'));wait.clear()};
    await send('session.new',{capabilities:{}});await send('session.subscribe',{events:['log.entryAdded']});
    const context=(await send('browsingContext.create',{type:'tab'})).context;
    await send('browsingContext.setViewport',{context,viewport:{width,height}});
    await send('script.addPreloadScript',{functionDeclaration:preload(seed)});

    // body is a function body: `return` what you want back. It comes through JSON.
    const evaluate=async body=>{const r=await send('script.evaluate',{expression:`(async()=>JSON.stringify(await (async()=>{${body}\n})()))()`,target:{context},awaitPromise:true});
      if(r.type==='exception')throw new Error(r.exceptionDetails.text+'\n  in: '+body.slice(0,200));return r.result.type==='string'?JSON.parse(r.result.value):undefined};

    // Every distinct error since launch (or the last clearErrors), from the page and the console.
    let seen=[];
    const errors=async()=>{const page=await evaluate('const e=window.smoke?smoke.errs.splice(0):[];return e').catch(()=>[]);
      for(const m of [...page,...logs.splice(0).filter(l=>l.level==='error').map(l=>l.text)]){const s=String(m).trim();
        // the same throw can arrive from both sources, with and without "Error: " and a location
        const k=s.replace(/^(unhandled rejection: |uncaught exception: )?(\w*Error: )?/,'').replace(/ \S*(\.js)?:\d+(:\d+)?\)?$/,'');if(!seen.some(x=>x.k===k))seen.push({k,s})}
      return seen.map(x=>x.s)};
    const clearErrors=async()=>{await errors();seen=[]};

    // Fresh page load. The save (localStorage) starts empty because the profile is new.
    const load=async()=>{await send('browsingContext.navigate',{context,url:pathToFileURL(path.join(root,'index.html')).href,wait:'complete'});
      for(let i=0;i<80;i++){if(await evaluate('return !!window.__rr'))return;await sleep(250)}
      throw new Error('the game did not boot:\n  '+((await errors()).join('\n  ')||'no errors reported'))};

    const step=(sec,{god=false}={})=>evaluate(`return smoke.step(${+sec},${!!god})`);
    const quit=()=>evaluate(`if(state==='play')pause();if(state==='pause')quitMatch();return state`);
    // Starts a match the way the Play button does, minus pointer lock and the power draft.
    const startMode=async mode=>{await quit();return evaluate(`const i=MODES.findIndex(m=>m.id===${JSON.stringify(mode)});if(i<0)throw new Error('no mode '+${JSON.stringify(mode)});
      S.mode=i;S.draft=0;DAILY_RUN=null;fitMap(true);startMatch();state='starting';noLock=true;resumeGame();return {mode:modeOf().id,map:MAPS[curMap][0],bots:bots.length}`)};
    // room: index into RD.seq, or 'fight' | 'market' | 'boss'
    const startRoom=async room=>{await startMode('descent');return evaluate(`const r=${JSON.stringify(room)},i=typeof r==='number'?r:RD.seq.findIndex(s=>s.k===r);
      if(!RD.seq[i])throw new Error('no room '+r);if(i)rdRoom(i);smoke.step(.1,true);return {room:i,kind:RD.seq[i].k,map:MAPS[curMap][0]}`)};
    const shot=async(name,dir)=>{fs.mkdirSync(dir,{recursive:true});await evaluate(`if(state==='play')render();return 1`);
      const r=await send('browsingContext.captureScreenshot',{context}),file=path.resolve(dir,name.endsWith('.png')?name:name+'.png');fs.writeFileSync(file,Buffer.from(r.data,'base64'));return file};

    await load();
    return {root,seed,load,eval:evaluate,step,startMode,startRoom,quit,shot,errors,clearErrors,close,send,context};
  }catch(e){await close();throw e}
}

/* ---------- the smoke run ---------- */
// One mode: play with the player firing, then end the match to reach the result screen.
async function smokeMode(h,mode,shots){
  const at=await h.startMode(mode);
  const r=await h.eval(`smoke.key('KeyW');mouseL=true;let t=smoke.step(2,true);smoke.key('KeyW',true);
    // T vs CT starts in a buy phase, so give every mode time to get past it
    t+=smoke.step(18,true);mouseL=false;return {t,state}`);
  if(shots)await h.shot('mode-'+mode,shots);
  if(r.state==='pause')throw new Error('the match paused itself');
  const end=await h.eval(`if(state==='play')endMatch();smoke.pump();return {state,head:$('resh').textContent}`);
  if(end.state!=='over')throw new Error('endMatch left state '+end.state);
  return `${at.map}, ${at.bots} bots at start, ${r.t.toFixed(0)}s played`;
}

// A whole Descent run, god mode on: kill what spawns, take the first choice in every panel, walk into a door. Visits every room.
async function smokeDescent(h,shots){
  await h.startMode('descent');
  const rooms=['hub'];let last='',same=0,at=0;
  for(let i=0;i<400;i++){
    const s=await h.eval(`if(state!=='play')return {state};
      if(P.endT>0){smoke.step(3,true)}
      else if(RD.offer&&RD.phase!=='doors'){smoke.step(.8,true);smoke.tap('Digit1');smoke.step(.1,true)}
      else if(RD.phase==='doors'){
        // rewards first. Then the biome's rooms: wing A, the market, wing B, the vault chest, the boss.
        const s=RD.seq[RD.room],go=to=>RD.doors.find(o=>o.kind==='go'&&o.to===to);
        let d=RD.doors.find(o=>o.kind!=='go'&&o.kind!=='weapon')||RD.doors.find(o=>o.kind!=='go');
        const chest=RD.ex&&s.k==='vault'&&!s.chest&&RD.ex.caches.find(c=>c.got==='chest');
        if(!d&&!chest){const b=RD.room-RD.room%RD_PER,N=rdBiomeNodes();
          const want=!N[1].done?1:!N[3].seen?3:!N[2].done?2:RD.keys||N[0].open&&!N[4].chest?4:5; // round the ring
          // breadth first over the doors, to the first step of the shortest way there
          const q=[[RD.room,null]],seen=new Set([RD.room]);
          while(q.length){const [n,first]=q.shift();if(n===b+want){d=go(first);break}for(const m of rdLinks(n))if(!seen.has(m)){seen.add(m);q.push([m,first??m])}}}
        // a door that just appeared under you only works once you have stepped away from it
        if(d&&!d.armed){const [x,z]=rdRoomNow().start;P.p=[x,.06,z];P.v=[0,0,0];smoke.step(.1,true)}
        const at=chest||d;if(at){P.p=[at.x,chest?at.y:.06,at.z];P.v=[0,0,0]}smoke.step(.2,true)}
      else{mouseL=true;smoke.step(1.5,true);mouseL=false;for(const b of bots)if(b.rd&&b.alive)damageBot(b,1e6,'p',false,'Smoke');smoke.step(.3,true);
        // the Echo's last tenth and the Tyrant's blackout only fall to parries
        if(RD.boss&&(RD.boss.rd.duel||RD.boss.rd.dark)){smoke.step(4,true,()=>{RD.parryT=.2})}}
      return {state,room:RD.on?RD.room:-1,kind:RD.on&&RD.seq[RD.room].k,phase:RD.phase,wave:RD.wave,hp:RD.on&&RD.boss?Math.round(RD.boss.hp):0,map:MAPS[curMap][0]}`);
    if(s.state!=='play')break;
    if(at!==s.room){at=s.room;rooms.push(s.kind);if(shots)await h.shot(`descent-${rooms.length}-${s.kind}`,shots)}
    const k=JSON.stringify(s);same=k===last?same+1:0;last=k;
    if(same>=30)throw new Error('the run is stuck at '+k);
  }
  const end=await h.eval(`return {state,result:P.result,head:$('resh').textContent}`);
  if(shots)await h.shot('descent-end',shots);
  if(end.state!=='over'||end.result!=='win')throw new Error('the run did not finish as a win: '+JSON.stringify({...end,last}));
  return `${rooms.length} room visits (${rooms.join(', ')}): ${end.head}`;
}

async function main(argv){
  const opts={},usage='usage: node tools/smoke.js [--shots DIR] [--seed N] [--only MODE|run] [--root DIR]';
  for(let i=0;i<argv.length;i+=2){const k=argv[i].replace(/^--/,'');if(!['shots','seed','only','root'].includes(k)||argv[i+1]===undefined){console.log(usage);return 2}opts[k]=argv[i+1]}
  const seed=opts.seed===undefined?1:+opts.seed,h=await launch({root:opts.root,seed});let failed=0;
  console.log(`Riftrun smoke: ${h.root}, seed ${seed}`);
  const check=async(name,fn)=>{let note='',why=null;const t=Date.now();
    try{note=await fn()}catch(e){why=e.message}
    const errs=await h.errors();
    if(why||errs.length){failed++;console.log(`FAIL ${name}`);if(why)console.log('  '+why.replace(/\n/g,'\n  '));for(const e of errs.slice(0,8))console.log('  error: '+e);if(errs.length>8)console.log(`  and ${errs.length-8} more`);
      // start the next check from a clean page
      await h.clearErrors();await h.load()}
    else console.log(`ok   ${name}: ${note} (${((Date.now()-t)/1000).toFixed(1)}s)`)};
  try{
    await check('boot',async()=>'menu up');
    const modes=await h.eval('return MODES.map(m=>m.id)');
    if(opts.only&&opts.only!=='run'&&!modes.includes(opts.only))throw new Error(`--only takes run or one of: ${modes.join(', ')}`);
    for(const m of modes)if(!opts.only||opts.only===m)await check(m,()=>smokeMode(h,m,opts.shots));
    if(!opts.only||opts.only==='run')await check('descent run',()=>smokeDescent(h,opts.shots));
  }finally{await h.close()}
  console.log(failed?`${failed} failed`:'all passed');
  return failed?1:0;
}

module.exports={launch,smokeMode,smokeDescent};
if(require.main===module)main(process.argv.slice(2)).then(c=>{process.exitCode=c},e=>{console.error(e.message);process.exitCode=1});
