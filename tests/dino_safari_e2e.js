// Photo Safari (app/dino/safari.js): on every island he reads a card and taps the one animal it tells of. Every card has one
// answer and no part to spare, five pictures fill a page, a page a day, and old or broken saves open.
"use strict";
const {launch,check,waitFor}=require("./lib");
const shots=process.env.SHOTS;
(async()=>{const t=check("dino safari");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:8}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    const shot=n=>shots?p.screenshot({path:shots+"/safari-"+n+"-"+tag+".png"}):null;
    await E(()=>{window._said=[];const say=Sound.speak;Sound.speak=function(x){_said.push(x);return say.apply(this,arguments);};Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    await E(()=>DinoMap._S().site(0));t.ok(await E(()=>/\u{1F512}/u.test(document.querySelector("[data-safari]").textContent)),tag+": locked while its animals are not all alive");
    await p.click("[data-safari]");t.ok(await E(()=>Dino.cur()==="map"&&_said.indexOf(DinoSafari.LINES.locked)>=0),tag+": and it says why");
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;x.runs=1;x.book=true;});});
    if(wide){
      const r=await E(()=>{const out=[],D=DinoSafari,seen={},lvl={};
        Object.keys(D.LINES).forEach(k=>{if(/\d/.test(D.LINES[k])||D.LINES[k].split(" ").length>20)out.push("line "+k);});
        WCV.dinos.sites.forEach(s=>[0,1,2].forEach(lv=>{for(let i=0;i<60;i++){const q=D.make(s.id,lv),ok=q.A.map((a,j)=>D.fits(q.c,a)?j:-1).filter(j=>j>=0),neg=q.c.filter(c=>c.neg).length;
          if(q.A.length!==6||ok.length!==1||ok[0]!==q.ans)out.push("one answer: "+q.text);
          // leave any part of the card out, and there are two that fit
          q.c.forEach((c,j)=>{if(q.A.filter(a=>D.fits(q.c.filter((x,k)=>k!==j),a)).length<2)out.push("a part to spare: "+q.text);});
          if(q.c.length!==lv+1||neg>(lv===2?1:0))out.push("parts "+q.text);if(neg)seen.not=1;else if(lv===2)seen.three=1;
          if(q.A.some(a=>s.dinos.indexOf(a.id)<0||D.vals("place",s.id).indexOf(a.place)<0))out.push("an animal or a place of another island "+s.id);
          if(!/^[A-Z][a-z ]+\.$/.test(q.text)||/ {2}/.test(q.text)||q.text.split(" ").length>18)out.push("text: "+q.text);
          const h=Math.max(...Decode.check(q.text,12).map(x=>x.t));lvl[h]=(lvl[h]||0)+1;if(h>10)out.push("too hard: "+q.text);
          q.segs.forEach(g=>g.t.split(" ").forEach(w=>{const b=w.toLowerCase().replace(/[^a-z]/g,"");if(D.voiceLines().indexOf(b)<0)out.push("no voice for "+b);}));}}));
        if(!seen.not||!seen.three)out.push("gold has both kinds");if(!((lvl[8]||0)+(lvl[9]||0)+(lvl[10]||0)>3600*.5))out.push("level "+JSON.stringify(lvl));
        [undefined,3,"x",[],{hell:4},{hell:{m:9,pics:"no"}},{hell:{m:1,pics:[["nope","trex|red|big|sleep|rock","trex|red|big|sleep|weed",7],3,["trex|red|big|sleep|rock"]]}}].forEach(v=>{DinoS().safari=v;const x=D.sv("hell");if(!(x.m>=0&&x.m<=3)||x.pics.length!==3||x.pics.some(l=>!Array.isArray(l)||l.length>5))out.push("save "+JSON.stringify(v));if(v&&v.hell&&v.hell.m===1&&v.hell.pics&&(x.pics[0].length!==1||x.pics[2].length))out.push("pictures kept");});
        DinoS().safari={};return [...new Set(out)];});
      t.ok(!r.length,"cards, levels, words and saves "+r.slice(0,6).join(" | "));
    }
    await E(()=>{DinoS().tut={treks:1,nights:1,swims:1,halls:1,deeps:1};_said.length=0;Dino.go("map");});t.ok(await E(()=>_said.indexOf(DinoSafari.LINES.open)>=0),tag+": the map tells about it once");
    await E(()=>{WCV.dinos.sites.forEach(s=>DinoDeep.sv(s.id).m=3);DinoMap._S().site(18);});await waitFor(p,()=>document.querySelector("[data-safari]").getBoundingClientRect().height>=56);
    t.ok(await E(()=>{const r=document.querySelector(".dncards .in").getBoundingClientRect();return document.querySelector("[data-safari]").classList.contains("now")&&r.top>=0&&r.bottom<=innerHeight+1;}),tag+": the fullest island card fits, and its Safari button glows");await shot("card");
    await E(()=>DinoMap._S().site(0));await p.click("[data-safari]");await waitFor(p,()=>Dino.cur()==="safari");
    t.ok(await E(()=>{const g=document.querySelector("[data-go]").getBoundingClientRect();return document.querySelectorAll("[data-f]").length===3&&g.height>=56&&g.bottom<=innerHeight;}),tag+": an album of three pages, and a Go button on the screen");await shot("album0");
    await p.click("[data-go]");await waitFor(p,()=>DinoSafari._S()&&DinoSafari._S().q&&DinoSafari._S()._at(5));
    const tapIt=async i=>{const q=await E(i=>{const r=document.querySelector(".dsf-top canvas").getBoundingClientRect(),a=DinoSafari._S()._at(i);return{x:r.left+a.x,y:r.top+a.y};},i);await p.touchscreen.tap(q.x,q.y);};
    // wrong ones cost nothing: the second one lights the part that rules it out, and the words can be tapped
    const gems=await E(()=>state.gems),w=await E(()=>(DinoSafari._S().q.ans+1)%6);await tapIt(w);t.ok(await waitFor(p,()=>DinoSafari._S().miss===1&&!DinoSafari._S()._busy()&&_said.indexOf(DinoSafari.LINES.again)>=0),tag+": a wrong one: read it again");
    await tapIt(w);t.ok(await waitFor(p,()=>DinoSafari._S().miss===2&&document.querySelectorAll(".dsf-n s.lit").length>=1),tag+": twice: that part of the card lights up");
    t.ok(await E(g=>state.gems===g&&DinoSafari.sv("hell").pics[0].length===0,gems),tag+": and nothing is lost");await shot("play0");
    await tapIt(await E(()=>DinoSafari._S().q.ans));t.ok(await waitFor(p,()=>DinoSafari.sv("hell").pics[0].length===1&&document.querySelector(".dsf-p")),tag+": the right one: a picture");await shot("photo");
    // leaving half way keeps it
    await waitFor(p,()=>!DinoSafari._S()._busy());await p.click("#dnBack");t.ok(await E(()=>Dino.cur()==="safari"&&!DinoSafari._S()&&/1 \/ 5/.test(document.querySelector("[data-f='0']").textContent)),tag+": Back goes to the album, with the picture in it");
    await p.click("[data-go]");
    for(let i=1;i<5;i++){await waitFor(p,()=>DinoSafari._S()&&!DinoSafari._S()._busy()&&DinoSafari._S()._at(5));
      if(i===2){for(let k=0;k<7&&await E(()=>DinoSafari._S().sel!==DinoSafari._S().q.ans);k++)await p.keyboard.press("ArrowRight");await p.keyboard.press(" ");}else await tapIt(await E(()=>DinoSafari._S().q.ans));
      await waitFor(p,i=>DinoSafari.sv("hell").pics[0].length===i+1,{arg:i});}
    t.ok(await waitFor(p,()=>Dino.cur()==="safari"&&!DinoSafari._S()&&DinoSafari.sv("hell").m===1&&_said.indexOf(DinoSafari.LINES.won0)>=0),tag+": five pictures fill the bronze page");
    t.ok(await E(()=>!document.querySelector("[data-go]")&&DinoSafari.todo("hell")==="wait"&&DinoSafari.todo("gobi")==="dig"),tag+": the next page is for another day, other islands are open");await p.waitForTimeout(700);await shot("album1");
    await p.click("[data-f='0']");t.ok(await E(()=>!!document.querySelector(".dsa-o canvas")),tag+": a page opens, one picture at a time");await shot("big");await p.click('.dsa-o [data-n]');await p.click('.dsa-o [data-x]');t.ok(await E(()=>!document.querySelector(".dsa-o")),tag+": and shuts");
    // the hardest cards fit the screen, on land, in the sea and in the snow
    for(const id of ["morrison","burgess","yukon","polar"]){await E(id=>{Object.assign(DinoSafari.sv(id),{m:2,day:""});Dino.go("safari",{site:id,play:1});DinoSafari._S()._put(2,[{a:"act",v:"sleep"},{a:"col",v:"purple"},{a:"place",v:DinoSafari.vals("place",id)[0],neg:true}]);},id);await waitFor(p,()=>DinoSafari._S()._at(5));if(shots)await p.waitForTimeout(1200);
      t.ok(await E(()=>{const n=document.querySelector(".dsf-n").getBoundingClientRect(),c=document.querySelector(".dsf-top").getBoundingClientRect(),S=DinoSafari._S();return n.bottom<=innerHeight&&n.right<=innerWidth&&c.height>innerHeight*.55&&S.A.every(a=>a.r.x-a.r.w/2>=-8&&a.r.x+a.r.w/2<=c.width+8&&a.r.y+a.r.h/2<=c.height);}),tag+" "+id+": the card and all six animals are on the screen");await shot("play-"+id);}
    // the last page
    await E(()=>{const S=DinoSafari.sv("polar");S.pics[2]=[0,1,2,3].map(()=>"koola|red|big|sleep|rock");Dino.go("safari",{site:"polar",play:1});});await waitFor(p,()=>DinoSafari._S()._at(5));await tapIt(await E(()=>DinoSafari._S().q.ans));
    t.ok(await waitFor(p,()=>DinoSafari.todo("polar")==="done"&&!DinoSafari._S()&&/full/.test(document.querySelector(".dsa-w").textContent)),tag+": gold: the album is full");
    t.ok(!errs.length,tag+": no page errors: "+errs.join(" | "));await close();
  }));t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
