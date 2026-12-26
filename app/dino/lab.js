/* ================================================================
   DINO LAB: the museum at night, where a dinosaur comes back
   One canvas (the hall, the platform, the bench) and three acts in it:
   build  - the skeleton is a dashed ghost; he reads the one word on the tag and picks that bone out of the tray. Nothing
            shows where it goes until he has carried the right bone off the bench: then a line and its place light up
   paint  - skin sweeps over the bones; he picks a colour and a pattern (nobody knows most dinosaurs' colours)
   alive  - he taps the parts of its name to charge it up; lights out, eyes open, spotlight, ROAR, its card
   The dinosaur stands at (G.x,G.y), G.h tall, in "stage" space; the view V {x,y,z} is where its feet are on screen and
   the zoom, so a change of act is a camera move. Timers run on the loop's clock (at), so they wait while he rests.
   The save: dinos[id].lab = the bone words already fitted (so leaving half way loses nothing), paint, built.
   ================================================================ */
const DinoLab=(()=>{
  const K=()=>DinoKit,TAU=6.2832;
  const LINE={start:"Read the word. Then drag that bone to its place!",dig:"We need more bones first. Let's go dig!",
    whole:"You did it! All the bones fit!",paint:"Scientists do not know the color of most dinosaurs. So you pick!",paint2:"Nobody knows for sure what color it was. So you pick!",charge:"Now tap the parts of its name to wake it up!",
    read:"You read this one! Which bone is it?",help:"Tap the word to hear it."};
  // the real name cut into the parts he taps; syl in dinos.js says how each part sounds
  const SPLIT={trex:"Ty ran no saur us rex",tri:"Tri cer a tops",anky:"An ky lo saur us",pachy:"Pach y ceph a lo saur us",steg:"Steg o saur us",brachi:"Brach i o saur us",
    allo:"Al lo saur us",diplo:"Dip lod o cus",raptor:"Ve loc i rap tor",proto:"Pro to cer a tops",theri:"Ther i zin o saur us",ovi:"O vi rap tor",
    para:"Par a saur ol o phus",styra:"Sty rac o saur us",gorgo:"Gor go saur us",strut:"Struth i o mim us",tylo:"Ty lo saur us",elasmo:"E las mo saur us",arche:"Arch e lon",ptera:"Pter an o don",
    mam:"Co lum bi an mam moth",saber:"Smi lo don",wolf:"Dire wolf",sloth:"Har lan's ground sloth",
    dime:"Di met ro don",eryo:"Er y ops",boom:"Dip lo cau lus",coty:"Cot y lo rhynch us",
    dunk:"Dunk le os te us",titan:"Ti tan ich thys",clado:"Clad o sel a che",cten:"Cten a can thus",
    micro:"Mi cro rap tor",sino:"Si no saur op ter yx",yuty:"Yu ty rann us",psit:"Psitt a co saur us",
    argen:"Ar gen ti no saur us",giga:"Gi ga no to saur us",carno:"Car no taur us",amarga:"A mar ga saur us",
    spino:"Spi no saur us",sarco:"Sar co su chus",niger:"Ni ger saur us",ouran:"Ou ran o saur us",
    anoma:"A nom a lo car is",trilo:"Tri lo bite",opab:"O pa bin i a",hallu:"Hal lu ci gen i a",
    arthro:"Ar thro pleur a",megan:"Meg a neur a",pulmo:"Pul mo no scor pi us",hylo:"Hy lon o mus",
    coelo:"Coel o phy sis",posto:"Post o such us",desma:"Des mat o such us",drepa:"Dre pan o saur us",
    boa:"Ti tan o bo a",carbo:"Car bon e mys",kelen:"Kel en ken",parac:"Par a cer a ther i um",
    maia:"Mai a saur a",oro:"Or o dro me us",trood:"Tro o don",eini:"Ein i o saur us",
    ichthy:"Ich thy o saur us",plesi:"Ple si o saur us",dimor:"Di mor pho don",sceli:"Scel i do saur us",
    woolly:"Wool ly mam moth",rhino:"Wool ly rhi no",clion:"Cave li on",steppe:"Steppe bi son",
    leael:"Lea el lyn a saur a",austro:"Aus tra lo ven a tor",mutta:"Mut ta bur ra saur us",koola:"Koo la su chus",
    paki:"Pak i ce tus",ambulo:"Am bu lo ce tus",doru:"Dor u don",basilo:"Bas i lo saur us"};
  const says=d=>{const a=d.syl.map(s=>s.toLowerCase());if(d.id==="trex"&&a.length===5)a.push("rex");return a;};
  const chunks=d=>{const s=(SPLIT[d.id]||"").split(" ");return s.length===says(d).length?s:says(d);};
  const COLS=[["#5FAE4B","#D9E8A8"],["#3E8ED0","#CFE8F7"],["#E2703A","#FBE0B0"],["#8E5BC0","#E5D3F5"],["#D94F5C","#FAD0C8"],["#E8B33D","#FFF0C0"],["#2FA79B","#CDEFE3"],["#7A6A5C","#DDD0BE"],["#A5673A","#F0D9B4"],["#E9EDF0","#FFFFFF"],["#4B5D75","#A9BCCB"]];
  const colour=i=>{const c=typeof DinoArt!=="undefined"&&DinoArt.COLORS&&DinoArt.COLORS[i];return c?[c.main,c.belly,c.name]:COLS[i].concat("color "+(i+1));};
  const BONE="#F4E9CF",GOLD="#FFD76A",CYAN="#8FE3FF";

  // ---- the other files, guarded: a missing drawing is a plain shape, a missing sound is one of the valley's ----
  const has=n=>typeof DinoArt!=="undefined"&&typeof DinoArt[n]==="function";
  const PLACE={crest:[.2,1],skull:[.42,.86],jaw:[.44,.72],horn:[.5,.95],beak:[.5,.75],neck:[.3,.75],arm:[.2,.45],claw:[.26,.3],rib:[.08,.6],hip:[-.12,.6],plate:[-.02,.92],leg:[-.06,.25],tail:[-.4,.6],spike:[-.46,.66],club:[-.48,.5],flipper:[.1,.25],shell:[-.05,.7],wing:[-.1,.6],tusk:[.55,.5],fang:[.5,.7],sail:[-.02,.95],fin:[.12,.25],gill:[.34,.6],quill:[.2,.95]};
  function aspect(id){const a=has("aspect")?+DinoArt.aspect(id):0;return a>0?a:1.6;}
  function animal(c,id,o){if(has("draw"))return DinoArt.draw(c,id,o);c.save();c.translate(o.x,o.y);c.fillStyle=o.fill||colour(o.paint?o.paint.c:0)[0];c.beginPath();c.ellipse(0,-o.h*.5,o.h*.6,o.h*.34,0,0,TAU);c.ellipse(o.dir*o.h*.6,-o.h*.8,o.h*.2,o.h*.15,0,0,TAU);c.fill();c.fillRect(-o.h*.2,-o.h*.4,o.h*.14,o.h*.4);c.fillRect(o.h*.1,-o.h*.4,o.h*.14,o.h*.4);c.restore();}
  function shape(c,id,o){if(has("silhouette"))DinoArt.silhouette(c,id,o);else animal(c,id,Object.assign({fill:o.color,t:0,pose:"idle"},o));}
  function place(id,w,o){const p=has("bonePos")&&DinoArt.bonePos(id,w,o);if(p)return p;const q=PLACE[w]||[0,.5];return{x:o.x+q[0]*o.h*1.5,y:o.y-q[1]*o.h,rot:0,size:o.h*.34};}
  function oneBone(c,id,w,o){if(has("bone"))return DinoArt.bone(c,id,w,o);c.save();c.translate(o.x,o.y);c.rotate(o.rot||0);c.fillStyle=BONE;const s=o.size;c.fillRect(-s*.32,-s*.08,s*.64,s*.16);[-1,1].forEach(a=>[-1,1].forEach(b=>{c.beginPath();c.arc(a*s*.34,b*s*.09,s*.12,0,TAU);c.fill();}));c.restore();}
  function skeleton(c,id,o){if(has("skeleton"))return DinoArt.skeleton(c,id,o);WCV.dinos.list.find(d=>d.id===id).bones.forEach(w=>{const on=o.have.indexOf(w)>=0;if(!on&&!o.ghost)return;const p=place(id,w,o);c.save();if(!on)c.globalAlpha=.25;oneBone(c,id,w,p);c.restore();});}
  function sfx(n,alt){try{if(typeof DinoSfx!=="undefined"&&DinoSfx.play)DinoSfx.play(n);else Sound.sfx[alt||"pop"]();}catch(e){}}
  function voice(id,m){try{if(typeof DinoSfx!=="undefined"&&DinoSfx.voice)DinoSfx.voice(id,m);else Sound.sfx.cry("roar");}catch(e){}}
  function music(n){try{if(typeof DinoSfx==="undefined")return;if(n){if(DinoSfx.music)DinoSfx.music(n);}else if(DinoSfx.stop)DinoSfx.stop();}catch(e){}}
  // the lab's own notes: a heartbeat, the charge going up, the hum before the light
  function note(f0,f1,dur,g,type,when){try{const c=Sound.ctx(),t=c.currentTime+(when||0),o=c.createOscillator(),a=c.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.03,dur/3));a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(c.destination);o.start(t);o.stop(t+dur+.03);}catch(e){}}
  const thump=g=>{note(82,40,.17,g||.28);note(68,36,.2,(g||.28)*.75,"sine",.2);};

  // ---- small drawing helpers ----
  const mk=(w,h,k,fn,keep)=>{const c=keep?document.createElement("canvas"):DinoKit.cv(1,1);c.width=Math.max(1,Math.ceil(w*k));c.height=Math.max(1,Math.ceil(h*k));      // the kit frees them when he leaves; keep: the glows stay
    const g=c.getContext("2d");g.scale(k,k);fn(g,w,h);c.w=w;c.h=h;return c;};
  function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  const glows={};
  function glow(c,x,y,r,col,a){const s=glows[col]||(glows[col]=mk(128,128,1,g=>{const q=g.createRadialGradient(64,64,0,64,64,64),n=parseInt(col.slice(1),16),v=(n>>16)+","+(n>>8&255)+","+(n&255);
      q.addColorStop(0,`rgba(${v},1)`);q.addColorStop(.35,`rgba(${v},.45)`);q.addColorStop(1,`rgba(${v},0)`);g.fillStyle=q;g.fillRect(0,0,128,128);},1));
    const o=c.globalAlpha;c.globalAlpha=o*a;c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=o;}
  const SPLAT="M50 6c8 0 9 12 17 13s15-9 22-2-3 15-1 23 11 8 11 16-12 8-15 15 4 18-4 23-13-7-21-7-13 11-22 8-5-15-11-21S6 70 4 61s11-10 13-18-8-16-1-23 15 5 21 1S42 6 50 6z";

  let S=null;
  function mount(body,args){
    const save_=DinoS(),d=K().dino(args.id)||WCV.dinos.list[0],id=d.id,me=save_.dinos[id];
    const root=document.createElement("div");root.className="dnl";body.appendChild(root);
    if(!me.built&&d.bones.some(w=>me.bones.indexOf(w)<0)){
      root.innerHTML='<div class="dnl-wait">\u{1F9B4}</div>';K().say(K().soft(K().dino(id),LINE.dig));
      const h=setTimeout(()=>{if(!Dino.go("dig",{id}))Dino.go("map");},900);return()=>clearTimeout(h);
    }
    root.innerHTML=`<canvas class="dnl-cv"></canvas><div class="dnl-ui"></div>`;
    const cv=root.querySelector("canvas"),ui=root.querySelector(".dnl-ui"),calm=K().calm(),P=K().parts(170),E=K().ease,clamp=K().clamp,lerp=K().lerp,rnd=K().rnd;
    const G={x:0,y:0,h:100},V={x:0,y:0,z:1},VT={x:0,y:0,z:1};
    const within=(v,n)=>v>=0&&v<n?v|0:0,paint={c:within(me.paint.c,COLS.length),p:within(me.paint.p,4)};      // a damaged save still has a colour
    const s=S={id,act:"build",have:[],open:[],bones:[],miss:{},sel:null,drag:null,G,V,W:0,H:0,k:1,t:0,dir:1,paint,charge:0,step:0,dark:0,bench:1,busy:false,dead:false};
    let L=null,timers=[],bg,plat,benchC,ghostC,solidC,darkC,litC,whiteC,beamC,snapC=null,still=false,shake=0,thud=0,flash=0,talk=0,hand=null,keyTag=0;
    const at=(sec,fn)=>timers.push({t:s.t+sec,fn});
    const jolt=n=>{if(!calm)shake=Math.max(shake,n);};
    const tag={};   // word -> its button

    // ---------- the hall, drawn once ----------
    function hall(c,W,H){
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#101B33");g.addColorStop(.62,"#22395A");g.addColorStop(1,"#1A2A44");c.fillStyle=g;c.fillRect(0,0,W,H);
      const fl=G.y-G.h*.12,n=Math.max(3,Math.round(W/230)),cw=W/n;
      for(let i=0;i<n;i++){const x=cw*(i+.5),w=cw*.5,top=H*.07,bot=fl-H*.13;
        c.save();c.beginPath();c.moveTo(x-w/2,bot);c.lineTo(x-w/2,top+w/2);c.arc(x,top+w/2,w/2,Math.PI,0);c.lineTo(x+w/2,bot);c.closePath();
        const q=c.createLinearGradient(0,top,0,bot);q.addColorStop(0,"#27508A");q.addColorStop(1,"#6D9CC4");c.fillStyle=q;c.fill();c.clip();
        for(let j=0;j<11;j++){const u=Math.sin((i*11+j+1)*127.1)*4375.5,v=Math.sin((i*11+j+1)*311.7)*7354.3,a=u-Math.floor(u),b=v-Math.floor(v);c.fillStyle="rgba(255,255,255,"+(.35+.6*b)+")";c.beginPath();c.arc(x-w/2+a*w,top+b*.7*(bot-top),1+a*1.3,0,TAU);c.fill();}
        if(i===n-1){c.fillStyle="#FFF6D8";c.beginPath();c.arc(x+w*.05,top+w*.62,w*.23,0,TAU);c.fill();c.fillStyle="rgba(214,196,150,.5)";[[-.05,-.05,.05],[.08,.04,.035],[0,.11,.025]].forEach(m=>{c.beginPath();c.arc(x+w*(.05+m[0]),top+w*(.62+m[1]),w*m[2],0,TAU);c.fill();});}
        c.fillStyle="#1B3557";c.beginPath();c.moveTo(x-w,bot);for(let j=0;j<=8;j++)c.lineTo(x-w/2+w*j/8,bot-(8+((j*41+i*23)%30)));c.lineTo(x+w,bot);c.fill();c.restore();
        c.strokeStyle="#0C1629";c.lineWidth=7;c.beginPath();c.moveTo(x-w/2,bot);c.lineTo(x-w/2,top+w/2);c.arc(x,top+w/2,w/2,Math.PI,0);c.lineTo(x+w/2,bot);c.closePath();c.stroke();
        c.lineWidth=3.5;c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.moveTo(x-w/2,top+w/2);c.lineTo(x+w/2,top+w/2);c.moveTo(x-w/2,(top+w/2+bot)/2);c.lineTo(x+w/2,(top+w/2+bot)/2);c.stroke();}
      for(let i=0;i<=n;i++){const x=cw*i,q=c.createLinearGradient(x-20,0,x+20,0);q.addColorStop(0,"#16243D");q.addColorStop(.4,"#3B5678");q.addColorStop(1,"#121E34");c.fillStyle=q;c.fillRect(x-17,0,34,fl);c.fillStyle="#2B4362";c.fillRect(x-24,fl-20,48,20);c.fillRect(x-24,H*.035,48,14);}
      const f=c.createLinearGradient(0,fl,0,H);f.addColorStop(0,"#2F4866");f.addColorStop(1,"#131F36");c.fillStyle=f;c.fillRect(0,fl,W,H-fl);
      c.strokeStyle="rgba(150,190,225,.13)";c.lineWidth=2;for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(W/2+i*W*.07,fl);c.lineTo(W/2+i*W*.26,H);c.stroke();}[.1,.28,.55].forEach(q=>{c.beginPath();c.moveTo(0,fl+(H-fl)*q);c.lineTo(W,fl+(H-fl)*q);c.stroke();});
    }
    function platform(c,w,h){const x=w/2,rx=w*.47,ry=h*.27,y=h*.36;
      c.fillStyle="rgba(5,10,22,.45)";c.beginPath();c.ellipse(x,y+h*.36,rx*1.04,ry*.95,0,0,TAU);c.fill();
      const g=c.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,"#5A3B22");g.addColorStop(.45,"#C08A4C");g.addColorStop(1,"#4A2F1B");c.fillStyle=g;c.beginPath();c.ellipse(x,y+h*.28,rx,ry,0,0,Math.PI);c.lineTo(x-rx,y);c.ellipse(x,y,rx,ry,0,Math.PI,0,true);c.closePath();c.fill();
      const t=c.createRadialGradient(x,y,0,x,y,rx);t.addColorStop(0,"#FFF1CC");t.addColorStop(.55,"#D9B983");t.addColorStop(1,"#8E6A43");c.fillStyle=t;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
      c.strokeStyle="rgba(255,236,190,.8)";c.lineWidth=3;c.stroke();c.strokeStyle="rgba(120,80,40,.4)";c.beginPath();c.ellipse(x,y,rx*.86,ry*.84,0,0,TAU);c.stroke();}
    function bench(c,W,H){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#A8713F");g.addColorStop(1,"#5F3B20");c.fillStyle=g;c.fillRect(0,14,W,H);
      c.fillStyle="#D79C5E";c.fillRect(0,0,W,16);c.fillStyle="rgba(40,20,8,.35)";c.fillRect(0,16,W,5);c.strokeStyle="rgba(60,32,14,.28)";c.lineWidth=2;
      for(let i=1;i<5;i++){const y=16+(H-16)*i/5;c.beginPath();c.moveTo(0,y);for(let x=0;x<=W;x+=60)c.lineTo(x,y+Math.sin(x*.013+i*2)*4);c.stroke();}
      for(let i=0;i<5;i++){const p=slot(i);c.fillStyle="rgba(38,20,10,.32)";rr(c,p.x-p.s*.56,p.y-(H0()+0)-p.s*.52,p.s*1.12,p.s*1.04,20);c.fill();c.strokeStyle="rgba(255,214,150,.22)";c.lineWidth=2.5;c.stroke();}}
    const H0=()=>s.H-s.bh,slot=i=>{const w=s.W/5,z=Math.min(w*.84,(s.bh-26)*.92,160);return{x:w*(i+.5),y:s.H-(s.bh-18)/2,s:z};};

    // ---------- sizes: the stage, the views, the pictures kept ----------
    function size(W,H){
      s.W=W;s.H=H;s.k=L?L.k:Math.min(2,window.devicePixelRatio||1);s.wide=W>H*1.08;s.bh=clamp(H*.25,118,200);
      const a=aspect(id);G.y=H-s.bh-(s.wide?48:H*.12);G.x=W/2;G.h=Math.min(G.y-(s.wide?104:150),(s.wide?W*.6:W*.8)/a,H*.5);
      const pw=Math.min(W*.94,Math.max(G.h*a*.92,280)),ph=Math.max(70,Math.min(150,pw*.2));
      [bg,plat,benchC,beamC,ghostC,solidC,snapC,whiteC,darkC,litC].concat(s.bones.map(b=>b.pic)).forEach(c=>{if(c)DinoKit.zero(c);});
      bg=mk(W,H,1,hall);plat=mk(pw,ph,s.k,platform);benchC=mk(W,s.bh+20,s.k,bench);
      beamC=mk(pw,G.y+30,.5,(c,W)=>{const y=G.y+10,q=c.createLinearGradient(0,-20,0,y);q.addColorStop(0,"rgba(255,240,200,.42)");q.addColorStop(1,"rgba(255,236,190,.06)");c.fillStyle=q;c.beginPath();c.moveTo(W/2-34,-20);c.lineTo(W/2+34,-20);c.lineTo(W/2+pw*.5,y);c.lineTo(W/2-pw*.5,y);c.fill();});
      bake();snapC=whiteC=darkC=litC=null;if(s.act!=="build")shapes();
      s.bones.forEach(b=>{const q=slot(b.i);b.hx=q.x;b.hy=q.y;b.hs=q.s;b.p=place(id,b.w,{x:G.x,y:G.y,h:G.h,dir:1});b.pic=null;if(b!==s.drag){b.x=b.hx;b.y=b.hy;}});
      tags();view(true);
    }
    // a drawing of the dinosaur kept as a picture: its box is wider than the body so tails and crests fit
    const kept=fn=>{const w=G.h*aspect(id)*1.35+40,h=G.h*1.5+30,c=mk(w,h,s.k,g=>fn(g,{x:w/2,y:h-20,h:G.h,t:0,pose:"idle",dir:1}));return c;};
    const show=(c,p,dx)=>c.drawImage(p,G.x-p.w/2+(dx||0),G.y-p.h+20,p.w,p.h);
    function bake(){ghostC=s.have.length<5?kept((c,o)=>skeleton(c,id,Object.assign(o,{have:s.have.slice(),ghost:true}))):null;solidC=kept((c,o)=>skeleton(c,id,Object.assign(o,{have:s.have.slice(),ghost:false})));}
    function shapes(){const m=colour(paint.c)[0];darkC=kept((c,o)=>shape(c,id,Object.assign(o,{color:"#1B2E55"})));litC=kept((c,o)=>shape(c,id,Object.assign(o,{color:m})));whiteC=kept((c,o)=>shape(c,id,Object.assign(o,{color:"#FFFFFF"})));}
    function view(now){
      const W=s.W,H=s.H,w=G.h*aspect(id),fit=(ww,hh)=>Math.min(ww/w,hh/G.h);
      if(s.act==="build"){VT.x=G.x;VT.y=G.y;VT.z=1;}
      else if(s.act==="paint"){if(s.wide){VT.x=W/2;VT.y=H*.8;VT.z=Math.min(1.5,fit(W-430,H*.64));}else{VT.x=W/2;VT.y=H*.56;VT.z=Math.min(1.5,fit(W*.9,H*.42));}}
      else if(s.act==="card"){if(s.wide){VT.x=W*.335;VT.y=H*.83;VT.z=Math.min(1.6,fit(W*.62,H*.66));}else{VT.x=W/2;VT.y=H*.5;VT.z=Math.min(1.6,fit(W*.92,H*.4));}}
      else{VT.x=W/2;VT.y=s.wide?H*(s.act==="charge"||s.act==="rise"?.7:.77):H*.62;if(s.step)VT.y+=H*.025*s.step;VT.z=Math.min(Math.min(1.35,fit(W*.76,H*.56))*(1+.13*s.step),(VT.y-14)/(G.h*1.24));}
      if(now)Object.assign(V,VT);
    }
    const onScreen=(x,y)=>[V.x+(x-G.x)*V.z,V.y+(y-G.y)*V.z];

    // ---------- act 1: one tag at the top, its word the only clue. Under it (once they help) a dot for each sound ----------
    const spots={};let word=null,run=0;
    function tags(){if(s.act==="build")s.open.forEach(put);}
    function put(w){const b=tag[w];if(!b)return;spots[w]={x:b.offsetLeft+word.offsetLeft-word.offsetWidth/2+b.offsetWidth/2,y:b.offsetTop+word.offsetTop+b.offsetHeight/2};}
    const W_=w=>K().D().words[w]||K().wordObj(w)||{p:[],t:0};
    function openTag(w){
      if(word)word.remove();word=document.createElement("div");word.className="dnl-word";ui.appendChild(word);
      s.open.push(w);const b=document.createElement("button");b.className="dnl-tag";b.dataset.word=w;b.innerHTML=`<i></i><span>${w}</span><em>\u{1F50A}</em>`;tag[w]=b;
      word.appendChild(b);b.onclick=()=>tapTag(w);root.dataset.ans=w;if(W_(w).t>currentTier())dots(w);put(w);sfx("ping","pop");
    }
    function more(){
      if(s.have.length>=5)return whole();if(s.open.length)return;
      const left=d.bones.filter(w=>s.have.indexOf(w)<0);openTag(left[Math.floor(Math.random()*left.length)]);
    }
    // help that never says the word: a dot for each sound. There from the start for a word above his level, else after a miss
    function dots(w){if(!word||word.querySelector(".dnl-snds"))return;const r=document.createElement("div");r.className="dnl-snds";r.innerHTML=W_(w).p.map((x,i)=>`<button aria-label="Sound ${i+1}">\u25CF</button>`).join("");
      [...r.children].forEach((b,i)=>b.onclick=()=>{talk++;run++;play1(w,i);});word.appendChild(r);tag[w].classList.add("heard");put(w);}
    function play1(w,i){const b=word&&word.querySelectorAll(".dnl-snds button")[i],ph=W_(w).p[i];if(b)b.classList.add("on");const off=()=>{if(b)b.classList.remove("on");};let q=null;try{q=Sound.say("sound:"+ph,ph);}catch(e){}return Promise.resolve(q).then(off,off);}
    // the sounds in order, for him to put together; true when nothing cut in
    async function sounds(w){const my=talk,me=++run,n=W_(w).p.length;for(let i=0;i<n;i++){if(my!==talk||me!==run||s.dead||s.open[0]!==w)return false;await play1(w,i);await new Promise(q=>setTimeout(q,120));}return my===talk&&me===run&&!s.dead&&s.open[0]===w;}
    // a tap on the tag: with a bone lifted, "this one"; with help out, its sounds (and the word after two misses); else reading comes first
    async function tapTag(w){
      if(s.open[0]!==w)return;if(s.sel){const b=s.sel;drop(b,w);return;}
      const b=tag[w];if(!b)return;b.classList.remove("wig");void b.offsetWidth;b.classList.add("wig");
      if(!word.querySelector(".dnl-snds")){sfx("ping","soft");K().say(K().soft(d,LINE.read));return;}
      talk++;if(await sounds(w)&&s.miss[w]>=2)K().sayWord(w);
    }
    // a bone touched while they rest: look at the word
    const nudge=()=>{const t=tag[s.open[0]];if(t){t.classList.remove("wig");void t.offsetWidth;t.classList.add("wig");}sfx("ping","soft");};
    const bone=w=>s.bones.find(b=>b.w===w);
    // the bone in his hand is the tag's, and he has carried it off the bench: only now is its place shown
    const right=b=>!!(b&&b.out&&b.w===s.open[0]),lit=w=>right(s.drag)||s.miss[w]>=2;
    const near=(b,x,y)=>{const p=b.p,t=spots[b.w],r=Math.max(90,p.size*.7);return Math.hypot(x-p.x,y-p.y)<r*1.3||!!t&&Math.hypot((x-t.x)/1.5,y-t.y)<80;};
    function lift(b,x,y,touch){if(s.sel&&s.sel!==b)s.sel.up=0;s.sel=null;s.drag=b;b.out=0;b.up=1;b.fly=null;b.gx=b.x-x;b.gy=b.y-y;b.tx=x;b.ty=y;b.lift=touch?46:14;s.moved=0;s.first=1;hand=null;sfx("pick","pop");
      for(let i=0;i<5;i++)P.add({x:b.x+rnd(-30,30),y:b.y+b.hs*.3,vx:rnd(-60,60),vy:rnd(-50,-10),g:120,life:.5,size:5,color:"#D9B983"});}
    function home(b){b.up=0;b.fly={x0:b.x,y0:b.y,r0:b.r,t:0,d:.42,home:1};}
    function drop(b,w){
      s.drag=null;s.sel=null;b.up=0;talk++;if(!w)return home(b);
      if(w===b.w){b.fly={x0:b.x,y0:b.y,r0:b.r,z0:b.z,t:0,d:.17,snap:1};s.open.splice(s.open.indexOf(w),1);root.dataset.ans=s.open.join(" ");const t=tag[w];delete tag[w];t.classList.add("ok");const o=word;setTimeout(()=>o.remove(),650);return;}
      s.miss[w]=(s.miss[w]||0)+1;K().rec(w,false,s.miss[w],{confused:b.w});home(b);sfx("bonk","boing");
      P.add({x:b.x,y:b.y-50,vy:-34,life:1.5,size:40,color:"#fff",shape:"text",text:b.w});
      const t=tag[w];if(t){t.classList.remove("no");void t.offsetWidth;t.classList.add("no");dots(w);}
      // the bone he chose says its name, then the tag's word is sounded out
      const my=talk,said=K().sayWord(b.w).then(async()=>{if(s.dead||my!==talk)return;if(await sounds(w)&&s.miss[w]===1&&!s.helped){s.helped=1;K().say(LINE.help);}});
      if(s.miss[w]>=3)bone(w).hint=1;
      // the bones rest while the word is sounded out, so listening is quicker than trying one after another
      const rest=s.wait={};let heard=0,slow=0;const go=()=>{if(heard&&slow&&s.wait===rest)s.wait=null;},end=()=>{heard=1;go();};
      said.then(end,end);at(1.8,()=>{slow=1;go();});at(7,()=>{if(s.wait===rest)s.wait=null;});
    }
    // the bone hits its place: this is the feel of the whole act, so everything lands on the same frame
    function snap(b){
      const w=b.w,p=b.p;b.done=1;s.have.push(w);me.lab=s.have.slice();bake();thud=1;jolt(9);sfx("snap","thud");note(150,60,.16,.2,"triangle");
      const last=s.have.length>=5;      // the only bone left needs no reading: no gem, and no score for the word
      if(!last)K().rec(w,true,s.miss[w]||0);K().readOne(!s.miss[w]&&!last,1);at(.12,()=>K().sayWord(w));
      P.add({x:p.x,y:p.y,life:.5,size:Math.max(50,p.size*.6),color:"#FFF6D8",shape:"ring"});P.add({x:p.x,y:p.y,life:.7,size:Math.max(80,p.size),color:GOLD,shape:"ring"});
      P.burst(p.x,p.y,16,{speed:260,life:.6,size:7,shape:"star",colors:[GOLD,"#fff",CYAN]});P.burst(p.x,p.y,12,{speed:130,life:.8,size:9,g:60,colors:["#D9C6A0","#EFE2C4"]});
      // sparks run along the joints to the bones it now touches
      s.have.forEach(o=>{if(o===w)return;const q=bone(o).p;for(let i=1;i<7;i++){const k=i/7;at(k*.28,()=>P.add({x:lerp(p.x,q.x,k),y:lerp(p.y,q.y,k),vy:-20,life:.35,size:6,color:CYAN,shape:"star"}));}});
      for(let i=0;i<8;i++)P.add({x:G.x+rnd(-.4,.4)*G.h,y:G.y,vx:rnd(-70,70),vy:rnd(-30,-5),life:.8,size:9,color:"rgba(230,210,170,.7)"});
      at(.75,more);
    }
    // once: two last bones placed quickly both come here
    function whole(){
      if(s.busy||s.act!=="build")return;s.busy=true;save_.tut.lab=true;save();sfx("levelup","win");K().say(K().soft(d,LINE.whole));thud=1.6;jolt(12);
      d.bones.forEach((w,i)=>at(i*.09,()=>{const p=bone(w).p;P.burst(p.x,p.y,7,{speed:150,shape:"star",size:7,colors:[GOLD,"#fff",CYAN]});}));
      at(1.5,()=>toPaint(true));
    }

    // ---------- act 2: skin, colour, pattern ----------
    function toPaint(sweep){
      s.act="paint";s.busy=!!sweep;s.open=[];root.dataset.ans="";ui.innerHTML="";view(!sweep);if(!sweep)s.bench=0;
      if(sweep){s.sweep=0;sfx("sparkle","chime");note(180,900,1.5,.05,"triangle");}else panel();
    }
    const PAT=['','<path d="M30 14l8 72M50 8l6 84M70 14l4 66" stroke="#0004" stroke-width="9" stroke-linecap="round"/>','<g fill="#0004"><circle cx="34" cy="34" r="9"/><circle cx="62" cy="28" r="7"/><circle cx="54" cy="54" r="11"/><circle cx="30" cy="64" r="7"/><circle cx="72" cy="66" r="8"/></g>','<path d="M12 36q38 18 76 0M10 62q40 18 80 0" fill="none" stroke="#0004" stroke-width="12" stroke-linecap="round"/>'];
    const splat=(c,p)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SPLAT}" fill="${c}"/>${p?PAT[p]:""}<path d="M30 26q8-9 18-9" stroke="#fff9" stroke-width="6" stroke-linecap="round" fill="none"/></svg>`;
    function panel(){
      s.busy=false;const names=(typeof DinoArt!=="undefined"&&DinoArt.PATTERNS)||["plain","stripes","spots","bands"];
      const nm=x=>esc(x&&x.name||x);
      ui.innerHTML=`<div class="dnl-cols">${COLS.map((q,i)=>`<button class="dnl-sp" data-c="${i}" aria-label="${nm(colour(i)[2])}">${splat(colour(i)[0])}</button>`).join("")}</div>
        <div class="dnl-pats">${[0,1,2,3].map(i=>`<button class="dnl-sp" data-p="${i}" aria-label="${nm(names[i])}"></button>`).join("")}<button class="dnl-sp dnl-die" aria-label="Surprise me">\u{1F3B2}</button></div>
        <button class="dnl-go">Done \u2714</button>`;
      ui.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>dip(+b.dataset.c,paint.p,b));ui.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>dip(paint.c,+b.dataset.p,b));
      ui.querySelector(".dnl-die").onclick=e=>surprise(e.currentTarget);ui.querySelector(".dnl-go").onclick=done;marks();if(!me.built)K().say(d.kind?LINE.paint2:LINE.paint);
    }
    function marks(){ui.querySelectorAll("[data-c]").forEach(b=>b.classList.toggle("on",+b.dataset.c===paint.c));
      ui.querySelectorAll("[data-p]").forEach(b=>{b.innerHTML=splat(colour(paint.c)[0],+b.dataset.p);b.classList.toggle("on",+b.dataset.p===paint.p);});}
    // a pick: a blob of paint flies from the button and spreads over the dinosaur from where it hits
    function dip(c,p,btn){
      if(s.act!=="paint"||s.busy)return;const was={c:paint.c,p:paint.p};paint.c=c;paint.p=p;me.paint={c,p};save();marks();sfx("pop","pop");
      const r=btn.getBoundingClientRect(),o=cv.getBoundingClientRect(),m=onScreen(G.x+rnd(-.2,.2)*G.h,G.y-G.h*rnd(.45,.65));
      s.blob={x0:r.left-o.left+r.width/2,y0:r.top-o.top+r.height/2,x1:m[0],y1:m[1],t:0,was:s.wet?s.wet.was:was,col:colour(c)[0]};s.wet=null;s.shown=s.blob.was;
    }
    function surprise(b){if(s.busy)return;b.classList.remove("roll");void b.offsetWidth;b.classList.add("roll");let c,p;do{c=Math.floor(Math.random()*8);p=Math.floor(Math.random()*4);}while(c===paint.c&&p===paint.p);dip(c,p,b);}
    function react(){s.pose="happy";s.poseTo=s.t+1.1;s.turn={t:0,to:-s.dir};if(s.t>(s.cooed||0)){s.cooed=s.t+2.2;voice(id,"happy");}}
    function smear(x,y,dx,dy){
      const q=colour(paint.c);for(let i=0;i<3;i++)P.add({x:x+rnd(-14,14),y:y+rnd(-14,14),vx:dx*5+rnd(-70,70),vy:dy*5+rnd(-90,30),g:380,life:rnd(.4,.8),size:rnd(5,13),color:i%3?q[0]:q[1]});
      if(s.t>(s.sprayed||0)){s.sprayed=s.t+.22;sfx("spray","soft");}s.rub=(s.rub||0)+Math.abs(dx)+Math.abs(dy);if(s.rub>900){s.rub=0;react();P.burst(x,y-30,6,{shape:"heart",speed:90,g:-40,life:1,size:12,colors:["#FF8FA3","#FFC2CC"]});}
      if(Math.random()<.2){(s.drips=s.drips||[]).push({x:(x-V.x)/V.z+rnd(-40,40),y:rnd(6,22),r:rnd(5,13),c:q[0]});if(s.drips.length>36)s.drips.shift();}
    }
    function done(){
      if(s.busy||s.act!=="paint")return;s.busy=true;s.blob=s.wet=null;s.shown=null;sfx("sparkle","chime");
      if(me.built){ui.innerHTML="";s.act="show";s.step=1;s.darkTo=.36;view();at(.5,roar);at(2.4,card);return;}
      wake();
    }

    // ---------- act 3: its name wakes it ----------
    function wake(){
      s.act="charge";s.charge=0;s.fill=0;s.n=0;s.dir=1;s.turn=null;shapes();view();s.darkTo=.72;music(null);
      const ch=chunks(d);ui.innerHTML=`<div class="dnl-name" data-n="${ch.length}">${ch.map((x,i)=>`<button class="dnl-chip${x==="rex"?" dnl-gap":""}" data-i="${i}" style="animation-delay:${.25+i*.07}s"><span>${esc(x)}</span></button>`).join("")}</div>`;
      ui.querySelectorAll(".dnl-chip").forEach(b=>b.onclick=()=>tapChip(+b.dataset.i));next();at(.9,()=>{s.busy=false;if(!s.n)K().say(LINE.charge);});
    }
    const next=()=>ui.querySelectorAll(".dnl-chip").forEach((b,i)=>b.classList.toggle("next",i===s.n));
    function tapChip(i){
      if(s.act!=="charge"||s.full)return;const ch=ui.querySelectorAll(".dnl-chip"),b=ch[i],sy=says(d);if(!b)return;
      if(i!==s.n){b.classList.remove("wig");void b.offsetWidth;b.classList.add("wig");Sound.sfx.soft();return;}
      s.busy=false;s.n++;b.classList.add("lit");next();const r=b.getBoundingClientRect(),o=cv.getBoundingClientRect(),x=r.left-o.left+r.width/2,y=r.top-o.top;
      s.orbs=s.orbs||[];s.orbs.push({x0:x,y0:y,t:0});P.burst(x,y,8,{speed:120,shape:"star",size:7,colors:[GOLD,"#fff"]});
      const f=262*Math.pow(1.122,s.n*1.4);note(f,f*1.5,.3,.09,"triangle");const said=K().say(sy[i],.85);
      if(s.n===sy.length){s.full=1;me.built||(s.newborn=1);me.built=true;save();Promise.race([said,new Promise(q=>setTimeout(q,1500))]).then(()=>{if(!s.dead)at(.35,awaken);});}
    }
    // the big moment. Light goes white, everything goes black, two eyes open, and then the spotlight.
    function awaken(){
      const nm=ui.querySelector(".dnl-name");if(nm)nm.classList.add("join");K().say(d.name);s.act="rise";s.rise=0;s.darkTo=.94;note(70,560,2.5,.07,"sawtooth");note(140,1120,2.5,.05);
      [0,.75,1.4,1.95,2.35].forEach(t=>at(t,()=>{thump(.34);s.beat=1;}));
      at(2.75,()=>{s.act="black";s.dark=s.darkTo=1;ui.innerHTML="";s.eyes=0;});
      at(3.35,()=>thump(.2));at(3.5,()=>{s.eyesOn=1;sfx("ping","pop");});at(4.25,()=>thump(.3));
      at(4.75,()=>{
        s.act="show";s.pose="idle";s.dark=0;s.darkTo=.36;flash=calm?0:1;s.eyesOn=0;s.rays=1;jolt(16);sfx("levelup","fanfare");note(60,38,.9,.3);view(true);
        const m=onScreen(G.x,G.y-G.h*.5);[90,170,280].forEach((z,i)=>P.add({x:m[0],y:m[1],life:.6+i*.15,size:z,color:i?GOLD:"#fff",shape:"ring"}));P.burst(m[0],m[1],44,{speed:520,life:1.1,size:11,shape:"star",colors:[GOLD,"#fff",CYAN,colour(paint.c)[0]]});});
      [5.5,6.1].forEach((t,i)=>at(t,()=>{s.pose="walk";s.step=i+1;view();}));
      [5.85,6.45].forEach(t=>at(t,()=>{sfx("bigstep","thud");note(70,34,.3,.3);jolt(11);thud=.8;for(let i=0;i<14;i++)P.add({x:V.x+rnd(-.5,.5)*G.h*V.z,y:V.y,vx:rnd(-150,150),vy:rnd(-60,-10),life:.9,size:12,color:"rgba(235,215,175,.7)"});}));
      at(6.7,()=>{s.pose="idle";});at(7,roar);at(9.1,card);
    }
    function roar(){
      s.pose="roar";s.poseTo=s.t+1.9;s.roarAt=s.t;s.rays=1;voice(id,"roar");jolt(15);
      const party=["#FFD76A","#FF7F6B","#6FD3C7","#8FB8FF","#fff"];
      for(let j=0;j<3;j++)at(j*.28,()=>{for(let i=0;i<20;i++)P.add({x:rnd(0,s.W),y:-12,vx:rnd(-60,60),vy:rnd(60,220),g:130,life:rnd(1.6,2.8),size:rnd(9,15),shape:"chip",color:party[i%5]});});
    }
    const prize=()=>{if(s.newborn){s.newborn=0;K().pay(5);return true;}};      // also when he leaves before the card
    function card(){
      if(prize())Dino.star(id,0);
      s.act="card";s.busy=false;s.pose="idle";view();music("lab");sfx("whoosh","chime");const f=(WCV.dinos.facts||{})[id]||{},site=WCV.dinos.sites.find(x=>x.dinos.indexOf(id)>=0)||{};
      ui.innerHTML=`<div class="dnl-card"><div class="dnl-in" style="--c:${colour(paint.c)[0]}"><small>${esc(site.period||"")} \u2022 ${esc(site.id==="cerre"?WCV.dinos.facts[id].mya+" million years ago":site.ago||(site.mya||"")+" million years ago")}</small><h2>${esc(d.name)}</h2>
        ${f.name_means?`<p>${esc(f.name_means)}</p>`:""}<button class="dnl-run">Run! \u{1F43E}</button><div><button class="dnl-isl">\u{1F3DD}\uFE0F<br>Island</button><button class="dnl-bk">\u{1F4D6}<br>Field guide</button></div></div></div>`;
      const go=(q,a,b)=>ui.querySelector(q).onclick=()=>{sfx("pop","pop");if(!Dino.go(a,b))Dino.go("map");};go(".dnl-run","run",{id});go(".dnl-isl","park",{focus:id});go(".dnl-bk","book",{id});
      if(s.keys)ui.querySelector(".dnl-run").focus();if(f.alive)K().say(f.alive);
    }

    // ---------- the frame ----------
    function frame(c,dt,t,W,H){
      s.t+=dt;const now=s.t;for(let i=0;i<timers.length;i++)if(timers[i].t<=now){const f=timers.splice(i--,1)[0].fn;f();if(s.dead)return;}
      const e=1-Math.pow(.0025,dt),slow=1-Math.pow(.03,dt);V.x+=(VT.x-V.x)*slow;V.y+=(VT.y-V.y)*slow;V.z+=(VT.z-V.z)*slow;
      s.dark+=((s.darkTo||0)-s.dark)*slow;s.bench+=((s.act==="build"?1:0)-s.bench)*slow;shake*=Math.pow(.004,dt);thud*=Math.pow(.01,dt);flash=Math.max(0,flash-dt*1.5);s.beat=Math.max(0,(s.beat||0)-dt*2.6);
      // the hall stays still when the ground shakes (so no edge shows), and is copied 1:1 while he builds (cheap)
      const bz=1+Math.max(0,V.z-1)*.22;if(s.act!=="black"){const hallAt=g=>g.drawImage(bg,W/2-W*bz/2,H/2-H*bz/2,W*bz,H*bz);
        // standing still (most of the build and the paint) the hall, platform and light are one picture
        still=(s.act==="build"||s.act==="paint")&&shake<=.3&&s.dark<.01&&Math.abs(V.x-VT.x)+Math.abs(V.y-VT.y)<.5&&Math.abs(V.z-VT.z)<.003;
        if(!still){hallAt(c);if(s.act!=="build"&&s.act!=="paint")snapC=null;}else{if(!snapC||snapC.act!==s.act){Object.assign(V,VT);snapC=mk(W,H,s.k,g=>{hallAt(g);g.translate(V.x,V.y);g.scale(V.z,V.z);g.translate(-G.x,-G.y);standing(g);});snapC.act=s.act;}c.drawImage(snapC,0,0,W,H);}}
      c.save();if(shake>.3)c.translate(Math.sin(now*71)*shake,Math.cos(now*83)*shake*.7);
      if(s.dark>.01&&s.act!=="black"){c.fillStyle=`rgba(4,8,20,${s.dark})`;c.fillRect(-20,-20,W+40,H+40);}
      c.save();c.translate(V.x,V.y);c.scale(V.z,V.z);c.translate(-G.x,-G.y);
      if(s.rays&&(s.act==="show"||s.act==="card")){c.save();c.translate(G.x,G.y-G.h*.5);c.rotate(now*.12);const R=Math.max(W,H);for(let i=0;i<11;i++){c.fillStyle=i%2?"rgba(255,226,140,.13)":"rgba(255,255,255,.09)";c.rotate(TAU/11);c.beginPath();c.moveTo(0,0);c.lineTo(R,-R*.12);c.lineTo(R,R*.12);c.fill();}c.restore();}
      if(s.act!=="black"){if(!still)standing(c);
        (s.drips||[]).forEach(q=>{c.fillStyle=q.c;c.beginPath();c.ellipse(G.x+q.x,G.y+q.y-8,q.r,q.r*.4,0,0,TAU);c.fill();});}
      dino(c,dt,now,W,H);c.restore();
      if(s.act==="black")eyes(c,dt);
      motes(c,now,W,H);
      if(s.bench>.01&&(s.act==="build"||s.act==="paint")){const by=H-s.bh+(1-s.bench)*(s.bh+30);c.drawImage(benchC,0,by,W,s.bh+20);}
      if(s.act==="build")build(c,dt,now,W,H,e);
      if(s.act==="paint")brush(c,dt);
      if(s.orbs)for(let i=s.orbs.length-1;i>=0;i--){const o=s.orbs[i];o.t+=dt/.42;const k=E.inout(Math.min(1,o.t)),m=onScreen(G.x,G.y-G.h*.45),x=lerp(o.x0,m[0],k)+Math.sin(k*3.1)*60*(i%2?1:-1),y=lerp(o.y0,m[1],k);glow(c,x,y,52,GOLD,1);glow(c,x,y,22,"#FFFFFF",1);P.add({x,y,life:.35,size:7,color:GOLD});
        if(o.t>=1){s.orbs.splice(i,1);s.charge=Math.min(1,s.charge+1/says(d).length);s.beat=1;thump(.22);jolt(4+s.charge*5);P.add({x:m[0],y:m[1],life:.6,size:G.h*.6*V.z,color:CYAN,shape:"ring"});P.burst(m[0],m[1],10,{speed:240,shape:"star",size:8,colors:[GOLD,"#fff",CYAN]});}}
      P.draw(c,dt);c.restore();
      if(flash>0){c.fillStyle=`rgba(255,255,255,${Math.min(1,flash)})`;c.fillRect(0,0,W,H);}
    }
    // the platform and the light on it, in stage space
    function standing(c){c.globalAlpha=1-s.dark*.55;c.drawImage(plat,G.x-plat.w/2,G.y-plat.h*.36,plat.w,plat.h);if(s.dark<.5){const by=Math.min(0,G.y-V.y/V.z);c.globalAlpha=(1-s.dark*2)*.9;c.drawImage(beamC,G.x-beamC.w/2,by,beamC.w,beamC.h-by);}c.globalAlpha=1;}
    // dust turning in the light: always something moving
    function motes(c,t,W,H){if(s.act==="black")return;c.fillStyle="rgba(255,244,214,.6)";for(let i=0;i<14;i++){const y=((i*97+t*(7+i%4*3))%(H*.8)),x=W/2+Math.sin(i*2.1+t*.25)*W*(.05+.2*y/H);c.globalAlpha=(.25+.3*Math.sin(t+i*1.7))*(1-s.dark*.8);if(c.globalAlpha<=0)continue;c.beginPath();c.arc(x,y,1.4+i%3*.7,0,TAU);c.fill();}c.globalAlpha=1;}
    function body_(c,now,p,extra){const w=s.turn?Math.cos(Math.min(1,s.turn.t)*Math.PI):1,f=s.turn?(w>=0?s.dir:-s.dir):s.dir;
      c.save();c.translate(G.x,G.y);c.scale(Math.max(.08,Math.abs(w))*(1+thud*.03),1-thud*.05);c.translate(-G.x,-G.y);
      animal(c,id,Object.assign({x:G.x,y:G.y,h:G.h,t:now,pose:s.pose||"idle",dir:f,paint:p,mood:s.pose==="happy"?"happy":undefined},extra||{}));c.restore();}
    function dino(c,dt,now,W,H){
      if(s.poseTo&&now>s.poseTo){s.pose="idle";s.poseTo=0;}
      if(s.turn){s.turn.t+=dt/.36;if(s.turn.t>=1){s.dir=s.turn.to;s.turn=null;}}
      if(s.act==="build"){
        c.save();c.translate(G.x,G.y);c.scale(1+thud*.05,1-thud*.07);c.translate(-G.x,-G.y);if(ghostC){c.globalAlpha=.62+.16*Math.sin(now*2.2);show(c,ghostC);c.globalAlpha=1;}show(c,solidC,s.busy&&!calm?Math.sin(now*40)*1.6:0);c.restore();return;}
      if(s.act==="paint"){
        if(s.sweep!=null){ // the light bar: bones on one side of it, skin on the other
          s.sweep+=dt/1.7;const k=E.inout(Math.min(1,s.sweep)),w=solidC.w,x=G.x-w/2+w*k,top=G.y-G.h*1.4;
          c.save();c.beginPath();c.rect(x,top-60,w+60,G.h*2);c.clip();show(c,solidC);c.restore();c.save();c.beginPath();c.rect(G.x-w,top-60,x-G.x+w,G.h*2);c.clip();body_(c,now,paint);c.restore();
          glow(c,x,G.y-G.h*.55,G.h*.7,CYAN,.5);c.fillStyle="#fff";c.fillRect(x-3,top+G.h*.2,6,G.h*1.2);const q=onScreen(x,G.y-rnd(0,G.h));P.add({x:q[0],y:q[1],vx:rnd(-160,-20),vy:rnd(-60,60),life:.6,size:7,shape:"star",color:CYAN});
          if(s.sweep>=1){s.sweep=null;react();sfx("pop","win");jolt(5);panel();}return;}
        if(s.wet){const q=s.wet;q.t+=dt/.5;body_(c,now,q.was);c.save();c.beginPath();const x=(q.x-V.x)/V.z+G.x,y=(q.y-V.y)/V.z+G.y,R=E.out(Math.min(1,q.t))*G.h*aspect(id)*1.15;for(let i=0;i<=20;i++){const a=i/20*TAU,r=R*(1+.09*Math.sin(a*5+1)+.05*Math.sin(a*9));c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.clip();body_(c,now,paint);c.restore();if(q.t>=1)s.wet=null;return;}
        body_(c,now,s.shown||paint);return;}
      if(s.act==="charge"){ // asleep in the dark: the charge fills it from the feet up, like a battery
        if(!darkC)shapes();s.fill+=(s.charge-s.fill)*(1-Math.pow(.02,dt));const z=1+s.beat*.045;c.save();c.translate(G.x,G.y);c.scale(z,z);c.translate(-G.x,-G.y);glow(c,G.x,G.y-G.h*.5,G.h*(.7+s.fill*.5+s.beat*.2),"#4FA8FF",.35+s.fill*.4);
        show(c,darkC);const y=G.y+20-(darkC.h-10)*s.fill*.9;if(s.fill>.01){c.save();c.beginPath();const l=G.x-darkC.w/2,w=darkC.w;c.moveTo(l,G.y+30);for(let i=0;i<=12;i++)c.lineTo(l+w*i/12,y+Math.sin(i*1.3+now*5)*5);c.lineTo(l+w,G.y+30);c.clip();show(c,litC);c.globalAlpha=.25+s.beat*.5;show(c,whiteC);c.restore();}c.restore();
        if(Math.random()<.3+s.fill*.4){const a=rnd(0,TAU),r=G.h*rnd(.8,1.2),m=onScreen(G.x,G.y-G.h*.45);P.add({x:m[0]+Math.cos(a)*r,y:m[1]+Math.sin(a)*r,vx:-Math.cos(a)*r*1.3,vy:-Math.sin(a)*r*1.3,life:.6,size:4+s.fill*4,color:CYAN});}return;}
      if(s.act==="rise"){ // white light, bones and body taking turns, a little faster each beat (never faster than a slow blink)
        if(!whiteC)shapes();s.rise+=dt;const k=Math.min(1,s.rise/2.75),sw=calm?0:.5+.5*Math.sin(s.rise*(4+k*7)),z=(1+s.beat*.06)*(1+k*.08);c.save();c.translate(G.x,G.y);c.scale(z,z);c.translate(-G.x,-G.y);
        glow(c,G.x,G.y-G.h*.5,G.h*(1+k*.9),"#BFE6FF",.5+k*.5);c.globalAlpha=1;show(c,litC);c.globalAlpha=Math.min(1,k*1.6);show(c,whiteC);c.globalAlpha=sw*(1-k)*.9;show(c,solidC);c.restore();c.globalAlpha=1;
        for(let i=0;i<2;i++){const a=rnd(0,TAU),r=G.h*rnd(1,1.6),m=onScreen(G.x,G.y-G.h*.5);P.add({x:m[0]+Math.cos(a)*r,y:m[1]+Math.sin(a)*r,vx:-Math.cos(a)*r*1.8,vy:-Math.sin(a)*r*1.8,life:.5,size:6+k*5,shape:i?"dot":"star",color:i?CYAN:GOLD});}return;}
      if(s.act==="black")return;
      body_(c,now,paint);
      if(s.pose==="roar"&&s.roarAt!=null&&Math.floor((now-s.roarAt)/.16)!==s.ringN){s.ringN=Math.floor((now-s.roarAt)/.16);if(now-s.roarAt<1.4){const o={x:G.x,y:G.y,h:G.h,t:now,pose:"roar",dir:s.dir,paint},q=has("mouth")?DinoArt.mouth(id,o):{x:G.x+G.h*.6,y:G.y-G.h*.8},m=onScreen(q.x,q.y);P.add({x:m[0],y:m[1],vx:s.dir*170,life:.75,size:G.h*V.z*.42,color:"rgba(255,255,255,.8)",shape:"ring"});}}
    }
    // two eyes in the dark: they open slowly, look, blink once
    function eyes(c,dt){
      c.fillStyle="#02040A";c.fillRect(-30,-30,s.W+60,s.H+60);if(!s.eyesOn)return;s.eyes+=dt;
      const o={x:G.x,y:G.y,h:G.h,t:0,pose:"idle",dir:1,paint},q=has("eye")?DinoArt.eye(id,o):has("mouth")?DinoArt.mouth(id,o):{x:G.x+G.h*.6,y:G.y-G.h*.8},m=onScreen(q.x-(has("eye")?0:G.h*.24),q.y-(has("eye")?0:G.h*.12));
      const open=s.eyes<.35?E.out(s.eyes/.35):s.eyes>.62&&s.eyes<.76?.1:1,r=clamp(G.h*V.z*.06,13,26);
      [-1,1].forEach(i=>{const x=m[0]+i*r*1.5;glow(c,x,m[1],r*3.4,GOLD,.55*open);c.fillStyle="#FFE58A";c.beginPath();c.ellipse(x,m[1],r,r*open,0,0,TAU);c.fill();c.fillStyle="#1A1408";c.beginPath();c.ellipse(x+Math.sin(s.eyes*5)*r*.25,m[1],r*.3,r*.78*open,0,0,TAU);c.fill();});
    }
    function brush(c,dt){const b=s.blob;if(!b)return;b.t+=dt/.3;const k=Math.min(1,b.t),x=lerp(b.x0,b.x1,k),y=lerp(b.y0,b.y1,k)-Math.sin(k*Math.PI)*90,r=26+10*Math.sin(k*9);c.fillStyle=b.col;c.beginPath();c.ellipse(x,y,r*1.1,r*.85,k*5,0,TAU);c.fill();P.add({x,y,vx:rnd(-30,30),vy:rnd(0,60),g:300,life:.5,size:8,color:b.col});
      if(k>=1){s.blob=null;s.shown=null;s.wet={x:b.x1,y:b.y1,was:b.was,t:0};sfx("splash","gulp");jolt(5);thud=.7;P.burst(x,y,22,{speed:330,g:600,size:12,life:.7,color:b.col});react();}}
    function pic(b){return b.pic||(b.z0=0,b.pic=(()=>{const z=Math.max(b.hs,b.p.size,96);const q=mk(z*1.16,z*1.16,s.k,(g,w)=>oneBone(g,id,b.w,{x:w/2,y:w/2,size:z,rot:0}));q.z=z;return q;})());}
    function build(c,dt,now,W,H,e){
      // the line from the tag and the lit place, once they are earned
      s.open.forEach((w,i)=>{const p=bone(w).p,q=spots[w];if(!q||!lit(w))return;const R=Math.max(30,Math.min(50,p.size*.4))*(1+.12*Math.sin(now*4+i));
        const dx=q.x-p.x,dy=q.y+30-p.y,l=Math.hypot(dx,dy)||1;if(l>R){c.lineCap="round";c.strokeStyle="rgba(10,18,36,.55)";c.lineWidth=9;c.beginPath();c.moveTo(p.x+dx/l*R,p.y+dy/l*R);c.lineTo(q.x,q.y+30);c.stroke();c.strokeStyle="#fff";c.lineWidth=4;c.stroke();}
        glow(c,p.x,p.y,R*2.2,GOLD,.8);c.strokeStyle="#fff";c.lineWidth=6;c.setLineDash([11,9]);c.lineDashOffset=-now*22;c.beginPath();c.arc(p.x,p.y,R,0,TAU);c.stroke();c.setLineDash([]);});
      let top=null;
      s.bones.forEach(b=>{if(b.done)return;const f=b.fly;let zt=b.hs,rt=b.hr;
        if(f){f.t+=dt/f.d;const k=Math.min(1,f.t);if(f.snap){const q=k*k;b.x=lerp(f.x0,b.p.x,q);b.y=lerp(f.y0,b.p.y,q);b.r=lerp(f.r0,b.p.rot||0,q);b.z=lerp(f.z0,b.p.size,q);if(k>=1){b.fly=null;snap(b);return;}}
          else{const q=E.back(k);b.x=lerp(f.x0,b.hx,q);b.y=lerp(f.y0,b.hy,q)-Math.sin(k*Math.PI)*50;b.r=lerp(f.r0,b.hr,k)+Math.sin(k*TAU)*.25;if(k>=1){b.fly=null;sfx("jump","soft");for(let i=0;i<4;i++)P.add({x:b.x+rnd(-30,30),y:b.y+b.hs*.35,vx:rnd(-60,60),life:.4,size:6,color:"#D9B983"});}}}
        else if(b===s.drag){const v=(b.tx+b.gx*.4-b.x);b.x+=v*(1-Math.pow(1e-9,dt));b.y+=(b.ty+b.gy*.4-b.lift-b.y)*(1-Math.pow(1e-9,dt));rt=(b.p.rot||0)+clamp(v*.02,-.4,.4);zt=Math.max(b.p.size,b.hs*1.12,96);
          if(s.moved>12&&Math.random()<.6)P.add({x:b.x+rnd(-20,20),y:b.y+rnd(-20,20),life:.5,size:5,shape:"star",color:GOLD});}
        else if(b===s.sel){const tx=b.hx,ty=b.hy-22;b.x+=(tx-b.x)*e;b.y+=(ty-b.y)*e;rt=Math.sin(now*5)*.08+b.hr;zt=b.hs*1.12;}
        else{const hop=b.hint?Math.abs(Math.sin(now*4))*16:Math.sin(now*1.6+b.i*1.3)*2.5;b.x=b.hx;b.y=b.hy-hop;}
        if(!(f&&f.snap)){b.z+=(zt-b.z)*e;if(!f)b.r+=(rt-b.r)*e;}
        if(b===s.drag||b===s.sel||f){(top=top||[]).push(b);return;}one(c,b,now);});
      if(top)top.forEach(b=>one(c,b,now,1));
      if(hand)ghostHand(c,now);
    }
    function one(c,b,now,up){const q=pic(b),z=b.z/q.z*q.w;c.globalAlpha=up?.3:.35;c.fillStyle="#0A0603";c.beginPath();c.ellipse(b.x+(up?14:4),b.y+b.z*(up?.62:.4),b.z*(up?.36:.42),b.z*(up?.1:.13),0,0,TAU);c.fill();c.globalAlpha=s.wait?.5:1;
      if(b.hint||b===s.sel||(s.key&&!s.sel&&s.key.b===b))glow(c,b.x,b.y,b.z*.85,GOLD,.75);c.save();c.translate(b.x,b.y);c.rotate(b.r);c.drawImage(q,-z/2,-z/2,z,z);c.restore();c.globalAlpha=1;}
    // the first time only: a hand takes the bone to its place, again and again until he does it
    function ghostHand(c,now){const w=s.open[0];if(!w)return;const b=bone(w),k=((now-hand.t)%2.8)/2.8,m=E.inout(clamp((k-.2)/.5,0,1)),x=lerp(b.hx,b.p.x,m),y=lerp(b.hy,b.p.y,m),a=k<.1?k*10:k>.85?(1-k)/.15:1;
      if(k>.18){const q=pic(b),z=b.hs/q.z*q.w;c.globalAlpha=a*.6;c.drawImage(q,x-z/2,y-z/2,z,z);}c.globalAlpha=a;c.font="64px system-ui,sans-serif";c.textAlign="center";c.textBaseline="top";c.fillStyle="#fff";c.fillText("\u{1F446}",x+8,y+(k<.18?14-k*50:2));c.globalAlpha=1;c.textBaseline="alphabetic";}

    // ---------- hands ----------
    K().ptr(cv,{
      down(x,y,e){
        if(s.act==="build"&&!s.busy){let hit=null,bd=1e9;s.bones.forEach(b=>{if(b.done||(b.fly&&b.fly.snap))return;const q=Math.hypot(x-b.x,y-b.y);if(q<Math.max(62,b.z*.66)&&q<bd){bd=q;hit=b;}});
          if(s.sel&&!hit&&y<H0()&&s.open.length){drop(s.sel,s.open[0]);return;}      // lifted by a tap: a tap up on the skeleton says "this one"
          if(hit&&s.wait){nudge();return;}
          if(hit){s.was=s.sel===hit;s.key=null;lift(hit,x,y,e.pointerType==="touch");}else if(s.sel){home(s.sel);s.sel=null;}return;}
        if(s.act==="paint"&&!s.busy)smear(x,y,0,0);
        else if((s.act==="card"||s.act==="show")&&!s.busy&&Math.abs(x-V.x)<G.h*V.z*aspect(id)*.5&&s.pose!=="roar"){s.pose="happy";s.poseTo=s.t+1.1;voice(id,"happy");P.burst(x,y,7,{shape:"heart",speed:110,g:-60,life:1,size:13,colors:["#FF8FA3","#FFC2CC"]});}
      },
      move(x,y,dx,dy){const b=s.drag;if(b){b.tx=x;b.ty=y;if(y<H0())b.out=1;s.moved+=Math.abs(dx)+Math.abs(dy);}else if(s.act==="paint"&&!s.busy)smear(x,y,dx,dy);},
      // moved about on the bench is only playing; carried off it is his answer, wherever he lets go
      up(x,y,e){const b=s.drag;if(!b)return;const w=s.open[0];if(e.type==="pointercancel"){s.drag=null;home(b);return;}
        if(s.moved<14){s.drag=null;if(s.was)home(b);else{s.sel=b;b.up=1;}return;}
        drop(b,!b.out||!w||b.w===w&&!near(b,b.tx,b.ty)&&!near(b,b.tx+b.gx*.4,b.ty+b.gy*.4-b.lift)?null:w);}
    });
    // keys: arrows choose, space takes and puts
    function key(e){
      if(s.dead||Modes.top()!=="dino"||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase(),l=k==="arrowleft"||k==="a"||k==="arrowup"||k==="w",r=k==="arrowright"||k==="d"||k==="arrowdown"||k==="s",ok=k===" "||k==="enter";if(!l&&!r&&!ok&&k!=="escape")return;
      s.keys=1;if(k==="enter"&&e.target.closest&&e.target.closest("button"))return;      // Enter on a button presses it
      if(s.act==="card")return;e.preventDefault();if(ok&&e.repeat)return;const dv=l?-1:1;
      if(s.act==="build"&&!s.busy&&!s.drag){const left=s.bones.filter(b=>!b.done&&!(b.fly&&b.fly.snap)).sort((a,b)=>a.i-b.i);if(!left.length)return;if(ok&&s.wait){nudge();return;}hand=null;s.first=1;s.key=s.key||{};
        if(s.sel&&!ok){home(s.sel);s.key={b:s.sel};s.sel=null;if(!l&&!r)return;}
        if(!s.sel){let i=left.indexOf(s.key.b);if(l||r){i=i<0?0:(i+dv+left.length)%left.length;s.key={b:left[i]};sfx("pop","soft");}else if(ok&&i>=0){s.sel=left[i];sfx("pick","pop");}else if(ok)s.key={b:left[0]};}
        else if(s.open.length){s.key={};drop(s.sel,s.open[0]);}}
      else if(s.act==="paint"&&!s.busy){if(ok)done();else if(k==="arrowup"||k==="arrowdown"||k==="w"||k==="s"){const p=(paint.p+dv+4)%4;dip(paint.c,p,ui.querySelector(`[data-p="${p}"]`));}else if(l||r){const q=(paint.c+dv+COLS.length)%COLS.length;dip(q,paint.p,ui.querySelector(`[data-c="${q}"]`));}}
      else if(s.act==="charge"&&ok&&!e.repeat)tapChip(s.n);
    }
    window.addEventListener("keydown",key);

    // ---------- begin ----------
    if(me.built)s.have=d.bones.slice();else if(Array.isArray(me.lab))s.have=d.bones.filter(w=>me.lab.indexOf(w)>=0);
    const mix=Read.shuffle(d.bones.slice());
    s.bones=mix.map((w,i)=>({w,i,x:0,y:0,z:90,r:(i%2?.12:-.14),hr:(i%2?.12:-.14),done:s.have.indexOf(w)>=0,p:{x:0,y:0,rot:0,size:90}}));
    if(me.built)s.act="paint";
    const ks=cv.getBoundingClientRect();size(Math.max(1,Math.round(ks.width)),Math.max(1,Math.round(ks.height)));
    L=K().loop(cv,frame,{onSize:(W,H)=>{if(L||W!==s.W||H!==s.H)size(W,H);}});if(L.k&&L.k!==s.k)size(L.W,L.H);
    music("lab");
    if(me.built)toPaint(false);
    else if(s.have.length>=5)at(.4,whole);
    else at(.45,()=>{more();if(!save_.tut.lab&&!s.have.length){hand={t:s.t+.2};K().say(K().soft(d,LINE.start));}else if(!s.have.length)K().say(K().soft(d,LINE.start));});
    return()=>{prize();s.dead=true;talk++;timers=[];L.stop();window.removeEventListener("keydown",key);music(null);if(S===s)S=null;};
  }
  Dino.screens.lab={title:a=>{const d=DinoKit.dino(a.id);return d?d.short:"Dino Lab";},mount};
  const css=`
.dnl{position:absolute;inset:0;overflow:hidden;background:#131F36;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:ui-rounded,system-ui,sans-serif}
.dnl-cv{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none;display:block}
.dnl-ui{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none}.dnl-ui button{pointer-events:auto;font-family:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.dnl-wait{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:96px}
.dnl-word{position:absolute;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:16px;width:max-content;max-width:calc(100% - 16px)}
.dnl-snds{display:flex;gap:8px}.dnl-snds button{width:58px;height:58px;padding:0;border:4px solid #2E2620;border-radius:50%;background:#FFF3D6;color:#C98A12;font-size:24px;line-height:1}.dnl-snds button.on{background:#FFD54A;transform:scale(1.15)}
.dnl-tag{display:flex;align-items:center;min-height:64px;padding:4px 22px 6px 14px;border:3px solid #6B4423;border-radius:30px 14px 14px 30px;background:#FFF4D6;color:#2E2620;font-size:42px;font-weight:800;line-height:1;box-shadow:0 0 0 5px rgba(255,215,106,.45),0 6px 0 rgba(20,10,4,.45);animation:dnlpop .42s cubic-bezier(.3,1.7,.5,1) both}
.dnl-tag i{width:14px;height:14px;border-radius:50%;background:#22395A;border:3px solid #B98246;margin-right:11px;flex:none}.dnl-tag em{display:none;font-size:22px;font-style:normal;margin-left:10px}.dnl-tag.heard em{display:inline}
.dnl-tag.ok{background:#BFF0A8;animation:dnlok .6s ease-in both;pointer-events:none!important}.dnl-tag.no,.dnl-tag.wig{animation:dnlwig .45s}
@keyframes dnlpop{from{transform:scale(0)}}@keyframes dnlok{30%{transform:scale(1.25)}to{transform:scale(0);opacity:0}}@keyframes dnlwig{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
.dnl-cols{position:absolute;left:12px;top:50%;transform:translateY(-50%);display:grid;grid-template-columns:86px 86px;gap:8px}.dnl-cols .dnl-sp{width:86px;height:86px}
.dnl-pats{position:absolute;right:16px;top:44%;transform:translateY(-50%);display:grid;grid-template-columns:92px;gap:8px}
.dnl-sp{width:92px;height:92px;padding:5px;border:0;background:none;border-radius:26px;transition:transform .14s;filter:none}.dnl-sp svg{width:100%;height:100%;display:block;overflow:visible}.dnl-sp:active{transform:scale(.86)}
.dnl-sp.on{background:rgba(255,250,235,.95);transform:scale(1.06);box-shadow:0 0 0 4px #FFD76A}
.dnl-die{font-size:62px;line-height:80px}.dnl-die.roll{animation:dnlroll .5s}@keyframes dnlroll{to{transform:rotate(720deg)}}
.dnl-go,.dnl-run{border:4px solid #2E2620;border-radius:22px;background:#FFD23F;color:#2E2620;font-size:30px;font-weight:900;padding:10px 30px;min-height:68px;box-shadow:0 7px 0 #2E2620}.dnl-go:active,.dnl-run:active{transform:translateY(5px);box-shadow:0 2px 0 #2E2620}
.dnl-go{position:absolute;right:18px;bottom:20px}
.dnl-name{position:absolute;left:8px;right:8px;bottom:7%;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.dnl-chip{min-width:78px;min-height:86px;padding:6px 16px 10px;border:4px solid #3D6EA8;border-radius:20px;background:#17305A;color:#DCEBFF;font-size:46px;font-weight:800;animation:dnlup .45s cubic-bezier(.3,1.6,.5,1) both}
.dnl-chip span{display:block}.dnl-chip.next{background:#FFF4D6;color:#2E2620;border-color:#FFD23F;box-shadow:0 0 0 6px rgba(255,210,63,.35)}.dnl-chip.next span{animation:dnlhop .7s ease-in-out infinite alternate}
.dnl-chip.lit{background:#FFD23F;color:#2E2620;border-color:#fff}.dnl-chip.wig span{animation:dnlshk .35s}
@keyframes dnlup{from{transform:translateY(160px)}}@keyframes dnlhop{to{transform:translateY(-9px)}}@keyframes dnlshk{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.dnl-name.join .dnl-gap{margin-left:16px}.dnl-name.join{gap:0;transition:gap .5s}.dnl-name.join .dnl-chip{min-width:0;padding-left:0;padding-right:0;border-width:4px 0;background:none;border-color:transparent;color:#fff;box-shadow:none;transition:all .5s}
.dnl-card{position:absolute;right:28px;top:50%;width:330px;transform:translateY(-50%);perspective:1100px;pointer-events:auto}
.dnl-in{border:5px solid #2E2620;border-top:22px solid var(--c);border-radius:26px;background:#FFF8E6;color:#2E2620;padding:16px 18px 20px;text-align:center;box-shadow:0 12px 0 rgba(8,14,30,.5);animation:dnlflip .75s cubic-bezier(.25,1.3,.5,1) both}
.dnl-in small{font-size:15px;font-weight:700;color:#6B5A48}.dnl-in h2{margin:6px 0 4px;font-size:33px;line-height:1.08;font-weight:900;overflow-wrap:anywhere}.dnl-in p{margin:0 0 6px;font-size:19px}
.dnl-run{width:100%;margin:10px 0 18px;font-size:36px;min-height:78px}.dnl-in div{display:flex;gap:10px}.dnl-isl,.dnl-bk{flex:1;min-height:64px;padding:6px;border:3px solid #2E2620;border-radius:16px;background:#fff;color:#2E2620;font-size:18px;font-weight:800}
@keyframes dnlflip{from{transform:rotateY(170deg) scale(.4);opacity:0}}
@media (orientation:portrait){.dnl-cols{left:0;right:0;top:auto;bottom:206px;transform:none;grid-template-columns:repeat(8,min(92px,11.6vw));justify-content:center;gap:min(4px,.8vw)}
.dnl-pats{left:0;right:0;top:auto;bottom:104px;transform:none;grid-template-columns:repeat(5,92px);justify-content:center}.dnl-cols .dnl-sp{width:auto;height:min(92px,11.6vw);padding:3px;border-radius:18px}
.dnl-go{right:auto;left:50%;margin-left:-90px;width:180px;bottom:18px}.dnl-card{right:auto;left:50%;top:auto;bottom:26px;margin-left:-190px;width:380px;transform:none}.dnl-name{bottom:12%}}
@media (max-width:480px){.dnl-cols{grid-template-columns:repeat(4,72px);bottom:172px}.dnl-cols .dnl-sp{height:64px;width:72px}.dnl-pats{grid-template-columns:repeat(5,66px);bottom:96px;gap:6px}.dnl-pats .dnl-sp{width:66px;height:66px}.dnl-die{font-size:44px;line-height:54px}
.dnl-word{flex-direction:column;gap:10px}.dnl-chip{font-size:30px;min-width:58px;min-height:64px;padding:4px 10px 6px}.dnl-card{width:330px;margin-left:-165px;bottom:14px}.dnl-in h2{font-size:28px}}
@media (prefers-reduced-motion:reduce){.dnl *{animation-duration:.01s!important;animation-iteration-count:1!important}}`;
  const voiceLines=Object.keys(LINE).map(k=>LINE[k]);
  WCV.dinos.list.forEach(d=>says(d).concat(d.name).forEach(x=>{if(voiceLines.indexOf(x)<0)voiceLines.push(x);}));
  return{css,voiceLines,chunks,says,_S:()=>S};
})();
