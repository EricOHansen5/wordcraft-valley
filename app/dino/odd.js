/* ================================================================
   DINO ODD: Odd Rock Out, the special game of Rock Ridge (DinoIsle)
   Four rocks with a word on each. Three words go together, and he taps the one that does not. For each right one the dinosaur
   breaks a boulder that blocks the path.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Three words go together. Tap the one that does not belong!",open:"Rock Ridge has a special game now. Tap Rock Ridge to play!",locked:"Build all four animals here first. Then you can break the rocks!",think:"What are the other three? Find the word that is not like them."};
  const items=()=>W().odd.map(r=>({k:r[3]+":"+r.slice(0,3).join(" "),w:r.slice(0,3),a:r[3],rec:r[3]}));
  const css=`.dis-odd .dis-c{border-radius:34px 26px 30px 20px;background:#d9cbb8;padding:8px 24px 10px}.dis-odd .dis-c.out{background:#cfeac0;transform:translateY(-8px)}`;
  function panel(q,ui){ui.note.innerHTML="Which one does not belong?";ui.tray.innerHTML=Read.shuffle(q.w.concat(q.a)).map(v=>DinoIsle.card(v)).join("");ui.ans(q.a);}
  const right=(q,ui,e)=>{e.classList.add("out");ui.S.boom=0;ui.later(450,()=>{try{DinoSfx.play("thud");}catch(e){}});return K.sayWord(q.a);};
  const rock=(c,x,y,r,k)=>{c.save();c.translate(x,y);c.fillStyle=["#a9825f","#96705a","#b58e68"][k];c.strokeStyle="#2e2620";c.lineWidth=5;c.lineJoin="round";c.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283+k,q=r*(.88+.14*Math.sin(i*2.7+k*2));c[i?"lineTo":"moveTo"](Math.cos(a)*q,Math.sin(a)*q*.92);}c.closePath();c.fill();c.stroke();c.strokeStyle="rgba(46,38,32,.35)";c.lineWidth=4;c.beginPath();c.moveTo(-r*.4,-r*.35);c.lineTo(-r*.05,-r*.1);c.lineTo(-r*.2,r*.25);c.stroke();c.restore();};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"morrison",W,H,{t,cam:80,ground:H*.74,time:.3});
    const y=H*.88,r=Math.min(H*.17,W*.085),X=i=>W*(.5+i*.17);let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}
    const h=Math.min(H*.55,W*.4/asp),lunge=S.won>=0&&S.won<.9?Math.sin(S.won/.9*3.14)*W*.09:0,out=S.prog>=3&&S.won>1.1?(S.won-1.1)*W*.3:0,home=W*(.2+.05*Math.max(0,S.won>=0?S.prog-1:S.prog));
    for(let i=2;i>=0;i--){const now=i===S.prog-1&&S.won>=0;if(i<S.prog&&!now)continue;if(!now||S.won<.45){rock(c,X(i)+(now&&S.won>.3?Math.sin(S.won*70)*5:0),y-r*.75,r,i);continue;}
      const u=S.won-.45;if(u>1.3)continue;c.globalAlpha=K.clamp(1.5-u*1.2,0,1);for(let j=0;j<7;j++){const a=-.3-j*.42;rock(c,X(i)+Math.cos(a)*u*W*.2,Math.min(y-r*.2,y-r*.75+Math.sin(a)*u*H*.8+u*u*H*.9),r*(.24+.05*(j%3)),i);}c.globalAlpha=1;}
    try{DinoArt.draw(c,S.who,{x:home+lunge+out,y,h,t,pose:out?"walk":lunge?"power":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"odd",site:"morrison",title:"Odd Rock Out",icon:"\u{26F0}\u{FE0F}",sub:"Which does not belong?",order:10,lines,items,css,panel,right,draw,help:()=>lines.think,hear:null,voice:()=>[lines.think].concat(items().map(q=>q.a))});
})();
