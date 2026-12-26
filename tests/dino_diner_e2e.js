// Dino Diner (app/dino/diner.js), in the games hut: an animal comes hungry, he taps the food it eats among three dishes, then
// spells the food's word. A wrong dish costs nothing; after two the right one glows. Five guests make a shift.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino diner");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;});Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],N=DinoDiner,L=WCV.dinos.list,F=WCV.dinos.foods,ids=L.map(d=>d.id),kind=w=>F.find(f=>f.w===w).kind;
        if(N.guests(ids).some(d=>d.diet==="both")||N.guests(ids).length<60)out.push("guests");
        N.guests(ids).forEach(d=>{const m=N.menu(d);if(!m.length||m.some(f=>f.kind!==d.diet||!Array.isArray(f.p)||!f.p.length))out.push("menu "+d.id);});
        F.forEach(f=>{try{if(!DinoScene.html(f.w,64)&&!DinoScene.html(f.art,64))out.push("no picture: "+f.w);}catch(e){out.push("picture "+f.w);}});
        DinoS().diner={};const seen={};
        for(let i=0;i<300;i++){const q=N._next(ids),d=L.find(x=>x.id===q.id);seen[q.want]=1;
          if(q.dishes.length!==3||new Set(q.dishes).size!==3||q.dishes.indexOf(q.want)<0)out.push("dishes "+q.dishes);
          if(kind(q.want)!==d.diet||q.dishes.filter(w=>kind(w)===d.diet).length!==1)out.push("more than one dish fits "+q.id+": "+q.dishes);
          DinoS().diner.f=DinoS().diner.f||{};DinoS().diner.f[q.want]=(DinoS().diner.f[q.want]|0)+1;}
        if(Object.keys(seen).length<10)out.push("only "+Object.keys(seen).length+" foods come up");
        if(N._next([])||N._next(["ovi"]))out.push("a guest from nothing");
        const s=[undefined,5,"x",[],{n:-2,s:"no",f:7},{n:7.9,s:1,f:{fern:2.5,nope:3,fish:0}}].map(v=>{DinoS().diner=v;const x=N.sv();return x.n+"/"+x.s+JSON.stringify(x.f);});DinoS().diner={};
        if(s.join("|")!=='0/0{}|0/0{}|0/0{}|0/0{}|0/0{}|7/1{"fern":2}')out.push("save "+s.join("|"));
        return out;});
      t.ok(!r.length,"every guest has food of its kind, one dish in three fits, every food has a picture, and broken saves open "+r.slice(0,3).join(" | "));
    }
    await E(()=>Dino.go("games"));await p.click('[data-g="diner"]');
    t.ok(await waitFor(p,()=>Dino.cur()==="diner"&&!!document.querySelector(".dnf-m").dataset.ans),tag+": a guest comes in from the games hut");await p.waitForTimeout(700);
    t.ok(await E(()=>{const b=[...document.querySelectorAll(".dnf-d")],im=document.querySelector(".dnf-g .dnimg"),r=x=>x.getBoundingClientRect();
      return b.length===3&&b.every(x=>{const q=r(x);return q.width>=100&&q.bottom<=innerHeight&&q.right<=innerWidth&&q.left>=0&&!!x.querySelector("img")&&!/[a-z]/i.test(x.textContent);})&&r(im).height>=60&&r(im).width>=200&&r(im).bottom<=r(b[0]).top+2;}),tag+": three dishes with pictures and no words, under the animal, all on the screen");
    const g0=await E(()=>[state.gems,state.wordsRead]);
    const wrong=()=>E(()=>{const g=document.querySelector(".dnf-m");[...g.querySelectorAll("[data-w]")].find(x=>x.dataset.w!==g.dataset.ans).click();});
    await wrong();t.ok(await E(()=>!document.querySelector(".dnf-d.glow")&&!document.querySelector(".dnf-o")),tag+": a wrong dish: nothing happens to him, and no hint yet");
    await wrong();t.ok(await E(()=>{const g=document.querySelector(".dnf-m"),x=g.querySelectorAll(".glow");return x.length===1&&x[0].dataset.w===g.dataset.ans;}),tag+": after two, the right dish glows");
    const dishOk=()=>E(()=>{const g=document.querySelector(".dnf-m"),a=g.dataset.ans;g.querySelector(`[data-w="${a}"]`).click();return a;});
    const spell=()=>E(()=>{const h=document.querySelector(".dnf-o .dnq");JSON.parse(h.dataset.tiles).forEach(ph=>[...h.querySelectorAll(".wbank .lt:not(.used)")].find(b=>b.dataset.ph===ph).click());});
    const w=await dishOk();t.ok(await waitFor(p,".dnf-o .wbank .lt",{timeout:6000})&&await E(w=>{const h=document.querySelector(".dnf-o .dnq"),f=WCV.dinos.foods.find(x=>x.w===w),s=document.querySelector(".dnf-o .dnq").getBoundingClientRect();
      return h.dataset.ans===w&&h.dataset.tiles===JSON.stringify(f.p)&&h.dataset.kind==="word"&&h.querySelectorAll(".wslot").length===f.p.length&&!!h.querySelector(".dnart img")&&s.top>=0&&s.bottom<=innerHeight;},w),tag+": then the order pad: the food's word to spell, with its picture");
    await spell();t.ok(await waitFor(p,()=>!document.querySelector(".dnf-o")&&!!document.querySelector(".dnf-m [data-ok]"),{timeout:6000})&&await E(([w,g])=>{const x=DinoDiner.sv();return x.n===1&&x.f[w]===1&&state.gems===g[0]&&state.wordsRead===g[1]+1&&JSON.stringify(DinoKit.spellSave().b)==="{}";},[w,g0]),tag+": spelled: the guest is served; after wrong dishes, no gem; the bone words' score is untouched");
    await p.waitForTimeout(950);await p.keyboard.press("Enter");t.ok(await waitFor(p,()=>!!document.querySelector(".dnf-m").dataset.ans),tag+": Enter brings the next guest");
    const g1=await E(()=>state.gems);await dishOk();await waitFor(p,".dnf-o .wbank .lt",{timeout:6000});await spell();await waitFor(p,()=>!!document.querySelector(".dnf-m [data-ok]"),{timeout:6000});
    t.ok(await E(g=>state.gems===g+1&&DinoDiner.sv().n===2,g1),tag+": right the first time pays a gem");
    for(let i=0;i<3;i++){await p.waitForTimeout(950);await p.click(".dnf-m [data-ok]");await waitFor(p,()=>!!document.querySelector(".dnf-m").dataset.ans);await dishOk();await waitFor(p,".dnf-o .wbank .lt",{timeout:6000});await spell();await waitFor(p,()=>!!document.querySelector(".dnf-m [data-ok]"),{timeout:6000});}
    t.ok(await E(()=>{const x=DinoDiner.sv();return x.n===5&&x.s===1&&document.querySelectorAll(".dnf-top i.on").length===5;}),tag+": five guests make a shift");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="games"),tag+": back goes to the games hut");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
