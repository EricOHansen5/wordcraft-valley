// Deep Dig (app/dino/deep.js, and dig.js with args.deep): three fossils under every island, a word spelled for every bone,
// a day between two of them. A half-done one is kept, and old or broken saves open.
"use strict";
const {launch,check,waitFor}=require("./lib");
const shots=process.env.SHOTS;
(async()=>{const t=check("dino deep");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:5}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const shot=n=>shots?p.screenshot({path:shots+"/deep-"+n+"-"+tag+".png"}):null;
    await E(()=>{window._said=[];const say=Sound.speak;Sound.speak=function(x){_said.push(x);return say.apply(this,arguments);};Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    // locked until the four are alive
    await E(()=>DinoMap._S().site(0));t.ok(await E(()=>/\u{1F512}/u.test(document.querySelector("[data-deep]").textContent)),tag+": locked while its animals are not all alive");
    await p.click("[data-deep]");t.ok(await E(()=>Dino.cur()==="map"&&_said.indexOf(DinoDeep.LINES.locked)>=0),tag+": and it says why");
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;x.runs=1;x.book=true;});Dino.go("map");});
    if(wide){
      const r=await E(()=>{const out=[],D=DinoDeep;
        WCV.dinos.sites.forEach(s=>{const a=[0,1,2].map(i=>D.animal(s.id,i));if(new Set(a).size!==3||a.some(id=>s.dinos.indexOf(id)<0)||a[2]!==s.dinos[0])out.push("animals "+s.id);});
        Object.keys(D.LINES).forEach(k=>{if(/\d/.test(D.LINES[k])||D.LINES[k].split(" ").length>20)out.push("line "+k);});
        const lvl=w=>allWords().find(x=>x.w===w).t,own=[2,3,4],more=[2,4,4];
        for(let lv=0;lv<3;lv++)for(let i=0;i<60;i++){const used=[],qs=["leg","rib","jaw","tail","skull"].map((b,n)=>{const q=D.word(lv,n,b,used);used.push(q.w);return q;}),mine=qs.filter(q=>!q.bone);
          if(mine.length!==own[lv])out.push("how many of his own: "+lv+" "+mine.length);if(new Set(used).size!==5)out.push("a word twice "+used);if(qs.some(q=>q.more!==more[lv]))out.push("more");
          if(lv&&mine.some(q=>lvl(q.w)!==currentTier()+lv-1))out.push("level "+lv+" "+mine.map(q=>q.w+lvl(q.w)));}
        state.settings.tierOverride=12;if(D.word(2,1,"leg",[]).bone)out.push("nothing above the last level");state.settings.tierOverride=5;
        // saves of every shape
        [undefined,3,"x",[],{hell:4},{hell:{m:9,bones:"no"}},{hell:{m:1,bones:["nope","rib","rib"],finds:{}}}].forEach(v=>{DinoS().deep=v;const x=D.sv("hell");if(!(x.m>=0&&x.m<=3)||!Array.isArray(x.bones)||!Array.isArray(x.finds)||new Set(x.bones).size!==x.bones.length||x.bones.indexOf("nope")>=0)out.push("save "+JSON.stringify(v));});
        // the days
        DinoS().deep={};if(D.todo("hell")!=="dig")out.push("ready");D.finish("hell",0);if(D.todo("hell")!=="wait"||D.todo("gobi")!=="dig")out.push("wait");if(D.finish("hell",0)||D.sv("hell").m!==1)out.push("counted twice");
        D.sv("hell").day="2020-1-1";if(D.todo("hell")!=="dig")out.push("the next day");D.sv("hell").m=3;if(D.todo("hell")!=="done"||D.aim()!==WCV.dinos.sites[1].dinos[0])out.push("done");DinoS().deep={};return [...new Set(out)];});
      t.ok(!r.length,"animals, words by level, saves and days "+r.slice(0,5).join(" | "));
      // every pit of every level can be finished
      const bad=await E(()=>{const out=[];WCV.dinos.sites.forEach(s=>[0,1,2].forEach(lv=>{DinoS().deep={[s.id]:{m:lv,day:""}};Dino.go("dig",{id:DinoDeep.animal(s.id,lv),deep:lv,site:s.id});const S=DinoDig._S();if(!S||S.bones.some(b=>b.found||b.cells.length<12))out.push(s.id+lv);}));DinoS().deep={};return out;});
      t.ok(!bad.length,"all sixty pits are sound "+bad);
    }
    await E(()=>{DinoS().tut={treks:1,nights:1,swims:1,halls:1};_said.length=0;Dino.go("map");});t.ok(await E(()=>_said.indexOf(DinoDeep.LINES.open)>=0),tag+": the map tells about it once");
    await E(()=>DinoMap._S().site(0));await waitFor(p,()=>document.querySelector("[data-deep]").getBoundingClientRect().height>=56);t.ok(await E(()=>{const r=document.querySelector(".dncards .in").getBoundingClientRect(),b=document.querySelector("[data-deep]").getBoundingClientRect();return document.querySelector("[data-deep]").classList.contains("now")&&b.height>=56&&r.top>=0&&r.bottom<=innerHeight+1;}),tag+": the island's card has a glowing button, and fits");await shot("card");
    await p.click("[data-deep]");await waitFor(p,()=>Dino.cur()==="deep");await p.waitForTimeout(300);
    t.ok(await E(()=>{const f=[...document.querySelectorAll("[data-f]")],g=document.querySelector("[data-dig]").getBoundingClientRect();return f.length===3&&!f.some(x=>x.classList.contains("on"))&&g.bottom<=innerHeight&&g.height>=56&&f.every(x=>x.getBoundingClientRect().right<=innerWidth);}),tag+": three fossils to find, and a Dig button on the screen");await shot("cave0");
    await p.click("[data-dig]");await waitFor(p,()=>DinoDig._S()&&DinoDig._S().phase==="dig");await p.waitForTimeout(700);await shot("pit");
    // one bone, then away and back
    const bone=async()=>{const w=await E(()=>{const b=DinoDig._S().bones.find(b=>!b.found);return DinoDig._reveal(b.w)&&b.w;});if(!await waitFor(p,"#ovDinoAsk .wbank .lt",{timeout:9000}))return null;
      const q=await E(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),n=JSON.parse(h.dataset.tiles).length,r=document.querySelector("#ovDinoAsk .sheet").getBoundingClientRect();return{kind:h.dataset.kind,extra:h.querySelectorAll(".wbank .lt").length-n,fits:r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,art:!!h.querySelector(".dnart").firstElementChild};});
      if(bone.shot){await shot(bone.shot);bone.shot="";}
      await E(()=>{const h=document.querySelector("#ovDinoAsk .dnq");JSON.parse(h.dataset.tiles).forEach(ph=>[...h.querySelectorAll(".wbank .lt:not(.used)")].find(b=>b.dataset.ph===ph).click());});
      await waitFor(p,()=>{const S=DinoDig._S();return S&&(S.phase==="dig"||S.phase==="done")&&!document.querySelector("#ovDinoAsk");},{timeout:9000});q.w=w;return q;};
    bone.shot="ask";const q0=await bone();t.ok(q0&&q0.kind==="bone"&&q0.extra===2&&q0.fits&&q0.art,tag+": a bone comes up and he spells its word "+JSON.stringify(q0));
    await p.click("#dnBack");t.ok(await E(()=>Dino.cur()==="deep"&&/1 \/ 5/.test(document.querySelector('[data-f="0"]').textContent)),tag+": Back goes to the cave, and the bone is kept");
    await p.click('[data-f="0"]');await waitFor(p,()=>DinoDig._S()&&DinoDig._S().phase==="dig");t.ok(await E(w=>DinoDig._S().bones.filter(b=>b.found).map(b=>b.w).join()===w,q0.w),tag+": it is in the tray when he comes back");
    const real=await E(()=>JSON.stringify(DinoS().dinos.tri.bones));const ks=[q0];for(let i=0;i<4;i++)ks.push(await bone());
    t.ok(ks.every(q=>q&&q.fits&&q.art)&&ks.filter(q=>q.kind==="mix").length===2,tag+": five words, two of them his own "+ks.map(q=>q&&q.kind));
    t.ok(await E(()=>DinoDig._S().phase==="done"&&DinoS().deep.hell.m===1&&!DinoS().deep.hell.bones.length)&&await E(()=>JSON.stringify(DinoS().dinos.tri.bones))===real,tag+": the bronze fossil is saved at once, and the living animal's own bones are left alone");
    // turning the iPad on the last picture keeps the full tray
    await p.setViewportSize({width:vp.height,height:vp.width});await p.waitForTimeout(400);t.ok(await E(()=>DinoDig._S().bones.every(b=>b.found)),tag+": turned at the end, the tray stays full");await p.setViewportSize(vp);await p.waitForTimeout(400);
    await E(()=>{_said.length=0;});await p.click(".dnd-go",{force:true});t.ok(await waitFor(p,()=>Dino.cur()==="deep"&&!!document.querySelector('[data-f="0"].on.new')&&!document.querySelector("[data-dig]")&&_said.indexOf(DinoDeep.LINES.won0)>=0),tag+": it stands in the cave, and the next one waits for another day");
    await p.waitForTimeout(1200);await shot("cave1");
    await E(()=>{_said.length=0;});await p.click('[data-f="0"]');t.ok(await E(()=>WCV.dinos.facts.tri.more.indexOf(_said[0])>=0),tag+": a tap on it tells something true");
    await p.click('[data-f="1"]');t.ok(await E(()=>Dino.cur()==="deep"&&_said.indexOf(DinoDeep.LINES.wait)>=0),tag+": the silver one says to come tomorrow");
    // the next days: silver has more sounds to pick from; gold ends it
    await E(()=>{DinoS().deep.hell.day="2020-1-1";Dino.go("deep",{site:"hell"});});await p.click("[data-dig]");await waitFor(p,()=>DinoDig._S()&&DinoDig._S().dlv===1);await bone();bone.shot="ask4";const q=await bone();t.ok(q&&q.extra===4&&q.fits&&q.kind==="mix",tag+": silver has four sounds too many "+JSON.stringify(q));
    await E(()=>{DinoS().deep.hell={m:3,day:"2020-1-3",bones:[],finds:[]};Dino.go("deep",{site:"hell",won:2});});await p.waitForTimeout(1300);await shot("cave3");t.ok(await E(()=>document.querySelectorAll("[data-f].on").length===3&&!document.querySelector("[data-dig]")&&_said.indexOf(DinoDeep.LINES.won2)>=0),tag+": all three");
    if(shots){for(const [s,lv] of [["burgess",2],["yukon",1],["kansas",2]]){await E(([s,lv])=>{DinoS().deep[s]={m:lv,day:""};Dino.go("dig",{id:DinoDeep.animal(s,lv),deep:lv,site:s});DinoDig._reveal(DinoDig._S().bones[0].w);},[s,lv]);await p.waitForTimeout(1500);await shot("dig-"+s);}}
    await E(()=>Dino.go("map"));t.ok(await E(()=>Dino.cur()==="map"&&DinoMap._S().page()===0),tag+": back on the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();
  }));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
