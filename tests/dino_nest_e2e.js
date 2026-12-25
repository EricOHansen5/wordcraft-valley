// The nests of Egg Mountain (app/dino/nest.js): they open when all four are alive; two-word clues are fair and readable; an egg
// is warmed today and hatches on another day; the baby grows a step a day and moves to his island; a wrong tap costs nothing.
"use strict";
const {launch,check,waitFor}=require("./lib");
const FOUR=["maia","oro","trood","eini"];
(async()=>{const t=check("dino nest");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:4}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const build=v=>E(v=>v.forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;}),v);
    if(wide){
      const bad=await E(()=>{const out=[],N=DinoNest;Object.keys(N.ADJ).forEach(a=>{const A=N.ADJ[a];if(Decode.check(a,A.t).some(x=>!x.ok))out.push(a+" is not readable at "+A.t);A.vs.forEach(b=>{if(b===a||["red pink","pink red","tan pink","pink tan"].includes(a+" "+b))out.push(a+" beside "+b);});});
        Object.keys(N.NOUN).forEach(n=>{if(Decode.check(n,N.NOUN[n].t).some(x=>!x.ok))out.push(n+" is not readable at "+N.NOUN[n].t);});return out;});
      t.ok(!bad.length,"every word is readable at its level, and no two colors that look alike are side by side "+bad);
      const fair=await E(()=>{const out=[],seen=new Set(),was=state.settings.tierOverride;
        [2,4,6,10].forEach(tier=>{state.settings.tierOverride=tier;for(let i=0;i<240;i++){const id=["maia","oro","trood","eini"][i%4],kind=i%8<4?"warm":"feed",q=DinoNest._make(id,kind),w=q.all.map(k=>k.split(" ")),N=DinoNest.NOUN;seen.add(q.ans);
          if(new Set(q.all).size!==4||q.all.indexOf(q.ans)<0)out.push(q.all.join());if(new Set(w.map(x=>x[0])).size!==2||new Set(w.map(x=>x[1])).size!==2)out.push("not two by two "+q.all);
          const g=[...new Set(w.map(x=>x[1]))].map(n=>N[n].g);if(g[0]===g[1])out.push("look alike "+q.all);if(N[q.n].mass&&q.a==="big")out.push(q.ans);
          if(kind==="feed"&&(id==="trood")!==["bug","fish","clam","shrimp","meat"].includes(q.n))out.push(id+" eats "+q.n);
          if(tier>=4&&(N[q.n].t>tier+1||DinoNest.ADJ[q.a].t>tier+1))out.push(q.ans+" at level "+tier);}});state.settings.tierOverride=was;return{out,n:seen.size};});
      t.ok(!fair.out.length&&fair.n>40,"960 clues: both words are needed, and each fits the animal and his level ("+fair.n+" kinds) "+fair.out.slice(0,3));
      const old=await E(()=>{const r=[];[undefined,5,"x",[],{maia:7,oro:{st:99,c:-2,n:"no",day:4}}].forEach(v=>{DinoS().nest=v;const N=DinoNest.sv();r.push(["maia","oro","trood","eini"].every(id=>N[id].st===0||N[id].st<5&&N[id].c>=0&&N[id].n>=0));});DinoS().nest={};return r.every(Boolean);});
      t.ok(old,"a save without nests, or with broken ones, opens");
    }
    await build(FOUR.slice(0,3));await E(()=>{Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    t.ok(await E(()=>!document.querySelector('[data-go="nest"]')&&!DinoNest.open()&&DinoNest.ready()===0&&(Dino.go("nest"),Dino.cur()==="map")),tag+": with three alive there are no nests yet");
    await build(FOUR);await E(()=>Dino.go("map"));t.ok(await waitFor(p,'[data-go="nest"].now'),tag+": with all four alive, Nests is on the map and glows");
    await p.click('[data-go="nest"]');t.ok(await waitFor(p,()=>Dino.cur()==="nest"&&DinoNest._S()),tag+": it opens");await p.waitForTimeout(400);
    const box=await p.locator(".dnn-top canvas").boundingBox(),at=id=>E(id=>{const B=DinoNest._S()._box(id);return{x:B.x,y:B.y-B.w*.2,w:B.w};},id);
    const b4=await Promise.all(FOUR.map(at));t.ok(b4.every(q=>q.x-q.w/2>=0&&q.x+q.w/2<=box.width&&q.w>=120&&q.y+q.w*.4<=box.height),tag+": four nests, all on the screen and big enough to tap");
    if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/nest-all-${tag}.png`});
    const id=wide?"maia":"trood",S=()=>E(id=>JSON.parse(JSON.stringify(DinoNest.sv()[id])),id),open=async()=>{const q=await at(id);await p.touchscreen.tap(box.x+q.x,box.y+q.y);return waitFor(p,id=>DinoNest._S().id===id,{arg:id});};
    t.ok(await open(),tag+": a tap opens a nest");
    const clue=async miss=>{if(!await waitFor(p,".dnn-q[data-ans] [data-w]"))return false;const ans=await E(()=>document.querySelector(".dnn-q").dataset.ans);
      if(miss){const wrong=ans=>`.dnn-o button:not([data-w="${ans}"])`,g=await E(()=>state.gems),c=(await S()).c;await p.locator(wrong(ans)).first().click();const none=await E(()=>!document.querySelector(".dnn-o .hint"));await p.locator(wrong(ans)).last().click();
        t.ok(none&&await E(a=>document.querySelector(".dnn-o .hint").dataset.w===a,ans)&&await E(()=>state.gems)===g&&(await S()).c===c,tag+": a wrong tap costs nothing, and after two the right one glows");}
      await p.click(`[data-w="${ans}"]`);return waitFor(p,()=>!document.querySelector(".dnn-q[data-ans] .yes"),{timeout:6000});};
    t.ok(await waitFor(p,".dnn-o img")&&await E(()=>{const v=[...document.querySelectorAll(".dnn-o button")].map(b=>b.getBoundingClientRect());return v.length===4&&v.every(r=>r.width>=100&&r.height>=100&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1)&&!/speak|\u{1F50A}/u.test(document.querySelector(".dnn-q").innerHTML);}),tag+": four big pictures, and the clue is his to read");
    const g0=await E(()=>state.gems);await clue(true);await clue();await clue();
    t.ok(await waitFor(p,()=>DinoNest._S().phase==="hold")&&await E(()=>state.gems)===g0+2,tag+": three clues, and a gem for each one right the first time");
    // leaving in the middle keeps the three clues; a finger that lifts keeps the warmth
    await E(()=>DinoNest._S()._all());await p.waitForTimeout(100);await open();t.ok(await waitFor(p,()=>DinoNest._S().phase==="hold"),tag+": leaving and coming back loses no clue");
    const h=await at(id);await p.mouse.move(box.x+h.x,box.y+h.y);await p.mouse.down();await waitFor(p,()=>DinoNest._S().warm>.25);await p.mouse.up();await p.waitForTimeout(250);const w1=await E(()=>DinoNest._S().warm);
    t.ok(w1>.25&&w1<1,tag+": letting go keeps the egg as warm as it was");
    if(wide)await p.keyboard.down(" ");else await p.mouse.down();t.ok(await waitFor(p,id=>DinoNest.sv()[id].st===1,{arg:id,timeout:9000}),tag+": held long enough, the egg is warm"+(wide?" (space bar)":""));if(wide)await p.keyboard.up(" ");else await p.mouse.up();
    await p.waitForTimeout(1700);const n=await at(id);for(let i=0;i<4;i++)await p.mouse.click(box.x+n.x,box.y+n.y);
    t.ok((await S()).st===1&&await E(id=>DinoNest.todo(id)==="sleep",id),tag+": it does not hatch today, however he taps");
    // the days after: an old date is any other day
    const tomorrow=()=>E(id=>{DinoNest.sv()[id].day="2020-1-1";DinoNest._S()._all();},id);
    await tomorrow();await open();t.ok(await waitFor(p,()=>DinoNest._S().phase==="hatch"),tag+": the next day it wants out");
    for(let i=0;i<3;i++){await p.mouse.click(box.x+n.x,box.y+n.y);await p.waitForTimeout(120);}
    t.ok(await waitFor(p,id=>DinoNest.sv()[id].st===2,{arg:id})&&await waitFor(p,".dnn-q[data-ans]",{timeout:6000}),tag+": three taps, a baby, and it is hungry");
    if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/nest-baby-${tag}.png`});
    for(let day=0;day<3;day++){if(day){await tomorrow();await open();}for(let i=0;i<3;i++)await clue();
      t.ok(await waitFor(p,q=>{const x=DinoNest.sv()[q[0]];return q[1]===2?x.st===0&&x.n===1:x.st===3+q[1];},{arg:[id,day],timeout:6000})&&await E(id=>["full","rest"].includes(DinoNest.todo(id)),id),`${tag}: day ${day+1} with the baby: it grows, once a day`);if(day<2)await p.waitForTimeout(1600);}
    t.ok(await waitFor(p,()=>DinoNest._S().id===null,{timeout:7000}),tag+": grown up, it leaves for his island");
    await E(()=>Dino.go("park"));t.ok(await waitFor(p,id=>DinoPark._S()&&DinoPark._S().as.filter(a=>a.id===id&&a.raised).length===1,{arg:id}),tag+": and there it is, one of it");await p.waitForTimeout(500);
    await E(id=>{DinoNest.sv()[id].day="2020-1-1";Dino.go("nest",{id});},id);t.ok(await waitFor(p,id=>DinoNest._S()&&DinoNest._S().id===id&&DinoNest.todo(id)==="warm",{arg:id}),tag+": another day, a new egg");
    await p.click(".dnn-x");t.ok(await waitFor(p,()=>DinoNest._S().id===null),tag+": the button shows all the nests");
    if(wide){await E(()=>Object.values(DinoNest.sv()).forEach(x=>{const d=new Date();x.day=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}));t.ok(await E(()=>DinoNest.ready()===0&&!Games.list().find(g=>g.id==="dino").suggest()),"nothing to do today: Home does not call him");
      await E(()=>{DinoNest.sv().oro.day="";});t.ok(await E(()=>/eggs/.test((Games.list().find(g=>g.id==="dino").suggest()||{}).say)),"an egg to warm: Home says so");}
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"&&DinoNest._S()===null),tag+": back goes to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
