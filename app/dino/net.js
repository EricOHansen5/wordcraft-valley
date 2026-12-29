/* ================================================================
   DINO NET: Bug Catcher, the special game of the Bug Forest (DinoIsle)
   A sentence has a gap ("I see two red ___."). Three giant dragonflies fly about, each with a form of the word on its tag: foxes,
   foxs, fox. He catches the one that is right. They fly slowly, and slower still after a miss. Three in the jar and he finds
   something in the forest.
   ================================================================ */
(()=>{
  const K=DinoKit,W=()=>WCV.wordwork;
  const lines={hello:"Read the sentence. Then catch the bug with the right word!",open:"The Bug Forest has a special game now. Tap the Bug Forest to play!",locked:"Build all four animals here first. Then you can catch bugs!"};
  const full=q=>q.s.replace("___",q.a),items=()=>W().bugs.map(r=>({k:r[0].replace(/[^a-z]+/gi," ").trim().toLowerCase(),s:r[0],a:r[1],no:r.slice(2)}));
  const css=`.dib{position:absolute;left:0;top:0;border:4px solid #2e2620;border-radius:18px;background:#fffdf2;color:#2e2620;min-width:104px;min-height:62px;padding:4px 16px 6px;font:900 clamp(25px,3.7vw,36px)/1.1 ui-rounded,system-ui,sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.35);touch-action:manipulation;white-space:nowrap}.dib.off{opacity:0;transition:opacity .5s}.dib.bad{background:#ffd9cf}
.dis-bugs .dis-t{display:none}`;
  function panel(q,ui){
    ui.note.innerHTML=DinoIsle.gap(q.s);ui.over.innerHTML=Read.shuffle([q.a].concat(q.no)).map(v=>`<button class="dib" data-v="${v}">${v}</button>`).join("");ui.ans(q.a);
    ui.S.fly=ui.buttons().map((e,i)=>({e,i,ph:Math.random()*6.3,x:0,y:0,t:Math.random()*9}));ui.S.net=null;
  }
  function right(q,ui,e){ui.note.innerHTML=DinoIsle.gap(q.s,q.a);const f=ui.S.fly.find(x=>x.e===e);if(f){ui.S.net={f};ui.fx.burst(f.x,f.y,18,{size:9,speed:170,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});}return K.say(full(q));}
  function draw(c,dt,t,W,H,S,ui){
    DinoScene.world(c,"joggins",W,H,{t,cam:200,ground:H*.86,time:.3});let asp=2;try{asp=DinoArt.aspect("megan")||2;}catch(e){}
    const F=S.fly||[],h=Math.min(H*.2,W*.2/asp),slow=(S.miss?.5:1)*(K.calm()?0:1),jx=W-66,jy=H-22,B=F.map(f=>f.w||(f.w=f.e.offsetWidth||110));
    // the jar, with the ones he has caught
    c.fillStyle="rgba(230,246,250,.72)";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.moveTo(jx-40,jy-92);c.lineTo(jx-44,jy);c.lineTo(jx+44,jy);c.lineTo(jx+40,jy-92);c.closePath();c.fill();c.stroke();c.fillStyle="#8a5a2b";c.fillRect(jx-46,jy-106,92,16);c.strokeRect(jx-46,jy-106,92,16);
    const inJar=S.won>=0&&S.won<.9?S.prog-1:S.prog;for(let i=0;i<inJar;i++)try{DinoArt.draw(c,"megan",{x:jx+(i%2?8:-6),y:jy-6-i*28,h:Math.min(24,70/asp),t:t+i,pose:"idle",dir:i%2?1:-1});}catch(e){}
    F.forEach((f,i)=>{
      f.t+=dt*slow;const lane=W/3,cx=lane*(i+.5),r=Math.max(0,lane/2-B[i]/2-6);let x=cx+Math.sin(f.t*.7+f.ph)*Math.min(r,lane*.3),y=H*(.36+.1*(i%2))+Math.sin(f.t*1.1+f.ph*2)*H*.09,z=1;
      const got=S.net&&S.net.f===f;if(got){const u=K.clamp(S.won/.9,0,1);x=K.lerp(f.x0==null?(f.x0=f.x):f.x0,jx,u);y=K.lerp(f.y0==null?(f.y0=f.y):f.y0,jy-50,u)-Math.sin(u*3.14)*H*.12;z=1-.7*u;if(u>=1)return void(f.e.style.visibility="hidden");}
      else if(S.won>=0)y-=S.won*S.won*H*.5;
      const dir=Math.cos(f.t*.7+f.ph)>=0?1:-1;f.x=x;f.y=y;try{DinoArt.draw(c,"megan",{x,y:y+(f.e.classList.contains("bad")?Math.sin(t*40)*5:0),h:h*z,t:t+f.ph,pose:"walk",dir});}catch(e){}
      f.e.style.transform=`translate(${Math.round(K.clamp(x-B[i]/2,4,W-B[i]-4))}px,${Math.round(y-12)}px)`;if(got)f.e.style.opacity=1-z<.4?1:0;
      if(got&&S.won<.5){c.strokeStyle="#5b3a1a";c.lineWidth=8;c.lineCap="round";c.beginPath();c.moveTo(x+h*.9,y+h*.9);c.lineTo(x+h*2,y+h*2);c.stroke();c.fillStyle="rgba(255,255,255,.4)";c.strokeStyle="#2e2620";c.lineWidth=5;c.beginPath();c.arc(x,y-h*.4,h*1.1,0,6.3);c.fill();c.stroke();}
    });
  }
  DinoIsle.add({id:"bugs",site:"joggins",title:"Bug Catcher",icon:"\u{1F98B}",sub:"Catch the right word",order:3,lines,items,css,panel,right,draw,who:["megan"],hear:null,help:q=>full(q),
    voice:()=>items().map(full)});
})();
