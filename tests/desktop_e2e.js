// The desktop (Steam) edition of the page, in the test browser with a stand-in for desktop/preload.js; and that without
// it the page is the iPad's. The app itself has its own tests (desktop/test/).
const {launch,check,waitFor}=require("./lib");
(async()=>{const t=check("desktop edition");
  const fake=()=>{window.__quit=0;window.WCV_DESKTOP={platform:"test",quit(){window.__quit++;},toggleFullscreen(){},onClosing(f){window.__closing=f;}};};
  let g=await launch({home:true,init:fake}),p=g.page;
  t.ok(await waitFor(p,"#ovName"),"a first start asks for a name");
  t.ok(!await p.evaluate(()=>document.getElementById("coach").classList.contains("on")),"the tour waits for it");
  await p.click("#nameGo");
  t.ok(await p.evaluate(()=>heroName()==="Ash"&&state.named),"left empty, the hero is Ash");
  t.ok(await waitFor(p,()=>document.getElementById("coach").classList.contains("on")),"then the tour starts");
  await p.evaluate(()=>{Coach.skip();state.sync.url="http://192.168.1.91:8088";openParent();});
  const txt=await p.evaluate(()=>{const o=document.getElementById("ovParent").cloneNode(true);o.querySelectorAll("*").forEach(n=>{if(n.style&&n.style.display==="none")n.remove();});return o.textContent;});
  t.ok(!/asher|ipad|home server|\bnas\b/i.test(txt),"the grown-up menu says nothing of Asher, an iPad or a home server: "+(txt.match(/.{30}(asher|ipad|home server|\bnas\b).{20}/i)||[""])[0]);
  const urls=[];p.on("request",r=>urls.push(r.url()));
  await p.evaluate(()=>Sync.ping());t.ok(urls.some(u=>u.includes("/api/ping"))&&!urls.some(u=>u.includes("192.168")),"copies go to the app, not to an address in an imported save");
  t.ok(await p.evaluate(async()=>!Speech.available()&&await Talk.hear(new Blob(["x"]),["cat"])===null),"no online recogniser, no NAS listener");
  await p.evaluate(()=>{hide("ovParent");Home.home();});await p.click("#hQuit");await p.click("#quitNo");
  t.ok(await p.evaluate(()=>!window.__quit&&!document.getElementById("ovQuit")),"⏻ asks first");
  await p.click("#hQuit");await p.click("#quitYes");t.ok(await p.evaluate(()=>window.__quit===1),"and then stops");
  t.ok(!g.errs.length,"no page errors: "+g.errs.join(" | "));await g.close();
  g=await launch({home:true});p=g.page;
  t.ok(await p.evaluate(()=>DESKTOP===null&&heroName()==="Asher"&&state.noteFrom==="Dad"&&!("named" in state)&&!document.getElementById("hQuit")&&!document.getElementById("ovName")),"without it, the page is the iPad's");
  await p.evaluate(()=>openParent());t.ok(/Home server backup/.test(await p.textContent("#syncRow")),"with its home server backup");
  t.ok(!g.errs.length,"no page errors: "+g.errs.join(" | "));await g.close();
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
