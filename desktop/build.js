/* Builds the desktop app into desktop/dist/, one folder for each system, ready for Steam's upload tool.
     node build.js              Windows, Linux and Mac (Apple and Intel chips)
     node build.js linux        one of: win32 linux darwin
   Windows and Linux builds are complete from any computer. A Mac build made here is not signed: Steam wants Mac apps
   signed and notarized, which needs a Mac and an Apple developer account (README.md). */
"use strict";
const fs=require("fs"),path=require("path");
const APP=path.join(__dirname,"..","app"),OUT=path.join(__dirname,"dist"),STAGE=path.join(OUT,"stage");
const only=process.argv.slice(2);
// ---- the game's folder, less what only the web version uses, and less the clips that say Asher's name ----
function stage(){
  fs.rmSync(STAGE,{recursive:true,force:true});fs.mkdirSync(STAGE,{recursive:true});
  for(const f of ["main.js","preload.js","saves.js"])fs.copyFileSync(path.join(__dirname,f),path.join(STAGE,f));
  const p=require("./package.json");
  fs.writeFileSync(path.join(STAGE,"package.json"),JSON.stringify({name:p.name,productName:p.productName,version:p.version,description:p.description,main:p.main}));
  const index=JSON.parse(fs.readFileSync(path.join(APP,"voice","index.json"),"utf8")),keep={};
  for(const[k,v]of Object.entries(index))if(!/\basher\b/.test(k))keep[k]=v;
  const clips=new Set(Object.values(keep));
  fs.cpSync(APP,path.join(STAGE,"game"),{recursive:true,filter:f=>{const r=path.relative(APP,f).split(path.sep).join("/");
    if(r==="sw.js"||r==="_headers"||r==="voice/index.json")return false;
    return!/^voice\/.+\.mp3$/.test(r)||clips.has(r.slice(6));}});
  fs.writeFileSync(path.join(STAGE,"game","voice","index.json"),JSON.stringify(keep));
  return{kept:clips.size,left:Object.keys(index).length-Object.keys(keep).length};
}
(async()=>{
  const v=stage();console.log(`game staged: ${v.kept} voice clips, ${v.left} with the name left out`);
  const {packager}=await import("@electron/packager");
  const base={dir:STAGE,out:OUT,overwrite:true,name:"Wordcraft Valley",asar:true,prune:false,quiet:true,
    electronVersion:require("./package.json").devDependencies.electron,appBundleId:"com.wordcraftvalley.game",
    icon:path.join(__dirname,"icons","icon"),extraResource:[path.join(__dirname,"THIRD-PARTY.md")],
    win32metadata:{ProductName:"Wordcraft Valley",FileDescription:"Wordcraft Valley"},
    extendInfo:{NSMicrophoneUsageDescription:"To record your child reading and to listen to spoken answers. Recordings stay on this computer."}};
  for(const[platform,arch]of [["win32","x64"],["linux","x64"],["darwin","arm64"],["darwin","x64"]]){
    if(only.length&&!only.includes(platform))continue;
    const [out]=await packager({...base,platform,arch,...(platform==="linux"?{executableName:"wordcraft-valley"}:{})});
    console.log("built",path.relative(process.cwd(),out));
  }
  fs.rmSync(STAGE,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exit(1);});
