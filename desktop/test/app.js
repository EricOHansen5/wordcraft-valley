// The desktop app itself, in Electron with no window on the screen: node desktop/test/app.js [path to a built app]
"use strict";
const {_electron}=require("playwright"),fs=require("fs"),os=require("os"),path=require("path");
let bad=0;const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++;};
const built=process.argv[2]&&path.resolve(process.argv[2]),data=fs.mkdtempSync(path.join(os.tmpdir(),"wcv-desktop-"));
const start=async(dir=data)=>{
  const args=process.platform==="linux"?["--ozone-platform=headless","--no-sandbox"]:[];
  const app=await _electron.launch({executablePath:built||require("electron"),args:built?args:[...args,path.join(__dirname,"..")],
    env:{...process.env,WCV_USERDATA:dir,WCV_WINDOWED:"1"}});
  const page=await app.firstWindow(),errs=[];page.on("pageerror",e=>errs.push(e.message));
  await page.waitForFunction(()=>/^Version/.test((document.getElementById("appVer")||{}).textContent||""),null,{timeout:30000});
  return{app,page,errs};};
const quit=async a=>{const t=Date.now(),gone=new Promise(r=>a.app.process().once("exit",r));
  await a.page.evaluate(()=>{WCV_DESKTOP.quit();}).catch(()=>{});await gone;return Date.now()-t;};
(async()=>{
  let a=await start(),p=a.page;
  ok(p.url()==="app://game/index.html","the game opens from the app itself");
  ok(await p.evaluate(()=>!!DESKTOP&&isSecureContext&&DB.mode()!=="mem"&&typeof require==="undefined"),"desktop edition, real storage, no Node in the page");
  await p.waitForSelector("#ovName");await p.fill("#nameIn","Mia");await p.click("#nameGo");
  ok(await p.evaluate(()=>heroName())==="Mia","the first start asks for a name");
  ok(await p.evaluate(async()=>{const j=await VoicePack.load(),f=Object.values(j)[0],b=await(await fetch("voice/"+f)).arrayBuffer();return (await Sound.ctx().decodeAudioData(b)).duration>0;}),"the game voice plays");
  const out=await p.evaluate(()=>Promise.all(["https://example.com/","http://127.0.0.1:8088/api/ping","app://other/index.html"].map(u=>fetch(u,{mode:"no-cors"}).then(()=>"reached",()=>"no"))));
  ok(out.every(x=>x==="no"),"nothing outside the app can be reached: "+out);
  const past=await p.evaluate(()=>Promise.all(["/../main.js","/%2e%2e/main.js","/..%2fmain.js","/..%5cmain.js"].map(u=>fetch(u).then(r=>r.status))));
  ok(past.every(x=>x>=400),"nor files beside the game: "+past);
  ok(await p.evaluate(()=>window.open("https://example.com/")===null),"no new windows");
  await p.evaluate(async()=>{state.wordsRead=42;state.gems=7;await DB.set("blobs","aud:cat",new Blob(["meow"],{type:"audio/webm"}));});
  ok(!a.errs.length,"no page errors: "+a.errs.join(" | "));
  const ms=await quit(a);ok(ms<3900,"it closes by itself once saved ("+ms+" ms)");
  const f=path.join(data,"saves","valley.json"),j=JSON.parse(fs.readFileSync(f,"utf8"));
  ok(j.words===42&&j.state.hero==="Mia"&&j.refs["aud:cat"],"closing leaves a copy in saves/");
  a=await start();p=a.page;
  ok(await p.evaluate(()=>state.wordsRead===42&&heroName()==="Mia"&&!document.getElementById("ovName")),"the next start carries on, without asking the name");
  await quit(a);
  // another computer: only the saves folder arrives, as Steam Cloud brings it
  const two=fs.mkdtempSync(path.join(os.tmpdir(),"wcv-desktop-"));fs.cpSync(path.join(data,"saves"),path.join(two,"saves"),{recursive:true});
  a=await start(two);p=a.page;
  await p.waitForSelector("#ovSync",{timeout:10000});
  ok(/We found your valley/.test(await p.textContent("#ovSync")),"a new computer finds the valley");
  ok(!await p.$("#ovName")&&await p.waitForTimeout(4500).then(()=>p.locator("#ovSync").count())===1,"once, and does not ask the name as well");
  await p.click("#soYes");
  ok(await p.waitForFunction(()=>state.wordsRead===42&&state.gems===7&&heroName()==="Mia",null,{timeout:8000}).then(()=>true,()=>false),"and carries on from it");
  ok(await p.evaluate(async()=>{const b=await DB.get("blobs","aud:cat");return !!b&&await b.text()==="meow";}),"recordings too");
  await quit(a);
  [data,two].forEach(d=>fs.rmSync(d,{recursive:true,force:true}));
  process.exit(bad?1:0);
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
