// Mary's beach (app/dino/beach.js): it opens when all four of the Jurassic Coast are alive; every note has one right place and
// no word of it can be skipped; a wrong place costs nothing; three places make a fossil; twelve fossils fill the shop.
"use strict";
const {launch,check,waitFor}=require("./lib");
const FOUR=["ichthy","plesi","dimor","sceli"];
(async()=>{const t=check("dino beach");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const build=v=>E(v=>v.forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;}),v);
    if(wide){
      const bad=await E(()=>Object.keys(DinoBeach.THING).filter(n=>Decode.check(n,DinoBeach.THING[n].t).some(x=>!x.ok)).concat([["Go up. Go left. Dig by the rock.",4],["Go down. Look in the tub.",4],["Go right.",7]].filter(q=>Decode.check(q[0],q[1]).some(x=>!x.ok)).map(q=>q[0])));
      t.ok(!bad.length,"every word of a note is readable at its level "+bad);
      const fair=await E(()=>{const out=[],seen=new Set(),B=DinoBeach,was=state.settings.tierOverride;
        [2,4,6,10].forEach(tier=>{state.settings.tierOverride=tier;["near","in","side"].forEach(form=>{for(let i=0;i<80;i++){const q=B._make(form),fits=(x,skip)=>["up","side","p","n"].every(k=>k===skip||x[k]===q.ans[k]);seen.add(q.ans.key);
          if(q.T.length!==(form==="near"?4:8)||new Set(q.T.map(x=>x.key)).size!==q.T.length)out.push(form+" has "+q.T.length);if(q.T.filter(x=>fits(x)).length!==1)out.push("not one answer "+q.ans.key);
          ["up","n"].concat(form==="side"?["side"]:form==="in"?["p"]:[]).forEach(k=>{if(q.T.filter(x=>fits(x,k)).length!==2)out.push(q.ans.key+" can be found without reading "+k);});
          if(tier>=4&&q.L.some(l=>B.THING[l.n].t>tier+1))out.push(q.L.map(l=>l.n)+" at level "+tier);}});
          for(let n=0;n<12;n++){const f=B._form(n);if(f==="side"&&tier<6||n<4&&tier<8&&f!=="near")out.push(f+" for fossil "+n+" at level "+tier);}});state.settings.tierOverride=was;return{out,n:seen.size};});
      t.ok(!fair.out.length&&fair.n>60,"960 notes: one right place, and no word can be skipped ("+fair.n+" kinds) "+fair.out.slice(0,3));
      t.ok(await E(()=>{const r=[undefined,5,"x",[],{n:"no",c:9},{n:-3,c:-1},{n:4,c:2}].map(v=>{DinoS().beach=v;const x=DinoBeach.sv();return x.n+"/"+x.c;}).join();DinoS().beach={};return r;})==="0/0,0/0,0/0,0/0,0/0,0/0,4/2","a save without a beach, or with a broken one, opens");
    }
    await build(FOUR.slice(0,3));await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
    t.ok(await E(()=>!document.querySelector('[data-go="beach"]')&&(Dino.go("beach"),Dino.cur()==="map")),tag+": with three alive there is no beach yet");
    await build(FOUR);await E(()=>Dino.go("map"));t.ok(await waitFor(p,'[data-go="beach"]'),tag+": with all four alive it is on the map");
    await p.click('[data-go="beach"]');t.ok(await waitFor(p,()=>Dino.cur()==="beach"&&DinoBeach._S()&&!DinoBeach._S()._busy()),tag+": it opens");await p.waitForTimeout(300);
    // every place of every kind of note is on the screen, apart from the others, and clear of the shop button
    const lay=await E(()=>{const out=[],S=DinoBeach._S(),shop=document.querySelector(".dnb-shop").getBoundingClientRect();["near","in","side"].forEach(f=>{for(let i=0;i<25;i++){S._ask(f);const o=document.querySelector(".dnb-top canvas").getBoundingClientRect(),P=S.q.T.map(x=>S._spot(x));P.forEach((a,j)=>{if(a.x<20||a.x>o.width-20||a.y<20||a.y>o.height-20)out.push(f+" off the screen "+S.q.T[j].key+" "+Math.round(a.x)+","+Math.round(a.y));if(a.x+o.left>shop.left-20&&a.y+o.top<shop.bottom+10)out.push(f+" under the shop");P.slice(j+1).forEach(b=>{if(Math.hypot(a.x-b.x,a.y-b.y)<54)out.push(f+" too close "+Math.round(Math.hypot(a.x-b.x,a.y-b.y)));});});}});S._ask("near");return out;});
    t.ok(!lay.length,tag+": every place can be tapped "+lay.slice(0,3));
    const tap=async key=>{const q=await E(k=>{const o=document.querySelector(".dnb-top canvas").getBoundingClientRect(),s=DinoBeach._S()._spot(k);return[o.left+s.x,o.top+s.y];},key);await p.touchscreen.tap(q[0],q[1]);};
    const ready=()=>waitFor(p,()=>DinoBeach._S().phase==="ask"&&!DinoBeach._S()._busy()&&document.querySelector(".dnb-q").dataset.ans,{timeout:9000}),ans=()=>E(()=>document.querySelector(".dnb-q").dataset.ans);
    const g0=await E(()=>state.gems),a0=await ans(),wrong=await E(()=>{const q=DinoBeach._S().q;return q.T.find(x=>x.up!==q.ans.up&&x.n===q.ans.n).key;});
    await tap(wrong);await waitFor(p,()=>DinoBeach._S().miss===1);await ready();t.ok(await E(()=>!document.querySelector(".dnb-n .lit"))&&await ans()===a0,tag+": a wrong place is only sand, and the note stays");
    await tap(wrong);await waitFor(p,()=>DinoBeach._S().miss===2);t.ok(await E(()=>{const h=[...document.querySelectorAll(".dnb-n .lit")];return h.length===1&&parseFloat(getComputedStyle(h[0]).fontSize)>30&&h[0].dataset.s===DinoBeach._S().q.ans.up;})&&await E(()=>state.gems)===g0&&await E(()=>DinoBeach.sv().c===0),tag+": the second time the word he missed lights up, and nothing is lost");
    if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/beach-hint-${tag}.png`});
    await ready();await tap(a0);t.ok(await waitFor(p,()=>DinoBeach.sv().c===1,{timeout:6000})&&await E(()=>state.gems)===g0,tag+": the right place is a third of a fossil");
    t.ok(await ready()&&await E(()=>/1 \/ 3/.test(document.querySelector(".dnb-shop").textContent)),tag+": the tide goes out again, with a new note");
    if(wide){for(let i=0;i<8;i++){await p.keyboard.press("ArrowRight");if(await E(()=>{const S=DinoBeach._S();return S.q.T[S.sel]===S.q.ans;}))break;}await p.keyboard.press(" ");}else await tap(await ans());
    t.ok(await waitFor(p,()=>DinoBeach.sv().c===2,{timeout:6000})&&await E(()=>state.gems)===g0+1,tag+": right the first time is a gem"+(wide?" (arrows and space bar)":""));
    // leaving in the middle keeps the pieces
    await ready();await p.click("#dnBack");await waitFor(p,()=>Dino.cur()==="map"&&DinoBeach._S()===null);await E(()=>Dino.go("beach"));await ready();t.ok(await E(()=>DinoBeach.sv().c)===2,tag+": leaving and coming back loses no piece");
    await tap(await ans());t.ok(await waitFor(p,".dnb-o [data-ok]",{timeout:8000})&&await E(()=>{const x=DinoBeach.sv();return x.n===1&&x.c===0&&document.querySelector(".dnb-o h2").textContent==="Ammonite";}),tag+": three pieces, a whole fossil");
    await p.click("[data-ok]");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnb-g button").length===12&&document.querySelectorAll(".dnb-g .on").length===1),tag+": it goes on the shelf");
    t.ok(await E(()=>{const r=document.querySelector(".dnb-c").getBoundingClientRect(),o=document.querySelector("[data-ok]").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&o.bottom<=innerHeight;}),tag+": the shop fits the screen");
    await p.click("[data-ok]");t.ok(await ready(),tag+": and back to the beach");
    // the last one
    await E(()=>{const x=DinoBeach.sv();x.n=11;x.c=2;DinoBeach._S()._ask("side");});await tap(await ans());t.ok(await waitFor(p,()=>DinoBeach.sv().n===12&&document.querySelector(".dnb-o h2"),{timeout:8000})&&await E(()=>document.querySelector(".dnb-o h2").textContent)==="Dimorphodon",tag+": the twelfth is the flying reptile");
    await p.click("[data-ok]");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnb-g .on").length===12),tag+": the shelf is full");await p.click("[data-ok]");t.ok(await ready()&&await E(()=>document.querySelector(".dnb-shop").textContent.includes("0 / 3")),tag+": and he can go on looking");
    await p.click(".dnb-shop");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnb-g .on").length===12),tag+": the button opens the shop");await p.locator(".dnb-g button").nth(3).click();t.ok(await E(()=>/twelve/.test(document.querySelector(".dnb-w").textContent)),tag+": a fossil tells its story again");
    await p.click("[data-ok]");await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"&&DinoBeach._S()===null),tag+": back goes to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
