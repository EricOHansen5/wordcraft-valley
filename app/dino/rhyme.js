/* ================================================================
   DINO RHYME: Glow Rhymes, the special game of Snake Swamp (DinoIsle)
   Which word rhymes with blue: shoe, toe or blow? The one that rhymes is spelled another way, and the others only look alike, so
   he has to say the words. Night falls in the swamp; for each right one a big flower opens and glows.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Which word rhymes? Do not trust your eyes. Say the words!",open:"Snake Swamp has a special game now. Tap Snake Swamp to play!",locked:"Build all four animals here first. Then you can make the swamp glow!",ears:"Say both words out loud. Do they end with the same sound?"};
  const items=()=>W().rhyme.map(r=>({k:r[0],a:r[1],no:r.slice(2),rec:r[1]}));
  const css=`.drh b{background:#d6f0c6;border-radius:12px;padding:0 .35em}.drh span{color:#2f7a2b}`;
  function panel(q,ui){ui.note.innerHTML=`<div class="drh"><b>${q.k}</b> rhymes with ...</div>`;ui.tray.innerHTML=Read.shuffle([q.a].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.a);}
  const right=(q,ui)=>{ui.note.innerHTML=`<div class="drh"><b>${q.k}</b> rhymes with <span>${q.a}</span></div>`;return K.sayWord(q.k).then(()=>K.sayWord(q.a));};
  const COL=["#ff9ad5","#8fe3ff","#ffe27a"];
  function flower(c,x,y,r,o,col,t){
    c.lineCap="round";c.strokeStyle="#2e2620";c.lineWidth=13;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(t)*8,y-r*1.3,x,y-r*2.4);c.stroke();c.strokeStyle="#5a9a4e";c.lineWidth=6;c.stroke();const cy=y-r*2.4;
    if(o>0){const g=c.createRadialGradient(x,cy,2,x,cy,r*3.2);g.addColorStop(0,col);g.addColorStop(1,"rgba(255,255,255,0)");c.save();c.globalAlpha=.55*o+.08*Math.sin(t*2);c.fillStyle=g;c.fillRect(x-r*3.3,cy-r*3.3,r*6.6,r*6.6);c.restore();}
    c.strokeStyle="#2e2620";c.lineWidth=4.5;[-1,1,-.5,.5,0].forEach(k=>{c.save();c.translate(x,cy);c.rotate(k*(.25+1.05*o));c.fillStyle=o>.1?col:"#7f9a6a";c.beginPath();c.ellipse(0,-r*.62,r*.34,r*.72,0,0,6.3);c.fill();c.stroke();c.restore();});
    c.fillStyle=o>.1?"#fff6c8":"#5a9a4e";c.beginPath();c.arc(x,cy,r*.34,0,6.3);c.fill();c.stroke();}
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"cerre",W,H,{t,cam:100,ground:H*.76,time:.8});
    const r=Math.min(W*.05,H*.1);for(let i=0;i<3;i++){const now=i===S.prog-1&&S.won>=0;flower(c,W*(.58+i*.16),H*(.9-(i===1?.04:0)),r,i<S.prog?(now?K.ease.out(K.clamp(S.won/.8,0,1)):1):0,COL[i],t+i*2);}
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.44,W*.42/asp);
    try{DinoArt.draw(c,S.who,{x:W*.25+(S.bad>=0&&S.bad<.5?Math.sin(S.bad*45)*5:0),y:H*.92,h,t,pose:S.won>=0?"power":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"rhyme",site:"cerre",title:"Glow Rhymes",icon:"\u{1F40D}",sub:"Say it, then pick",order:15,lines,items,css,panel,right,draw,help:()=>lines.ears,hear:q=>K.sayWord(q.k),voice:()=>[lines.ears].concat(...W().rhyme.map(r=>r.slice(0,2)))});
})();
