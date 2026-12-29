// Who is it? (app/dino/clue.js), in the games hut (app/dino/games.js): he reads two or three clues and taps the animal they fit.
// A wrong tap costs nothing; after two the clues are read and the right one glows. Five riddles make a case.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino clue");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const build=n=>E(n=>WCV.dinos.list.forEach((d,i)=>{const x=DinoS().dinos[d.id];x.built=i<n;x.bones=i<n?d.bones.slice():[];}),n);
    await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],C=DinoClue,L=WCV.dinos.list;
        C.CLUES.forEach(c=>{if(Decode.check(c.t,6).some(x=>!x.ok))out.push("too hard: "+c.t);const n=L.filter(c.f).length;if(n<1||n>L.length-2)out.push(c.k+" fits "+n);if(c.t.split(" ").length>20||/\d/.test(c.t))out.push("line: "+c.t);});
        if(L.some(d=>d.swim&&C.CLUES.find(c=>c.k==="noswim").f(d)))out.push("noswim");
        if([0,4,5,14,15,99].map(n=>{const v=C.level(n);return v.a+""+v.c;}).join()!=="32,32,42,42,43,43")out.push("levels");
        const ids=L.map(d=>d.id),seen={};
        for(let i=0;i<400;i++){const n=i%25,q=C._make(i%3?ids:ids.slice(i%40,i%40+12),n),lv=C.level(n);if(!q){out.push("no riddle");break;}
          const A=L.find(d=>d.id===q.id),cl=q.clues.map(c=>C.CLUES.find(x=>x.k===c.k));q.clues.forEach(c=>seen[c.k]=1);
          if(q.ids.indexOf(q.id)<0||new Set(q.ids).size!==q.ids.length||q.ids.length!==lv.a)out.push("who stands there "+q.ids);
          if(q.clues.length<2||q.clues.length>lv.c||new Set(q.clues.map(c=>c.k)).size!==q.clues.length)out.push("clues "+q.clues.length);
          if(!cl.every(c=>c.f(A)))out.push("a clue does not fit "+q.id);
          if(q.ids.filter(id=>cl.every(c=>c.f(L.find(d=>d.id===id)))).length!==1)out.push("more than one fits: "+q.clues.map(c=>c.t).join(" "));}
        if(C._make(["trex","tri"],0)||C._make([],0))out.push("a riddle for two");
        return{out,kinds:Object.keys(seen).length};});
      t.ok(!r.out.length&&r.kinds>=12,"the clues can be read, fit the answer and only the answer ("+r.kinds+" kinds) "+r.out.slice(0,3).join(" | "));
      t.ok(await E(()=>{const r=[undefined,5,"x",[],{n:-2,c:"no"},{n:7.9,c:1}].map(v=>{DinoS().clue=v;const x=DinoClue.sv();return x.n+"/"+x.c;});DinoS().clue={};return r.join()==="0/0,0/0,0/0,0/0,0/0,7/1";}),"a save without riddles, or with broken ones, opens");
      await build(2);await E(()=>Dino.go("map"));t.ok(await E(()=>!DinoGames.list().some(g=>g.id==="clue")),"two animals built: the riddle game is not in the hut yet");
      await E(()=>Dino.go("clue"));t.ok(await E(()=>Dino.cur()==="map"),"and the game sends him back to the map");
    }
    await build(wide?3:80);await E(()=>Dino.go("map"));
    t.ok(await waitFor(p,"[data-games]"),tag+": the Games button is on the map");
    t.ok(await E(()=>{const g=document.querySelector("[data-games]").getBoundingClientRect(),hit=(a,b)=>!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);
      return [...document.querySelectorAll(".dnturn,.dnmus,.dnmapfoot .dnbtn")].every(e=>!hit(g,e.getBoundingClientRect()))&&g.right<=innerWidth&&g.left>=0;}),tag+": it is clear of the arrows and the other buttons");
    await p.click("[data-games]");t.ok(await waitFor(p,()=>Dino.cur()==="games"&&!!document.querySelector('[data-g="clue"]')),tag+": the games hut has the riddle game");
    await p.click('[data-g="clue"]');t.ok(await waitFor(p,()=>Dino.cur()==="clue"&&!!document.querySelector(".dnc-g").dataset.ans),tag+": a riddle comes up");
    t.ok(await E(()=>{const g=document.querySelector(".dnc-g"),n=document.querySelector(".dnc-n"),a=[...g.querySelectorAll("[data-id]")],r=x=>x.getBoundingClientRect();
      return a.length===3&&n.querySelectorAll("p").length===2&&a.every(x=>{const b=r(x);return b.width>=100&&b.height>=100&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&!!x.querySelector(".dnimg");})&&r(n).bottom<=r(a[0]).top+1;}),tag+": two clues, three animals, and all of it on the screen");
    // wrong taps cost nothing
    const g0=await E(()=>[state.gems,state.wordsRead]);
    const wrong=()=>E(()=>{const g=document.querySelector(".dnc-g");[...g.querySelectorAll("[data-id]")].find(x=>x.dataset.id!==g.dataset.ans).click();});
    await wrong();t.ok(await E(g=>state.gems===g[0]&&!document.querySelector(".dnc-a.glow")&&!document.querySelector(".dnc-n.lit")&&DinoClue.sv().n===0,g0),tag+": a wrong tap: nothing is lost, and no hint yet");
    await wrong();t.ok(await E(()=>{const g=document.querySelector(".dnc-g"),x=g.querySelectorAll(".glow");return x.length===1&&x[0].dataset.id===g.dataset.ans&&!!document.querySelector(".dnc-n.lit");}),tag+": after two, the clues light up and the right animal glows");
    const right=()=>E(()=>{const g=document.querySelector(".dnc-g");g.querySelector(`[data-id="${g.dataset.ans}"]`).click();});
    await right();t.ok(await E(g=>state.gems===g[0]&&state.wordsRead===g[1]+1&&DinoClue.sv().n===1&&!!document.querySelector(".dnc-n [data-ok]")&&!document.querySelector(".dnc-g").dataset.ans,g0),tag+": right after misses: it counts, with no gem");
    await p.waitForTimeout(550);await p.keyboard.press("Enter");t.ok(await waitFor(p,()=>!!document.querySelector(".dnc-g").dataset.ans),tag+": Enter brings the next riddle");
    const g1=await E(()=>state.gems);await right();t.ok(await E(g=>state.gems===g+1&&DinoClue.sv().n===2,g1),tag+": right the first time pays a gem");
    // a case is five
    for(let i=0;i<3;i++){await p.waitForTimeout(520);await p.click(".dnc-n [data-ok]");await waitFor(p,()=>!!document.querySelector(".dnc-g").dataset.ans);await right();}
    t.ok(await E(()=>{const x=DinoClue.sv();return x.n===5&&x.c===1&&document.querySelectorAll(".dnc-top i.on").length===5;}),tag+": five riddles close a case");
    if(!wide){await p.waitForTimeout(520);await p.click(".dnc-n [data-ok]");await waitFor(p,()=>!!document.querySelector(".dnc-g").dataset.ans);
      t.ok(await E(()=>{const a=[...document.querySelectorAll(".dnc-a")];return a.length===4&&a.every(x=>{const b=x.getBoundingClientRect();return b.bottom<=innerHeight+1&&b.height>=100;});}),tag+": then four animals stand there, all on the screen");}
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="games"),tag+": back goes to the games hut");await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"),tag+": and back again to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
