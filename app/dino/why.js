/* ================================================================
   DINO WHY: Raft Ride, the special game of River Bend (DinoIsle)
   The first half of a sentence, with because, so, but, before or if. He picks the end that makes sense. Each right one carries the
   raft with the dinosaur further down the river, and the third brings it to the dock.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Read the first part. Then pick the end that makes sense!",open:"River Bend has a special game now. Tap River Bend to play!",locked:"Build all four animals here first. Then the raft can go!",think:"Put the two parts together and read them. Does it make sense?"};
  const items=()=>W().why.map(r=>({k:r[0],a:r[1],no:r.slice(2)}));
  const css=`.dwy span{color:#2f7a2b}.dis-why .dis-c{font-size:clamp(21px,2.8vw,29px);min-width:180px;padding:6px 16px 8px}`;
  function panel(q,ui){ui.note.innerHTML=`<div class="dwy">${q.k} ...</div>`;ui.tray.innerHTML=Read.shuffle([q.a].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.a);}
  const right=(q,ui)=>{ui.note.innerHTML=`<div class="dwy">${q.k} <span>${q.a}</span></div>`;return K.say(q.k+" "+q.a);};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"alberta",W,H,{t,cam:120+t*3,ground:H*.6,time:.3});
    const y=H*.7;c.fillStyle="#4b9ab5";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.moveTo(-9,y);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y+Math.sin(x*.02+t*1.6)*4);c.lineTo(W+20,H+20);c.lineTo(-20,H+20);c.closePath();c.fill();c.stroke();
    c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=4;c.lineCap="round";for(let i=0;i<9;i++){const x=((i*.173+t*.05)%1.1-.05)*W,v=H*(.77+(i%3)*.08);c.beginPath();c.moveTo(x,v);c.quadraticCurveTo(x+18,v-7,x+38,v);c.stroke();}
    // the dock
    const dx=W*.86;c.fillStyle="#a97c4f";c.strokeStyle="#2e2620";c.lineWidth=5;[.9,.97].forEach(k=>{c.fillRect(W*k-9,y-14,18,H*.24);c.strokeRect(W*k-9,y-14,18,H*.24);});c.fillRect(dx,y-26,W*.2,22);c.strokeRect(dx,y-26,W*.2,22);
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.46,W*.27/asp),rw=Math.max(W*.13,h*asp*.52),X=k=>K.lerp(W*.17,dx-rw-10,k/3),to=X(S.prog);
    if(S.rx==null||S.lap!==S.who||(!S.prog&&S.won<0)){S.rx=X(S.prog);S.lap=S.who;}const d=to-S.rx;S.rx+=Math.sign(d)*Math.min(Math.abs(d),W*.17*dt);
    c.save();c.translate(S.rx,y+16+Math.sin(t*1.7)*4);c.rotate(Math.sin(t*1.3)*.02+(S.bad>=0&&S.bad<.7?Math.sin(S.bad*22)*.05:0));
    c.fillStyle="rgba(20,60,80,.35)";c.beginPath();c.ellipse(0,20,rw*1.08,12,0,0,6.3);c.fill();
    const n=Math.max(5,Math.round(rw/22)),w=rw*2/n;for(let i=0;i<n;i++){c.fillStyle=i%2?"#b98a55":"#a47747";c.strokeStyle="#2e2620";c.lineWidth=4;c.beginPath();c.ellipse(-rw+w*(i+.5),6,w*.5,15,0,0,6.3);c.fill();c.stroke();}
    c.fillStyle="#caa06a";c.fillRect(-rw,-12,rw*2,11);c.strokeRect(-rw,-12,rw*2,11);
    try{DinoArt.draw(c,S.who,{x:0,y:-9,h,t,pose:S.won>=0?"power":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}c.restore();
    if(d>2){c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=5;for(let i=0;i<3;i++){const x=S.rx-rw-14-i*22-((t*40)%20);c.beginPath();c.arc(x,y+22,9,3.6,5.8);c.stroke();}}
  }
  DinoIsle.add({id:"why",site:"alberta",title:"Raft Ride",icon:"\u{1F6F6}",sub:"Finish the sentence",order:12,lines,items,css,panel,right,draw,help:()=>lines.think,hear:q=>K.say(q.k),voice:()=>[lines.think].concat(...items().map(q=>[q.k,q.k+" "+q.a]))});
})();
