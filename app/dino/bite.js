/* ================================================================
   DINO BITE: Shark Bite, the special game of Shark Cove (DinoIsle)
   A shark bit two or three letters out of a word: r__n. He hears the word (and sees its picture where there is one) and picks the
   letters that belong there: ai, ay or ea. For each word that is whole again a little fish swims out of its hiding place.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"The shark bit some letters off! Listen to the word. Then put the right letters back.",open:"Shark Cove has a special game now. Tap Shark Cove to play!",locked:"Build all four animals here first. Then you can fix the words!"};
  const items=()=>W().bite.map(r=>({k:r[0]+r[1]+r[2],a:r[0],m:r[1],b:r[2],no:r.slice(3),rec:r[0]+r[1]+r[2]}));
  const css=`.dbi{display:flex;align-items:center;justify-content:center;gap:18px;font-size:1.5em;line-height:1.15}.dbi .dbi-p{width:92px;height:92px;flex:none}.dbi .dbi-p svg,.dbi .dbi-p img{width:100%;height:100%}.dbi u{min-width:1.5em;text-align:center;border-bottom-style:dashed}.dbi u.on{border-bottom-style:solid}`;
  const pic=w=>{try{return WORD_ART[w]&&!TRICKY_SET.has(w)?drawWord(w,1):"";}catch(e){return"";}};
  const face=(q,on)=>{const p=pic(q.k);return`<div class="dbi">${p?`<span class="dbi-p">${p}</span>`:""}<span>${q.a}<u class="${on?"on":""}">${on?q.m:"&nbsp;"}</u>${q.b}</span></div>`;};
  function panel(q,ui){ui.note.innerHTML=face(q);ui.tray.innerHTML=Read.shuffle([q.m].concat(q.no)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.m);ui.S.chomp=-1;if(DinoS().tut.is_bite)K.sayWord(q.k);}
  const right=(q,ui)=>{ui.note.innerHTML=face(q,true);return K.sayWord(q.k);},wrong=(q,ui)=>{ui.S.chomp=0;try{DinoSfx.play("munch");}catch(e){}};
  const fish=(c,x,y,s,col,d,t)=>{c.save();c.translate(x,y);c.scale(d,1);c.fillStyle=col;c.strokeStyle="#2e2620";c.lineWidth=3.5;const w=Math.sin(t*9)*s*.12;c.beginPath();c.moveTo(-s*.5,0);c.lineTo(-s*.95,-s*.34+w);c.lineTo(-s*.95,s*.34+w);c.closePath();c.fill();c.stroke();c.beginPath();c.ellipse(0,0,s*.62,s*.38,0,0,6.3);c.fill();c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(s*.3,-s*.08,s*.12,0,6.3);c.fill();c.fillStyle="#2e2620";c.beginPath();c.arc(s*.33,-s*.08,s*.06,0,6.3);c.fill();c.restore();};
  const COL=["#ff8f4a","#ffd23f","#ff6f91"];
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"ohio",W,H,{t,cam:140+t*5,ground:H*.9,time:.3});
    // the shark goes up and down on the left; a wrong piece makes it snap at the water
    if(S.chomp>=0){S.chomp+=dt;if(S.chomp>.9)S.chomp=-1;}
    let asp=2.4;try{asp=DinoArt.aspect("clado")||2.4;}catch(e){}const h=Math.min(H*.42,W*.46/asp),dash=S.chomp>=0?Math.sin(S.chomp/.9*3.14)*W*.07:0,back=S.won>=0?Math.min(1,S.won)*W*.05:0;
    try{DinoArt.draw(c,"clado",{x:W*.3+dash-back,y:H*.68+Math.sin(t*1.1)*H*.02,h,t,pose:S.chomp>=0?"eat":"idle",dir:1,paint:(DinoS().dinos.clado||{}).paint});}catch(e){}
    // the rocks where three little fish hide; one comes out for each word
    const z=Math.min(W*.05,H*.075);for(let i=0;i<3;i++){const x=W*(.6+i*.145),y=H*.9,w=Math.min(W*.062,H*.12);
      c.fillStyle="#5d6b78";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.moveTo(x-w,y+8);c.quadraticCurveTo(x-w*1.05,y-w*1.6,x,y-w*1.75);c.quadraticCurveTo(x+w*1.05,y-w*1.6,x+w,y+8);c.closePath();c.fill();c.stroke();c.fillStyle="#18222b";c.beginPath();c.ellipse(x,y-w*.55,w*.58,w*.62,0,0,6.3);c.fill();c.stroke();
      const now=i===S.prog-1&&S.won>=0,free=i<S.prog;if(!free){c.fillStyle="#fff";[-.2,.2].forEach(d=>{if((t+i)%3.6<.14)return;c.beginPath();c.arc(x+d*w,y-w*.6,w*.13,0,6.3);c.fill();});c.fillStyle="#2e2620";[-.2,.2].forEach(d=>{c.beginPath();c.arc(x+d*w-w*.03,y-w*.6,w*.06,0,6.3);c.fill();});continue;}
      const u=now?K.clamp(S.won/1,0,1):1;fish(c,x+Math.sin(t*.9+i*2)*W*.03*u,K.lerp(y-w*.6,H*(.3+.09*(i%2)),K.ease.out(u))+Math.sin(t*2+i)*5,z*(.6+.4*u),COL[i],Math.cos(t*.9+i*2)>=0?1:-1,t+i);}
  }
  DinoIsle.add({id:"bite",site:"ohio",title:"Shark Bite",icon:"\u{1F988}",sub:"Put the letters back",order:6,lines,items,css,panel,right,wrong,draw,who:["clado"],hear:q=>K.sayWord(q.k),voice:()=>items().map(q=>q.k)});
})();
