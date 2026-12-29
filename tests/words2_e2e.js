// The 2nd grade words: every level from 5 to 12 has about thirty with a picture, their tiles spell them and can be
// heard, no two of them share a picture, and the longest ones fit the build-a-word boxes on the iPad and on a phone.
const {launch,check,waitFor}=require("./lib");
const SHOTS=process.env.SHOTS;
(async()=>{const t=check("2nd grade words");
  const {page:p,errs,close}=await launch({viewport:{width:820,height:1180},seed:{settings:{goal:0,floor:8}}});
  // (boat and sailboat have always shared the toy he unlocks; LOOKS keeps them apart)
  const r=await p.evaluate(()=>{
    const pic=WORDS.filter(w=>!w.tricky&&WORD_ART[w.w]&&ART[WORD_ART[w.w]]),n={};
    pic.forEach(w=>{n[w.t]=(n[w.t]||0)+1;});
    // a split team (a_e) drops its e after the sound that follows it
    const spell=w=>{let s="",e="";w.p.forEach(x=>{x=x.split(":")[0];if(x.indexOf("_")>0){s+=x[0];e="e";}else{s+=x+e;e="";}});return s+e;};
    const art={};pic.forEach(w=>{if(w.t>=5)(art[WORD_ART[w.w]]=art[WORD_ART[w.w]]||[]).push(w.w);});
    const known=new Set(WORDS.map(w=>w.w));
    return{n,miss:WORDS.filter(w=>w.t>=5&&!w.tricky&&spell(w)!==w.w).map(w=>w.w),
      mute:WORDS.filter(w=>w.p.some(x=>soundOf(x)!==""&&!Phonics.known(soundOf(x)))).map(w=>w.w),
      dup:WORDS.map(w=>w.w).filter((w,i,a)=>a.indexOf(w)!==i),
      same:Object.keys(art).filter(k=>art[k].length>1&&k!=="v_sailboat").map(k=>art[k].join("/")),
      syl:WORDS.filter(w=>w.syl&&w.syl.some(i=>i<1||i>=w.p.length)).map(w=>w.w),
      empty:Object.keys(WCV.openmoji.OMY).filter(k=>WCV.openmoji.OMY[k].length<150||!known.has(k.slice(2))),
      skills:WORDS.filter(w=>w.t>=5&&!w.tricky&&w.t<=12&&Skills.ofWord(w).some(s=>s.sk==="tricky")).map(w=>w.w),
      ing:Skills.ofWord(WORDS.find(w=>w.w==="rowing")).some(s=>s.sk==="ing"),
      silent:["ghost","sign","rhino","anchor"].filter(x=>!Skills.ofWord(WORDS.find(w=>w.w===x)).some(s=>s.sk==="silent")),
      near:[["lime","lemon"],["goldfish","fish"],["smiling","happy"],["football","zebra"]].map(a=>!!Read.near&&Read.near(a[0],a[1])).join()};
  });
  for(let l=5;l<=12;l++)t.ok(r.n[l]>=28,"level "+l+" has "+r.n[l]+" words with a picture");
  t.ok(!r.miss.length,"the tiles spell the word: "+r.miss);
  t.ok(!r.mute.length,"every sound can be heard: "+r.mute);
  t.ok(!r.dup.length&&!r.same.length,"no word twice, no picture shared: "+r.dup+" "+r.same);
  t.ok(!r.syl.length&&!r.empty.length,"word breaks and pictures are sound: "+r.syl+" "+r.empty);
  t.ok(!r.skills.length,"no 2nd grade word is counted as a heart word: "+r.skills);
  t.ok(r.ing&&!r.silent.length,"endings and silent letters are counted as such: "+r.silent);
  t.ok(r.near==="true,true,true,false","words with look-alike pictures are kept apart: "+r.near);
  // the longest words, in the crate's build-a-word
  for(const vp of [[820,1180],[1180,820],[390,844]]){
    await p.setViewportSize({width:vp[0],height:vp[1]});
    for(const w of ["microphone","paintbrush","skateboard"]){
      await p.evaluate(x=>openWord(Object.assign({},WORDS.find(k=>k.w===x),{rung:1})),w);await p.waitForTimeout(350);
      const o=await p.evaluate(()=>{const bad=[];document.querySelectorAll("#slotsRow .wslot,#letterBank .lt").forEach(e=>{const b=e.getBoundingClientRect(),m=e.closest(".modal,.card,.overlay").getBoundingClientRect();
        if(b.left<0||b.right>innerWidth||b.left<m.left||b.right>m.right)bad.push(Math.round(b.left)+"-"+Math.round(b.right));});return bad;});
      t.ok(!o.length,w+" fits at "+vp.join("x")+": "+o.slice(0,4));
      if(SHOTS&&w==="microphone")await p.screenshot({path:SHOTS+"/word_"+vp[0]+".png"});
      await p.evaluate(()=>hide("ovRead"));
    }
  }
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
