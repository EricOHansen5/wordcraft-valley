// The mammoth herd (app/dino/trek.js): it opens when all four of the Frozen North are alive; every sentence has one right place
// and cannot be guessed from its ends; a wrong place costs nothing; three places reach a campfire; twelve fill the cave wall.
"use strict";
const {launch,check,waitFor}=require("./lib");
const FOUR=["woolly","rhino","clion","steppe"];
(async()=>{const t=check("dino trek");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const build=v=>E(v=>v.forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;}),v);
    if(wide){
      const r=await E(()=>{const out=[],seen=new Set(),B=DinoTrek,N=Object.keys(B.DO);["name","need","had","left"].forEach(form=>{let last=0,all=0;for(let i=0;i<240;i++){const q=B._make(form),w=q.text.toLowerCase().replace(/[^a-z ]/g,"").split(" ");seen.add(q.text);
          if(Decode.check(q.text,5).some(x=>!x.ok))out.push("too hard: "+q.text);if(q.T.length!==4||new Set(q.T.map(x=>x.key)).size!==4||q.T.indexOf(q.ans)<0||q.T.some(x=>!(x.i>=0&&x.i<4)))out.push(form+" places");
          if(form==="name"){if(w.indexOf(q.ans.z)<0||w.indexOf(q.ans.n)<0||q.T.filter(x=>x.n===q.ans.n).length!==2||q.T.filter(x=>x.z===q.ans.z).length!==2)out.push("name "+q.text);}
          else{if(w.indexOf(q.ans.n)>=0)out.push("names the place: "+q.text);if(w.indexOf(q.lit)<0||w.filter(x=>x===q.lit).length!==1)out.push("no key word: "+q.text);}
          if(form==="had"){all++;if(w[w.length-1]===q.lit)last++;}}
          if(form==="had"&&(last<all*.25||last>all*.75))out.push("the last word is the answer "+last+" of "+all);});
        for(let n=0;n<12;n++)if(B._form(n)!==(n<3?"name":n<7?"need":n<10?"had":"left"))out.push("form "+n);return{out,n:seen.size};});
      t.ok(!r.out.length&&r.n>60,"960 sentences: readable, one right place, the need and never the place ("+r.n+" kinds) "+r.out.slice(0,3));
      t.ok(await E(()=>{const r=[undefined,5,"x",[],{n:"no",c:9},{n:-3,c:-1},{n:4,c:2}].map(v=>{DinoS().trek=v;const x=DinoTrek.sv();return x.n+"/"+x.c;}).join();DinoS().trek={};return r;})==="0/0,0/0,0/0,0/0,0/0,0/0,4/2","a save without a herd, or with a broken one, opens");
    }
    await build(FOUR.slice(0,3));await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
    t.ok(await E(()=>!document.querySelector('[data-go="trek"]')&&(Dino.go("trek"),Dino.cur()==="map")),tag+": with three alive the herd is not ready");
    await build(FOUR);await E(()=>Dino.go("map"));t.ok(await waitFor(p,'[data-go="trek"]'),tag+": with all four alive it is on the map");
    await p.click('[data-go="trek"]');t.ok(await waitFor(p,()=>Dino.cur()==="trek"&&DinoTrek._S()&&!DinoTrek._S()._busy()),tag+": it opens");await p.waitForTimeout(300);
    const lay=[];for(const f of["name","need","had","left"])for(let i=0;i<4;i++){await E(f=>DinoTrek._S()._ask(f),f);await p.waitForTimeout(40);lay.push(...await E(f=>{const out=[],S=DinoTrek._S(),o=document.querySelector(".dnt-top canvas").getBoundingClientRect(),b=document.querySelector(".dnt-wall").getBoundingClientRect(),q=document.querySelector(".dnt-q").getBoundingClientRect(),n=document.querySelector(".dnt-n"),P=S.q.T.map(x=>S._spot(x));
      P.forEach((a,j)=>{if(a.x<30||a.x>o.width-30||a.y<30||a.y>o.height-14)out.push(f+" off the screen "+S.q.T[j].key);if(a.x>b.left-o.left-10&&a.y<b.bottom-o.top+10)out.push(f+" under the button "+S.q.T[j].key);P.slice(j+1).forEach(c=>{if(Math.hypot(a.x-c.x,a.y-c.y)<100)out.push(f+" too close");});});if(q.bottom>innerHeight+1||n.scrollWidth>n.clientWidth+2)out.push(f+" text does not fit");return out;},f));}
    t.ok(!lay.length,tag+": every place can be tapped, and the words fit "+lay.slice(0,3));
    await E(()=>DinoTrek._S()._ask("name"));await p.waitForTimeout(100);
    const at=async s=>{const o=await p.locator(".dnt-top canvas").boundingBox();await p.touchscreen.tap(o.x+s.x,o.y+s.y);},tap=async key=>at(await E(k=>DinoTrek._S()._spot(k),key));
    const free=ph=>waitFor(p,ph=>DinoTrek._S().phase===ph&&!DinoTrek._S()._busy(),{arg:ph,timeout:12000}),ans=()=>E(()=>document.querySelector(".dnt-q").dataset.ans);
    const g0=await E(()=>state.gems),a0=await ans(),wrong=await E(()=>{const q=DinoTrek._S().q;return q.T.find(x=>x.z!==q.ans.z&&x.n===q.ans.n).key;});
    await tap(wrong);await waitFor(p,()=>DinoTrek._S().miss===1);t.ok(await free("ask")&&await E(()=>!document.querySelector(".dnt-n .lit"))&&await ans()===a0,tag+": a wrong place is only a walk, and the words stay");
    await tap(wrong);await waitFor(p,()=>DinoTrek._S().miss===2);t.ok(await E(()=>{const h=[...document.querySelectorAll(".dnt-n .lit")];return h.length===1&&parseFloat(getComputedStyle(h[0]).fontSize)>30&&h[0].dataset.s===DinoTrek._S().q.ans.z;})&&await E(()=>state.gems)===g0&&await E(()=>DinoTrek.sv().c===0),tag+": the second time the word he missed lights up, and nothing is lost");
    await free("ask");await tap(a0);t.ok(await waitFor(p,()=>DinoTrek.sv().c===1,{timeout:6000})&&await E(()=>state.gems)===g0,tag+": the right place is a third of the way");
    // the drifts
    t.ok(await free("drift"),tag+": then snow lies in the way");for(let i=0;i<3;i++)for(let j=0;j<2;j++){if(wide&&i)await p.keyboard.press(" ");else await at(await E(i=>DinoTrek._S()._drift(i),i));await p.waitForTimeout(90);}
    t.ok(await free("ask")&&await E(()=>/1 \/ 3/.test(document.querySelector(".dnt-wall").textContent)),tag+": pushed away"+(wide?" (finger and space bar)":"")+", and the herd goes on to new words");
    if(wide){for(let i=0;i<8;i++){await p.keyboard.press("ArrowRight");if(await E(()=>{const S=DinoTrek._S();return S.q.T[S.sel]===S.q.ans;}))break;}await p.keyboard.press(" ");}else await tap(await ans());
    t.ok(await waitFor(p,()=>DinoTrek.sv().c===2,{timeout:6000})&&await E(()=>state.gems)===g0+1,tag+": right the first time is a gem"+(wide?" (arrows and space bar)":""));
    await free("drift");await p.click("#dnBack");await waitFor(p,()=>Dino.cur()==="map"&&DinoTrek._S()===null);await E(()=>Dino.go("trek"));await free("ask");t.ok(await E(()=>DinoTrek.sv().c)===2,tag+": leaving and coming back loses no stop");
    await tap(await ans());t.ok(await waitFor(p,".dnt-o [data-ok]",{timeout:9000})&&await E(()=>{const x=DinoTrek.sv();return x.n===1&&x.c===0&&document.querySelector(".dnt-o h2").textContent==="A hand";}),tag+": three stops, a campfire and a painted hand");
    await p.click("[data-ok]");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnt-g button").length===12&&document.querySelectorAll(".dnt-g .on").length===1),tag+": it is on the wall");
    t.ok(await E(()=>{const r=document.querySelector(".dnt-c").getBoundingClientRect(),o=document.querySelector("[data-ok]").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&o.bottom<=innerHeight;}),tag+": the wall fits the screen");
    await p.click("[data-ok]");t.ok(await free("ask"),tag+": and on they go");
    // two misses on a need, then the last picture
    await E(()=>DinoTrek._S()._ask("had"));await p.waitForTimeout(100);for(let i=0;i<2;i++){await tap(await E(()=>{const q=DinoTrek._S().q;return q.T.find(x=>x!==q.ans).key;}));await waitFor(p,i=>DinoTrek._S().miss===i+1,{arg:i,timeout:6000});await free("ask");}
    t.ok(await E(()=>{const h=[...document.querySelectorAll(".dnt-n .lit")];return h.length===1&&h[0].dataset.s===DinoTrek.DO[DinoTrek._S().q.ans.n].go;}),tag+": for a need, what they must do lights up");
    await E(()=>{const x=DinoTrek.sv();x.n=11;x.c=2;});await tap(await ans());t.ok(await waitFor(p,()=>DinoTrek.sv().n===12&&document.querySelector(".dnt-o h2"),{timeout:9000})&&await E(()=>document.querySelector(".dnt-o h2").textContent)==="A cave lion",tag+": the twelfth is the cave lion");
    await p.click("[data-ok]");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnt-g .on").length===12),tag+": the wall is full");await p.click("[data-ok]");t.ok(await free("ask")&&await E(()=>document.querySelector(".dnt-wall").textContent.includes("0 / 3")),tag+": and the herd can go on");
    await p.click(".dnt-wall");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnt-g .on").length===12),tag+": the button opens the wall");await p.locator(".dnt-g button").nth(3).click();t.ok(await E(()=>/hundred/.test(document.querySelector(".dnt-w").textContent)),tag+": a picture tells its story again");
    await p.click("[data-ok]");await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"&&DinoTrek._S()===null),tag+": back goes to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
