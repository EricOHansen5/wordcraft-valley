// Dino Island: the field guide (grid, page, X-ray, how big, when, where, the sentence and its secrets) and Fact or Fib?
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino field guide"),{page:p,errs,close}=await launch({seed:{gems:50,settings:{goal:0}},home:true,settle:2500,viewport:{width:1024,height:768}});
  const S=f=>p.evaluate(f),PG=".dnbkpage:not(.dnbkleaf) ",near=(a,b,n)=>Math.abs(a-b)<=n;
  await S(()=>{["trex","tri","diplo"].forEach(k=>{DinoS().dinos[k].built=true;});const say=Sound.speak;Sound.speak=function(x){window._said=x;return say.apply(this,arguments);};Dino.open();Dino.go("book");});
  // ---- the grid ----
  t.ok(await waitFor(p,()=>document.querySelectorAll(".dnbkcard").length===68),"the grid shows all sixty eight");
  t.ok(await S(()=>document.querySelectorAll(".dnbkcard.dark").length===65&&!/Anky/.test(document.querySelector(".dnbkcards").textContent)),"the ones he has not built are dark, with no name");
  t.ok(await S(()=>[...document.querySelectorAll(".dnbkcard")].every(b=>b.getBoundingClientRect().height>=56)),"cards are big enough to tap");
  await p.click('.dnbkcard[data-d="anky"]');
  t.ok(await waitFor(p,".dnbkwho [data-dig]"),"a dark card offers its dig");await p.click(".dnbkwho [data-x]");
  await p.click('.dnbkcard[data-d="raptor"]');
  t.ok(await S(()=>!document.querySelector(".dnbkwho [data-dig]")),"a dinosaur of a closed site offers no dig");t.ok(await S(()=>window._said===WCV.dinos.lines.site_locked),"and it says how the site opens");await p.click(".dnbkwho [data-x]");
  await p.click('.dnbkcard[data-d="trex"]');
  t.ok(await waitFor(p,()=>{const s=DinoBook._S();return s.view==="page"&&s.id==="trex"&&s.inT>1.4;}),"his own card opens its page, and it walks in");
  t.ok(await S(()=>[...document.querySelectorAll(".dnbkpage button")].every(b=>{const r=b.getBoundingClientRect();return r.width>=55&&r.height>=55&&r.right<=innerWidth&&r.bottom<=innerHeight;})),"every button is 56 px and on the screen");
  const cv=await p.locator(PG+"canvas").boundingBox(),cx=cv.x+cv.width/2,cy=cv.y+cv.height*.55;
  await p.mouse.click(cx,cy);
  t.ok(await S(()=>(DinoBook._S().act||{}).pose==="roar"),"a tap on it: roar");
  // ---- the name in parts: a wrong part changes nothing, the right order finishes it ----
  await p.click(PG+'[data-s="2"]');t.ok(await S(()=>DinoBook._S().syl===0),"a part out of order just says itself");
  for(let i=0;i<6;i++)await p.click(PG+`[data-s="${i}"]`,{force:true});
  t.ok(await S(()=>document.querySelectorAll(".dnbksyl .did").length===6),"the parts tapped in order light up");
  // ---- X-ray ----
  await p.click(PG+'[data-m="xray"]');await p.mouse.move(cx-200,cy);await p.mouse.down();const a0=await S(()=>DinoBook._S().scan);await p.mouse.move(cx+100,cy,{steps:8});await p.mouse.up();
  t.ok(near(await S(()=>DinoBook._S().scan)-a0,300,40),"the X-ray window follows his finger");
  for(const w of["leg","rib","jaw","tail","skull"]){
    const b=await p.evaluate(w=>DinoBook._S().boneAt(w),w);await p.mouse.click(cv.x+b.x,cv.y+b.y);
    t.ok(await waitFor(p,w=>DinoBook._S().found.indexOf(w)>=0&&(document.querySelector(".dnbkword")||{}).textContent===w,{arg:w,timeout:2000}),"tapping the "+w+" pops its word up");}
  // ---- how big ----
  await p.click(PG+'[data-m="size"]');t.ok(await waitFor(p,()=>DinoBook._S().kids===4,{timeout:7000}),"T. rex is four kids tall");
  // ---- when ----
  await p.click(PG+'[data-m="time"]');const at=async T=>cv.x+await p.evaluate(T=>DinoBook._S().trackX(T),T),ty=cv.y+cv.height*.86;
  const drag=async(a,b)=>{await p.mouse.move(await at(a),ty);await p.mouse.down();await p.mouse.move(await at(b),ty,{steps:12});await p.mouse.up();};
  await drag(250,360);t.ok(await waitFor(p,()=>Math.abs(DinoBook._S().T-360)<3&&DinoBook._S().era==="devo"),"the time machine goes back to the first big fish");
  await drag(360,275);t.ok(await waitFor(p,()=>Math.abs(DinoBook._S().T-275)<3&&DinoBook._S().era==="perm"),"the time machine goes back to before the dinosaurs");
  await drag(275,170);t.ok(await waitFor(p,()=>Math.abs(DinoBook._S().T-170)<3&&DinoBook._S().era==="jura"),"the time machine goes to the Jurassic");
  await drag(170,72);t.ok(await waitFor(p,()=>DinoBook._S().won),"let go near its own time: found it");
  await drag(68,65);t.ok(await waitFor(p,()=>DinoBook._S().era==="rock"),"then the space rock");
  await drag(65,0);t.ok(await waitFor(p,()=>DinoBook._S().era==="now"),"and on to now");
  // ---- where ----
  await p.click(PG+'[data-m="place"]');await p.mouse.click(cx,cy);t.ok(await waitFor(p,()=>DinoBook._S().zoom===1),"the map flies down to the dig");
  // ---- the sentence and the secrets ----
  await p.click(PG+'[data-k="0"]');t.ok(await S(()=>!(DinoS().dinos.trex.sec||[]).length),"the secrets stay shut until he has read it");
  const g0=await S(()=>[state.gems,state.wordsRead]);await waitFor(p,PG+"[data-read]:not([disabled])");await p.click(PG+"[data-read]");
  t.ok(await S(()=>DinoS().dinos.trex.book)&&await S(()=>state.gems)===g0[0]+2&&await S(()=>state.wordsRead)===g0[1]+1,"I read it! pays 2 gems and counts, once");
  for(let i=0;i<3;i++)await p.click(PG+`[data-k="${i}"]`,{force:true});
  t.ok(await S(()=>DinoS().dinos.trex.sec.length===3&&!document.querySelector(".dnbkpage:not(.dnbkleaf) [data-read]")),"the three secrets open");
  // ---- pages turn: a swipe, an arrow; only his own ----
  await p.click(PG+'[data-m="live"]');await p.mouse.move(cx+200,cy);await p.mouse.down();await p.mouse.move(cx-150,cy,{steps:8});await p.mouse.up();
  t.ok(await waitFor(p,()=>DinoBook._S().id==="tri"),"a swipe turns to the next one he has");await waitFor(p,()=>!document.querySelector(".dnbkleaf"));
  await p.keyboard.press("ArrowRight");t.ok(await waitFor(p,()=>DinoBook._S().id==="diplo"),"an arrow key too");await waitFor(p,()=>!document.querySelector(".dnbkleaf"));
  await p.click(PG+"[data-grid]");t.ok(await S(()=>DinoBook._S().view==="grid"&&/\u2B50/.test(document.querySelector('.dnbkcard[data-d="trex"]').textContent)),"back to the grid, with a star on the page he read");
  await S(()=>{delete DinoS().tut.book_read;Dino.go("book",{id:"tri"});});await p.click(PG+"[data-grid]");await p.waitForTimeout(1700);
  t.ok(await S(()=>!DinoS().tut.book_read),"back at the grid it does not ask him to read a page that is gone");
  // ---- Fact or Fib? ----
  await S(()=>{DinoS().tut.fibhi=1;Dino.go("fib");});
  t.ok(await S(()=>{const c=DinoBook._S().cards;return c.length===6&&new Set(c.map(x=>x.id)).size===6&&c.filter(x=>x.ok).length>=2&&c.filter(x=>!x.ok).length>=2;}),"six different cards, both kinds");
  t.ok(await S(()=>{const b=Dino.built(),all=WCV.dinos.fibs.filter(f=>b.indexOf(f.dino)>=0).length;return DinoBook._S().cards.filter(f=>b.indexOf(f.dino)>=0).length>=Math.min(3,all);}),"his own dinosaurs come first");
  const g1=await S(()=>state.gems),f=await S(()=>{const q=DinoBook._S().pos(),r=document.querySelector(".dnfb canvas").getBoundingClientRect();return{x:r.left+q.cx,y:r.top+q.cy,w:q.W};});
  await waitFor(p,()=>DinoBook._S().phase==="wait");await p.mouse.move(f.x,f.y);await p.mouse.down();await p.mouse.move(f.x+f.w*.08,f.y,{steps:4});await p.waitForTimeout(200);await p.mouse.up();
  t.ok(await S(()=>DinoBook._S().phase==="wait"&&!DinoBook._S().log.length),"a small nudge is not an answer: the card slides back");
  for(let i=0;i<6;i++){
    await waitFor(p,i=>DinoBook._S().round===i&&DinoBook._S().phase==="wait",{arg:i,timeout:9000});const ok=await S(()=>DinoBook._S().cards[DinoBook._S().round].ok),want=i===1?!ok:ok;
    if(i<3){await p.mouse.move(f.x,f.y);await p.mouse.down();await p.mouse.move(f.x+(want?1:-1)*f.w*.22,f.y-20,{steps:4});await p.mouse.up();}
    else if(i<5)await p.click(".dnfbbtn."+(want?"fact":"fib"));else{await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",repeat:true})));t.ok(await S(()=>DinoBook._S().phase==="wait"),"a key held down from the last card answers nothing");await p.keyboard.press(want?"ArrowRight":"ArrowLeft");}
    t.ok(await waitFor(p,()=>DinoBook._S().phase==="why",{timeout:6000})&&await p.evaluate(i=>DinoBook._S().log[i].ok===(i!==1),i),`card ${i+1}: ${i===1?"a wrong throw comes back out and goes on":"right"} (${i<3?"thrown":i<5?"button":"arrow key"})`);
    await p.waitForTimeout(200);await p.evaluate(()=>{const s=DinoBook._S();if(s.phase==="why")s.next();});}
  t.ok(await waitFor(p,".dnfbend svg")&&await S(()=>DinoBook._S().right===5&&/6\s*new facts/.test(document.querySelector(".dnfbend").textContent)),"the medal, and six new facts");
  t.ok(await S(()=>state.gems)===g1+3&&await S(()=>Object.keys(DinoS().fibs).length===6),"3 gems, and it remembers which he has seen");
  await p.click("[data-again]");t.ok(await S(()=>DinoBook._S().round===0&&DinoBook._S().cards.some(c=>!DinoS().fibs[c.id])),"play again deals new ones");
  await p.click("#dnBack");t.ok(await S(()=>DinoBook._S()===null),"leaving cleans up");
  // ---- portrait ----
  await p.setViewportSize({width:768,height:1024});await S(()=>Dino.go("book",{id:"diplo"}));await p.waitForTimeout(400);
  t.ok(await S(()=>[...document.querySelectorAll(".dnbkpage button")].every(b=>{const r=b.getBoundingClientRect();return r.width>=55&&r.height>=55&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;})),"portrait: every button fits");
  // ---- one from before the fish: X-ray of its pieces, a hand and crayons, and a time machine that goes back further ----
  await S(()=>{DinoS().dinos.opab.built=true;DinoS().dinos.dunk.built=true;Dino.go("book",{id:"opab"});});await waitFor(p,()=>DinoBook._S().id==="opab"&&DinoBook._S().boneAt);await p.waitForTimeout(600);
  await p.click(PG+'[data-m="xray"]');await p.waitForTimeout(400);const o2=await S(()=>{const r=document.querySelector(".dnbkpage:not(.dnbkleaf) canvas").getBoundingClientRect();return[r.left,r.top];});
  for(const w of["fan","flap","gill","claw","trunk"]){const b=await p.evaluate(w=>DinoBook._S().boneAt(w),w);await p.mouse.click(o2[0]+b.x,o2[1]+b.y);t.ok(await waitFor(p,w=>DinoBook._S().found.indexOf(w)>=0,{arg:w,timeout:2500}),"Opabinia, tapping the "+w);}
  await p.click(PG+'[data-m="size"]');t.ok(await waitFor(p,()=>DinoBook._S().kids===1,{timeout:5000}),"Opabinia is one crayon long");
  await p.click(PG+'[data-m="time"]');t.ok(await S(()=>{const S=DinoBook._S();return S.T>530&&S.trackX(540)<S.trackX(508)&&S.trackX(508)<S.trackX(400);}),"its time machine starts before the fish");
  await S(()=>{const S=DinoBook._S();S.moved=true;S.goal=S.T=508;});t.ok(await waitFor(p,()=>DinoBook._S().won&&DinoBook._S().era==="camb"),"and finds it in the Cambrian");
  await S(()=>Dino.go("book",{id:"dunk"}));await waitFor(p,()=>DinoBook._S().id==="dunk");await p.waitForTimeout(500);await p.click(PG+'[data-m="time"]');t.ok(await S(()=>DinoBook._S().T<=400),"the others still start at 400");
  // ---- two of the giant bugs were dug up far from the others: their own place and words ----
  await S(()=>{["megan","pulmo","hylo"].forEach(id=>{DinoS().dinos[id].built=true;});Dino.go("book",{id:"megan"});});await waitFor(p,()=>DinoBook._S().id==="megan");await p.waitForTimeout(500);
  await S(()=>{window.__heard=[];const say=DinoKit.say;window.__say=say;DinoKit.say=function(x){__heard.push(String(x));return say.apply(this,arguments);};});
  await p.click(PG+'[data-m="place"]');await p.waitForTimeout(500);await p.click(PG+"canvas");t.ok(await waitFor(p,()=>__heard.some(x=>/France/.test(x)),{timeout:5000}),"Meganeura was found in France");
  await S(()=>Dino.go("book",{id:"hylo"}));await waitFor(p,()=>DinoBook._S().id==="hylo");await p.waitForTimeout(500);await p.click(PG+'[data-m="place"]');await p.waitForTimeout(500);await p.click(PG+"canvas");t.ok(await waitFor(p,()=>__heard.some(x=>/Nova Scotia/.test(x)),{timeout:5000}),"and Hylonomus in Nova Scotia");
  await S(()=>{DinoKit.say=__say;});
  t.ok(await S(()=>DinoBook.css.length>500&&DinoBook.voiceLines.every(x=>typeof x==="string"&&x)),"css and voice lines are exported");
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
