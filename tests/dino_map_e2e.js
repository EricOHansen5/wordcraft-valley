// Dino Island: Home's tile, the map, sites that open, the way back, the save, and that nothing runs behind it.
const {launch,check,waitFor,merge}=require("./lib");
(async()=>{const t=check("dino map");
  const shots=process.env.SHOTS;
  for(const vp of [{width:1024,height:768},{width:768,height:1024}]){
    const {page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0}},home:true,viewport:vp,settle:300});
    const tag=vp.width+"x"+vp.height;
    t.ok(await E(()=>!!document.querySelector('.htile[data-game="dino"] .hnew')),tag+": Home has the Dino Island tile, NEW");
    await p.click('.htile[data-game="dino"]');
    t.ok(await waitFor(p,()=>Modes.top()==="dino"&&Dino.cur()==="map"),tag+": it opens on the map");
    await p.waitForTimeout(500);if(shots)await p.screenshot({path:shots+"/map-"+tag+".png"});
    t.ok(await E(()=>Dino.siteOpen(0)&&!Dino.siteOpen(1)&&!Dino.siteOpen(2)&&!Dino.siteOpen(3)),tag+": only the first site is open at the start");
    // tap the first site's land, then the third (locked)
    const box=await p.locator("#ovDino canvas").boundingBox(),at=vp.width>vp.height?[[.17,.65],[.5,.65]]:[[.28,.735],[.28,.45]];
    await p.mouse.click(box.x+at[1][0]*box.width,box.y+at[1][1]*box.height);
    t.ok(await E(()=>!document.querySelector(".dncards")),tag+": a locked site opens no digs");
    await p.mouse.click(box.x+at[0][0]*box.width,box.y+at[0][1]*box.height);
    t.ok(await waitFor(p,()=>document.querySelectorAll(".dncard").length===4),tag+": a tap on the site shows its four digs");
    t.ok(await E(()=>document.querySelector(".dncard.next").dataset.d==="trex"),tag+": T. rex is the one to do next");
    await p.waitForTimeout(350);if(shots)await p.screenshot({path:shots+"/site-"+tag+".png"});
    t.ok(await E(()=>{const r=document.querySelector(".dncards .in").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1;}),tag+": the digs fit the screen");
    await p.click('.dncard[data-d="trex"]');
    t.ok(await waitFor(p,()=>Dino.cur()==="dig"),tag+": Dig! opens the dig");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"),tag+": back goes to the map");
    await E(()=>{["trex","tri"].forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;});Dino.go("map");});
    t.ok(await E(()=>Dino.siteOpen(1)&&!Dino.siteOpen(2)),tag+": two built dinosaurs open the second site");
    await p.waitForTimeout(400);if(shots)await p.screenshot({path:shots+"/map2-"+tag+".png"});
    // the pages, an arrow each way between them
    const turn=q=>p.click(".dnturn."+q),n=()=>E(()=>DinoMap._S().page());
    t.ok(await n()===0&&await p.locator(".dnturn.r").isVisible()&&!await p.locator(".dnturn.l").isVisible(),tag+": the map starts on its first page, with one arrow");
    await turn("r");await p.waitForTimeout(600);t.ok(await n()===1&&await p.locator(".dnturn.l").isVisible()&&await p.locator(".dnturn.r").isVisible(),tag+": the arrow turns to the second page");
    await turn("r");await p.waitForTimeout(600);t.ok(await n()===2&&await p.locator(".dnturn.r").isVisible()&&await E(()=>!!DinoMap._S().at(10)&&!DinoMap._S().at(9)),tag+": and to the third");await turn("r");await p.waitForTimeout(600);t.ok(await n()===3&&!await p.locator(".dnturn.r").isVisible()&&await E(()=>!!DinoMap._S().at(15)&&!DinoMap._S().at(14)),tag+": and to the fourth and last");await turn("l");await p.waitForTimeout(600);await turn("l");await p.waitForTimeout(600);
    t.ok(await E(()=>document.querySelector(".dnturn.l").classList.contains("now")),tag+": and the way back to his next dig glows");if(shots)await p.screenshot({path:shots+"/page2-"+tag+".png"});
    const far=await E(()=>DinoMap._S().at(7)),bx=await p.locator("#ovDino canvas").boundingBox();await p.mouse.click(bx.x+far[0],bx.y+far[1]);t.ok(await E(()=>!document.querySelector(".dncards")),tag+": a site there is locked too");
    await turn("l");await p.waitForTimeout(600);t.ok(await n()===0,tag+": and back");
    t.ok(await E(()=>{const r=RADS();return r;function RADS(){const S=DinoMap._S(),f=document.querySelector(".dnmapfoot button").getBoundingClientRect(),a=[...document.querySelectorAll(".dnturn")].filter(x=>x.style.display!=="none").map(x=>x.getBoundingClientRect());return a.every(b=>b.width>=56&&b.right<=innerWidth&&b.top>=0&&b.bottom<f.top)&&[0,1,2,3,4].every(i=>S.at(i)[1]<f.top-60);}}),tag+": the arrow and the sites are clear of the buttons");
    await E(()=>{["steg","brachi","raptor","proto","para","styra","tylo","elasmo"].forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;});["tri","trex","anky","pachy","allo","diplo","theri","ovi","gorgo","strut","arche","ptera"].forEach(id=>{DinoS().dinos[id].built=true;});Dino.go("map");});
    t.ok(await n()===1&&await E(()=>DinoMap.next()==="mam"),tag+": when his next dig is on the second page, the map opens there");
    await E(()=>DinoMap._S().site(0));t.ok(await n()===0&&await E(()=>!!document.querySelector(".dncard[data-d=trex]")),tag+": opening a site turns to its page");await p.click(".dncards [data-x]");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Modes.top()==="home"),tag+": back from the map is Home");
    t.ok(await E(()=>!document.querySelector("#ovDino canvas")&&!!state.home.seen.dino),tag+": nothing is left drawing, and the tile is not NEW any more");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();
  }
  // the stars: three for each animal, read from the save; a site with all twelve turns gold once and sends a gold baby
  {const {page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0}},home:true,viewport:{width:1024,height:768},settle:300});
    await E(()=>{window._said=[];const say=Sound.speak;Sound.speak=function(x){_said.push(x);return say.apply(this,arguments);};Dino.open();const D=DinoS();["hell","morrison"].forEach((s,i)=>WCV.dinos.sites[i].dinos.forEach(id=>{const x=D.dinos[id];x.built=true;x.bones=DinoKit.dino(id).bones.slice();x.runs=1;x.book=id!=="tri"&&!i;}));D.tut.site_morrison=1;Dino.go("map");});
    t.ok(await E(()=>Dino.siteStars(0)===11&&Dino.siteStars(1)===8&&!Dino.gold(0)&&_said.some(x=>/win stars/.test(x))),"an old save has the stars it earned, and he is told about them");
    await E(()=>{_said.length=0;Dino.go("map");});t.ok(await E(()=>!_said.some(x=>/win stars/.test(x))),"once");
    await E(()=>DinoMap._S().site(0));t.ok(await E(()=>/Read/.test(document.querySelector('.dncard[data-d="tri"] .st').textContent)&&document.querySelectorAll(".dnthree").length===4&&document.querySelectorAll(".dnthree .on").length===11),"the card says what is left: read");
    await p.waitForTimeout(400);t.ok(await E(()=>[...document.querySelectorAll(".dnthree button")].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44;})),"its star buttons are big enough for a finger");
    await p.click('[data-star="run"][data-id="trex"]');t.ok(await waitFor(p,()=>Dino.cur()==="run"&&DinoRun._S().id==="trex"),"a star button goes to that dinosaur's run");await E(()=>{Dino.go("map");DinoMap._S().site(0);});
    await p.click('.dncard[data-d="tri"]');t.ok(await waitFor(p,()=>Dino.cur()==="book"&&!!document.querySelector("[data-read]:not([disabled])"),{timeout:15000}),"the card goes to its page");
    await p.click("[data-read]");t.ok(await E(()=>Dino.gold(0)&&document.querySelectorAll(".dnstar.gold .on").length===3&&/12 \/ 12/.test(document.querySelector(".dnstar").textContent)),"reading it wins the last star");
    await E(()=>{_said.length=0;Dino.go("map");});t.ok(await E(()=>DinoS().gold.hell===1&&_said.some(x=>/gold now/.test(x))&&document.querySelector('[data-go="park"]').classList.contains("now")),"the site turns gold, and the island button glows");
    await E(()=>{_said.length=0;Dino.go("park");});await p.waitForTimeout(700);t.ok(await E(()=>DinoS().gold.hell===2&&DinoPark._S().as.filter(a=>a.shiny&&a.x>DinoPark._S().cam&&a.x<DinoPark._S().cam+innerWidth).length===1&&_said.some(x=>/shiny gold baby/.test(x))),"a gold baby comes to his island");if(shots)await p.screenshot({path:shots+"/gold.png"});
    await E(()=>{_said.length=0;Dino.go("map");Dino.go("park");});await p.waitForTimeout(500);t.ok(await E(()=>DinoPark._S().as.filter(a=>a.shiny).length===1&&!_said.some(x=>/shiny gold baby/.test(x))),"it stays, and is not announced again");
    t.ok(await E(()=>{const s=WCV.dinos.sites;s[2].stars=8;const a=Dino.siteOpen(2);s[2].stars=9;const b=Dino.siteOpen(2);delete s[2].stars;return a&&!b;}),"a site can ask for stars at the one before");
    t.ok(!errs.length,"stars: no page errors "+errs.slice(0,3).join(" | "));await close();}
  // a save from before Dino Island, and a damaged one, both open
  for(const d of [undefined,null,{dinos:{trex:null},tut:3}]){
    const {errs,close,E}=await launch({seed:{dino:d},settle:0});
    t.ok(await E(()=>{Dino.open();return Dino.cur()==="map"&&Object.keys(DinoS().dinos).length===72&&Array.isArray(DinoS().dinos.trex.bones);})&&!errs.length,"a save with dino "+JSON.stringify(d)+" opens "+errs.join("|"));
    await close();}
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
