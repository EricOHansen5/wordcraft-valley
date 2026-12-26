// Dino Island's dig (app/dino/dig.js), played with a real pointer: radar, pick, brush, a bone's tag, the tray, coming back.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{
  const t=check("dino dig"),L=await launch({seed:{gems:5,settings:{goal:0}},viewport:{width:1024,height:768}}),p=L.page;
  const open=id=>p.evaluate(i=>{Dino.open();return Dino.go("dig",{id:i});},id);
  const look=()=>p.evaluate(()=>{const S=DinoDig._S();if(!S)return null;const r=S.body.getBoundingClientRect(),l=S.L.p,g=S.target;
    let rock=null,cell=null;if(g){for(const k of g.cells){const i=S.rockAt[k];if(i>=0&&!rock)rock={x:S.rocks[i].x,y:S.rocks[i].y,hp:S.rocks[i].hp};if(!cell&&i<0&&(S.clay[k]>.32||S.sand[k]>.4))cell=k;}}
    return{ox:r.left+l.x,oy:r.top+l.y,w:l.w,h:l.h,tool:S.tool,phase:S.phase,rock,cell:cell==null?null:{x:(cell%S.gw+.5)*10,y:(Math.floor(cell/S.gw)+.5)*10},t:g&&{w:g.w,x:g.x,y:g.y,size:g.size,share:g.share},known:S.bones.filter(b=>b.known).length,found:S.bones.filter(b=>b.found).map(b=>b.w)};});
  // he spells the word: its sounds, tapped in order
  const right=async()=>{if(!await waitFor(p,()=>!!document.querySelector("#ovDinoAsk .wbank .lt"),{timeout:8000}))return false;
    return p.evaluate(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),a=h.dataset.ans;JSON.parse(h.dataset.tiles).forEach(ph=>[...h.querySelectorAll(".wbank .lt:not(.used)")].find(b=>b.dataset.ph===ph).click());return a;});};
  const settled=()=>waitFor(p,()=>{const S=DinoDig._S();return S&&(S.phase==="dig"||S.phase==="done")&&!document.querySelector("#ovDinoAsk");},{timeout:9000});
  // breaks every rock over the bone he is after, with real taps
  const crack=async()=>{let n=0;for(;n<60;n++){const s=await look();if(!s.rock||s.phase!=="dig")break;if(s.tool!=="pick")await p.click('.dnd-tool[data-tool="pick"]');await p.mouse.click(s.ox+s.rock.x,s.oy+s.rock.y);await p.waitForTimeout(40);}return n;};

  t.ok(await open("trex"),"the dig opens");
  let s=await look();
  t.ok(s&&s.phase==="dig"&&s.tool==="radar"&&s.known===0,"it starts with the radar and nothing found");
  const sizes=await p.evaluate(()=>[...document.querySelectorAll(".dnd-tool")].map(b=>{const r=b.getBoundingClientRect();return Math.min(r.width,r.height);}));
  t.ok(sizes.length===3&&sizes.every(x=>x>=56),"three tools, all big enough to tap: "+sizes.map(Math.round));
  await p.click('.dnd-tool[data-tool="radar"]');
  t.ok(await waitFor(p,()=>!!DinoDig._S().target&&DinoDig._S().tool!=="radar"),"the radar finds a bone and hands him the next tool");
  s=await look();const word=s.t.w;
  t.ok(!!s.rock&&s.tool==="pick","there is rock over it, and he holds the pick");
  // the brush cannot move rock, and says so by handing over the pick
  await p.click('.dnd-tool[data-tool="brush"]');await p.mouse.move(s.ox+s.rock.x-8,s.oy+s.rock.y);await p.mouse.down();
  for(let i=0;i<40;i++)await p.mouse.move(s.ox+s.rock.x+(i%2?9:-9),s.oy+s.rock.y+(i%3-1)*3,{steps:2});
  t.ok(await waitFor(p,()=>DinoDig._S().tool==="pick"),"brushing rock ends with the pick in his hand");await p.mouse.up();
  const taps=await crack();s=await look();
  t.ok(taps>=2&&!s.rock,`the pick breaks the rock over the bone (${taps} taps)`);
  // brush: real strokes over the bone until it pops
  await p.click('.dnd-tool[data-tool="brush"]');const g0=(await look()).t.share;let mid=0,tink=false;
  for(let i=0;i<120;i++){s=await look();if(s.phase!=="dig")break;if(s.t.share>.3)mid=Math.max(mid,s.t.share);
    if(!tink&&s.t.share>.35){tink=true;const at=await p.evaluate(()=>{const S=DinoDig._S(),b=S.target,k=b.cells.find(k=>S.rockAt[k]<0&&S.clay[k]<.2&&![[0,0]].some(()=>S.rocks.some(r=>r.hp>0&&Math.hypot(r.x-(k%S.gw+.5)*10,r.y-(Math.floor(k/S.gw)+.5)*10)<r.r+20)));return k==null?null:{x:(k%S.gw+.5)*10,y:(Math.floor(k/S.gw)+.5)*10};});
      if(at){const a=s.t.share;await p.click('.dnd-tool[data-tool="pick"]');await p.mouse.move(s.ox+at.x,s.oy+at.y);await p.mouse.down();await p.waitForTimeout(700);await p.mouse.up();const r=await p.evaluate(()=>({n:DinoDig._S().tink,sh:DinoDig._S().target.share}));
        t.ok(r.n===1&&r.sh>=a,"the pick on a bone goes tink, once however slow the tap, and nothing is lost ("+[r.n,a,r.sh]+")");t.ok(await waitFor(p,()=>DinoDig._S().tool==="brush"),"and the brush comes back by itself");}}
    const c=s.cell||s.t;await p.mouse.move(s.ox+c.x-45,s.oy+c.y-8);await p.mouse.down();for(let k=0;k<4;k++)await p.mouse.move(s.ox+c.x+(k%2?-45:45),s.oy+c.y+k*6,{steps:8});await p.mouse.up();}
  t.ok(g0<.5&&mid>.3,"brushing uncovers it bit by bit");
  t.ok(await waitFor(p,()=>DinoDig._S().phase!=="dig"),"uncovered, the bone pops up");
  t.ok(await right()===word,"its tag asks for its own word: "+word);
  await settled();
  t.ok(await p.evaluate(w=>DinoS().dinos.trex.bones.join()===w&&DinoS().tut.dig===true,word),"the bone is saved at once, and the first-time help is done");
  // leaving half way
  await p.click("#dnBack");t.ok(await p.evaluate(()=>DinoDig._S()===null),"leaving puts everything away");
  await open("trex");s=await look();t.ok(s.found.join()===word&&s.phase==="dig","coming back: the found bone is in the tray, the others are still buried");
  // turning the iPad
  await p.setViewportSize({width:768,height:1024});await p.waitForTimeout(500);
  t.ok(await p.evaluate(()=>{const S=DinoDig._S(),l=S.L;return !l.land&&l.p.x>=0&&l.p.x+l.p.w<=l.W&&l.p.y+l.p.h<=l.ty&&S.bones.every(b=>b.x>0&&b.y>0&&b.x<l.p.w&&b.y<l.p.h);}),"it fits when the iPad is turned");
  // half brushed, then turned: his brushing is kept
  const kept=await p.evaluate(()=>{const S=DinoDig._S(),b=S.bones.find(b=>!b.found);b.cells.forEach((k,i)=>{const r=S.rockAt[k];if(r>=0){S.rocks[r].hp=0;S.rockAt.forEach((v,j)=>{if(v===r)S.rockAt[j]=-1;});}if(i<b.cells.length*.5)S.sand[k]=S.clay[k]=0;});S.check=true;return b.w;});
  await waitFor(p,w=>DinoDig._S().bones.find(b=>b.w===w).share>=.45,{arg:kept});await p.setViewportSize({width:1024,height:768});await p.waitForTimeout(400);
  const ks=await p.evaluate(w=>DinoDig._S().bones.find(b=>b.w===w).share,kept);t.ok(ks>=.4&&ks<.85,"turning it keeps what he has brushed: "+ks.toFixed(2));
  // turned while the tag's question is up, with an arrow key held down: the bone still counts, once
  await p.keyboard.down("ArrowLeft");await p.evaluate(w=>DinoDig._reveal(w),kept);await waitFor(p,()=>!!document.querySelector("#ovDinoAsk .wbank .lt"),{timeout:8000});
  await p.keyboard.up("ArrowLeft");await p.setViewportSize({width:768,height:1024});await p.waitForTimeout(400);const g2=await p.evaluate(()=>[state.gems,state.wordsRead]);await right();await settled();
  t.ok(await p.evaluate(([w,g])=>{const S=DinoDig._S(),b=S.bones.find(b=>b.w===w);return b.found&&b.inTray&&DinoS().dinos.trex.bones.join().split(w).length===2&&state.gems===g[0]+1&&state.wordsRead===g[1]+1;},[kept,g2]),"turned during the question: the bone is in the tray, paid and counted once");
  t.ok(await p.evaluate(()=>!DinoDig._S().keys.l),"a key let go under the question is let go");
  // a surprise
  const gem=await p.evaluate(()=>{const S=DinoDig._S(),o=S.items.find(o=>o.kind==="gem");S.bones.forEach(()=>0);o.cells.forEach(k=>{const r=S.rockAt[k];if(r>=0){S.rocks[r].hp=0;S.rockAt.forEach((v,i)=>{if(v===r)S.rockAt[i]=-1;});}S.sand[k]=S.clay[k]=0;});S.check=true;return{x:o.x,y:o.y,g:state.gems};});
  await waitFor(p,()=>DinoDig._S().items.find(o=>o.kind==="gem").ready);s=await look();await p.mouse.click(s.ox+gem.x,s.oy+gem.y);
  t.ok(await p.evaluate(g=>state.gems===g+1&&DinoS().dinos.trex.finds.includes("gem"),gem.g),"a buried gem pays one gem, once");
  // never stuck
  await p.evaluate(()=>{DinoDig._S().idle=12.1;});t.ok(await waitFor(p,()=>DinoDig._S().hint>=1&&!!document.querySelector(".dnd-tool.glow")),"after 12 s without luck the ring and a glowing tool help");
  // a wrong word costs nothing
  await p.evaluate(()=>{const S=DinoDig._S();DinoDig._reveal(S.bones.find(b=>!b.found).w);});
  await waitFor(p,()=>!!document.querySelector("#ovDinoAsk .wbank .lt"),{timeout:8000});
  t.ok(await p.evaluate(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),n=JSON.parse(h.dataset.tiles).length;return !h.querySelector(".wwopt")&&h.querySelectorAll(".wslot").length===n&&h.querySelectorAll(".wbank .lt").length===n+2&&!!h.querySelector(".dnart").firstElementChild;}),"the word is spelled: a box for each sound, and two sounds too many to pick from");
  const wrongSnd=()=>p.evaluate(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),t=JSON.parse(h.dataset.tiles);[...h.querySelectorAll(".wbank .lt")].find(b=>b.dataset.ph!==t[0]&&t.indexOf(b.dataset.ph)<0).click();});
  await wrongSnd();t.ok(await p.evaluate(()=>!!document.querySelector("#ovDinoAsk")&&DinoS().dinos.trex.bones.length===2&&!document.querySelector("#ovDinoAsk .wslot.filled")&&!document.querySelector("#ovDinoAsk .lt.glow")),"a wrong sound: nothing is lost, and he tries again");
  await wrongSnd();t.ok(await p.evaluate(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),g=h.querySelectorAll(".lt.glow");return g.length===1&&g[0].dataset.ph===JSON.parse(h.dataset.tiles)[0];}),"after two, the right sound glows");
  const g3=await p.evaluate(()=>state.gems);await right();await settled();t.ok(await p.evaluate(()=>state.gems)===g3,"found after a miss: no gem, but the bone is his");
  // two bones clean at once: the second comes up by itself
  await p.evaluate(()=>{const S=DinoDig._S(),l=S.bones.filter(b=>!b.found);l.forEach(b=>DinoDig._reveal(b.w));});
  await right();await settled();t.ok(await waitFor(p,()=>DinoDig._S().phase!=="dig"),"two uncovered at once: the second does not wait");await right();await settled();

  t.ok(await p.evaluate(()=>DinoS().dinos.trex.bones.length===5&&DinoDig._S().phase==="done"),"all five bones are found");
  t.ok(!!await p.$(".dnd-go"),"a big button leads to the Lab");
  await p.click(".dnd-go",{force:true});t.ok(await p.evaluate(()=>!Dino.screens.lab||Dino.cur()==="lab"),"and it opens the Lab");
  // every dinosaur's pit can be finished: each bone has squares to uncover and lies inside the pit
  const bad=await p.evaluate(()=>WCV.dinos.list.filter(d=>{Dino.go("dig",{id:d.id});const S=DinoDig._S();return !S||S.bones.some(b=>!b.found&&(b.cells.length<12||b.x<0||b.x>S.L.p.w||b.y<0||b.y>S.L.p.h));}).map(d=>d.id));
  t.ok(!bad.length,"all sixteen pits are sound "+bad);
  const wrong=await p.evaluate(()=>Object.keys(WCV.dinos.words).filter(w=>{const l=[w].concat(WCV.dinos.words[w].look);return l.length!==3||new Set(l).size!==3;}));
  t.ok(!wrong.length,"every tag has one right word and two others "+wrong);
  t.ok(!L.errs.length,"no page errors: "+L.errs.join(" | "));
  await L.close();t.done();
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
