/* ================================================================
   DINO DIVE: Sentence Dive, the special game of Shell Bay (DinoIsle)
   The words of a sentence float in bubbles, all mixed up. He pops them in the order that makes the sentence: the first one has a
   capital letter, the last one the stop. Each whole sentence opens a lock of the treasure chest on the sea floor.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"The words are mixed up! Pop the bubbles in order to make a sentence.",open:"Shell Bay has a special game now. Tap Shell Bay to play!",locked:"Build all four animals here first. Then you can dive for words!",help:"The first word starts with a capital letter. The last word has the stop."};
  const items=()=>W().order.map(s=>({k:s.toLowerCase().replace(/[^a-z ]/g,""),s,w:s.split(" ")}));
  const css=`.div-b{position:absolute;left:0;top:0;min-width:92px;height:84px;padding:0 20px;border-radius:42px;border:4px solid rgba(255,255,255,.95);background:rgba(214,243,255,.9);color:#2e2620;font:900 clamp(25px,3.8vw,38px)/1 ui-rounded,system-ui,sans-serif;touch-action:manipulation;white-space:nowrap}.div-b.bad{background:#ffd9cf}.div-b.off{opacity:1}.div-b.popped{visibility:hidden}
.dis-order .dis-t{display:none}.dis-order .dis-n{min-height:1.35em}`;
  // bubbles stand in rows of a grid that is mixed, so none covers another, and sway a little
  function panel(q,ui){
    const mix=(()=>{const a=q.w.map((_,i)=>i);for(let n=0;n<20;n++){const b=Read.shuffle(a.slice());if(b[0]!==0)return b;}return a.reverse();})();
    ui.over.innerHTML=mix.map(i=>`<button class="div-b" data-v="${i}">${q.w[i]}</button>`).join("");ui.S.B=ui.buttons().map((e,i)=>({e,ph:i*1.7}));ui.S.put=0;ui.S.size="";show(q,ui);ui.ans("0");
  }
  const show=(q,ui)=>{ui.note.innerHTML=q.w.slice(0,ui.S.put).join(" ")+(ui.S.put<q.w.length?" <u>&nbsp;</u>":"");};
  function pop(q,ui,e){const b=ui.S.B.find(x=>x.e===e);if(b)ui.fx.burst(b.x||0,b.y||0,10,{size:7,speed:120,colors:["#ffffff","#c8f0ff"]});e.classList.add("popped");e.removeAttribute("data-v");ui.S.put++;show(q,ui);}
  function step(q,ui,e){if(ui.S.put>=q.w.length-1)return false;pop(q,ui,e);ui.ans(String(ui.S.put));return true;}
  function right(q,ui,e){pop(q,ui,e);ui.note.innerHTML=`<span style="color:#2f7a2b">${q.s}</span>`;return K.say(q.s);}
  function lay(S,W,H){
    const top=W>H?84:96,room=H*.72-top,B=S.B;B.forEach(b=>b.w=b.e.offsetWidth||110);const rows=[];let row=[],x=0;
    B.forEach(b=>{if(row.length&&x+b.w+18>W-24){rows.push(row);row=[];x=0;}row.push(b);x+=b.w+18;});rows.push(row);
    // spread them over at least two rows, so that they do not stand like a sentence
    if(rows.length===1&&B.length>3){const h=Math.ceil(B.length/2);rows.splice(0,1,B.slice(0,h),B.slice(h));}
    const rh=Math.min(120,room/rows.length);rows.forEach((r,j)=>{const sum=r.reduce((a,b)=>a+b.w,0),gap=(W-sum)/(r.length+1);let p=gap;r.forEach((b,i)=>{b.bx=p+b.w/2;b.by=top+rh*(j+.5)+(rows.length*rh<room?(room-rows.length*rh)/2:0)+(i%2?1:-1)*Math.min(12,(rh-88)/2>0?(rh-88)/2:0);p+=b.w+gap;});});
  }
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"kansas",W,H,{t,cam:100+t*6,ground:H*.9,time:.3});const B=S.B||[],z=W+"x"+H;if(B.length&&S.size!==z){S.size=z;lay(S,W,H);}
    // the chest and its three locks
    const cw=Math.min(W*.2,190),ch=cw*.56,x=W*.5,y=H*.94,open=S.prog>=3&&S.won>.5?Math.min(1,(S.won-.5)*2):0;
    c.lineWidth=5;c.strokeStyle="#2e2620";if(open){const g=c.createRadialGradient(x,y-ch,4,x,y-ch,cw);g.addColorStop(0,"rgba(255,226,120,.9)");g.addColorStop(1,"rgba(255,226,120,0)");c.fillStyle=g;c.fillRect(x-cw,y-ch-cw,cw*2,cw*2);}
    c.save();c.translate(x-cw/2,y-ch*.62);c.rotate(-open*.9);c.fillStyle="#8a4f22";c.beginPath();c.moveTo(0,0);c.lineTo(0,-ch*.2);c.quadraticCurveTo(cw/2,-ch*.72,cw,-ch*.2);c.lineTo(cw,0);c.closePath();c.fill();c.stroke();c.restore();
    c.fillStyle="#a8622c";c.fillRect(x-cw/2,y-ch*.62,cw,ch*.62);c.strokeRect(x-cw/2,y-ch*.62,cw,ch*.62);
    for(let i=0;i<3;i++){const lx=x+(i-1)*cw*.28,on=i<S.prog;c.fillStyle=on?"#ffd23f":"#9aa3a8";c.lineWidth=4;c.beginPath();c.arc(lx,y-ch*.4,cw*.055,on?3.6:3.14,on?6:0);c.stroke();c.fillRect(lx-cw*.075,y-ch*.4,cw*.15,ch*.24);c.strokeRect(lx-cw*.075,y-ch*.4,cw*.15,ch*.24);}
    let asp=2.5;try{asp=DinoArt.aspect(S.who)||2.5;}catch(e){}const h=Math.min(H*.2,W*.34/asp),sx=W*.2+Math.sin(t*.35)*W*.05,sy=H*.93+Math.sin(t*1.3)*6;
    try{DinoArt.draw(c,S.who,{x:sx,y:sy-(S.won>=0?Math.abs(Math.sin(S.won*5))*H*.03:0),h,t,pose:S.won>=0?"happy":"walk",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
    B.forEach(b=>{if(b.bx==null)return;b.x=b.bx;b.y=b.by+(K.calm()?0:Math.sin(t*1.2+b.ph)*4);b.e.style.transform=`translate(${Math.round(b.x-b.w/2)}px,${Math.round(b.y-42)}px)`;});
  }
  DinoIsle.add({id:"order",site:"kansas",title:"Sentence Dive",icon:"\u{1F41A}",sub:"Make a sentence",order:5,lines,items,css,panel,step,right,draw,hear:null,help:()=>lines.help,voice:()=>[lines.help].concat(items().map(q=>q.s))});
})();
