/* ================================================================
   DINO MARK: Flag Run, the special game of Red Sands (DinoIsle)
   A sentence has lost its end mark. Does it tell, ask or shout? He picks the period, the question mark or the exclamation point,
   the mark goes up on a flag in the sand, and the dinosaur runs to it.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"The end marks blew away! Does it tell, ask or shout? Pick the right mark.",open:"Red Sands has a special game now. Tap Red Sands to play!",locked:"Build all four animals here first. Then you can run to the flags!"};
  const KIND={".":["tells","It just tells you something. It ends with a period."],"?":["asks","It asks you something. It ends with a question mark."],"!":["shouts","You say it with a big voice! It ends with an exclamation point."]};
  const items=()=>W().mark.map(r=>({k:r[0],a:r[1]}));
  const css=`.dmk u{min-width:.9em;text-align:center}.dis-mark .dis-c{min-width:130px;font-size:clamp(44px,6.4vw,62px);line-height:.95}.dis-mark .dis-c small{display:block;font-size:20px;line-height:1.2;font-weight:800}`;
  const face=(q,on)=>`<div class="dmk">${q.k}<u${on?' class="on"':""}>${on?q.a:"&nbsp;"}</u></div>`;
  function panel(q,ui){ui.note.innerHTML=face(q);ui.tray.innerHTML=[".","?","!"].map(v=>DinoIsle.card(v,`${v}<small>${KIND[v][0]}</small>`)).join("");ui.ans(q.a);ui.S.flags=ui.S.prog?(ui.S.flags||[]):[];}
  const right=(q,ui)=>{ui.note.innerHTML=face(q,true);(ui.S.flags=ui.S.flags||[])[ui.S.prog-1]=q.a;return K.say(q.k+q.a);};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"gobi",W,H,{t,cam:60,ground:H*.76,time:.36});
    const y=H*.9,X=k=>W*(.12+k*.22),F=S.flags||[],fh=H*.52,fw=Math.min(W*.1,fh*.45);
    for(let i=1;i<=3;i++){const x=X(i)+W*.06,on=i<=S.prog,u=i===S.prog&&S.won>=0?K.ease.out(K.clamp(S.won/.7,0,1)):on?1:0;c.lineCap="round";c.strokeStyle="#2e2620";c.lineWidth=13;c.beginPath();c.moveTo(x,y-6);c.lineTo(x,y-fh);c.stroke();c.strokeStyle="#c9a06a";c.lineWidth=6;c.stroke();
      if(!u)continue;const top=K.lerp(y-fh*.45,y-fh+4,u),v=k=>Math.sin(t*4+k*3+i)*5*k;c.fillStyle={".":"#8fd0ff","?":"#ffd23f","!":"#ff8f6b"}[F[i-1]]||"#ffd23f";c.strokeStyle="#2e2620";c.lineWidth=4.5;c.lineJoin="round";c.beginPath();c.moveTo(x,top);c.quadraticCurveTo(x+fw*.6,top+v(.6)-5,x+fw*1.2,top+v(1));c.lineTo(x+fw*1.2,top+fw+v(1));c.quadraticCurveTo(x+fw*.6,top+fw+v(.6)-5,x,top+fw);c.closePath();c.fill();c.stroke();
      c.fillStyle="#2e2620";c.font=`900 ${Math.round(fw*.9)}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.textBaseline="alphabetic";c.fillText(F[i-1]||"",x+fw*.6,top+fw*.82+v(.6)*.6);}
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.4,W*.23/asp),to=X(S.prog);if(S.mx==null||S.lap!==S.who||(!S.prog&&S.won<0)){S.mx=X(S.prog);S.lap=S.who;}const d=to-S.mx;S.mx+=Math.sign(d)*Math.min(Math.abs(d),W*.24*dt);
    if(Math.abs(d)>4){c.fillStyle="rgba(240,205,150,.8)";for(let i=0;i<4;i++){const p=(t*2+i*.25)%1;c.beginPath();c.arc(S.mx-h*asp*.4-p*50,y-4-p*16,(1-p)*11,0,6.3);c.fill();}}
    try{DinoArt.draw(c,S.who,{x:S.mx,y,h,t,pose:Math.abs(d)>2?"run":S.won>=0?"power":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"mark",site:"gobi",title:"Flag Run",icon:"\u{1F6A9}",sub:"Tell, ask or shout?",order:11,lines,items,css,panel,right,draw,help:q=>KIND[q.a][1],hear:q=>K.say(q.k+q.a),voice:()=>Object.keys(KIND).map(k=>KIND[k][1]).concat(items().map(q=>q.k+q.a))});
})();
