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
    const box=await p.locator("#ovDino canvas").boundingBox(),at=vp.width>vp.height?[[.18,.62],[.605,.62]]:[[.29,.71],[.3,.35]];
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
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Modes.top()==="home"),tag+": back from the map is Home");
    t.ok(await E(()=>!document.querySelector("#ovDino canvas")&&!!state.home.seen.dino),tag+": nothing is left drawing, and the tile is not NEW any more");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();
  }
  // a save from before Dino Island, and a damaged one, both open
  for(const d of [undefined,null,{dinos:{trex:null},tut:3}]){
    const {errs,close,E}=await launch({seed:{dino:d},settle:0});
    t.ok(await E(()=>{Dino.open();return Dino.cur()==="map"&&Object.keys(DinoS().dinos).length===20&&Array.isArray(DinoS().dinos.trex.bones);})&&!errs.length,"a save with dino "+JSON.stringify(d)+" opens "+errs.join("|"));
    await close();}
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
