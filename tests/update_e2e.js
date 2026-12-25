// A new release reaches a device that already has the game: every file of it is new (none from the browser's own cache),
// and the page refreshes itself, on Home only. Runs the real home server (its Cache-Control headers matter here) on a
// copy of app/ that the suite "releases" new versions into.
"use strict";
const fs=require("fs"),os=require("os"),path=require("path"),{spawn}=require("child_process"),{chromium}=require("playwright");
const {check,waitFor,freePort,booted}=require("./lib");
const ROOT=path.join(__dirname,".."),TMP=fs.mkdtempSync(path.join(os.tmpdir(),"wcv-up-")),APP=path.join(TMP,"app");
const HOLD=["index.html","sw.js","dino/map.js","content/dinos.js"],orig={};
// every file of a release carries its name, so a page made of two releases shows
function release(v){
  const put=(f,s)=>fs.writeFileSync(path.join(APP,f),s);
  put("index.html",orig["index.html"].replace(/APP_VERSION="[^"]+"/,`APP_VERSION="${v}"`));
  ["dino/map.js","content/dinos.js"].forEach(f=>put(f,orig[f]+`\n;(window.__rel=window.__rel||{})["${f}"]="${v}";\n`));
  put("sw.js",orig["sw.js"].replace(/VERSION = "[^"]+"/,`VERSION = "${v}"`));
}
(async()=>{
  const t=check("update");let srv,browser;
  try{
    fs.cpSync(path.join(ROOT,"app"),APP,{recursive:true,filter:s=>path.basename(s)!=="voice"});
    HOLD.forEach(f=>orig[f]=fs.readFileSync(path.join(APP,f),"utf8"));
    release("t1");
    const port=await freePort(),url=`http://localhost:${port}/`;
    srv=spawn(process.execPath,[path.join(ROOT,"server/server.js")],{windowsHide:true,stdio:"ignore",
      env:{...process.env,PORT:port,APP,DATA:path.join(TMP,"data"),TOKEN:"",HEAR_URL:"off"}});
    for(let i=0;i<50;i++){try{if((await fetch(url+"api/ping")).ok)break;}catch(e){}await new Promise(r=>setTimeout(r,100));}
    browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
    const ctx=await browser.newContext({viewport:{width:1180,height:820},hasTouch:true}),p=await ctx.newPage(),errs=[];
    p.on("pageerror",e=>errs.push(e.message));
    let loads=0;p.on("load",()=>loads++);
    // (polled here: waitForFunction takes an async function's promise as true)
    const has=async v=>{for(const end=Date.now()+12000;Date.now()<end;await p.waitForTimeout(100))
      if(await p.evaluate(async v=>(await caches.keys()).includes(v)&&!(await caches.keys()).some(k=>/^t/.test(k)&&k!==v)&&!!navigator.serviceWorker.controller,v).catch(()=>false))return true;return false;};
    const runs=()=>p.evaluate(()=>[APP_VERSION,__rel["dino/map.js"],__rel["content/dinos.js"]].join(" "));
    const shows=v=>waitFor(p,v=>typeof APP_VERSION!=="undefined"&&APP_VERSION===v,{arg:v,timeout:8000});

    await p.goto(url);await booted(p);
    t.ok(await has("t1"),"the first visit keeps the game for offline play");
    await p.waitForTimeout(4000);
    t.ok(loads===1,`the first visit does not refresh the page (${loads} load)`);
    await p.evaluate(()=>{state.tour=99;state.gems=77;state.wordsRead=5;save();});await p.waitForTimeout(600);

    // opened twice, as before: whole, not half of each release
    release("t2");
    await p.reload();await booted(p);t.ok(await has("t2"),"the next visit fetches the update");if(await p.evaluate(()=>APP_VERSION)!=="t2"){await p.waitForTimeout(500);await p.reload();}await booted(p);
    t.ok(await runs()==="t2 t2 t2","after an update every file is the new one: page, dino/, content/ = "+await runs());

    // back from the background on Home: checks, and refreshes itself
    release("t3");
    await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
    t.ok(await shows("t3"),"coming back to Home finds the update and refreshes the page by itself");
    await booted(p);t.ok(await runs()==="t3 t3 t3","and it is whole: "+await runs());
    t.ok(await p.evaluate(()=>state.gems)===77,"his save is kept");

    // in a game: it waits until he is back on Home
    await p.evaluate(()=>Dino.open());await waitFor(p,()=>Modes.top()==="dino");
    release("t4");
    await p.evaluate(()=>{state.gems=78;save();if(typeof Update!=="undefined")Update.check(true);});
    t.ok(await has("t4"),"the update arrives while he plays");
    await p.waitForTimeout(4000);
    t.ok(await p.evaluate(()=>APP_VERSION+Modes.top())==="t3dino","the game he is in is not interrupted");
    await p.evaluate(()=>Dino.close());
    t.ok(await shows("t4"),"back on Home, the page refreshes");
    await booted(p);t.ok(await p.evaluate(()=>state.gems)===78,"what he earned in that game is kept");
    const n=loads;await p.waitForTimeout(5000);t.ok(loads===n,"and it refreshes once, not over and over");

    // the Grown-up menu's button: a damaged copy of the same version is made whole, and voices and progress stay
    const tapRefresh=()=>p.evaluate(()=>{Modes.open("parent",document.getElementById("ovParent"));document.getElementById("ovParent").classList.add("on");document.querySelector('[data-tab="set"]').click();document.getElementById("updBtn").click();});
    await p.evaluate(async()=>{const c=await caches.open("t4");await c.put("dino/map.js",new Response("window.__rel={'dino/map.js':'old'};"+(await(await c.match("dino/map.js")).text()).replace(/"t4"/g,'"old"'),{headers:{"content-type":"text/javascript"}}));
      await(await caches.open("wcv-voice-2")).put("voice/keep.mp3",new Response("x"));});
    await p.reload();await booted(p);t.ok(/ old /.test(await runs()),"(a half-old copy, as on the iPad: "+await runs()+")");
    let was=loads;await tapRefresh();
    for(let i=0;i<100&&loads===was;i++)await p.waitForTimeout(100);await booted(p);
    t.ok(await runs()==="t4 t4 t4","Refresh makes a half-old copy whole: "+await runs());
    t.ok(await p.evaluate(async()=>!!(await(await caches.open("wcv-voice-2")).match("voice/keep.mp3"))&&state.gems===78),"Refresh keeps the voice clips and his progress");
    // Refresh with a newer version waiting on the server
    release("t5");was=loads;await tapRefresh();t.ok(await shows("t5"),"Refresh gets a newer version at once");
    await booted(p);t.ok(await runs()==="t5 t5 t5","and all of it: "+await runs());
    // the server is away: it says so, and the game still opens
    srv.kill();await p.waitForTimeout(300);was=loads;await tapRefresh();
    t.ok(await waitFor(p,()=>/Could not get/.test(document.getElementById("updMeta").textContent)&&!document.getElementById("updBtn").disabled),"with the server away Refresh says so");
    t.ok(loads===was,"and leaves the page alone");
    await p.reload();await booted(p);t.ok(await runs()==="t5 t5 t5","and the game still opens offline: "+await runs());
    t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  }catch(e){t.fail("crashed: "+(e&&e.stack||e));}
  finally{try{await browser.close();}catch(e){}try{srv.kill();}catch(e){}try{fs.rmSync(TMP,{recursive:true,force:true});}catch(e){}}
  t.done();
})();
