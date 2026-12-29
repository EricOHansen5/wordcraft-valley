// The lowest level (settings.floor): Auto starts there and climbs, a first grader's save is raised to 8 once, and a grown-up can change it.
"use strict";
const {launch,check}=require("./lib");
(async()=>{const t=check("lowest level");
  const kid=o=>Object.assign({gems:5,v:6,tierReached:4,settings:{goal:0,floor:undefined},fluency:{grade:"1",checks:[]}},o);
  const one=async(name,seed,f)=>{const {page,errs,close,E}=await launch({seed,home:true,settle:300});await f(E,page);t.ok(!errs.length,name+": no page errors "+errs.slice(0,2).join(" | "));await close();};
  await Promise.all([
    one("first grader",kid(),async(E,p)=>{
      t.ok(await E(()=>state.settings.floor===8&&currentTier()===8&&reachedTier()===8&&state.v===SAVE_V),"a first grader at level 4 starts from level 8, once");
      t.ok(await E(()=>{const seen={};for(let i=0;i<80;i++)pickCrates().forEach(c=>{if(c.w)seen[c.t]=1;});return seen[8]&&(seen[5]||seen[6]||seen[7])&&!seen[9];}),"his crates have level 8 words, and the ones between that he has not met");
      t.ok(await E(()=>{const m=DinoKit.fillMix().mix.map(x=>allWords().find(w=>w.w===x.w).t);return m.length===5&&m.every(x=>x<=8)&&m.some(x=>x>4);}),"so do the words of a dig");
      // it climbs from there
      t.ok(await E(()=>{allWords().filter(w=>w.t===8&&!w.tricky).forEach(w=>state.stats[w.w]={seen:2,first:2,mastered:true,rung:2});state.recent[8]=Array(20).fill(1);const a=currentTier();state.recent[8]=Array(20).fill(0);return a===9&&currentTier()===8;}),"it goes on to level 9 when he knows 8, and never below 8");
      t.ok(await E(()=>{const s=document.getElementById("optFloor");s.value="5";s.onchange({target:s});return state.settings.floor===5&&currentTier()===5&&reachedTier()>=8;}),"a grown-up can lower it, and what has opened stays open");}),
    one("others",kid({fluency:{grade:"",checks:[]}}),async E=>t.ok(await E(()=>!state.settings.floor&&currentTier()===1),"a save with no grade is left as it is")),
    one("already",kid({v:7,settings:{goal:0,floor:0}}),async E=>t.ok(await E(()=>!state.settings.floor),"set back to the start, it stays there")),
    one("override",kid({settings:{goal:0,tierOverride:3,floor:undefined}}),async E=>t.ok(await E(()=>currentTier()===3),"a tier the grown-up has set still rules"))]);
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
