// Track Detective (app/dino/track.js): the clues are fair for every dinosaur, he follows the trail with a finger, reads the
// clues, a wrong tap costs nothing, the one who did it jumps out, and its footprint is kept.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino track");
  for(const vp of [{width:1024,height:768},{width:768,height:1024}]){
    const tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:4}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    if(vp.width===1024){
      const fair=await E(()=>{const all=WCV.dinos.list.filter(d=>d.kind!=="reptile").map(d=>d.id),bad=[],val=DinoTrack._val;
        for(let n=0;n<320;n++){const c=DinoTrack._make(all[n%16],all);if(!c){bad.push("no case "+all[n%16]);continue;}
          if(new Set(c.sus).size!==4||c.sus.indexOf(c.id)<0||c.clues.length!==3)bad.push(c.id);let left=c.sus.slice();
          for(const q of c.clues){const v=val(q.k,c.id),o=left.filter(x=>val(q.k,x)!==v);if(v==null||left.some(x=>val(q.k,x)==null)||o.length!==1||o[0]!==q.out)bad.push(c.id+": "+q.t);left=left.filter(x=>x!==q.out);}
          if(left.join()!==c.id)bad.push(c.id+" is not the one left");}return bad;});
      t.ok(!fair.length,"320 cases: every clue rules out exactly one, and the one left did it "+fair.slice(0,3));
      t.ok(await E(()=>WCV.dinos.sites[0].dinos.every(i=>DinoTrack._make(i,WCV.dinos.sites[0].dinos))),"the first four dinosaurs are enough for a case");
      // four is a sight word here; meat, tail and beak are words he reads at the digs
      const hard=await E(()=>Object.keys(DinoTrack.CLUE).map(k=>[DinoTrack.CLUE[k].yes,DinoTrack.CLUE[k].no]).flat().map(s=>Decode.check(s,6).filter(x=>!x.ok&&!/^(four|meat|tail|beak)$/i.test(x.w)).map(x=>x.w)).flat());
      t.ok(!hard.length,"every clue is readable at level 6 "+hard);
      const D=await E(()=>{const f=(k,id)=>DinoTrack._val(k,id),b=[];WCV.dinos.list.forEach(d=>{const m=f("meat",d.id);if(m===1&&d.diet!=="meat"||m===0&&d.diet!=="plants")b.push(d.id+" diet");});return b;});
      t.ok(!D.length,"what the clues say about food agrees with the field guide "+D);}
    await E(()=>{["trex","tri"].forEach(id=>{const x=DinoS().dinos[id];x.bones=DinoKit.dino(id).bones.slice();x.built=true;});Dino.open();});
    await waitFor(p,'[data-go="track"]');await p.click('[data-go="track"]');
    t.ok(await waitFor(p,()=>Dino.cur()==="track"&&document.querySelectorAll(".dntk-s").length===4),tag+": Tracks opens a case with four suspects");
    t.ok(await E(()=>[...document.querySelectorAll(".dntk-s")].every(b=>{const r=b.getBoundingClientRect(),n=b.querySelector(".nm");return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1&&r.height>=120&&n.scrollWidth<=n.clientWidth+1;})),tag+": the cards and their names fit");
    const box=await p.locator(".dntk-top canvas").boundingBox(),name=await E(()=>DinoTrack._S().case.id);
    // slide the glass along with the finger down, until a clue stops the trail
    const follow=async()=>{for(let i=0;i<60;i++){const q=await E(()=>{const S=DinoTrack._S();return{ph:S.phase,n:S.n,at:S._at(S.n)};});if(q.ph!=="walk")return true;
      await p.mouse.move(box.x+q.at.x,box.y+q.at.y);await p.mouse.down();await p.waitForTimeout(60);await p.mouse.move(box.x+q.at.x+4,box.y+q.at.y);await p.mouse.up();await p.waitForTimeout(90);}return false;};
    const g0=await E(()=>state.gems);
    for(let c=0;c<3;c++){
      t.ok(await follow()&&await waitFor(p,".dntk-clue[data-ans]"),`${tag}: the trail leads to clue ${c+1}`);
      const a=await E(()=>{const S=DinoTrack._S();return{ans:document.querySelector(".dntk-clue").dataset.ans,bad:S.case.id};});await p.waitForTimeout(350);
      if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/track-clue${c+1}-${tag}.png`});
      t.ok(await E(()=>{const r=document.querySelector(".dntk-clue").getBoundingClientRect(),o=document.querySelector(".dntk-top").getBoundingClientRect();return r.top>=o.top&&r.bottom<=o.bottom&&r.left>=0&&r.right<=innerWidth;}),`${tag}: clue ${c+1} fits`);
      if(c===1){const g=await E(()=>state.gems);await p.click(`[data-s="${a.bad}"]`);t.ok(await E(g=>state.gems===g&&DinoTrack._S().phase==="clue"&&!document.querySelector(".dntk-s.hint"),g),tag+": a wrong tap takes nothing away");
        await p.click(`[data-s="${a.bad}"]`);t.ok(await E(x=>document.querySelector(".dntk-s.hint").dataset.s===x,a.ans),tag+": a second one shows which");}
      await p.click(`[data-s="${a.ans}"]`);t.ok(await waitFor(p,x=>document.querySelector(`[data-s="${x}"]`).classList.contains("out")&&DinoTrack._S().phase==="walk"&&!document.querySelector(".dntk-clue"),{arg:a.ans}),`${tag}: clue ${c+1} rules one out`);}
    await follow();await p.waitForTimeout(1500);if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/track-out-${tag}.png`});
    t.ok(await waitFor(p,".dntk-won",{timeout:8000})&&await E(n=>DinoS().tracks[n]===1,name),tag+": solved, and the footprint is kept");
    t.ok(await E(()=>state.gems)===g0+2+2,tag+": gems: two clues right the first time, two for the case ("+(await E(()=>state.gems)-g0)+")");
    await p.waitForTimeout(500);if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/track-won-${tag}.png`});
    t.ok(await E(()=>{const r=document.querySelector(".dntk-won").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth;}),tag+": the collection fits");
    await p.click(".dntk-won [data-n]");t.ok(await waitFor(p,n=>!document.querySelector(".dntk-won")&&DinoTrack._S().phase==="walk"&&DinoTrack._S().n===0&&DinoTrack._S().case.id!==n,{arg:name}),tag+": the next case is someone new");
    // the arrow keys move the glass too
    const x0=await E(()=>DinoTrack._S().lens.x);await p.keyboard.down("ArrowRight");await p.waitForTimeout(400);await p.keyboard.up("ArrowRight");t.ok(await E(()=>DinoTrack._S().lens.x)>x0+40,tag+": arrow keys move the glass");
    await p.click("#dnBack");t.ok(await waitFor(p,()=>Dino.cur()==="map"&&DinoTrack._S()===null),tag+": back goes to the map");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
