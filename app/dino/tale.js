/* ================================================================
   DINO TALE: Campfire Tales, the special game of Bone Creek (DinoIsle)
   A tiny story of two or three sentences and one question. The answer is mostly not in the words: he has to work it out. It is
   evening, and for each right answer one more dinosaur comes to sit by the fire and listen.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Read the story. Then think! What is the answer?",open:"Bone Creek has a special game now. Tap Bone Creek to play!",locked:"Build all four animals here first. Then you can tell tales by the fire!",look:"Read the story one more time. The words give you a hint."};
  const dot=s=>/[.?!]$/.test(s)?s:s+".",items=()=>W().tale.map(r=>({k:r[1]+r[2],s:r[0],q:r[1],a:r[2],no:r.slice(3)}));
  const css=`.dta-s{font:800 clamp(21px,2.9vw,30px)/1.35 ui-rounded,system-ui,sans-serif;max-width:900px;margin:0 auto}.dta-q{margin-top:6px;font-size:clamp(22px,3vw,31px);color:#8a3d12}.dis-tale .dis-c{font-size:clamp(20px,2.6vw,27px);min-width:150px;padding:6px 16px 8px}`;
  function panel(q,ui){ui.note.innerHTML=`<div class="dta-s">${q.s}</div><div class="dta-q">${q.q}</div>`;ui.tray.innerHTML=Read.shuffle([q.a].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.a);}
  const right=q=>K.say(dot(q.a));
  const flame=(c,x,y,h,w,col,t)=>{const s=Math.sin(t*7)*w*.22;c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*1.15,y-h*.45,x-w*.2+s,y-h);c.quadraticCurveTo(x+w*.1+s,y-h*.62,x+w*.45,y-h*.72);c.quadraticCurveTo(x+w*1.25,y-h*.35,x+w,y);c.closePath();c.fill();};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"hell",W,H,{t,cam:110,ground:H*.72,time:.79});
    const ids=WCV.dinos.sites.find(s=>s.id==="hell").dinos.filter(i=>i!==S.who),x=W*.5,y=H*.9,z=Math.min(H*.3,W*.17);
    // the one that is there from the start, and those that come: left, right, right
    [[S.who,.17,1],[ids[0],.83,-1],[ids[1],.34,1],[ids[2],.68,-1]].forEach((p,i)=>{if(!p[0]||i>S.prog)return;const back=i>1,u=i===S.prog&&S.won>=0?K.ease.out(K.clamp(S.won/1.4,0,1)):1;let asp=2;try{asp=DinoArt.aspect(p[0])||2;}catch(e){}
      const h=Math.min(H*(back?.3:.4),W*(back?.2:.29)/asp),px=K.lerp(p[2]>0?-W*.25:W*1.25,W*p[1],i?u:1);
      try{DinoArt.draw(c,p[0],{x:px,y:H*(back?.78:.92),h,t:t+i,pose:u<1?"walk":S.won>=0?"power":"idle",dir:p[2],paint:(DinoS().dinos[p[0]]||{}).paint});}catch(e){}});
    c.save();const g=c.createRadialGradient(x,y-z*.4,4,x,y-z*.4,z*2.2);g.addColorStop(0,"rgba(255,196,90,.6)");g.addColorStop(1,"rgba(255,150,50,0)");c.fillStyle=g;c.fillRect(x-z*2.3,y-z*2.7,z*4.6,z*4.6);
    const big=(.62+.13*S.prog)*z;flame(c,x,y,big+Math.sin(t*9)*5,z*.3,"#ff7a2a",t);flame(c,x,y,big*.68+Math.sin(t*11)*4,z*.2,"#ffc53d",t+1);flame(c,x,y,big*.36,z*.1,"#fff3b0",t+2);
    c.lineCap="round";[[-1,1],[1,-1]].forEach(d=>{c.beginPath();c.moveTo(x+d[0]*z*.42,y+6);c.lineTo(x+d[1]*z*.36,y-z*.08);c.strokeStyle="#2e2620";c.lineWidth=z*.17;c.stroke();c.strokeStyle="#7d5a3a";c.lineWidth=z*.1;c.stroke();});c.restore();
  }
  DinoIsle.add({id:"tale",site:"hell",title:"Campfire Tales",icon:"\u{1F525}",sub:"Read and work it out",order:9,lines,items,css,panel,right,draw,help:()=>lines.look,hear:q=>K.say(q.s).then(()=>K.say(q.q)),
    voice:()=>[lines.look].concat(...items().map(q=>[q.s,q.q,dot(q.a)]))});
})();
