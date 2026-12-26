// DINO RUN: a run as his dinosaur, with real taps and keys (the first tips, a jump, the power, a word gate got wrong and
// then right), then a bot plays whole runs as all eighty, careful and doing nothing, to show nothing can stop him; the
// finish (stars, gems, best score, buttons), portrait, and leaving it.
"use strict";
const {launch,check,waitFor}=require("./lib");
// plays a whole run in one go: style "good" jumps and uses the power, "idle" only answers the gates
function installBot(){window.__bot=(id,seed,style)=>{
  Dino.go("run",{id,seed});const R=DinoRun,I=R._in;let S=R._S(),T=0,lastX=0,still=0,most=0,rel=0;const dt=1/30;
  while(S&&!S.over&&!S.arr&&T<240){
    if(S.teach){if(S.teach==="jump")I.press();else I.power();I.release();}
    const g=R._gate();if(g&&g.ready)I.pick(g.i);
    if(style==="good"&&S.mode==="run"){for(const it of S.items){if(!it.on)continue;const d=it.x-S.x;
        if((it.k==="log"||it.k==="rock")&&d>0&&d<S.v*.34+20&&S.on){I.press();rel=T+.18;}
        if(it.k==="pob"&&d>0&&d<S.pw.reach*.9)I.power();
        if(it.k==="river"&&!it.pond&&d>0&&d<20&&S.on){I.press();rel=T+.3;if(it.wide)I.power();}}
      if(rel&&T>rel){I.release();rel=0;}}
    R._skip(dt);T+=dt;if(S.x-lastX>2||S.mode!=="run"){still=0;lastX=S.x;}else{still+=dt;most=Math.max(most,still);}}
  return{T,done:!!S.arr,still:most,words:S.words,gates:S.gx.length,food:S.food,all:S.foodAll,eggs:S.eggs,bumps:S.bumps,smash:S.smash};};}
(async()=>{const t=check("dino run");
  const {page:p,errs,close}=await launch({seed:{gems:50,settings:{goal:0}},viewport:{width:1024,height:768},home:true});
  const st=f=>p.evaluate(f);
  await p.evaluate(installBot);
  await st(()=>{["trex","tri"].forEach(i=>{DinoS().dinos[i].built=true;});Dino.open();Dino.go("run",{id:"trex",seed:5});});
  t.ok(await waitFor(p,()=>DinoRun._S()&&DinoRun._S().x>100),"the run starts by itself");
  t.ok(await waitFor(p,()=>DinoRun._S().teach==="jump"&&!!document.querySelector(".dnrtap"),{timeout:15000}),"first time: it stops at the log and a finger shows the tap");
  const x0=await st(()=>DinoRun._S().x);await p.waitForTimeout(900);
  t.ok(await st(()=>DinoRun._S().x)-x0<30,"and waits for him");
  await p.touchscreen.tap(400,420);
  t.ok(await waitFor(p,()=>DinoRun._S().y>60),"a tap jumps");
  t.ok(await waitFor(p,()=>DinoRun._S().teach==="power",{timeout:15000})&&await st(()=>DinoRun._S().bumps===0),"that jump clears the log, and then the power is shown");
  {const r=await p.evaluate(()=>{const b=document.querySelector(".dnrpow").getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2];});await p.touchscreen.tap(r[0],r[1]);}
  t.ok(await waitFor(p,()=>DinoRun._S().smash===1)&&await st(()=>DinoS().tut.run===1),"the big button uses the power: the way is clear, the tips are done");
  t.ok(await st(()=>document.querySelector(".dnrpow span").textContent)==="roar","the button has the power's word");
  t.ok(await waitFor(p,()=>{const g=DinoRun._gate();return g&&g.ready;},{timeout:25000}),"a word gate");
  const g=await st(()=>Object.assign(DinoRun._gate(),{ans2:document.querySelector(".dnrun").dataset.ans,pic:!!document.querySelector(".dnrbub svg,.dnrbub img"),gems:state.gems,wr:state.wordsRead}));
  t.ok(g.opts.length===3&&g.ans===g.ans2&&g.opts.includes(g.ans)&&new Set(g.opts).size===g.opts.length&&g.pic,"a picture and three words that differ, at the very first gate: "+g.opts.join(" / "));
  const gx=await st(()=>DinoRun._S().x);await p.waitForTimeout(1500);t.ok(Math.abs(await st(()=>DinoRun._S().x)-gx)<20,"it waits as long as he needs");
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+"/gate_wide.png"});
  const bad=g.opts.findIndex(o=>o!==g.ans);let q=await p.evaluate(i=>DinoRun._tap(i),bad);await p.touchscreen.tap(q.x,q.y);
  t.ok(await waitFor(p,()=>{const g=DinoRun._gate();return g&&g.miss===1&&g.ready;}),"a wrong banner bounces him back and he can go again");
  q=await p.evaluate(i=>DinoRun._tap(i),g.i);await p.touchscreen.tap(q.x,q.y);
  t.ok(await waitFor(p,()=>DinoRun._S().words===1&&DinoRun._S().boost>0),"the right one: he bursts through and is fast");
  t.ok(await p.evaluate(a=>state.wordsRead===a.wr+1&&state.gems===a.gems&&DinoRun._S().first===0,g),"the word counts as read, no gem on a second try");
  // keys
  await waitFor(p,()=>{const g=DinoRun._gate();return g&&g.ready;},{timeout:40000});
  const k=await st(()=>DinoRun._gate());if(k){await p.keyboard.press(String(k.i+1));}
  t.ok(k&&await waitFor(p,()=>DinoRun._S().first===1),"keys work at a gate");
  t.ok(await st(()=>state.gems)===g.gems+1,"right first time is a gem");
  await waitFor(p,()=>DinoRun._S().on&&DinoRun._S().mode==="run");await p.keyboard.press(" ");t.ok(await waitFor(p,()=>!DinoRun._S().on),"space jumps");
  // a gate cannot be passed by without answering
  const held=await st(()=>{DinoRun._S();for(let i=0;i<4000&&!(DinoRun._gate()&&DinoRun._gate().ready);i++)DinoRun._skip(.03);const S=DinoRun._S(),a=S.x;DinoRun._in.press();DinoRun._skip(30);return Math.abs(S.x-a);});
  t.ok(held<20,"thirty seconds at a gate and it is still waiting");
  // a power still cooling down when the power tip comes must not leave him stuck
  t.ok(await st(()=>{DinoS().tut.run=0;Dino.go("run",{id:"anky",seed:5});const R=DinoRun,S=R._S();let used=false;
    for(let i=0;i<3000&&S.teach!=="power";i++){if(S.teach==="jump"){R._in.press();R._in.release();}
      const o=S.items.find(i=>i.k==="pob");if(o&&!used&&o.x-S.x<500)used=R._in.power();R._skip(1/60);}
    const at=S.teach;R._in.power();R._skip(1);DinoS().tut.run=1;return used&&at==="power"&&!S.teach&&S.v>50;}),"an early power does not leave the power tip stuck");
  // a miss sounds out the word in the picture; the voice never says it before he has tried
  const heard=await p.evaluate(async()=>{const R=DinoRun;Dino.go("run",{id:"trex",seed:8});const log=[],o1=Sound.say,o2=DinoKit.sayWord;Sound.say=k=>{log.push(k);return Promise.resolve();};DinoKit.sayWord=w=>{log.push("word:"+w);return Promise.resolve();};
    for(let i=0;i<4000&&!(R._gate()&&R._gate().ready);i++)R._skip(.03);const g=R._gate(),before=log.slice();document.querySelector(".dnrbub").dispatchEvent(new Event("pointerdown"));const tap=log.length===before.length;
    const bad=g.opts.findIndex(x=>x!==g.ans);R._in.pick(bad);R._skip(.5);await new Promise(r=>setTimeout(r,80));const x=DinoKit.wordObj(g.ans);Sound.say=o1;DinoKit.sayWord=o2;
    return{before,tap,log,bad:g.opts[bad],ans:g.ans,p:x&&x.p.map(s=>"sound:"+s)};});
  t.ok(!heard.before.includes("word:"+heard.ans)&&!heard.before.some(k=>k.startsWith("word:"))&&heard.tap,"the voice does not give the word away");
  t.ok(heard.p&&JSON.stringify(heard.log)===JSON.stringify(["word:"+heard.bad].concat(heard.p)),"a miss says the word he hit, then sounds out the right one: "+heard.log.join(" "));
  // the words on the banners: real choices, never two that fit the picture, at every level
  const two=await st(()=>{const out=[],pairs=[["jet","plane"],["puppy","dog"],["bunny","rabbit"],["pot","teapot"],["corn","popcorn"],["mouse","mice"],["cup","mug"],["lamb","sheep"]];
    for(const tier of [1,3,6,9,12]){state.settings.tierOverride=tier;for(let n=0;n<40;n++){const q=DinoRun._question(n%5,"tri",3,[]);
      if(new Set(q.opts).size!==3||!q.pic||q.opts.filter(o=>o===q.ans).length!==1||pairs.some(a=>a.includes(q.ans)&&q.opts.some(o=>o!==q.ans&&a.includes(o))))out.push(tier+":"+q.opts.join("/"));}}
    for(const a of pairs)if(!DinoRun._near(a[0],a[1])||!DinoRun._near(a[1],a[0]))out.push("near "+a);state.settings.tierOverride=null;return out;});
  t.ok(!two.length,"three different words and one right answer at every level "+two.slice(0,5).join(", "));
  // a damaged paint, and leaving at the water before the stars
  t.ok(await st(()=>{DinoS().dinos.trex.paint={c:"z"};const r=__bot("trex",11,"good"),g=state.gems;Dino.go("map");const a=state.gems;Dino.go("map");return r.done&&a===g+3&&state.gems===a;}),"leaving before the stars still pays the three gems, once");
  // every dinosaur, whole runs
  await st(()=>WCV.dinos.list.forEach(d=>{DinoS().dinos[d.id].built=true;}));
  for(const id of await st(()=>WCV.dinos.list.map(d=>d.id))){
    const a=await p.evaluate(i=>__bot(i,11,"good"),id),b=await p.evaluate(i=>__bot(i,23,"idle"),id);
    t.ok(a.done&&b.done&&a.still<1.5&&b.still<1.5&&a.words===a.gates&&b.words===b.gates&&a.T>55&&b.T<125,`${id}: whole runs (${a.T.toFixed(0)} s, ${b.T.toFixed(0)} s doing nothing), never stuck, food ${a.food}/${a.all}, eggs ${a.eggs}, bumps ${a.bumps}/${b.bumps}`);
  }
  // the sea: swimmers swim where a tap is a stroke that can be made again and again; a flyer flaps the same way over the shore
  const swim=await st(()=>["tylo","ptera","trex"].map(id=>{Dino.go("run",{id,seed:5});const R=DinoRun,S=R._S();DinoS().tut.run=1;S.teach=null;for(let i=0;i<30;i++)R._skip(1/60);const y=[];for(let n=0;n<3;n++){R._in.press();R._skip(.12);R._in.release();R._skip(.1);y.push(S.y);}return{sea:!!S.sea,up:y[2]>y[0]+20,wet:S.items.some(i=>i.k==="mud"||i.k==="river")};}));
  t.ok(await st(()=>["woolly","rhino","clion","steppe"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.pup+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="true 19 yukon boulder,true 19 yukon boulder,true 19 yukon wide,true 19 yukon boulder","the four of the Frozen North run in its snow, and find lost babies");
  t.ok(await st(()=>["leael","austro","mutta","koola"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.look+" "+S.world;}).join())==="20 polar,20 polar,20 polar,20 polar","the four of the Polar Night run in its dark forest");
  t.ok(await st(()=>["paki","ambulo","doru","basilo"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.pup+" "+S.sea+" "+S.look+" "+S.world;}).join())==="true false 11 sahara,true false 11 sahara,true true 17 whale,true true 17 whale","the first two whales run by the river and the last two swim in the sea, and all four find lost babies");
  // mammals lay no eggs: what they find on the way is a lost baby, and the ground is the tar pits; so does an amphibian from before the dinosaurs, while Dimetrodon laid eggs
  t.ok(await st(()=>["ichthy","plesi","dimor","sceli"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return !!S.sea+" "+S.look+" "+S.world;}).join())==="true 17 lyme,true 17 lyme,false 18 isle,false 18 isle","two of the Jurassic Coast swim in its sea, and two go over the islands");
  t.ok(await st(()=>["maia","oro","trood","eini"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return !!S.sea+" "+S.look+" "+S.world;}).join())==="false 16 eggmt,false 16 eggmt,false 16 eggmt,false 16 eggmt","the four of Egg Mountain run past its nests");
  t.ok(await st(()=>["boa","carbo","kelen","parac"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="false 15 cerre boulder,false 15 cerre boulder,false 15 cerre reeds,false 15 cerre vines","the four of Snake Swamp run in its jungle; Titanoboa squeezes the boulders");
  t.ok(await st(()=>["coelo","posto","desma","drepa"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="false 14 ghost reeds,false 14 ghost rival,false 14 ghost boulder,false 14 ghost wide","the four of Ghost Ranch run on its red mud; Drepanosaurus swings over the wide gaps");
  t.ok(await st(()=>["arthro","megan","pulmo","hylo"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="false 13 joggins boulder,false 13 joggins wide,false 13 joggins vines,false 13 joggins reeds","the four of the Bug Forest run on land in their own forest; the scorpion snips vines");
  t.ok(await st(()=>["anoma","trilo","opab","hallu"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="true 12 burgess vines,true 12 burgess boulder,true 12 burgess vines,true 12 burgess rival","the four of the Strange Sea swim in their own sea; the trilobite rolls through boulders");
  t.ok(await st(()=>["dunk","titan"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="true 8 ohio boulder,true 8 ohio vines","the first big fish swim in their own sea; one crunches shells, one gulps shrimp");
  t.ok(await st(()=>["micro","psit"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="false 9 china wide,false 9 china boulder","the feathered ones run in their own cool forest; one glides, one crunches giant cones");
  t.ok(await st(()=>["argen","carno"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="false 10 patag boulder,false 10 patag reeds","the giants run on their own warm plain; the biggest stomps the boulders");
  t.ok(await st(()=>["spino","sarco","niger","ouran"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.sea+" "+S.look+" "+S.world+" "+S.pw.ob;}).join())==="false 11 sahara wide,false 11 sahara boulder,false 11 sahara vines,false 11 sahara reeds","the four of the river run on its bank");
  t.ok(await st(()=>{const go=use=>{Dino.go("run",{id:"spino",seed:5});const S=DinoRun._S();let r=null;for(let i=0;i<4000&&!r;i++){DinoRun._skip(.03);r=S.items.find(i=>i.wide&&i.x-S.x<40&&i.x>S.x);}if(!r)return null;const t0=S.t,f0=S.food;if(use)document.querySelector(".dnrpow").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerId:1}));while(S.x<r.x+r.w+60&&S.t-t0<12)DinoRun._skip(.03);return{t:S.t-t0,f:S.food-f0};},a=go(0),b=go(1);return a&&b&&b.t<a.t*.8&&a.f>=4&&b.f>=4;}),"Spinosaurus swims the wide river and eats its fish; the swim move is faster");
  t.ok(await st(()=>["mam","trex","boom","dime"].map(id=>{Dino.go("run",{id,seed:5});const S=DinoRun._S();return S.pup+" "+S.look+" "+S.world;}).join())==="true 6 tar,false 0 hell,true 7 pond,false 7 pond","a mammoth runs by the tar pits and finds babies, not eggs; so does Diplocaulus by the ponds");
  t.ok(swim[0].sea&&swim[0].up&&!swim[0].wet,"Tylosaurus swims: each tap takes it higher, no mud or river in the sea");t.ok(!swim[1].sea&&swim[1].up&&!swim[2].sea,"Pteranodon flaps up over the shore; T. rex runs on land");
  // the finish
  const f0=await st(()=>({gems:state.gems,runs:DinoS().dinos.tri.runs}));await st(()=>__bot("tri",11,"good"));
  t.ok(await waitFor(p,".dnrend",{timeout:8000}),"the water, then the stars");await p.waitForTimeout(600);
  t.ok(await p.evaluate(a=>{const x=DinoS().dinos.tri,S=DinoRun._S();return x.runs===a.runs+1&&x.best>=S.score&&S.stars>=1&&document.querySelectorAll(".dnrst .on").length===S.stars;},f0),"at least one star, the run and best score saved");
  t.ok(await st(()=>[...document.querySelectorAll(".dnrend button")].every(b=>{const r=b.getBoundingClientRect();return r.height>=56&&r.width>=56&&r.right<=innerWidth&&r.left>=0;})),"three big buttons");
  await p.click('.dnrend [data-a="again"]');t.ok(await waitFor(p,()=>DinoRun._S()&&!DinoRun._S().over&&DinoRun._S().id==="tri"&&!document.querySelector(".dnrend")),"again runs again");
  // portrait: the banners are on the screen
  await p.setViewportSize({width:768,height:1024});
  await st(()=>{for(let i=0;i<4000&&!(DinoRun._gate()&&DinoRun._gate().ready);i++)DinoRun._skip(.03);});await p.waitForTimeout(900);
  t.ok(await st(()=>DinoRun._S().g.opts.every((_,i)=>{const q=DinoRun._tap(i);return q.x>100&&q.x<innerWidth-100&&q.y>120&&q.y<innerHeight-40;})),"portrait: every banner is on the screen");
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+"/gate_tall.png"});
  await p.click("#dnBack");t.ok(await st(()=>DinoRun._S()===null&&Dino.cur()==="map"),"back goes to the map and the run is gone");
  t.ok(await st(()=>DinoRun.voiceLines().every(x=>typeof x==="string"&&x)&&DinoRun.css.length>100),"exports its lines and styles");
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
