// Dino Island's sounds (app/dino/sfx.js): every voice, effect and tune plays without a throw, unplugs itself, stays under
// clipping; the music starts, ducks, parks (another mode, ambient off, hidden, a rest) and comes back.
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("dino sounds");
  const {page:p,errs,close}=await launch({seed:{gems:50,settings:{goal:0}}});
  await p.mouse.click(5,5);
  // a clock and a context of our own, so nothing here waits on a sound card
  await p.evaluate(()=>{Rest._idleMs=1e9;Rest._deepMs=1e9;Rest.poke();DinoSfx.stop();
    window.T={ctx:Sound.ctx,busy:Sound.busy,mode:Modes.top};Sound.busy=()=>false;
    window.fake=sec=>{const o=new OfflineAudioContext(1,Math.round(22050*sec),22050);let now=0;Object.defineProperty(o,"state",{value:"running"});
      Object.defineProperty(o,"currentTime",{get:()=>now});o.adv=x=>{now+=x;};window.oc=o;Sound.ctx=()=>o;return o;};
    window.peak=b=>{const d=b.getChannelData(0);let m=0;for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));return m;};});
  const N=await p.evaluate(()=>DinoSfx._names),ids=await p.evaluate(()=>WCV.dinos.list.map(d=>d.id));
  t.ok(ids.every(id=>N.voices.includes(id)),"every dinosaur has a voice");
  const want="brush pick ping pingnear bonefound snap plaster step bigstep jump land bonk whoosh munch splash egg spray pop sparkle levelup".split(" ");
  t.ok(want.every(n=>N.fx.includes(n)),"every effect in the contract is there");
  const run=list=>p.evaluate(async list=>{const bad=[];for(const x of list){const o=fake(x[0]==="play"?1.8:4.2);try{DinoSfx[x[0]](x[1],x[2]);}catch(e){bad.push(x.join(" ")+" threw "+e.message);continue;}
    const m=peak(await o.startRendering());if(!(m>.03&&m<.5))bad.push(x.join(" ")+" peak "+m.toFixed(3));}return bad;},list);
  let bad=await run(ids.flatMap(id=>N.moods.map(m=>["voice",id,m])));t.ok(!bad.length,"every voice and mood is heard and never too loud: "+bad.join(", "));
  bad=await run(want.map(n=>["play",n]));t.ok(!bad.length,"every effect is heard and never too loud: "+bad.join(", "));
  t.ok(await waitFor(p,()=>DinoSfx._stats().groups===0),"every sound unplugs itself when it ends");
  t.ok(await p.evaluate(()=>{fake(1);["nope","",null,undefined,"constructor","toString"].forEach(n=>{DinoSfx.play(n);DinoSfx.voice(n,"roar");DinoSfx.music(n);});return DinoSfx._stats().groups===0&&!DinoSfx._stats().want;}),"unknown names are ignored");
  t.ok(await p.evaluate(async()=>{const o=fake(2);for(let i=0;i<200;i++)DinoSfx.voice("trex","roar");const n=DinoSfx._stats().groups,m=peak(await o.startRendering());return n<=24&&m<1;}),"a storm of roars is held to a few and does not clip");
  t.ok(await p.evaluate(()=>{const n=DinoSfx._stats().groups;const none=[()=>null,()=>{throw new Error("x");},()=>({state:"suspended"})].every(f=>{Sound.ctx=f;DinoSfx.play("pop");DinoSfx.voice("tri","happy");DinoSfx.music("dig");DinoSfx.stop();return DinoSfx._stats().groups===n;});return none;}),"no context, or a suspended one: nothing happens");

  // music
  const st=()=>p.evaluate(()=>DinoSfx._stats());
  await p.evaluate(()=>{fake(1);Modes.top=()=>"dino";});
  for(const n of N.tunes){const r=await p.evaluate(n=>{fake(1);DinoSfx.music(n);const s=DinoSfx._stats();return s.tune===n&&s.timer&&s.groups>0;},n);t.ok(r,"music "+n+" starts");}
  t.ok(await p.evaluate(()=>{DinoSfx.stop();const s=DinoSfx._stats();return!s.tune&&!s.timer&&!s.want;}),"stop() stops it, timer and all");
  await p.evaluate(()=>{fake(1);DinoSfx.music("dig");});
  t.ok(await waitFor(p,()=>{oc.adv(.4);return DinoSfx._stats().step>64;},{interval:120,timeout:15000}),"the tune goes on");
  const at=(await st()).step;
  await p.evaluate(()=>{Modes.top=()=>"valley";});t.ok(await waitFor(p,()=>!DinoSfx._stats().tune),"another mode parks it");
  await p.evaluate(()=>{Modes.top=()=>"dinoread";});t.ok(await waitFor(p,()=>DinoSfx._stats().tune==="dig"),"and it comes back in a reading question");
  t.ok((await st()).step>=Math.floor(at/16)*16,"from the bar it was at");
  await p.evaluate(()=>{state.settings.ambient=false;});t.ok(await waitFor(p,()=>!DinoSfx._stats().tune),"ambient sound off is music off");
  await p.evaluate(()=>{state.settings.ambient=true;});t.ok(await waitFor(p,()=>!!DinoSfx._stats().tune),"and on again is on again");
  await p.evaluate(()=>{const n=Rest.now;Rest._idleMs=1;Rest._deepMs=1;Rest.now=()=>Date.now()+1e6;Rest.check();Rest.now=n;});
  t.ok(await waitFor(p,()=>Rest.on()&&!DinoSfx._stats().tune&&!DinoSfx._stats().timer),"a rest parks it with no timer left");
  await p.evaluate(()=>{Rest._idleMs=1e9;Rest._deepMs=1e9;Rest.poke();});t.ok(await waitFor(p,()=>DinoSfx._stats().tune==="dig"),"and waking brings it back");
  // two passes of a tune (over a minute), rendered: quiet, quieter under the voice, everything unplugged at the end
  const R=await p.evaluate(async()=>{const real=window.setTimeout,out={};DinoSfx.stop();
    for(const talk of[false,true]){const o=fake(24);Sound.busy=()=>talk;let q=null;window.setTimeout=(f,ms)=>ms===110?(q=f,1):real(f,ms);
      try{DinoSfx.music("map");for(let s=0;s<230;s++){o.adv(.1);const f=q;q=null;if(f)f();}}finally{window.setTimeout=real;}
      const b=await o.startRendering();out[talk?"talk":"free"]=peak(b);DinoSfx.stop();}
    Sound.busy=T.busy;return out;});
  t.ok(R.free>.02&&R.free<.3,"the music is quiet: peak "+R.free.toFixed(3));t.ok(R.talk<R.free*.6,"and much quieter while he is being talked to: "+R.talk.toFixed(3));
  await p.evaluate(()=>{Sound.ctx=T.ctx;Modes.top=T.mode;DinoSfx.stop();});
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
