/* ================================================================
   DINO GIANT: Giant Steps, the special game of Giant Land (DinoIsle)
   A giant wants to reach the tall tree across the swamp. A sign says "the opposite of hot" or "the same as big", and he picks the
   word. Each right one puts a stepping stone down, and the ground shakes under the giant's step. At the tree it eats.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Read the sign. Opposite, or the same? Then pick the right word!",open:"Giant Land has a special game now. Tap Giant Land to play!",locked:"Build all four animals here first. Then the giant can walk!"};
  const clue=q=>q.o?`the opposite of ${q.w}`:`the same as ${q.w}`,items=()=>W().mean.map(r=>({k:r[0]+":"+r[1],o:r[0]==="o",w:r[1],a:r[2],no:r.slice(3),rec:r[2]}));
  const css=`.dgi b{display:inline-block;border-radius:12px;padding:0 .3em}.dgi .o{background:#ffd0b8}.dgi .s{background:#cfeac0}.dgi em{font-style:normal;border-bottom:5px solid #2e2620}`;
  const face=(q,on)=>`<div class="dgi">the <b class="${q.o?"o":"s"}">${q.o?"opposite of":"same as"}</b> <em>${q.w}</em>${on?` is <span style="color:#2f7a2b">${q.a}</span>`:""}</div>`;
  function panel(q,ui){ui.note.innerHTML=face(q);ui.tray.innerHTML=Read.shuffle([q.a].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.a);}
  const right=(q,ui)=>{ui.note.innerHTML=face(q,true);ui.later(900,()=>{ui.S.quake=.6;try{DinoSfx.play("thud");}catch(e){}});return K.sayWord(q.w).then(()=>K.sayWord(q.a));};
  function draw(c,dt,t,W,H,S){
    S.quake=Math.max(0,(S.quake||0)-dt);c.save();if(S.quake&&!K.calm())c.translate(0,Math.sin(S.quake*60)*7*S.quake);
    DinoScene.world(c,"patag",W,H,{t,cam:90,ground:H*.74,time:.3});
    const y=H*.8,X=k=>W*(.19+k*.17);c.fillStyle="#5fa3a0";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.moveTo(W*.27,y-4);c.lineTo(W*.79,y-4);c.lineTo(W*.82,H+20);c.lineTo(W*.24,H+20);c.closePath();c.fill();c.stroke();
    c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=4;c.lineCap="round";for(let i=0;i<7;i++){const x=W*(.32+((i*.137+t*.012)%.42)),v=H*(.87+(i%3)*.04);c.beginPath();c.moveTo(x,v);c.quadraticCurveTo(x+16,v-6,x+34,v);c.stroke();}
    for(let i=1;i<=3;i++){const now=i===S.prog&&S.won>=0,on=i<=S.prog,x=X(i),w=W*.075,v=y+(now?Math.max(0,1-S.won/.4)*-H*.4:0);if(!on){c.setLineDash([10,9]);c.strokeStyle="rgba(46,38,32,.5)";c.lineWidth=4;c.beginPath();c.ellipse(x,y+6,w,H*.032,0,0,6.3);c.stroke();c.setLineDash([]);continue;}
      c.fillStyle="#8d8478";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.ellipse(x,v+16,w,H*.042,0,0,6.3);c.fill();c.stroke();c.fillStyle="#b9b0a2";c.beginPath();c.ellipse(x,v+4,w,H*.032,0,0,6.3);c.fill();c.stroke();}
    try{DinoScene.prop(c,"arau",{x:W*.91,y:y+4,h:H*.68,t});}catch(e){}
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.52,W*.44/asp);
    const to=X(S.won>=0&&S.won<.5?S.prog-1:S.prog);if(S.gx==null||S.lap!==S.who||(!S.prog&&S.won<0)){S.gx=X(S.prog);S.lap=S.who;}const d=to-S.gx;S.gx+=Math.sign(d)*Math.min(Math.abs(d),W*.22*dt);
    try{DinoArt.draw(c,S.who,{x:S.gx,y:y+6,h,t,pose:Math.abs(d)>2?"walk":S.prog>=3&&S.won>1?"eat":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
    c.restore();
  }
  DinoIsle.add({id:"mean",site:"patag",title:"Giant Steps",icon:"\u{1F995}",sub:"Opposite or the same",order:8,who:["argen","amarga"],lines,items,css,panel,right,draw,hear:q=>K.say(clue(q)),
    voice:()=>[].concat(...items().map(q=>[clue(q),q.w,q.a]))});
})();
