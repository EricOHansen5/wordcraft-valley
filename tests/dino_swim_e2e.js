// The warm sea (app/dino/swim.js): it opens when all four whales are alive; he swims where he likes and does what the words say;
// only a wrong answer is a miss, and it costs nothing; three done turn a page of the whale book, which he reads himself.
"use strict";
const {launch,check,waitFor}=require("./lib");
const FOUR=["paki","ambulo","doru","basilo"];
(async()=>{const t=check("dino swim");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const build=v=>E(v=>v.forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;}),v);
    if(wide){
      const r=await E(()=>{const out=[],seen=new Set(),B=DinoSwim,KEYS="kelp cave top sand crab shell f11 f01 f10 f00".split(" ");["one","two","then","not"].forEach(form=>{let nots=0;for(let i=0;i<240;i++){const q=B._make(form),s=q.st;seen.add(q.text);
          if(Decode.check(q.text,5).some(x=>!x.ok))out.push("too hard: "+q.text);if(s.some(x=>KEYS.indexOf(B.keyOf(x))<0)||new Set(s.map(x=>x.say)).size!==s.length||s.filter(x=>x.t==="fish").length>1)out.push(form+" steps: "+q.text);
          if(s.some(x=>x.t==="fish"&&!x.w&&(x.big==null||x.pink==null)))out.push("no key word: "+q.text);
          if(form==="one"&&(s.length!==1||/,/.test(q.text)))out.push("one "+q.text);if(form==="two"&&(s.length!==1||s[0].big==null||s[0].pink==null))out.push("two "+q.text);if(form==="then"&&(s.length!==2||!/, then /.test(q.text)))out.push("then "+q.text);
          if(form==="not"){if(/ not /.test(q.text))nots++;else if(s.length!==3)out.push("not "+q.text);}}
          if(form==="not"&&(nots<60||nots>180))out.push("a not in "+nots+" of 240");});
        for(let n=0;n<12;n++){if(B._form(n)!==(n<3?"one":n<6?"two":n<9?"then":"not"))out.push("form "+n);if(B.who(n)!==B.IDS[Math.floor(n/3)])out.push("who "+n);}if(B.who(12)!=="paki")out.push("who 12");
        if(B.PAGES.length!==12)out.push("pages");B.PAGES.forEach(x=>{if(Decode.check(x,6).some(w=>!w.ok))out.push("page too hard: "+x);});
        if(!B.fits(B.fish(null,0,"pink"),{t:"fish",big:1,pink:0})||B.fits(B.fish(null,0,"pink"),{t:"fish",big:1,pink:1})||B.fits(B.THING.crab,{t:"obj",k:"shell"}))out.push("fits");return{out,n:seen.size};});
      t.ok(!r.out.length&&r.n>80,"960 lines to do, and twelve pages: readable, and no step twice ("+r.n+" kinds) "+r.out.slice(0,3));
      t.ok(await E(()=>{const r=[undefined,5,"x",[],{n:"no",c:9},{n:-3,c:-1},{n:4,c:2}].map(v=>{DinoS().sea=v;const x=DinoSwim.sv();return x.n+"/"+x.c;}).join();DinoS().sea={};return r;})==="0/0,0/0,0/0,0/0,0/0,0/0,4/2","a save without a sea, or with a broken one, opens");
    }
    await build(FOUR.slice(0,3));await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
    t.ok(await E(()=>!document.querySelector('[data-go="swim"]')&&(Dino.go("swim"),Dino.cur()==="map")),tag+": with three alive the sea is not ready");
    await E(()=>WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;}));await E(()=>Dino.go("map"));t.ok(await waitFor(p,'[data-go="swim"]'),tag+": with all four alive it is on the map");
    t.ok(await E(()=>{const f=document.querySelector(".dnmapfoot").getBoundingClientRect(),B=[...document.querySelectorAll(".dnmapfoot .dnbtn")];return B.length===10&&f.bottom<=innerHeight+1&&B.every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.height>=36&&b.scrollWidth<=b.clientWidth+1;});}),tag+": with every game open the map's ten buttons still fit");
    await p.click('[data-go="swim"]');const free=()=>waitFor(p,()=>Dino.cur()==="swim"&&DinoSwim._S()&&!DinoSwim._S()._busy()&&!document.querySelector(".dnw-o"),{timeout:12000});t.ok(await free(),tag+": it opens");await p.waitForTimeout(300);
    const lay=[];for(const f of["one","two","then","not"])for(let i=0;i<5;i++){await E(f=>DinoSwim._S()._ask(f),f);await p.waitForTimeout(40);lay.push(...await E(f=>{const q=document.querySelector(".dnw-q").getBoundingClientRect(),n=document.querySelector(".dnw-n");return q.bottom>innerHeight+1||n.scrollWidth>n.clientWidth+2?[f+" text does not fit: "+n.textContent]:[];},f));}
    lay.push(...await E(()=>{const out=[],S=DinoSwim._S(),o=document.querySelector(".dnw-top canvas").getBoundingClientRect(),b=document.querySelector(".dnw-book").getBoundingClientRect();"kelp cave sand crab shell".split(" ").forEach(k=>{const a=S._spot(k);if(!a||a.x<20||a.x>o.width-20||a.y<20||a.y>o.height-4)out.push(k+" off the screen");if(a&&a.x>b.left-o.left-10&&a.y<b.bottom-o.top+10)out.push(k+" under the button");});return out;}));
    t.ok(!lay.length,tag+": the words fit, and every place can be reached "+lay.slice(0,3));
    const box=()=>p.locator(".dnw-top canvas").boundingBox(),S=f=>E(f);
    // swim to a thing until something comes of it: fish move, so he keeps after them
    const go=async(key,done)=>{const o=await box();for(let i=0;i<150;i++){const q=await E(k=>DinoSwim._S()&&DinoSwim._S()._spot(k),key);if(await E(done))return true;if(q)await p.touchscreen.tap(o.x+q.x,o.y+Math.max(4,q.y));await p.waitForTimeout(160);}return E(done);};
    // the shell to the right of the crab, and the whale to the right of both, so the way to the shell does not pass the crab
    const apart=()=>E(()=>{const S=DinoSwim._S(),W=document.querySelector(".dnw-top canvas").clientWidth;S.O.crab.x=.34;S.O.crab.gone=0;S.O.shell.x=.66;S.O.shell.gone=0;S.p.x=S.lt.x=W*.9;S.p.y=S.lt.y=200;});
    // a step that fails says how the game stood
    const T=async(v,m)=>t.ok(v,v?m:m+" "+await dbg().catch(()=>"?")),g0=await E(()=>state.gems),dbg=()=>E(()=>{const S=DinoSwim._S();return JSON.stringify({c:DinoSwim.sv().c,n:DinoSwim.sv().n,miss:S.miss,hint:S.hint,i:S.i,gems:state.gems,lit:document.querySelectorAll(".dnw-n .lit").length,ans:document.querySelector(".dnw-q").dataset.ans||"",txt:document.querySelector(".dnw-n").textContent});});
    await E(()=>DinoSwim._S()._put([DinoSwim.THING.crab]));await T(await E(()=>document.querySelector(".dnw-q").dataset.ans==="crab"&&document.querySelector(".dnw-n").textContent==="Grab the crab."),tag+": a line to read");
    await go("f11",()=>DinoSwim._S().F.some(f=>f.gone>0));await T(await E(()=>DinoSwim._S().miss===0),tag+": a fish on the way is no miss");
    await apart();await go("shell",()=>DinoSwim._S().miss===1);await T(await E(()=>!document.querySelector(".dnw-n .lit")&&document.querySelector(".dnw-q").dataset.ans==="crab"),tag+": the wrong thing costs nothing, and the words stay");
    await apart();await go("shell",()=>DinoSwim._S().miss===2);await T(await E(()=>document.querySelectorAll(".dnw-n .lit").length===1&&DinoSwim._S().hint===1)&&await E(()=>state.gems)===g0&&await E(()=>DinoSwim.sv().c===0),tag+": the second time the words light up, and nothing is lost");
    await go("crab",()=>DinoSwim.sv().c===1);await T(await E(()=>DinoSwim.sv().c===1&&state.gems)===g0,tag+": the right thing is a third of a page");await free();
    await E(()=>DinoSwim._S()._put([DinoSwim.fish(1,1)]));if(wide){await go("top",()=>DinoSwim._S().In.top>.45);}await go("f11",()=>DinoSwim.sv().c===2);
    await T(await E(()=>DinoSwim.sv().c===2&&state.gems)===g0+1,tag+": right the first time is a gem, and a place on the way is no miss");await free();
    await p.click("#dnBack");await waitFor(p,()=>Dino.cur()==="map"&&DinoSwim._S()===null);await E(()=>Dino.go("swim"));await free();await T(await E(()=>DinoSwim.sv().c)===2,tag+": leaving and coming back loses nothing");
    // two things in order
    await E(()=>DinoSwim._S()._put([DinoSwim.THING.kelp,DinoSwim.THING.shell]));await apart();await go("shell",()=>DinoSwim._S().miss===1);await T(await E(()=>DinoSwim._S().i===0&&document.querySelector(".dnw-q").dataset.ans==="kelp,shell"),tag+": the second thing first is too soon");
    await go("kelp",()=>DinoSwim._S().i===1);await T(await E(()=>document.querySelectorAll(".dnw-n .done").length===1&&document.querySelector(".dnw-q").dataset.ans==="shell"),tag+": the first thing done turns green");
    await go("shell",()=>!!document.querySelector(".dnw-o [data-ok]"));await T(await waitFor(p,".dnw-o [data-ok]",{timeout:6000})&&await E(()=>{const x=DinoSwim.sv();return x.n===1&&x.c===0&&document.querySelector(".dnw-o h2").textContent===DinoSwim.PAGES[0];}),tag+": three done, and the first page to read");
    await p.click("[data-ok]");await T(await waitFor(p,()=>document.querySelectorAll(".dnw-g button").length===12&&document.querySelectorAll(".dnw-g .on").length===1),tag+": it is in the whale book");
    await T(await E(()=>{const r=document.querySelector(".dnw-c").getBoundingClientRect(),o=document.querySelector("[data-ok]").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&o.bottom<=innerHeight;}),tag+": the book fits the screen");
    await p.click("[data-ok]");await T(await free()&&await E(()=>DinoSwim._S().id==="paki"),tag+": and back into the water");
    if(wide){await E(()=>{const S=DinoSwim._S();S.lt.y=S.p.y=300;S._put([DinoSwim.THING.top]);});await p.keyboard.down("ArrowUp");const ok=await waitFor(p,()=>DinoSwim.sv().c===1,{timeout:8000});await p.keyboard.up("ArrowUp");await T(ok,tag+": the arrow keys swim too");await free();}
    await E(()=>{const x=DinoSwim.sv();x.n=11;x.c=2;Dino.go("map");Dino.go("swim");});await free();await T(await E(()=>DinoSwim._S().id==="basilo"),tag+": for the last pages he is the long whale");
    await E(()=>DinoSwim._S()._put([DinoSwim.THING.sand]));await go("sand",()=>!!document.querySelector(".dnw-o [data-ok]"));
    await T(await waitFor(p,()=>DinoSwim.sv().n===12&&document.querySelector(".dnw-o h2"),{timeout:9000})&&await E(()=>document.querySelector(".dnw-o h2").textContent===DinoSwim.PAGES[11]),tag+": the twelfth page");
    await p.click("[data-ok]");await T(await waitFor(p,()=>document.querySelectorAll(".dnw-g .on").length===12),tag+": the book is full");await p.click("[data-ok]");await T(await free()&&await E(()=>document.querySelector(".dnw-book").textContent.includes("0 / 3")&&DinoSwim._S().id==="paki"),tag+": and the sea is still there");
    await p.click(".dnw-book");await T(await waitFor(p,()=>document.querySelectorAll(".dnw-g .on").length===12),tag+": the button opens the book");await p.locator(".dnw-g button").nth(3).click();await T(await E(()=>document.querySelector(".dnw-w").textContent===DinoSwim.PAGES[3]),tag+": a page can be heard again");
    await p.click("[data-ok]");await p.click("#dnBack");await T(await waitFor(p,()=>Dino.cur()==="map"&&DinoSwim._S()===null),tag+": back goes to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
