/* ================================================================
   DINO GLIDE: ABC Glide, the special game of Feather Lake (DinoIsle)
   Four words hang on feathers. He taps them in ABC order, and each goes on the string. Later the words start with the same letter,
   so he has to look at the second one. A whole string lets the little four-winged dinosaur glide to the next tree.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork,AZ="abcdefghijklmnopqrstuvwxyz";
  const lines={hello:"Tap the words in ABC order!",open:"Feather Lake has a special game now. Tap Feather Lake to play!",locked:"Build all four animals here first. Then you can glide!",first:"Look at the first letter of each word. Which one comes first?",second:"They all start the same. Look at the second letter!"};
  // the ones with four different first letters come first; the others when he has done twelve
  const all=()=>W().abc.map(a=>({k:a.join(" "),w:a,same:a.every(x=>x[0]===a[0])})),items=()=>{const x=DinoIsle.sv("abc");return x.n*3+x.c<12?all().filter(q=>!q.same):all();};
  const css=`.dgl{display:flex;justify-content:center;gap:8px;font-size:.92em;flex-wrap:wrap}.dgl u{min-width:3.2em}.dgl-l{font:800 clamp(17px,2.55vw,25px)/1.2 ui-rounded,system-ui,sans-serif;letter-spacing:.24em;opacity:.8;margin-top:6px}.dgl-l b{background:#ffd23f;border-radius:6px;padding:0 .1em}
.dis-abc .dis-c{border-radius:60px 18px 60px 18px;background:#d8efe4;padding:6px 26px 8px}.dis-abc .dis-c.popped{visibility:hidden}`;
  function show(q,ui){const n=ui.S.put;ui.note.innerHTML=`<div class="dgl">${q.w.map((w,i)=>i<n?`<u class="on">${w}</u>`:"<u>&nbsp;</u>").join("")}</div><div class="dgl-l">${AZ}</div>`;}
  const mixed=a=>{for(let n=0;n<20;n++){const b=Read.shuffle(a.slice());if(b.some((x,i)=>x!==a[i]))return b;}return a.slice().reverse();};
  function panel(q,ui){ui.S.put=0;show(q,ui);ui.tray.innerHTML=mixed(q.w).map(v=>DinoIsle.card(v)).join("");ui.ans(q.w[0]);if(q.same&&!DinoS().tut.abc2&&DinoS().tut.is_abc){DinoS().tut.abc2=1;save();K.say(lines.second);}}
  function put(q,ui,e){e.classList.add("popped");e.removeAttribute("data-v");ui.S.put++;show(q,ui);}
  function step(q,ui,e){if(ui.S.put>=q.w.length-1)return false;put(q,ui,e);ui.ans(q.w[ui.S.put]);return true;}
  const right=(q,ui,e)=>{put(q,ui,e);return q.w.reduce((p,w)=>p.then(()=>K.sayWord(w)),Promise.resolve());};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"china",W,H,{t,cam:100,ground:H*.93,time:.3});
    // four tall trees, each branch a little lower than the last, and the glider
    const X=i=>W*(.13+i*.247),Y=i=>H*(.4+i*.085),br=Math.min(W*.075,80);
    for(let i=0;i<4;i++){const x=X(i),y=Y(i);c.strokeStyle="#2e2620";c.lineWidth=5;c.fillStyle="#7d5a3a";c.beginPath();c.moveTo(x+br*.62,H*.97);c.lineTo(x+br*.72,H*.16);c.lineTo(x+br*1.02,H*.16);c.lineTo(x+br*1.2,H*.97);c.closePath();c.fill();c.stroke();
      c.lineCap="round";c.strokeStyle="#2e2620";c.lineWidth=20;c.beginPath();c.moveTo(x+br*.7,y+8);c.lineTo(x-br*.75,y+4);c.stroke();c.strokeStyle="#7d5a3a";c.lineWidth=11;c.stroke();
      c.fillStyle="#5f9a55";c.strokeStyle="#2e2620";c.lineWidth=4;[[.2,.13,1],[1.35,.15,.95],[.85,.08,1.15]].forEach(p=>{c.beginPath();c.ellipse(x+br*p[0],H*p[1],br*.8*p[2],H*.075*p[2],0,0,6.3);c.fill();c.stroke();});}
    let asp=2;try{asp=DinoArt.aspect("micro")||2;}catch(e){}const h=Math.min(H*.17,W*.19/asp),fly=S.won>=0?K.clamp((S.won-.2)/1.5,0,1):1,a=S.won>=0?S.prog-1:S.prog,b=S.prog,u=K.ease.out(fly),x=K.lerp(X(a),X(b),u),y=K.lerp(Y(a),Y(b),u)-Math.sin(fly*3.14)*H*.05,air=S.won>=0&&fly>0&&fly<1;
    try{DinoArt.draw(c,"micro",{x:x-br*.15+(S.bad>=0&&S.bad<.5?Math.sin(S.bad*45)*5:0),y,h,t,pose:air?"jump":"idle",dir:1,paint:(DinoS().dinos.micro||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"abc",site:"china",title:"ABC Glide",icon:"\u{1F524}",sub:"Words in ABC order",order:7,lines,items,all,css,panel,step,right,draw,who:["micro"],hear:null,help:q=>q.same?lines.second:lines.first,voice:()=>[lines.first,lines.second].concat(...W().abc)});
})();
