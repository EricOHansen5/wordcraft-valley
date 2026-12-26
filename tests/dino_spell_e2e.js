// The words he spells for a bone (app/dino/kit.js): the bone's own word until he knows it, then mostly a changing mix of five of
// his valley words. A word spelled right three times running leaves and a new one comes; a missed one starts again and comes more often.
"use strict";
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino spell");
  const {page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:5}},home:true,viewport:{width:1024,height:768},settle:300});
  await E(()=>Dino.open());await waitFor(p,()=>Dino.cur()==="map");
  t.ok(await E(()=>{const r=[undefined,7,"x",[],{b:3,mix:"no",done:[]},{b:{leg:2},mix:[{w:"nope",s:1},{w:"ship",s:9},{w:"ship",s:1},null],last:5}].map(v=>{DinoS().spell=v;const x=DinoKit.spellSave();return JSON.stringify([x.b,x.mix,x.done,x.last]);});DinoS().spell={};
    return r.slice(0,5).every(v=>v==='[{},[],{},""]')&&r[5]==='[{"leg":2},[{"w":"ship","s":0}],{},""]';}),"a save without spelling words, or with broken ones, opens");
  const r=await E(()=>{const K=DinoKit,out=[],tier=currentTier();DinoS().spell={};
    for(let i=0;i<40;i++)if(K.wordFor("leg").w!=="leg")out.push("a new bone word gave way");
    K.spelled({w:"leg",bone:true},true);if(K.wordFor("leg").w!=="leg")out.push("once right is not enough");K.spelled({w:"leg",bone:true},false);if(K.spellSave().b.leg!==0)out.push("a miss starts the bone word again");
    K.spelled({w:"leg",bone:true},true);K.spelled({w:"leg",bone:true},true);let own=0;const N=400;for(let i=0;i<N;i++){const q=K.wordFor("leg");if(q.bone){own++;if(q.w!=="leg")out.push("bone");}}
    if(own<N*.13||own>N*.4)out.push("the bone word comes back "+own+" of "+N);
    const x=K.spellSave(),mix=x.mix.map(m=>m.w);if(mix.length!==5||new Set(mix).size!==5)out.push("mix "+mix);
    mix.forEach(w=>{const o=allWords().find(y=>y.w===w);if(!o||o.tricky||!WORD_ART[w]||o.t>tier||o.p.length<3||o.p.length>6||WCV.dinos.words[w])out.push("not a word for him: "+w);});
    // one he knows, one he missed: the missed one comes more often, and never the same twice running
    x.mix[0].s=2;x.mix[1].s=0;x.mix[2].s=2;x.mix[3].s=2;x.mix[4].s=2;const c={};let prev="",twice=0;for(let i=0;i<600;i++){const q=K.wordFor("nothing");c[q.w]=(c[q.w]||0)+1;if(q.w===prev)twice++;prev=q.w;x.last=q.w;}
    if(twice)out.push("the same word twice running");if(!(c[mix[1]]>c[mix[0]]*1.6))out.push("missed "+c[mix[1]]+" known "+c[mix[0]]);
    // three right running: it leaves, and a new one comes
    const w=mix[0];x.mix[0].s=0;K.spelled({w,bone:false},true);K.spelled({w,bone:false},true);if(K.spellSave().mix.find(m=>m.w===w).s!==2)out.push("streak");K.spelled({w,bone:false},false);if(K.spellSave().mix.find(m=>m.w===w).s!==0)out.push("a miss starts it again");
    for(let i=0;i<3;i++)K.spelled({w,bone:false},true);const y=K.spellSave();if(y.mix.some(m=>m.w===w)||y.mix.length!==5||!y.done[w])out.push("it did not leave");
    // he never runs out: every word done, and the mix still fills
    for(let n=0;n<400;n++){const m=K.spellSave().mix[0];for(let i=0;i<3;i++)K.spelled({w:m.w,bone:false},true);}if(K.spellSave().mix.length!==5)out.push("ran out");
    return out;});
  t.ok(!r.length,"the bone's word until he knows it, then a mix of five of his own words that changes with how he does "+r.slice(0,4).join(" | "));
  // on the screen: one of his own words, with its picture
  await E(()=>{DinoS().spell={b:{skull:3,leg:3,rib:3,jaw:3,tail:3}};Math.random=()=>.9;Dino.go("dig",{id:"trex"});});await waitFor(p,()=>DinoDig._S()&&DinoDig._S().phase==="dig");
  const g=await E(()=>state.gems);await E(()=>DinoDig._reveal(DinoDig._S().bones[0].w));t.ok(await waitFor(p,"#ovDinoAsk .wbank .lt",{timeout:9000}),"a bone comes up, and a word to spell");
  t.ok(await E(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),m=DinoKit.spellSave().mix.map(x=>x.w);return h.dataset.kind==="mix"&&m.indexOf(h.dataset.ans)>=0&&!!h.querySelector(".dnart svg")&&h.querySelector(".wp").textContent===DinoKit.MIX&&!WCV.dinos.words[h.dataset.ans];}),"it is one of his own words, with its picture");
  t.ok(await E(()=>{const s=document.querySelector("#ovDinoAsk .sheet").getBoundingClientRect();return s.top>=0&&s.bottom<=innerHeight&&s.right<=innerWidth;}),"the question fits the screen");
  const w=await E(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),a=h.dataset.ans;JSON.parse(h.dataset.tiles).forEach(ph=>[...h.querySelectorAll(".wbank .lt:not(.used)")].find(b=>b.dataset.ph===ph).click());return a;});
  t.ok(await waitFor(p,()=>!document.querySelector("#ovDinoAsk")&&DinoS().dinos.trex.bones.length===1,{timeout:9000})&&await E(w=>DinoKit.spellSave().mix.find(m=>m.w===w).s===1&&DinoKit.spellSave().last===w,w)&&await E(()=>state.gems)===g+1,"spelled right the first time: the bone is his, a gem, and the word is one nearer to leaving");
  t.ok(!errs.length,"no page errors "+errs.slice(0,3).join(" | "));await close();t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
