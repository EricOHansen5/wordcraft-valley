// Ranger Radio (app/dino/radio.js), in the games hut: he reads a ranger's report aloud three times and races a signal that goes as
// fast as his own best time, then answers one question. A slow go costs nothing; a tap that is too quick to be reading is not counted.
"use strict";
const {launch,check,waitFor}=require("./lib");
const SHOTS=process.env.SHOTS;
(async()=>{const t=check("dino radio");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:12}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;});Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],R=WCV.radio,sites=WCV.dinos.sites,names=sites.map(s=>s.name.toLowerCase()).join(" ").split(" ");
        if(R.map(x=>x.site).sort().join()!==sites.map(s=>s.id).sort().join())out.push("not one for each island");
        R.forEach(x=>{const all=[x.t,...x.s,x.q,...x.a].join(" "),n=DinoRadio.count(x);
          Decode.check(all,x.l).forEach(w=>{if(!w.ok&&names.indexOf(w.w.toLowerCase())<0)out.push(x.site+" (level "+x.l+"): "+w.w+" needs "+w.t);});
          if(n<55||n>80)out.push(x.site+" words "+n);if(x.s.some(s=>s.split(" ").length>20)||/\d/.test(all)||/[^\x20-\x7e]/.test(all))out.push(x.site+" lines");
          if(x.a.length!==3||new Set(x.a).size!==3)out.push(x.site+" answers");if(sites.find(s=>s.id===x.site).dinos.indexOf(x.who)<0)out.push(x.site+" animal "+x.who);});
        if(R.filter(x=>x.l===8).length<5)out.push("too few at level 8");
        Object.keys(DinoRadio.LINES).forEach(k=>{const s=DinoRadio.LINES[k];if(/\d/.test(s)||s.split(" ").length>20)out.push("line "+s);});
        // what is offered: islands with an animal alive, and nothing above his level (but always the ones at level 8)
        const n=l=>{state.settings.tierOverride=l;return DinoRadio.list().map(x=>x.l);};if(n(3).some(l=>l!==8)||n(3).length!==R.filter(x=>x.l===8).length||n(9).some(l=>l>9)||n(12).length!==R.length)out.push("levels");
        const b=WCV.dinos.sites[0].dinos.map(id=>DinoS().dinos[id]);b.forEach(x=>{x.built=false;});if(DinoRadio.list().some(x=>x.site==="hell"))out.push("an island with no animal");b.forEach(x=>{x.built=true;});
        const bad=[undefined,5,"x",[],{r:5,log:7},{r:{hell:4,moon:{n:1}},log:[1,{s:"hell"},{s:"moon",w:[4]},{s:"hell",w:[50]}]},{r:{hell:{n:9,best:-4}}}].map(v=>{DinoS().radio=v;const s=DinoRadio.sv();return Object.keys(s.r).length+":"+s.log.length+":"+(s.r.hell?s.r.hell.n+","+s.r.hell.best:"");});
        DinoS().radio={};if(bad.join()!=="0:0:,0:0:,0:0:,0:0:,0:0:,0:1:,1:0:0,0")out.push("save "+bad.join());
        if(DinoRadio.report()!=="")out.push("report");return out;});
      t.ok(!r.length,"a report for each island, at its level, and broken saves open "+r.slice(0,6).join(" | "));
    }
    await E(()=>Dino.go("games"));await p.click('[data-g="radio"]');await waitFor(p,()=>Dino.cur()==="radio");
    t.ok(await E(()=>document.querySelectorAll(".drd-c").length===WCV.radio.length&&DinoS().tut.radio===1),tag+": every report to pick from");await p.waitForTimeout(250);
    if(SHOTS)await p.screenshot({path:SHOTS+"/radio_pick_"+vp.width+".png"});
    const keys=()=>E(()=>[...document.querySelectorAll(".drd-k [data-k]")].map(x=>x.dataset.k).join());
    const fits=()=>E(()=>{const o=document.querySelector(".drd");return o.scrollWidth<=o.clientWidth+1&&o.scrollHeight<=o.clientHeight+1&&[...document.querySelectorAll(".drd-k button")].every(x=>{const q=x.getBoundingClientRect();return q.height>=56&&q.bottom<=innerHeight+1&&q.left>=0&&q.right<=innerWidth+1;});});
    // the longest one fits without scrolling
    const long=await E(()=>WCV.radio.slice().sort((a,b)=>DinoRadio.count(b)-DinoRadio.count(a))[0].site);
    await p.click(`[data-r="${long}"]`);t.ok(await keys()==="start,hear"&&await fits(),tag+": the longest report and its buttons fit the screen");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>!!document.querySelector(".drd-c")),tag+": back goes to the reports");
    await p.click('[data-r="hell"]');
    const g0=await E(()=>[state.gems,state.wordsRead]);
    // too quick to be reading
    await p.click('[data-k="start"]');t.ok(await keys()==="done",tag+": the clock runs");await p.click('[data-k="done"]');
    t.ok(await keys()==="start,hear"&&await E(()=>DinoRadio._S().go===0&&!DinoRadio.sv().r.hell.best),tag+": a tap at once is not a reading, and is not counted");
    // put away in the middle
    await p.click('[data-k="start"]');await E(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));Object.defineProperty(document,"hidden",{value:false,configurable:true});document.dispatchEvent(new Event("visibilitychange"));});
    t.ok(await keys()==="start,hear"&&await E(()=>DinoRadio._S().go===0),tag+": put away in the middle, the go starts again");
    const go=async(ms,tap)=>{await p.click('[data-k="start"]');if(tap)await p.click('.drd-t b[data-s="ranger"]');await E(m=>DinoRadio._S()._back(m),ms);if(tap===2){await p.waitForTimeout(150);if(SHOTS)await p.screenshot({path:SHOTS+"/radio_read_"+vp.width+".png"});}await p.click('[data-k="done"]');};
    await go(60000,1);let b1=await E(()=>DinoRadio.sv().r.hell.best);
    t.ok(b1>=60000&&b1<64000&&await keys()==="next"&&await E(()=>/You read it in 6\d seconds/.test(document.querySelector(".drd-m").textContent)&&DinoRadio._S().help===1),tag+": the first go sets his time, and the word he asked for is counted");
    await p.waitForTimeout(550);await p.click('[data-k="next"]');
    // slower: nothing is lost. halfway through his best time, the signal is halfway along the wire
    await p.click('[data-k="start"]');await E(()=>DinoRadio._S()._back(30000));await p.waitForTimeout(120);
    t.ok(await E(()=>{const w=document.querySelector(".drd-w s").getBoundingClientRect(),i=document.querySelector(".drd-w i").getBoundingClientRect(),k=(i.left-w.left)/w.width;return k>.42&&k<.58;}),tag+": the signal goes as fast as his best");
    await E(()=>DinoRadio._S()._back(40000));await p.click('[data-k="done"]');
    t.ok(await E(b=>DinoRadio.sv().r.hell.best===b&&!/New best/.test(document.querySelector(".drd-m").textContent),b1),tag+": a slower go costs nothing");
    await p.waitForTimeout(550);await p.click('[data-k="next"]');await go(45000,2);
    t.ok(await E(b=>DinoRadio.sv().r.hell.best<b&&/New best/.test(document.querySelector(".drd-m").textContent),b1)&&await keys()==="quiz",tag+": a quicker one is his new best");
    await p.waitForTimeout(550);await p.click('[data-k="quiz"]');t.ok(await keys()==="a,a,a"&&await fits(),tag+": then one question");
    if(SHOTS)await p.screenshot({path:SHOTS+"/radio_quiz_"+vp.width+".png"});
    const wrong=()=>E(()=>{const k=document.querySelector(".drd-k");[...k.children].find(x=>x.dataset.a!==k.dataset.ans).click();});
    await wrong();t.ok(await E(()=>!document.querySelector(".drd-k .glow")),tag+": a wrong answer: read it again");await wrong();
    t.ok(await E(()=>{const k=document.querySelector(".drd-k"),g=k.querySelectorAll(".glow");return g.length===1&&g[0].dataset.a===k.dataset.ans;}),tag+": after two the right one glows");
    await E(()=>{const k=document.querySelector(".drd-k");[...k.children].find(x=>x.dataset.a===k.dataset.ans).click();});
    t.ok(await E(g=>{const s=DinoRadio.sv(),l=s.log[0];return s.r.hell.n===1&&s.log.length===1&&l.w.length===3&&l.w[2]>l.w[1]&&l.h===2&&state.wordsRead===g[1]+1&&state.gems===g[0]&&document.querySelectorAll(".drd-p .drd-b .on").length===1;},g0),tag+": the report is sent: one bar, and his times are kept");
    t.ok(await E(()=>/Ranger Radio/.test(Fluency.report())&&/words a minute/.test(DinoRadio.report())),tag+": and the grown-up's report shows them");
    // the same day again: no second bar, but his best still counts
    const again=async()=>{for(let i=0;i<3;i++){await go(40000-i*1000);await p.waitForTimeout(550);await p.click(i<2?'[data-k="next"]':'[data-k="quiz"]');}await E(()=>{const k=document.querySelector(".drd-k");[...k.children].find(x=>x.dataset.a===k.dataset.ans).click();});};
    await p.click('[data-k="more"]');await p.click('[data-r="hell"]');await again();
    t.ok(await E(g=>DinoRadio.sv().r.hell.n===1&&state.gems===g+1,g0[0]),tag+": the same day fills no second bar");
    await E(()=>{DinoRadio.sv().r.hell.day="2020-1-1";});await p.click('[data-k="more"]');await p.click('[data-r="hell"]');await again();
    t.ok(await E(g=>DinoRadio.sv().r.hell.n===2&&state.gems===g+4,g0[0]),tag+": another day does, and pays three gems");
    await p.keyboard.press("Enter");t.ok(await waitFor(p,()=>!!document.querySelector(".drd-c")),tag+": Enter goes on");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
