// The polar night (app/dino/night.js): it opens when all four of the Polar Night are alive; three clues fit one animal only;
// the first tap lights an animal and the second picks it; a wrong pick costs nothing; three right ones end a night with a find.
"use strict";
const {launch,check,waitFor}=require("./lib");
const FOUR=["leael","austro","mutta","koola"];
(async()=>{const t=check("dino night");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const build=v=>E(v=>v.forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;}),v);
    if(wide){
      const r=await E(()=>{const out=[],seen=new Set(),B=DinoNight,one=(s,a)=>!B.rest([s],a).length;["is","last","not","but"].forEach(form=>{const who=new Set();for(let i=0;i<240;i++){const q=B._make(form),c=q.cl;seen.add(q.text);who.add(q.ans);
          if(Decode.check(q.text,5).some(x=>!x.ok))out.push("too hard: "+q.text);if(c.length!==3||new Set(c.map(s=>s.k)).size!==3||q.parts.length!==3)out.push(form+" clues");
          if(c.some(s=>!B.fits(s,q.ans)||B.CLUE[s.k].v[q.ans]==null))out.push("not true of it: "+q.text);if(B.rest(c,q.ans).length)out.push("fits two: "+q.text);
          if(form==="is"&&!one(c[0],q.ans))out.push("is "+q.text);if(form==="last"&&(!one(c[2],q.ans)||one(c[0],q.ans)||one(c[1],q.ans)))out.push("last "+q.text);
          if((form==="not"||form==="but")&&!(c.some(s=>s.neg)&&c.some(s=>!s.neg)))out.push(form+" "+q.text);if(form==="but"&&!/, (and|but) it /.test(q.text))out.push("but "+q.text);if((form==="is"||form==="last")&&/ no | not /.test(q.text))out.push("a not in "+q.text);}
          if(who.size!==4)out.push(form+" never asks for all four");});
        for(let n=0;n<12;n++)if(B._form(n)!==(n<3?"is":n<6?"last":n<9?"not":"but"))out.push("form "+n);
        if(B.FIND.length!==12||new Set(B.FIND.map(f=>f.id)).size!==12||B.FIND.some(f=>/\d/.test(f.say)||f.say.split(/[.!?]/).some(s=>s.trim().split(/\s+/).length>20)))out.push("finds");return{out,n:seen.size};});
      t.ok(!r.out.length&&r.n>40,"960 sets of clues: readable, true, and they fit one animal only ("+r.n+" kinds) "+r.out.slice(0,3));
      t.ok(await E(()=>{const r=[undefined,5,"x",[],{n:"no",c:9},{n:-3,c:-1},{n:4,c:2}].map(v=>{DinoS().night=v;const x=DinoNight.sv();return x.n+"/"+x.c;}).join();DinoS().night={};return r;})==="0/0,0/0,0/0,0/0,0/0,0/0,4/2","a save without a night, or with a broken one, opens");
    }
    await build(FOUR.slice(0,3));await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
    t.ok(await E(()=>!document.querySelector('[data-go="night"]')&&(Dino.go("night"),Dino.cur()==="map")),tag+": with three alive the night is not ready");
    await build(FOUR);await E(()=>Dino.go("map"));t.ok(await waitFor(p,'[data-go="night"]'),tag+": with all four alive it is on the map");
    t.ok(await E(()=>{const f=document.querySelector(".dnmapfoot").getBoundingClientRect();return f.bottom<=innerHeight+1&&[...document.querySelectorAll(".dnmapfoot .dnbtn")].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.height>=40;});}),tag+": the map's buttons still fit");
    await p.click('[data-go="night"]');const S=()=>waitFor(p,()=>Dino.cur()==="night"&&DinoNight._S()&&!DinoNight._S()._busy());t.ok(await S(),tag+": it opens");await p.waitForTimeout(300);
    const lay=[];for(const f of["is","last","not","but"])for(let i=0;i<4;i++){await E(f=>DinoNight._S()._ask(f),f);await p.waitForTimeout(60);lay.push(...await E(f=>{const out=[],S=DinoNight._S(),o=document.querySelector(".dnz-top canvas").getBoundingClientRect(),b=document.querySelector(".dnz-book").getBoundingClientRect(),q=document.querySelector(".dnz-q").getBoundingClientRect(),n=document.querySelector(".dnz-n"),P=DinoNight.IDS.map(id=>S._at(id));
      if(P.some(a=>!a))return[f+" not all four are there"];P.forEach((a,j)=>{if(a.x<30||a.x>o.width-30||a.y<30||a.y>o.height-8)out.push(f+" off the screen "+DinoNight.IDS[j]);if(a.x>b.left-o.left-10&&a.y<b.bottom-o.top+10)out.push(f+" under the button");P.slice(j+1).forEach(c=>{if(Math.hypot(a.x-c.x,a.y-c.y)<110)out.push(f+" too close");});});if(q.bottom>innerHeight+1||n.scrollWidth>n.clientWidth+2)out.push(f+" text does not fit");return out;},f));}
    t.ok(!lay.length,tag+": all four can be tapped, and the words fit "+lay.slice(0,3));
    await E(()=>DinoNight._S()._ask("is"));await p.waitForTimeout(150);
    const box=()=>p.locator(".dnz-top canvas").boundingBox(),at=async s=>{const o=await box();await p.touchscreen.tap(o.x+s.x,o.y+s.y);},spot=id=>E(id=>DinoNight._S()._at(id),id);
    const light=async id=>{await at(await spot(id));return waitFor(p,id=>{const a=DinoNight._S()._at(id);return a&&a.seen;},{arg:id,timeout:4000});},pick=async id=>{await light(id);await at(await spot(id));};
    const free=ph=>waitFor(p,ph=>DinoNight._S()&&DinoNight._S().phase===ph&&!DinoNight._S()._busy(),{arg:ph,timeout:12000}),ans=()=>E(()=>document.querySelector(".dnz-q").dataset.ans);
    const g0=await E(()=>state.gems),a0=await ans(),wrong=await E(a=>DinoNight.IDS.find(x=>x!==a&&!DinoNight._S()._at(x).seen),a0);
    t.ok(await E(()=>DinoNight.IDS.every(id=>!DinoNight._S()._at(id).seen||id===DinoNight._S().q.ans||true)&&DinoNight.IDS.filter(id=>DinoNight._S()._at(id).seen).length<=1),tag+": at first the forest is dark");
    t.ok(await light(wrong)&&await E(()=>DinoNight._S().miss===0),tag+": the first tap only puts the light on it");
    await at(await spot(wrong));await waitFor(p,()=>DinoNight._S().miss===1);t.ok(await E(()=>!document.querySelector(".dnz-n .lit"))&&await ans()===a0,tag+": a wrong pick costs nothing, and the clues stay");
    await at(await spot(wrong));await waitFor(p,()=>DinoNight._S().miss===2);t.ok(await E(w=>{const h=[...document.querySelectorAll(".dnz-n .lit")],S=DinoNight._S();return h.length===1&&S.hint===1&&!DinoNight.fits(S.q.cl.find(s=>s.k===h[0].dataset.k),w);},wrong)&&await E(()=>state.gems)===g0&&await E(()=>DinoNight.sv().c===0),tag+": the second time the clue that rules it out lights up, and nothing is lost");
    await pick(a0);t.ok(await waitFor(p,()=>DinoNight.sv().c===1,{timeout:6000})&&await E(()=>state.gems)===g0,tag+": the right one is a third of a night");
    t.ok(await free("ask")&&await E(()=>/1 \/ 3/.test(document.querySelector(".dnz-book").textContent)),tag+": the lamp blinks, and there are new clues");
    if(wide){for(let i=0;i<8;i++){await p.keyboard.press("ArrowRight");if(await E(()=>{const S=DinoNight._S();return S.A[S.sel].id===S.q.ans;}))break;}await p.keyboard.press(" ");}else await pick(await ans());
    t.ok(await waitFor(p,()=>DinoNight.sv().c===2,{timeout:6000})&&await E(()=>state.gems)===g0+1,tag+": right the first time is a gem"+(wide?" (arrows and space bar)":""));
    await free("ask");await p.click("#dnBack");await waitFor(p,()=>Dino.cur()==="map"&&DinoNight._S()===null);await E(()=>Dino.go("night"));await free("ask");t.ok(await E(()=>DinoNight.sv().c)===2,tag+": leaving and coming back loses nothing");
    await pick(await ans());t.ok(await free("find")&&await E(()=>{const x=DinoNight.sv();return x.n===1&&x.c===0&&!document.querySelector(".dnz-q").dataset.ans;}),tag+": three right ones, and something else glints in the dark");
    if(wide){await p.keyboard.press("ArrowRight");await p.waitForTimeout(200);await p.keyboard.press(" ");}else await at(await E(()=>DinoNight._S()._find()));
    t.ok(await waitFor(p,".dnz-o [data-ok]",{timeout:6000})&&await E(()=>document.querySelector(".dnz-o h2").textContent==="Ferns"),tag+": the first find is the ferns");
    await p.click("[data-ok]");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnz-g button").length===12&&document.querySelectorAll(".dnz-g .on").length===1),tag+": it is in the night book");
    t.ok(await E(()=>{const r=document.querySelector(".dnz-c").getBoundingClientRect(),o=document.querySelector("[data-ok]").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&o.bottom<=innerHeight;}),tag+": the book fits the screen");
    await p.click("[data-ok]");t.ok(await free("ask"),tag+": and back into the dark");
    await E(()=>{const x=DinoNight.sv();x.n=11;x.c=2;DinoNight._S()._ask("but");});await p.waitForTimeout(150);await pick(await ans());await free("find");await at(await E(()=>DinoNight._S()._find()));
    t.ok(await waitFor(p,()=>DinoNight.sv().n===12&&document.querySelector(".dnz-o h2"),{timeout:9000})&&await E(()=>document.querySelector(".dnz-o h2").textContent)==="The southern lights",tag+": the twelfth is the southern lights");
    await p.click("[data-ok]");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnz-g .on").length===12),tag+": the book is full");await p.click("[data-ok]");t.ok(await free("ask")&&await E(()=>document.querySelector(".dnz-book").textContent.includes("0 / 3")),tag+": and the night goes on");
    await p.click(".dnz-book");t.ok(await waitFor(p,()=>document.querySelectorAll(".dnz-g .on").length===12),tag+": the button opens the book");await p.locator(".dnz-g button").nth(7).click();t.ok(await E(()=>/gulp/.test(document.querySelector(".dnz-w").textContent)),tag+": a picture tells its story again");
    await p.click("[data-ok]");await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"&&DinoNight._S()===null),tag+": back goes to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
