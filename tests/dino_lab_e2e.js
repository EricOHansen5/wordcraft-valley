// Dino Island, the lab: he builds the skeleton with a real pointer (drag, tap-tap, a wrong bone), paints it, wakes it up.
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino lab");
  const {page:p,errs,close}=await launch({viewport:{width:1024,height:768},seed:{gems:5,settings:{goal:0}}});
  const S=(f,a)=>p.evaluate(f,a),at=async()=>p.evaluate(()=>{const r=document.querySelector(".dnl-cv").getBoundingClientRect();return[r.left,r.top];});
  const enter=(id,all)=>p.evaluate(([id,all])=>{const s=DinoS().dinos[id];s.bones=DinoKit.dino(id).bones.slice(0,all?5:2);if(Dino.cur()==null)Dino.open();Dino.go("lab",{id});},[id,all]);
  // where a bone lies now, and its place on the skeleton
  const bone=w=>p.evaluate(w=>{const b=DinoLab._S().bones.find(b=>b.w===w);return{x:b.x,y:b.y,px:b.p.x,py:b.p.y};},w);
  const drag=async(x,y,X,Y)=>{const o=await at();await p.mouse.move(o[0]+x,o[1]+y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(o[0]+x+(X-x)*i/6,o[1]+y+(Y-y)*i/6);await p.waitForTimeout(60);await p.mouse.up();};
  const ready=()=>waitFor(p,()=>{const s=DinoLab._S();return s&&s.open.length>0&&!s.bones.some(b=>b.fly)&&s.t>.3;});
  const settle=n=>waitFor(p,n=>DinoLab._S().have.length===n,{arg:n});

  await enter("trex",false);
  t.ok(await waitFor(p,()=>Dino.cur()!=="lab"||!document.querySelector(".dnl-wait")),"with bones missing the lab sends him on, kindly");
  await enter("trex",true);t.ok(await ready(),"the lab opens with a word on a tag");
  t.ok(await S(()=>DinoLab._S().open.length===1&&!document.querySelector(".dnl-tag em").offsetWidth),"one tag at first, and no speaker on it before a try");
  let w=await S(()=>DinoLab._S().open[0]),other=await S(()=>DinoLab._S().bones.find(b=>b.w!==DinoLab._S().open[0]).w);
  let a=await bone(w),b=await bone(other),g0=await S(()=>state.gems);
  await drag(b.x,b.y,a.px,a.py);
  t.ok(await S(w=>DinoLab._S().have.length===0&&DinoLab._S().miss[w]===1&&state.gems>=5,w),"a wrong bone goes home, nothing is lost");
  t.ok(await waitFor(p,()=>document.querySelector(".dnl-tag em").offsetWidth>0),"after a try the tag can be heard");
  await ready();await drag(a.x,a.y,a.px,a.py);t.ok(await settle(1),"the right bone snaps in");
  t.ok(await S(g=>state.gems===g,g0),"no gem for a word that took two tries");
  // tap, then tap: the bone, then its tag
  await ready();w=await S(()=>DinoLab._S().open[0]);a=await bone(w);let o=await at();
  await p.mouse.click(o[0]+a.x,o[1]+a.y);t.ok(await waitFor(p,()=>!!DinoLab._S().sel),"a tap lifts a bone");await p.click(`.dnl-tag[data-word="${w}"]`);
  t.ok(await settle(2),"a tap on the tag puts it there");t.ok(await S(g=>state.gems===g+1,g0),"right first time pays a gem");
  t.ok(await waitFor(p,()=>DinoLab._S().open.length===3),"then three tags at once");
  // leaving half way keeps what is built
  await S(()=>Dino.go("map"));await enter("trex",true);t.ok(await waitFor(p,()=>DinoLab._S()&&DinoLab._S().have.length===2&&DinoLab._S().open.length===3),"he can leave and come back to it");
  // the keyboard: arrows and space
  await ready();await p.keyboard.press("ArrowRight");await p.keyboard.press(" ");await waitFor(p,()=>!!DinoLab._S().sel);
  for(let i=0;i<3&&!(await S(()=>DinoLab._S().key.tag===DinoLab._S().sel.w));i++)await p.keyboard.press("ArrowRight");await p.keyboard.press(" ");t.ok(await settle(3),"the keyboard can build too");
  for(let n=4;n<6;n++){await ready();w=await S(()=>DinoLab._S().open[0]);a=await bone(w);await drag(a.x,a.y,a.px,a.py);t.ok(await settle(n),"bone "+n+" ("+w+") by drag");}
  t.ok(await waitFor(p,()=>!!document.querySelector(".dnl-go"),{timeout:9000}),"skin sweeps over and the paints come out");
  await p.click('[data-c="4"]');await p.click('[data-p="2"]');t.ok(await S(()=>{const q=DinoS().dinos.trex.paint;return q.c===4&&q.p===2;}),"his paint is saved");
  await p.click(".dnl-die");t.ok(await S(()=>{const q=DinoS().dinos.trex.paint;return !(q.c===4&&q.p===2);}),"the die picks something else");
  const small=await S(()=>[...document.querySelectorAll(".dnl-ui button")].filter(b=>{const r=b.getBoundingClientRect();return r.width<56||r.height<56||r.left<0||r.right>innerWidth||r.bottom>innerHeight;}).length);t.ok(small===0,"every paint button is big and on screen");
  await p.waitForTimeout(700);await p.click(".dnl-go");await waitFor(p,()=>document.querySelectorAll(".dnl-chip").length>0);
  t.ok(await S(()=>[...document.querySelectorAll(".dnl-chip")].map(b=>b.textContent).join("").toLowerCase()==="tyrannosaurusrex"),"the parts spell its real name");
  await enter("trex",true);await waitFor(p,()=>DinoLab._S()&&!!document.querySelector(".dnl-go"),{timeout:9000});await p.click(".dnl-go");await waitFor(p,()=>document.querySelectorAll(".dnl-chip").length===6);await p.waitForTimeout(900);
  await p.click('.dnl-chip[data-i="3"]');t.ok(await S(()=>DinoLab._S().n===0),"a part out of turn only wobbles");
  g0=await S(()=>state.gems);for(let i=0;i<6;i++)await p.click(`.dnl-chip[data-i="${i}"]`);
  t.ok(await waitFor(p,()=>DinoS().dinos.trex.built),"it is built");t.ok(await waitFor(p,()=>DinoLab._S().pose==="roar",{timeout:20000}),"it wakes and roars");
  t.ok(await waitFor(p,()=>!!document.querySelector(".dnl-card"),{timeout:9000}),"its card flips in");t.ok(await S(g=>state.gems===g+5,g0),"five gems the first time");
  for(const q of [".dnl-run",".dnl-isl",".dnl-bk"])t.ok(await S(q=>!!document.querySelector(q),q),"button "+q);
  // again: straight to the paint, and no second prize
  await enter("trex",true);t.ok(await waitFor(p,()=>DinoLab._S().act==="paint"&&!!document.querySelector(".dnl-go")),"a built dinosaur opens at the paint");
  g0=await S(()=>state.gems);await p.waitForTimeout(700);await p.click(".dnl-go");await waitFor(p,()=>!!document.querySelector(".dnl-card"),{timeout:9000});t.ok(await S(g=>state.gems===g,g0),"no second prize");
  // every name is cut into parts that spell it, on a tall screen too
  await p.setViewportSize({width:768,height:1024});
  const bad=await p.evaluate(async()=>{const out=[];for(const d of WCV.dinos.list){const s=DinoS().dinos[d.id];s.built=false;s.bones=d.bones.slice();s.lab=d.bones.slice(0,2);Dino.go("lab",{id:d.id});await new Promise(r=>setTimeout(r,1500));
    const off=[...document.querySelectorAll(".dnl-tag")].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<50;}).length;if(DinoLab._S().open.length!==3||off)out.push(d.id+" tags "+DinoLab._S().open.length+" off "+off);
    if(DinoLab.chunks(d).join("").toLowerCase()!==d.name.replace(/ /g,"").toLowerCase())out.push(d.id+" parts");}return out;});
  t.ok(!bad.length,"all twelve: three tags on screen, parts spell the name "+bad.join(", "));
  t.ok(await S(()=>typeof DinoLab.css==="string"&&DinoLab.voiceLines.length>12),"css and voice lines are exported");
  await S(()=>Dino.close());t.ok(await S(()=>DinoLab._S()===null),"closing cleans up");
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
