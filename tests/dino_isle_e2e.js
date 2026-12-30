// The special word games of the islands (app/dino/isle.js): Sticky Words, Bridge Builder, Bug Catcher, Sound Twins, Sentence Dive,
// Shark Bite, ABC Glide, Giant Steps, Campfire Tales, Odd Rock Out, Flag Run, Raft Ride, Mud Sort, Pearl Words and Glow Rhymes. Each opens
// when its island's four animals are alive; a miss costs nothing; after two the right one glows; three right ones make a find.
"use strict";
const {launch,check,waitFor}=require("./lib");const SHOTS=process.env.SHOTS;
(async()=>{const t=check("dino isle");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:8}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    p.on("console",m=>{if(/dino loop/.test(m.text()))errs.push(m.text());});
    const build=v=>E(v=>WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id],on=!v||v.indexOf(d.id)>=0;x.bones=on?d.bones.slice():[];x.built=on;}),v);
    await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],W=WCV.wordwork,ok=(s,n)=>{const b=Decode.check(s.replace(/___/g,""),10).filter(x=>!x.ok);if(b.length)out.push("too hard: "+n+" "+b.map(x=>x.w));if(s.split(" ").length>20||/\d/.test(s))out.push("line: "+s);};
        W.split.forEach(x=>{if(x.length!==2)out.push("split "+x);ok(x.join(" "),"split");});W.river.forEach(x=>ok(x[0]+" "+x[1],"river"));W.bugs.concat(W.ghost).forEach(x=>{ok(x[0],x[1]);if(x[0].split("___").length!==2)out.push("gap: "+x[0]);});
        DinoIsle.all.forEach(g=>{const I=(g.all||g.items)(),F=DinoIsle.finds(g);if(I.length<30||new Set(I.map(q=>q.k)).size!==I.length)out.push(g.id+" items "+I.length);if(F.length!==8)out.push(g.id+" finds "+F.length);F.forEach(f=>{if(f[2].split(" ").length>20)out.push("long: "+f[2]);});});
        W.order.forEach(s=>{ok(s,"order");const w=s.split(" ");if(w.length<4||w.length>8||new Set(w).size!==w.length||!/^[A-Z].*[.?!]$/.test(s))out.push("order: "+s);});
        W.abc.forEach(a=>{ok(a.join(" "),"abc");if(a.length!==4||a.slice().sort().join()!==a.join())out.push("abc: "+a);});W.mean.forEach(x=>ok(x.slice(1).join(" "),"mean"));W.bite.forEach(x=>ok(x.slice(0,3).join(""),"bite"));
        ["tale","odd","why","rhyme"].forEach(k=>W[k].forEach(x=>{x.forEach(y=>ok(y,k));if(new Set(x).size!==x.length)out.push("twice: "+x);if(x.length!==(k==="tale"?5:4))out.push(k+" "+x);}));
        W.mark.forEach(x=>{ok(x[0],"mark");if(!/^[.?!]$/.test(x[1])||/[.?!]$/.test(x[0]))out.push("mark: "+x);});W.sort.forEach(x=>{ok(x[0],"sort");if(["thing","action","describing"].indexOf(x[1])<0)out.push("sort: "+x);});W.spell.forEach(w=>{if(!/^[a-z]{3,7}$/.test(w))out.push("spell: "+w);});
        W.mean.map(x=>x.slice(1)).concat(W.bite.map(x=>[x[1]].concat(x.slice(3))),W.short.concat(W.river.map(x=>[x[2]].concat(x.slice(4))),W.bugs.map(x=>x.slice(1)),W.ghost.map(x=>x.slice(1)))).forEach(x=>{if(new Set(x).size!==x.length)out.push("twice: "+x);});
        // a word he missed comes back before the ones he knows, and never at once
        const g=DinoIsle.get("tar"),x=DinoIsle.sv("tar"),I=g.items();I.forEach(q=>x.w[q.k]=2);x.w.sunset=-1;if(DinoIsle.next(g,[]).k!=="sunset")out.push("missed first");if(DinoIsle.next(g,["sunset"]).k==="sunset")out.push("at once");
        const s=[undefined,5,"x",[],{n:-2,c:"no",w:[]},{n:7.9,c:9,w:{a:1}}].map(v=>{DinoS().isle={tar:v};const y=DinoIsle.sv("tar");return y.n+"/"+y.c+Object.keys(y.w).length;});DinoS().isle=7;if(DinoIsle.sv("tar").n!==0)out.push("save");DinoS().isle={};if(s.join()!=="0/00,0/00,0/00,0/00,0/00,7/21")out.push(s.join());
        return out;});
      t.ok(!r.length,"the words can be read, no choice comes twice, a missed word comes back, and broken saves open "+r.slice(0,4).join(" | "));
      await build(["mam","saber","wolf"]);t.ok(await E(()=>!DinoIsle.open(DinoIsle.get("tar"))&&!DinoGames.list().some(g=>g.id==="tar")),"three animals alive: the game is still locked");
      await E(()=>Dino.go("tar"));t.ok(await E(()=>Dino.cur()==="map"),"and it sends him back to the map");
    }
    await build();await E(()=>Dino.go("map"));
    for(const [id,site] of [["tar","tar"],["river","sahara"],["bugs","joggins"],["ghost","ghost"],["order","kansas"],["bite","ohio"],["abc","china"],["mean","patag"],["tale","hell"],["odd","morrison"],["mark","gobi"],["why","alberta"],["sort","pond"],["spell","burgess"],["rhyme","cerre"]]){
      const n=tag+" "+id+": ";await E(()=>Dino.go("map"));await E(s=>DinoMap._S().site(WCV.dinos.sites.findIndex(x=>x.id===s)),site);
      t.ok(await waitFor(p,`[data-isle="${id}"]`),n+"a button on the island's card");await p.click(`[data-isle="${id}"]`);
      t.ok(await waitFor(p,id=>Dino.cur()===id&&!!document.querySelector(".dis-q").dataset.ans,{arg:id}),n+"a question comes up");await p.waitForTimeout(900);
      const play=async miss=>E(miss=>{const a=document.querySelector(".dis-q").dataset.ans,B=[...document.querySelectorAll(".dis [data-v]")];B.find(x=>(x.dataset.v===a)!==miss).click();},miss);
      const fits=()=>E(()=>{const B=[...document.querySelectorAll(".dis [data-v]")],R=B.map(x=>x.getBoundingClientRect()),T=[...document.querySelectorAll(".dis-hear,.dis-book")].map(x=>x.getBoundingClientRect()),hit=(a,b)=>a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1;
        return R.every((r,i)=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.width>=30&&r.height>=60&&!T.some(x=>hit(r,x))&&!R.some((q,j)=>j>i&&hit(r,q)));});
      t.ok(await fits(),n+"every choice is on the screen, big enough and clear of the others");
      if(SHOTS)await p.screenshot({path:`${SHOTS}/isle_${id}_${vp.width}.png`});
      const all=async()=>{for(let i=0;i<9;i++){if(!await E(()=>document.querySelector(".dis-q").dataset.ans!=null))return;await play(false);}};
      const g0=await E(()=>state.gems);await play(true);t.ok(await E(()=>!document.querySelector(".dis .glow")&&DinoIsle._S().miss===1),n+"a miss: no hint yet");if(SHOTS){await p.waitForTimeout(400);await p.screenshot({path:`${SHOTS}/isle_${id}_${vp.width}_miss.png`});}
      await play(true);t.ok(await E(()=>{const x=document.querySelectorAll(".dis .glow");return(x.length===1||DinoIsle._S().q.k==="people")&&[...x].every(b=>b.dataset.v===document.querySelector(".dis-q").dataset.ans);}),n+"after two the right one glows");
      const k=await E(()=>DinoIsle._S().q.k);await all();
      t.ok(await E(([id,k,g])=>{const x=DinoIsle.sv(id);return x.c===1&&x.w[k]===-1&&state.gems===g;},[id,k,g0]),n+"right: one of three, no gem after misses, and the word is kept for later");
      if(SHOTS){await p.waitForTimeout(500);await p.screenshot({path:`${SHOTS}/isle_${id}_${vp.width}_right.png`});}
      t.ok(await waitFor(p,()=>!!document.querySelector(".dis-q").dataset.ans,{timeout:9000}),n+"the next question comes");await all();t.ok(await E(g=>state.gems===g+1,g0),n+"right the first time pays a gem");
      await waitFor(p,()=>!!document.querySelector(".dis-q").dataset.ans,{timeout:9000});await all();
      if(SHOTS){await p.waitForTimeout(1500);await p.screenshot({path:`${SHOTS}/isle_${id}_${vp.width}_third.png`});}
      t.ok(await waitFor(p,".dis-o [data-ok]",{timeout:9000})&&await E(id=>{const x=DinoIsle.sv(id);return x.n===1&&x.c===0;},id),n+"three right: a find");
      await p.keyboard.press("Enter");t.ok(await waitFor(p,()=>document.querySelectorAll(".dis-g .on").length===1),n+"it is in the book");await p.keyboard.press("Enter");
      t.ok(await waitFor(p,()=>!document.querySelector(".dis-o")&&!!document.querySelector(".dis-q").dataset.ans),n+"and he plays on");
      await p.keyboard.press("ArrowRight");await p.keyboard.press("Enter");t.ok(await E(()=>{const S=DinoIsle._S();return S.miss===1||S.won>=0||S.put>0;}),n+"the keyboard picks a choice");
    }
    // the hut with every game in it: each tile can be reached, the first one too
    await E(()=>Dino.go("games"));if(SHOTS)await p.screenshot({path:`${SHOTS}/isle_hut_${vp.width}.png`});
    t.ok(await E(()=>{const g=document.querySelector(".dng"),B=[...g.querySelectorAll(".dng-t")],top=g.getBoundingClientRect().top;g.scrollTop=0;const a=B[0].getBoundingClientRect().top>=top;g.scrollTop=9999;const z=B[B.length-1].getBoundingClientRect().bottom<=innerHeight;return B.length>=20&&a&&z&&B.every(b=>b.getBoundingClientRect().height>=90);}),tag+": the games hut shows every game, from the first to the last");
    // the longest word of each game still fits
    const long=await E(()=>{const f=id=>DinoIsle.get(id).items().slice().sort((a,b)=>JSON.stringify(b).length-JSON.stringify(a).length)[0].k;return{tale:f("tale"),why:f("why")};});
    for(const [id,k] of [["tar","thunderstorm"],["tar","rattlesnake"],["river","disappear"],["bugs","he packed two for lunch"],["ghost","flower/flour"],["order","where did the turtle go"],["order","the sun went down behind us"],["order","my dog jumped into the lake"],["bite","shark"],["abc","apple bird crab duck"],["mean","s:sleepy"],["spell","brother"],["spell","because"],["tale",long.tale],["why",long.why],["odd","teacher:mom dad sister"],["mark","There are ten eggs in the box"],["sort","mountain"]]){await E(()=>Dino.go("map"));await E(id=>Dino.go(id),id);await p.evaluate(k=>{const g=DinoIsle.get(Dino.cur());if(!g.items().some(q=>q.k===k))DinoIsle.sv(g.id).n=8;DinoIsle._S()._ask(k);},k);await p.waitForTimeout(300);
      t.ok(await E(k=>{const B=[...document.querySelectorAll(".dis [data-v],.dit-w b")].map(x=>x.getBoundingClientRect());return DinoIsle._S().q.k===k&&B.every(r=>r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight);},k),tag+": "+k+" fits");}
    await E(()=>{DinoIsle.sv("tar").n=8;DinoIsle.sv("tar").c=2;Dino.go("tar");});await E(()=>{const a=document.querySelector(".dis-q").dataset.ans;[...document.querySelectorAll(".dis [data-v]")].find(x=>x.dataset.v===a).click();});
    t.ok(await waitFor(p,()=>DinoIsle.sv("tar").n===9&&!!document.querySelector(".dis-q").dataset.ans,{timeout:9000}),tag+": with the book full he can keep playing");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
