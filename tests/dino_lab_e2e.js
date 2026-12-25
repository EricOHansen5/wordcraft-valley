// Dino Island, the lab: he builds the skeleton with a real pointer (drag, tap-tap, a wrong bone), paints it, wakes it up.
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino lab");
  const {page:p,errs,close}=await launch({viewport:{width:1024,height:768},seed:{gems:5,settings:{goal:0,tierOverride:9}}});
  const S=(f,a)=>p.evaluate(f,a),at=async()=>p.evaluate(()=>{const r=document.querySelector(".dnl-cv").getBoundingClientRect();return[r.left,r.top];});
  const enter=(id,all)=>p.evaluate(([id,all])=>{const s=DinoS().dinos[id];s.bones=DinoKit.dino(id).bones.slice(0,all?5:2);if(Dino.cur()==null)Dino.open();Dino.go("lab",{id});},[id,all]);
  // where a bone lies now, and its place on the skeleton
  const bone=w=>p.evaluate(w=>{const b=DinoLab._S().bones.find(b=>b.w===w);return{x:b.x,y:b.y,px:b.p.x,py:b.p.y};},w);
  const drag=async(x,y,X,Y)=>{const o=await at();await p.mouse.move(o[0]+x,o[1]+y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(o[0]+x+(X-x)*i/6,o[1]+y+(Y-y)*i/6);await p.waitForTimeout(60);await p.mouse.up();};
  const ready=()=>waitFor(p,()=>{const s=DinoLab._S();return s&&s.open.length>0&&!s.wait&&!s.bones.some(b=>b.fly)&&s.t>.3;},{timeout:12000});
  const settle=n=>waitFor(p,n=>DinoLab._S().have.length===n,{arg:n});

  await enter("trex",false);
  t.ok(await waitFor(p,()=>Dino.cur()!=="lab"||!document.querySelector(".dnl-wait")),"with bones missing the lab sends him on, kindly");
  await enter("trex",true);t.ok(await ready(),"the lab opens with a word on a tag");
  t.ok(await S(()=>DinoLab._S().open.length===1&&!document.querySelector(".dnl-tag em").offsetWidth),"one tag, and no speaker on it before a try");
  let o,w=await S(()=>DinoLab._S().open[0]),other=await S(()=>DinoLab._S().bones.find(b=>b.w!==DinoLab._S().open[0]).w);
  let a=await bone(w),b=await bone(other),g0=await S(()=>state.gems);
  // nothing on screen says where the word goes: the canvas draws the lit place (its only 11-9 dashes) once it is earned
  await S(()=>{const o=CanvasRenderingContext2D.prototype.setLineDash;window.__lit=0;CanvasRenderingContext2D.prototype.setLineDash=function(a){if(a&&a[0]===11&&this.canvas.classList.contains("dnl-cv"))window.__lit++;return o.call(this,a);};
    const q=Sound.say;window.__say=[];Sound.say=function(k){window.__say.push(k);return q.apply(this,arguments);};});
  const shown=async()=>{await S(()=>{window.__lit=0;});await p.waitForTimeout(150);return S(()=>window.__lit>0);};
  t.ok(!(await shown()),"no place is lit while he reads");
  o=await at();const up=async(q,X,Y)=>{await p.mouse.move(o[0]+q.x,o[1]+q.y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(o[0]+q.x+(X-q.x)*i/6,o[1]+q.y+(Y-q.y)*i/6);};
  await up(b,b.x+30,b.y+20);await p.mouse.up();t.ok(await S(()=>!Object.keys(DinoLab._S().miss).length&&!DinoLab._S().sel),"a bone moved about on the bench is only playing");
  await ready();await up(b,b.px,b.py);t.ok(!(await shown()),"the wrong bone lights nothing");await p.mouse.up();
  t.ok(await S(w=>DinoLab._S().have.length===0&&DinoLab._S().miss[w]===1&&state.gems>=5,w),"a wrong bone goes home, nothing is lost");
  t.ok(await waitFor(p,()=>document.querySelector(".dnl-tag em").offsetWidth>0),"after a try the tag can be heard");
  t.ok(await waitFor(p,w=>{const n=DinoKit.D().words[w].p.map(x=>"sound:"+x).join(),k=window.__say.filter(x=>x.startsWith("sound:")).join();return k===n&&!window.__say.includes("word:"+w)&&document.querySelectorAll(".dnl-snds button").length===DinoKit.D().words[w].p.length;},{arg:w,timeout:12000}),"and its sounds are played, a dot for each, not the word");
  await waitFor(p,()=>!DinoLab._S().bones.some(b=>b.fly));t.ok(await S(()=>!!DinoLab._S().wait),"after a wrong pick the bones rest while the word is sounded out");
  await p.mouse.click(o[0]+b.x,o[1]+b.y);t.ok(await S(w=>!DinoLab._S().sel&&!DinoLab._S().drag&&DinoLab._S().miss[w]===1,w),"a bone touched then stays put, and it is no miss");
  t.ok(await ready(),"then they can be picked up again");t.ok(!(await shown()),"one miss does not light the place");await drag(b.x,b.y,a.px,a.py);await ready();t.ok(await shown(),"two misses do");
  await up(a,a.px,a.py);await p.waitForTimeout(80);await p.mouse.up();t.ok(await settle(1),"the right bone snaps in");
  t.ok(await S(g=>state.gems===g,g0),"no gem for a word that took more tries");
  // tap, then tap: the bone, then its tag
  await ready();w=await S(()=>DinoLab._S().open[0]);a=await bone(w);
  await p.mouse.click(o[0]+a.x,o[1]+a.y);t.ok(await waitFor(p,()=>!!DinoLab._S().sel)&&!(await shown()),"a tap lifts a bone and gives nothing away");await p.click(`.dnl-tag[data-word="${w}"]`);
  t.ok(await settle(2),"a tap on the tag puts it there");t.ok(await S(g=>state.gems===g+1,g0),"right first time pays a gem");
  // carried off the bench, the right bone lights its place
  await ready();w=await S(()=>DinoLab._S().open[0]);a=await bone(w);await up(a,a.px,a.py);t.ok(await shown(),"the right bone in his hand lights its place");if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+"/lab_lit.png"});
  await p.mouse.move(o[0]+a.x,o[1]+a.y);await p.mouse.up();t.ok(await S(w=>!DinoLab._S().miss[w]&&DinoLab._S().have.length===2,w),"putting the right one down again is no miss");await ready();
  // leaving half way keeps what is built
  await S(()=>Dino.go("map"));await enter("trex",true);t.ok(await waitFor(p,()=>DinoLab._S()&&DinoLab._S().have.length===2&&DinoLab._S().open.length===1),"he can leave and come back to it");
  // the keyboard: arrows and space
  await ready();for(let i=0;i<6&&!(await S(()=>{const s=DinoLab._S();return s.key&&s.key.b&&s.key.b.w===s.open[0];}));i++)await p.keyboard.press("ArrowRight");
  await p.keyboard.press(" ");await waitFor(p,()=>!!DinoLab._S().sel);await p.keyboard.press(" ");t.ok(await settle(3),"the keyboard can build too");
  for(let n=4;n<6;n++){await ready();g0=await S(()=>state.gems);w=await S(()=>DinoLab._S().open[0]);a=await bone(w);await drag(a.x,a.y,a.px,a.py);t.ok(await settle(n),"bone "+n+" ("+w+") by drag");t.ok(await S(g=>state.gems===g,g0+(n<5?1:0)),n<5?"with a gem":"the last bone, the only one left, pays none");}
  t.ok(await waitFor(p,()=>!!document.querySelector(".dnl-go"),{timeout:9000}),"skin sweeps over and the paints come out");
  await p.click('[data-c="4"]');await p.click('[data-p="2"]');t.ok(await S(()=>{const q=DinoS().dinos.trex.paint;return q.c===4&&q.p===2;}),"his paint is saved");
  await p.click(".dnl-die");t.ok(await S(()=>{const q=DinoS().dinos.trex.paint;return !(q.c===4&&q.p===2);}),"the die picks something else");
  await p.waitForTimeout(650);   // the die has stopped rolling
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
  // those with no bones, the little lizard, and two with new parts: every piece can be read, dragged and put in its place
  for(const id of["anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","desma","drepa","boa","carbo"]){await enter(id,true);let ok=await ready();o=await at();
    for(let n=1;n<6&&ok;n++){ok=await ready();w=await S(()=>DinoLab._S().open[0]);a=await bone(w);await drag(a.x,a.y,a.px,a.py);ok=ok&&await settle(n);}t.ok(ok,id+": all five pieces fit");}
  t.ok(await S(()=>DinoKit.soft(DinoKit.dino("opab"),"You found a bone!")!=="You found a bone!"&&DinoKit.soft(DinoKit.dino("trex"),"You found a bone!")==="You found a bone!"),"nobody calls their pieces bones");
  // every name is cut into parts that spell it, on a tall screen too (a poke each: with no touch for a minute the pictures rest)
  await p.setViewportSize({width:768,height:1024});
  const bad=await p.evaluate(async()=>{const out=[];for(const d of WCV.dinos.list){Rest.poke();const s=DinoS().dinos[d.id];s.built=false;s.bones=d.bones.slice();s.lab=d.bones.slice(0,2);Dino.go("lab",{id:d.id});await new Promise(r=>setTimeout(r,800));
    const off=[...document.querySelectorAll(".dnl-tag,.dnl-snds button")].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<50;}).length;if(DinoLab._S().open.length!==1||off)out.push(d.id+" tags "+DinoLab._S().open.length+" off "+off);
    if(DinoLab.chunks(d).join("").toLowerCase()!==d.name.replace(/ /g,"").toLowerCase())out.push(d.id+" parts");}return out;});
  t.ok(!bad.length,"every one: the tag and its sounds on screen, parts spell the name "+bad.join(", "));
  t.ok(await S(()=>typeof DinoLab.css==="string"&&DinoLab.voiceLines.length>12),"css and voice lines are exported");
  // level: above his, the sounds are there from the start; at his level only after a miss. On a phone they fit too.
  await p.setViewportSize({width:390,height:844});
  t.ok(await p.evaluate(async()=>{Rest.poke();const s=DinoS().dinos.trex;s.built=false;const at=async(tier,lab)=>{state.settings.tierOverride=tier;s.lab=lab;Dino.go("lab",{id:"trex"});await new Promise(r=>setTimeout(r,1000));return document.querySelectorAll(".dnl-snds button").length;};
    const hard=await at(2,["leg","rib","jaw","skull"]),fit=[...document.querySelectorAll(".dnl-word button")].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}),easy=await at(9,["leg","rib","jaw","skull"]);return hard===3&&easy===0&&fit;}),"a word above his level has its sounds from the start");
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+"/lab_phone.png"});
  await p.setViewportSize({width:1024,height:768});
  // a damaged save: a colour that is not there, a bone listed twice
  await S(()=>{Rest.poke();const s=DinoS().dinos.tri;s.built=false;s.bones=DinoKit.dino("tri").bones.slice();s.paint={c:99,p:"x"};s.lab=["leg","leg","rib","rib","hip","nope"];Dino.go("lab",{id:"tri"});});
  t.ok(await waitFor(p,()=>{const s=DinoLab._S();return !!(s&&s.have&&s.open)&&s.have.length===3&&s.open.length===1;}),"a damaged save still builds");
  await S(()=>{window.__whole=0;const o=DinoKit.say;DinoKit.say=(t,r)=>{if(/All the bones fit/.test(t))window.__whole++;return o(t,r);};});
  for(let n=4;n<6;n++){await ready();w=await S(()=>DinoLab._S().open[0]);a=await bone(w);await drag(a.x,a.y,a.px,a.py);await settle(n);}
  await waitFor(p,()=>!!document.querySelector(".dnl-go"),{timeout:9000});t.ok(await S(()=>window.__whole===1),"it finishes once");
  t.ok(await S(()=>{const q=DinoLab._S().paint;return q.c<8&&q.p===0;}),"and it has a real colour");
  // leaving while it wakes up: it is built, so its gems are his
  await p.waitForTimeout(300);await p.focus('[data-c="6"]');await p.keyboard.press("Enter");t.ok(await S(()=>DinoLab._S().paint.c===6&&DinoLab._S().act==="paint"),"Enter presses the focused button");
  await p.click(".dnl-go");await waitFor(p,()=>document.querySelectorAll(".dnl-chip").length>0);await p.waitForTimeout(900);g0=await S(()=>state.gems);
  for(let i=0,n=await S(()=>document.querySelectorAll(".dnl-chip").length);i<n;i++)await p.click(`.dnl-chip[data-i="${i}"]`);
  await S(()=>Dino.go("map"));t.ok(await S(g=>DinoS().dinos.tri.built&&state.gems===g+5,g0),"leaving before the card still pays the five gems, once");
  await S(()=>Dino.close());t.ok(await S(()=>DinoLab._S()===null),"closing cleans up");
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
