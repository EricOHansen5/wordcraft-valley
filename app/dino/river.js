/* ================================================================
   DINO RIVER: Bridge Builder, the special game of Big River (DinoIsle)
   The bridge has three gaps. For each, he reads what a word should mean ("not happy") and picks the part that makes it from the
   word on the card: un + happy. The plank with the whole word drops into the bridge and the animal takes a step. A wrong plank
   splashes into the river.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Read what the word means. Then pick the part that makes the word!",open:"Big River has a special game now. Tap Big River to play!",locked:"Build all four animals here first. Then you can build a bridge!"};
  const items=()=>W().river.map(r=>({k:r[3]?r[2]+r[1]:r[1]+r[2],say:r[0],base:r[1],part:r[2],front:!!r[3],no:r.slice(4)}));
  const css=`.dis-river .dis-n small{font-size:.9em;opacity:1;margin-bottom:6px}.dir-s{display:inline-flex;align-items:center;justify-content:center;border:4px dashed #8a5a2b;border-radius:14px;min-width:2.7em;min-height:1.5em;color:#8a5a2b;box-sizing:border-box;vertical-align:middle}.dir-s.on{border:4px solid #2e2620;background:#e2b06a;color:#2e2620}.dir-b{display:inline-block;border:4px solid #2e2620;border-radius:14px;background:#e2b06a;padding:0 .35em;margin:0 .12em;vertical-align:middle;min-height:1.4em}`;
  const word=(q,on)=>{const s=`<span class="dir-s${on?" on":""}">${on?q.part:"?"}</span>`,b=`<span class="dir-b">${q.base}</span>`;return q.front?s+b:b+s;};
  let done=[];
  function panel(q,ui){if(!ui.S.prog)done=[];ui.note.innerHTML=`<small>${q.say}</small>${word(q)}`;ui.tray.innerHTML=Read.shuffle([q.part].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.part);}
  function right(q,ui){done[ui.S.prog-1]=q.k;ui.note.innerHTML=`<small>${q.say}</small>${word(q,true)}`;try{DinoSfx.play("thud");}catch(e){}return K.sayWord(q.k);}
  const wrong=(q,ui)=>{ui.S.splash=0;try{DinoSfx.play("splash");}catch(e){}};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"sahara",W,H,{t,cam:60,ground:H*.6,time:.3});
    const y=H*.7,x0=W*.2,x1=W*.8,n=DinoIsle.NEED,pw=(x1-x0)/n;
    // the river, its waves and the two banks
    const g=c.createLinearGradient(0,y,0,H);g.addColorStop(0,"#4fa9b8");g.addColorStop(1,"#256f86");c.fillStyle=g;c.fillRect(0,y+8,W,H-y);
    c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=4;c.lineCap="round";for(let i=0;i<14;i++){const x=(i*W*.137+t*24)%(W+80)-40,v=y+H*(.1+(i%4)*.055);c.beginPath();c.moveTo(x,v);c.quadraticCurveTo(x+18,v-7,x+38,v);c.stroke();}
    [[-20,x0],[x1,W+20]].forEach((b,i)=>{c.fillStyle="#8a6a3c";c.strokeStyle="#2e2620";c.lineWidth=4;c.beginPath();c.moveTo(b[0],y);c.lineTo(b[1],y);c.lineTo(b[1]+(i?26:26),H+10);c.lineTo(b[0]-(i?26:0),H+10);c.closePath();c.fill();c.stroke();c.fillStyle="#c9a45c";c.fillRect(b[0],y-3,b[1]-b[0],12);});
    // ropes and planks: each plank that is down has its word on it
    c.strokeStyle="#5b3a1a";c.lineWidth=6;c.beginPath();c.moveTo(x0,y+4);c.lineTo(x1,y+4);c.stroke();
    const fs=Math.min(H*.075,pw*.17);c.textAlign="center";c.textBaseline="middle";
    for(let i=0;i<n;i++){const x=x0+pw*i+3,now=i===S.prog-1&&S.won>=0,on=i<S.prog,drop=now?Math.max(0,1-S.won/.4):0;if(!on){c.setLineDash([10,9]);c.strokeStyle="rgba(46,38,32,.45)";c.lineWidth=4;c.strokeRect(x+4,y-3,pw-14,H*.1);c.setLineDash([]);continue;}
      const v=y-3-drop*drop*H*.5;c.fillStyle="#e2b06a";c.strokeStyle="#2e2620";c.lineWidth=4;c.fillRect(x,v,pw-6,H*.1);c.strokeRect(x,v,pw-6,H*.1);if(done[i]){c.fillStyle="#2e2620";c.font=`900 ${Math.round(Math.min(fs,(pw-16)/done[i].length*1.7))}px ui-rounded,system-ui,sans-serif`;c.fillText(done[i],x+pw/2-3,v+H*.052);}}
    // the one who crosses: on the bank, then a plank further each time, and off to the other side
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.34,W*.3/asp),spot=k=>k<=0?x0*.42:k>=n?W-x0*.3:x0+pw*(k-.5);
    const k=S.won>=0?S.prog:S.prog,to=spot(S.won>=0&&S.won<.6?k-1:k);if(S.at==null||S.lap!==S.who){S.at=spot(S.prog);S.lap=S.who;}
    const gone=to-S.at,step=Math.sign(gone)*Math.min(Math.abs(gone),W*.24*dt);S.at+=step;
    try{DinoArt.draw(c,S.who,{x:S.at,y:y-2,h,t,pose:Math.abs(gone)>2?"walk":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
    if(S.splash!=null){S.splash+=dt;const u=S.splash/.8;if(u>=1)S.splash=null;else{const x=x0+pw*(S.prog+.5);c.save();c.globalAlpha=1-u;c.translate(x,y+H*.12+u*H*.08);c.rotate(.2+u*.3);c.fillStyle="#b98a4c";c.fillRect(-pw*.3,-9,pw*.6,18);c.restore();c.strokeStyle=`rgba(255,255,255,${1-u})`;c.lineWidth=5;c.beginPath();c.ellipse(x,y+H*.13,pw*.3*(.4+u),H*.05*(.4+u),0,0,6.3);c.stroke();}}
  }
  DinoIsle.add({id:"river",site:"sahara",title:"Bridge Builder",icon:"\u{1F309}",sub:"Build a word",order:2,lines,items,css,panel,right,wrong,draw,who:["spino","niger","ouran"],hear:q=>K.say(q.say),
    voice:()=>[].concat(...items().map(q=>[q.k,q.say]))});
})();
