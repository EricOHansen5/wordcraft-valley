/* ================================================================
   DINO SPELL: Pearl Words, the special game of Strange Sea (DinoIsle)
   Words that do not follow the rules (said, because, friend) have to be learned by heart: look at the word, a wave covers it, then
   spell it letter by letter. A word he spelled right before is only said, not shown. Each word opens a shell with a pearl.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"These words do not follow the rules! Look, then spell the word when it hides.",open:"Strange Sea has a special game now. Tap Strange Sea to play!",locked:"Build all four animals here first. Then you can find the pearls!"};
  // the short ones first; the long ones when he has done twelve
  const all=()=>W().spell.map(w=>({k:w,rec:w})),items=()=>{const x=DinoIsle.sv("spell");return x.n*3+x.c<12?all().filter(q=>q.k.length<=4):all();};
  const css=`.dsp{display:flex;justify-content:center;gap:6px;font-size:1.3em;line-height:1.1}.dsp u{min-width:1.05em;text-align:center}.dsp u.see{color:#2b6f9c}
.dis-spell .dis-t{gap:9px}.dis-spell .dis-c{min-width:68px;padding:4px 8px 8px;background:#e2f3f8;border-radius:22px;font-size:clamp(30px,4.6vw,44px)}.dis-spell .dis-c.popped{visibility:hidden}`;
  const show=(q,ui,see)=>{const n=ui.S.put;ui.note.innerHTML=`<div class="dsp">${q.k.split("").map((l,i)=>i<n?`<u class="on">${l}</u>`:see?`<u class="see">${l}</u>`:"<u>&nbsp;</u>").join("")}</div>`;};
  // two letters that are not in the word come along (never a vowel, so no other word that sounds the same can be made)
  const extra=w=>Read.shuffle("bdfgklmnp".split("").filter(l=>w.indexOf(l)<0)).slice(0,2);
  function panel(q,ui){const S=ui.S,known=(DinoIsle.sv("spell").w[q.k]|0)>0;S.put=0;ui.ans(q.k[0]);show(q,ui,!known);
    ui.tray.innerHTML=Read.shuffle(q.k.split("").concat(extra(q.k))).map(v=>DinoIsle.card(v)).join("");if(DinoS().tut.is_spell)K.sayWord(q.k);
    if(!known)ui.later(3200,()=>{if(S.q===q&&S.won<0)show(q,ui);});}
  function put(q,ui,e){e.classList.add("popped");e.removeAttribute("data-v");ui.S.put++;show(q,ui);}
  const step=(q,ui,e)=>{if(ui.S.put>=q.k.length-1)return false;put(q,ui,e);ui.ans(q.k[ui.S.put]);return true;},right=(q,ui,e)=>{put(q,ui,e);return K.sayWord(q.k);};
  function shell(c,x,y,r,o){c.strokeStyle="#2e2620";c.lineWidth=5;c.lineJoin="round";const half=(d,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(-r,0);for(let i=0;i<=6;i++){const a=3.1416+i/6*3.1416,b=a+.262;c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.8*d);if(i<6)c.quadraticCurveTo(Math.cos(b)*r*1.17,Math.sin(b)*r*.94*d,Math.cos(a+.5236)*r,Math.sin(a+.5236)*r*.8*d);}c.closePath();c.fill();c.stroke();c.lineWidth=3;[-.5,0,.5].forEach(k=>{c.beginPath();c.moveTo(k*r*.3,0);c.lineTo(k*r*1.1,-r*.62*d);c.stroke();});c.lineWidth=5;};
    c.save();c.translate(x,y);if(o>0){c.fillStyle="#7a3f58";c.beginPath();c.ellipse(0,-r*.1,r*.95,r*.3*o+3,0,0,6.3);c.fill();}c.save();c.translate(0,-r*.42*o);c.scale(1,1-.25*o);half(1,"#f2a7b8");c.restore();
    if(o>0){const p=r*.3*o;c.fillStyle="#fffdf2";c.beginPath();c.arc(0,-r*.2,p,0,6.3);c.fill();c.lineWidth=4;c.stroke();c.fillStyle="rgba(180,205,235,.7)";c.beginPath();c.arc(p*.2,-r*.2+p*.2,p*.55,0,6.3);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(-p*.3,-r*.2-p*.35,p*.25,0,6.3);c.fill();}half(-.45,"#e58aa2");c.restore();}
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"burgess",W,H,{t,cam:100+t*4,ground:H*.84,time:.3});
    const r=Math.min(W*.07,H*.13);for(let i=0;i<3;i++){const now=i===S.prog-1&&S.won>=0,o=i<S.prog?(now?K.ease.back(K.clamp(S.won/.6,0,1)):1):0;shell(c,W*(.52+i*.18),H*(.92-(i===1?.03:0)),r,Math.max(0,o));}
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.36,W*.36/asp),swim=S.who==="anoma"||S.who==="opab";
    try{DinoArt.draw(c,S.who,{x:W*.23+(S.bad>=0&&S.bad<.5?Math.sin(S.bad*45)*5:0),y:swim?H*.62+Math.sin(t*1.2)*H*.025:H*.92,h,t,pose:S.won>=0?"power":swim?"walk":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"spell",site:"burgess",title:"Pearl Words",icon:"\u{1F990}",sub:"Look, then spell it",order:14,lines,items,all,css,panel,step,right,draw,hear:q=>K.sayWord(q.k),voice:()=>W().spell.slice()});
})();
