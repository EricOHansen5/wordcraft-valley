/* The desktop app's saves, as files Steam Cloud can sync:
     valley.json           the newest copy: the save, with a reference to each recording
     valley.prev.json      the one before it, used when the newest can't be read
     recordings/<sha256>   each recording and picture once
   It answers the same requests as the home server (server/server.js), so the game's backup code needs no second way. */
"use strict";
const fs=require("fs"),path=require("path"),crypto=require("crypto");
module.exports=function saves(dir){
  const REC=path.join(dir,"recordings"),NOW=path.join(dir,"valley.json"),PREV=path.join(dir,"valley.prev.json");
  fs.mkdirSync(REC,{recursive:true});
  // written beside the file, then moved over it, so a power cut never leaves half a file
  function put(file,data){
    const tmp=file+".tmp",fd=fs.openSync(tmp,"w");
    try{fs.writeFileSync(fd,data);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
    fs.renameSync(tmp,file);
  }
  const HASH=/^[0-9a-f]{64}$/;
  function read(file){try{const j=JSON.parse(fs.readFileSync(file,"utf8"));return j&&j.kind==="wordcraft-backup"&&j.state?j:null;}catch(e){return null;}}
  const newest=()=>read(NOW)||read(PREV);
  const nameOf=j=>"valley-"+j.savedAt;
  function backup(b){
    if(!b||b.kind!=="wordcraft-backup"||!b.state)throw new Error("not a backup");
    const refs={};
    for(const[k,v]of Object.entries(b.blobs||{})){
      const buf=Buffer.from(String(v.data||""),"base64"),hash=crypto.createHash("sha256").update(buf).digest("hex"),f=path.join(REC,hash);
      if(!fs.existsSync(f)||fs.statSync(f).size!==buf.length)put(f,buf);
      refs[k]={type:v.type,hash};
    }
    // a good newest copy becomes the one before; a damaged one never replaces a good one
    if(read(NOW))fs.copyFileSync(NOW,PREV);
    const j={...b,blobs:undefined,refs};put(NOW,JSON.stringify(j));
    const used=new Set();[j,read(PREV)].forEach(s=>s&&Object.values(s.refs||{}).forEach(r=>used.add(r.hash)));
    fs.readdirSync(REC).forEach(h=>{if(!used.has(h))fs.rmSync(path.join(REC,h),{force:true});});
    return{ok:true,file:nameOf(j),blobs:Object.keys(refs).length};
  }
  function head(){const j=newest();return j?{file:nameOf(j),savedAt:j.savedAt,words:j.words,device:j.state.deviceId||null}:{};}
  function latest(){
    const j=newest();if(!j)return null;const blobs={};
    for(const[k,r]of Object.entries(j.refs||{})){if(!r||!HASH.test(r.hash))continue;
      try{blobs[k]={type:r.type,data:fs.readFileSync(path.join(REC,r.hash)).toString("base64")};}catch(e){}}
    delete j.refs;return{...j,blobs};
  }
  // one request of the game's: {code, body}
  function answer(method,p,text){
    if(p==="/api/ping")return{code:200,body:{ok:true,app:"wordcraft"}};
    if(p==="/api/head")return{code:200,body:head()};
    if(p==="/api/latest"){const j=latest();return j?{code:200,body:j}:{code:404,body:{error:"no copy yet"}};}
    if(p==="/api/backup"&&method==="POST"){
      let j=null;try{j=JSON.parse(text);}catch(e){}
      if(!j||j.kind!=="wordcraft-backup"||!j.state)return{code:400,body:{error:"not a backup"}};
      return{code:200,body:backup(j)};}
    return{code:404,body:{error:"not found"}};
  }
  return{backup,head,latest,answer,dir};
};
