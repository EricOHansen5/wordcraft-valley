// The Big Race (app/dino/race.js): six questions, a boost for each one right at the first try, he always finishes, first place
// wins a medal, a medal a day, and each race he does not win makes the next one easier.
"use strict";
const {launch,check,waitFor}=require("./lib");
const shots=process.env.SHOTS;
(async()=>{const t=check("dino race");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:8}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const shot=n=>shots?p.screenshot({path:shots+"/race-"+n+"-"+tag+".png"}):null;
    await E(()=>{window._said=[];const say=Sound.speak;Sound.speak=function(x){_said.push(x);return say.apply(this,arguments);};Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    await E(()=>DinoMap._S().site(0));await p.click("[data-race]");t.ok(await E(()=>Dino.cur()==="map"&&_said.indexOf(DinoRace.LINES.locked)>=0),tag+": locked while its animals are not all alive, and it says why");
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;x.runs=1;x.book=true;});});
    if(wide){
      const r=await E(()=>{const out=[],D=DinoRace,lvl=w=>allWords().find(x=>x.w===w).t;
        Object.keys(D.LINES).forEach(k=>{if(/\d/.test(D.LINES[k])||D.LINES[k].split(" ").length>20)out.push("line "+k);});
        for(let T=1;T<=12;T++){state.settings.tierOverride=T;for(let lv=0;lv<3;lv++)for(let i=0;i<8;i++){const used=[];for(let n=0;n<6;n++){const q=D.question(lv,n,used),l=lvl(q.ans);
          if(q.opts.length!==(lv?4:3)||new Set(q.opts).size!==q.opts.length||q.opts.filter(o=>o===q.ans).length!==1)out.push("answers "+T+lv+" "+q.opts);if(used.indexOf(q.ans)>=0)out.push("twice "+q.ans);used.push(q.ans);
          if(q.opts.some(o=>o!==q.ans&&DinoRun._near(o,q.ans))||q.opts.some(o=>!WORD_ART[o]))out.push("two could be right "+q.opts);
          if(l>T+(lv===2?1:0)||(T===8&&lv===1&&l!==8)||(T===8&&lv===2&&l!==9)||(T===8&&!lv&&l<5))out.push("level "+T+" "+lv+" "+q.ans+l);if(q.kind!==(n%2?"word":"pic"))out.push("kind");}}}state.settings.tierOverride=8;
        [undefined,3,"x",[],{hell:4},{hell:{m:9,low:"no"}},{hell:{m:1,low:77}}].forEach(v=>{DinoS().race=v;const x=D.sv("hell");if(!(x.m>=0&&x.m<=3)||!(x.low>=0&&x.low<=2))out.push("save "+JSON.stringify(v));});DinoS().race={};return [...new Set(out)];});
      t.ok(!r.length,"questions at every level, lines and saves "+r.slice(0,6).join(" | "));
    }
    await E(()=>{DinoS().tut={treks:1,nights:1,swims:1,halls:1,deeps:1,safaris:1};_said.length=0;Dino.go("map");});t.ok(await E(()=>_said.indexOf(DinoRace.LINES.open)>=0),tag+": the map tells about it once");
    await E(()=>{WCV.dinos.sites.forEach(s=>{DinoDeep.sv(s.id).m=3;DinoSafari.sv(s.id).m=3;});DinoMap._S().site(18);});await waitFor(p,()=>document.querySelector("[data-race]").getBoundingClientRect().height>=56);
    t.ok(await E(()=>{const r=document.querySelector(".dncards .in").getBoundingClientRect();return document.querySelector("[data-race]").classList.contains("now")&&r.top>=0&&r.bottom<=innerHeight+1&&[...document.querySelectorAll(".dncards .dnbtn")].every(b=>b.getBoundingClientRect().right<=innerWidth);}),tag+": the fullest island card fits, and its Race button glows");await shot("card");
    await E(()=>DinoMap._S().site(0));await p.click("[data-race]");await waitFor(p,()=>Dino.cur()==="race");
    t.ok(await E(()=>[...document.querySelectorAll(".drs-r button")].length===4&&[...document.querySelectorAll(".drs-r button")].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth;})),tag+": he picks one of the four");await shot("start");
    // a whole race: right = the ones he gets right
    const run=async(right,snap)=>{for(let n=0;n<6;n++){await waitFor(p,()=>DinoRace._S()&&/run/.test(DinoRace._S().phase));
        if(snap&&n===0){await p.touchscreen.tap(vp.width/2,vp.height/2);t.ok(await E(()=>DinoRace._S().jump>0),tag+": a tap jumps");await p.waitForTimeout(shots?900:60);await shot("run");}
        await E(()=>DinoRace._S()._skip());await waitFor(p,()=>DinoRace._S().phase==="ask"&&document.querySelector(".dnr-q").dataset.ans);if(snap&&n<2){if(shots)await p.waitForTimeout(500);await shot("ask"+n);
          t.ok(await E(()=>[...document.querySelectorAll(".dnr-q button")].every(e=>{const r=e.getBoundingClientRect();return r.height>=90&&r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1;})),tag+": the answers fit "+n);}
        const ans=await E(()=>document.querySelector(".dnr-q").dataset.ans),other=await E(()=>[...document.querySelectorAll(".dnr-q button")].map(b=>b.dataset.w).find(w=>w!==document.querySelector(".dnr-q").dataset.ans));
        if(snap&&n===2){for(let k=0;k<5&&await E(()=>{const e=document.querySelector(".dnr-q .sel");return!e||e.dataset.w!==document.querySelector(".dnr-q").dataset.ans;});k++)await p.keyboard.press("ArrowRight");await p.keyboard.press(" ");}
        else await p.click(`.dnr-q [data-w="${n<right?ans:other}"]`);
        if(snap&&n===1&&shots){await p.waitForTimeout(1500);await shot("boost");}}
      await waitFor(p,()=>DinoRace._S().phase==="home",{timeout:8000});await E(()=>DinoRace._S()._skip());return waitFor(p,()=>document.querySelector(".drs-e [data-again]"));};
    const gems=await E(()=>state.gems);await p.click(".drs-r button");t.ok(await run(1,true),tag+": two right: he still gets to the end");await p.waitForTimeout(300);await shot("third");
    t.ok(await E(g=>DinoRace._S()._place()===3&&DinoRace.sv("hell").m===0&&DinoRace.sv("hell").low===1&&state.gems>=g,gems),tag+": no medal, nothing lost, and the next race needs a boost less");
    await p.click("[data-again]");t.ok(await run(3),tag+": again at once");t.ok(await E(()=>DinoRace.sv("hell").m===1&&DinoRace.sv("hell").low===0&&_said.indexOf(DinoRace.LINES.won0)>=0&&/First/.test(document.querySelector(".drs-e h2").textContent)),tag+": three boosts are enough now: first place, bronze");await p.waitForTimeout(300);await shot("first");
    await p.click("[data-done]");t.ok(await E(()=>Dino.cur()==="race"&&!DinoRace._S()&&DinoRace.todo("hell")==="wait"&&document.querySelectorAll(".drs-m .on").length===1&&document.querySelectorAll(".drs-r button").length===4),tag+": the medal hangs there, the next one is for another day, and he can still race");
    if(wide){await p.click(".drs-r button:nth-child(2)");t.ok(await E(()=>!DinoRace._S().real&&DinoRace._S().lv===0),"a race for fun");await run(6);t.ok(await E(()=>DinoRace.sv("hell").m===1&&_said.indexOf(DinoRace.LINES.first)>=0),"and it wins no second medal the same day");}
    else{await p.click(".drs-r button");await waitFor(p,()=>DinoRace._S()&&DinoRace._S().phase==="run");await p.click("#dnBack");t.ok(await E(()=>Dino.cur()==="race"&&!DinoRace._S()),"Back in a race leads to its start page");}
    for(const id of ["burgess","polar","morrison"]){await E(id=>{Object.assign(DinoRace.sv(id),{m:2,day:""});Dino.go("race",{site:id,id:WCV.dinos.sites.find(s=>s.id===id).dinos[1],run:1});},id);await waitFor(p,()=>DinoRace._S().phase==="run");if(shots){await p.waitForTimeout(1400);await shot("run-"+id);}}
    t.ok(!errs.length,tag+": no page errors: "+errs.join(" | "));await close();
  }));t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e).slice(0,900));process.exit(1);});
