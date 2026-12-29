/* ================================================================
   DINO DIG: the dig you feel (screen "dig", args {id}; {id, deep: 0-2, site} is the Deep Dig of deep.js: metal bones in a dark cave)
   One canvas: the real site on top, the dig pit, the bone tray. The pit is layers over the bones: rock (pick), loose sand
   and packed clay (brush). Each layer is a canvas that is really rubbed out under his finger; a coarse grid beside it (G px)
   knows how much is gone, so nothing reads pixels back. `comp` is the layers put together, redrawn only where he dug.
   Radar -> flag -> pick -> brush -> the bone pops up -> he reads its tag -> plaster jacket -> its slot in the tray (saved).
   ================================================================ */
const DinoDig=(()=>{
  const G=10,K=()=>DinoKit,INK="#2E2620",TAU=6.2832;
  // everything said here, whole lines (each gets a recorded clip)
  const LN={
    start:"Let's dig! A dinosaur is hiding in the rock.",
    start2:"Let's dig! Old bones are hiding in the rock.",start3:"Let's dig! Old bones are hiding in the sticky tar.",
    wing:"A giant dragonfly wing! It was a little longer than a ruler!",spine:"A shark spine! This shark lived in rivers and ponds.",twist:"Twisty fossil poop! It came from a river shark.",
    beetle:"A beetle! It got stuck in the tar, too.",cone:"A pine cone! The tar kept it safe for thousands of years.",mouse:"A tiny mouse jaw! The tar pits are full of little bones, too.",
   done2:"You found every bone! Now let's build it!",
    start4:"Let's dig! Old bones are hiding in the frozen ground.",ice:"Hard ice! Pour warm water on it, and it melts.",
    hair:"Mammoth hair! The ice kept it safe for thousands of years.",seed:"An old, old seed! Scientists grew flowers from frozen seeds like this one.",squir:"A frozen squirrel! It curled up to sleep for the winter, thousands of years ago.",
    gink:"A ginkgo leaf! Ginkgo trees grew here, and they still grow today.",tjaw:"A tiny jaw! It came from a furry cousin of the platypus.",
    snake:"An ammonite! Long ago, people here called them snake stones.",finger:"A belemnite! This hard part was inside an animal like a squid.",vert:"A bone from the back of a sea reptile! People here called these verteberries.",
    coon:"A cocoon! A wasp grew up in it. There are lots of them at Egg Mountain.",curl:"A piece of a Troodon egg! It is smooth, like the egg of a hen.",den:"A tiny furry animal! A bunch of them lived in a hole, all cuddled up.",
    pod:"A bean pod! Beans grew in this jungle after the dinosaurs were gone.",coal:"Coal! Old swamp plants turned into this shiny black rock.",croc:"A tooth from an old cousin of crocodiles! They lived in this swamp too.",
    print:"A footprint! A small dinosaur walked here in the wet mud.",armor:"A piece of armor! It came from the back of an old reptile.",
    roach:"A bug! It looked like a cockroach, long before the dinosaurs.",bark:"Bark from a giant tree! It looks like the skin of a snake.",snail:"A tiny snail! It is one of the oldest land snails ever found.",
    jelly:"A jellyfish! It is one of the oldest jellyfish ever found.",wiwax:"Wiwaxia! It was like a slug with scales and spikes.",minifish:"One of the first fish ever! It was only as long as your finger.",
    fang:"A Spinosaurus tooth! Dinosaurs lost old teeth and grew new ones, all their lives.",
    skin:"Dinosaur skin! It left its bumpy pattern in the mud, and the mud turned to stone.",
    plume:"A feather! It turned to stone, and you can still see every line.",bloom:"A fossil flower! It is one of the oldest flowers ever found.",
    lily:"A sea lily! It looks like a flower, but it was an animal.",coil:"A curly shell! The animal inside was a bit like a squid.",
    minnow:"A tiny fish! Thousands of them lived in the lakes here.",tooth:"A shark tooth! Sharks swam here long ago.",clam:"A piece of a giant clam! Some clams here were longer than a bed!",ammo:"An ammonite! It was a bit like a squid that lived in a shell.",
    radar:"Tap the radar. It can find bones.",
    pick:"Hard rock! Tap it with the pick.",
    brush:"Now brush the sand away with your finger.",
    tink:"Careful! Bones are delicate. Use the brush.",
    found:"You found a bone!",
    hint:"Look for the ring. Something is hiding there.",
    empty:"No bones here. Try another spot.",
    done:"You found every bone! Now let's build your dinosaur.",
    gem:"Ooh, a shiny gem!",
    worm:"A wiggly worm! Hello, worm.",
    poop:"Fossil poop! It is real dinosaur poop that turned to stone.",
    leaf:"A leaf fossil! This leaf grew when dinosaurs were alive.",
    amber:"Amber! It is tree sap that turned hard, with a tiny bug inside.",
    shell:"A snail shell! It turned to stone long, long ago.",
    wood:"Stone wood! A tree fell down, and its wood turned to stone.",
    egg:"A piece of dinosaur eggshell! It is very, very old."};
  const PAL={ // sand, its wall, clay, deep, rock, rock light
    hell:["#D9BC88","#A98656","#A9825A","#7A5A41","#8D8578","#B5AC9C"],
    morrison:["#D99A6C","#A8643F","#AE6B47","#7B4733","#8A7A74","#B3A198"],
    gobi:["#E59A5C","#B4652F","#C0713F","#8A4A2C","#9A7360","#C39A82"],
    alberta:["#CBBE9C","#94866A","#9C8F78","#6C6456","#857E74","#B4AC9E"],
    kansas:["#E6D9B4","#B8A574","#BFAE84","#8C7E60","#A0978A","#CEC6B4"],
    tar:["#A58F69","#6B583F","#66523C","#33281F","#57504A","#837A70"],
    pond:["#D39470","#A5614A","#A05440","#703829","#8A5546","#BE917C"],
    ohio:["#A9A599","#77736A","#6F6E6B","#454549","#595B62","#8B8E98"],
    china:["#DDD3B8","#A99C7C","#A39A86","#6F6A60","#8E8B80","#BDB9A8"],
    patag:["#E0A777","#B06B45","#B4694A","#7A4635","#A98468","#D9B899"],
    sahara:["#F0CF94","#D9A760","#C98C4C","#A5683A","#B99A72","#EBD3A4"],
    burgess:["#A9B2B8","#76838D","#66727D","#3F4954","#56616D","#8B98A3"],
    joggins:["#B9A48C","#85705C","#7C6552","#3A322E","#6B6058","#A19485"],
    ghost:["#D08B66","#A9603F","#9A5236","#5E2F20","#8A5A48","#C2937C"],
    cerre:["#B8AE98","#7F7666","#6E675C","#2F2C2A","#5C5852","#98928A"],
    eggmt:["#C9BFA0","#A39A80","#9C7F70","#6E6258","#8A7A6A","#B8AE98"],
    lyme:["#CFC2A0","#A2977F","#7F8790","#4C545E","#6A727C","#A3ABB2"],
    yukon:["#E3EBF0","#9AA7B2","#8D7F72","#54483F","#8FC3E0","#D8F0FB"],
    polar:["#C9CDB8","#9AA08A","#7B8478","#4A534C","#6A746C","#A9B2A4"],
    whale:["#F0CF94","#D9A760","#C98C4C","#A5683A","#B99A72","#EBD3A4"]};
  const FINDS={hell:["leaf","amber","shell"],morrison:["leaf","shell","wood"],gobi:["egg","egg","wood"],alberta:["shell","leaf","amber"],kansas:["tooth","clam","ammo"],tar:["beetle","cone","mouse"],pond:["wing","spine","twist"],ohio:["tooth","lily","coil"],china:["plume","bloom","minnow"],patag:["egg","skin","wood"],sahara:["fang","wood","shell"],burgess:["jelly","wiwax","minifish"],joggins:["roach","bark","snail"],ghost:["print","wood","armor"],cerre:["pod","coal","croc"],eggmt:["coon","curl","den"],lyme:["snake","finger","vert"],yukon:["hair","seed","squir"],polar:["gink","tjaw","wood"],whale:["tooth","shell","wood"]};
  let S=null;
  const mk=(w,h)=>K().cv(w,h);      // the kit frees them all when he leaves
  const sfx=n=>{try{if(typeof DinoSfx!=="undefined"&&DinoSfx.play)DinoSfx.play(n);}catch(e){}};
  const siteOf=id=>K().D().sites.find(s=>s.dinos.indexOf(id)>=0)||K().D().sites[0];
  const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
  // --- art with a plain stand-in while a drawing is missing ---
  function bone(c,id,w,o){
    try{if(typeof DinoArt!=="undefined"&&DinoArt.bone){DinoArt.bone(c,id,w,o);return;}}catch(e){}
    const s=o.size;c.save();c.translate(o.x,o.y);c.rotate((o.rot||0)-.6);c.fillStyle="#F3E7CB";c.strokeStyle="#7D674A";c.lineWidth=s*.025;c.beginPath();
    [[-.36,-.09],[-.36,.09],[.36,-.09],[.36,.09]].forEach(p=>{c.moveTo(p[0]*s+s*.11,p[1]*s);c.arc(p[0]*s,p[1]*s,s*.11,0,TAU);});c.stroke();c.fill();c.fillRect(-s*.36,-s*.09,s*.72,s*.18);c.restore();
  }
  function tool(c,n,x,y,size,rot){
    try{if(typeof DinoScene!=="undefined"&&DinoScene.tool){DinoScene.tool(c,n,{x,y,size,rot:rot||0});return;}}catch(e){}
    c.save();c.translate(x,y);c.rotate(rot||0);const s=size/100;c.scale(s,s);c.lineWidth=5;c.strokeStyle=INK;c.lineJoin="round";
    if(n==="radar"){c.fillStyle="#3C4A5A";rr(c,-36,-36,72,72,14);c.fill();c.stroke();c.strokeStyle="#7CF5C4";c.beginPath();c.arc(0,0,22,0,TAU);c.moveTo(11,0);c.arc(0,0,11,0,TAU);c.moveTo(0,0);c.lineTo(16,-16);c.stroke();}
    else{c.fillStyle="#A8713F";rr(c,-6,-20,12,62,5);c.fill();c.stroke();
      if(n==="pick"){c.fillStyle="#AEB9C4";c.beginPath();c.moveTo(-42,-12);c.quadraticCurveTo(0,-54,42,-12);c.quadraticCurveTo(0,-30,-42,-12);c.fill();c.stroke();}
      else{c.fillStyle="#F2D27A";rr(c,-20,-44,40,30,6);c.fill();c.stroke();}}
    c.restore();
  }
  // a soft solid-colour copy of a drawing (the radar's x-ray glow, the tray's empty shape)
  function tint(src,color){const c=mk(src.width,src.height),x=c.getContext("2d");x.drawImage(src,0,0);x.globalCompositeOperation="source-in";x.fillStyle=color;x.fillRect(0,0,c.width,c.height);return c;}
  function sprite(id,w,size,q,dirt){const c=mk(size*q,size*q),x=c.getContext("2d");x.scale(q,q);bone(x,id,w,{x:size/2,y:size/2,size:size*.94,rot:0,alpha:1,dirt:dirt||0});if(S&&S.dlv>=0)DinoDeep.metal(c,S.dlv);return c;}
  // deep under the ground everything is darker
  const dark=h=>"#"+[1,3,5].map((i,k)=>("0"+Math.round(parseInt(h.substr(i,2),16)*[.56,.52,.66][k]).toString(16)).slice(-2)).join("");

  // --- building the pit ---
  function layout(W,H){
    const land=W>H*1.02,small=Math.min(W,H)<520,top=Math.round(K().clamp(H*.19,72,136)),tray=small?84:104,bar=small?(land?K().clamp(Math.floor((H-top-14)/3),60,80):80):104;
    const p=land?{x:bar+14,y:top,w:W-bar-28,h:H-top-tray-12}:{x:12,y:top,w:W-24,h:H-top-tray-bar-14};
    return{W,H,land,small,top,tray,bar,p,ty:H-tray};
  }
  // the pit starts as plain colour, ready for his hands at once; texture() lays the real sand and stone over it in the first
  // frames ("source-atop": only where the colour still is, so what he has dug stays dug)
  function flat(w,h,q,col){const c=mk(w*q,h*q),x=c.getContext("2d");x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c;}
  function texture(c,site,w,h,q,layer,seed){
    const x=c.getContext("2d"),P=PAL[site]||PAL.hell,R=rng(seed);x.globalCompositeOperation="source-atop";x.globalAlpha=1;x.setTransform(q,0,0,q,0,0);
    let own=true;try{if(typeof DinoScene!=="undefined"&&DinoScene.dirt){DinoScene.dirt(x,w,h,site,layer===1?2:layer);own=false;}}catch(e){own=true;}
    if(layer===1){x.globalAlpha=own?1:.72;x.fillStyle=P[2];x.fillRect(0,0,w,h);x.globalAlpha=1;own=true;}  // clay: its own colour, so he sees which layer he is in
    else if(own){x.fillStyle=layer?P[3]:P[0];x.fillRect(0,0,w,h);}
    if(own){for(let i=0;i<w*h/900;i++){x.globalAlpha=.05+R()*.09;x.fillStyle=R()<.5?"#fff":"#3A2413";x.beginPath();x.ellipse(R()*w,R()*h,4+R()*26,2+R()*8,0,0,TAU);x.fill();}
      for(let i=0;i<w*h/260;i++){x.globalAlpha=.12+R()*.22;x.fillStyle=R()<.45?"#fff":"#3A2413";const s=1+R()*2.4;x.fillRect(R()*w,R()*h,s,s);}x.globalAlpha=1;}
    if(S&&S.dlv>=0){x.globalAlpha=1;x.fillStyle="rgba(28,14,48,.42)";x.fillRect(0,0,w,h);}
    x.globalCompositeOperation="source-over";
  }
  // a rubbing-out stamp: gritty, so the edge of the hole looks like sand and not like a spray can
  function stamp(r,seed){const c=mk(r*2,r*2),x=c.getContext("2d"),R=rng(seed);const g=x.createRadialGradient(r,r,r*.2,r,r,r*.86);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.7,"rgba(0,0,0,.75)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,r*2,r*2);
    x.fillStyle="#000";for(let i=0;i<90;i++){const a=R()*TAU,d=r*(.5+R()*.46),s=1+R()*r*.07;x.globalAlpha=.4+R()*.6;x.beginPath();x.arc(r+Math.cos(a)*d,r+Math.sin(a)*d,s,0,TAU);x.fill();}return c;}
  const icy=()=>S&&S.site&&S.site.id==="yukon";
  // a can of warm water, tipped as it pours: k = how far
  function can(c,x,y,size,k,t){c.save();c.translate(x,y);const s=size/100;c.scale(s,s);c.rotate(-.15-k*.75);c.strokeStyle=INK;c.lineWidth=5;c.lineJoin=c.lineCap="round";
    c.beginPath();c.arc(4,-26,22,Math.PI,0);c.stroke();c.fillStyle="#E2572B";c.beginPath();c.moveTo(-24,-24);c.lineTo(32,-24);c.lineTo(28,30);c.lineTo(-20,30);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(-22,6);c.lineTo(-52,-16);c.lineTo(-46,-24);c.lineTo(-23,-10);c.closePath();c.fill();c.stroke();
    c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=4;[-6,8,20].forEach((q,i)=>{c.beginPath();c.moveTo(q,-46);c.quadraticCurveTo(q+7*Math.sin((t||0)*4+i),-56,q,-66);c.stroke();});c.restore();}
  function rockSprite(r,q,P,R){
    const m=r.r*1.35,c=mk(m*2*q,m*2*q),x=c.getContext("2d"),n=9,pt=[];x.scale(q,q);x.translate(m,m);
    for(let i=0;i<n;i++){const a=i/n*TAU+R()*.25,d=r.r*(.86+R()*.24);pt.push([Math.cos(a)*d,Math.sin(a)*d*.94]);}
    const path=(s,dx,dy)=>{x.beginPath();pt.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0]*s+dx,p[1]*s+dy));x.closePath();};
    x.lineJoin="round";x.fillStyle="rgba(30,18,8,.32)";path(1.03,3,9);x.fill();
    x.fillStyle=P[4];path(1,0,0);x.fill();x.lineWidth=3.5;x.strokeStyle="rgba(46,38,32,.75)";x.stroke();
    x.save();path(.98,0,0);x.clip();x.fillStyle=P[5];path(.8,-r.r*.07,-r.r*.15);x.fill();
    x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.moveTo(pt[5][0]*.75,pt[5][1]*.75);x.lineTo(pt[6][0]*.8,pt[6][1]*.85);x.lineTo(pt[7][0]*.75,pt[7][1]*.85);x.lineTo(0,-r.r*.18);x.closePath();x.fill();
    x.fillStyle="rgba(40,25,15,.16)";path(1,r.r*.1,r.r*.82);x.fill();
    for(let i=0;i<16;i++){x.fillStyle=R()<.5?"rgba(255,255,255,.3)":"rgba(40,28,18,.25)";x.beginPath();x.arc((R()-.5)*r.r*1.6,(R()-.5)*r.r*1.6,1+R()*2,0,TAU);x.fill();}
    if(icy()){x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=r.r*.09;x.lineCap="round";[[-.5,-.1,-.1,-.5],[-.3,.12,.1,-.28],[.2,.4,.45,.15]].forEach(k=>{x.beginPath();x.moveTo(k[0]*r.r,k[1]*r.r);x.lineTo(k[2]*r.r,k[3]*r.r);x.stroke();});}x.restore();
    // cracks: each hit shows a few more of these
    r.cracks=[];for(let i=0;i<7;i++){const a=i*2.4+R()*.7,L=[[0,0]];let px=0,py=0;for(let j=1;j<4;j++){px=Math.cos(a+(R()-.5)*.9)*r.r*.3*j;py=Math.sin(a+(R()-.5)*.9)*r.r*.28*j;L.push([px,py]);}r.cracks.push(L);}
    r.m=m;return c;
  }
  function build(W,H,old){
    ["cSand","cClay","deep","cWall","under","comp","trayC","banner"].forEach(k=>{if(S[k])K().zero(S[k]);S[k]=null;});(S.st||[]).concat(...[S.bones,S.rocks].map(l=>(l||[]).map(b=>b.spr)),(S.bones||[]).map(b=>b.glow),(S.bones||[]).map(b=>b.tray)).forEach(c=>{if(c)K().zero(c);});
    const L=S.L=layout(W,H),p=L.p,q=S.q=Math.min(1.5,S.loop?S.loop.k||1:window.devicePixelRatio||1),P=S.P=S.dlv>=0?(PAL[S.site.id]||PAL.hell).map(dark):PAL[S.site.id]||PAL.hell;
    let seed=7+(S.dlv+1)*101;for(let i=0;i<S.id.length;i++)seed=seed*31+S.id.charCodeAt(i);const R=rng(seed);
    S.gw=Math.ceil(p.w/G);S.gh=Math.ceil(p.h/G);const n=S.gw*S.gh;S.sand=new Float32Array(n).fill(1);S.clay=new Float32Array(n).fill(1);S.rockAt=new Int16Array(n).fill(-1);
    S.cSand=flat(p.w,p.h,q,P[0]);S.cClay=flat(p.w,p.h,q,P[2]);S.deep=flat(p.w,p.h,q,P[3]);
    const lay=(n,l,cv)=>()=>{try{if(DinoScene.dirtReady&&!DinoScene.dirtReady(S.site.id,n===1?2:n,22))return false;}catch(e){}texture(cv,S.site.id,p.w,p.h,q,n,seed+l);if(n===2)paintUnder();compose(0,0,p.w,p.h);return true;};
    S.jobs=(S.jobs||[]).filter(f=>f.icon).concat([lay(0,1,S.cSand),lay(1,2,S.cClay),lay(2,3,S.deep)]);      // a turn in the first frames keeps the tool pictures still to draw
    S.cWall=mk(p.w*q,p.h*q);const wx=S.cWall.getContext("2d");wx.fillStyle=P[1];wx.fillRect(0,0,S.cWall.width,S.cWall.height);
    S.under=mk(p.w*q,p.h*q);S.comp=mk(p.w*q,p.h*q);
    S.br=K().clamp(Math.min(p.w,p.h)*.078,28,38);S.st=[stamp(48,3),stamp(48,5),stamp(48,9)];
    // five bones in a 3x2 (or 2x3) field, always in the same places for this dinosaur, so coming back finds them where they were
    const cols=p.w>p.h*1.1?3:2,rows=cols===3?2:3,cw=p.w/cols,ch=p.h/rows,spots=[];for(let i=0;i<cols*rows;i++)spots.push(i);
    for(let i=spots.length-1;i>0;i--){const j=Math.floor(R()*(i+1)),t=spots[i];spots[i]=spots[j];spots[j]=t;}
    const size=Math.min(cw,ch)*.84;S.size=size;
    S.bones=S.dino.bones.map((w,i)=>{const s=spots[i],jx=(cw-size)*.4,jy=(ch-size)*.4,b={w,x:(s%cols+.5)*cw+(R()-.5)*2*jx,y:(Math.floor(s/cols)+.5)*ch+(R()-.5)*2*jy,size,rot:(R()-.5)*1.1,share:0,known:false,glint:0,found:S.save.bones.indexOf(w)>=0,cells:[]};
      b.spr=sprite(S.id,w,size,q,.5);b.glow=tint(b.spr,"#B9FFF0");
      if(!b.found){// which grid squares the bone lies in: one small picture read once
        const m=mk(S.gw,S.gh),x=m.getContext("2d");x.scale(1/G,1/G);x.translate(b.x,b.y);x.rotate(b.rot);x.drawImage(b.spr,-size/2,-size/2,size,size);const d=x.getImageData(0,0,S.gw,S.gh).data;
        for(let k=0;k<n;k++)if(d[k*4+3]>110)b.cells.push(k);
        if(b.cells.length<12)for(let k=0;k<n;k++){const dx=(k%S.gw+.5)*G-b.x,dy=(Math.floor(k/S.gw)+.5)*G-b.y;if(dx*dx+dy*dy<size*size*.1)b.cells.push(k);}}
      return b;});
    // surprises in the gaps
    const got=S.save.finds,site=FINDS[S.site.id]||FINDS.hell,kinds=["gem",R()<.5||S.dino.kind?"worm":"poop",site[Math.floor(R()*3)]].filter(k=>got.indexOf(k)<0);
    S.items=[];kinds.forEach(kind=>{let best=null,bd=-1;for(let i=0;i<60;i++){const x=36+R()*(p.w-72),y=36+R()*(p.h-72);let d=1e9;S.bones.forEach(b=>{d=Math.min(d,Math.hypot(b.x-x,b.y-y)-size*.42);});S.items.forEach(o=>{d=Math.min(d,Math.hypot(o.x-x,o.y-y)-50);});if(d>bd){bd=d;best={x,y};}}
      const it={kind,x:best.x,y:best.y,share:0,cells:[]};disc(it.x,it.y,20,k=>it.cells.push(k));S.items.push(it);});
    // rocks: mostly over the bones
    const pr=K().clamp(Math.min(p.w,p.h)/5.6,58,86),rc=Math.floor(p.w/pr),rw=Math.floor(p.h/pr);S.rocks=[];
    const add=(x,y)=>{const r={x:K().clamp(x,pr*.5,p.w-pr*.5),y:K().clamp(y,pr*.5,p.h-pr*.5),r:pr*(.44+R()*.17),hp:R()<.5?3:2,wob:0,i:S.rocks.length};r.spr=rockSprite(r,q,P,R);S.rocks.push(r);disc(r.x,r.y,r.r*.86,k=>{S.rockAt[k]=r.i;});};
    for(let j=0;j<rw;j++)for(let i=0;i<rc;i++){const x=(i+.5+(j%2?.18:-.18))*p.w/rc,y=(j+.5)*p.h/rw;let near=1e9,left=false;S.bones.forEach(b=>{const d=Math.hypot(b.x-x,b.y-y);if(d<near){near=d;left=!b.found;}});
      if(R()>(near<size*.42?(left?.94:.12):.36))continue;
      add(x+(R()-.5)*pr*.5,y+(R()-.5)*pr*.36);}
    // always some work for the pick: at least three rocks over each bone
    S.bones.forEach(b=>{if(b.found)return;for(let g=0;g<12;g++){const on={};b.cells.forEach(k=>{if(S.rockAt[k]>=0)on[S.rockAt[k]]=1;});if(Object.keys(on).length>=3)break;const fr=b.cells.filter(k=>S.rockAt[k]<0);if(!fr.length)break;const k=fr[Math.floor(R()*fr.length)];add((k%S.gw+.5)*G,(Math.floor(k/S.gw)+.5)*G);}});
    // turning the iPad builds a new pit: what he had cleared stays cleared
    if(old)S.bones.forEach(b=>{const o=old.find(x=>x.w===b.w);if(!o||b.found)return;b.known=o.known;if(o.share>.05||o.free)clearOver(b,Math.min(o.share,.8));});
    paintUnder();compose(0,0,p.w,p.h);tray();S.banner=null;
    S.bones.forEach(share);S.items.forEach(share);retarget();
  }
  function disc(x,y,r,f){const x0=Math.max(0,Math.floor((x-r)/G)),x1=Math.min(S.gw-1,Math.floor((x+r)/G)),y0=Math.max(0,Math.floor((y-r)/G)),y1=Math.min(S.gh-1,Math.floor((y+r)/G));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const dx=(i+.5)*G-x,dy=(j+.5)*G-y,d=Math.sqrt(dx*dx+dy*dy);if(d<=r)f(j*S.gw+i,d/r);}}
  function paintUnder(){
    const x=S.under.getContext("2d"),q=S.q;x.setTransform(1,0,0,1,0,0);x.drawImage(S.deep,0,0);x.scale(q,q);
    S.bones.forEach(b=>{if(b.found||b.up)return;x.save();x.translate(b.x,b.y);x.fillStyle="rgba(25,12,4,.28)";x.beginPath();x.ellipse(0,b.size*.06,b.size*.46,b.size*.36,b.rot,0,TAU);x.fill();x.rotate(b.rot);x.drawImage(b.spr,-b.size/2,-b.size/2,b.size,b.size);x.restore();});
    S.items.forEach(o=>{if(!o.ready&&!o.got)drawItem(x,o.kind,o.x,o.y,1,0);});
  }
  // put the layers together, only in this box
  function compose(x,y,w,h){
    const p=S.L.p,q=S.q,x0=Math.max(0,Math.floor(x*q)),y0=Math.max(0,Math.floor(y*q)),x1=Math.min(S.comp.width,Math.ceil((x+w)*q)),y1=Math.min(S.comp.height,Math.ceil((y+h)*q)),W=x1-x0,H=y1-y0;if(W<1||H<1)return;
    const c=S.comp.getContext("2d");c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(x0,y0,W,H);c.clip();
    c.drawImage(S.under,x0,y0,W,H,x0,y0,W,H);c.drawImage(S.cClay,x0,y0,W,H,x0,y0,W,H);
    // the sand's own thickness: its shape in shadow and in dark sand, a little lower
    const lay=(d,a)=>{const o=Math.round(d*q),sy=Math.max(0,y0-o),hh=y1-o-sy;if(hh>0){c.globalAlpha=a;c.drawImage(S.cWall,x0,sy,W,hh,x0,sy+o,W,hh);}};lay(13,.28);lay(7,1);c.globalAlpha=1;
    c.drawImage(S.cSand,x0,y0,W,H,x0,y0,W,H);c.scale(q,q);
    S.rocks.forEach(r=>{if(r.hp>0&&r.x+r.m>x&&r.x-r.m<x+w&&r.y+r.m>y&&r.y-r.m<y+h)drawRock(c,r,r.x,r.y,1,0);});
    c.restore();
  }
  function dirty(x,y,r){const d=S.dirt,a=x-r,b=y-r,e=x+r,f=y+r+16;if(!d.on){d.on=true;d.x=a;d.y=b;d.X=e;d.Y=f;}else{d.x=Math.min(d.x,a);d.y=Math.min(d.y,b);d.X=Math.max(d.X,e);d.Y=Math.max(d.Y,f);}}
  function drawRock(c,r,x,y,s,rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);if(icy())s*=[1,.74,.87,1][r.hp]||1;c.scale(s,s);c.drawImage(r.spr,-r.m,-r.m,r.m*2,r.m*2);
    const n=r.hp===3||icy()?0:r.hp===2?3:7;if(n){for(let k=0;k<2;k++){c.strokeStyle=k?"#2E2620":"rgba(255,255,255,.35)";c.lineWidth=k?(r.hp===1?3.6:2.6):2;c.lineJoin="round";c.beginPath();for(let i=0;i<n;i++)r.cracks[i].forEach((p,j)=>c[j?"lineTo":"moveTo"](p[0]*(r.hp===1?1:.75)+(k?0:1.5),p[1]*(r.hp===1?1:.75)+(k?0:1.5)));c.stroke();}}
    c.restore();}
  function drawItem(c,k,x,y,s,t){
    c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2.5;c.strokeStyle=INK;c.lineJoin=c.lineCap="round";
    if(k==="gem"){c.fillStyle="#4FD3E8";c.beginPath();c.moveTo(-18,-6);c.lineTo(-9,-17);c.lineTo(9,-17);c.lineTo(18,-6);c.lineTo(0,18);c.closePath();c.fill();c.stroke();c.fillStyle="rgba(255,255,255,.65)";c.beginPath();c.moveTo(-9,-15);c.lineTo(-3,-6);c.lineTo(-15,-6);c.closePath();c.fill();c.lineWidth=1.5;c.beginPath();c.moveTo(-18,-6);c.lineTo(18,-6);c.moveTo(-6,-6);c.lineTo(0,18);c.lineTo(6,-6);c.stroke();}
    else if(k==="worm"){for(let z=0;z<2;z++){c.strokeStyle=z?"#EE8C93":INK;c.lineWidth=z?10:14;c.beginPath();for(let i=0;i<=10;i++){const px=-20+i*4,py=Math.sin(i*.8+t*6)*5;c[i?"lineTo":"moveTo"](px,py);}c.stroke();}const hy=Math.sin(8+t*6)*5;c.fillStyle="#fff";c.beginPath();c.arc(18,hy-4,4,0,TAU);c.arc(24,hy-3,4,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(19,hy-4,1.9,0,TAU);c.arc(25,hy-3,1.9,0,TAU);c.fill();}
    else if(k==="poop"){c.fillStyle="#8B6B4C";[[0,11,20,8],[0,2,14,7],[1,-7,8,6]].forEach(e=>{c.beginPath();c.ellipse(e[0],e[1],e[2],e[3],-.08,0,TAU);c.fill();c.stroke();});c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.ellipse(-6,0,4,2,-.3,0,TAU);c.fill();}
    else if(k==="leaf"){c.fillStyle="#C9B48E";c.beginPath();c.ellipse(0,0,23,18,.2,0,TAU);c.fill();c.stroke();c.fillStyle="#5D4A33";c.beginPath();c.moveTo(-14,10);c.quadraticCurveTo(-12,-13,15,-10);c.quadraticCurveTo(13,12,-14,10);c.fill();c.strokeStyle="#C9B48E";c.lineWidth=1.6;c.beginPath();c.moveTo(-14,10);c.lineTo(12,-8);c.moveTo(-6,4);c.lineTo(-6,-4);c.moveTo(1,0);c.lineTo(2,-8);c.moveTo(-3,2);c.lineTo(6,4);c.moveTo(4,-3);c.lineTo(11,-1);c.stroke();}
    else if(k==="amber"){c.fillStyle="#F4A52B";c.beginPath();c.moveTo(-17,3);c.bezierCurveTo(-18,-17,6,-21,15,-9);c.bezierCurveTo(23,6,8,19,-5,16);c.closePath();c.fill();c.stroke();c.fillStyle="#5B2F0C";c.beginPath();c.ellipse(0,0,5,3,.4,0,TAU);c.arc(6,2,2.6,0,TAU);c.fill();c.strokeStyle="#5B2F0C";c.lineWidth=1.3;c.beginPath();c.moveTo(-2,2);c.lineTo(-5,8);c.moveTo(1,3);c.lineTo(1,9);c.moveTo(-1,-3);c.lineTo(-5,-9);c.moveTo(2,-2);c.lineTo(3,-9);c.stroke();c.fillStyle="rgba(255,255,255,.6)";c.beginPath();c.ellipse(-8,-8,5,2.5,-.7,0,TAU);c.fill();}
    else if(k==="gink"){c.strokeStyle=INK;c.lineWidth=3;c.lineJoin="round";c.fillStyle="#C9A23C";c.beginPath();c.moveTo(0,26);c.lineTo(-3,6);c.bezierCurveTo(-34,0,-34,-22,-22,-28);c.quadraticCurveTo(-10,-34,-3,-22);c.lineTo(0,-8);c.lineTo(3,-22);c.quadraticCurveTo(10,-34,22,-28);c.bezierCurveTo(34,-22,34,0,3,6);c.closePath();c.fill();c.stroke();c.lineWidth=1.6;[-20,-12,-5,5,12,20].forEach(x=>{c.beginPath();c.moveTo(0,6);c.lineTo(x,-24+Math.abs(x)*.25);c.stroke();});}
    else if(k==="tjaw"){c.strokeStyle=INK;c.lineWidth=3;c.lineJoin="round";c.fillStyle="#EADFC2";c.beginPath();c.moveTo(-28,2);c.bezierCurveTo(-14,10,10,10,28,-2);c.lineTo(26,-12);c.lineTo(18,-4);c.bezierCurveTo(4,2,-12,2,-22,-4);c.quadraticCurveTo(-30,-6,-28,2);c.fill();c.stroke();[-14,-5,4].forEach(x=>{c.beginPath();c.moveTo(x-4,-1);c.lineTo(x-2,-10);c.lineTo(x,-4);c.lineTo(x+2,-10);c.lineTo(x+4,0);c.closePath();c.fill();c.stroke();});}
    else if(k==="hair"){for(let i=0;i<13;i++){const x=-24+i*4;[[7,INK],[3.6,i%2?"#C0703A":"#8E4A24"]].forEach(q=>{c.strokeStyle=q[1];c.lineWidth=q[0];c.beginPath();c.moveTo(x*.5,-24);c.bezierCurveTo(x*1.3,-8,x*.7,6,x+Math.sin(i)*5,25);c.stroke();});}}
    else if(k==="seed"){c.strokeStyle=INK;c.lineWidth=3;[[-11,6,-.5],[12,8,.5],[0,-11,0]].forEach(q=>{c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.fillStyle="#8A5A34";c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(12,-6,10,12,0,13);c.bezierCurveTo(-10,12,-12,-6,0,-14);c.fill();c.stroke();c.fillStyle="rgba(255,255,255,.45)";c.beginPath();c.ellipse(-3,-1,2.2,5,.2,0,TAU);c.fill();c.restore();});}
    else if(k==="squir"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#B98A58";c.beginPath();c.ellipse(0,0,27,23,0,0,TAU);c.fill();c.stroke();c.fillStyle="#D9B384";c.beginPath();c.moveTo(-24,8);c.bezierCurveTo(-10,30,22,26,25,2);c.bezierCurveTo(16,14,-6,18,-24,8);c.fill();c.stroke();c.fillStyle="#B98A58";c.beginPath();c.ellipse(-9,5,12,10,.3,0,TAU);c.fill();c.stroke();c.beginPath();c.arc(-5,-6,4,0,TAU);c.fill();c.stroke();c.beginPath();c.arc(-13,5,3.4,.2,2.9);c.stroke();}
    else if(k==="snake"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#B98F5C";c.beginPath();c.arc(0,0,23,0,TAU);c.fill();c.stroke();c.lineWidth=2.4;c.beginPath();for(let i=0;i<=46;i++){const a=i*.4,d=23-i*.46;c[i?"lineTo":"moveTo"](Math.cos(a)*d,Math.sin(a)*d);}c.stroke();c.strokeStyle="rgba(70,45,20,.6)";c.lineWidth=2;for(let i=0;i<18;i++){const a=i*TAU/18;c.beginPath();c.moveTo(Math.cos(a)*22,Math.sin(a)*22);c.lineTo(Math.cos(a+.12)*16,Math.sin(a+.12)*16);c.stroke();}}
    else if(k==="finger"){c.save();c.rotate(.6);c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#8A6B4E";c.beginPath();c.moveTo(-26,-8);c.lineTo(8,-8);c.quadraticCurveTo(24,-6,30,0);c.quadraticCurveTo(24,6,8,8);c.lineTo(-26,8);c.closePath();c.fill();c.stroke();c.fillStyle="#C4A67F";c.beginPath();c.ellipse(-26,0,4,8,0,0,TAU);c.fill();c.stroke();c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=3;c.beginPath();c.moveTo(-16,-3);c.lineTo(12,-3);c.stroke();c.restore();}
    else if(k==="vert"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#D9CBAE";c.beginPath();c.moveTo(-5,-8);c.lineTo(-7,-27);c.lineTo(7,-27);c.lineTo(5,-8);c.closePath();c.fill();c.stroke();c.beginPath();c.ellipse(0,6,21,17,0,0,TAU);c.fill();c.stroke();c.fillStyle="#A8977A";c.beginPath();c.ellipse(0,7,11,8.5,0,0,TAU);c.fill();c.lineWidth=2;c.stroke();}
    else if(k==="coon"){c.save();c.rotate(.5);c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#B98A5A";c.beginPath();c.ellipse(0,0,13,24,0,0,TAU);c.fill();c.stroke();c.fillStyle="#E2BE8C";c.beginPath();c.ellipse(-4,-6,4,11,.1,0,TAU);c.fill();c.strokeStyle="rgba(80,50,25,.65)";c.lineWidth=2;[-12,-4,4,12].forEach(y=>{c.beginPath();c.moveTo(-11,y);c.quadraticCurveTo(0,y+5,11,y);c.stroke();});c.restore();}
    else if(k==="curl"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#CFC4AE";c.beginPath();c.moveTo(-22,12);c.quadraticCurveTo(-24,-16,0,-24);c.quadraticCurveTo(22,-18,23,8);c.lineTo(14,2);c.lineTo(8,14);c.lineTo(-1,4);c.lineTo(-10,17);c.closePath();c.fill();c.stroke();c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=4;c.lineCap="round";c.beginPath();c.moveTo(-14,-2);c.quadraticCurveTo(-12,-13,-2,-17);c.stroke();}
    else if(k==="den"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#9A7452";c.beginPath();c.moveTo(-26,12);c.quadraticCurveTo(-24,-14,0,-14);c.quadraticCurveTo(12,-22,18,-9);c.quadraticCurveTo(28,-2,29,5);c.quadraticCurveTo(18,14,0,13);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(-25,10);c.quadraticCurveTo(-36,4,-31,-10);c.stroke();c.fillStyle="#D9A98A";c.beginPath();c.arc(8,-15,5.5,0,TAU);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(17,-3,2.6,0,TAU);c.arc(28,4,2.4,0,TAU);c.fill();c.beginPath();c.moveTo(-12,13);c.lineTo(-12,19);c.moveTo(8,13);c.lineTo(8,19);c.stroke();}
    else if(k==="pod"){c.save();c.rotate(-.4);c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#8A6B42";c.beginPath();c.moveTo(-28,2);c.quadraticCurveTo(-14,-14,8,-11);c.quadraticCurveTo(22,-9,29,-2);c.quadraticCurveTo(16,12,-6,11);c.quadraticCurveTo(-20,10,-28,2);c.closePath();c.fill();c.stroke();c.fillStyle="#C9A66B";c.lineWidth=2;[-15,-2,11].forEach(x=>{c.beginPath();c.ellipse(x,0,5.4,5,0,0,TAU);c.fill();c.stroke();});c.restore();}
    else if(k==="coal"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#34343C";c.beginPath();[[-23,8],[-17,-13],[2,-21],[20,-10],[24,9],[7,20],[-13,19]].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill();c.stroke();c.fillStyle="#5C5E6C";c.beginPath();c.moveTo(-17,-13);c.lineTo(2,-21);c.lineTo(4,-3);c.lineTo(-10,3);c.closePath();c.fill();c.fillStyle="#8D92A6";c.beginPath();c.moveTo(4,-3);c.lineTo(20,-10);c.lineTo(12,6);c.closePath();c.fill();}
    else if(k==="croc"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#EADBB8";c.beginPath();c.moveTo(-11,18);c.quadraticCurveTo(-13,-6,7,-25);c.quadraticCurveTo(15,-4,11,18);c.closePath();c.fill();c.stroke();c.fillStyle="#9A7B58";c.beginPath();c.moveTo(-11,10);c.quadraticCurveTo(0,15,12,9);c.lineTo(10,22);c.quadraticCurveTo(0,26,-10,22);c.closePath();c.fill();c.stroke();c.strokeStyle="rgba(120,90,50,.6)";c.lineWidth=1.6;[[-5,2],[2,4]].forEach(q=>{c.beginPath();c.moveTo(q[0],8);c.quadraticCurveTo(q[0],-6,6,-16);c.stroke();});}
    else if(k==="print"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#C98E6C";c.beginPath();c.moveTo(-26,-16);c.quadraticCurveTo(0,-30,26,-18);c.lineTo(28,18);c.quadraticCurveTo(0,30,-27,20);c.closePath();c.fill();c.stroke();c.fillStyle="#7C4630";[[-.62,17],[0,22],[.62,17]].forEach(q=>{c.save();c.translate(0,13);c.rotate(q[0]);c.beginPath();c.moveTo(-3.6,0);c.quadraticCurveTo(-5,-q[1]*.8,0,-q[1]*1.35);c.quadraticCurveTo(5,-q[1]*.8,3.6,0);c.closePath();c.fill();c.restore();});c.beginPath();c.arc(0,13,4.6,0,TAU);c.fill();}
    else if(k==="armor"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#CDB38E";c.beginPath();c.moveTo(-24,-10);c.quadraticCurveTo(0,-22,24,-10);c.lineTo(20,16);c.quadraticCurveTo(0,24,-20,16);c.closePath();c.fill();c.stroke();c.fillStyle="#8F7452";[[-14,-6],[-3,-11],[9,-8],[16,1],[-15,6],[-6,14],[7,14],[14,10]].forEach((q,i)=>{c.beginPath();c.ellipse(q[0],q[1],2.6+i%2,2,.4*i,0,TAU);c.fill();});c.fillStyle="#E6D2B0";c.lineWidth=2;c.beginPath();c.moveTo(-7,6);c.lineTo(1,-9);c.lineTo(8,5);c.quadraticCurveTo(0,10,-7,6);c.fill();c.stroke();}
    else if(k==="roach"){c.strokeStyle=INK;c.lineWidth=2.4;c.lineCap="round";[-1,1].forEach(d=>{[[-3,-13],[3,-3],[9,8]].forEach((q,i)=>{c.beginPath();c.moveTo(d*9,q[0]+4);c.lineTo(d*18,q[1]);c.lineTo(d*23,q[1]+6);c.stroke();});c.beginPath();c.moveTo(d*3,-20);c.quadraticCurveTo(d*7,-28,d*17,-27);c.stroke();});c.lineWidth=3;c.fillStyle="#8A5A36";c.beginPath();c.ellipse(0,4,12.5,19,0,0,TAU);c.fill();c.stroke();c.fillStyle="#B98352";c.beginPath();c.ellipse(0,-12,11,7,0,0,TAU);c.fill();c.stroke();c.lineWidth=1.8;c.strokeStyle="#5E3A20";c.beginPath();c.moveTo(0,-5);c.lineTo(0,22);[-1,1].forEach(d=>{c.moveTo(d*2,2);c.quadraticCurveTo(d*9,8,d*8,17);c.moveTo(d*3,-4);c.quadraticCurveTo(d*11,0,d*11,9);});c.stroke();}
    else if(k==="bark"){c.save();c.lineWidth=3;c.strokeStyle=INK;c.fillStyle="#6E5A48";c.beginPath();c.moveTo(-20,-22);c.lineTo(15,-25);c.lineTo(21,-6);c.lineTo(17,22);c.lineTo(-9,25);c.lineTo(-22,8);c.closePath();c.fill();c.stroke();c.clip();for(let r=0;r<6;r++)for(let i=0;i<5;i++){const x=-22+i*11+(r%2)*5.5,y=-24+r*9.4;c.fillStyle=(r+i)%2?"#A38A6E":"#927A60";c.strokeStyle="#463729";c.lineWidth=1.3;c.beginPath();c.moveTo(x,y-7.6);c.lineTo(x+4.6,y);c.lineTo(x,y+7.6);c.lineTo(x-4.6,y);c.closePath();c.fill();c.stroke();c.fillStyle="#463729";c.beginPath();c.arc(x,y-1.5,1.2,0,TAU);c.fill();}c.restore();}
    else if(k==="snail"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#D9BE92";c.beginPath();c.moveTo(3,-25);c.bezierCurveTo(13,-21,20,2,17,14);c.bezierCurveTo(14,25,-12,25,-16,13);c.bezierCurveTo(-18,2,-8,-21,3,-25);c.closePath();c.fill();c.stroke();c.lineWidth=2;c.strokeStyle="#8F6F48";[[-7,-13,11,-10],[-12,-3,16,0],[-16,8,18,11]].forEach(q=>{c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo((q[0]+q[2])/2,q[1]+10,q[2],q[3]);c.stroke();});c.fillStyle="#5E4630";c.beginPath();c.ellipse(-4,17,7,4.4,.35,0,TAU);c.fill();}
    else if(k==="jelly"){c.strokeStyle=INK;c.lineWidth=3;c.lineCap="round";for(let i=0;i<9;i++){const x=-16+i*4;c.strokeStyle=i%2?"#8FA7BC":"#B9CEDD";c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+(i%2?4:-4),10,x+(i%3-1)*3,22);c.stroke();}c.strokeStyle=INK;c.fillStyle="#C4D8E4";c.beginPath();c.moveTo(-21,2);c.quadraticCurveTo(-20,-25,0,-25);c.quadraticCurveTo(20,-25,21,2);c.quadraticCurveTo(0,8,-21,2);c.closePath();c.fill();c.stroke();c.strokeStyle="#8FA7BC";c.lineWidth=2;[-9,0,9].forEach(x=>{c.beginPath();c.moveTo(x*.3,-22);c.quadraticCurveTo(x*1.2,-12,x*1.4,1);c.stroke();});}
    else if(k==="wiwax"){c.strokeStyle=INK;c.lineWidth=5.5;c.lineCap="round";const sp=()=>[-15,-7,2,10].forEach((x,i)=>{c.beginPath();c.moveTo(x,-6);c.quadraticCurveTo(x*1.1-2,-18,x*1.5-6,-27+Math.abs(i-1.5)*3);c.stroke();});sp();c.strokeStyle="#E7D6A6";c.lineWidth=2.6;sp();c.fillStyle="#B9A36E";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-25,15);c.quadraticCurveTo(-22,-11,2,-11);c.quadraticCurveTo(24,-9,26,15);c.closePath();c.fill();c.stroke();c.lineWidth=1.8;c.strokeStyle="#7C683C";for(let r=0;r<3;r++)for(let i=0;i<6;i++){const x=-18+i*7+(r%2)*3,y=11-r*7;if(Math.abs(x)>21-r*3)continue;c.beginPath();c.arc(x,y,3.6,3.3,6.1);c.stroke();}}
    else if(k==="minifish"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#9FB6C4";c.beginPath();c.moveTo(26,-2);c.quadraticCurveTo(8,-14,-14,-5);c.lineTo(-27,-12);c.lineTo(-24,0);c.lineTo(-27,11);c.lineTo(-14,5);c.quadraticCurveTo(8,12,26,-2);c.closePath();c.fill();c.stroke();c.strokeStyle="#55707F";c.lineWidth=1.8;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-10+i*5,-6);c.lineTo(-7+i*5,0);c.lineTo(-10+i*5,5.5);c.stroke();}c.fillStyle="#fff";c.beginPath();c.arc(21,-4,3.4,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(21.8,-4,1.8,0,TAU);c.fill();}
    else if(k==="fang"){c.fillStyle="#F3E3BD";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-15,-20);c.quadraticCurveTo(0,-27,14,-19);c.quadraticCurveTo(15,8,-5,27);c.quadraticCurveTo(-15,6,-15,-20);c.closePath();c.fill();c.stroke();c.lineWidth=1.8;c.strokeStyle="#B99B66";[-8,-1,6].forEach(x=>{c.beginPath();c.moveTo(x,-16);c.quadraticCurveTo(x+1,2,x*.4-4,15);c.stroke();});c.fillStyle="#A9834E";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-15,-20);c.quadraticCurveTo(0,-27,14,-19);c.lineTo(14,-13);c.quadraticCurveTo(0,-19,-15,-13);c.closePath();c.fill();c.stroke();}
    else if(k==="skin"){c.fillStyle="#B98B66";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-26,-8);c.lineTo(-12,-23);c.lineTo(11,-21);c.lineTo(27,-5);c.lineTo(20,17);c.lineTo(-3,24);c.lineTo(-23,14);c.closePath();c.fill();c.stroke();c.fillStyle="#D8B08A";c.lineWidth=1.6;[[-13,-9],[-2,-12],[9,-11],[-17,3],[-6,-1],[5,-1],[16,-3],[-11,11],[0,10],[11,9]].forEach((q,i)=>{c.beginPath();c.arc(q[0],q[1],i===5?6.4:4.4,0,TAU);c.fill();c.stroke();});}
    else if(k==="plume"){c.save();c.rotate(.6);c.fillStyle="#6E6458";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(0,24);c.bezierCurveTo(-13,8,-12,-16,0,-27);c.bezierCurveTo(12,-16,13,8,0,24);c.fill();c.stroke();c.strokeStyle="#C9BDA6";c.lineWidth=1.5;c.beginPath();for(let i=0;i<7;i++){const y=14-i*6;c.moveTo(0,y+4);c.lineTo(-7,y-2);c.moveTo(0,y+4);c.lineTo(7,y-2);}c.stroke();c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(0,31);c.lineTo(0,-20);c.stroke();c.restore();}
    else if(k==="bloom"){c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(0,28);c.quadraticCurveTo(5,12,0,-2);c.stroke();c.lineWidth=2.5;for(let i=0;i<6;i++){c.save();c.translate(0,-8);c.rotate(i*TAU/6);c.fillStyle="#D9B58C";c.beginPath();c.ellipse(0,-11,6,10,0,0,TAU);c.fill();c.stroke();c.restore();}c.fillStyle="#A9764A";c.beginPath();c.arc(0,-8,6,0,TAU);c.fill();c.stroke();c.fillStyle="#8F8A62";c.beginPath();c.ellipse(9,14,9,4,-.5,0,TAU);c.fill();c.stroke();}
    else if(k==="minnow"){c.strokeStyle=INK;c.lineWidth=3;c.fillStyle="#B9A88A";c.beginPath();c.moveTo(-14,0);c.lineTo(-27,-11);c.lineTo(-24,0);c.lineTo(-27,11);c.closePath();c.fill();c.stroke();c.beginPath();c.ellipse(4,0,21,10,0,0,TAU);c.fill();c.stroke();c.lineWidth=1.8;c.beginPath();c.moveTo(-14,0);c.lineTo(12,0);for(let i=0;i<6;i++){c.moveTo(-10+i*4,-5);c.lineTo(-8+i*4,0);c.lineTo(-10+i*4,5);}c.stroke();c.fillStyle=INK;c.beginPath();c.arc(17,-2,2.6,0,TAU);c.fill();}
    else if(k==="lily"){c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.moveTo(-3,22);c.quadraticCurveTo(3,10,0,2);c.stroke();c.strokeStyle="#E6D3B0";c.lineWidth=4;c.stroke();[-1,-.6,-.2,.2,.6,1].forEach(a=>{const x=a*19,y=-20+Math.abs(a)*7;[[7,INK],[3.4,"#F0DFC0"]].forEach(z=>{c.strokeStyle=z[1];c.lineWidth=z[0];c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(x*.95,-1,x,y);c.stroke();});});c.strokeStyle=INK;c.lineWidth=2.5;c.fillStyle="#D9BF94";c.beginPath();c.ellipse(0,1,8,6,0,0,TAU);c.fill();c.stroke();}
    else if(k==="shell"||k==="ammo"||k==="coil"){c.fillStyle="#E4CFA6";c.beginPath();c.arc(0,0,18,0,TAU);c.fill();c.stroke();c.lineWidth=2.2;c.beginPath();for(let i=0;i<=40;i++){const a=i*.36,d=17-i*.4;c[i?"lineTo":"moveTo"](Math.cos(a)*d,Math.sin(a)*d);}c.stroke();}
    else if(k==="tooth"){c.fillStyle="#5E6470";c.beginPath();c.moveTo(-17,-12);c.quadraticCurveTo(0,-20,17,-12);c.lineTo(12,-4);c.quadraticCurveTo(0,-9,-12,-4);c.closePath();c.fill();c.stroke();c.fillStyle="#F2EEE2";c.beginPath();c.moveTo(-12,-5);c.quadraticCurveTo(0,-10,12,-5);c.quadraticCurveTo(7,8,2,19);c.quadraticCurveTo(-8,8,-12,-5);c.closePath();c.fill();c.stroke();}
    else if(k==="clam"){c.fillStyle="#E7D9C0";c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-26,8,-26,-16,0,-17);c.bezierCurveTo(26,-16,26,8,0,17);c.fill();c.stroke();c.lineWidth=1.8;c.beginPath();[-14,-7,0,7,14].forEach(x=>{c.moveTo(0,15);c.quadraticCurveTo(x,2,x,-12+Math.abs(x)*.35);});c.stroke();}
    else if(k==="beetle"){c.lineWidth=2.4;c.beginPath();[[-8,-1],[0,0],[8,1]].forEach(a=>{c.moveTo(a[0],-8);c.lineTo(a[0]+a[1]*6-1,-19);c.moveTo(a[0],8);c.lineTo(a[0]+a[1]*6-1,19);});c.moveTo(19,-3);c.lineTo(26,-10);c.moveTo(19,3);c.lineTo(26,10);c.stroke();c.fillStyle="#3E2F5E";c.beginPath();c.arc(16,0,7,0,TAU);c.fill();c.stroke();c.fillStyle="#4C7A5A";c.beginPath();c.ellipse(-3,0,17,12,0,0,TAU);c.fill();c.stroke();c.lineWidth=1.8;c.beginPath();c.moveTo(-20,0);c.lineTo(13,0);c.stroke();c.fillStyle="rgba(255,255,255,.45)";c.beginPath();c.ellipse(-5,-6,8,2.4,-.1,0,TAU);c.fill();}
    else if(k==="cone"){c.fillStyle="#8A5A36";c.beginPath();c.moveTo(0,-20);c.bezierCurveTo(20,-12,18,14,0,19);c.bezierCurveTo(-18,14,-20,-12,0,-20);c.fill();c.stroke();c.lineWidth=1.8;c.beginPath();[-10,-2,6,13].forEach((y,i)=>{const w=[9,13,13,8][i];for(let j=0;j<3;j++){const x=-w+j*w*2/3;c.moveTo(x,y-3);c.quadraticCurveTo(x+w/3,y+5,x+w*2/3,y-3);}});c.stroke();}
    else if(k==="mouse"){c.fillStyle="#C9A777";c.beginPath();c.moveTo(-20,-10);c.quadraticCurveTo(-14,-16,-9,-7);c.quadraticCurveTo(2,-3,20,-12);c.quadraticCurveTo(24,-8,17,0);c.quadraticCurveTo(4,12,-12,8);c.quadraticCurveTo(-20,4,-20,-10);c.closePath();c.fill();c.stroke();c.fillStyle="#F2EEE2";c.lineWidth=1.7;[-3,3,9].forEach(x=>{c.beginPath();c.moveTo(x-3,-4);c.lineTo(x-2,-11);c.lineTo(x+2,-12);c.lineTo(x+3,-6);c.closePath();c.fill();c.stroke();});}
    else if(k==="wing"){c.save();c.rotate(-.18);c.fillStyle="#D8C2A2";c.beginPath();c.ellipse(0,2,29,17,0,0,TAU);c.fill();c.stroke();c.fillStyle="#F3E6CC";c.lineWidth=2.4;c.beginPath();c.moveTo(-25,4);c.bezierCurveTo(-12,-9,14,-11,25,-3);c.bezierCurveTo(27,4,12,10,-4,9);c.bezierCurveTo(-14,9,-20,7,-25,4);c.fill();c.stroke();c.lineWidth=1.3;c.beginPath();c.moveTo(-24,4);c.quadraticCurveTo(0,-4,24,0);c.moveTo(-20,5);c.quadraticCurveTo(0,2,20,4);[-12,-5,2,9,16].forEach(x=>{c.moveTo(x,-5);c.lineTo(x+2,7);});c.stroke();c.restore();}
    else if(k==="spine"){c.fillStyle="#EFE3CB";c.beginPath();c.moveTo(-24,12);c.quadraticCurveTo(0,-2,25,-14);c.quadraticCurveTo(8,8,-19,20);c.closePath();c.fill();c.stroke();c.lineWidth=2;c.beginPath();[-10,-2,6,13].forEach((x,i)=>{const y=11-i*5;c.moveTo(x,y);c.lineTo(x+5,y+5);c.lineTo(x+7,y-3);});c.stroke();}
    else if(k==="twist"){c.fillStyle="#9C6B4C";c.beginPath();c.moveTo(-22,4);c.bezierCurveTo(-20,-14,8,-18,22,-6);c.bezierCurveTo(28,2,8,18,-8,16);c.bezierCurveTo(-18,15,-22,10,-22,4);c.fill();c.stroke();c.lineWidth=2.4;c.beginPath();[-13,-5,3,11].forEach(x=>{c.moveTo(x-1,-9);c.quadraticCurveTo(x+8,2,x-1,13-Math.abs(x)*.12);});c.stroke();c.strokeStyle="rgba(255,235,210,.55)";c.lineWidth=2;c.beginPath();c.moveTo(-15,-5);c.quadraticCurveTo(0,-13,14,-7);c.stroke();}
    else if(k==="wood"){c.fillStyle="#B4653F";rr(c,-21,-12,42,24,8);c.fill();c.stroke();c.fillStyle="#E8B98A";c.beginPath();c.ellipse(14,0,9,12,0,0,TAU);c.fill();c.stroke();c.lineWidth=1.5;c.beginPath();c.ellipse(14,0,5,7,0,0,TAU);c.moveTo(16,0);c.ellipse(14,0,2,3,0,0,TAU);c.moveTo(-16,-4);c.lineTo(0,-4);c.moveTo(-14,4);c.lineTo(-2,4);c.stroke();}
    else{c.fillStyle="#EFE0C2";c.beginPath();c.moveTo(-17,7);c.quadraticCurveTo(-14,-16,2,-18);c.quadraticCurveTo(17,-12,18,8);c.lineTo(9,2);c.lineTo(3,11);c.lineTo(-5,3);c.closePath();c.fill();c.stroke();c.fillStyle="#B89A6C";[[-6,-5],[4,-9],[9,-3],[0,-1]].forEach(d=>{c.beginPath();c.arc(d[0],d[1],2,0,TAU);c.fill();});}
    c.restore();
  }

  // --- what is uncovered, where to go next ---
  const open=k=>S.rockAt[k]<0&&S.sand[k]<.4&&S.clay[k]<.32;
  function share(o){let n=0;for(let i=0;i<o.cells.length;i++)if(open(o.cells[i]))n++;o.share=o.cells.length?n/o.cells.length:0;return o.share;}
  const onRock=(x,y)=>{const i=S.rockAt[Math.floor(y/G)*S.gw+Math.floor(x/G)];return i>=0?S.rocks[i]:null;};
  const rockOver=b=>{for(let i=0;i<b.cells.length;i++){const r=S.rockAt[b.cells[i]];if(r>=0)return S.rocks[r];}return null;};
  const left=()=>S.bones.filter(b=>!b.found);
  function retarget(x,y){const p=S.L.p;if(x==null){x=p.w/2;y=p.h/2;}let t=null,d=1e9;left().forEach(b=>{if(!b.known)return;const e=Math.hypot(b.x-x,b.y-y);if(e<d){d=e;t=b;}});S.target=t;}
  const need=()=>!S.target?"radar":rockOver(S.target)?"pick":"brush";
  const nearestLeft=(x,y)=>{let t=null,d=1e9;left().forEach(b=>{const e=Math.hypot(b.x-x,b.y-y);if(e<d){d=e;t=b;}});return{b:t,d};};
  function progress(){S.idle=0;S.hint=0;}

  // --- the tools ---
  function setTool(n,auto){if(S.tool===n&&!auto)return;S.tool=n;S.waste=0;S.swapT=0;S.rub=0;S.body.querySelectorAll(".dnd-tool").forEach(b=>{b.classList.toggle("on",b.dataset.tool===n);if(b.dataset.tool===n){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}});if(auto)sfx("pop");}
  function ping(x,y){if(S.rings.length>2)return;S.pingX=x;S.pingY=y;const p=S.L.p;S.rings.push({x,y,r:10,max:Math.max(p.w,p.h)*.31,hit:0,near:nearestLeft(x,y).d});sfx("ping");S.idle=Math.min(S.idle,6);}
  function erase(cv,x,y,r,a){const c=cv.getContext("2d"),q=S.q;c.globalCompositeOperation="destination-out";c.globalAlpha=a;const s=S.st[S.sti=(S.sti+1)%3];c.setTransform(q,0,0,q,x*q,y*q);c.rotate(Math.random()*TAU);c.drawImage(s,-r,-r,r*2,r*2);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation="source-over";}
  // one dab of the brush: loose sand goes at once, the packed clay under it takes a few passes. Returns how much came off.
  function dab(x,y,r,aS,aC){
    let off=0;const g=Math.floor(y/G)*S.gw+Math.floor(x/G),bare=S.sand[g]<.35;
    erase(S.cSand,x,y,r,aS);erase(S.cWall,x,y,r,aS);if(bare&&aC)erase(S.cClay,x,y,r*.86,aC);
    disc(x,y,r,(k,d)=>{const f=d<.62?1:Math.max(0,1-(d-.62)/.3);if(S.sand[k]>.02){const v=S.sand[k]*aS*f;S.sand[k]-=v;off+=v;}});
    if(bare&&aC)disc(x,y,r*.86,(k,d)=>{const f=d<.62?1:Math.max(0,1-(d-.62)/.3);if(S.clay[k]>.02){const v=S.clay[k]*aC*f;S.clay[k]-=v;off+=v;}});
    dirty(x,y,r);S.check=true;return off;
  }
  function brushTo(x0,y0,x1,y1){
    const p=S.L.p,r=S.br*(S.sup>0?1.45:1),d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/(r*.35)));let off=0,rock=null;
    for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(x<0||y<0||x>=p.w||y>=p.h)continue;
      const k=S.rockAt[Math.floor(y/G)*S.gw+Math.floor(x/G)];if(k>=0){rock=S.rocks[k];continue;}off+=dab(x,y,r,.5,S.sup>0?.2:.11);}
    const now=S.t;if(d>1&&now-S.brT>.15){S.brT=now;sfx("brush");}
    if(off>.4){
      const m=Math.min(3,1+Math.floor(off/6));for(let i=0;i<m;i++)S.fx.add({x:p.x+x1+K().rnd(-r,r)*.7,y:p.y+y1+K().rnd(-r,r)*.7,vx:(x1-x0)*4+K().rnd(-50,50),vy:(y1-y0)*3-K().rnd(20,90),g:260,life:.5,size:K().rnd(3,9),color:Math.random()<.6?S.P[0]:S.P[2]});
      S.combo=Math.min(1,S.combo+off*.0022);if(S.combo>=1&&S.sup<=0){S.sup=5;S.combo=0;S.supShow=1.4;sfx("levelup");}
      if(S.sup>0||S.combo>.45)S.fx.add({x:p.x+x1+K().rnd(-r,r),y:p.y+y1+K().rnd(-r,r),vy:-40,life:.6,size:K().rnd(5,10),shape:"star",color:K().pick(["#FFE066","#FF9ECF","#8FF0FF","#FFFFFF"])});
      S.waste=0;S.moved=true;}
    if(rock&&d>1)rock.wob=.2;
  }
  function strike(x,y){
    const p=S.L.p;S.swing=1;const k=Math.floor(y/G)*S.gw+Math.floor(x/G);let r=S.rockAt[k]>=0?S.rocks[S.rockAt[k]]:null;
    if(!r){let bd=1e9;S.rocks.forEach(o=>{if(o.hp<=0)return;const d=Math.hypot(o.x-x,o.y-y)-o.r;if(d<16&&d<bd){bd=d;r=o;}});}  // a near miss counts
    if(r){hitRock(r,1);S.waste=0;S.moved=true;return;}
    // on a bone: tink. Real diggers never hit a bone with a pick. Nothing is lost.
    const b=left().find(o=>o.cells.indexOf(k)>=0);
    if(b&&S.clay[k]<.75){sfx("snap");S.tink=(S.tink||0)+1;S.fx.burst(p.x+x,p.y+y,6,{speed:110,size:6,shape:"star",life:.45,color:"#FFF6D0"});b.shiver=.4;tell("tink");S.waste=2;S.swapT=.9;return;}
    sfx("step");dab(x,y,S.br*.62,.9,0);S.fx.burst(p.x+x,p.y+y,6,{speed:120,size:6,life:.45,colors:[S.P[0],S.P[2]]});if(++S.waste>=4){setTool("brush",true);tell("brush");}
  }
  function hitRock(r,n){
    if(r.hp<=0)return;const p=S.L.p;r.hp-=n;r.wob=.22;progress();const cx=p.x+r.x,cy=p.y+r.y;
    if(!K().calm())S.shake=Math.max(S.shake,r.hp>0?3:6);
    S.fx.burst(cx,cy,r.hp>0?5:12,{speed:r.hp>0?150:230,size:r.hp>0?8:13,g:620,life:.6,shape:"chip",colors:[S.P[4],S.P[5]]});
    if(icy())S.fx.burst(cx,cy,8,{speed:90,size:9,g:300,life:.7,color:"#8FD3F4"});
    if(r.hp>0){sfx(icy()?"splash":"pick");dirty(r.x,r.y,r.m);return;}
    sfx(icy()?"splash":"pick");if(!icy())sfx("land");S.fx.add({x:cx,y:cy,shape:"ring",size:r.r,life:.3,color:"#fff"});
    for(let i=0;i<S.rockAt.length;i++)if(S.rockAt[i]===r.i)S.rockAt[i]=-1;
    dab(r.x,r.y,r.r*.95,1,0);dab(r.x,r.y,r.r*.8,1,0);dirty(r.x,r.y,r.m);
    S.rocks.forEach(o=>{if(o.hp>1&&Math.hypot(o.x-r.x,o.y-r.y)<r.r+o.r+14){o.hp--;o.wob=.22;dirty(o.x,o.y,o.m);}});  // the rock next to it cracks too
  }
  function clearOver(b,part){b.free=true;b.cells.forEach(k=>{const r=S.rockAt[k];if(r>=0){const o=S.rocks[r];o.hp=0;dirty(o.x,o.y,o.m);for(let i=0;i<S.rockAt.length;i++)if(S.rockAt[i]===r)S.rockAt[i]=-1;}});
    // and as much of the bone brushed clean as before, from its middle out
    if(part>.05){const at=k=>[(k%S.gw+.5)*G,(Math.floor(k/S.gw)+.5)*G],far=k=>{const a=at(k);return Math.hypot(a[0]-b.x,a[1]-b.y);},l=b.cells.slice().sort((x,y)=>far(x)-far(y));
      for(let i=0;i<l.length&&share(b)<part;i++)if(!open(l[i])){const a=at(l[i]);dab(a[0],a[1],20,1,0);dab(a[0],a[1],20,1,1);}}}
  function collect(o){
    const p=S.L.p;o.got=true;S.save.finds.push(o.kind);sfx("sparkle");S.fx.burst(p.x+o.x,p.y+o.y,14,{speed:200,size:9,shape:"star",life:.8,colors:["#FFE066","#fff","#8FF0FF"]});
    S.fly.push({kind:o.kind,x:p.x+o.x,y:p.y+o.y,t:0});if(o.kind==="gem")K().pay(1);else save();K().say(LN[o.kind]);progress();
  }
  // a teaching line: once a visit each
  function tell(k){if(S.told[k])return;S.told[k]=1;K().say(K().soft(S.dino,LN[k==="pick"&&icy()?"ice":k]));}

  // --- a bone comes up ---
  function pop(b){S.phase="pop";S.cur=b;S.pt=0;b.up=true;S.down=false;S.keys={};b.big=sprite(S.id,b.w,340,S.q,.15);
    b.cells.forEach((k,i)=>{if(i%4===0)dab((k%S.gw+.5)*G,(Math.floor(k/S.gw)+.5)*G,20,1,1);});
    paintUnder();const p=S.L.p;S.fx.burst(p.x+b.x,p.y+b.y,22,{speed:260,size:9,life:.8,colors:[S.P[0],S.P[2],"#fff"]});sfx("bonefound");K().say(K().soft(S.dino,LN.found));progress();}
  function askTag(){
    const b=S.cur,me=S;S.phase="ask";let art="";try{if(typeof DinoArt!=="undefined"&&DinoArt.svgBone)art=S.dlv>=0?"":DinoArt.svgBone(S.id,b.w);}catch(e){}
    if(!art){art=`<img alt="" style="width:100%;height:100%" src="${b.big.toDataURL()}">`;}
    const q=S.dlv>=0?DinoDeep.word(S.dlv,S.save.bones.length,b.w,S.asked):null;if(q)S.asked.push(q.w);
    const asked=K().ask({kind:"tag",word:b.w,art,q});
    asked.then(r=>{if(S!==me||S.dead)return;const b=S.cur;if(!b)return;  // S.cur, not the old bone: turning the iPad during the question builds the pit again
      if(!r||!r.ok){b.up=false;b.found=false;S.cur=null;S.phase="dig";paintUnder();compose(0,0,S.L.p.w,S.L.p.h);b.hold=2;return;}
      if(S.save.bones.indexOf(b.w)<0)S.save.bones.push(b.w);save();b.found=true;S.phase="jacket";S.pt=0;sfx("plaster");});
  }
  function land(){const b=S.cur,s=slot(S.dino.bones.indexOf(b.w));S.cur=null;S.check=true;b.inTray=true;b.bounce=1;tray();sfx("snap");
    S.fx.burst(s.x,s.y,16,{speed:190,size:9,shape:"chip",life:.6,colors:["#fff","#EFE9DC","#DDD3C0"]});S.fx.burst(s.x,s.y,8,{speed:150,size:8,shape:"star",life:.7,color:"#FFE066"});
    retarget(b.x,b.y);if(!S.st0.tut.dig&&S.save.bones.length){S.st0.tut.dig=true;save();}
    if(!left().length)finish(true);else{S.phase="dig";setTool(need(),true);S.idle=0;}}
  function finish(fresh){S.phase="done";S.doneT=0;if(S.dlv>=0){deepDone();return;}if(fresh){sfx("levelup");try{confetti();}catch(e){}K().say(K().soft(S.dino,S.dino.kind?LN.done2:LN.done));}
    const b=document.createElement("button");b.className="dnd-go";b.innerHTML="Build it!";b.setAttribute("aria-label","Build it");b.onclick=()=>{sfx("pop");Dino.go("lab",{id:S.id});};S.body.appendChild(b);}

  // the last bone of a Deep Dig: the fossil is saved first, then the button leads to the cave where it stands
  function deepDone(){DinoDeep.finish(S.site.id,S.dlv);sfx("levelup");try{confetti();}catch(e){}const a={site:S.site.id,won:S.dlv};
    const b=document.createElement("button");b.className="dnd-go";b.innerHTML="See it!";b.setAttribute("aria-label","See the fossil");b.onclick=()=>{sfx("pop");Dino.go("deep",a);};S.body.appendChild(b);}

  // --- the tray ---
  function slot(i){const L=S.L,n=S.dino.bones.length,in0=L.small&&L.land?L.bar+10:0,w=Math.min(150,(L.W-in0-24)/n),x0=in0+(L.W-in0-w*n)/2;return{x:x0+w*(i+.5),y:L.ty+(L.tray-24)/2+2,w,s:Math.min(w-10,L.tray-34)};}
  function tray(){
    const L=S.L,q=S.q,c=S.trayC=mk(L.W*q,L.tray*q),x=c.getContext("2d");x.scale(q,q);
    x.fillStyle="#6E4A2C";x.fillRect(0,0,L.W,L.tray);x.fillStyle="#8A5F3A";x.fillRect(0,0,L.W,7);x.fillStyle="rgba(0,0,0,.14)";for(let i=1;i<4;i++)x.fillRect(0,L.tray*i/4,L.W,2);
    S.dino.bones.forEach((w,i)=>{const s=slot(i),y=s.y-L.ty,h=L.tray-14,b=S.bones[i],got=b.found&&(b.inTray||b!==S.cur);
      x.fillStyle=got?"#FFF3D6":"#4C321E";rr(x,s.x-s.w/2+5,8,s.w-10,h,14);x.fill();x.lineWidth=3;x.strokeStyle=got?"#F2B632":"#2E1D10";x.stroke();
      if(!b.tray){b.tray=sprite(S.id,w,s.s,q,0);b.ghost=tint(b.tray,"#A5825C");}
      if(got){x.drawImage(b.tray,s.x-s.s/2,y-s.s/2,s.s,s.s);x.fillStyle=INK;x.font=`900 ${L.small?16:21}px ui-rounded,system-ui,sans-serif`;x.textAlign="center";x.fillText(w,s.x,L.tray-13);}
      else{x.globalAlpha=.55;x.drawImage(b.ghost,s.x-s.s/2,y-s.s/2+6,s.s,s.s);x.globalAlpha=1;}});
  }

  // --- one frame ---
  function update(dt){
    if(S.jobs.length&&S.jobs[0]())S.jobs.shift();
    S.t+=dt;const p=S.L.p;S.shake=Math.max(0,S.shake-dt*28);S.swing=Math.max(0,S.swing-dt*5);S.sup=Math.max(0,S.sup-dt);S.supShow=Math.max(0,S.supShow-dt);if(!S.down)S.combo=Math.max(0,S.combo-dt*.25);
    S.rocks.forEach(r=>{if(r.wob>0)r.wob=Math.max(0,r.wob-dt);});
    if(S.phase==="dig"){
      S.idle+=dt;keys(dt);
      // a brush cannot move rock: the pick glows, and after a second or so of it (or three taps) it is in his hand
      if(S.down&&S.tool==="brush"&&onRock(S.mx,S.my))S.rub+=dt;
      if(S.rub>.4)S.waste=1;if(S.rub>1.25&&S.tool==="brush"){setTool("pick",true);tell("pick");}
      // held down it goes on hitting, but only rock, and not before half a second: a slow tap is one tap (a held pick once hit the bone again and again)
      if(S.down&&S.tool==="pick"&&S.t>=S.again&&onRock(S.mx,S.my)){S.again=S.t+.3;strike(S.mx,S.my);}
      // the radar's ring: a bone lights up as it passes
      for(let i=S.rings.length-1;i>=0;i--){const g=S.rings[i];g.r+=dt*(g.max*1.15);
        left().forEach(b=>{if(b.glintBy!==g&&Math.hypot(b.x-g.x,b.y-g.y)<g.r&&Math.hypot(b.x-g.x,b.y-g.y)<g.max){b.glintBy=g;b.glint=1;g.hit++;if(!b.known){b.known=true;b.flag=0;}sfx("pingnear");}});
        if(g.r>=g.max){S.rings.splice(i,1);if(g.hit){retarget(g.x,g.y);S.pinged=true;if(S.tool==="radar"){setTool(need(),true);if(!S.st0.tut.dig)tell(need());}progress();}else{tell("empty");const n=nearestLeft(g.x,g.y);if(n.b)S.arrow={x:g.x,y:g.y,a:Math.atan2(n.b.y-g.y,n.b.x-g.x),t:1.6};}}}
      left().forEach(b=>{b.glint=Math.max(0,b.glint-dt*.7);if(b.known)b.flag=Math.min(1,(b.flag||0)+dt*3);if(b.hold&&!(b.hold=Math.max(0,b.hold-dt)))S.check=true;if(b.shiver)b.shiver=Math.max(0,b.shiver-dt);});
      if(S.swapT>0&&(S.swapT-=dt)<=0)setTool("brush",true);
      if(S.check){S.check=false;
        left().forEach(b=>{const o=b.share;share(b);if(b.share>o+.004)progress();if(b.share>.06&&!b.known){b.known=true;b.flag=1;b.glint=1;sfx("sparkle");}if(b.share>.06&&b.share>o)S.target=b;});
        S.items.forEach(o=>{if(!o.ready){share(o);if(o.share>.6){o.ready=true;o.at=S.t;disc(o.x,o.y,20,()=>{});dab(o.x,o.y,30,1,1);dab(o.x,o.y,28,1,1);paintUnder();dirty(o.x,o.y,40);sfx("sparkle");}}});
        const b=left().find(b=>b.share>=.85&&!b.hold);if(b)pop(b);}
      // never stuck: 12 s without getting anywhere shows him where, 22 s puts the right tool in his hand
      if(S.idle>12&&S.hint<1){S.hint=1;S.told.hint=0;tell("hint");}
      if(S.idle>22&&S.hint<2){S.hint=2;const n=nearestLeft(p.w/2,p.h/2).b;if(n&&!S.target){n.known=true;S.target=n;}setTool(need(),true);}
    }else{S.pt+=dt;
      if(S.phase==="pop"&&S.pt>1.9)askTag();
      else if(S.phase==="jacket"&&S.pt>1){S.phase="fly";S.pt=0;sfx("whoosh");}
      else if(S.phase==="fly"&&S.pt>.7)land();
      else if(S.phase==="done")S.doneT+=dt;}
    if(S.dirt.on){const d=S.dirt;d.on=false;compose(d.x,d.y,d.X-d.x,d.Y-d.y);}
    ui();
  }
  // buttons that glow, and the ghost hand (an element, so it can lie over the buttons)
  function ui(){
    const n=S.phase==="dig"?need():"",want=S.phase==="dig"&&n!==S.tool&&!S.rings.length&&(S.waste>=1||n==="radar"||S.idle>1.2||S.hint)?n:(S.hint&&S.idle>12&&S.idle<22?"radar":"");
    if(want!==S.glow){S.glow=want;S.tools.forEach(b=>b.classList.toggle("glow",b.dataset.tool===want));}
    const first=!S.st0.tut.dig,show=S.phase==="dig"&&!S.down&&!S.rings.length&&S.t-S.upT>(first?1.3:3)&&(first||S.hint>=2);let x=0,y=0,p=S.L.p,on=show;
    if(show){
      if(n!==S.tool||n==="radar"){const b=S.tools.find(b=>b.dataset.tool===n);const h=b.parentNode;x=h.offsetLeft+b.offsetLeft+b.offsetWidth*.62;y=h.offsetTop+b.offsetTop+b.offsetHeight*.62+Math.abs(Math.sin(S.t*4))*-12;if(first)tell(n==="radar"?"radar":n);}
      else if(n==="pick"){const r=rockOver(S.target);x=p.x+r.x;y=p.y+r.y-Math.abs(Math.sin(S.t*5))*22;if(first)tell("pick");}
      else{let k=-1;for(let i=0;i<S.target.cells.length;i+=3)if(!open(S.target.cells[i])){k=S.target.cells[i];break;}if(k<0)on=false;else{x=p.x+(k%S.gw)*G+Math.sin(S.t*4)*46;y=p.y+Math.floor(k/S.gw)*G+Math.cos(S.t*8)*8;}if(first)tell("brush");}}
    if(on!==S.handOn){S.handOn=on;S.hand.style.opacity=on?1:0;}if(on)S.hand.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  function banner(c,t){
    const L=S.L,h=L.top+4;
    if(!S.banner||!S.banOk||S.t-S.banT>.1){// ten times a second is plenty for clouds (each frame while the land is still coming)
      S.banT=S.t;const q=S.q;if(!S.banner){S.banner=mk(L.W*q,h*q);S.banN=0;}S.banN++;const x=S.banner.getContext("2d");x.setTransform(q,0,0,q,0,0);let ok=false;
      try{if(typeof DinoScene!=="undefined"&&DinoScene.site){S.banOk=DinoScene.site(x,S.site.id,L.W,h,{t,cam:0,ground:h-16})!==false;ok=true;}}catch(e){}
      if(!ok){x.fillStyle="#BFE3F2";x.fillRect(0,0,L.W,h);x.fillStyle=S.P[2];for(let i=0;i<7;i++){const w=L.W/6,a=i*w-w*.3;x.beginPath();x.moveTo(a,h);x.lineTo(a+w*.3,h*.35+(i%3)*12);x.lineTo(a+w*.75,h*.4+(i%2)*14);x.lineTo(a+w*1.1,h);x.fill();}x.fillStyle=S.P[0];x.fillRect(0,h-18,L.W,18);}
      try{if(DinoScene.prop){const s=h*.44;if(S.banN>2)DinoScene.prop(x,"tent",{x:L.W*.13,y:h-8,h:s*1.15,t});if(S.banN>3)DinoScene.prop(x,"jeep",{x:L.W*.84,y:h-6,h:s,t});if(S.banN>4)DinoScene.prop(x,"crate",{x:L.W*.71,y:h-6,h:s*.5,t});}}catch(e){}
      if(S.dlv>=0)cave(x,L.W,h);
    }
    c.drawImage(S.banner,0,0,L.W,h);
  }
  // a Deep Dig is under the ground: the daylight is far up a shaft, with the ladder he came down and a lamp on each side
  function cave(x,W,h){x.globalAlpha=1;x.fillStyle=S.P[3];x.fillRect(0,0,W,h);x.lineWidth=Math.max(5,h*.07);[.28,.55,.82].forEach((y,i)=>{x.strokeStyle=S.P[[2,4,1][i]];x.beginPath();for(let k=0;k<=12;k++)x[k?"lineTo":"moveTo"](W*k/12,h*y+Math.sin(k*1.7+i*2)*h*.05);x.stroke();});
    const m=W/2,r=h*.42;let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#CFEFFF");g.addColorStop(1,"rgba(207,239,255,0)");x.fillStyle=g;x.beginPath();x.moveTo(m-r*.6,0);x.lineTo(m+r*.6,0);x.lineTo(m+r*1.3,h);x.lineTo(m-r*1.3,h);x.closePath();x.fill();
    [[INK,9],["#C58B4E",5]].forEach(p=>{x.strokeStyle=p[0];x.lineWidth=p[1];x.beginPath();x.moveTo(m-16,-4);x.lineTo(m-16,h-8);x.moveTo(m+16,-4);x.lineTo(m+16,h-8);for(let y=10;y<h-10;y+=18){x.moveTo(m-16,y);x.lineTo(m+16,y);}x.stroke();});
    [W*.2,W*.8].forEach(q=>{g=x.createRadialGradient(q,h*.5,4,q,h*.5,h*.75);g.addColorStop(0,"rgba(255,214,120,.85)");g.addColorStop(1,"rgba(255,190,80,0)");x.fillStyle=g;x.fillRect(q-h,0,h*2,h);x.fillStyle="#FFE58A";x.strokeStyle=INK;x.lineWidth=4;rr(x,q-11,h*.5-15,22,30,7);x.fill();x.stroke();x.beginPath();x.arc(q,h*.5-17,8,Math.PI,0);x.stroke();});}
  function draw(c,dt,t,W,H){
    update(dt);const L=S.L,p=L.p,calm=K().calm();
    c.fillStyle=S.P[1];c.fillRect(0,0,W,H);banner(c,t);
    c.save();if(S.shake>.3)c.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake*1.3);
    // the pit: a cut in the ground with a string round it on wooden pegs, as on a real dig
    c.fillStyle="#3B2415";rr(c,p.x-6,p.y-4,p.w+12,p.h+12,16);c.fill();
    c.drawImage(S.comp,p.x,p.y,p.w,p.h);
    c.fillStyle="rgba(30,15,5,.26)";c.fillRect(p.x,p.y,p.w,8);c.fillStyle="rgba(30,15,5,.13)";c.fillRect(p.x,p.y+8,p.w,8);c.fillRect(p.x,p.y,7,p.h);
    c.strokeStyle="rgba(255,250,235,.85)";c.lineWidth=2.5;c.strokeRect(p.x-3,p.y-2,p.w+6,p.h+6);
    c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();c.translate(p.x,p.y);
    S.rocks.forEach(r=>{if(r.wob>0&&r.hp>0)drawRock(c,r,r.x+Math.sin(r.wob*70)*3,r.y,1+r.wob*.35,Math.sin(r.wob*60)*.05);});
    S.bones.forEach(b=>{if(b.found||b.up)return;
      const g=Math.max(b.glint,b.shiver?.5:0);if(g>0){c.save();c.globalAlpha=Math.min(.95,g*1.3);c.translate(b.x+(b.shiver?Math.sin(b.shiver*60)*3:0),b.y);c.rotate(b.rot);const s=b.size*(1+.05*Math.sin(t*9)*g);c.drawImage(b.glow,-s/2,-s/2,s,s);c.restore();}
      if(b.share>.05){// how far he is: a gold ring that fills
        const R=b.size*.56,k=Math.min(1,b.share/.85);c.lineCap="round";c.lineWidth=7;c.strokeStyle="rgba(46,38,32,.35)";c.beginPath();c.arc(b.x,b.y,R,0,TAU);c.stroke();c.strokeStyle="#FFD54A";c.beginPath();c.arc(b.x,b.y,R,-1.57,-1.57+TAU*k);c.stroke();}
      else if(b.known)flag(c,b.x,b.y,K().ease.back(b.flag||0),b===S.target?Math.abs(Math.sin(t*3))*6:0,t);});
    S.items.forEach(o=>{if(!o.ready||o.got)return;const k=Math.min(1,(S.t-o.at)*3),q=1.15*K().ease.back(k)*(1+.08*Math.sin(t*6));c.fillStyle="rgba(255,240,160,.35)";c.beginPath();c.arc(o.x,o.y,30+3*Math.sin(t*6),0,TAU);c.fill();drawItem(c,o.kind,o.x,o.y-Math.abs(Math.sin(t*4))*5,q,t);});
    S.rings.forEach(g=>{const hot=K().clamp(1-g.near/(g.max),0,1),k=1-g.r/g.max,col=hot>.66?"#FF6B4A":hot>.35?"#FFC23D":"#7CE7FF";for(let i=0;i<3;i++){const r=g.r-i*22;if(r<4)continue;c.globalAlpha=Math.min(1,Math.max(0,k)*2.2)*(1-i*.28);c.strokeStyle=col;c.lineWidth=9-i*2.5;c.beginPath();c.arc(g.x,g.y,r,0,TAU);c.stroke();}c.globalAlpha=1;});
    if(S.arrow){const a=S.arrow;a.t-=dt;c.save();c.translate(a.x,a.y);c.rotate(a.a);c.globalAlpha=Math.min(1,a.t);c.fillStyle="#FFE066";c.strokeStyle=INK;c.lineWidth=4;for(let i=0;i<3;i++){const x=40+i*34+((t*60)%34)*.5;c.beginPath();c.moveTo(x,-20);c.lineTo(x+22,0);c.lineTo(x,20);c.lineTo(x+7,0);c.closePath();c.stroke();c.fill();}c.restore();if(a.t<=0)S.arrow=null;}
    if(S.phase==="dig"&&S.hint){const b=S.target||nearestLeft(p.w/2,p.h/2).b;if(b){const k=(t*.7)%1;c.globalAlpha=1-k;c.strokeStyle="#FFF3B0";c.lineWidth=8;c.beginPath();c.arc(b.x,b.y,b.size*(.8-.45*k),0,TAU);c.stroke();c.globalAlpha=1;}}
    c.restore();
    for(let i=0;i<4;i++){const x=i%2?p.x+p.w+3:p.x-3,y=i>1?p.y+p.h+4:p.y-2;c.fillStyle="#C58B4E";c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.rect(x-5,y-9,10,16);c.fill();c.stroke();}
    c.lineWidth=2;for(let z=0;z<2;z++){c.strokeStyle=z?"rgba(255,250,235,.55)":"rgba(30,15,5,.2)";c.beginPath();const o=z?0:5;[1,2].forEach(i=>{if(p.w>p.h){c.moveTo(p.x+p.w*i/3,p.y);c.lineTo(p.x+p.w*i/3+o,p.y+p.h);}else{c.moveTo(p.x,p.y+p.h*i/3);c.lineTo(p.x+p.w,p.y+p.h*i/3+o);}});if(p.w>p.h){c.moveTo(p.x,p.y+p.h/2+o);c.lineTo(p.x+p.w,p.y+p.h/2+o);}else{c.moveTo(p.x+p.w/2+o,p.y);c.lineTo(p.x+p.w/2+o,p.y+p.h);}c.stroke();}
    // the tool in his hand, a little above the finger so he sees what he does
    if(S.phase==="dig"&&(S.down||S.key||S.t-S.upT<.25)&&S.tool!=="radar"){const x=p.x+S.mx,y=p.y+S.my;if(S.tool==="pick"&&icy())can(c,x+46,y-44,96,S.swing,t);else if(S.tool==="pick"){const a=S.swing;tool(c,"pick",x+34,y-30+a*8,100,.5-a*.9);}else tool(c,"brush",x+30,y-28,96,Math.sin(S.mx*.06)*.22);}
    if(S.combo>.12&&S.phase==="dig"&&S.sup<=0){const x=p.x+S.mx,y=p.y+S.my;c.lineCap="round";c.strokeStyle="#FF9ECF";c.lineWidth=6;c.beginPath();c.arc(x,y,S.br+12,-1.57,-1.57+TAU*S.combo);c.stroke();}
    c.restore();
    c.drawImage(S.trayC,0,L.ty,W,L.tray);
    S.bones.forEach((b,i)=>{if(b.bounce>0||S.phase==="done"&&S.doneT){const s=slot(i);let y=0,z=1;if(b.bounce>0){b.bounce=Math.max(0,b.bounce-dt*1.8);z=1+Math.sin((1-b.bounce)*12)*b.bounce*.45;}else if(!calm)y=-Math.max(0,Math.sin(S.doneT*4-i*.7))*16;if(b.tray&&b.found){c.fillStyle="#FFF3D6";c.fillRect(s.x-s.s/2,s.y-s.s/2,s.s,s.s-2);c.drawImage(b.tray,s.x-s.s*z/2,s.y-s.s*z/2+y,s.s*z,s.s*z);}}});
    if(S.phase!=="dig")show(c,t,W,H,calm);
    for(let i=S.fly.length-1;i>=0;i--){const f=S.fly[i];f.t+=dt;const k=Math.min(1,f.t/1.1),z=1.2+Math.sin(k*3.14)*1.6;drawItem(c,f.kind,K().lerp(f.x,W-40,Math.max(0,k*1.6-.6)),K().lerp(f.y,20,Math.max(0,k*1.6-.6))-Math.sin(k*3.14)*50,z,t);if(k>=1)S.fly.splice(i,1);}
    S.fx.draw(c,dt);
    if(S.supShow>0&&S.phase==="dig"){const k=1-S.supShow/1.4,z=K().ease.back(Math.min(1,k*3));c.save();c.translate(W/2,L.top*.66);c.scale(z,z);c.globalAlpha=Math.min(1,S.supShow*3);c.font="900 54px ui-rounded,system-ui,sans-serif";c.textAlign="center";c.lineWidth=12;c.lineJoin="round";c.strokeStyle=INK;c.strokeText("Super brush!",0,0);c.fillStyle="#FFE066";c.fillText("Super brush!",0,0);c.restore();}
  }
  function flag(c,x,y,k,up,t){c.save();c.translate(x,y-up);c.scale(k,k);c.fillStyle="rgba(30,15,5,.3)";c.beginPath();c.ellipse(0,up+2,14,5,0,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=9;c.lineCap="round";c.beginPath();c.moveTo(0,0);c.lineTo(0,-52);c.stroke();c.strokeStyle="#E9D3A7";c.lineWidth=4.5;c.stroke();
    const w=Math.sin(t*5)*4;c.fillStyle="#FF5A4E";c.strokeStyle=INK;c.lineWidth=3;c.lineJoin="round";c.beginPath();c.moveTo(2,-52);c.quadraticCurveTo(18,-58+w,36,-46+w);c.quadraticCurveTo(18,-38,2,-26);c.closePath();c.fill();c.stroke();c.restore();}
  // the bone held up in the light, its plaster jacket, the flight to the tray
  function show(c,t,W,H,calm){
    const b=S.cur,L=S.L,E=K().ease;if(!b)return;const cx=W/2,cy=H*.44,big=Math.min(W,H)*.52;let x=cx,y=cy,s=big,spin=1,dim=1,jk=0;
    if(S.phase==="pop"){const k=E.back(Math.min(1,S.pt/.75)),m=E.out(Math.min(1,S.pt/.6));x=K().lerp(L.p.x+b.x,cx,m);y=K().lerp(L.p.y+b.y,cy,m)-Math.sin(m*3.14)*40;s=K().lerp(b.size,big,k);dim=m;if(!calm)spin=Math.cos(E.out(Math.min(1,S.pt/1.3))*TAU*2);}
    else if(S.phase==="jacket"){const k=S.pt;jk=E.back(Math.min(1,Math.max(0,k-.1)/.5));s=big*(1-.12*Math.sin(Math.min(1,k/.5)*3.14));}
    else if(S.phase==="fly"){const k=Math.min(1,S.pt/.7),m=E.inout(k),q=slot(S.dino.bones.indexOf(b.w));x=K().lerp(cx,q.x,m);y=K().lerp(cy,q.y,m)-Math.sin(m*3.14)*70;s=K().lerp(big,q.s,m);dim=1-m;jk=1;}
    c.fillStyle="rgba(24,16,40,"+(.62*dim).toFixed(3)+")";c.fillRect(0,0,W,H);
    c.save();c.translate(x,y);
    c.save();c.rotate(calm?0:t*.5);c.globalAlpha=.34*dim;c.fillStyle="#FFE58A";for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(0,0);c.lineTo(-big*.32,-big*2.2);c.lineTo(big*.32,-big*2.2);c.fill();}c.restore();
    c.globalAlpha=.5*dim;c.fillStyle="#FFF6D0";c.beginPath();c.arc(0,0,s*.56,0,TAU);c.fill();c.globalAlpha=1;
    c.save();c.scale(Math.abs(spin)<.08?.08:spin,1);c.drawImage(b.big||b.spr,-s/2,-s/2,s,s);c.restore();
    if(jk>0)jacket(c,s*.62*jk,b.w);c.restore();
  }
  function jacket(c,r,w){c.fillStyle="#F6F1E6";c.strokeStyle=INK;c.lineWidth=Math.max(2,r*.03);c.beginPath();c.lineJoin="round";for(let i=0;i<48;i++){const a=i/48*TAU,d=r*(.84+.04*Math.sin(a*5)+.025*Math.cos(a*8+1));c[i?"lineTo":"moveTo"](Math.cos(a)*d,Math.sin(a)*d*.74);}c.closePath();c.fill();c.stroke();
    c.save();c.clip();c.strokeStyle="rgba(140,125,100,.4)";c.lineWidth=r*.025;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(-r,i*r*.24-r*.2);c.lineTo(r,i*r*.24+r*.2);c.moveTo(i*r*.3-r*.2,r);c.lineTo(i*r*.3+r*.25,-r);c.stroke();}c.restore();
    c.fillStyle="#C8452F";c.font=`900 ${Math.round(r*.36)}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.fillText(w,0,r*.12);}

  // --- hands ---
  function down(x,y){const p=S.L.p;x-=p.x;y-=p.y;if(S.phase!=="dig")return;if(x<-14||y<-14||x>p.w+14||y>p.h+14)return;x=K().clamp(x,1,p.w-2);y=K().clamp(y,1,p.h-2);
    S.mx=x;S.my=y;
    const o=S.items.find(o=>o.ready&&!o.got&&Math.hypot(o.x-x,o.y-y)<46);if(o){collect(o);return;}
    S.down=true;if(S.tool==="radar")ping(x,y);else if(S.tool==="pick"){S.again=S.t+.5;strike(x,y);}else{const k=onRock(x,y);if(k){k.wob=.2;S.rub+=.42;}brushTo(x,y,x+.01,y);}}
  function move(x,y){if(S.phase!=="dig")return;const p=S.L.p;
    if(!S.down){if(S.tool==="brush"&&x>p.x&&y>p.y&&x<p.x+p.w&&y<p.y+p.h)down(x,y);return;}  // a stroke that began on the frame counts from where it comes in
    x=K().clamp(x-p.x,1,p.w-2);y=K().clamp(y-p.y,1,p.h-2);const a=S.mx,b=S.my;S.mx=x;S.my=y;if(S.tool==="brush")brushTo(a,b,x,y);
    else if(S.tool==="radar"&&!S.rings.length&&Math.hypot(x-S.pingX,y-S.pingY)>90)ping(x,y);}   // swept along, the radar pings again as it goes
  function up(){if(S.down)S.upT=S.t;S.down=false;}
  // keyboard: arrows or WASD move the tool, space uses it, 1 2 3 choose it
  function onKey(e){if(!S||S.dead)return;const on=e.type==="keydown";if(on&&(Modes.top()!=="dino"||e.ctrlKey||e.metaKey||e.altKey))return;const k=e.key.length===1?e.key.toLowerCase():e.key;  // letting go always counts, also under a question
    const d={ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowUp:"u",w:"u",ArrowDown:"d",s:"d"}[k];
    if(d){S.keys[d]=on;S.key=true;e.preventDefault();}
    else if(k===" "){if(e.target&&e.target.closest&&e.target.closest("button"))return;e.preventDefault();S.key=true;if(on&&!e.repeat&&S.phase==="done"){if(S.doneT>.6)S.body.querySelector(".dnd-go").click();}else if(on&&!e.repeat)down(S.mx+S.L.p.x,S.my+S.L.p.y);else if(!on)up();}
    else if(on&&"123".indexOf(k)>=0&&k)choose(["radar","pick","brush"][+k-1]);}
  function keys(dt){const q=S.keys,x=(q.r?1:0)-(q.l?1:0),y=(q.d?1:0)-(q.u?1:0);if(!x&&!y)return;const p=S.L.p,a=S.mx,b=S.my;S.mx=K().clamp(a+x*dt*380,1,p.w-2);S.my=K().clamp(b+y*dt*380,1,p.h-2);if(S.down&&S.tool==="brush")brushTo(a,b,S.mx,S.my);}
  function choose(n){if(!S||S.phase!=="dig")return;sfx("pop");setTool(n,false);S.upT=S.t;if(n==="radar"){const p=S.L.p,b=nearestLeft(S.mx,S.my).b;if(b){const d=Math.hypot(b.x-p.w/2,b.y-p.h/2)||1,k=Math.max(0,1-110/d);ping(K().lerp(p.w/2,b.x,k),K().lerp(p.h/2,b.y,k));}}}

  function mount(body,args){
    const st0=DinoS(),id=st0.dinos[args.id]?args.id:K().D().list[0].id,deep=args.deep>=0&&args.deep<=2?args.deep:-1,sv=deep>=0?DinoDeep.start(args.site):st0.dinos[id];if(!Array.isArray(sv.finds))sv.finds=[];
    body.innerHTML=`<canvas class="dnd-c" aria-label="Dig pit"></canvas><div class="dnd-tools">${["radar","pick","brush"].map(n=>`<button class="dnd-tool" data-tool="${n}" aria-label="${n}"><canvas width="144" height="144"></canvas><b>${n==="pick"&&siteOf(id).id==="yukon"?"water":n}</b></button>`).join("")}</div>
      <svg class="dnd-hand" viewBox="0 0 64 72" aria-hidden="true"><path d="M22 6c5 0 7 3 7 7v17l17 4c6 1 9 5 8 11l-3 13c-1 6-5 9-11 9H29c-5 0-8-2-11-6L6 45c-3-5 2-9 6-6l4 4V13c0-4 2-7 6-7z" fill="#fff" stroke="#2E2620" stroke-width="4" stroke-linejoin="round"/></svg>`;
    const cv=body.querySelector(".dnd-c");
    const me=S={body,id,dlv:deep,asked:[],st0,save:sv,dino:K().dino(id),site:siteOf(id),t:0,phase:"dig",tool:"",tools:[...body.querySelectorAll(".dnd-tool")],hand:body.querySelector(".dnd-hand"),handOn:false,glow:"",
      fx:K().parts(150),rings:[],fly:[],dirt:{on:false},keys:{},told:{},sti:0,shake:0,swing:0,again:0,brT:-9,upT:-9,combo:0,sup:0,supShow:0,waste:0,rub:0,swapT:0,idle:0,hint:0,mx:0,my:0,pt:0,doneT:0,target:null,cur:null};
    S.tools.forEach(b=>{b.onclick=()=>choose(b.dataset.tool);});
    const r=cv.getBoundingClientRect();build(Math.round(r.width),Math.round(r.height));S.mx=S.L.p.w/2;S.my=S.L.p.h/2;place();
    S.tools.slice().reverse().forEach(b=>{const f=()=>{const x=b.querySelector("canvas").getContext("2d");if(b.dataset.tool==="pick"&&icy())can(x,82,82,118,.1,0);else tool(x,b.dataset.tool,72,72,136,0);return true;};f.icon=1;S.jobs.unshift(f);});
    function place(){const L=S.L;body.classList.toggle("dnd-port",!L.land);body.classList.toggle("dnd-small",L.small);body.style.setProperty("--dndtop",(L.land?L.top:L.H-L.tray-L.bar)+"px");body.style.setProperty("--dndbar",L.bar+"px");}
    S.loop=K().loop(cv,draw,{onSize(W,H){if(!S||S!==me||!S.L||(W===S.L.W&&Math.abs(H-S.L.H)<3))return;const b=S.bones;S.cur=S.cur;const cur=S.cur&&S.cur.w;build(W,H,b);if(cur){S.cur=S.bones.find(o=>o.w===cur);S.cur.up=true;S.cur.big=sprite(S.id,cur,340,S.q,.15);paintUnder();tray();}S.rings.length=0;S.arrow=null;S.down=false;S.mx=K().clamp(S.mx,1,S.L.p.w-2);S.my=K().clamp(S.my,1,S.L.p.h-2);place();}});
    K().ptr(cv,{down,move,up});window.addEventListener("keydown",onKey);window.addEventListener("keyup",onKey);
    try{if(typeof DinoSfx!=="undefined"&&DinoSfx.music)DinoSfx.music("dig");}catch(e){}
    if(!left().length)finish(false);else{setTool(need());K().say(deep>=0?DinoDeep.LINES.start:K().soft(S.dino,S.site.id==="tar"?LN.start3:icy()?LN.start4:S.dino.kind?LN.start2:LN.start));}
    return()=>{me.dead=true;me.loop.stop();window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",onKey);try{if(typeof DinoSfx!=="undefined"&&DinoSfx.stop)DinoSfx.stop();}catch(e){}try{VoicePack.stop();}catch(e){}if(S===me)S=null;};
  }
  Dino.screens.dig={title:a=>{const d=K().dino(a.id);return a.deep>=0?"Deep Dig: "+DinoDeep.NAMES[a.deep]:"Dig: "+(d?d.short:"");},up:a=>a.deep>=0?["deep",{site:a.site}]:"map",mount};

  const css=`
.dn-dig{position:relative;overflow:hidden;padding:0}
.dnd-c{position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none}
.dnd-tools{position:absolute;left:8px;top:calc(var(--dndtop,130px) + 4px);width:var(--dndbar,104px);display:flex;flex-direction:column;gap:14px;pointer-events:none}
.dnd-port .dnd-tools{left:0;right:0;width:auto;top:calc(var(--dndtop,130px) + 2px);flex-direction:row;justify-content:center;gap:22px}
.dnd-tool{pointer-events:auto;position:relative;width:calc(var(--dndbar,104px) - 8px);height:calc(var(--dndbar,104px) - 4px);padding:4px 0 0;border:4px solid #2E2620;border-radius:24px;background:#FFF3D6;box-shadow:0 7px 0 #B98A4E;font-family:inherit;color:#2E2620;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.dnd-tool canvas{display:block;width:66%;height:auto;margin:0 auto;pointer-events:none}.dnd-tool b{display:block;font-size:19px;line-height:1;font-weight:900;margin-top:0}
.dnd-small .dnd-tools{gap:4px}.dnd-small.dnd-port .dnd-tools{gap:16px}.dnd-small .dnd-tool{border-width:3px;border-radius:18px;padding-top:2px;box-shadow:none}.dnd-small .dnd-tool canvas{width:58%}.dnd-small .dnd-tool b{font-size:15px}
.dnd-tool:active{transform:translateY(5px);box-shadow:0 2px 0 #B98A4E}
.dnd-tool.on{background:#FFD54A;box-shadow:0 7px 0 #C98A12}.dnd-tool.pop{animation:dndpop .35s}
.dnd-tool.glow::after{content:"";position:absolute;left:-12px;top:-12px;right:-12px;bottom:-12px;border-radius:32px;border:7px solid #8FF7D0;animation:dndglow .8s infinite alternate}
.dnd-snds{display:flex;justify-content:center;gap:12px;margin:2px 0 14px}.dnd-snds button{width:60px;height:60px;padding:0;border:4px solid #2E2620;border-radius:50%;background:#FFF3D6;color:#C98A12;font-size:24px;line-height:1;touch-action:manipulation}.dnd-snds button.on{background:#FFD54A;transform:scale(1.15)}
@keyframes dndpop{40%{transform:scale(1.16) rotate(-4deg)}}
@keyframes dndglow{from{opacity:.35;transform:scale(.95)}to{opacity:1;transform:scale(1.05)}}
.dnd-hand{position:absolute;left:-14px;top:-4px;width:64px;height:72px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:3}
.dnd-go{position:absolute;left:50%;top:44%;z-index:4;min-width:270px;min-height:96px;margin-left:-135px;border:5px solid #2E2620;border-radius:32px;background:#6FCF5B;box-shadow:0 9px 0 #3E8A30;color:#fff;font:900 42px ui-rounded,system-ui,sans-serif;text-shadow:0 3px 0 rgba(0,0,0,.3);animation:dndgo 1s infinite alternate ease-in-out}
@keyframes dndgo{to{transform:scale(1.07)}}
@media (prefers-reduced-motion:reduce){.dnd-go,.dnd-tool.pop,.dnd-tool.glow::after{animation:none}}`;
  return{css,voiceLines:()=>Object.keys(LN).map(k=>LN[k]),_S:()=>S,
    // for tests: dig one bone free (it then pops up by itself)
    _reveal(w){const b=S&&S.bones.find(o=>o.w===w&&!o.found);if(!b||S.phase!=="dig")return false;clearOver(b,0);b.cells.forEach(k=>{S.sand[k]=0;S.clay[k]=0;});for(let i=0;i<b.cells.length;i+=3){const k=b.cells[i];dab((k%S.gw+.5)*G,(Math.floor(k/S.gw)+.5)*G,22,1,1);}b.known=true;S.check=true;S.loop.kick();return true;}};
})();
