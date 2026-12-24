/* ================================================================
   DINO MAP: the first screen of Dino Island, and the styles of all of them
   A big picture map: the dig sites on their own land, a path between them, his finished dinosaurs standing on
   theirs. A site opens when two dinosaurs of the one before are built. A tap on a site opens its four digs; a tap on a
   dinosaur goes where it is up to: dig, lab, or (built) a run. The buddy's arrow shows the next thing to do.
   ================================================================ */
const DinoMap=(()=>{
  const K=DinoKit,S=()=>DinoS().dinos;
  const css=`
#ovDino{z-index:45;padding:0;background:#1d3b36;flex-direction:column;align-items:stretch;justify-content:flex-start;backdrop-filter:none;-webkit-backdrop-filter:none;user-select:none;-webkit-user-select:none}
#ovDinoAsk{z-index:50}.dnsheet{max-width:760px;text-align:center}.dnsheet .wp{font-size:22px;font-weight:800}.dnart svg,.dnart img{max-width:220px;max-height:150px;width:auto;height:auto}
.dnbar{display:flex;align-items:center;gap:10px;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));color:#fff;flex:none;z-index:3}
.dnbar .dntitle{flex:1;text-align:center;font-size:22px;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.35)}
.dnbar .hpill{color:#2e2620}.dnback{min-width:56px;min-height:52px;font-size:24px}
.dnbody{position:relative;flex:1;min-height:0;overflow:hidden}.dnbody canvas.dnfill{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnbtn{border:3px solid #2e2620;border-radius:20px;background:#fffaf0;color:#2e2620;font-weight:900;font-size:22px;min-height:60px;min-width:60px;padding:8px 18px;box-shadow:0 5px 0 rgba(0,0,0,.35);touch-action:manipulation}
.dnbtn:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.35)}.dnbtn.go{background:#ffc53d}
.dnmapfoot{position:absolute;left:0;right:0;bottom:0;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;padding:10px 12px max(14px,env(safe-area-inset-bottom));z-index:2}
.dncards{position:absolute;inset:0;z-index:3;background:rgba(16,30,28,.62);display:flex;align-items:center;justify-content:center;padding:12px}
.dncards .in{background:#fbf6ec;border:4px solid #2e2620;border-radius:28px;padding:14px 16px;max-width:760px;width:100%;max-height:100%;overflow:auto;text-align:center;animation:dnpop .28s cubic-bezier(.2,1.5,.5,1)}
@keyframes dnpop{from{transform:scale(.8);opacity:0}}
.dncards h2{margin:0;font-size:28px}.dncards .pl{margin:2px 0 10px;font-weight:800;opacity:.7;font-size:17px}
.dngrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}@media(max-width:700px){.dngrid{grid-template-columns:repeat(2,1fr)}}
.dncard{position:relative;border:3px solid #2e2620;border-radius:20px;background:#e9f3e0;padding:8px 6px 10px;min-height:170px;font-weight:900;font-size:17px;color:#2e2620;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;box-shadow:0 5px 0 rgba(0,0,0,.25);overflow:hidden}
.dncard:active{transform:translateY(3px)}.dncard img{width:100%;height:96px;object-fit:contain}
.dncard.done{background:#cfeaff}.dncard.next{animation:dnglow 1.1s ease-in-out infinite alternate}@keyframes dnglow{to{box-shadow:0 5px 0 rgba(0,0,0,.25),0 0 0 7px #ffc53d}}
.dncard .st{background:#2e2620;color:#fff;border-radius:12px;padding:5px 12px;font-size:16px}.dncard.next .st{background:#e2572b}
.dndots{display:flex;gap:5px}.dndots i{width:12px;height:12px;border-radius:50%;border:2px solid #2e2620;background:#fff}.dndots i.on{background:#ffc53d}`;
  let st=null;
  // inset came with Safari 14.1: an older iPad gets the four sides written out, in every screen's styles
  const long=s=>s.replace(/([;{\s])inset:([^;}]+)/g,(m,a,v)=>{const p=v.trim().split(/\s+/);return`${a}top:${p[0]};right:${p[1]||p[0]};bottom:${p[2]||p[0]};left:${p[3]||p[1]||p[0]}`;});
  function styles(){
    if(document.getElementById("dnCss"))return;const el=document.createElement("style");el.id="dnCss";
    el.textContent=long([css].concat([()=>DinoDig,()=>DinoLab,()=>DinoRun,()=>DinoPark,()=>DinoBook,()=>DinoTrack].map(f=>{try{return f().css||"";}catch(e){return"";}})).join("\n"));
    document.head.appendChild(el);
  }
  const doing=d=>{const s=S()[d.id];return s.built?"run":s.bones.length>=d.bones.length?"lab":"dig";};
  // the next thing to do: a dinosaur he has begun, else the first not built in an open site
  function next(){const open=[];WCV.dinos.sites.forEach((x,i)=>{if(Dino.siteOpen(i))x.dinos.forEach(id=>{if(!S()[id].built)open.push(id);});});
    const fresh=WCV.dinos.sites.find((x,i)=>i&&Dino.siteOpen(i)&&!x.dinos.some(id=>S()[id].built));  // a site that has just opened comes first
    return open.find(id=>S()[id].bones.length)||(fresh?fresh.dinos[0]:open[0])||null;}
  // where the sites sit, as shares of the picture (landscape, portrait)
  const AT={land:[[.135,.66],[.135,.29],[.378,.29],[.378,.66],[.622,.66],[.622,.29],[.865,.47]],port:[[.27,.745],[.73,.745],[.73,.535],[.27,.535],[.27,.325],[.73,.325],[.5,.115]]},RAD=(W,H)=>Math.min(W*.95,H*1.35)*(W>H?.1:.12);
  const LAND=[["#c9b48a","#a08a63"],["#7fae5e","#5b8747"],["#e08a4a","#b9622e"],["#b9bf9c","#86906f"],["#ece2c4","#c2b184"],["#c9bd72","#94864a"],["#c4714e","#8f452e"]];
  function mount(b){
    b.innerHTML=`<canvas class="dnfill"></canvas><div class="dnmapfoot"></div>`;
    const cv=b.querySelector("canvas"),foot=b.querySelector(".dnmapfoot"),fx=K.parts(60);let back=null,cards=null,shake=null;
    const has=Dino.built().length;
    foot.innerHTML=(has?`<button class="dnbtn" data-go="park">\u{1F334} Island</button><button class="dnbtn" data-go="run">\u{1F3C3} Run</button>`:"")+(has>1?`<button class="dnbtn" data-go="track">\u{1F50E} Tracks</button>`:"")+
      `<button class="dnbtn" data-go="book">\u{1F4D6} Field guide</button><button class="dnbtn" data-go="fib">\u2753 Fact or Fib</button>`;
    foot.querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>{Sound.sfx.pop();Dino.go(x.dataset.go,{});});
    const pos=(W,H)=>(W>H?AT.land:AT.port).map(p=>[p[0]*W,p[1]*H]);
    // the sea, the lands and the path: drawn once per size
    function paint(W,H){
      if(back)K.zero(back);const k=1.5;back=K.cv(W*k,H*k);const c=back.getContext("2d");c.scale(k,k);
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5cc4d8");g.addColorStop(1,"#1f7f9c");c.fillStyle=g;c.fillRect(0,0,W,H);
      const P=pos(W,H),R=RAD(W,H),rn=mul(7);
      const blob=(x,y,r,col,sq,seed)=>{const q=mul(seed);c.fillStyle=col;c.beginPath();const pts=[];for(let i=0;i<14;i++){const a=i/14*6.283,z=r*(.88+q()*.24);pts.push([x+Math.cos(a)*z*1.25,y+Math.sin(a)*z*sq]);}
        for(let i=0;i<14;i++){const p=pts[i],n=pts[(i+1)%14],m=[(p[0]+n[0])/2,(p[1]+n[1])/2];if(!i){const l=pts[13];c.moveTo((l[0]+p[0])/2,(l[1]+p[1])/2);}c.quadraticCurveTo(p[0],p[1],m[0],m[1]);}c.closePath();c.fill();};
      for(let i=0;i<70;i++){c.strokeStyle="rgba(255,255,255,.22)";c.lineWidth=2.5;const x=rn()*W,y=rn()*H,w=10+rn()*18;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w/2,y-6,x,y);c.quadraticCurveTo(x+w/2,y-6,x+w,y);c.stroke();}
      P.forEach((p,i)=>{blob(p[0],p[1]+R*.1,R*1.16,"rgba(255,255,255,.35)",.7,i+3);blob(p[0],p[1]+R*.1,R*1.07,"#3b3024",.7,i+3);blob(p[0],p[1]+R*.06,R*1.03,LAND[i][1],.7,i+3);blob(p[0],p[1],R*1.0,LAND[i][0],.66,i+3);});
      // footprints from site to site
      for(let i=0;i<P.length-1;i++){const a=P[i],z=P[i+1];for(let j=0;j<6;j++){const q=.3+j*.08,x=K.lerp(a[0],z[0],q),y=K.lerp(a[1],z[1],q)+Math.sin(q*3.14)*-R*.35,an=Math.atan2(z[1]-a[1],z[0]-a[0]);
        c.save();c.translate(x,y);c.rotate(an+1.57);c.translate(j%2?8:-8,0);c.fillStyle="rgba(255,250,240,.8)";for(const t of[-.5,0,.5]){c.save();c.rotate(t);c.beginPath();c.ellipse(0,-7,3.2,8,0,0,6.3);c.fill();c.restore();}c.beginPath();c.arc(0,2,5,0,6.3);c.fill();c.restore();}}
      const pr=(n,x,y,h)=>{try{DinoScene.prop(c,n,{x,y,h,t:0});}catch(e){}};
      const [A,B,C,E,M,I,Q]=P;pr("horsetail",Q[0]-R*1.0,Q[1]+R*.16,R*.5);pr("horsetail",Q[0]-R*.78,Q[1]-R*.06,R*.36);pr("puddle",Q[0]+R*.66,Q[1]+R*.44,R*.15);pr("treefern",Q[0]+R*1.0,Q[1]+R*.14,R*.62);pr("tent",Q[0]+R*.58,Q[1]-R*.18,R*.36);pr("conifer",I[0]-R*.98,I[1]+R*.1,R*.62);pr("mud",I[0]+R*.72,I[1]+R*.42,R*.13);pr("bush",I[0]+R*1.02,I[1]+R*.12,R*.26);pr("tent",I[0]+R*.66,I[1]-R*.14,R*.36);pr("sage",M[0]-R*1.02,M[1]+R*.2,R*.22);pr("clam",M[0]-R*.3,M[1]+R*.58,R*.16);pr("sage",M[0]+R*.7,M[1]+R*.46,R*.16);pr("tent",M[0]-R*.68,M[1]-R*.12,R*.38);pr("fern",A[0]-R*1.08,A[1]+R*.16,R*.24);pr("jeep",A[0]+R*.72,A[1]-R*.2,R*.32);pr("tent",A[0]-R*.8,A[1]-R*.2,R*.34);
      pr("conifer",B[0]-R*.95,B[1]+R*.1,R*.75);pr("conifer",B[0]-R*.68,B[1]-R*.12,R*.6);pr("cycad",B[0]+R*.92,B[1]+R*.2,R*.4);pr("tent",B[0]+R*.62,B[1]-R*.15,R*.38);
      pr("boulder",C[0]-R*.9,C[1]+R*.22,R*.34);pr("nest",C[0]+R*.85,C[1]+R*.3,R*.28);pr("tent",C[0]+R*.6,C[1]-R*.12,R*.38);
      pr("conifer",E[0]-R*.95,E[1]+R*.12,R*.62);pr("palm",E[0]+R*.98,E[1]+R*.16,R*.55);pr("horsetail",E[0]+R*.72,E[1]+R*.4,R*.26);pr("tent",E[0]-R*.66,E[1]-R*.14,R*.38);
    }
    const mul=s=>{let a=s;return()=>{a=(a*16807)%2147483647;return a/2147483647;};};
    // each finished animal has a small canvas, painted again in turn, three a frame: two dozen drawn every frame is too much for an old iPad
    const pics={};let turn=[];
    function pic(id,h){let p=pics[id];if(!p||Math.abs(p.h-h)>.5){const w=h*DinoArt.aspect(id)*1.5+20,H=h*1.9;if(p)K.zero(p.cv);p=pics[id]={h,w,H,cv:K.cv(w*2,H*2),n:turn.length*1.3,at:-1};}return p;}
    function repaint(t){turn.sort((a,b)=>a[1].at-b[1].at);turn.slice(0,3).forEach(x=>{const p=x[1],c=p.cv.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,p.cv.width,p.cv.height);c.setTransform(2,0,0,2,0,0);DinoArt.draw(c,x[0],{x:p.w/2,y:p.H-p.h*.2,h:p.h,t:t+p.n,pose:"idle",dir:x[2],paint:S()[x[0]].paint});p.at=t;});}
    const L=K.loop(cv,(c,dt,t,W,H)=>{
      c.drawImage(back,0,0,W,H);const P=pos(W,H),R=RAD(W,H),nx=next();try{repaint(t);}catch(e){}turn=[];
      WCV.dinos.sites.forEach((s,i)=>{const [x,y]=P[i],o=Dino.siteOpen(i),done=s.dinos.filter(id=>S()[id].built);
        s.dinos.forEach((id,j)=>{const px=x+[-.66,-.24,.26,.7][j]*R,py=y+R*(j%2?.5:.16),hh=R*.42,asp=(()=>{try{return DinoArt.aspect(id);}catch(e){return 2;}})(),h=Math.min(hh,R*.72/asp);
          try{if(S()[id].built){const p=pic(id,h),dir=j<2?1:-1;turn.push([id,p,dir]);if(p.at>=0)c.drawImage(p.cv,px-p.w/2,py-p.H+p.h*.2,p.w,p.H);}
            else if(o)DinoArt.silhouette(c,id,{x:px,y:py,h:h*.9,dir:j<2?1:-1,color:"rgba(59,48,36,.28)"});}catch(e){}});
        const by=y-R*.62+(o&&nx&&s.dinos.includes(nx)?Math.sin(t*4)*5:0),sk=shake&&shake.i===i?Math.sin(t*50)*6*Math.max(0,shake.t-=dt*2.5):0;
        // the site's sign
        c.font=`900 ${Math.round(K.clamp(R*.15,17,26))}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.textBaseline="middle";
        const label=o?s.name:"\u{1F512} "+s.name,w=c.measureText(label).width+30,h=K.clamp(R*.28,38,54);
        c.fillStyle="#3b3024";rr(c,x-w/2-3+sk,by-h/2-3,w+6,h+9,16);c.fill();c.fillStyle=o?"#ffc53d":"#b9b2a4";rr(c,x-w/2+sk,by-h/2,w,h,14);c.fill();c.fillStyle="#2e2620";c.fillText(label,x+sk,by+1);
        for(let k=0;k<4;k++){c.beginPath();c.arc(x+(k-1.5)*20+sk,by+h/2+16,7,0,6.3);c.fillStyle="#3b3024";c.fill();c.beginPath();c.arc(x+(k-1.5)*20+sk,by+h/2+16,4.6,0,6.3);c.fillStyle=k<done.length?"#ffc53d":"#fffaf0";c.fill();}
        if(o&&nx&&s.dinos.includes(nx)&&!cards){const ay=by-h/2-26+Math.sin(t*6)*8;c.fillStyle="#e2572b";c.strokeStyle="#3b3024";c.lineWidth=4;c.beginPath();c.moveTo(x-17,ay-16);c.lineTo(x+17,ay-16);c.lineTo(x,ay+10);c.closePath();c.stroke();c.fill();}
      });fx.draw(c,dt);
    },{onSize:paint});
    const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
    K.ptr(cv,{down(x,y){const P=pos(L.W,L.H),R=RAD(L.W,L.H);let i=0,best=1e9;P.forEach((p,j)=>{const d=Math.hypot((x-p[0])/1.25,(y-p[1])/.95);if(d<best){best=d;i=j;}});
      if(best>R*1.05){fx.add({x,y,shape:"ring",size:22,color:"#fff",life:.6});try{DinoSfx.play("splash");}catch(e){}return;}site(i);}});
    function site(i){
      const s=WCV.dinos.sites[i];
      if(!Dino.siteOpen(i)){shake={i,t:1};Sound.sfx.soft();line("site_locked");return;}
      Sound.sfx.pop();const nx=next();cards=document.createElement("div");cards.className="dncards";
      cards.innerHTML=`<div class="in"><h2>${s.name}</h2><p class="pl">${s.place} \u00B7 ${s.ago||s.mya+" million years ago"}</p><div class="dngrid">${s.dinos.map(id=>{const d=K.dino(id),x=S()[id],w=doing(d);
        let img="";try{img=DinoArt.img(id,x.built?{paint:x.paint,size:220}:{silhouette:true,size:220});}catch(e){}
        return`<button class="dncard${x.built?" done":""}${id===nx?" next":""}" data-d="${id}" aria-label="${d.name}">${String(img).charAt(0)==="<"?img:`<img alt="" src="${img}">`}<span>${d.short}</span>
          <span class="dndots">${d.bones.map((_,k)=>`<i class="${k<x.bones.length?"on":""}"></i>`).join("")}</span><span class="st">${{dig:"\u26CF Dig!",lab:"\u{1F9B4} Build!",run:d.swim?"\u{1F30A} Swim!":"\u{1F3C3} Run!"}[w]}</span></button>`;}).join("")}</div>
        <button class="dnbtn" data-x style="margin-top:14px">\u2715 Close</button></div>`;
      b.appendChild(cards);line("tell_"+s.id);
      const shut=()=>{if(cards){cards.remove();cards=null;}};
      cards.onclick=e=>{if(e.target===cards)shut();};cards.querySelector("[data-x]").onclick=()=>{Sound.sfx.soft();shut();};
      cards.querySelectorAll("[data-d]").forEach(x=>x.onclick=()=>{Sound.sfx.pop();Dino.go(doing(K.dino(x.dataset.d)),{id:x.dataset.d});});
    }
    const T=DinoS().tut;if(!T.map){T.map=1;save();line("map_hello");}
    // a site that has just opened says so, once
    WCV.dinos.sites.forEach((s,i)=>{if(i&&Dino.siteOpen(i)&&!T["site_"+s.id]){T["site_"+s.id]=1;save();line("new_site");try{confetti();}catch(e){}}});
    // and the day the last one is built
    if(has===WCV.dinos.list.length&&T.all!==has){T.all=has;save();line("all_done");try{confetti();}catch(e){}}
    try{DinoSfx.music("map");}catch(e){}
    st={site,next,close:()=>{if(cards){cards.remove();cards=null;return true;}return false;}};
    return()=>{L.stop();st=null;back=null;try{DinoSfx.stop();}catch(e){}};
  }
  const line=k=>{const t=(WCV.dinos.lines||{})[k];if(t)K.say(t);};
  Dino.screens.map={title:"Dino Island",mount};
  // every fixed line Dino Island speaks (tools/voice/extract.js): the data's, then each screen's own
  function voiceLines(){
    const out=[K.TAG],D=WCV.dinos,add=x=>{if(typeof x==="string"&&x.trim()&&out.indexOf(x)<0)out.push(x);};
    Object.keys(D.lines).forEach(k=>add(D.lines[k]));Object.keys(D.facts).forEach(k=>{const f=D.facts[k];add(f.read);add(f.tell);(f.more||[]).forEach(add);add(f.alive);});
    D.fibs.forEach(f=>{add(f.say);add(f.why);});D.list.forEach(d=>add(d.name));Object.keys(D.words).forEach(w=>{add(w);D.words[w].look.forEach(add);});
    D.foods.forEach(f=>{add(f.w);(f.look||[]).forEach(add);});
    [()=>DinoDig,()=>DinoLab,()=>DinoRun,()=>DinoPark,()=>DinoBook,()=>DinoTrack].forEach(g=>{let v=[];try{v=g().voiceLines||[];}catch(e){}(typeof v==="function"?v():v).forEach(add);});
    return out;
  }
  return{styles,css,voiceLines,next,_S:()=>st};
})();
