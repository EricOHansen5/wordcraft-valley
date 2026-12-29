// What the game can ask of the desktop app. The game sees it as window.WCV_DESKTOP (DESKTOP in app/index.html).
"use strict";
const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("WCV_DESKTOP",{
  platform:process.platform,
  quit:()=>ipcRenderer.send("wcv-quit"),
  toggleFullscreen:()=>ipcRenderer.send("wcv-fullscreen"),
  // the window is closing: fn() saves (it may return a promise), then the app goes
  onClosing:fn=>ipcRenderer.on("wcv-closing",async()=>{try{await fn();}catch(e){}ipcRenderer.send("wcv-saved");}),
});
