// His museum (app/dino/hall.js): it opens with eight stars in Whale Valley; he puts skeletons on show, makes each label from
// pieces of the animal's line, and answers visitors by tapping a skeleton that fits. A wrong tap costs nothing.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino hall");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:6}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const all=()=>E(()=>WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;}));
    if(wide){
      const r=await E(()=>{const out=[],H=DinoHall,L=WCV.dinos.list,F=WCV.dinos.facts;
        H.ASK.forEach(a=>{if(Decode.check(a.t,6).some(x=>!x.ok))out.push("too hard: "+a.t);const n=L.filter(a.f).length;if(n<2||n>L.length-2)out.push(a.k+" fits "+n);if(a.t.split(" ").length>20||/\d/.test(a.t))out.push("line: "+a.t);});
        if(Decode.check("Where is the",6).some(x=>!x.ok))out.push("where");
        L.forEach(d=>{const t=F[d.id].read;if(!t)return out.push("no line: "+d.id);[2,3,4,5].forEach(k=>{const c=H.cut(t,k);if(c.join(" ")!==t||c.length!==Math.min(k,t.split(" ").length)||c.some(x=>!x))out.push("cut "+d.id+" "+k);});});
        if([0,3,4,9,10,19,20,79].map(H.pieces).join()!=="2,2,3,3,4,4,5,5")out.push("pieces");
        const ids=["trex","tri","steg","tylo","dunk","raptor"],seen={};for(let i=0;i<300;i++){const q=H._make(ids,i%30);if(!q){out.push("no question");break;}seen[q.k]=1;if(!q.fit.length||q.fit.length>=ids.length||q.fit.some(f=>ids.indexOf(f)<0))out.push("fit "+q.text);
          const a=H.ASK.find(x=>x.k===q.k);if(a&&a.from>i%30)out.push("too soon: "+q.text);if(a&&q.fit.join()!==ids.filter(id=>a.f(L.find(d=>d.id===id))).join())out.push("wrong fit "+q.text);if(q.k==="name"&&q.text!=="Where is the "+L.find(d=>d.id===q.fit[0]).short+"?")out.push("name "+q.text);}
        if(H._make(["trex"],30)||H._make([],30))out.push("a question for one animal");if(H._make(["trex","raptor"],0).k!=="name")out.push("two alike");
        return{out,kinds:Object.keys(seen).length};});
      t.ok(!r.out.length&&r.kinds>=8,"the questions can be read, fit what they say, and come no sooner than they should ("+r.kinds+" kinds) "+r.out.slice(0,3));
      await all();
      t.ok(await E(()=>{const r=[undefined,5,"x",[],{on:"no",v:-2},{on:["trex","trex","nope",7,"tri"],v:3.7}].map(v=>{DinoS().hall=v;const x=DinoHall.sv();return x.on.join("+")+"/"+x.v;}).join();DinoS().hall={};return r;})==="/0,/0,/0,/0,/0,trex+tri/3","a save without a museum, or with a broken one, opens");
      await E(()=>WCV.dinos.list.forEach(d=>{delete DinoS().dinos[d.id];}));
    }
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;});const ids=WCV.dinos.sites.find(s=>s.id==="whale").dinos;ids.forEach((id,i)=>{DinoS().dinos[id].runs=i<3?1:0;});Object.assign(DinoS().tut,{all:80,treks:1,nights:1,beaches:1,swims:1,nests:1});Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    t.ok(await E(()=>Dino.siteStars(19)===7&&!DinoHall.open()&&!document.querySelector("[data-hall]")&&(Dino.go("hall"),Dino.cur()==="map")),tag+": with seven stars in Whale Valley there is no museum yet");
    await E(()=>{DinoS().dinos.basilo.runs=1;Dino.go("map");});t.ok(await waitFor(p,"[data-hall]"),tag+": with eight it is on the map");
    t.ok(await E(()=>{const m=document.querySelector("[data-hall]").getBoundingClientRect(),o=[...document.querySelectorAll(".dnturn")].filter(x=>x.offsetParent).map(x=>x.getBoundingClientRect());return m.left>=0&&m.top>=0&&m.right<=innerWidth&&o.every(r=>r.right<m.left||r.left>m.right||r.bottom<m.top||r.top>m.bottom);}),tag+": its button is clear of the arrows");
    await p.tap("[data-hall]");const free=()=>waitFor(p,()=>Dino.cur()==="hall"&&DinoHall._S()&&!DinoHall._S()._card(),{timeout:9000});t.ok(await free()&&await E(()=>document.querySelectorAll(".dnh-s.no").length===6&&!document.querySelector(".dnh-q").dataset.ans),tag+": an empty room with six stands, and no visitor yet");
    const g0=await E(()=>state.gems);
    // a skeleton on show, and its label
    const put=async(id,wrong)=>{await p.tap(".dnh-s.no");await waitFor(p,`.dnh-p [data-id="${id}"]`);await p.waitForTimeout(400);await p.tap(`.dnh-p [data-id="${id}"]`);await waitFor(p,".dnh-t [data-t]");await p.waitForTimeout(400);
      if(wrong)for(let i=0;i<2;i++){const a=await E(()=>document.querySelector(".dnh-t").dataset.ans.split("|"));await E(w=>[...document.querySelectorAll(".dnh-t [data-t]")].find(x=>x.dataset.t===w).click(),a[1]);await p.waitForTimeout(150);}
      for(let i=0;i<8;i++){const a=await E(()=>{const b=document.querySelector(".dnh-t");return b&&b.dataset.ans?b.dataset.ans.split("|"):[];});if(!a.length||!a[0])break;await E(w=>[...document.querySelectorAll(".dnh-t [data-t]")].find(x=>x.dataset.t===w).click(),a[0]);await p.waitForTimeout(80);}};
    await p.tap(".dnh-s.no");await waitFor(p,".dnh-p [data-id]");t.ok(await E(()=>document.querySelectorAll(".dnh-p [data-id]").length===80),tag+": he can pick any animal he has built");await p.waitForTimeout(400);await p.tap(".dnh-x");await free();
    await put("steg",true);
    t.ok(await E(()=>{const b=document.querySelector(".dnh-t");return b.dataset.tiles.split("|").length===2&&document.querySelector(".dnh-l").textContent===WCV.dinos.facts.steg.read&&DinoHall.sv().on.join()==="steg";})&&await E(()=>state.gems)===g0,tag+": the label is made from two pieces; a wrong piece costs nothing, and gives no gem");
    t.ok(await E(()=>{const c=document.querySelector(".dnh-c").getBoundingClientRect();return c.top>=0&&c.bottom<=innerHeight&&c.right<=innerWidth;}),tag+": the label card fits the screen");
    await p.waitForTimeout(400);await p.tap(".dnh-t [data-ok]");await free();t.ok(await E(()=>document.querySelector('.dnh-s[data-id="steg"] span').textContent==="Stegosaurus"&&!document.querySelector(".dnh-q").dataset.ans),tag+": it stands in the room; one skeleton brings no visitor");
    await put("trex");t.ok(await E(()=>state.gems)===g0+1,tag+": a label right the first time is a gem");await p.waitForTimeout(400);await p.tap(".dnh-t [data-ok]");await free();
    t.ok(await E(()=>{const q=DinoHall._S().q,h=document.querySelector(".dnh-q");return q&&h.dataset.ans===q.fit.join(",")&&document.querySelector(".dnh-n").textContent===q.text;}),tag+": with two, a visitor asks");
    // a visitor's question
    await E(()=>DinoHall._S()._ask("plants"));t.ok(await E(()=>document.querySelector(".dnh-q").dataset.ans==="steg"&&document.querySelector(".dnh-n").textContent==="Which one ate plants?"),tag+": a question to read");
    const g1=await E(()=>state.gems);await p.tap('.dnh-s[data-id="trex"]');t.ok(await E(()=>DinoHall._S().miss===1&&!document.querySelector(".dnh-n.lit")&&DinoHall.sv().v===0),tag+": the wrong skeleton costs nothing");
    await p.waitForTimeout(500);await p.tap('.dnh-s[data-id="trex"]');t.ok(await E(()=>document.querySelector(".dnh-n.lit")&&document.querySelector('.dnh-s[data-id="steg"]').classList.contains("glow")&&state.gems)===g1,tag+": the second time the question lights up and the right one glows");
    await p.tap('.dnh-s[data-id="steg"]');t.ok(await waitFor(p,".dnh-o [data-ok]")&&await E(()=>DinoHall.sv().v===1&&document.querySelector(".dnh-l").textContent===WCV.dinos.facts.steg.read&&state.gems)===g1,tag+": the right one shows its label, and a visitor is counted");
    await p.waitForTimeout(400);await p.tap(".dnh-o [data-ok]");await free();await E(()=>DinoHall._S()._ask("noplants"));await p.tap('.dnh-s[data-id="trex"]');await waitFor(p,".dnh-o [data-ok]");t.ok(await E(()=>state.gems)===g1+1&&await E(()=>DinoHall.sv().v)===2,tag+": right the first time is a gem");
    await p.waitForTimeout(400);if(wide){await p.keyboard.press("Enter");}else await p.tap(".dnh-o [data-ok]");t.ok(await free(),tag+(wide?": Enter goes on to the next visitor":": and on to the next visitor"));
    // rooms
    await E(()=>{DinoHall.sv().on=["steg","trex","tri","tylo","dunk"];Dino.go("map");Dino.go("hall");});await free();t.ok(await E(()=>DinoHall.rooms()===1&&document.querySelector('[data-r="1"]').disabled&&document.querySelectorAll(".dnh-s.no").length===1),tag+": five on show, one stand left");
    await put("mam");await p.waitForTimeout(400);await p.tap(".dnh-t [data-ok]");await free();t.ok(await E(()=>DinoHall.rooms()===2&&DinoHall._S().room===0&&!document.querySelector('[data-r="1"]').disabled&&document.querySelectorAll(".dnh-s.no").length===0),tag+": a full room opens the next");
    t.ok(await E(()=>{const g=document.querySelector(".dnh-g").getBoundingClientRect(),q=document.querySelector(".dnh-q").getBoundingClientRect(),n=document.querySelector(".dnh-n");return q.bottom<=innerHeight+1&&g.bottom<=q.top+1&&n.scrollWidth<=n.clientWidth+2&&[...document.querySelectorAll(".dnh-s")].every(s=>{const r=s.getBoundingClientRect(),i=s.querySelector("img").getBoundingClientRect();return r.height>90&&i.height>40&&r.right<=innerWidth+1;});}),tag+": six skeletons, their names and the question fit the screen");
    await p.tap('[data-r="1"]');t.ok(await E(()=>DinoHall._S().room===1&&document.querySelectorAll(".dnh-s.no").length===6&&!DinoHall._S().q),tag+": the new room is empty");
    await p.tap("#dnBack");await waitFor(p,()=>Dino.cur()==="map"&&DinoHall._S()===null);await E(()=>Dino.go("hall"));await free();t.ok(await E(()=>DinoHall.sv().on.length===6&&DinoHall.sv().v===2),tag+": leaving and coming back loses nothing");
    await E(()=>{DinoHall.sv().on=WCV.dinos.list.map(d=>d.id);Dino.go("map");Dino.go("hall");});await free();t.ok(await E(()=>DinoHall.rooms()===14&&DinoHall._S().room===13&&document.querySelectorAll(".dnh-s[data-id]").length===2&&document.querySelectorAll(".dnh-s.no").length===0),tag+": all eighty on show fill fourteen rooms, and no stand is left over");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
