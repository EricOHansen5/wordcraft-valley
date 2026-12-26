// Line them up (app/dino/line.js), in the games hut: he reads a sign ("Small to big!") and taps three to five animals in that
// order, then reads one more line ("Tap the big one.") and taps it in the line. A wrong tap costs nothing.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino line");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;});Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],N=DinoLine,L=WCV.dinos.list,F=WCV.dinos.facts,ids=L.map(d=>d.id),len=id=>F[id].lengthM,mya=id=>F[id].mya;
        ["size","sized","age","big","small","first","last"].forEach(k=>{const s=N.LINES[k];if(Decode.check(s,6).some(x=>!x.ok))out.push("too hard: "+s);});
        Object.keys(N.LINES).forEach(k=>{const s=N.LINES[k];if(/\d/.test(s)||s.split(" ").length>20)out.push("line: "+s);});
        if([0,11,12,24,25].map(N.many).join()!=="3,3,4,4,5"||N.kinds(0).join()!=="size"||N.kinds(5).join()!=="size,sized"||N.kinds(8).join()!=="size,sized,age")out.push("levels");
        const seen={};
        for(let i=0;i<400;i++){const n=i%32,q=N._make(ids,n);if(!q){out.push("no line");break;}seen[q.kind]=1;
          if(N.kinds(n).indexOf(q.kind)<0)out.push("too soon: "+q.kind+" at "+n);if(q.order.length!==N.many(n)||new Set(q.order).size!==q.order.length)out.push("how many "+q.order.length+" at "+n);
          if(q.ids.slice().sort().join()!==q.order.slice().sort().join()||q.ids.join()===q.order.join())out.push("not mixed");
          for(let j=1;j<q.order.length;j++){const a=q.order[j-1],b=q.order[j];
            if(q.kind==="size"&&!(len(b)>=len(a)*1.34))out.push("size "+a+" "+b);if(q.kind==="sized"&&!(len(a)>=len(b)*1.34))out.push("sized "+a+" "+b);if(q.kind==="age"&&!(mya(a)>=mya(b)+10))out.push("age "+a+" "+b);}
          const by=q.order.slice().sort((a,b)=>q.kind==="age"?mya(b)-mya(a):len(a)-len(b)),want={big:by[by.length-1],small:by[0],first:by[0],last:by[by.length-1]}[q.ask];
          if(q.ans!==want||(q.kind==="age")!==(q.ask==="first"||q.ask==="last"))out.push("asks "+q.ask+" wants "+q.ans+" not "+want);}
        if(Object.keys(seen).length!==3)out.push("kinds "+Object.keys(seen));
        if(N._make(["trex","tri"],0)||N._make([],0))out.push("a line of two");
        if(N.tagOf(L.find(d=>d.id==="trex"),"size")!=="12 m"||N.tagOf(L.find(d=>d.id==="trex"),"age")!=="66 million years ago")out.push("tags");
        const s=[undefined,5,"x",[],{n:-2},{n:7.9}].map(v=>{DinoS().line=v;return N.sv().n;});DinoS().line={};if(s.join()!=="0,0,0,0,0,7")out.push("save "+s);
        return out;});
      t.ok(!r.length,"the signs can be read, the animals in a line are far apart, the order and the last question are right, and broken saves open "+r.slice(0,3).join(" | "));
    }
    await E(()=>Dino.go("games"));await p.click('[data-g="line"]');
    t.ok(await waitFor(p,()=>Dino.cur()==="line"&&!!document.querySelector(".dno-p").dataset.ans),tag+": a line comes up from the games hut");await p.waitForTimeout(300);
    const fits=()=>E(()=>[...document.querySelectorAll(".dno-l>*,.dno-p>*,.dno-s")].every(x=>{const q=x.getBoundingClientRect();return q.width>=60&&q.height>=40&&q.bottom<=innerHeight+1&&q.right<=innerWidth+1&&q.left>=-1&&q.top>=0;}));
    t.ok(await E(()=>document.querySelectorAll(".dno-l i").length===3&&document.querySelectorAll(".dno-p .dno-a").length===3&&document.querySelector(".dno-s").textContent===DinoLine.LINES.size)&&await fits(),tag+": the sign, three places and three animals, all on the screen");
    const g0=await E(()=>[state.gems,state.wordsRead]);
    const wrong=()=>E(()=>{const g=document.querySelector(".dno-p");[...g.querySelectorAll("[data-id]:not(.gone)")].find(x=>x.dataset.id!==g.dataset.ans).click();});
    const next=()=>E(()=>{const g=document.querySelector(".dno-p");g.querySelector(`[data-id="${g.dataset.ans}"]:not(.gone)`).click();});
    await wrong();t.ok(await E(()=>!document.querySelector(".dno-l .dno-a")&&!document.querySelector(".dno-a.glow")),tag+": a wrong tap: no one moves, and no hint yet");
    await wrong();t.ok(await E(()=>{const g=document.querySelector(".dno-p"),x=g.querySelectorAll(".glow");return x.length===1&&x[0].dataset.id===g.dataset.ans&&!!document.querySelector(".dno-s.lit");}),tag+": after two, the sign lights up and the right one glows");
    const order=await E(()=>document.querySelector(".dno-p").dataset.order);
    await next();t.ok(await E(()=>document.querySelectorAll(".dno-l .dno-a").length===1&&document.querySelectorAll(".dno-p .gone").length===1&&!document.querySelector(".dno-a.glow")),tag+": the right one walks into the line");
    await next();await next();
    t.ok(await E(o=>{const l=document.querySelector(".dno-l");return [...l.querySelectorAll(".dno-a")].map(a=>a.dataset.id).join()===o&&!!l.dataset.ans&&l.querySelectorAll("small").length===3&&!!document.querySelector(".dno-p [data-q]")&&DinoLine.sv().n===0;},order)&&await fits(),tag+": the line is whole, in order, each with its size, and one more line to read");
    await E(()=>{const l=document.querySelector(".dno-l");l.querySelector(`[data-id="${l.dataset.ans}"]`).click();});
    t.ok(await E(g=>DinoLine.sv().n===1&&state.gems===g[0]&&state.wordsRead===g[1]+1&&!!document.querySelector(".dno-p [data-ok]")&&document.querySelectorAll(".dno-a.yes").length===1,g0),tag+": the right one tapped: it counts; after wrong taps, no gem");
    await p.waitForTimeout(550);await p.keyboard.press("Enter");t.ok(await waitFor(p,()=>!!document.querySelector(".dno-p").dataset.ans),tag+": Enter brings the next line");
    const g1=await E(()=>state.gems);await next();await next();await next();await E(()=>{const l=document.querySelector(".dno-l");l.querySelector(`[data-id="${l.dataset.ans}"]`).click();});
    t.ok(await E(g=>state.gems===g+1&&DinoLine.sv().n===2,g1),tag+": all right the first time pays a gem");
    // five animals, by when they lived
    await E(()=>{DinoS().line.n=30;DinoLine._S()._ask(DinoLine._make(Dino.built(),30,"age"));});await p.waitForTimeout(300);
    t.ok(await E(()=>document.querySelectorAll(".dno-p .dno-a").length===5&&document.querySelector(".dno-s").textContent===DinoLine.LINES.age)&&await fits(),tag+": five animals and the sign for when they lived fit the screen");
    for(let i=0;i<5;i++)await next();await p.waitForTimeout(400);t.ok(await fits()&&await E(()=>/years ago$/.test(document.querySelector(".dno-l small").textContent)),tag+": and so does the finished line, with how long ago each lived");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="games"),tag+": back goes to the games hut");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
