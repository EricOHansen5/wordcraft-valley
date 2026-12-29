/* Wordcraft Valley for the desktop: one window on the same app/ folder the iPad runs, served from app://game/.
   Nothing here or in the page uses the network. Design: docs/superpowers/specs/2026-12-29-desktop-steam-design.md
   Environment, for tests: WCV_USERDATA (a folder for everything it writes), WCV_WINDOWED=1. */
"use strict";
const {app,BrowserWindow,Menu,ipcMain,protocol,session}=require("electron");
const fs=require("fs"),path=require("path");
const HOST="app://game",START=HOST+"/index.html";
// packaged: game/ beside this file (build.js puts it there); from the repo: app/
const GAME=fs.existsSync(path.join(__dirname,"game"))?path.join(__dirname,"game"):path.join(__dirname,"..","app");

app.setName("Wordcraft Valley");
if(process.env.WCV_USERDATA)app.setPath("userData",path.resolve(process.env.WCV_USERDATA));
else app.setPath("userData",path.join(app.getPath("appData"),"Wordcraft Valley"));
// Steam Cloud can sync these folders by name: WinAppDataRoaming, MacAppSupport and LinuxXdgDataHome, then "Wordcraft Valley/saves"
const savesDir=()=>process.platform==="linux"&&!process.env.WCV_USERDATA
  ?path.join(process.env.XDG_DATA_HOME||path.join(app.getPath("home"),".local","share"),"Wordcraft Valley","saves")
  :path.join(app.getPath("userData"),"saves");
// the Steam overlay only draws on a window whose graphics are in the main process
app.commandLine.appendSwitch("in-process-gpu");
if(process.platform==="win32")app.commandLine.appendSwitch("disable-direct-composition");

protocol.registerSchemesAsPrivileged([{scheme:"app",privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,codeCache:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
else{

const TYPES={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".mp3":"audio/mpeg",
  ".png":"image/png",".svg":"image/svg+xml",".webmanifest":"application/manifest+json"};
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
  +"media-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'";
const json=(code,o)=>new Response(JSON.stringify(o),{status:code,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
let saves=null,win=null,closing=false,done=false;

async function serve(req){
  const u=new URL(req.url);if(u.host!=="game")return new Response("no",{status:403});
  let p;try{p=decodeURIComponent(u.pathname);}catch(e){return new Response("bad address",{status:400});}
  if(p.startsWith("/api/")){
    try{const a=saves.answer(req.method,p,req.method==="POST"?await req.text():"");return json(a.code,a.body);}
    catch(e){console.error("saves:",e);return json(500,{error:e.message});}}
  if(req.method!=="GET"&&req.method!=="HEAD")return new Response("no",{status:405});
  const f=path.join(GAME,path.normalize(p==="/"?"/index.html":p));
  if(!f.startsWith(GAME+path.sep))return new Response("no",{status:403});
  try{return new Response(await fs.promises.readFile(f),{headers:{"Content-Type":TYPES[path.extname(f)]||"application/octet-stream","Content-Security-Policy":CSP}});}
  catch(e){return new Response("not found",{status:404});}
}

// ---- full screen or a window, as it was left ----
const prefsFile=()=>path.join(app.getPath("userData"),"window.json");
function prefs(){try{return JSON.parse(fs.readFileSync(prefsFile(),"utf8"));}catch(e){return{};}}
function setFullscreen(on){win.setFullScreen(on);try{fs.writeFileSync(prefsFile(),JSON.stringify({fullscreen:on}));}catch(e){}}

const ours=u=>String(u||"").startsWith(HOST+"/");
function open(){
  win=new BrowserWindow({width:1280,height:800,minWidth:800,minHeight:600,show:false,backgroundColor:"#FFD166",title:"Wordcraft Valley",
    icon:path.join(GAME,"icons","icon-512.png"),
    fullscreen:!process.env.WCV_WINDOWED&&prefs().fullscreen!==false,autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,sandbox:true,nodeIntegration:false,
      spellcheck:false,      // its word lists would be downloaded
      autoplayPolicy:"no-user-gesture-required",devTools:!app.isPackaged}});
  win.once("ready-to-show",()=>win.show());
  const w=win.webContents;
  w.setWindowOpenHandler(()=>({action:"deny"}));
  w.on("will-navigate",(e,url)=>{if(!ours(url))e.preventDefault();});
  w.on("before-input-event",(e,k)=>{
    if(k.type==="keyDown"&&!k.isAutoRepeat&&(k.key==="F11"||(k.alt&&k.key==="Enter"))){e.preventDefault();setFullscreen(!win.isFullScreen());}});
  // closing: the page writes its save and a copy first (4 s at most, so a stuck page can always be closed)
  win.on("close",e=>{
    if(done||w.isCrashed())return;
    e.preventDefault();if(closing)return;closing=true;
    w.send("wcv-closing");setTimeout(finish,4000);});
  win.on("closed",()=>{win=null;app.quit();});
  w.on("render-process-gone",(e,d)=>{if(!closing&&d.reason!=="clean-exit"&&win)win.loadURL(START);});
  win.loadURL(START);
}
function finish(){if(done)return;done=true;if(win)win.destroy();app.quit();}
const fromGame=e=>!!win&&e.sender===win.webContents&&ours(e.senderFrame&&e.senderFrame.url);
ipcMain.on("wcv-saved",e=>{if(closing&&fromGame(e))finish();});
ipcMain.on("wcv-quit",e=>{if(fromGame(e))win.close();});
ipcMain.on("wcv-fullscreen",e=>{if(fromGame(e))setFullscreen(!win.isFullScreen());});
app.on("second-instance",()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
app.on("window-all-closed",()=>app.quit());

app.whenReady().then(()=>{
  saves=require("./saves")(savesDir());
  // Mac needs a menu for ⌘Q and for copy and paste; elsewhere there is none, so Alt can't bring one up
  Menu.setApplicationMenu(process.platform==="darwin"?Menu.buildFromTemplate([{role:"appMenu"},{role:"editMenu"}]):null);
  const s=session.defaultSession;
  s.protocol.handle("app",serve);
  s.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!/^(app:\/\/game\/|blob:|data:|devtools:)/.test(d.url)}));
  // the microphone, for the game only; nothing else
  const may=(perm,url,d)=>ours(url)&&(perm==="fullscreen"||perm==="screen-wake-lock"
    ||(perm==="media"&&!((d&&d.mediaTypes)||[]).includes("video")&&(d&&d.mediaType)!=="video"));
  s.setPermissionRequestHandler((w,perm,cb,d)=>cb(may(perm,(d&&d.requestingUrl)||w.getURL(),d)));
  s.setPermissionCheckHandler((w,perm,origin,d)=>may(perm,String(origin||"").replace(/\/?$/,"/"),d));
  open();
}).catch(e=>{console.error(e);app.exit(1);});
}
