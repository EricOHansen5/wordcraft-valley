/* ================================================================
   DINO RUN: he IS the dinosaur he built, running through its own world (screen "run", args {id})
   Tap = jump (hold = higher, again in the air = a second jump), the big button = its power. The sim runs in fixed steps in
   "units" (S.z px each; y is height above the ground) and draws apart from it. The level is made ahead of him from chunks
   by a seeded generator that spaces them by how it is going. Nothing stops him or hurts him: a bump is a wobble.
   WORD GATES are part of the run: he slows to a walk before a tower of paper banners with a word on each, a picture asks,
   and he bursts through the banner he picks. It waits as long as he needs.
   Tests: _S() the state, _skip(seconds) runs the sim, _gate() the banners, _in the inputs.
   ================================================================ */
const DinoRun=(()=>{
  const K=DinoKit,STEP=1/120,FONT='ui-rounded,"SF Pro Rounded",system-ui,sans-serif';
  const LINES={go:"Run, run, run!",jump:"Tap to jump!",power:"Now tap the big button! Use your power!",gate:"Look at the picture. Read the words. Jump at the right one!",
    baby:"A baby hatched! Now it runs with you!",lost:"You found a lost baby! Now it runs with you!",yuck:"Yuck! That is not my food!",home:"You made it to the water. Good running!",best:"That is your best run yet!",
    seaGo:"Swim, swim, swim!",seaJump:"Tap to swim up!",seaBaby:"You found a lost baby! Now it swims with you!",seaHome:"You are home! Good swimming!"};
  // how each one moves: h height, v0..v1 speed, k quick (above 1) or heavy (below 1); heavy ones shake the ground a little
  const MOVE={trex:{h:150,v0:290,v1:370,k:.96,heavy:1},allo:{h:142,v0:300,v1:385,k:1},theri:{h:158,v0:285,v1:360,k:.97},tri:{h:122,v0:285,v1:365,k:.97,heavy:1},
    anky:{h:104,v0:275,v1:350,k:.97,heavy:1},steg:{h:128,v0:275,v1:350,k:.96,heavy:1},brachi:{h:205,v0:255,v1:320,k:.9,heavy:2,zoom:.86},diplo:{h:168,v0:260,v1:325,k:.9,heavy:2,zoom:.86},
    pachy:{h:108,v0:305,v1:390,k:1.03},proto:{h:88,v0:300,v1:380,k:1.03},raptor:{h:94,v0:325,v1:425,k:1.08},ovi:{h:100,v0:325,v1:425,k:1.08},
    para:{h:146,v0:290,v1:370,k:.98},styra:{h:112,v0:285,v1:365,k:.98,heavy:1},gorgo:{h:144,v0:305,v1:390,k:1},strut:{h:126,v0:335,v1:435,k:1.08},
    // the swimmers: air = how many strokes up before they sink to the bottom again. Pteranodon flaps
    tylo:{h:84,v0:290,v1:375,k:.8,air:5},elasmo:{h:112,v0:270,v1:345,k:.78,air:5},arche:{h:124,v0:260,v1:335,k:.78,air:5},ptera:{h:132,v0:295,v1:385,k:.94,air:4},
    mam:{h:158,v0:275,v1:350,k:.95,heavy:1},saber:{h:104,v0:320,v1:420,k:1.06},wolf:{h:98,v0:325,v1:425,k:1.07},sloth:{h:122,v0:255,v1:325,k:.93,heavy:1},
    dime:{h:136,v0:290,v1:375,k:1},eryo:{h:84,v0:280,v1:360,k:.98},boom:{h:86,v0:290,v1:375,k:1.02},coty:{h:122,v0:255,v1:325,k:.93,heavy:1},
    dunk:{h:122,v0:285,v1:370,k:.8,air:5},titan:{h:96,v0:265,v1:340,k:.78,air:5},clado:{h:96,v0:320,v1:420,k:.84,air:5},cten:{h:104,v0:300,v1:390,k:.82,air:5},
    micro:{h:92,v0:315,v1:415,k:1.08},sino:{h:88,v0:330,v1:430,k:1.08},yuty:{h:134,v0:285,v1:375,k:1},psit:{h:98,v0:290,v1:375,k:1.02},
    argen:{h:196,v0:250,v1:315,k:.9,heavy:2,zoom:.84},giga:{h:142,v0:285,v1:375,k:1},carno:{h:130,v0:320,v1:425,k:1.04},amarga:{h:138,v0:270,v1:345,k:.96,heavy:1},
    spino:{h:140,v0:280,v1:365,k:.98},sarco:{h:86,v0:285,v1:370,k:1},niger:{h:126,v0:265,v1:340,k:.97,heavy:1},ouran:{h:140,v0:290,v1:380,k:1},
    anoma:{h:112,v0:300,v1:395,k:.82,air:5},trilo:{h:70,v0:275,v1:355,k:.82,air:5},opab:{h:96,v0:285,v1:370,k:.82,air:5},hallu:{h:112,v0:260,v1:335,k:.8,air:5},
    arthro:{h:62,v0:285,v1:365,k:.98},megan:{h:124,v0:310,v1:405,k:.94,air:4},pulmo:{h:112,v0:295,v1:385,k:1.02},hylo:{h:82,v0:330,v1:430,k:1.08},
    coelo:{h:118,v0:335,v1:440,k:1.08},posto:{h:132,v0:285,v1:370,k:.98},desma:{h:112,v0:270,v1:350,k:.95,heavy:1},drepa:{h:104,v0:300,v1:390,k:1.04},
    boa:{h:92,v0:305,v1:395,k:1.02},carbo:{h:104,v0:260,v1:335,k:.93,heavy:1},kelen:{h:142,v0:335,v1:440,k:1.06},parac:{h:186,v0:260,v1:330,k:.92,heavy:2,zoom:.88},
    maia:{h:142,v0:285,v1:365,k:.98},oro:{h:104,v0:345,v1:450,k:1.1},trood:{h:112,v0:340,v1:445,k:1.1},eini:{h:112,v0:285,v1:365,k:.98,heavy:1},
    ichthy:{h:84,v0:325,v1:425,k:.84,air:5},plesi:{h:104,v0:280,v1:360,k:.8,air:5},dimor:{h:122,v0:300,v1:395,k:.96,air:4},sceli:{h:106,v0:265,v1:345,k:.95,heavy:1},
    woolly:{h:148,v0:275,v1:350,k:.95,heavy:1},rhino:{h:112,v0:290,v1:375,k:.97,heavy:1},clion:{h:102,v0:325,v1:430,k:1.06},steppe:{h:120,v0:300,v1:390,k:1,heavy:1},
    leael:{h:96,v0:350,v1:455,k:1.1},austro:{h:138,v0:315,v1:410,k:1.04},mutta:{h:146,v0:280,v1:360,k:.97},koola:{h:80,v0:275,v1:355,k:.98},
    paki:{h:92,v0:340,v1:440,k:1.08},ambulo:{h:84,v0:275,v1:355,k:.98},doru:{h:88,v0:320,v1:420,k:.84,air:5},basilo:{h:70,v0:300,v1:390,k:.82,air:5}};
  // powers: ob what it clears, reach how far ahead, push extra speed while it lasts, dur seconds
  const POWER={roar:{ob:"rival",reach:430,dur:.8},toot:{ob:"rival",reach:430,dur:.8},spike:{ob:"rival",reach:300,dur:.7},whip:{ob:"rival",reach:360,dur:.7},charge:{ob:"boulder",reach:110,push:1.5,dur:.9},
    club:{ob:"boulder",reach:190,dur:.7},bonk:{ob:"boulder",reach:105,push:1.45,dur:.8},reach:{ob:"vines",reach:330,dur:.9},slash:{ob:"vines",reach:190,dur:.7},
    leap:{ob:"wide",reach:60,dur:1.25},dig:{ob:"boulder",reach:130,push:1.2,dur:1},dash:{ob:"reeds",reach:110,push:1.7,dur:.9},
    ram:{ob:"boulder",reach:110,push:1.5,dur:.9},crunch:{ob:"boulder",reach:200,dur:.7},gulp:{ob:"vines",reach:300,dur:.9},glide:{ob:"wide",reach:60,dur:1.6},stomp:{ob:"boulder",reach:230,dur:.9},
    swim:{ob:"wide",swim:1,reach:60,push:1.9,dur:1.7},munch:{ob:"vines",reach:190,dur:.9},roll:{ob:"boulder",reach:110,push:1.6,dur:1.1},snip:{ob:"vines",reach:200,dur:.8},hook:{ob:"wide",reach:60,dur:1.3},coil:{ob:"boulder",reach:130,push:1.2,dur:1}};
  const ICON={roar:'<path d="M12 44c0-16 10-26 24-26l10 8-12 6 12 8-12 12z"/><path d="M54 22q8 12 0 26M62 14q14 20 0 42" fill="none"/>',toot:'<path d="M4 30h22L56 12v44L26 40H4z"/><path d="M62 24q8 10 0 20" fill="none"/>',charge:'<path d="M8 50q4-22 28-22l8-20 4 22 16-10-8 20 2 12z"/>',
    club:'<path d="M8 58L36 32" fill="none"/><circle cx="46" cy="24" r="16"/><path d="M34 12l-6-6M60 38l6 6" fill="none"/>',bonk:'<path d="M14 54V36a22 22 0 0 1 44 0v18z"/><path d="M36 8V2M16 14l-5-5M56 14l5-5" fill="none"/>',
    spike:'<path d="M8 58q20-4 34-20l20-32-6 38q-14 16-48 14z"/><path d="M38 40L20 14l24 14z"/>',reach:'<path d="M20 62V28q0-18 18-18h18l6 8-10 6H38q-4 0-4 6v32z"/><path d="M46 2v-4" fill="none"/>',
    whip:'<path d="M8 56q30 6 30-18T62 10" fill="none"/><path d="M54 4l12 4-8 10z"/>',leap:'<path d="M6 50Q30-4 64 34" fill="none"/><path d="M52 34h14V20z"/>',dig:'<path d="M10 10h12v22q14-4 14 8 0 20-20 20T2 44z" transform="translate(14 0)"/><path d="M6 64h58" fill="none"/>',
    slash:'<path d="M12 58Q14 26 30 6 26 36 12 58zM30 60Q32 28 48 8 44 38 30 60zM48 62Q50 30 66 10 62 40 48 62z"/>',dash:'<path d="M30 12l30 24-30 24V46H18V26h12z"/><path d="M4 28h8M4 36h8M4 44h8" fill="none"/>',
    gulp:'<path d="M64 12Q34 0 14 16 2 26 4 36q2 12 12 20 20 14 48 4L30 36z"/><path d="M56 28v1M66 36v1M54 44v1" fill="none"/><path d="M28 20v1" fill="none"/>',
    stomp:'<path d="M24 2h20v26q12 2 14 14H20q-2-8 4-14z"/><path d="M4 52h12M24 52h20M52 52h12M8 36l-6-6M66 30l-6 6" fill="none"/>',
    swim:'<path d="M4 30Q22 8 46 18l18-12v32L46 28Q22 40 4 30z"/><path d="M16 26v1M4 50q8-8 16 0t16 0 16 0 16 0M4 62q8-8 16 0t16 0 16 0 16 0" fill="none"/>',
    munch:'<path d="M8 12h42q14 0 14 14v6H8zM8 58h42q14 0 14-14v-4H8z"/><path d="M16 32v8M26 32v8M36 32v8M46 32v8M56 32v8" fill="none"/>',
    coil:'<path d="M10 60h38q14 0 14-12T48 36H28q-10 0-10-9t10-9h16" fill="none" stroke-width="9"/><path d="M40 6h14l10 10-10 10H40z"/>',
    hook:'<path d="M32 6v24q0 24-14 24-10 0-10-12" fill="none" stroke-width="8"/><path d="M2 44l6-14 9 11z"/><circle cx="32" cy="8" r="6"/>',
    snip:'<path d="M6 44q2-20 22-20l28-14-12 18 22-4-26 20q-10 14-30 8z"/><path d="M10 58q14 6 26-4" fill="none"/>',
    roll:'<circle cx="38" cy="34" r="24"/><path d="M38 34q10-2 8-12t-18-6-10 20 20 16 22-14M2 22h8M0 34h8M2 46h8" fill="none"/>',
    ram:'<path d="M4 34Q14 14 38 16q20 2 28 16-8 14-28 16Q14 50 4 34z"/><path d="M4 34L-4 22M4 34l-8 12M50 26v2" fill="none"/>',crunch:'<path d="M8 30Q14 4 36 4t28 26q-14-6-28 0-14-6-28 0z"/><path d="M8 40q14 6 28 0 14 6 28 0-6 20-28 20T8 40z"/>',
    glide:'<path d="M36 40L4 14q22-6 32 12Q46 8 68 14z"/><path d="M36 40v16M22 52l-8 8M50 52l8 8" fill="none"/>'};
  const css=`
.dnrun{position:absolute;inset:0;overflow:hidden;touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
.dnrun canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.dnrhud{position:absolute;left:12px;right:12px;top:8px;display:flex;gap:10px;align-items:center;pointer-events:none}
.dnrpill{display:flex;align-items:center;gap:6px;background:rgba(255,250,240,.94);border:3px solid #2e2620;border-radius:999px;padding:3px 13px 3px 7px;font-weight:900;font-size:22px;color:#2e2620;min-height:44px}
.dnrpill img,.dnrpill canvas,.dnrpill svg{position:static;width:32px;height:32px;object-fit:contain}.dnrpill.pop{animation:dnrpop .25s}@keyframes dnrpop{40%{transform:scale(1.16)}}
.dnrway{position:relative;flex:1;height:16px;border:3px solid #2e2620;border-radius:12px;background:rgba(255,250,240,.75)}.dnrway i{position:absolute;inset:0;border-radius:8px;background:#ffc53d;transform-origin:0 50%;transform:scaleX(0)}
.dnrway b{position:absolute;top:-6px;width:12px;height:22px;margin-left:-6px;border:3px solid #2e2620;border-radius:7px;background:#fff}.dnrway b.on{background:#5fc25a}
.dnrpow{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;border:5px solid #2e2620;background:radial-gradient(circle at 38% 28%,#ffd978,#f59a2d 58%,#d9702a);
 color:#2e2620;font-family:inherit;font-weight:900;font-size:25px;line-height:1;box-shadow:0 8px 0 rgba(0,0,0,.4);padding:0;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition:opacity .2s}
.dnrpow svg{width:56px;height:56px;fill:#fffaf0;stroke:#2e2620;stroke-width:5;stroke-linejoin:round;stroke-linecap:round;overflow:visible;pointer-events:none}.dnrpow:active,.dnrpow.on{transform:translateY(6px);box-shadow:0 2px 0 rgba(0,0,0,.4)}
.dnrpow.wait{opacity:.55}.dnrpow.now{animation:dnrnow .5s ease-in-out infinite alternate}@keyframes dnrnow{to{transform:scale(1.13);box-shadow:0 8px 0 rgba(0,0,0,.4),0 0 0 10px rgba(255,240,150,.75)}}.dnrpow.off{opacity:0;pointer-events:none}
.dnrbub{position:absolute;width:172px;height:160px;border:5px solid #2e2620;border-radius:34px;background:#fffaf0;display:flex;align-items:center;justify-content:center;box-shadow:0 7px 0 rgba(0,0,0,.3);animation:dnpop .3s cubic-bezier(.2,1.5,.5,1);padding:0;touch-action:none}
.dnrbub::after{content:"";position:absolute;left:62px;bottom:-24px;border:12px solid transparent;border-top-color:#2e2620;border-bottom:0;transform:scale(1.3)}.dnrbub svg,.dnrbub img{width:132px;height:132px;object-fit:contain;pointer-events:none}
.dnrtap{position:absolute;font-size:74px;line-height:1;pointer-events:none;margin:-10px 0 0 -30px;animation:dnrtap .8s ease-in-out infinite;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}@keyframes dnrtap{50%{transform:translateY(-24px) scale(1.12)}}
.dnrend{position:absolute;left:50%;top:5%;width:min(560px,94%);max-height:92%;overflow:auto;transform:translate(-50%,0);background:#fbf6ec;border:5px solid #2e2620;border-radius:32px;padding:14px 18px 18px;text-align:center;color:#2e2620;box-shadow:0 10px 0 rgba(0,0,0,.35);animation:dnrin .35s cubic-bezier(.2,1.4,.5,1)}
@keyframes dnrin{from{opacity:0;transform:translate(-50%,-20%) scale(.8)}}.dnrst{font-size:72px;line-height:1.1;letter-spacing:6px}.dnrst span{display:inline-block;filter:grayscale(1) opacity(.28)}.dnrst span.on{filter:none;animation:dnrstar .5s cubic-bezier(.2,1.8,.5,1) backwards}
@keyframes dnrstar{from{transform:scale(0) rotate(-90deg)}}.dnrrow{display:flex;justify-content:center;gap:12px;margin:8px 0 14px;flex-wrap:wrap}.dnrrow .dnrpill{font-size:26px;min-height:54px}.dnrrow .dnrpill.on{background:#ffe58a}
.dnrend .dnbtn{margin:0 5px}@media(max-width:500px){.dnrpow{width:104px;height:104px;font-size:21px}.dnrpow svg{width:44px;height:44px}.dnrbub{width:120px;height:112px}.dnrbub svg,.dnrbub img{width:90px;height:90px}.dnrst{font-size:52px}.dnrend .dnbtn{padding:8px 11px;font-size:18px}}
@media(prefers-reduced-motion:reduce){.dnrpow.now,.dnrtap{animation:none}.dnrpow.now{box-shadow:0 0 0 10px rgba(255,240,150,.9)}}`;
  const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const FALL={jump:"boing",land:"thud",bigstep:"thud",bonk:"thud",whoosh:"soft",munch:"pop",splash:"pop",egg:"pop",pop:"pop",sparkle:"chime",levelup:"win",step:""};
  const snd=n=>{try{if(typeof DinoSfx!=="undefined"){DinoSfx.play(n);return;}}catch(e){}try{FALL[n]&&Sound.sfx[FALL[n]]();}catch(e){}};
  const art=()=>typeof DinoArt!=="undefined"&&DinoArt.draw,scn=()=>typeof DinoScene!=="undefined"&&DinoScene.prop;
  let S=null,api=null;
  const fallbackId=()=>{const b=Dino.built();let id=b[b.length-1];const l=DinoS().last;if(l&&b.indexOf(l)>=0)id=l;return id||WCV.dinos.list[0].id;};

  // ---------- the words on the banners ----------
  const SAME=[["hat","cap"],["cup","mug"],["rock","stone"],["log","wood","stick"],["pot","pan"],["bug","bee","ant"],["boat","ship","sub"],["car","van","cab","jeep"],["jam","jar"],["dog","pup"],["hen","chick"],["pig","hog"],["bed","cot"],["net","web"],["meat","ham"],["jet","plane"],["truck","van","car","jeep","cab"],["duck","bird","chick","hen","hawk"],["star","night","moon"],["fox","wolf"],["rain","cloud"],["shirt","coat"],["tree","leaf"],["bed","sleeping"],["snow","ice"]];
  // two words one picture could mean: a pair above, one of the game's own pairs, or one inside the other (pot, teapot)
  const inside=(a,b)=>b.length>=a.length+3&&b.indexOf(a)>=0;
  const near=(a,b)=>SAME.some(g=>g.indexOf(a)>=0&&g.indexOf(b)>=0)||inside(a,b)||inside(b,a)||!!(Read.near&&Read.near(a,b));
  function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;let j=0;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;return Math.max(a.length,b.length)-i-j;}
  function looks(w,n,rnd){
    let tier=3;try{tier=currentTier();}catch(e){}
    const all=[];allWords().forEach(x=>{if(x.w!==w&&!x.tricky&&!/[^a-z]/.test(x.w)&&x.t<=tier+1&&all.indexOf(x.w)<0&&!near(x.w,w)&&!(WORD_ART[x.w]&&WORD_ART[x.w]===WORD_ART[w]))all.push(x.w);});
    const sc=all.map(x=>[lev(x,w)+(x[0]===w[0]?0:.3)+rnd()*.8+(x.length===w.length?0:.4),x]).sort((a,b)=>a[0]-b[0]);return sc.slice(0,n).map(x=>x[1]);
  }
  // one gate's question: a word of his level, one of this dinosaur's bones, or a food; {ans,opts,pic,bone}
  function question(gi,id,n,used,rnd){
    let tier=3;try{tier=currentTier();}catch(e){}
    const D=WCV.dinos,mk=(w,look,pic)=>{const opts=[w].concat(look.slice(0,n-1));for(let i=opts.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),q=opts[i];opts[i]=opts[j];opts[j]=q;}used.push(w);return{ans:w,opts,pic};};
    try{
      if(gi===1&&typeof DinoArt!=="undefined"&&DinoArt.svgBone){const b=K.dino(id).bones.filter(w=>D.words[w]&&D.words[w].t<=tier+2&&used.indexOf(w)<0);
        if(b.length){const w=b[Math.floor(rnd()*b.length)],h=DinoArt.svgBone(id,w);if(h)return mk(w,D.words[w].look,h);}}
      if(gi===3&&typeof DinoScene!=="undefined"&&DinoScene.html){const f=D.foods.filter(x=>x.t<=tier+1&&x.look&&x.look.length>=2&&used.indexOf(x.w)<0);
        if(f.length){const x=f[Math.floor(rnd()*f.length)],h=DinoScene.html(x.art,132);if(h)return mk(x.w,x.look,h);}}
    }catch(e){}
    let w=null;for(let i=0;i<12;i++){w=Read.word().w;if(used.indexOf(w)<0&&w.length<9)break;}
    return mk(w,looks(w,n-1,rnd),drawWord(w,"q"));
  }

  // ---------- the state ----------
  function fresh(id,seed){
    const d=K.dino(id),m=Object.assign({h:120,v0:290,v1:370,k:1},MOVE[id]),sv=DinoS().dinos[id],f=WCV.dinos.facts[id]||{};let asp=1.8;try{asp=DinoArt.aspect(id)||asp;}catch(e){}
    let good=(f.food||[]).filter(x=>typeof x==="string");if(!good.length)good=d.diet==="meat"?["meat"]:d.diet==="plants"?["leaf","fern","berry"]:["berry","egg","leaf"];
    // a tiny tree does not look like food: those are leaves here
    good=good.map(x=>["conifer","ginkgo","cycad","horsetail","bush"].indexOf(x)>=0?"leaf":x).filter((x,i,a)=>["egg","nest","log","rock"].indexOf(x)<0&&a.indexOf(x)===i);if(!good.length)good=["berry"];
    const site=Math.max(0,WCV.dinos.sites.findIndex(s=>s.dinos.indexOf(id)>=0)),bad=d.diet==="meat"?["leaf",site===1||site===6?"fern":"berry"]:d.diet==="plants"?["meat","fish"]:["flower"];
    const len=82*(m.v0+m.v1)/2,first=!DinoS().tut.run;
    const sea=!!d.swim,look=WCV.dinos.sites[site].id==="tar"?6:WCV.dinos.sites[site].id==="pond"?7:WCV.dinos.sites[site].id==="ohio"?8:WCV.dinos.sites[site].id==="china"?9:WCV.dinos.sites[site].id==="patag"?10:WCV.dinos.sites[site].id==="sahara"?11:WCV.dinos.sites[site].id==="burgess"?12:WCV.dinos.sites[site].id==="joggins"?13:WCV.dinos.sites[site].id==="ghost"?14:WCV.dinos.sites[site].id==="cerre"?15:WCV.dinos.sites[site].id==="eggmt"?16:WCV.dinos.sites[site].id==="lyme"?(sea?17:18):WCV.dinos.sites[site].id==="yukon"?19:WCV.dinos.sites[site].id==="polar"?20:WCV.dinos.sites[site].id==="whale"?(sea?17:11):site===4&&!sea?5:site,pup=d.kind==="mammal"||!!d.wet;if(sea)bad.splice(0,2,"weed","sponge");      // look: whose ground and dust; the shore of the old sea is 5, the Ice Age 6, the red mud from before the dinosaurs 7, the first fishes' sea 8, the cool forest by the lake 9, the warm plain of the giants 10, the big river 11, the strange sea 12, the forest of the giant bugs 13, the red mud of the first dinosaurs 14, the hot swamp after the dinosaurs 15, the high plain of the nests 16, the sea of the Jurassic Coast 17 and its islands 18, the snow of the Frozen North 19, the dark forest of the Polar Night 20; pup = it finds lost babies, not eggs
    return{sea,pup,look,world:look===5?"shore":look===18?"isle":WCV.dinos.sites[site].id==="whale"&&!sea?"sahara":WCV.dinos.sites[site].id,id,d,m,asp,w:asp*m.h,sv,good,bad:bad.filter(x=>good.indexOf(x)<0),pw:POWER[d.power]||POWER.roar,rnd:mul(seed),seed,site,
      mode:"run",t:0,x:0,y:0,px:0,py:0,vy:0,v:m.v0*.4,on:true,jumps:0,coy:0,buf:0,hold:false,spring:false,swim:false,mud:false,slow:0,inv:0,boost:0,wob:0,sq:0,sqv:0,yuck:0,eat:0,stop:0,
      pt:0,pcd:0,pn:0,anim:0,step:0,len,end:len,items:[],next:520,chunk:0,since:0,bag:[],gx:[.11,.29,.48,.67,.86].map(k=>k*len),gi:0,used:[],gates:[],g:null,hop:null,
      diff:sv.runs?.35:.1,bumps:0,row:0,clean:0,food:0,foodAll:0,combo:0,babies:[],eggs:0,first:0,words:0,smash:0,cam:-200,cy:0,shake:0,dim:0,
      trail:new Float32Array(1024),teach:null,tutJ:first,tutP:first,ft:0,over:false,said:{}};
  }

  // ---------- the level ----------
  const add=(k,x,o)=>{const it=Object.assign({k,x,a:0,w:60,h:60,on:true,seed:S.rnd()},o||{});S.items.push(it);if(k==="food")S.foodAll++;return it;};
  const food=(x,a,bad)=>add(bad?"yuck":"food",x,{a,n:bad?S.bad[Math.floor(S.rnd()*S.bad.length)]:S.good[Math.floor(S.rnd()*S.good.length)]});
  const arc=(x,w,n,a0,h)=>{for(let i=0;i<n;i++){const q=(i+.5)/n;food(x+w*q,a0+Math.max(0,S.m.h-105)*.8+h*Math.sin(q*Math.PI));}};
  const V=()=>K.lerp(S.m.v0,S.m.v1,K.clamp(S.next/S.len,0,1)),air=()=>.95*V();
  const CH={
    // a wavy trail up and down through the water
    wave(x){for(let i=0;i<13;i++)food(x+60+i*66,150-105*Math.cos(i*.62));if(S.diff>.3)food(x+60+5*66,30,1);return 920;},
    line(x){const n=5+Math.floor(S.rnd()*3);for(let i=0;i<n;i++)food(x+i*62,34);return n*62;},
    log(x,o){add("log",x+170,Object.assign({w:84,h:46},o));arc(x+170-air()*.42,air()*.84,5,70,105);return 340;},
    rock(x){add("rock",x+170,{w:70,h:54});arc(x+170-air()*.42,air()*.84,5,70,105);return 340;},
    two(x){const d=air()*1.12;add("log",x+160,{w:84,h:46});add("rock",x+160+d,{w:66,h:48});food(x+160,150);food(x+160+d,150);food(x+160+d/2,36);return 320+d;},
    mud(x){add("mud",x+60,{w:250,h:10});arc(x+30,310,6,70,120);return 380;},
    river(x){const x0=x+90,g=112,s=140;add("river",x0,{w:g*3+s*2});[0,1].forEach(i=>{add("plat",x0+g+i*(g+s),{a:-4,w:s,h:26,log:1});food(x0+g+i*(g+s)+s*.35,42);food(x0+g+i*(g+s)+s*.7,42);});arc(x0-30,g+60,2,110,40);return g*3+s*2+200;},
    spring(x){add("spring",x+90,{w:110,h:62});const v=V(),k=S.m.k,T=.67/k;for(let i=1;i<8;i++){const t=i*.15/k,a=t<T?980*k*t-750*k*k*t*t:320-1200*k*k*(t-T)*(t-T);food(x+90+v*t,Math.max(50,a+50));}
      add("egg",x+90+v*T*.98+20,{a:330,w:44,h:50});return 90+v*1.25;},
    ledge(x,egg){add("plat",x+110,{a:122,w:430,h:30});for(let i=0;i<5;i++)food(x+160+i*70,158);if(egg)add("egg",x+500,{a:122,w:44,h:50});if(S.diff>.3)food(x+300,34,1);return 600;},
    high(x){add("plat",x+90,{a:118,w:270,h:30});add("plat",x+400,{a:228,w:400,h:30});[0,1,2].forEach(i=>food(x+140+i*75,154));[0,1,2,3].forEach(i=>food(x+450+i*75,264));add("egg",x+758,{a:228,w:44,h:50});for(let i=0;i<4;i++)food(x+460+i*80,34);return 860;},
    yuck(x){food(x,34);food(x+62,34);food(x+215,34,1);food(x+290,34,1);arc(x+120,250,4,110,70);food(x+400,34);return 440;},
    nest(x){add("egg",x+120,{w:44,h:50,nest:1});return 240;},
    vine(x){add("river",x+260,{w:520});add("vine",x+470,{a:440,w:10,h:300});food(x+150,120);food(x+200,170);arc(x+700,240,4,190,60);return 860;},
    tree(x){add("tree",x+210,{w:120,h:400});for(let i=0;i<5;i++)food(x+130+i*40,300+(i%2)*34).hang=true;return 420;},
    power(x,teach){const o=S.pw.ob;
      if(S.pw.swim){add("river",x+200,{w:620,wide:1,teach});for(let i=0;i<7;i++)add("food",x+300+i*70,{a:-52,n:"fish"});return 940;}
      if(o==="wide"){add("river",x+200,{w:470,wide:1,teach});arc(x+230,430,6,170,70);return 780;}
      add("pob",x+330,{ob:o,w:o==="reeds"?120:96,h:o==="vines"?300:130,teach});for(let i=0;i<3;i++)food(x+i*62,34);return 480;}
  };
  // three words every time: two is a coin toss, and a miss still leaves a choice
  function gate(){const x=S.next+640,q=question(S.gi,S.id,3,S.used,S.rnd);
    const g=add("gate",x,Object.assign(q,{gi:S.gi,w:240,h:108,alts:[68,190,312],dead:[],wig:[0,0,0],torn:-1,miss:0,ready:false}));S.gates.push(g);S.gi++;
    for(let i=0;i<8;i++)food(x+170+i*70,34+Math.max(0,150-i*36));S.next=x+820;S.since=9;
    if(S.items.filter(i=>i.k==="egg"&&i.on).length+S.eggs<S.gi+1)S.next+=CH.nest(S.next);}   // always enough eggs for the star
  function make(){
    while(S.next<S.x+2600&&S.next<S.end-500){
      if(S.gi<S.gx.length&&S.next>=S.gx[S.gi]){gate();continue;}
      const x=S.next,c=S.chunk++;let L;
      if(c===0)L=CH.line(x);
      else if(c===1)L=CH.log(x,{teach:S.tutJ});
      else if(c===2)L=CH.nest(x);
      else if(c===3)L=CH.power(x,S.tutP);
      else if(S.since>=4){L=CH.power(x);S.since=0;}
      else{
        if(!S.bag.length){const small=S.m.h<112;S.bag=S.sea?["log","rock","spring","ledge","ledgeEgg","high","yuck","wave","nest","log","rock","wave"].concat(S.diff>.3?["two"]:["line"]):["log","rock","mud","river","spring","ledge","ledgeEgg","high","yuck","tree",small?"vine":"nest"].concat(S.diff>.3?["two"]:["line"]);
          for(let i=S.bag.length-1;i>0;i--){const j=Math.floor(S.rnd()*(i+1)),q=S.bag[i];S.bag[i]=S.bag[j];S.bag[j]=q;}}
        const k=S.bag.pop();L=k==="ledgeEgg"?CH.ledge(x,1):CH[k](x);S.since++;}
      S.next=x+L+V()*K.lerp(1.15,.5,S.diff);
    }
    if(S.next>=S.end-500&&!S.fin&&S.gi>=S.gx.length){S.fin=true;S.end=Math.max(S.end,S.next+200);if(!S.sea)add("river",S.end+360,{w:235,pond:1});}
    else if(S.next>=S.end-500&&S.gi<S.gx.length)S.end=S.next+1600;
  }

  // ---------- the inputs ----------
  function press(){if(!S||S.over)return;if(S.teach==="jump"){S.teach=null;S.tutJ=false;S.v=S.tv;S.help=1;api&&api.hint();}else if(S.teach)return;S.buf=.16;S.hold=true;}
  function release(){if(S)S.hold=false;}
  function power(){
    if(!S||S.over||S.mode!=="run"||S.pt>0||S.pcd>0||S.teach==="jump")return false;
    if(S.teach==="power"){S.teach=null;S.v=S.tv;S.tutP=false;DinoS().tut.run=1;try{save();}catch(e){}api&&api.hint();}
    const p=S.d.power,P=S.pw;S.pt=P.dur;S.pcd=P.dur+.45;S.pn++;S.sqv+=2.5;
    if(p==="roar"||p==="toot"){try{DinoSfx.voice(S.id,"roar");}catch(e){}shake(7);for(let i=0;i<3;i++)fx({x:S.x+S.w*.5,y:-(S.y+S.m.h*.75),vx:420+i*130,shape:"ring",size:34+i*14,color:"#fff6d0",life:.55});}
    else if(P.swim){snd("splash");puff(S.x,S.y,6);}
    else if(P.ob==="wide"){S.vy=Math.max(S.vy,640*S.m.k);S.on=false;S.swim=false;S.jumps=1;snd("whoosh");puff(S.x,S.y,8);}
    else snd("whoosh");
    // food up in the trees falls to him
    S.items.forEach(it=>{if(it.hang&&it.x>S.x-120&&it.x<S.x+560){it.hang=false;it.fly=.001;it.fx=it.x;it.fa=it.a;}if(it.k==="tree"&&Math.abs(it.x-S.x-200)<420){it.shk=1;for(let i=0;i<9;i++)fx({x:it.x+K.rnd(-70,70),y:-K.rnd(250,380),vx:K.rnd(-40,40),vy:40,g:160,life:1.3,size:9,color:K.pick(["#6fae4a","#8cc65a","#4f8f3c"]),shape:"chip"});}});
    return true;
  }
  function pick(i){
    const g=S&&S.g;if(!g||S.mode!=="gate"||!g.ready||S.hop||i<0||i>=g.opts.length||g.dead[i])return false;
    const ok=g.opts[i]===g.ans;S.hop={i,ok,t:0,x:S.x,y:S.y,g};snd("jump");S.sqv+=3;g.sel=-1;puff(S.x,S.y,6);return true;
  }

  // ---------- the sim ----------
  const fx=p=>{if(api)api.fx.add(p);},shake=n=>{if(!K.calm())S.shake=Math.max(S.shake,n);};
  const puff=(x,y,n)=>{if(S.sea){for(let i=0;i<n;i++)fx({x:x+K.rnd(-40,30),y:-y-K.rnd(4,30),vx:K.rnd(-90,-10),vy:K.rnd(-130,-50),g:-40,vr:0,life:K.rnd(.5,1),size:K.rnd(4,9),color:"rgba(226,247,255,.85)"});return;}for(let i=0;i<n;i++)fx({x:x+K.rnd(-34,30),y:-y-4,vx:K.rnd(-130,-10),vy:K.rnd(-70,-10),g:90,life:.5,size:K.rnd(7,14),color:["rgba(236,220,186,.8)","rgba(236,220,186,.8)","rgba(240,196,150,.8)","rgba(214,206,186,.8)","#eee","rgba(240,226,190,.8)","rgba(226,214,170,.8)","rgba(232,176,148,.8)","#eee","rgba(224,218,196,.8)","rgba(226,176,140,.8)","rgba(236,212,164,.8)"][S.look]||"#eee"});};
  const word=(t,c,x,y)=>fx({x:x==null?S.x+30:x,y:y==null?-(S.y+S.m.h+36):y,vy:-60,shape:"text",text:t,size:34,color:c||"#fff",life:1});
  const river=x=>{for(const it of S.items)if(it.k==="river"&&x>it.x+10&&x<it.x+it.w-14)return it;return null;};
  const sayOnce=(k,t)=>{if(S.said[k])return;S.said[k]=1;K.say(t);};
  function jump(v,second){S.vy=v*S.m.k;S.on=false;S.swim=false;S.coy=0;S.buf=0;S.spring=!!S.help;S.help=0;S.jumps=second?S.jumps+1:1;S.sqv+=second?3:4.2;snd(S.sea?"whoosh":"jump");puff(S.x,S.y,second?4:7);if(second)fx({x:S.x,y:-S.y,shape:"ring",size:30,color:"#fff",life:.35});}
  function bump(it){
    S.wob=.75;S.slow=.75;S.inv=1.5;S.combo=0;S.bumps++;S.row++;S.clean=0;if(S.on){S.vy=250;S.on=false;S.jumps=1;}
    if(S.row>=2)S.diff=Math.max(-.35,S.diff-.22);word("Oops!","#ffe58a");snd("bonk");
    it.on=false;it.hit={t:0,vx:S.v+190,vy:330};S.babies.forEach(b=>{b.hop=.5+Math.random()*.2;});
    if(it.k==="pob"){if(it.ob==="rival")flee(it);else if(it.ob!=="boulder")it.gone=.001;}
  }
  function flee(it){it.on=false;it.run=.001;fx({x:it.x,y:-190,shape:"text",text:"!",size:54,color:"#ffe58a",life:.8});}
  function cleared(it){
    S.clean++;if(S.clean>=4){S.clean=0;S.row=0;S.diff=Math.min(1,S.diff+.12);}
    it.on=false;S.smash++;word(["Wow!","Yes!","Pow!"][S.smash%3],"#fff");S.sqv+=2;
    if(it.ob==="rival"){flee(it);snd("sparkle");}
    else if(it.ob==="boulder"&&S.d.power==="dig"){it.on=false;snd("pop");}
    else{it.gone=.001;snd(it.ob==="boulder"?"bonk":"whoosh");if(it.ob==="boulder"){shake(9);if(!K.calm())S.stop=.075;}
      const c=it.ob==="boulder"&&S.id!=="sarco"?S.id==="psit"?["#a5673a","#c98a55","#7a4a28"]:["#8d8578","#b0a896","#6d665b"]:S.id==="sarco"&&it.ob==="boulder"?["#8a6242","#b08658","#5f4229"]:S.d.power==="gulp"?["#f2a596","#e98a7c","#ffd0c0"]:["#5c9b43","#85c25a","#3f7a35"];for(let i=0;i<18;i++)fx({x:it.x+K.rnd(-30,40),y:-K.rnd(10,it.h),vx:K.rnd(60,460),vy:K.rnd(-420,-40),g:900,life:.9,size:K.rnd(9,24),color:c[i%3],shape:"chip"});}
    for(let i=0;i<3;i++){const f=food(it.x+40+i*30,90+i*34);f.fly=.001;f.fx=f.x;f.fa=f.a;f.late=i*.09;}
  }
  function eat(it){
    it.on=false;it.done=true;S.food++;S.combo++;S.eat=.28;snd("munch");const m=mouth();
    for(let i=0;i<4;i++)fx({x:m.x,y:m.y,vx:S.v*.6+K.rnd(-120,120),vy:K.rnd(-160,20),g:500,life:.4,size:6,color:S.d.diet==="meat"?"#ff9b7a":"#a6dc6a"});
    if(S.combo%10===0){word("x"+S.combo,"#ffd84d");snd("sparkle");}
  }
  // his mouth, in drawing units (y down)
  function mouth(){try{const m=DinoArt.mouth(S.id,{x:S.x,y:-S.y,h:S.m.h,t:S.anim,dir:1,pose:"run"});if(m&&isFinite(m.x)&&isFinite(m.y))return m;}catch(e){}return{x:S.x+S.w*.4,y:-(S.y+S.m.h*.75)};}
  function hatch(it){it.on=false;it.done=true;S.eggs++;S.babies.push({x:it.x,y:it.a,t:0,hop:0,c:S.babies.length});snd(S.sea||S.pup?"pop":"egg");fx({x:it.x,y:-it.a-60,vy:-50,shape:"heart",size:16,color:"#ff7aa0",life:1.1});
    for(let i=0;i<9;i++)fx({x:it.x,y:-it.a-24,vx:K.rnd(-190,240),vy:K.rnd(-280,-60),g:800,life:.7,size:S.sea||S.pup?8:11,color:S.sea||S.pup?"#e2f7ff":"#f6ecd4",shape:S.sea||S.pup?"dot":"chip"});word("+1","#ffb7cd",it.x,-it.a-90);sayOnce("baby",S.sea?LINES.seaBaby:S.pup?LINES.lost:LINES.baby);}
  function enterGate(g){S.mode="gate";S.g=g;S.hold=false;api&&api.gate(g);if(!DinoS().tut.runGate){DinoS().tut.runGate=1;K.say(LINES.gate);}else snd("ping");}

  function sim(dt){
    S.t+=dt;S.px=S.x;S.py=S.y;const s=S,k=s.m.k;
    if(s.teach){s.v+=(0-s.v)*Math.min(1,dt*9);return;}
    if(s.stop>0){s.stop-=dt;return;}
    ["coy","buf","slow","inv","boost","wob","yuck","eat","pt","pcd"].forEach(n=>{if(s[n]>0)s[n]=Math.max(0,s[n]-dt);});
    if(s.mode!=="done")make();
    if(s.hop){hop(dt);trail();babies(dt);return;}
    // how fast
    const pushing=s.pt>0&&s.pw.push;let want=K.lerp(s.m.v0,s.m.v1,K.clamp(s.x/s.len,0,1))*(s.boost>0?1.6:1)*(s.slow>0?.5:1)*(s.mud&&!s.boost?.62:1)*(s.swim?s.pw.swim?.95:.62:1)*(pushing?s.pw.push:1);
    if(s.mode==="gate"){const g=s.g,d=g.x-(250+s.w*.12)-s.x;want=Math.min(want,Math.max(0,d*2.4));if(d<14&&!g.ready&&s.on){g.ready=true;g.t0=s.t;}}
    else if(s.mode==="finish"){s.ft+=dt;const d=s.end+320-s.w*.42-s.x;want=Math.min(want*.8,Math.max(0,d*1.6));if(s.ft>1&&d<30&&!s.arr){s.arr=s.ft;api&&api.arrive();}}
    s.v+=(want-s.v)*Math.min(1,dt*(s.mode==="run"?7:12));
    if(s.vine){swing(dt);trail();babies(dt);return;}
    s.x+=s.v*dt;
    // jumping
    if(s.buf>0){if(s.on||s.coy>0||s.swim)jump(s.swim?700:760);else if(s.jumps<(s.m.air||2)&&s.y<(s.sea?250:380)&&s.mode!=="gate")jump(660,1);}
    const glide=s.pw.ob==="wide"&&!s.pw.swim&&s.pt>0,g=(glide?620:s.vy>0?(s.hold||s.spring?1500:2900):2400)*k*k;
    if(s.swim){const w=s.pw.swim&&river(s.x),q=-26+Math.sin(s.t*6)*3-(w?46*K.clamp((w.x+w.w-60-s.x)/170,0,1):0);s.vy+=((q-s.y)*90-s.vy*9)*dt;s.y+=s.vy*dt;if(Math.random()<dt*14)fx({x:s.x-20+K.rnd(-30,50),y:8,vx:K.rnd(-120,40),vy:-120,g:420,life:.5,size:7,color:"#d8f4ff"});}
    else if(!s.on){s.vy-=g*dt;if(glide&&s.vy<-90)s.vy=-90;if(s.sea&&s.vy<-330)s.vy=-330;s.y+=s.vy*dt;}
    // what holds him up
    const r=river(s.x);let sup=null;
    if(s.vy<=0||s.on)for(const it of s.items)if(it.k==="plat"&&s.x>it.x-16&&s.x<it.x+it.w+16&&s.y<=it.a+.5&&s.py>=it.a-9){sup=it;break;}
    const floor=sup?sup.a:!r?0:null;
    if(s.on){if(floor===null||s.y>floor+1){s.on=false;s.coy=.13;s.vy=0;s.jumps=0;}}
    else if(s.vy<=0&&floor!==null&&s.y<=floor){land(floor,sup);}
    else if(floor===0&&s.y<0){s.y=0;if(s.swim){s.swim=false;s.vy=230;s.y=1;s.jumps=1;puff(s.x,0,5);}else land(0,null);}
    if(!s.on&&!s.coy&&!s.jumps&&!s.swim)s.jumps=1;
    if(r&&!s.swim&&s.y<-14&&!sup){s.swim=true;s.vy*=.35;s.jumps=0;s.combo=0;word("Splash!","#bfefff");snd("splash");for(let i=0;i<16;i++)fx({x:s.x+K.rnd(-40,50),y:4,vx:K.rnd(-200,260),vy:K.rnd(-420,-120),g:900,life:.8,size:K.rnd(6,13),color:i%2?"#d8f4ff":"#8fd4ee"});}
    s.mud=false;
    contact(dt);trail();babies(dt);
    // steps
    if(s.sea){if(Math.random()<dt*(s.on?5:11))fx({x:s.x+s.w*.4,y:-s.y-s.m.h*.6,vx:K.rnd(-40,20),vy:K.rnd(-120,-60),g:-30,vr:0,life:1,size:K.rnd(3,7),color:"rgba(226,247,255,.8)"});}
    else if(s.on&&s.v>60){s.step+=s.v*dt;const L=s.m.h*(s.m.heavy===2?1.25:.95);if(s.step>L){s.step-=L;snd(s.m.heavy?"bigstep":"step");if(s.m.heavy)shake(s.m.heavy===2?3.2:1.5);puff(s.x-s.w*.15,s.y,s.m.heavy||s.boost?3:1);}}
    if(s.boost>0&&Math.random()<dt*34)fx({x:s.x-s.w*.4,y:-s.y-K.rnd(10,s.m.h),vx:-60,life:.5,size:9,color:K.pick(["#ffd84d","#fff","#ff9b52","#8be3ff"]),shape:"star"});
    if(s.mode==="run"&&s.fin&&s.x>=s.end){api&&api.end();s.mode="finish";s.boost=0;}
  }
  function land(a,on){const v=-S.vy;S.y=a;S.vy=0;S.on=true;S.jumps=0;S.spring=false;if(v>160){S.sqv-=Math.min(7,v/130);puff(S.x,a,Math.min(9,Math.round(v/110)));if(v>420){snd("land");if(S.m.heavy)shake(3.5*S.m.heavy);}}if(on)on.dip=1;}
  function trail(){S.trail[(S.x>>3)&1023]=S.y;}
  function babies(dt){S.babies.forEach((b,i)=>{b.t+=dt;if(b.hop>0)b.hop=Math.max(0,b.hop-dt);const tx=S.x-S.w*.2-24-i*36;b.ox=b.x;if(b.t<.45)return;const d=tx-b.x;b.x+=d*Math.min(1,dt*(b.t<1.6?3.5:9));
    const a=Math.max(-14,S.trail[((b.x+30)>>3)&1023]||0);b.y+=(a-b.y)*Math.min(1,dt*22);});}
  function contact(dt){
    const s=S,hw=Math.min(46,s.w*.17),lo=s.x-hw,hi=s.x+hw+s.w*.05,pw=s.pt>0,m=mouth(),big=s.boost>0;
    for(let i=0;i<s.items.length;i++){const it=s.items[i];
      if(it.x+(it.w||0)<s.x-900&&it.k!=="gate"||it.x<s.x-1500){s.items.splice(i--,1);continue;}
      if(it.x>s.x+700)continue;
      if(it.dip>0)it.dip=Math.max(0,it.dip-dt*3);
      if(it.k==="food"||it.k==="yuck"){
        if(it.done)continue;
        if(it.fly){if(it.late>0){it.late-=dt;continue;}it.fly+=dt*2.6;const q=Math.min(1,it.fly),e=q*q;it.x=K.lerp(it.fx,m.x,e);it.a=K.lerp(it.fa,-m.y,e)+Math.sin(q*3.14)*50;if(q>=1)eat(it);continue;}
        if(it.hang)continue;
        const cx=K.clamp(it.x,lo-14,Math.max(hi,m.x)),near=Math.abs(it.x-cx)<26&&it.a>s.y-(pw?130:34)&&it.a<s.y+s.m.h+34;
        if(near){if(it.k==="food"){it.fly=.55;it.fx=it.x;it.fa=it.a;}else{it.done=true;s.yuck=1.1;s.combo=0;if(!s.yk||s.t-s.yk>1.2){s.yk=s.t;word("Yuck!","#c8f08a");}snd("pop");it.hit={t:0,vx:s.v+140,vy:380};sayOnce("yuck",LINES.yuck);}}
        continue;}
      if(!it.on)continue;
      if(it.k==="gate"){if(s.mode==="run"&&it.torn<0&&s.x>it.x-900&&s.x<it.x)enterGate(it);continue;}
      if(it.k==="egg"){if(it.x>lo-30&&it.x<Math.max(hi,m.x)+16&&s.y<it.a+70&&s.y+s.m.h>it.a)hatch(it);continue;}
      if(it.k==="mud"){if(s.on&&s.y<4&&s.x>it.x&&s.x<it.x+it.w){s.mud=true;if(Math.random()<dt*22)fx({x:s.x+K.rnd(-30,40),y:-4,vx:K.rnd(-160,60),vy:K.rnd(-220,-80),g:800,life:.5,size:K.rnd(6,12),color:S.look===6?"#241c18":"#6b4a2f"});}continue;}
      if(it.k==="spring"){if(s.vy<=0&&s.y<it.h&&hi>it.x-20&&lo<it.x+it.w*.5+10&&!s.swim){s.vy=980*s.m.k;s.on=false;s.jumps=1;s.spring=true;s.sqv+=6;it.sq=1;snd("jump");try{Sound.sfx.boing();}catch(e){}word(s.sea?"Whoosh!":"Boing!","#d6ff9a");}continue;}
      if(it.k==="vine"){const tx=it.x-215;if(!it.used&&Math.abs(s.x+20-tx)<34&&s.y>24&&!s.on&&s.mode==="run"){it.used=true;s.vine={it,t:0,fx:s.x,fy:s.y};snd("whoosh");word("Whee!","#fff");}continue;}
      if(it.k==="river"){if(it.wide&&it.teach&&s.tutP&&s.on&&it.x-s.x<70)teach("power");continue;}
      if(it.teach&&it.k==="log"&&s.tutJ&&it.x-s.x<125+hw){teach("jump");continue;}
      if(it.k==="pob"){
        if(it.teach&&s.tutP&&it.x-s.x<Math.max(170+hw,s.pw.reach*.75)&&!s.boost)teach("power");
        if((pw&&it.x-s.x<s.pw.reach+s.w*.3||big&&it.x-s.x<70)&&it.x>s.x-60){cleared(it);continue;}
      }
      if(it.k==="log"||it.k==="rock"||it.k==="pob"){
        const L=it.x-it.w*.36,R=it.x+it.w*.36;
        if(hi>L&&lo<R&&s.y<it.h-10){
          if(pw&&s.d.power==="dig"){continue;}
          if(big||pw&&(s.pw.push||it.x>s.x)){it.on=false;it.hit={t:0,vx:s.v+330,vy:420};snd("bonk");continue;}
          if(s.inv<=0&&s.mode==="run")bump(it);
        }else if(R<lo&&!it.past){it.past=1;s.clean++;if(s.clean>=4){s.clean=0;s.row=0;s.diff=Math.min(1,s.diff+.1);}}
      }
    }
  }
  function teach(w){if(S.teach||S.mode!=="run")return;S.teach=w;S.tv=Math.max(S.v,S.m.v0);S.hold=false;if(w==="jump"){S.tutJ=true;}else S.pt=S.pcd=0;      // the clock stops here, so a power still cooling down would never be ready
    api&&api.hint(w);K.say(w==="jump"?(S.sea?LINES.seaJump:LINES.jump):LINES.power);}
  // a vine over a river: he holds on, swings across and is thrown on
  function swing(dt){const s=S,v=s.vine,it=v.it;v.t+=dt/1.05;const q=Math.min(1,v.t),th=K.lerp(-.8,.85,K.ease.inout(q)),L=it.h,tx=it.x+L*Math.sin(th),ta=it.a-L*Math.cos(th)-s.m.h*.62,b=Math.min(1,v.t*5);
    it.th=th;s.x=Math.max(s.x,K.lerp(v.fx,tx,b));s.y=K.lerp(v.fy,ta,b);s.on=false;s.swim=false;s.tilt=-th*.5;if(q>=1||(s.buf>0&&q>.6)){s.vine=null;it.let=s.t;s.vy=520;s.buf=0;s.jumps=1;s.spring=true;s.inv=.6;}}
  function hop(dt){
    const s=S,h=s.hop,g=h.g,T=h.ok?.42:.36,ta=g.alts[h.i]-s.m.h*.45;h.t+=dt;
    if(!h.back){const q=Math.min(1,h.t/T);s.x=K.lerp(h.x,g.x-(h.ok?0:s.w*.42),q);s.y=K.lerp(h.y,Math.max(0,ta),K.ease.out(q))+Math.sin(q*3.14)*34;s.vy=300*(1-2*q);
      if(q<1)return;
      const w=g.opts[h.i],ms=(s.t-g.t0)*1000;
      if(h.ok){
        s.hop=null;s.mode="run";s.g=null;g.torn=h.i;g.on=false;s.boost=2.2;s.inv=2.4;s.vy=260;s.on=false;s.jumps=1;s.words++;const first=!g.miss;if(first)s.first++;
        K.rec(g.ans,true,g.miss,{ms});K.readOne(first,1);K.sayWord(g.ans);snd("levelup");shake(8);if(!K.calm())s.stop=.06;word(first?"Super!":"Yes!","#ffd84d",g.x+230,-g.alts[h.i]-90);
        for(let i=0;i<30;i++)fx({x:g.x+K.rnd(-60,60),y:-g.alts[h.i]+K.rnd(-40,40),vx:K.rnd(40,620),vy:K.rnd(-380,160),g:560,life:1.1,size:K.rnd(9,19),color:["#fff8e4","#ffc53d","#ff7a59","#7ed0ff","#9be07a"][i%5],shape:i%4?"chip":"star"});
        api&&api.gate(null);api&&api.way();
      }else{h.back=true;h.t=0;h.x2=s.x;h.y2=s.y;g.miss++;g.dead[h.i]=true;g.wig[h.i]=1;K.rec(g.ans,false,g.miss,{confused:w});try{Sound.sfx.boing();}catch(e){}s.yuck=.7;s.sqv-=5;api&&api.missed(g,w);}
    }else{const q=Math.min(1,h.t/.5);s.x=K.lerp(h.x2,h.x,q);s.y=K.lerp(h.y2,0,q*q)+Math.sin(q*3.14)*46;if(q>=1){s.y=0;s.vy=0;s.on=true;s.jumps=0;s.sqv-=3;puff(s.x,0,6);s.hop=null;}}
  }

  // ---------- the screen ----------
  function mount(b,args){
    const id=args.id&&K.dino(args.id)?args.id:fallbackId(),dn=DinoS();
    S=fresh(id,args.seed||(Math.random()*1e9|0));
    const siteId=S.world,sea=S.sea,ok=(v,n)=>v>=0&&v<n?v|0:0,paint={c:ok(S.sv.paint.c,DinoArt.COLORS.length),p:ok(S.sv.paint.p,4)},P=S.d.power,me0=S,SHELL=S.look===12?"wiwax":S.look===8?"coil":"clam",CRACK=S.sea?SHELL:S.id==="psit"?"cone":S.id==="sarco"||S.id==="carbo"?"log":"boulder";let talk=0,owed=0;
    b.innerHTML=`<div class="dnrun" data-ans=""><canvas></canvas><div class="dnrhud"><span class="dnrpill" data-f></span><span class="dnrpill" data-b></span><span class="dnrway"><i></i></span></div>
      <button class="dnrpow" aria-label="${P}"><svg viewBox="0 0 70 66">${ICON[P]||ICON.roar}</svg><span>${P}</span></button></div>`;
    const root=b.querySelector(".dnrun"),cv=root.querySelector("canvas"),pow=root.querySelector(".dnrpow"),way=root.querySelector(".dnrway"),bar=way.querySelector("i"),F=root.querySelector("[data-f]"),B=root.querySelector("[data-b]");
    const parts=K.parts(150),off=[],timers=[];let bub=null,tap=null,card=null,z=1,W=1,H=1,gy=1,sprites={},tile=null,acc=0,hf=-1,hb=-1,hw=0,L=null,dpr=1;
    const later=(f,ms)=>timers.push(setTimeout(f,ms)),on=(el,ev,f,o)=>{el.addEventListener(ev,f,o);off.push(()=>el.removeEventListener(ev,f,o));};
    const htm=(n,fb)=>{try{const h=DinoScene.html(n,64);if(h)return h;}catch(e){}return fb;};
    F.innerHTML=htm(S.good[0],"\u{1F33F}")+"<b>0</b>";const EGGS=()=>sea||S.pup?htm("bubble","\u{1FAE7}"):htm("egg","\u{1F95A}");B.innerHTML=EGGS()+"<b>0</b>";
    S.gx.forEach(x=>{const f=document.createElement("b");f.style.left=x/S.len*100+"%";way.appendChild(f);});

    api={fx:parts,
      hint(w){if(tap){tap.remove();tap=null;}root.classList.toggle("teach",!!w);if(!w)return;tap=document.createElement("div");tap.className="dnrtap";tap.textContent="\u{1F446}";
        if(w==="power"){const r=pow.getBoundingClientRect(),q=root.getBoundingClientRect();tap.style.left=r.left-q.left+r.width/2+"px";tap.style.top=r.top-q.top+r.height*.7+"px";tap.style.zIndex=2;}else{tap.style.left=W*.5+"px";tap.style.top=H*.5+"px";}root.appendChild(tap);},
      gate(g){if(bub){bub.remove();bub=null;}root.dataset.ans=g?g.ans:"";pow.classList.toggle("off",!!g);if(!g)return;
        bub=document.createElement("button");bub.className="dnrbub";bub.setAttribute("aria-label","picture");bub.innerHTML=g.pic;root.appendChild(bub);place();
        bub.onpointerdown=e=>{e.preventDefault();if(g.miss){talk++;K.sayWord(g.ans);}else snd("pop");};},
      end(){pow.classList.add("off");},
      // after a miss: the word he hit, then the sounds of the one in the picture, for him to blend and find
      missed(g,w){const my=++talk,o=K.wordObj(g.ans)||WCV.dinos.foods.find(x=>x.w===g.ans),go=()=>my===talk&&S===me0&&S.g===g&&(!S.hop||S.hop.back);
        Promise.resolve(K.sayWord(w)).then(async()=>{for(const p of o&&o.p||[]){if(!go())return;try{await Sound.say("sound:"+p,p);}catch(e){}}});},way(){[...way.querySelectorAll("b")].forEach((f,i)=>f.classList.toggle("on",i<S.words));},arrive(){arrive();}};
    function place(){if(!bub)return;const bw=bub.offsetWidth||172,bh=bub.offsetHeight||160,x=sx(S.x);bub.style.left=K.clamp(x-bw*.45,10,W-bw-8)+"px";bub.style.top=Math.max(62,gy-S.m.h*1.12*z-bh-34)+"px";}
    const at=()=>S.mode==="finish"?(W/z)*.3:K.clamp((W/z)*.32,S.w*.42+30,(W/z)*.38),sx=x=>(x-S.cam)*z;

    // ---------- drawing ----------
    const wipe=()=>{Object.keys(sprites).forEach(k=>K.zero(sprites[k]));sprites={};tile=null;};
    function size(w,h){W=w;H=h;z=Math.min(h/600,w/(w>h?820:720))*(S.m.zoom||1);gy=Math.round(h*(w>h?.8:.72));dpr=Math.min(saverOn()?1.5:2,window.devicePixelRatio||1);/* as sharp as the canvas, no more */wipe();place();if(S&&S.teach)api.hint(S.teach);}
    // a picture made once at this size: w x h units, the drawing's (0,0) at (ox,oy) from its top left
    function spr(key,w,h,ox,oy,draw){let s=sprites[key];if(!s){const k=z*dpr;s=sprites[key]=K.cv(w*k,h*k);const c=s.getContext("2d");c.scale(k,k);c.translate(ox,oy);try{draw(c);}catch(e){}s.w=w;s.h=h;s.ox=ox;s.oy=oy;}return s;}
    const put=(c,s,x,y)=>c.drawImage(s,x-s.ox,y-s.oy,s.w,s.h);
    const PH={log:"#8a5a35",rock:"#8d8578",boulder:"#8d8578",meat:"#d9674e",fish:"#6aa9d8",egg:"#f6ecd4",berry:"#b7407a"};
    const prop=(n,h)=>spr("p:"+n+":"+h,h*2.8,h*1.7,h*1.4,h*1.4,c=>{if(scn())DinoScene.prop(c,n,{x:0,y:0,h,t:0});else{c.fillStyle=PH[n]||"#5c9b43";c.strokeStyle="#2e2620";c.lineWidth=3;c.beginPath();c.ellipse(0,-h/2,h*.5,h/2,0,0,6.3);c.fill();c.stroke();}});
    // plants by the way can wait their turn: one new picture a frame, null until then
    let made=0,odd=false,whole=false;const soft=(n,h)=>{const have=sprites["p:"+n+":"+h];if(have)return have;if(made)return null;made=1;return prop(n,h);};
    const rr=(c,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
    // the ground he runs on: one long tile per site, grass or sand on top, layers and old bones in it
    const G=[["#7cb84a","#5a9438","#8a6844","#6b4e33","#54402c"],["#9dbb52","#78983e","#a87449","#88583a","#6b4630"],["#e8b872","#d29a56","#c4753f","#a45a32","#7e4428"],["#69b26a","#468a52","#7d7460","#5f5848","#4a4438"],["#e6d8ac","#cdbb8a","#a99a74","#867a5e","#645b47"],["#efdca6","#d9c084","#d8cba4","#b7a77e","#8d7f60"],["#c9b85e","#a2913f","#7a6648","#564636","#2e2620"],["#c07450","#a35a3c","#8a4630","#6c3526","#4c271e"],["#b7b79c","#96967e","#76766e","#5a5b5c","#434449"],["#8fae62","#6b8c4b","#a39a80","#7d7462","#58524a"],["#b9a255","#957c3c","#b9764f","#8f5438","#6b3d2a"],["#8fb552","#6b9140","#c9a062","#a57c48","#7a5a38"],["#a7b6b4","#86979a","#69767f","#4d5862","#38414b"],["#7f8f4c","#66583c","#57452f","#40332a","#29231f"],["#a9a058","#b86a47","#9c5236","#7c3e29","#5a2d20"],["#5fa04a","#40783a","#6b5a42","#443a30","#25221f"],["#a3ab5c","#7f8644","#a08a68","#7a6750","#574a3c"],["#c9c4a6","#a8a68c","#808a8e","#5d6870","#434d56"],["#94b061","#6f8d48","#b3a37c","#7f8488","#565e66"],["#f3f8fb","#d3e2ec","#a7bac9","#77899b","#566475"],["#6f8f5e","#557548","#6b6a52","#4e5140","#3b3e33"]][S.look];
    function ground(c,x0,x1){
      const d=(H-gy)/z+60;if(!tile){tile=spr("ground",800,d+20,0,20,q=>{const r=mul(41);
        const g=q.createLinearGradient(0,0,0,d);g.addColorStop(0,G[2]);g.addColorStop(.45,G[3]);g.addColorStop(1,G[4]);q.fillStyle=g;q.fillRect(-4,0,812,d);
        for(let i=0;i<46;i++){q.fillStyle=i%2?"rgba(255,235,200,.12)":"rgba(30,18,8,.14)";q.beginPath();q.ellipse(r()*760+20,28+r()*(d-30),6+r()*17,4+r()*8,0,0,6.3);q.fill();}
        q.strokeStyle="rgba(255,246,222,.4)";q.lineWidth=4;q.beginPath();for(let a=0;a<15;a+=.3)q.lineTo(210+Math.cos(a)*a*1.5,88+Math.sin(a)*a*1.5);q.stroke();
        q.lineWidth=7;q.lineCap="round";q.beginPath();q.moveTo(540,96);q.lineTo(590,82);q.stroke();[[538,91],[536,101],[592,77],[595,87]].forEach(p=>{q.beginPath();q.arc(p[0],p[1],6,0,6.3);q.fillStyle="rgba(255,246,222,.42)";q.fill();});
        q.fillStyle=G[1];q.beginPath();q.moveTo(-4,0);q.lineTo(806,0);q.lineTo(806,15);for(let x=800;x>=0;x-=20)q.lineTo(x,15+((x/20)%2?7:0)+(x%800?r()*5:0));q.lineTo(-4,15);q.closePath();q.fill();q.fillStyle=G[0];q.fillRect(-4,-3,812,13);
        if(S.look<4||S.look===6||S.look>8&&S.look<12){q.strokeStyle=G[0];q.lineWidth=4;for(let x=8;x<796;x+=15+r()*22){const h=6+r()*9;q.beginPath();q.moveTo(x,0);q.lineTo(x-4,-h);q.moveTo(x+4,0);q.lineTo(x+7,-h*.8);q.stroke();}}});}
      const k=tile.width/800;let x=x0;while(x<x1){const o=((x%800)+800)%800,w=Math.min(800-o,x1-x);if(w<.02)break;c.drawImage(tile,o*k,0,Math.max(1,w*k),tile.height,x,-20,w+.6,tile.h);x+=w;}
    }
    function water(c,it,t){
      const x=it.x,w=Math.min(it.w,S.cam+W/z+60-it.x),d=(H-gy)/z+60;if(w<=0)return;c.fillStyle=G[3];c.fillRect(x-1,14,w+2,34);c.save();c.beginPath();c.rect(x-1,46,w+2,d);c.clip();ground(c,x-1,x+w+1);c.restore();const bed=k=>{c.beginPath();c.moveTo(x,14);c.quadraticCurveTo(x+4,k,x+60,k);c.lineTo(x+it.w-60,k);c.quadraticCurveTo(x+it.w-4,k,x+it.w,14);c.closePath();c.fill();};c.fillStyle="#1f6c9c";bed(112);c.fillStyle="#2f8fc0";bed(74);
      c.fillStyle="#7fd0ee";c.beginPath();c.moveTo(x,26);for(let q=0;q<=w;q+=20)c.lineTo(x+q,14+Math.sin(q*.045+t*2.6)*3.5);c.lineTo(x+w,26);c.closePath();c.fill();
      c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=3;c.beginPath();for(let q=30;q<w-40;q+=130){const m=(q+t*24)%w;c.moveTo(x+m,40+(q%3)*13);c.lineTo(x+Math.min(w,m+34),40+(q%3)*13);}c.stroke();
    }
    const deco=S.look===20?["fern","horsetail","fern","rock","moss"]:S.look===19?["sage","rock","ice","sage","rock"]:S.look===18?["fern","cycad","horsetail","rock","fern"]:S.look===17?["weed","lily","sponge","weed","lily"]:S.look===16?["fern","bush","rock","flower","bush"]:S.look===15?["fern","bush","flower","fern","bush"]:S.look===14?["fern","horsetail","cycad","rock","fern"]:S.look===13?["horsetail","fern","stump","treefern","fern"]:S.look===12?["tulip","tube","weed","sponge","tulip"]:S.look===11?["fern","horsetail","bush","horsetail","fern"]:S.look===10?["fern","cycad","bush","rock","fern"]:S.look===9?["fern","bush","horsetail","fern","rock"]:S.look===8?["weed","lily","lily","sponge","weed"]:sea?["weed","sponge","weed","weed","sponge"]:S.look===7?["fern","horsetail","fern","rock","horsetail"]:S.look===6?["bush","sage","flower","bush","rock"]:S.look===5?["fern","cycad","fern","rock","bush"]:S.site===1?["fern","horsetail","cycad","bush","fern"]:["fern","horsetail","flower","bush","flower"];      // no flowers yet in the Jurassic or before
    function plants(c,x0,x1){for(let i=Math.floor(x0/190);i<=x1/190;i++){const r=mul(i*7919+S.seed%997),q=r();if(q>.45)continue;const n=deco[Math.floor(r()*deco.length)],x=i*190+r()*150;if(river(x-40)||river(x+40)||river(x))continue;const h=n==="flower"?34:46+Math.floor(r()*3)*14;const s=soft(n,h);if(s)put(c,s,x,3);}}
    function board(c,g,t){
      const q=g.x,top=-(g.alts[g.alts.length-1]+78);c.fillStyle="#6d4526";c.strokeStyle="#2e2620";c.lineWidth=4;[-122,122].forEach(d=>{rr(c,q+d-9,top,18,-top+8,8);c.fill();c.stroke();});
      g.opts.forEach((w,i)=>{const y=-g.alts[i],wig=g.wig[i]>0?Math.sin(g.wig[i]*26)*10*g.wig[i]:0;if(g.wig[i]>0)g.wig[i]=Math.max(0,g.wig[i]-.016);
        const ok=g.miss>=2&&w===g.ans,live=g.ready&&!g.dead[i]&&g.torn<0;c.save();c.translate(q+wig,y);
        if(g.torn===i){c.fillStyle="#fff3d2";c.strokeStyle="#2e2620";c.lineWidth=4;[-1,1].forEach(s=>{c.beginPath();c.moveTo(s*118,-52);c.lineTo(s*70,-46);c.lineTo(s*92,-18);c.lineTo(s*62,4);c.lineTo(s*88,24);c.lineTo(s*66,50);c.lineTo(s*118,52);c.closePath();c.fill();c.stroke();});c.restore();return;}
        if(live){const p=1+Math.sin(t*4+i*1.3)*.018+(ok?.05:0);c.scale(p,p);}
        if(ok||g.sel===i){c.fillStyle=ok?"rgba(140,240,120,.9)":"rgba(255,220,90,.95)";rr(c,-133,-66,266,132,30);c.fill();}
        c.globalAlpha=g.dead[i]?.5:1;c.fillStyle="#2e2620";rr(c,-121,-51,242,112,20);c.fill();c.fillStyle=g.dead[i]?"#d8cfbd":"#fff3d2";rr(c,-120,-55,240,108,20);c.fill();c.lineWidth=5;c.strokeStyle="#2e2620";c.stroke();
        c.strokeStyle="rgba(190,140,70,.55)";c.lineWidth=3;c.setLineDash([9,8]);rr(c,-109,-45,218,88,13);c.stroke();c.setLineDash([]);
        c.font="900 66px "+FONT;const m=c.measureText(w).width,f=Math.min(66,66*196/m);if(f<66)c.font=`900 ${Math.floor(f)}px ${FONT}`;c.fillStyle="#2e2620";c.textAlign="center";c.textBaseline="middle";c.fillText(w,0,1);c.textBaseline="alphabetic";c.restore();});
    }
    // the snake's own power: the boulder is held in loops of snake, pressed small, and gone
    function squeeze(c,it,q){
      if(q>=1)return;const s=prop("boulder",it.h),z=1-.3*q-.55*q*q,x=Math.max(it.x,S.x+S.w*.3),C=(DinoArt.COLORS&&DinoArt.COLORS[paint.c])||{},h=it.h*.62*z;
      c.save();c.globalAlpha=Math.min(1,(1-q)*5);c.save();c.translate(x+Math.sin(q*60)*2.5,0);c.scale(z*.72,z*.72);put(c,s,0,6);c.restore();c.lineCap="round";
      for(let i=0;i<3;i++){const y=-h*(.2+.29*i),w=it.w*.46*z*(1-.12*i)+8;for(const l of[[25,"#3B3024"],[19,C.main||"#A9744A"],[6,C.belly||"#F2DDB8"]]){c.lineWidth=l[0]*(1-.25*q);c.strokeStyle=l[1];c.beginPath();c.moveTo(x-w,y-5);c.quadraticCurveTo(x,y+(l[0]===6?20:15),x+w,y-9);c.stroke();}}
      c.restore();
    }
    function pob(c,it,t){
      const gone=it.gone;if(gone){it.gone+=.016;if(it.ob==="boulder"){if(P==="coil")squeeze(c,it,it.gone/.8);return;}if(it.gone>.6)return;c.globalAlpha=1-it.gone/.6;}
      if(it.ob==="boulder"&&it.hit&&P==="coil"){it.hit.t+=.016;squeeze(c,it,it.hit.t/.8);return;}
      if(it.ob==="boulder"){const s=prop(P==="crunch"?CRACK:"boulder",it.h);c.save();if(it.hit){it.hit.t+=.016;c.translate(it.x+it.hit.t*420,-it.h*.4-Math.abs(Math.sin(it.hit.t*5))*60);c.rotate(it.hit.t*8);c.translate(0,it.h*.4);if(it.hit.t<1.6)put(c,s,0,0);}else put(c,s,it.x,6);c.restore();}
      else if(it.ob==="rival"){if(it.run)it.run+=.016;const r=it.run||0,x=it.x+r*r*500+r*(it.hitv||0)+r*460;if(r>2.4)return;const rid=P==="roar"?S.id:S.d.kind==="bug"&&S.sea?"anoma":S.site===3?"gorgo":"allo";
        const o={x,y:0,h:rid==="anoma"?150:rid!==S.id?138:S.m.h*.95,t:t+3,pose:r?"run":"walk",dir:r?1:-1,paint:{c:(paint.c+3)%10,p:(paint.p+1)%4},mood:r?"scared":"grumpy",speed:r?1.6:.4};if(art())DinoArt.draw(c,rid,o);else ph(c,o,"#b56b4a");}
      else if(P==="munch"){const s=prop("fern",120);for(let i=0;i<4;i++)put(c,s,it.x+(i-1.5)*34,6-(i%2)*7);}      // a thicket of ferns, for the one that eats low down
      else if(P==="gulp"){const s=prop("shrimp",26);for(let i=0;i<30;i++){const a=i*2.4+t*(.7+i%3*.2),d=14+i%6*11;put(c,s,it.x+20+Math.cos(a)*d*.9,-150+Math.sin(a)*d*2.1+Math.sin(i*1.7)*34);}}      // a cloud of tiny shrimp, for the one that gulps
      else if(sea){for(let i=0;i<4;i++)put(c,prop("weed",300),it.x+(i-1.5)*30+Math.sin(t*1.6+i)*6,8+i%2*5);}
      else{const n=it.ob==="vines"?5:7;for(let i=0;i<n;i++){const x=it.x+(i-(n-1)/2)*(it.ob==="vines"?20:18),w=Math.sin(t*1.8+i)*5;
          if(it.ob==="vines"){c.strokeStyle="#2f6b32";c.lineWidth=9;c.lineCap="round";c.beginPath();c.moveTo(x,-900);c.lineTo(x,-280);c.quadraticCurveTo(x+w*2,-150,x+w,-14-(i%2)*20);c.stroke();c.fillStyle=i%2?"#5fae4a":"#7cc85a";for(let y=30;y<900;y+=44){const s=(y/44|0)%2?1:-1;c.beginPath();c.ellipse(x+w*Math.max(0,1-y/470)+s*13,-y,15,8,s*.5,0,6.3);c.fill();}}
          else put(c,prop("horsetail",120+(i%3)*22),x+w*.5,4+i%2*4);}}
      c.globalAlpha=1;
    }
    function ph(c,o,col){c.save();c.translate(o.x,o.y);c.scale(o.dir||1,1);const h=o.h;c.globalAlpha=o.alpha==null?1:o.alpha;c.fillStyle=col;c.strokeStyle="#2e2620";c.lineWidth=4;const s=Math.sin(o.t*12)*h*.14;[-.2,.16].forEach((d,i)=>{c.beginPath();c.moveTo(d*h*2,-h*.4);c.lineTo(d*h*2+(i?s:-s),0);c.lineWidth=h*.14;c.strokeStyle=col;c.stroke();});c.lineWidth=4;c.strokeStyle="#2e2620";
      c.beginPath();c.ellipse(0,-h*.52,h*.62,h*.27,0,0,6.3);c.fill();c.stroke();c.beginPath();c.ellipse(h*.66,-h*.78,h*.26,h*.18,0,0,6.3);c.fill();c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(h*.7,-h*.82,h*.055,0,6.3);c.fill();c.restore();}
    function hitFly(c,it,s,y0){it.hit.t+=.016;const q=it.hit.t;if(q>1.3)return;c.save();c.translate(it.x+it.hit.vx*q*.9,-y0-it.hit.vy*q+620*q*q);c.rotate(q*9);c.translate(0,y0);put(c,s,0,0);c.restore();}
    const ROCK=(k,h)=>sea?prop(k==="log"?SHELL:"sponge",h+(k==="log"?4:14)):prop(k,h+(k==="log"?6:10));
    // a lost baby in its bubble
    const lost=(c,it,t)=>{const y=-it.a-40-Math.sin(t*2.4+it.x)*6,f=baby(Math.floor((t*1.6+it.seed)%1*8),1+S.babies.length%3),k=Math.min(.95,62/(40*S.asp));c.save();c.translate(it.x,y);put(c,glow(1),0,0);c.fillStyle="rgba(200,240,255,.45)";c.beginPath();c.arc(0,0,38,0,6.3);c.fill();c.save();c.translate(0,22*k);c.scale(k,k);put(c,f,0,0);c.restore();c.strokeStyle="rgba(255,255,255,.95)";c.lineWidth=3.5;c.beginPath();c.arc(0,0,38,0,6.3);c.stroke();c.fillStyle="rgba(255,255,255,.9)";c.beginPath();c.ellipse(-15,-18,9,5,-.7,0,6.3);c.fill();c.restore();};
    function item(c,it,t){
      if(it.k==="food"||it.k==="yuck"){if(it.done){if(it.hit)hitFly(c,it,prop(it.n,46),it.a+20);return;}
        const bob=it.fly?0:Math.sin(t*3+it.x*.02)*5,k=it.fly>.7?1.7-it.fly:1,s=prop(it.n,46);if(it.hang){c.strokeStyle="#4f7d36";c.lineWidth=3;c.beginPath();c.moveTo(it.x,-it.a-70);c.lineTo(it.x,-it.a-38);c.stroke();}
        if(it.k==="food"){put(c,glow(),it.x,-it.a-20+bob);}if(k<1)c.drawImage(s,it.x-s.ox*k,-it.a-20+bob+20-s.oy*k,s.w*k,s.h*k);else put(c,s,it.x,-it.a+bob);return;}
      if(it.k==="log"||it.k==="rock"){const s=ROCK(it.k,it.h);if(it.hit)hitFly(c,it,s,it.h/2);else if(it.on)put(c,s,it.x,5);return;}
      if(it.k==="egg"&&(sea||S.pup)){if(it.on)lost(c,it,t);return;}
      if(it.k==="egg"){if(it.nest)put(c,prop("nest",38),it.x,4);if(it.on){const w=Math.sin(t*5+it.x)>.7?Math.sin(t*44)*.09:0;c.save();c.translate(it.x,-it.a-(it.nest?12:0));c.rotate(w);put(c,glow(1),0,-26);put(c,prop("egg",50),0,0);c.restore();}else if(!it.nest)put(c,prop("eggcrack",30),it.x,-it.a);return;}
      if(it.k==="mud"){const tar=S.look===6;c.fillStyle=tar?"#17120f":"#5a3d26";c.beginPath();c.ellipse(it.x+it.w/2,4,it.w/2+8,13,0,0,6.3);c.fill();c.fillStyle=tar?"#352b26":"#7a5636";c.beginPath();c.ellipse(it.x+it.w/2,2,it.w/2-6,8,0,0,6.3);c.fill();c.fillStyle="rgba(255,240,210,.35)";for(let i=0;i<4;i++){const b=(t*.7+i*.27)%1;c.beginPath();c.arc(it.x+30+i*(it.w-60)/3,1,7*b,3.14,6.29);c.fill();}return;}
      if(it.k==="spring"){if(it.sq>0)it.sq=Math.max(0,it.sq-.03);const q=it.sq>0?1-Math.sin(it.sq*9)*.4*it.sq:1+Math.sin(t*5)*.05;c.save();c.translate(it.x+16,6);c.scale(2-q,q);put(c,sea?prop("rock",56):prop("cycad",92),0,0);c.restore();
        if(sea){c.fillStyle="rgba(226,247,255,.8)";for(let i=0;i<9;i++){const w=(t*.55+i*.111)%1;c.globalAlpha=1-w;c.beginPath();c.arc(it.x+16+Math.sin(w*9+i)*16,-46-w*230,4+i%3*4,0,6.3);c.fill();}c.globalAlpha=1;}
        c.strokeStyle="#fff";c.lineWidth=7;c.lineCap="round";c.lineJoin="round";for(let i=0;i<2;i++){const y=-112-i*22-((t*40)%22);c.globalAlpha=.85-i*.35;c.beginPath();c.moveTo(it.x,y+11);c.lineTo(it.x+16,y-3);c.lineTo(it.x+32,y+11);c.stroke();}c.globalAlpha=1;return;}
      if(it.k==="plat"){const d=it.dip>0?Math.sin(it.dip*7)*it.dip*7:0;c.save();c.translate(it.x-10,-it.a+d);put(c,ledge(it.w+20,it.log),0,0);c.restore();return;}
      if(it.k==="vine"){let th=-.8+Math.sin(t*1.6)*.05;if(S.vine&&S.vine.it===it)th=it.th;else if(it.let)th=.85*Math.cos((S.t-it.let)*2.6)*Math.exp(-(S.t-it.let)*.5);const x=it.x+it.h*Math.sin(th),y=-it.a+it.h*Math.cos(th);
        put(c,prop("ginkgo",560),it.x+372,5);c.lineCap="round";[["#2e2620",25],["#7d5a3a",17]].forEach(q=>{c.strokeStyle=q[0];c.lineWidth=q[1];c.beginPath();c.moveTo(it.x+330,-300);c.quadraticCurveTo(it.x+190,-it.a-40,it.x-14,-it.a-12);c.stroke();});c.strokeStyle="#2f6b32";c.lineWidth=11;c.lineCap="round";c.beginPath();c.moveTo(it.x,-it.a-10);c.quadraticCurveTo((it.x+x)/2-14*th,(y-it.a)/2,x,y);c.stroke();c.fillStyle="#7cc85a";for(let i=1;i<6;i++){c.beginPath();c.ellipse(K.lerp(it.x,x,i/6)+(i%2?11:-11),K.lerp(-it.a,y,i/6),14,7,i%2?.6:-.6,0,6.3);c.fill();}c.beginPath();c.arc(x,y,13,0,6.3);c.fillStyle="#ffd84d";c.fill();c.strokeStyle="#2e2620";c.lineWidth=3;c.stroke();return;}
      if(it.k==="tree"){let d=0;if(it.shk>0){it.shk=Math.max(0,it.shk-.02);d=Math.sin(it.shk*40)*9*it.shk;}put(c,prop("ginkgo",430),it.x+d,5);return;}
      if(it.k==="pob")pob(c,it,t);
    }
    const glow=e=>spr("glow"+(e||0),110,110,55,55,c=>{const g=c.createRadialGradient(0,0,6,0,0,e?52:40);g.addColorStop(0,e?"rgba(255,190,215,.85)":"rgba(255,255,225,.8)");g.addColorStop(1,"rgba(255,255,220,0)");c.fillStyle=g;c.fillRect(-55,-55,110,110);});
    const ledge=(w,log)=>spr("l"+w+(log?1:0),w,70,0,12,c=>{const r=mul(w);if(log){c.fillStyle="#7a4f2d";rr(c,0,0,w,30,15);c.fill();c.lineWidth=4;c.strokeStyle="#2e2620";c.stroke();c.fillStyle="#d9ab72";c.beginPath();c.ellipse(w-13,15,9,13,0,0,6.3);c.fill();c.stroke();c.strokeStyle="rgba(30,15,5,.4)";c.lineWidth=3;for(let i=0;i<4;i++){const x=16+r()*(w-90);c.beginPath();c.moveTo(x,9+i*5);c.lineTo(x+40,9+i*5);c.stroke();}c.fillStyle="#7cb84a";rr(c,14,-4,w-54,9,5);c.fill();return;}
      c.fillStyle=G[3];c.beginPath();c.moveTo(4,6);c.lineTo(w-4,6);c.lineTo(w-26,30);for(let x=w-50;x>40;x-=34)c.lineTo(x,32+r()*16);c.lineTo(24,30);c.closePath();c.fill();c.strokeStyle="#2e2620";c.lineWidth=4;c.stroke();c.fillStyle=G[1];rr(c,0,-3,w,17,8);c.fill();c.stroke();c.fillStyle=G[0];rr(c,3,-2,w-6,9,5);c.fill();});
    // eight frames of the little ones running, made once
    const baby=(i,col)=>spr("b"+i+"."+col,46*Math.max(1.4,S.asp)*1.5,86,46*Math.max(1.4,S.asp)*.75,70,c=>{const o={x:0,y:0,h:40,t:i/8*.5,pose:"run",dir:1,paint:{c:(paint.c+col)%DinoArt.COLORS.length,p:paint.p},mood:"happy",speed:1};if(art())DinoArt.draw(c,S.id,o);else ph(c,o,["#f2b84b","#8bd07a","#7cc4e8","#e79ad0"][col%4]);});
    function me(c,x,y,t){
      const s=S,sq=K.clamp(s.sq,-.34,.3),dig=P==="dig"&&s.pt>.12&&s.on;
      if(dig){c.fillStyle=G[2];c.strokeStyle="#2e2620";c.lineWidth=4;c.beginPath();c.moveTo(x-80,2);c.quadraticCurveTo(x-20,-52+Math.sin(t*40)*4,x+66,2);c.closePath();c.fill();c.stroke();for(let i=0;i<2;i++)fx({x:x+40,y:-14,vx:K.rnd(-260,120),vy:K.rnd(-340,-120),g:900,life:.6,size:K.rnd(7,15),color:i?G[2]:G[3],shape:"chip"});return;}
      let pose="run";if(s.mode==="finish"&&s.arr)pose=s.ft-s.arr<1.6?"eat":"happy";else if(s.pt>0)pose="power";else if(s.wob>0)pose="hurt";else if(!s.on&&!s.swim)pose="jump";else if(s.v<34)pose="idle";
      const o={x:0,y:0,h:s.m.h,t:s.anim,pose,dir:1,paint,mood:s.yuck>0?"yuck":s.boost>0||s.eat>0?"happy":"",speed:K.clamp(s.v/s.m.v0,.3,2)};
      if(!s.swim){c.fillStyle="rgba(20,20,10,.22)";let fl=0;for(const it of s.items)if(it.k==="plat"&&x>it.x&&x<it.x+it.w&&it.a<=y+2)fl=Math.max(fl,it.a);if(!river(x)||fl){const q=K.clamp(1-(y-fl)/420,.3,1);c.beginPath();c.ellipse(x,-fl+5,s.w*.34*q,9*q,0,0,6.3);c.fill();}}
      const tilt=s.vine?s.tilt:s.on||s.swim?0:K.clamp(-s.vy/3200,-.2,.17),wob=s.wob>0?Math.sin(s.wob*30)*.13*s.wob:0;
      if((s.boost>0||s.pw.push&&s.pt>0)&&!K.calm()&&P!=="dig"){for(let i=1;i>0;i--){c.save();c.translate(x-i*38,-y);c.rotate(tilt);o.alpha=.16;art()?DinoArt.draw(c,s.id,o):ph(c,o,"#f2b84b");c.restore();}o.alpha=1;}
      if(P==="hook"&&s.pt>0&&y>20){const vx=x-s.w*.47,vy=-y-s.m.h*.9;c.save();c.lineCap="round";for(const q of[[11,"#3B3024"],[6,"#7A9A4A"]]){c.lineWidth=q[0];c.strokeStyle=q[1];c.beginPath();c.moveTo(vx+3,vy+10);c.quadraticCurveTo(vx-14,vy-s.m.h*1.2,vx+50,vy-1400);c.stroke();}c.restore();}
      c.save();c.translate(x,-y+(s.swim?14:0));c.rotate(tilt+wob);c.scale(1-sq*.6,1+sq);art()?DinoArt.draw(c,s.id,o):ph(c,o,"#f2b84b");c.restore();
      if(s.swim&&s.pw.swim){const r=river(x);if(r){c.fillStyle="rgba(46,142,192,.55)";c.beginPath();c.moveTo(r.x+2,60);for(let i=0;i<=24;i++)c.lineTo(r.x+2+(r.w-4)*i/24,-2+Math.sin(i*1.3+t*4)*3);c.lineTo(r.x+r.w-2,60);c.lineTo(r.x+r.w-40,96);c.lineTo(r.x+40,96);c.closePath();c.fill();}}
      if(s.yuck>0){c.font="900 40px "+FONT;c.textAlign="center";const m=mouth();c.fillText("\u{1F61D}",m.x+18,-y-s.m.h-20);}
      if(s.pt>0){const q=1-s.pt/s.pw.dur;c.strokeStyle="#fff";c.lineCap="round";
        if(P==="slash"||P==="club"||P==="whip"||P==="spike"){for(let i=0;i<3;i++){c.globalAlpha=Math.max(0,1-q*1.5);c.lineWidth=(P==="slash"?11:8)-i*2;c.beginPath();c.arc(x+s.w*.2,-y-s.m.h*.5,s.m.h*(.65+i*.17+q*.5),-1.3+q,.7+q);c.stroke();}c.globalAlpha=1;}
        else if(P==="stomp"){c.globalAlpha=Math.max(0,1-q*1.2);for(let i=0;i<3;i++){c.lineWidth=9-i*2;c.beginPath();const w=Math.max(6,60+q*250-i*34);c.ellipse(x+s.w*.2,2,w,w*.16,0,3.3,6.1);c.stroke();}c.globalAlpha=1;}}
    }
    function draw(c,dt,t){odd=!odd;made=whole||odd?0:1;      // while the land is still coming, a frame paints a piece of it or one plant

      const s=S,al=K.clamp(acc/STEP,0,1),x=K.lerp(s.px,s.x,al),y=K.lerp(s.py,s.y,al);
      // the camera leads a little when he is fast and looks up when he is high
      const lead=s.boost>0?46:s.pt>0&&s.pw.push?30:0,tc=x-at()+(s.mode==="gate"?20:lead);s.cam=s.t<.05?tc:s.cam+(tc-s.cam)*Math.min(1,dt*(s.mode==="run"?14:7));if(Math.abs(tc-s.cam)>160)s.cam=tc-160*Math.sign(tc-s.cam);
      const room=gy/z,cyT=K.clamp(y+s.m.h*1.15+70-room,0,230);s.cy+=(cyT-s.cy)*Math.min(1,dt*6);s.dim+=((s.mode==="gate"?1:0)-s.dim)*Math.min(1,dt*5);
      s.shake=Math.max(0,s.shake-dt*28);const kx=s.shake?(Math.random()-.5)*s.shake:0,ky=s.shake?(Math.random()-.5)*s.shake:0,up=s.cy*z;
      const day=K.clamp(x/s.len,0,1);
      if(typeof DinoScene!=="undefined"&&DinoScene.world){// when he is high the far world grows a little to follow the ground down (its layers are kept for one ground height)
        const k=1+up/gy;c.save();if(up>.5){c.translate(W/2*(1-k),0);c.scale(k,k);}DinoScene.world(c,siteId,W,H,{t,cam:s.cam*z,ground:gy,time:.3+day*.39,hold:!whole&&odd})!==false&&(whole=true);c.restore();}
      else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,day>.8?"#f2a65a":"#86d3ee");g.addColorStop(1,"#e8f3cf");c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle="#9cc48f";for(let i=-1;i<6;i++){const w=W*.4;c.beginPath();c.ellipse(i*w-(s.cam*.25)%w,gy+up,w*.7,H*.2,0,3.14,6.3);c.fill();}}
      const x0=s.cam-80,x1=s.cam+W/z+80;
      c.save();c.translate(-s.cam*z+kx,gy+up+ky);c.scale(z,z);
      plants(c,x0-260,x1+260);
      const riv=s.items.filter(i=>i.k==="river"&&i.x<x1&&i.x+i.w>x0).sort((a,b)=>a.x-b.x);riv.forEach(r=>water(c,r,t));let gx=Math.floor(x0);riv.forEach(r=>{if(r.x>gx)ground(c,gx,r.x);gx=r.x+r.w;});if(gx<x1)ground(c,gx,x1);
      if(s.fin)herd(c,t,x1);
      if(s.dim>.02){c.fillStyle=`rgba(18,26,52,${.34*s.dim})`;c.fillRect(x0,-gy/z-260,x1-x0,(H+400)/z+300);}
      for(const it of s.items)if((it.k==="tree"||it.k==="vine"||it.k==="plat")&&it.x<x1+300&&it.x+it.w>x0-300)item(c,it,t);
      for(const it of s.items)if(it.k!=="river"&&it.k!=="gate"&&it.k!=="tree"&&it.k!=="vine"&&it.k!=="plat"&&it.x<x1+100&&it.x+(it.run?1200:it.w)>x0-100)item(c,it,t);
      for(const it of s.items)if(it.k==="gate"&&it.x<x1+200&&it.x>x0-200)board(c,it,t);
      for(let i=s.babies.length-1;i>=0;i--){const b=s.babies[i];if(i>9)continue;const pop=K.clamp(b.t*3,0,1),j=b.hop>0?Math.sin(b.hop*6)*46:s.v<34&&s.mode!=="run"?Math.abs(Math.sin(t*5+i))*13:0,f=baby(Math.floor((s.anim*2+i*.21)%1*8),1+i%3);c.save();c.translate(b.x,-b.y-j);c.scale(pop,pop);put(c,f,0,0);c.restore();}
      me(c,x,y,t);parts.draw(c,dt);
      c.restore();
      // near ferns going past make it fast
      if(s.dim<.5&&s.mode!=="finish"&&!K.calm()){c.globalAlpha=.9;for(let i=Math.floor(s.cam*1.45/900);i<=(s.cam*1.45+W/z)/900+1;i++){const r=mul(i*331+7);if(r()>.6)continue;const px=(i*900+r()*500-s.cam*1.45)*z,q=soft(sea?"weed":S.look===19?"sage":"fern",S.look===19?120:190);if(!q)break;if(px>W-190&&H>W*.5)continue;c.drawImage(q,px-q.ox*z,H+58*z-q.oy*z,q.w*z,q.h*z);}c.globalAlpha=1;}
      if(s.boost>.1&&!K.calm()){c.strokeStyle="rgba(255,255,255,.55)";c.lineCap="round";c.lineWidth=5;c.beginPath();for(let i=0;i<11;i++){const q=(i*137.5+t*(1500+i*90))%(W+400),yy=70+(i*97)%(gy-90);c.moveTo(W+200-q,yy);c.lineTo(W+200-q+90+i*8,yy);}c.stroke();}
      if(bub){if(s.hop)bub.style.opacity=.15;else{bub.style.opacity=1;place();}}
    }
    // his herd waits at the water: others he has built from this place, or more of his own kind
    let herdIds=null;
    function herd(c,t,x1){if(S.end+500>x1)return;if(!herdIds){herdIds=WCV.dinos.sites[S.site].dinos.filter(i=>i!==id&&DinoS().dinos[i].built&&!!K.dino(i).swim===sea).slice(0,2);while(herdIds.length<2)herdIds.push(id);}
      herdIds.forEach((h,i)=>{const o={x:S.end+[700,850][i],y:0,h:(MOVE[h]||S.m).h*.74,t:t+i*1.7,pose:S.arr&&S.ft-S.arr>1.6?"happy":i?"idle":"eat",dir:-1,paint:h===id?{c:(paint.c+2+i)%10,p:paint.p}:DinoS().dinos[h].paint,speed:1};if(art())DinoArt.draw(c,h,o);else ph(c,o,"#9b8bd0");});}

    // ---------- each frame ----------
    // the pictures the run will need, one every little while from the start, so none is made in the middle of a jump
    {const jobs=S.good.concat(S.bad).map(n=>()=>prop(n,46)).concat([()=>ROCK("log",46),()=>ROCK("rock",54)],sea?[()=>prop("rock",56),()=>prop("weed",190),()=>S.pw.ob==="vines"?prop(P==="gulp"?"shrimp":"weed",P==="gulp"?26:300):prop(P==="crunch"?CRACK:"boulder",130)]:[()=>prop("egg",50),()=>prop("eggcrack",30),()=>prop("nest",38),()=>prop("cycad",92),()=>prop("ginkgo",430),()=>prop(S.look===19?"sage":"fern",S.look===19?120:190),
      ()=>prop(S.pw.ob==="reeds"?"horsetail":"boulder",S.pw.ob==="reeds"?120:130)],[()=>ledge(450),()=>ledge(290),()=>ledge(420),()=>ledge(160,1)],S.m.h<112&&!sea?[()=>prop("ginkgo",560)]:[]);
      for(let c=1;c<4;c++)for(let i=0;i<8;i++)jobs.push(()=>baby(i,c));jobs.forEach((f,i)=>later(()=>{if(S)f();},350+i*70));}
    function hud(){
      if(S.food!==hf){hf=S.food;F.querySelector("b").textContent=hf;pop(F);}if(S.eggs!==hb){hb=S.eggs;B.querySelector("b").textContent=hb;pop(B);}
      if(L&&L.t-hw>.2){hw=L.t;bar.style.transform=`scaleX(${K.clamp(S.x/S.end,0,1)})`;}
      const need=S.teach==="power"||S.mode==="run"&&S.items.some(i=>i.on&&(i.k==="pob"||i.wide)&&i.x>S.x-20&&i.x-S.x<(i.wide?170:Math.max(S.pw.push?340:270,S.pw.reach*1.05+S.w*.3)))||S.mode==="run"&&S.items.some(i=>i.hang&&i.x>S.x&&i.x<S.x+430);
      pow.classList.toggle("now",!!need&&S.pcd<=0);pow.classList.toggle("wait",S.pcd>0&&S.pt<=0);
    }
    const pop=el=>{el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");};
    L=K.loop(cv,(c,dt,t)=>{
      acc+=dt;let n=0;while(acc>=STEP&&n++<9){acc-=STEP;sim(STEP);}if(acc>STEP)acc=0;
      S.anim+=dt*(S.teach?0:S.mode==="finish"&&S.arr||S.v<34?1:K.clamp(S.v/S.m.v0,.35,1.7));
      // squash and stretch: a spring
      S.sqv+=(-S.sq*260-S.sqv*17)*dt;S.sq+=S.sqv*dt;
      draw(c,dt,t);hud();
    },{onSize:size});

    // ---------- his hands ----------
    const downs={};let keys=false;
    const hitBoard=(px,py)=>{const g=S.g;if(!g||S.mode!=="gate")return-1;const ux=px/z+S.cam,uy=-(py-gy-S.cy*z)/z;for(let i=0;i<g.opts.length;i++)if(Math.abs(ux-g.x)<150&&Math.abs(uy-g.alts[i])<61)return i;return-1;};
    on(cv,"pointerdown",e=>{e.preventDefault();const r=cv.getBoundingClientRect(),i=hitBoard(e.clientX-r.left,e.clientY-r.top);if(i>=0){if(!S.g.ready){return;}pick(i);return;}downs[e.pointerId]=1;press();});
    const up=e=>{delete downs[e.pointerId];if(!Object.keys(downs).length)release();};on(window,"pointerup",up);on(window,"pointercancel",up);
    on(cv,"touchstart",e=>e.preventDefault(),{passive:false});
    on(pow,"pointerdown",e=>{e.preventDefault();e.stopPropagation();pow.classList.add("on");power();later(()=>pow.classList.remove("on"),130);});on(pow,"touchstart",e=>e.preventDefault(),{passive:false});on(pow,"contextmenu",e=>e.preventDefault());
    on(document,"keydown",e=>{if(Modes.top()!=="dino"||!S||S.over||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key,J=k===" "||k==="ArrowUp"||k==="w"||k==="W",X=k==="x"||k==="X"||k==="Enter"||k==="ArrowRight"||k==="d"||k==="D",Dn=k==="ArrowDown"||k==="s"||k==="S";if(!J&&!X&&!Dn&&!/^[123]$/.test(k))return;e.preventDefault();keys=true;if(e.repeat)return;
      if(S.mode==="gate"){const g=S.g,n=g.opts.length;if(!g.ready||S.hop)return;if(/^[123]$/.test(k)){pick(+k-1);return;}
        if(k!==" "&&(J||Dn)){let i=g.sel==null||g.sel<0?(J?-1:n):g.sel,j=0;do{i=(i+(J?1:-1)+n)%n;}while(g.dead[i]&&j++<n);g.sel=i;snd("pop");}
        else if(g.sel>=0&&(X||k===" "))pick(g.sel);else if(g.sel==null||g.sel<0){g.sel=g.dead[0]?1:0;snd("pop");}return;}
      if(J)press();else if(X)power();});
    on(document,"keyup",e=>{if(/^( |ArrowUp|w|W)$/.test(e.key))release();});

    // ---------- the water at sunset ----------
    const prize=()=>{if(owed){const n=owed;owed=0;K.pay(n);}};      // also when he leaves before the stars
    function arrive(){
      try{DinoSfx.voice(id,"happy");}catch(e){}snd("splash");
      const x=dn.dinos[id],score=S.food+S.eggs*5+S.first*10,best=score>x.best&&x.runs>0,st=[S.food>=S.foodAll*.6,S.eggs>=3,S.first>=3],n=Math.max(1,st.filter(Boolean).length);
      const first1=!x.runs;x.runs++;x.best=Math.max(x.best,score);dn.last=id;owed=3;S.stars=n;S.score=score;try{save();}catch(e){}
      later(()=>{if(!S||S.over)return;S.over=true;if(first1)Dino.star(id,1);pow.classList.add("off");root.querySelector(".dnrhud").style.display="none";
        card=document.createElement("div");card.className="dnrend";const pill=(h,v,o)=>`<span class="dnrpill${o?" on":""}">${h}<b>${v}</b></span>`;
        card.innerHTML=`<div class="dnrst">${[0,1,2].map(i=>`<span class="${i<n?"on":""}" style="animation-delay:${.25+i*.35}s">\u{1F3C5}</span>`).join("")}</div>
          <div class="dnrrow">${pill(htm(S.good[0],"\u{1F33F}"),S.food,st[0])}${pill(EGGS(),S.eggs,st[1])}${pill("\u{1F4D6}",S.first,st[2])}</div>
          <div>${(()=>{const dig=!!DinoMap.next(),rd=!x.book;return `${rd?`<button class="dnbtn go" data-a="book">\u{1F4D6} Read</button>`:""}<button class="dnbtn${dig||rd?"":" go"}" data-a="again">\u{1F501} Again</button><button class="dnbtn${dig&&!rd?" go":""}" data-a="map">${dig?"\u26CF Dig":"\u{1F5FA} Map"}</button>`;})()}<button class="dnbtn" data-a="park">\u{1F334} Island</button></div>`;
        root.appendChild(card);for(let i=0;i<n;i++)later(()=>{snd("ping");try{Sound.sfx.chime();}catch(e){}},300+i*350);prize();if(keys)card.querySelector("[data-a]").focus();
        card.querySelectorAll("[data-a]").forEach(q=>q.onclick=()=>{try{Sound.sfx.pop();}catch(e){}const a=q.dataset.a;if(a==="again")Dino.go("run",{id});else if(!Dino.go(a,{id}))Dino.go("map");});
        const f=(WCV.dinos.facts[id]||{}).more||[],line=f.length?f[(x.runs-1)%f.length]:null;
        Promise.resolve(K.say(best?LINES.best:sea?LINES.seaHome:LINES.home)).then(()=>{if(S&&S.over&&line&&card&&card.isConnected)K.say(line);},()=>{});
      },2300);
    }
    try{DinoSfx.music("run");}catch(e){}
    if(!S.tutJ)K.say(sea?LINES.seaGo:LINES.go);
    return()=>{prize();L.stop();off.forEach(f=>f());timers.forEach(clearTimeout);S=null;api=null;wipe();try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.run={title:a=>{const d=K.dino(a.id)||K.dino(fallbackId());return d?d.short:"Run";},mount};
  return{css,voiceLines:()=>Object.keys(LINES).map(k=>LINES[k]),_S:()=>S,_near:near,_question:(gi,id,n,used)=>question(gi,id,n,used,Math.random),_in:{press,release,power,pick},_skip(sec){for(let i=0;i<sec/STEP&&S&&!S.over;i++)sim(STEP);},
    _gate(){const g=S&&S.g;return g?{ans:g.ans,opts:g.opts.slice(),i:g.opts.indexOf(g.ans),ready:g.ready&&!S.hop,miss:g.miss}:null;},
    _tap(i){const cv=document.querySelector(".dnrun canvas"),r=cv.getBoundingClientRect(),g=S.g,q=Math.min(r.height/600,r.width/(r.width>r.height?820:720))*(S.m.zoom||1),gy=Math.round(r.height*(r.width>r.height?.8:.72));return{x:r.left+(g.x-S.cam)*q,y:r.top+gy+S.cy*q-g.alts[i]*q};}};
})();
