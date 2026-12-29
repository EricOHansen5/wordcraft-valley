/* ================================================================
   DINO BEACH: Mary Anning's beach, a treasure map to read
   It opens when all four animals of the Jurassic Coast are alive. A note says where to dig ("Go up. Dig by the rock."), and
   the beach has the other places that fit only a part of it. Three right places make one fossil, the tide washes in new
   things, and the fossil goes on the shelf of Mary's shop: twelve of them, every fourth one a great find she really made.
   The tide only brings; nothing is ever washed away, and a wrong place is only sand.
   The save is DinoS().beach: {n: fossils found, c: pieces of the next one}.
   ================================================================ */
const DinoBeach=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3;
  const LINES={hello:"This is Mary Anning, and her dog Tray! They look for fossils on this beach.",read:"Read the note. Where should they dig?",again:"Just sand here. Read the note again!",tide:"Here comes the tide! It washes in new things.",
    shop:"This is Mary's shop! Tap a fossil to hear about it.",all:"The shelf is full! You found every fossil. Mary would be so proud of you!"};
  // the shelf, in the order he finds them; big = one of the finds that made her famous, drawn as the whole animal
  const FOSSIL=[
    {id:"snake",name:"Ammonite",say:"An ammonite! Long ago, people here called them snake stones."},
    {id:"finger",name:"Belemnite",say:"A belemnite! It was inside an animal like a squid. Mary found one that still had ink in it!"},
    {id:"lily",name:"Sea lily",say:"A sea lily! It looks like a flower, but it was an animal."},
    {id:"ichthy",big:1,name:"Ichthyosaur",say:"A giant sea reptile! Mary's brother found its head, and Mary dug up the rest. She was only about twelve!"},
    {id:"vert",name:"Back bone",say:"A bone from the back of a sea reptile! People here called these verteberries."},
    {id:"poop",name:"Fossil poop",say:"Fossil poop! Mary helped scientists find out what it was."},
    {id:"toe",name:"Oyster shell",say:"An old oyster shell! It is curled up like a big toenail."},
    {id:"plesi",big:1,name:"Plesiosaurus",say:"The first whole Plesiosaurus! It was so strange that some people thought it was a fake. Mary was right!"},
    {id:"fish",name:"Dapedium",say:"A fish! It was round and flat, with hard, shiny scales."},
    {id:"wood",name:"Stone wood",say:"Wood from an old tree! It floated out to sea, sank, and turned to stone."},
    {id:"ray",name:"Squaloraja",say:"A strange fish! It was a bit like a shark, and a bit like a ray."},
    {id:"dimor",big:1,name:"Dimorphodon",say:"The first flying reptile ever found in England! People called it a flying dragon."}];
  // what lies on the beach: t = the level that reads it, p = the other word for a place at it, at = where that place is, in hundredths of its size
  const THING={rock:{t:1,p:"on",at:[0,-52]},log:{t:1,p:"on",at:[0,-34]},box:{t:1,p:"on",at:[0,-62]},tub:{t:2,p:"in",at:[0,-52]},net:{t:2,p:"on",at:[0,-20]},hut:{t:2,p:"in",at:[0,-26]},shell:{t:3,p:"on",at:[0,-40]},pond:{t:4,p:"in",at:[0,-18]},raft:{t:4,p:"on",at:[0,-22]},tent:{t:4,p:"in",at:[0,-26]},boat:{t:5,p:"in",at:[0,-36]}};
  const site=()=>WCV.dinos.sites.findIndex(s=>s.id==="lyme"),open=()=>WCV.dinos.sites[site()].dinos.every(id=>DinoS().dinos[id].built);
  function sv(){const s=DinoS();if(!s.beach||typeof s.beach!=="object"||Array.isArray(s.beach))s.beach={};const x=s.beach;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;x.c=x.c>=0&&x.c<NEED?Math.floor(x.c):0;return x;}
  const tier=()=>{try{return currentTier();}catch(e){return 6;}};

  // ---------- a note ----------
  /* near: up or down, and by which thing (4 places). in: up or down, in or by, and which thing (8). side: up or down, left or
     right, and by which thing (8). Every place but one breaks the note somewhere, so no word of it can be skipped
     (which is why the two things of an "in" note share that word: "in" beside "on" would give the thing away). */
  const formOf=n=>{const side=tier()>=6?"side":"in";return n>=FOSSIL.length?K.pick(["near","in",side]):n<4&&!K.hard()?"near":n<8?"in":side;};
  let was=[];
  function make(form){
    const N=Object.keys(THING),v=N.filter(n=>THING[n].t<=tier()+1),P0=v.length>=4?v:N.slice(0,4),w=form==="in"&&K.pick(["in","on"]),P=w?(P0.filter(n=>THING[n].p===w).length>1?P0:N).filter(n=>THING[n].p===w):P0,two=Read.shuffle(P.slice()).sort((a,b)=>was.indexOf(a)-was.indexOf(b)).slice(0,2);was=was.concat(two).slice(-4);
    const T=[],L=[];["up","down"].forEach(up=>(form==="side"?["left","right"]:[""]).forEach(side=>{Read.shuffle(two.slice()).forEach((n,i)=>{const land={n,up,side,i,flip:K.pick([-1,1]),j:[K.rnd(-1,1),K.rnd(-1,1)]};L.push(land);
      ["by"].concat(form==="in"?[THING[n].p]:[]).forEach(p=>T.push({key:[up,side,p,n].join("|"),up,side,p,n,land}));});}));
    return{form,L,T,ans:K.pick(T)};
  }
  // from level 8 the note is written in whole sentences. "next~by": the word he sees, and the part of the note it stands for
  const hardText=(a,form)=>(a.side?[["Walk",a.up,"the","beach,"],["then","turn",a.side+"."]]:[["Walk",a.up,"the","beach."]]).concat([(form==="in"?["Stop","and","look"]:["Stop","there","and","dig"]).concat(a.p==="by"?["next~by","to"]:[a.p],["the",a.n+"."])]);
  const textOf=(a,form)=>K.hard()?hardText(a,form):[["Go",a.up+"."]].concat(a.side?[["Go",a.side+"."]]:[],[[form==="in"?"Look":"Dig",a.p,"the",a.n+"."]]);

  const html=q=>textOf(q.ans,q.form).map(s=>`<s>${s.map(v=>{const p=v.split("~"),w=p[0].toLowerCase().replace(/[^a-z]/g,"");return`<b data-s="${w}" data-k="${p[1]||w}">${p[0]}</b>`;}).join("")}</s>`).join(" ");

  // ---------- pictures: things stand on y=0, 100 wide ----------
  const INKS=(c,w)=>{c.strokeStyle=INK;c.lineWidth=w||4;c.lineJoin=c.lineCap="round";},poly=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>c[i?"lineTo":"moveTo"](q[0],q[1]));c.closePath();c.fillStyle=f;c.fill();c.stroke();},oval=(c,x,y,a,b,f,r)=>{c.beginPath();c.ellipse(x,y,a,b,r||0,0,6.2832);if(f){c.fillStyle=f;c.fill();}c.stroke();};
  const DRAW={
    rock(c){c.beginPath();c.moveTo(-46,0);c.bezierCurveTo(-54,-30,-34,-52,-12,-56);c.bezierCurveTo(16,-62,46,-40,48,0);c.closePath();c.fillStyle="#7d868f";c.fill();c.stroke();c.fillStyle="#a4acb3";c.beginPath();c.ellipse(-14,-40,20,8,-.3,0,6.3);c.fill();c.lineWidth=3;c.beginPath();c.moveTo(12,-34);c.lineTo(20,-20);c.lineTo(14,-10);c.stroke();},
    log(c){c.beginPath();c.moveTo(-42,-34);c.lineTo(38,-34);c.quadraticCurveTo(52,-18,38,0);c.lineTo(-42,0);c.closePath();c.fillStyle="#9b6b43";c.fill();c.stroke();oval(c,-40,-17,11,17,"#dcb27e");c.lineWidth=3;oval(c,-40,-17,5,8);c.beginPath();c.moveTo(-18,-24);c.lineTo(16,-24);c.moveTo(-6,-11);c.lineTo(30,-11);c.stroke();},
    box(c){poly(c,[[-38,-52],[-22,-68],[46,-68],[34,-52]],"#e0b06c");poly(c,[[34,-52],[46,-68],[46,-14],[34,0]],"#9f6d38");poly(c,[[-38,-52],[34,-52],[34,0],[-38,0]],"#c78f4e");c.lineWidth=3;c.beginPath();c.moveTo(-38,-26);c.lineTo(34,-26);c.stroke();},
    tub(c){c.beginPath();c.moveTo(-44,-52);c.lineTo(-34,0);c.lineTo(34,0);c.lineTo(44,-52);c.closePath();c.fillStyle="#c99a5e";c.fill();c.stroke();oval(c,0,-52,44,13,"#5b3f27");c.lineWidth=5;c.strokeStyle="#6f7a84";c.beginPath();c.moveTo(-39,-32);c.quadraticCurveTo(0,-20,39,-32);c.moveTo(-35,-10);c.quadraticCurveTo(0,1,35,-10);c.stroke();},
    net(c){const edge=()=>{c.beginPath();c.moveTo(-50,-4);c.quadraticCurveTo(-44,-34,-6,-36);c.quadraticCurveTo(40,-40,50,-8);c.quadraticCurveTo(0,8,-50,-4);c.closePath();};edge();c.fillStyle="#e9e0c4";c.fill();c.save();c.clip();c.lineWidth=2.4;c.strokeStyle="#6a7f5a";for(let i=-9;i<10;i++){c.beginPath();c.moveTo(i*12-20,-44);c.lineTo(i*12+20,8);c.moveTo(i*12+20,-44);c.lineTo(i*12-20,8);c.stroke();}c.restore();INKS(c);edge();c.stroke();[[-48,-5],[-24,2],[4,3],[30,-1],[49,-8]].forEach(p=>oval(c,p[0],p[1],6,6,"#e2572b"));},
    hut(c){poly(c,[[-34,-46],[34,-46],[34,0],[-34,0]],"#d8b98a");poly(c,[[-48,-42],[0,-86],[48,-42]],"#a5533a");c.beginPath();c.moveTo(-14,0);c.lineTo(-14,-30);c.arc(0,-30,14,Math.PI,0);c.lineTo(14,0);c.closePath();c.fillStyle="#4a3324";c.fill();c.stroke();},
    shell(c){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-26,-2,-54,-30,-44,-52);c.quadraticCurveTo(-34,-66,-22,-60);c.quadraticCurveTo(-12,-76,0,-68);c.quadraticCurveTo(12,-76,22,-60);c.quadraticCurveTo(34,-66,44,-52);c.bezierCurveTo(54,-30,26,-2,0,0);c.closePath();c.fillStyle="#f4a9a0";c.fill();c.stroke();c.lineWidth=3;[-28,-10,10,28].forEach(x=>{c.beginPath();c.moveTo(x*.16,-6);c.lineTo(x,-52);c.stroke();});},
    pond(c){oval(c,0,-16,52,20,"#c8b083");oval(c,2,-17,42,14,"#58b4d8");c.strokeStyle="#e8f8ff";c.lineWidth=3;c.beginPath();c.moveTo(-22,-20);c.lineTo(-4,-20);c.moveTo(8,-13);c.lineTo(24,-13);c.stroke();},
    raft(c){for(let i=0;i<4;i++)poly(c,[[-46+i*4,-34+i*10],[40+i*4,-34+i*10],[40+i*4,-24+i*10],[-46+i*4,-24+i*10]],i%2?"#b98350":"#cf9a62");c.lineWidth=6;c.strokeStyle="#f0e2c0";c.beginPath();c.moveTo(-28,-35);c.lineTo(-16,7);c.moveTo(24,-35);c.lineTo(36,7);c.stroke();},
    tent(c){poly(c,[[0,-78],[50,0],[-50,0]],"#f2a33a");poly(c,[[0,-78],[17,0],[-17,0]],"#5a3a22");c.fillStyle="#f8c878";c.beginPath();c.moveTo(0,-78);c.lineTo(-17,0);c.lineTo(-30,0);c.closePath();c.fill();c.stroke();},
    boat(c){poly(c,[[-50,-34],[50,-34],[32,0],[-34,0]],"#3f86b8");poly(c,[[-50,-34],[-40,-42],[42,-42],[50,-34]],"#6b4a30");c.lineWidth=6;c.strokeStyle="#e9d9b0";c.beginPath();c.moveTo(-10,-38);c.lineTo(58,-12);c.stroke();INKS(c,3);c.beginPath();c.moveTo(-40,-18);c.lineTo(40,-18);c.stroke();}};
  const curl=(c,r,n,f)=>{oval(c,0,0,r,r,f);c.beginPath();for(let i=0;i<=n*12;i++){const a=i*.5236,d=r*(1-i/(n*12.6));c[i?"lineTo":"moveTo"](Math.cos(a)*d,Math.sin(a)*d);}c.stroke();};
  // the fossils, about 100 across round the middle
  const STONE={
    snake(c){curl(c,44,4,"#b98f5c");c.lineWidth=2.5;for(let i=0;i<26;i++){const a=i*6.2832/26;c.beginPath();c.moveTo(Math.cos(a)*43,Math.sin(a)*43);c.lineTo(Math.cos(a+.1)*33,Math.sin(a+.1)*33);c.stroke();}},
    finger(c){c.rotate(.5);c.beginPath();c.moveTo(-50,-13);c.lineTo(18,-13);c.quadraticCurveTo(44,-10,54,0);c.quadraticCurveTo(44,10,18,13);c.lineTo(-50,13);c.closePath();c.fillStyle="#8a6b4e";c.fill();c.stroke();oval(c,-50,0,7,13,"#cdb089");c.strokeStyle="rgba(255,255,255,.5)";c.beginPath();c.moveTo(-32,-5);c.lineTo(22,-5);c.stroke();},
    lily(c){c.lineWidth=11;c.beginPath();c.moveTo(-8,52);c.quadraticCurveTo(14,20,0,0);c.stroke();c.strokeStyle="#d8c49a";c.lineWidth=6;c.stroke();for(let i=-3;i<4;i++){INKS(c,10);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(i*15,-14,i*12+i,-50+Math.abs(i)*5);c.stroke();c.strokeStyle="#e6d3a8";c.lineWidth=5;c.stroke();}INKS(c);oval(c,0,0,12,9,"#d8c49a");},
    vert(c){poly(c,[[-9,-14],[-13,-52],[13,-52],[9,-14]],"#d9cbae");oval(c,0,12,40,33,"#d9cbae");oval(c,0,14,21,16,"#a8977a");},
    poop(c){[[0,30,44,18],[2,8,33,16],[0,-13,21,14],[4,-31,10,10]].forEach(q=>oval(c,q[0],q[1],q[2],q[3],"#8b6b4c"));c.lineWidth=4;c.strokeStyle="#f0e6cc";[[-18,30,-4,34],[8,8,20,4],[-10,-10,0,-16]].forEach(q=>{c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke();});},
    toe(c){c.beginPath();c.moveTo(-34,34);c.bezierCurveTo(-64,-20,-26,-58,14,-44);c.bezierCurveTo(40,-34,32,-10,12,-14);c.bezierCurveTo(40,2,52,30,30,42);c.quadraticCurveTo(-4,54,-34,34);c.closePath();c.fillStyle="#9aa0a2";c.fill();c.stroke();c.lineWidth=3;[0,1,2,3].forEach(i=>{c.beginPath();c.moveTo(-40+i*9,18-i*12);c.quadraticCurveTo(-8+i*5,34-i*14,28-i*3,24-i*12);c.stroke();});},
    fish(c){poly(c,[[34,0],[54,-24],[50,0],[54,24]],"#a08a68");oval(c,-4,0,44,34,"#b89f78");c.lineWidth=2.5;c.save();c.beginPath();c.ellipse(-4,0,44,34,0,0,6.3);c.clip();for(let x=-20;x<44;x+=11)for(let y=-34;y<36;y+=11){c.beginPath();c.arc(x+(y/11%2?5:0),y,7,-1.4,1.4);c.stroke();}c.restore();oval(c,-32,-6,6,6,"#fff6dc");c.beginPath();c.moveTo(-46,8);c.lineTo(-34,10);c.stroke();},
    wood(c){poly(c,[[-48,-20],[-30,-26],[30,-22],[50,-12],[44,18],[10,26],[-46,20]],"#6e5a48");c.lineWidth=3;c.strokeStyle="#b99a72";[-12,-2,8].forEach(y=>{c.beginPath();c.moveTo(-40,y);c.bezierCurveTo(-14,y-8,10,y+9,42,y);c.stroke();});INKS(c,3);oval(c,8,2,8,5,"#4e3e30");},
    ray(c){c.beginPath();c.moveTo(-54,0);c.quadraticCurveTo(-30,-8,-20,-12);c.quadraticCurveTo(0,-46,16,-34);c.quadraticCurveTo(18,-10,54,-3);c.lineTo(54,3);c.quadraticCurveTo(18,10,16,34);c.quadraticCurveTo(0,46,-20,12);c.quadraticCurveTo(-30,8,-54,0);c.closePath();c.fillStyle="#b59c80";c.fill();c.stroke();c.lineWidth=2.5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-12+i*6,-4);c.lineTo(-12+i*6,4);c.stroke();}[-1,1].forEach(q=>oval(c,-22,q*5,2.5,2.5,INK));}};
  // the fossil in its slab of stone, k thirds of it cleaned; the rest is still under the rock
  const PIC={};
  function slab(i,k){
    const f=FOSSIL[i],key=i+"/"+k;if(PIC[key])return PIC[key];const W=360,H=260,o=document.createElement("canvas");o.width=W;o.height=H;const c=o.getContext("2d");INKS(c,7);
    const edge=()=>{c.beginPath();[[14,30],[70,10],[180,18],[300,8],[346,44],[352,150],[338,232],[230,250],[110,242],[24,248],[8,150]].forEach((p,j)=>c[j?"lineTo":"moveTo"](p[0],p[1]));c.closePath();};
    edge();c.fillStyle="#7f8890";c.fill();c.save();c.clip();c.fillStyle="#9aa3aa";for(let j=0;j<16;j++){c.beginPath();c.ellipse((j*83)%W,(j*57)%H,26,8,.2,0,6.3);c.fill();}
    c.save();if(k<NEED){c.beginPath();c.rect(0,0,W*k/NEED,H);c.clip();}c.fillStyle="#c2b594";c.fillRect(0,0,W,H);
    if(f.big){let a=2;try{a=DinoArt.aspect(f.id);}catch(e){}const h=Math.min(190,310/a)*(f.id==="ichthy"?1.35:1);try{DinoArt.skeleton(c,f.id,{x:W/2,y:H/2+h/2,h,t:0,dir:1,have:K.dino(f.id).bones});}catch(e){}}else{c.translate(W/2,H/2);c.scale(1.9,1.9);INKS(c);STONE[f.id](c);}
    c.restore();if(k<NEED&&k>0){c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(W*k/NEED,0);for(let y=0;y<=H;y+=26)c.lineTo(W*k/NEED+(y/26%2?9:-9),y);c.stroke();}c.restore();INKS(c,7);edge();c.stroke();
    const im=new Image();im.src=o.toDataURL();K.zero(o);return PIC[key]=im;
  }
  function person(c,x,y,h,t,o){const s=h/100,w=o.walk?Math.sin(t*11):0,d=o.dir;c.save();c.translate(x,y);
    // Tray, a step behind her
    c.save();c.translate(-d*48*s,0);c.scale(s*d,s);INKS(c,3.4);const tw=o.walk?Math.sin(t*14)*5:0;[[-13,1],[-5,-1],[8,1],[14,-1]].forEach(q=>{c.beginPath();c.moveTo(q[0],-14);c.lineTo(q[0]+tw*q[1],0);c.stroke();});c.beginPath();c.moveTo(-17,-22);c.quadraticCurveTo(-28,-30,-25,-38+Math.sin(t*12)*4);c.stroke();oval(c,0,-19,19,10,"#fffaf0");c.fillStyle="#3b342f";c.beginPath();c.ellipse(-5,-22,9,6,0,0,6.3);c.fill();oval(c,20,-31,11,9,"#fffaf0");c.beginPath();c.ellipse(14,-31,4.5,8,.3,0,6.3);c.fillStyle="#3b342f";c.fill();c.beginPath();c.arc(23,-33,1.8,0,6.3);c.arc(31,-30,2.4,0,6.3);c.fill();c.restore();
    c.scale(s*d,s);c.rotate(o.dig?.16+Math.sin(t*16)*.05:w*.02);INKS(c,3.6);
    [-1,1].forEach(q=>{c.beginPath();c.moveTo(q*8,-8);c.lineTo(q*8+w*q*6,-1);c.lineTo(q*8+w*q*6+5,-1);c.stroke();});
    c.beginPath();c.moveTo(-9,-54);c.lineTo(9,-54);c.bezierCurveTo(16,-34,24,-16,25,-6);c.quadraticCurveTo(0,1,-25,-6);c.bezierCurveTo(-24,-16,-16,-34,-9,-54);c.closePath();c.fillStyle="#3f7a6a";c.fill();c.stroke();
    poly(c,[[-7,-44],[8,-44],[13,-10],[-10,-10]],"#f2ead6");poly(c,[[-14,-58],[14,-58],[17,-38],[0,-32],[-17,-38]],"#b5543f");
    // the basket, and the hammer that swings
    c.beginPath();c.arc(-18,-32,9,Math.PI,0);c.stroke();poly(c,[[-29,-32],[-7,-32],[-10,-18],[-26,-18]],"#c89a5c");
    c.save();c.translate(13,-48);c.rotate(o.dig?-.9+Math.abs(Math.sin(t*9))*1.7:.5+w*.12);c.lineWidth=8;c.beginPath();c.moveTo(0,0);c.lineTo(13,3);c.stroke();c.strokeStyle="#f0c9a4";c.lineWidth=4;c.stroke();INKS(c,3.4);c.beginPath();c.moveTo(13,8);c.lineTo(17,-20);c.stroke();poly(c,[[8,-26],[27,-23],[26,-17],[8,-19]],"#8b949c");c.restore();
    oval(c,0,-72,14,14.5,"#f0c9a4");c.beginPath();c.arc(-1,-73,17.5,1.9,5.15);c.quadraticCurveTo(4,-84,3,-74);c.quadraticCurveTo(-2,-62,-5,-57);c.closePath();c.fillStyle="#e9c25a";c.fill();c.stroke();oval(c,6,-85,13,4.6,"#f3d57c",.42);poly(c,[[-6,-57],[4,-59],[8,-52],[1,-54],[-4,-50]],"#d6362b");c.fillStyle=INK;c.beginPath();c.arc(7,-73,2,0,6.3);c.fill();c.lineWidth=2.4;c.beginPath();c.arc(7,-67,4,.3,1.7);c.stroke();c.restore();}

  const css=`
.dnb{position:absolute;inset:0;display:flex;flex-direction:column;background:#d9c08e}
.dnb-top{position:relative;flex:1;min-height:0;overflow:hidden}.dnb-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnb-shop{position:absolute;right:12px;top:10px;z-index:2;display:flex;align-items:center;gap:10px}.dnb-shop img{height:44px;width:auto;pointer-events:none}
.dnb-q{flex:none;background:#3b2f25;border-top:4px solid ${INK};padding:12px 12px max(14px,env(safe-area-inset-bottom));text-align:center}
.dnb-n{display:inline-block;max-width:96%;background:#fff6dc;border:4px solid ${INK};border-radius:10px 18px 12px 20px;padding:6px 26px 10px;color:${INK};font:900 clamp(34px,5.6vw,54px)/1.25 ui-rounded,system-ui,sans-serif;transform:rotate(-.5deg);min-height:1.25em}
.dnb-n.hard{font-size:clamp(23px,3.3vw,36px);line-height:1.3}.dnb-n s{text-decoration:none;display:inline-block;margin:0 .3em}.dnb-n b{display:inline-block;margin:0 .13em;border-radius:12px;padding:0 .06em}.dnb-n b.lit{background:#ffd23f;box-shadow:0 0 0 5px #ffd23f}
.dnb-o{position:absolute;inset:0;z-index:5;background:rgba(40,32,24,.72);display:flex;align-items:center;justify-content:center;padding:12px}
.dnb-c{background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:16px 22px 20px;text-align:center;max-width:min(620px,96%);max-height:96%;overflow:auto;color:${INK};box-sizing:border-box}
.dnb-c>img{width:min(360px,64vw);height:auto;max-height:44vh;object-fit:contain}.dnb-c h2{margin:4px 0;font:900 clamp(28px,4.6vw,42px)/1.15 ui-rounded,system-ui,sans-serif}.dnb-c p{margin:4px 0 14px;font:700 clamp(19px,2.8vw,25px)/1.35 ui-rounded,system-ui,sans-serif}
.dnb-g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 14px}.dnb-g button{border:4px solid ${INK};border-radius:16px;background:#c99a5e;padding:6px;min-width:0;min-height:76px;font:900 36px/1 ui-rounded,system-ui,sans-serif;color:#6b4a2c;touch-action:manipulation}.dnb-g img{width:100%;height:auto;display:block;pointer-events:none}.dnb-g .on{background:#f3ead6}.dnb-g .cur{box-shadow:0 0 0 5px #ffc53d}
.dnb-w{min-height:2.7em}
@media(orientation:portrait){.dnb-g{grid-template-columns:repeat(3,1fr)}}`;

  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}};
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnb"><div class="dnb-top"><canvas></canvas><button class="dnbtn dnb-shop" aria-label="Mary's shop"></button></div><div class="dnb-q"><div class="dnb-n${K.hard()?" hard":""}"></div></div></div>`;
    const root=b.querySelector(".dnb"),cv=b.querySelector("canvas"),host=b.querySelector(".dnb-q"),note=b.querySelector(".dnb-n"),shopB=b.querySelector(".dnb-shop"),fx=K.parts(110),timers=[];let dead=false,busy=true,card=null,shut=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={q:null,miss:0,sel:-1,phase:"",wash:0,dig:0,hole:[],fly:null,m:{x:0,y:0,dir:1,to:null}};
    const L=K.loop(cv,frame,{onSize(W,H){if(!S.m.to)home(W,H);}});
    const at=()=>({W:L.W||cv.clientWidth||800,H:L.H||cv.clientHeight||600});
    function home(W,H){S.m.x=W*.5;S.m.y=H*.66;S.m.to=null;}
    // ---------- where things are ----------
    const size=f=>{const {W,H}=at();return f==="side"?Math.min(W*.115,H*.2):Math.min(W*.17,H*.23);};
    function land(l,f){const {W,H}=at(),z=size(f),x=f==="side"?(l.side==="left"?[.12,.34]:[.66,.88])[l.i]:[.24,.76][l.i];return{x:W*x+l.j[0]*W*(f==="side"?.008:.035)-l.flip*z*.3,y:H*(l.up==="up"?.45:.86)+l.j[1]*H*.012,z};}
    function spot(k){const q=S.q,t=typeof k==="string"?q.T.find(x=>x.key===k):k,p=land(t.land,q.form),a=THING[t.n].at;return t.p==="by"?{x:p.x+t.land.flip*p.z*.86,y:p.y-p.z*.04}:{x:p.x+a[0]*p.z/100,y:p.y+a[1]*p.z/100};}
    function scene(c,t,W,H){
      const y0=H*.2;c.fillStyle="#7fa65c";c.fillRect(0,0,W,H);c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,y0*.3);for(let i=12;i>=0;i--)c.lineTo(W*i/12,y0*(.26+.1*Math.sin(i*2.1)));c.closePath();c.fill();
      // the cliff in its layers, then the sand, then the sea
      ["#8f989f","#747e87","#a7adae","#69737c","#949ca2"].forEach((col,j)=>{c.fillStyle=col;c.beginPath();const y=k=>y0*(.24+j*.17)+Math.sin(k*2.1+j*.4)*y0*.05;c.moveTo(0,y(0));for(let i=1;i<=12;i++)c.lineTo(W*i/12,y(i));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();});
      const g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,"#cdb98d");g.addColorStop(.4,"#e6d09c");g.addColorStop(1,"#d3b882");c.fillStyle=g;c.beginPath();c.moveTo(0,y0*1.1);for(let i=1;i<=10;i++)c.quadraticCurveTo(W*(i-.5)/10,y0*(1+(i%2?.12:-.04)),W*i/10,y0*1.1);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
      c.fillStyle="rgba(120,92,50,.22)";for(let i=0;i<46;i++){c.beginPath();c.ellipse((i*W*.137)%W,y0*1.25+(i*H*.0831)%(H*.7),4+i%4*2,2+i%2,0,0,6.3);c.fill();}
    }
    function sea(c,t,W,H){const u=S.wash>0?Math.sin(Math.min(1,S.wash)*Math.PI):0,y=K.lerp(H*.955,H*.16,u)+Math.sin(t*1.4)*H*.008,wave=(d,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H+4);c.lineTo(0,y+d);for(let i=0;i<=16;i++)c.lineTo(W*i/16,y+d+Math.sin(i*1.3+t*2)*H*.008);c.lineTo(W,H+4);c.closePath();c.fill();};
      wave(-H*.02,"rgba(255,255,255,.55)");wave(0,"#fff");wave(H*.014,"#58b2cc");wave(H*.08+u*H*.1,"#3c97b6");}
    const mark=(c,p,r,hot,t)=>{c.save();c.translate(p.x,p.y);if(hot){c.globalAlpha=.6+.4*Math.sin(t*6);c.fillStyle="#ffd23f";c.beginPath();c.arc(0,0,r*1.9,0,6.3);c.fill();c.globalAlpha=1;}c.lineCap="round";[[r*.78,"#fff6dc"],[r*.44,"#d6362b"]].forEach(q=>{c.lineWidth=q[0];c.strokeStyle=q[1];c.beginPath();c.moveTo(-r*.7,-r*.5);c.lineTo(r*.7,r*.5);c.moveTo(r*.7,-r*.5);c.lineTo(-r*.7,r*.5);c.stroke();});c.restore();};
    function frame(c,dt,t,W,H){
      scene(c,t,W,H);const q=S.q,m=S.m;
      if(S.wash>0){const was=S.wash;S.wash+=dt/2.4;if(was<.5&&S.wash>=.5){S.q=null;S.hole=[];home(W,H);if(S.then){const f=S.then;S.then=null;f();}}if(S.wash>=1){S.wash=0;if(S.phase==="wash"){S.phase="ask";busy=false;}}}
      if(m.to){const dx=m.to.x-m.x,dy=m.to.y-m.y,d=Math.hypot(dx,dy),v=Math.max(W,H)*.75*dt;if(Math.abs(dx)>4)m.dir=dx>0?1:-1;if(d<=v){m.x=m.to.x;m.y=m.to.y;const f=m.to.then;m.to=null;if(f)f();}else{m.x+=dx/d*v;m.y+=dy/d*v;}}
      S.hole.forEach(h=>{c.fillStyle="#a98a56";c.beginPath();c.ellipse(h.x,h.y,h.r*1.3,h.r*.6,0,0,6.3);c.fill();c.fillStyle="#7d6238";c.beginPath();c.ellipse(h.x,h.y+h.r*.08,h.r*.95,h.r*.38,0,0,6.3);c.fill();});
      const ph=q&&q.form==="side"?size("side")*1.35:Math.min(H*.25,W*.24),me=()=>person(c,m.x,m.y,ph,t,{walk:!!m.to,dig:S.dig>0,dir:m.dir});let drawn=false;
      if(q){q.L.map(l=>[l,land(l,q.form)]).sort((a,b)=>a[1].y-b[1].y).forEach(v=>{if(!drawn&&m.y<v[1].y-2){me();drawn=true;}const p=v[1];c.save();c.fillStyle="rgba(90,66,30,.25)";c.beginPath();c.ellipse(p.x,p.y,p.z*.56,p.z*.1,0,0,6.3);c.fill();c.translate(p.x,p.y);c.scale(p.z/100,p.z/100);INKS(c);DRAW[v[0].n](c);c.restore();});
        q.T.forEach((x,i)=>{const p=spot(x);if(S.hole.some(h=>h.key===x.key))return;mark(c,{x:p.x,y:p.y+Math.sin(t*3+i)*2},Math.max(15,size(q.form)*.15),S.miss>=2&&x===q.ans,t);if(S.key&&S.sel===i){c.strokeStyle="#fff";c.lineWidth=5;c.beginPath();c.arc(p.x,p.y,size(q.form)*.32,0,6.3);c.stroke();}});}
      if(!drawn)me();if(S.dig>0){S.dig-=dt;if((S.pf=(S.pf||0)+dt)>.09){S.pf=0;fx.add({x:m.x+m.dir*ph*.3,y:m.y-4,vx:K.rnd(-90,90),vy:K.rnd(-190,-90),g:520,life:.6,size:K.rnd(5,10),color:K.pick(["#d9c08e","#b99a62","#f0deb0"])});}}
      if(S.fly){const f=S.fly;f.t+=dt/.8;const k=K.ease.inout(Math.min(1,f.t)),z=K.lerp(ph*.7,60,k),X=K.lerp(f.x,W-70,k),Y=K.lerp(f.y,34,k)-Math.sin(k*3.14)*H*.12;if(f.im.complete&&f.im.width)c.drawImage(f.im,X-z/2,Y-z*.36,z,z*.72);if(f.t>=1){S.fly=null;f.then();}}
      sea(c,t,W,H);fx.draw(c,dt);
    }
    // ---------- what happens ----------
    const next=()=>sv().n%FOSSIL.length;
    function top(){const x=sv();shopB.innerHTML=`<img alt="" src="${slab(next(),x.c).src}"><span>${x.c} / ${NEED}</span>`;}
    function ask(){
      const x=sv();S.q=make(formOf(x.n));S.miss=0;S.sel=-1;S.t0=performance.now();host.dataset.ans=S.q.ans.key;top();
      note.innerHTML=html(S.q);
    }
    function choose(k){
      if(busy||!S.q)return;const q=S.q,x=q.T.find(y=>y.key===k),p=spot(x),z=size(q.form),{W}=at();busy=true;S.phase="walk";Sound.sfx.pop();
      // she stands on the far side of the place, so what is there can be seen; at the edge of the screen, a little above it
      const by=x.p==="by",want=by?x.land.flip:p.x>W/2?-1:1,far=p.x+want*z*(by?.5:.95),off=far<z*.3||far>W-z*.3,side=off?-want:want,base=land(x.land,q.form);S.m.to={x:off?p.x-want*z*.1:far,y:by?p.y-(off?z*.16:0):base.y-2,then(){S.m.dir=-side;S.dig=.9;sfx("brush");later(900,()=>dug(x,p,z));}};
    }
    function dug(x,p,z){
      const q=S.q,ok=x===q.ans;S.hole.push({x:p.x,y:p.y,r:z*.26,key:x.key});
      if(!ok){S.miss++;Sound.sfx.nope();S.phase="ask";busy=false;if(x.n!==q.ans.n)K.rec(q.ans.n,false,S.miss,{confused:x.n});
        // the second time, the first word he missed lights up and is said, and its place glows
        if(S.miss<2)return K.say(LINES.again);const w=["up","side","p","n"].map(k=>x[k]!==q.ans[k]?q.ans[k]:"").filter(Boolean)[0];let lit=w;note.querySelectorAll("b").forEach(e=>{const on=e.dataset.k===w;e.classList.toggle("lit",on);if(on)lit=e.dataset.s;});K.sayWord(lit);return;}
      const s=sv(),i=next();S.phase="found";delete host.dataset.ans;K.rec(q.ans.n,true,S.miss,{ms:performance.now()-S.t0});K.readOne(!S.miss,1);
      s.c++;const whole=s.c>=NEED;if(whole){s.c=0;s.n++;}save();sfx("sparkle");fx.burst(p.x,p.y-10,20,{size:9,speed:190,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});
      S.fly={im:slab(i,whole?NEED:s.c),x:p.x,y:p.y,t:0,then(){fx.burst(at().W-70,40,10,{size:7,speed:120,colors:["#ffd23f","#fff"]});if(whole)show(i);else{top();tide();}}};
    }
    function tide(){S.phase="wash";busy=true;S.wash=.001;S.then=ask;note.innerHTML="\u{1F30A}";sfx("splash");const T=DinoS().tut;if(!T.tide){T.tide=1;save();K.say(LINES.tide);}}
    const over=html=>{if(card)card.remove();card=document.createElement("div");card.className="dnb-o";card.innerHTML=`<div class="dnb-c">${html}</div>`;root.appendChild(card);},close=()=>{if(card){card.remove();card=null;}const f=shut;shut=null;if(f)f();};
    // a whole fossil: what it is, and on to the shelf
    function show(i){
      const f=FOSSIL[i],n=sv().n;S.phase="card";K.pay(f.big?5:2);sfx("levelup");if(f.big)try{confetti();}catch(e){}
      over(`<img alt="" src="${slab(i,NEED).src}"><h2>${f.name}</h2><p>${f.say}</p><button class="dnbtn go" data-ok>\u{1F9FA} Put it in the shop</button>`);
      K.say(f.say);card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();shut=null;shop(i);if(n===FOSSIL.length){K.say(LINES.all);try{confetti();}catch(e){}}};
    }
    function shop(i){
      const n=sv().n;over(`<h2>\u{1F41A} Mary's shop</h2><div class="dnb-g">${FOSSIL.map((f,j)=>`<button data-f="${j}" class="${j<n?"on":""}${j===i?" cur":""}" aria-label="${j<n?f.name:"not found yet"}">${j<n?`<img alt="" src="${slab(j,NEED).src}">`:"?"}</button>`).join("")}</div><p class="dnb-w">${i==null?"":FOSSIL[i].name}</p><button class="dnbtn go" data-ok>\u26CF ${sv().n||sv().c?"Back to the beach":"To the beach"}</button>`);
      const w=card.querySelector(".dnb-w");card.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const j=+e.dataset.f;if(j>=n){Sound.sfx.soft();return;}Sound.sfx.pop();card.querySelectorAll(".cur").forEach(v=>v.classList.remove("cur"));e.classList.add("cur");w.textContent=FOSSIL[j].say;K.say(FOSSIL[j].say);});
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();close();};if(S.phase==="card")shut=()=>{top();tide();};
    }
    shopB.onclick=()=>{if(card||busy)return;Sound.sfx.pop();shop();const T=DinoS().tut;if(!T.shop){T.shop=1;save();K.say(LINES.shop);}};
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss)K.sayWord(w.dataset.s);};
    K.ptr(cv,{down(X,Y){if(busy||!S.q||card)return;const v=S.q.T.map(x=>{const p=spot(x);return[Math.hypot(X-p.x,Y-p.y),x.key];}).sort((a,b)=>a[0]-b[0])[0];if(v[0]<Math.max(64,size(S.q.form)*.7))choose(v[1]);}});
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|ArrowDown|d|s)$/i.test(k)?1:/^(ArrowLeft|ArrowUp|a|w)$/i.test(k)?-1:0,hit=k===" "||k==="Enter";if(!go&&!hit)return;e.preventDefault();if(e.repeat&&hit)return;
      if(card){if(hit)card.querySelector("[data-ok]").click();return;}if(busy||!S.q)return;const n=S.q.T.length;S.key=1;if(go)S.sel=S.sel<0?(go>0?0:n-1):(S.sel+go+n)%n;else if(S.sel>=0)choose(S.q.T[S.sel].key);};
    addEventListener("keydown",kd);S._spot=spot;S._ask=f=>{S.q=make(f);S.miss=0;S.hole=[];host.dataset.ans=S.q.ans.key;note.innerHTML=html(S.q);L.size();};S._busy=()=>busy;
    {const q=at();home(q.W,q.H);}ask();busy=false;S.phase="ask";L.size();const T=DinoS().tut;if(!T.beach){T.beach=1;save();Promise.resolve(K.say(LINES.hello)).then(()=>{if(!dead&&S.phase==="ask"&&!S.miss)K.say(LINES.read);});}else K.say(LINES.read);
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);L.stop();st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.beach={title:"Mary's beach",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(FOSSIL.map(f=>f.say),Object.keys(THING),["up","down","left","right","by","on","in","next"]);
  return{css,voiceLines,open,sv,THING,FOSSIL,NEED,_make:make,_form:formOf,_text:textOf,_S:()=>st};
})();
