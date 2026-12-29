/* ================================================================
   DINO TAR: Sticky Words, the special game of the Tar Pits (DinoIsle)
   An Ice Age animal is stuck in the tar, and so are words. Two words stuck together (sunset) he pulls apart where they meet; a
   short word with an apostrophe (can't) he matches with the two words it is made of. Each one pulls the animal up, and with the
   third it walks out.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Help! The words are stuck in the tar, too. Pull them apart!",open:"The Tar Pits have a special game now. Tap the Tar Pits to play!",locked:"Build all four animals here first. Then you can play Sticky Words!",split:"Tap where the two words meet.",short:"Tap the two words it stands for."};
  const items=()=>W().split.map(s=>({k:s.join(""),a:s[0],b:s[1],rec:s.join("")})).concat(W().short.map(s=>({k:s[0],two:s[1],no:s.slice(2)})));
  const css=`
.dit-w{display:flex;justify-content:center;align-items:center;flex-wrap:nowrap}.dit-w b{font:900 clamp(38px,6.2vw,66px)/1.1 ui-rounded,system-ui,sans-serif}
.dit-w button{border:0;background:none;padding:0;width:clamp(30px,4.6vw,50px);height:84px;touch-action:manipulation;display:grid;place-items:center;border-radius:14px}.dit-w button::after{content:"";width:9px;height:34px;border-radius:6px;background:#8a7d63;opacity:.55}.dit-w button.glow::after{background:#e0a400;opacity:1}
.dit-w button.bad{animation:disno .4s}.dit-w.done button{visibility:hidden;width:0;transition:width .25s}.dit-w.done button.cut{width:90px}.dit-w.done b{color:#2f7a2b}`;
  function panel(q,ui){
    if(q.two){ui.note.innerHTML=`<small>${lines.short}</small>${q.k}`;ui.tray.innerHTML=Read.shuffle([q.two].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.two);return;}
    const w=q.k;ui.note.innerHTML=`<small>${lines.split}</small>`;ui.tray.innerHTML=`<div class="dit-w">${w.split("").map((l,i)=>(i?`<button data-v="${i}" aria-label="Between ${w[i-1]} and ${l}"></button>`:"")+`<b>${l}</b>`).join("")}</div>`;ui.ans(String(q.a.length));
  }
  function right(q,ui,e){
    if(q.two)return K.say(q.two+".").then(()=>K.sayWord(q.k));
    e.classList.add("cut");ui.tray.firstChild.classList.add("done");return Promise.resolve(K.sayWord(q.a)).then(()=>K.sayWord(q.b)).then(()=>K.sayWord(q.k));
  }
  // the animal stands in the pit up to its back; every right word lifts it, and at last it walks out to the side
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"tar",W,H,{t,cam:120,ground:H*.72,time:.3});
    const y=H*.8,rw=Math.min(W*.4,H*.72),rh=rw*.2,x=W*.5;let asp=1.6;try{asp=DinoArt.aspect(S.who)||1.6;}catch(e){}
    const h=Math.min(H*.5,rw*1.25/asp),to=S.prog/DinoIsle.NEED;S.up=S.up==null||S.up>to?to:S.up+(to-S.up)*Math.min(1,dt*3);
    const out=S.prog>=DinoIsle.NEED&&S.won>1?Math.min(1.6,S.won-1):0,sh=S.bad>=0&&S.bad<.5?Math.sin(S.bad*50)*6:0;
    c.fillStyle="rgba(46,38,32,.35)";c.beginPath();c.ellipse(x,y+6,rw*1.05,rh*1.12,0,0,6.3);c.fill();c.fillStyle="#1d1815";c.beginPath();c.ellipse(x,y,rw,rh,0,0,6.3);c.fill();
    const deep=h*.52*(1-S.up),ax=x+out*W*.42,ay=y+deep;
    c.save();if(deep>2){c.beginPath();c.rect(0,0,W,y+2);c.clip();}
    try{DinoArt.draw(c,S.who,{x:ax+sh,y:ay+(deep>2?Math.sin(t*2)*2:0),h,t,pose:out?"walk":S.won>=0?"power":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}c.restore();
    // the tar in front of it, strings that stretch, and slow bubbles
    if(deep>2){c.fillStyle="#1d1815";c.beginPath();c.ellipse(x,y+rh*.3,rw*.98,rh*.7,0,0,6.3);c.fill();
      if(S.won>=0&&S.won<1.2){c.strokeStyle="#1d1815";c.lineCap="round";for(let i=0;i<5;i++){c.lineWidth=7-S.won*4;const px=x+(i-2)*h*asp*.17;c.beginPath();c.moveTo(px,y+4);c.quadraticCurveTo(px+4,y-h*.12,px,y-h*.2*(1-S.won*.5));c.stroke();}}}
    c.strokeStyle="rgba(255,255,255,.28)";c.lineWidth=4;c.beginPath();c.ellipse(x-rw*.3,y-rh*.3,rw*.34,rh*.22,-.05,3.4,5.6);c.stroke();
    for(let i=0;i<5;i++){const p=(t*.35+i*.37)%1,bx=x+Math.sin(i*2.4)*rw*.72,by=y+rh*(.2+.4*Math.abs(Math.cos(i*3)));c.fillStyle="#3a312b";c.beginPath();c.arc(bx,by-p*4,Math.max(0,(p<.85?p:(1-p)*5)*13),0,6.3);c.fill();}
  }
  DinoIsle.add({id:"tar",site:"tar",title:"Sticky Words",icon:"\u{1F418}",sub:"Pull words apart",order:1,lines,items,css,panel,right,draw,hear:q=>K.sayWord(q.k),help:q=>q.two?lines.short:lines.split,
    voice:()=>[lines.split,lines.short].concat(items().map(q=>q.k),...W().split,W().short.map(s=>s[1]+"."))});
})();
