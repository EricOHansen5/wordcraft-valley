// Say the big name (app/dino/name.js), in the games hut: an animal stands in shadow, its name is said, and he taps the name's
// chunks in order. A wrong chunk costs nothing; after two the right one glows. Short names first, then longer ones.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino name");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;});Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],N=DinoName,L=WCV.dinos.list,ids=L.map(d=>d.id);
        L.forEach(d=>{const a=N.says(d),b=N.shown(d);if(a.length!==b.length||a.some((s,i)=>s!==b[i].toLowerCase()))out.push("chunks "+d.id);});
        if([0,3,4,9,10,19,20].map(N.most).join()!=="3,3,4,4,5,5,9"||N.extra(9)||!N.extra(10))out.push("levels");
        DinoS().names={};
        for(let i=0;i<300;i++){const n=i%30,q=N._next(ids,n),d=L.find(x=>x.id===q.id),parts=N.shown(d);
          if(q.parts.join()!==parts.join())out.push("parts "+q.id);if(parts.length>N.most(n))out.push("too long too soon: "+q.id+" at "+n);
          if(q.tiles.length!==parts.length+(N.extra(n)?1:0))out.push("tiles "+q.tiles.length+" for "+parts.length+" at "+n);
          if(parts.some(x=>q.tiles.indexOf(x)<0))out.push("a chunk is missing");if(q.tiles.join()===parts.join()+(N.extra(n)?","+q.tiles[q.tiles.length-1]:"")&&q.tiles.length===parts.length)out.push("not mixed "+q.id);
          const ex=q.tiles.filter(x=>parts.indexOf(x)<0);if(ex.some(x=>parts.some(y=>y.toLowerCase()===x.toLowerCase())))out.push("the extra chunk is one of the name's");}
        // the ones he has made least come first, and never the same twice running
        DinoS().names={n:30,d:{}};const seen={};let prev="",twice=0;for(let i=0;i<80;i++){const q=N._next(ids,30);if(q.id===prev)twice++;prev=q.id;seen[q.id]=1;DinoS().names.d[q.id]=1;}
        if(Object.keys(seen).length!==80||twice)out.push("least first: "+Object.keys(seen).length+" "+twice);
        if(N._next([],0))out.push("a name from nothing");
        const s=[undefined,5,"x",[],{n:-2,d:"no"},{n:7.9,d:{trex:2.5,nope:3,tri:0}}].map(v=>{DinoS().names=v;const x=N.sv();return x.n+JSON.stringify(x.d);});DinoS().names={};
        if(s.join("|")!=='0{}|0{}|0{}|0{}|0{}|7{"trex":2}')out.push("save "+s.join("|"));
        return out;});
      t.ok(!r.length,"short names first, every chunk there, mixed up, least-made first, and broken saves open "+r.slice(0,3).join(" | "));
    }
    await E(()=>Dino.go("games"));await p.click('[data-g="name"]');
    t.ok(await waitFor(p,()=>Dino.cur()==="name"&&!!document.querySelector(".dnv-t").dataset.ans),tag+": a name comes up from the games hut");await p.waitForTimeout(400);
    t.ok(await E(()=>{const g=document.querySelector(".dnv-t"),parts=JSON.parse(g.dataset.tiles),b=[...g.querySelectorAll("[data-t]")],im=document.querySelector(".dnv-p .dnimg"),r=x=>x.getBoundingClientRect();
      return parts.length>=2&&parts.length<=3&&b.length===parts.length&&document.querySelectorAll(".dnv-s i").length===parts.length&&/brightness\(0\)/.test(getComputedStyle(im).filter)&&!document.querySelector(".dnv-h").textContent&&b.every(x=>{const q=r(x);return q.height>=60&&q.bottom<=innerHeight&&q.right<=innerWidth&&q.left>=0;})&&r(im).height>=120;}),tag+": two or three chunks, the animal in shadow, its name not shown, all on the screen");
    const g0=await E(()=>[state.gems,state.wordsRead]);
    const wrong=()=>E(()=>{const g=document.querySelector(".dnv-t"),t=JSON.parse(g.dataset.tiles),at=document.querySelectorAll(".dnv-s i.on").length;[...g.querySelectorAll("[data-t]:not(.used)")].find(b=>b.dataset.t!==t[at]).click();});
    const one=()=>E(()=>{const g=document.querySelector(".dnv-t"),t=JSON.parse(g.dataset.tiles),at=document.querySelectorAll(".dnv-s i.on").length;[...g.querySelectorAll("[data-t]:not(.used)")].find(b=>b.dataset.t===t[at]).click();});
    await wrong();t.ok(await E(()=>!document.querySelector(".dnv-s i.on")&&!document.querySelector(".dnv-t .glow")),tag+": a wrong chunk: nothing moves, and no hint yet");
    await wrong();t.ok(await E(()=>{const g=document.querySelector(".dnv-t"),x=g.querySelectorAll(".glow");return x.length===1&&x[0].dataset.t===JSON.parse(g.dataset.tiles)[0];}),tag+": after two, the right chunk glows");
    await one();t.ok(await E(()=>{const s=document.querySelectorAll(".dnv-s i");return s[0].classList.contains("on")&&s[1].classList.contains("next")&&!document.querySelector(".dnv-t .glow")&&document.querySelectorAll(".dnv-t .used").length===1;}),tag+": the right chunk goes in its place");
    const rest=async()=>{for(let i=0;i<9&&await E(()=>!!document.querySelector(".dnv-t").dataset.ans);i++)await one();};
    const id=await E(()=>document.querySelector(".dnv-t").dataset.ans);await rest();
    t.ok(await waitFor(p,()=>!!document.querySelector(".dnv.won [data-ok]"),{timeout:9000})&&await E(([id,g])=>{const x=DinoName.sv(),d=WCV.dinos.list.find(v=>v.id===id);return x.n===1&&x.d[id]===1&&state.gems===g[0]&&state.wordsRead===g[1]+1&&document.querySelector(".dnv-h").textContent===d.name;},[id,g0])&&await waitFor(p,()=>getComputedStyle(document.querySelector(".dnv-p .dnimg")).filter==="none",{timeout:4000}),tag+": the name is whole: the animal steps out with its real name; after misses, no gem");
    await p.waitForTimeout(550);await p.keyboard.press("Enter");t.ok(await waitFor(p,()=>{const g=document.querySelector(".dnv-t");return !!g.dataset.ans&&!document.querySelector(".dnv.won");}),tag+": Enter brings the next name");
    const g1=await E(()=>state.gems);await rest();
    t.ok(await waitFor(p,()=>!!document.querySelector(".dnv.won [data-ok]"),{timeout:9000})&&await E(g=>state.gems===g+1&&DinoName.sv().n===2,g1),tag+": right the first time pays a gem");
    // a long name with one chunk too many still fits
    await E(()=>{DinoS().names.n=40;const d=WCV.dinos.list.slice().sort((a,b)=>b.syl.length-a.syl.length)[0],parts=DinoName.shown(d);DinoName._S()._ask({id:d.id,parts,tiles:parts.concat(["zee"]).reverse()});});
    t.ok(await E(()=>{const b=[...document.querySelectorAll(".dnv-t button,.dnv-s i")];return b.length>=16&&b.every(x=>{const q=x.getBoundingClientRect();return q.bottom<=innerHeight+1&&q.right<=innerWidth+1&&q.left>=-1&&q.top>=0;})&&document.querySelector(".dnv-p .dnimg").getBoundingClientRect().height>=90;}),tag+": the longest name, with one chunk too many, fits the screen");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="games"),tag+": back goes to the games hut");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
