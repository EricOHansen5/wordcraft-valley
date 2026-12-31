/* ================================================================
   DINO SORT: Mud Sort, the special game of Mud Pond (DinoIsle)
   Is the word a thing (a noun), an action (a verb) or a describing word (an adjective)? Each right one makes a mud bubble grow and
   pop, and a frog jumps out.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Is it a thing, an action, or a describing word? Sort the words!",open:"Mud Pond has a special game now. Tap Mud Pond to play!",locked:"Build all four animals here first. Then you can sort in the mud!"};
  const KIND={thing:["You can see it or touch it, so it is a thing.","a house, a cat"],action:["You can do it, so it is an action.","to sit, to read"],describing:["It tells what something is like, so it is a describing word.","big, blue"]};
  const items=()=>W().sort.map(r=>({k:r[0],a:r[1],rec:r[0]}));
  const css=`.dso{font-size:1.45em;line-height:1.15}.dis-sort .dis-c small{display:block;font-size:20px;line-height:1.25;font-weight:700;opacity:.8}.dis-sort .dis-c{min-width:170px}.dis-sort [data-v="thing"]{background:#d3e9fb}.dis-sort [data-v="action"]{background:#ffe0b8}.dis-sort [data-v="describing"]{background:#e6d8f7}`;
  function panel(q,ui){ui.note.innerHTML=`<div class="dso">${q.k}</div>`;ui.tray.innerHTML=Object.keys(KIND).map(v=>DinoIsle.card(v,`${v}<small>${KIND[v][1]}</small>`)).join("");ui.ans(q.a);}
  const right=(q,ui)=>{ui.later(650,()=>Sound.sfx.pop());return K.sayWord(q.k).then(()=>K.say(KIND[q.a][0]));};
  const frog=(c,x,y,s,t)=>{c.save();c.translate(x,y);c.strokeStyle="#2e2620";c.lineWidth=4;c.fillStyle="#6fb35a";[-1,1].forEach(d=>{c.beginPath();c.ellipse(d*s*.62,-s*.2,s*.34,s*.24,d*.5,0,6.3);c.fill();c.stroke();});c.beginPath();c.ellipse(0,-s*.42,s*.66,s*.46,0,0,6.3);c.fill();c.stroke();
    [-1,1].forEach(d=>{c.fillStyle="#6fb35a";c.beginPath();c.arc(d*s*.34,-s*.86,s*.22,0,6.3);c.fill();c.stroke();if(t%3.4<.13)return;c.fillStyle="#fff";c.beginPath();c.arc(d*s*.34,-s*.88,s*.13,0,6.3);c.fill();c.fillStyle="#2e2620";c.beginPath();c.arc(d*s*.32,-s*.88,s*.07,0,6.3);c.fill();});c.beginPath();c.arc(0,-s*.5,s*.32,.35,2.8);c.stroke();c.restore();};
  function draw(c,dt,t,W,H,S){
    DinoScene.world(c,"pond",W,H,{t,cam:100,ground:H*.72,time:.3});
    const x=W*.62,y=H*.87,rw=W*.33,rh=H*.1;c.fillStyle="#5d3a2a";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.ellipse(x,y,rw,rh,0,0,6.3);c.fill();c.stroke();c.strokeStyle="rgba(255,230,200,.3)";c.lineWidth=4;c.beginPath();c.ellipse(x-rw*.3,y-rh*.25,rw*.4,rh*.3,-.04,3.4,5.6);c.stroke();
    const z=Math.min(W*.055,H*.095);
    for(let i=0;i<3;i++){const bx=x+(i-1)*rw*.6,by=y+(i===1?rh*.3:0),now=i===S.prog-1&&S.won>=0,on=i<S.prog;
      if(!on||(now&&S.won<.7)){const g=now?K.lerp(.55,1.25,S.won/.7):.45+.08*Math.sin(t*1.8+i*2);c.fillStyle="#7b4f3a";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.arc(bx,by,z*g*1.2,3.14,6.283);c.closePath();c.fill();c.stroke();c.strokeStyle="rgba(255,235,210,.6)";c.lineWidth=5;c.beginPath();c.arc(bx,by,z*g*.8,3.7,4.5);c.stroke();continue;}
      const u=now?S.won-.7:9,j=u<.7?Math.sin(u/.7*3.14)*H*.24:Math.max(0,Math.sin(t*1.1+i*2.1)-.93)*H*.5;if(u<.6)for(let k=0;k<8;k++){const a=3.3+k*.38;c.fillStyle="#7b4f3a";c.beginPath();c.arc(bx+Math.cos(a)*u*W*.16,by+Math.sin(a)*u*H*.4+u*u*H*.3,9*(1-u),0,6.3);c.fill();}frog(c,bx,by-j,z,t+i);}
    let asp=2;try{asp=DinoArt.aspect(S.who)||2;}catch(e){}const h=Math.min(H*.42,W*.28/asp);
    try{DinoArt.draw(c,S.who,{x:W*.16+(S.bad>=0&&S.bad<.5?Math.sin(S.bad*45)*5:0),y:H*.9,h,t,pose:S.won>=0?"power":"idle",dir:1,paint:(DinoS().dinos[S.who]||{}).paint});}catch(e){}
  }
  DinoIsle.add({id:"sort",site:"pond",title:"Mud Sort",icon:"\u{1F438}",sub:"Things, actions, describing",order:13,lines,items,css,panel,right,draw,help:q=>KIND[q.a][0],hear:q=>K.sayWord(q.k),voice:()=>Object.keys(KIND).map(k=>KIND[k][0]).concat(items().map(q=>q.k))});
})();
