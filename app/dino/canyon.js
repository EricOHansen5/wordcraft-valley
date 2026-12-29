/* ================================================================
   DINO CANYON: Sound Twins, the special game of Ghost Ranch (DinoIsle)
   Night in the red canyons. A sentence has a gap, and over two caves hang two words that sound the same: sea and see. Hearing the
   word cannot help, so he has to know which spelling means what. The right cave lights up and the little dinosaur runs in. In the
   wrong one sits a friendly ghost.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"These two words sound the same! Read the sentence. Then pick the cave with the right word.",open:"Ghost Ranch has a special game now. Tap Ghost Ranch to play!",locked:"Build all four animals here first. Then you can go into the canyon!"};
  const full=q=>q.s.replace("___",q.a),items=()=>W().ghost.map(r=>({k:r[1]+"/"+r[2],s:r[0],a:r[1],no:r[2],rec:r[1]}));
  const css=`.dig{position:absolute;transform:translate(-50%,-50%);border:4px solid #2e2620;border-radius:16px;background:#ffe2a0;color:#2e2620;min-width:120px;min-height:70px;padding:4px 18px 6px;font:900 clamp(30px,4.6vw,46px)/1.1 ui-rounded,system-ui,sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.4);touch-action:manipulation}.dig.off{opacity:.4}.dig.bad{animation:none;background:#d9d4f2}
.dis-ghost .dis-t{display:none}`;
  const AT=[.27,.73];
  function panel(q,ui){ui.note.innerHTML=DinoIsle.gap(q.s);ui.over.innerHTML=Read.shuffle([q.a,q.no]).map((v,i)=>`<button class="dig" data-v="${v}" style="left:${AT[i]*100}%;top:22%">${v}</button>`).join("");ui.ans(q.a);ui.S.to=-1;ui.S.boo=-1;}
  const side=(ui,e)=>ui.buttons().indexOf(e);
  function right(q,ui,e){ui.S.to=side(ui,e);ui.S.boo=-1;ui.note.innerHTML=DinoIsle.gap(q.s,q.a);return K.say(full(q));}
  const wrong=(q,ui,e)=>{ui.S.boo=side(ui,e);ui.S.boot=0;};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"ghost",W,H,{t,cam:80,ground:H*.86,time:.92});
    const gy=H*.86,cw=Math.min(W*.17,H*.3),ch=H*.4,arch=(x,y,w,h)=>{c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w,y-h*.45);c.bezierCurveTo(x-w,y-h*1.1,x+w,y-h*1.1,x+w,y-h*.45);c.lineTo(x+w,y);c.closePath();};
    // the red rock with its two caves
    c.fillStyle="#7a3b2c";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.moveTo(-10,gy);c.lineTo(-10,H*.2);[[.08,.13],[.2,.1],[.36,.12],[.44,.3],[.56,.3],[.64,.12],[.8,.1],[.92,.13],[1.02,.2]].forEach(p=>c.lineTo(p[0]*W,p[1]*H));c.lineTo(W+10,gy);c.closePath();c.fill();c.stroke();
    c.lineWidth=9;c.globalAlpha=.5;["#a85a40","#5f2c22","#a85a40"].forEach((k,i)=>{c.strokeStyle=k;c.beginPath();const y=H*(.42+i*.13);c.moveTo(0,y);c.bezierCurveTo(W*.3,y-14,W*.6,y+14,W,y);c.stroke();});c.globalAlpha=1;
    AT.forEach((a,i)=>{const x=a*W,lit=S.won>=0&&S.to===i;arch(x,gy,cw,ch);c.fillStyle=lit?"#ffd873":"#180f14";c.fill();c.strokeStyle="#2e2620";c.lineWidth=6;c.stroke();
      if(S.boo===i&&S.boot!=null){S.boot+=dt;const u=S.boot;if(u>1.6)S.boo=-1;else{const s=cw*.62*Math.min(1,u*5),y=gy-ch*.42-Math.sin(u*4)*8;c.save();c.globalAlpha=Math.min(1,(1.6-u)*3)*.95;c.fillStyle="#f4f1ff";c.beginPath();c.arc(x,y,s,3.14,0);c.lineTo(x+s,y+s);for(let j=0;j<4;j++)c.quadraticCurveTo(x+s-s*(j+.25)*.5,y+s*1.35,x+s-s*(j+1)*.5,y+s);c.closePath();c.fill();c.fillStyle="#2e2620";[-.35,.35].forEach(d=>{c.beginPath();c.arc(x+d*s,y,s*.13,0,6.3);c.fill();});c.beginPath();c.arc(x,y+s*.32,s*.2,0,3.14);c.fill();c.restore();}}});
    // three lanterns, one lit for each right word
    for(let i=0;i<DinoIsle.NEED;i++){const x=W*.5+(i-1)*Math.min(58,W*.06),y=H*.44,on=i<S.prog;c.strokeStyle="#2e2620";c.lineWidth=3;if(on){const g=c.createRadialGradient(x,y,2,x,y,44);g.addColorStop(0,"rgba(255,224,130,.75)");g.addColorStop(1,"rgba(255,224,130,0)");c.fillStyle=g;c.fillRect(x-44,y-44,88,88);}c.fillStyle=on?"#ffd23f":"#6b6470";c.beginPath();c.ellipse(x,y,14,18,0,0,6.3);c.fill();c.stroke();c.fillStyle="#2e2620";c.fillRect(x-9,y-24,18,7);c.fillRect(x-9,y+16,18,6);}
    // the little one waits in the middle and runs into the lit cave
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.24,W*.2/asp),x0=W*.5,go=S.to>=0?K.clamp((S.won-.3)/1.3,0,1):0,x=K.lerp(x0,S.to>=0?AT[S.to]*W:x0,go),z=1-.45*go;
    if(go<1)try{DinoArt.draw(c,S.who,{x:x+(S.bad>=0&&S.bad<.5?Math.sin(S.bad*45)*5:0),y:gy+H*.07-go*H*.06,h:h*z,t,pose:go>0?"walk":"idle",dir:S.to===0?-1:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"ghost",site:"ghost",title:"Sound Twins",icon:"\u{1F47B}",sub:"Same sound, two words",order:4,lines,items,css,panel,right,wrong,draw,who:["coelo","drepa"],hear:q=>K.sayWord(q.a),help:q=>full(q),
    voice:()=>items().map(full).concat(items().map(q=>q.a))});
})();
