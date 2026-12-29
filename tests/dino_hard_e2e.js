// The clue cards of the small dino games at level 8 and above (DinoKit.hard): Who is it?, Mary Anning's beach, the mammoth herd, the
// polar night and the warm sea. Longer sentences, every word at level 8, the same answers, and they fit the screen. Below level 8 the
// cards are the short ones (each game's own suite checks those).
"use strict";
const {launch,check,waitFor}=require("./lib");
const SHOTS=process.env.SHOTS;
(async()=>{const t=check("dino hard cards");
  await Promise.all([{width:1024,height:768},{width:768,height:1024}].map(async vp=>{
    const wide=vp.width===1024,tag=vp.width+"x"+vp.height,{page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0,tierOverride:8}},home:true,viewport:vp,settle:300,context:{hasTouch:true}});
    await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.bones=d.bones.slice();x.built=true;});["beach","trek","night","swim","sea","clue"].forEach(k=>{DinoS().tut[k]=9;});Dino.open();});await waitFor(p,()=>Dino.cur()==="map");
    if(wide){
      const r=await E(()=>{const out=[],seen=new Set(),said=new Set([].concat(DinoBeach.voiceLines(),DinoTrek.voiceLines(),DinoNight.voiceLines(),DinoSwim.voiceLines()).concat(WORDS.map(w=>w.w)));
        const txt=(g,s)=>{if(!seen.has(g+s)){seen.add(g+s);Decode.check(s,8).forEach(w=>{if(!w.ok)out.push(g+": "+w.w+" needs "+w.t+" in "+s);});if(/\d|undefined|null|  /.test(s)||s.split(" ").length>32)out.push(g+" line: "+s);}};
        // who is it: three clues that fit him and no one else there
        const ids=WCV.dinos.list.map(d=>d.id);DinoClue.CLUES.forEach(c=>{txt("clue",c.h);if(DinoClue.voiceLines().indexOf(c.h)<0)out.push("no voice "+c.h);});
        for(let i=0;i<150;i++){const q=DinoClue._make(ids,i%25);if(!q||q.ids.length!==4||q.clues.length<2||q.clues.some(c=>DinoClue.CLUES.find(x=>x.k===c.k).h!==c.t||!/^[a-z]+$/.test(c.w)))out.push("clue "+JSON.stringify(q));}
        // the beach: every part of the answer is in the note, and none of the other side
        ["near","in","side"].forEach(f=>{for(let i=0;i<60;i++){const q=DinoBeach._make(f),l=DinoBeach._text(q.ans,f),s=l.map(x=>x.map(w=>w.split("~")[0]).join(" ")).join(" ");txt("beach",s);const w=s.toLowerCase().replace(/[^a-z ]/g,"").split(" ");
          if([q.ans.up,q.ans.side,q.ans.n,q.ans.p==="by"?"next":q.ans.p].some(v=>v&&w.indexOf(v)<0)||w.indexOf(q.ans.up==="up"?"down":"up")>=0)out.push("beach "+JSON.stringify(q.ans)+" "+s);}});
        // the herd: the word that lights up is in it, and has a voice
        ["name","need","had","left"].forEach(f=>{for(let i=0;i<120;i++){const q=DinoTrek._make(f);txt("trek",q.text);if(f!=="name"&&(q.text.toLowerCase().split(/[^a-z]+/).indexOf(q.lit)<0||!said.has(q.lit)))out.push("trek "+q.lit+" "+q.text);
          if(f==="had"){const D=DinoTrek.DO,o=Object.keys(D).filter(k=>q.text.indexOf(D[k].did)>=0);if(o.length!==1||o[0]===q.ans.n||q.text.indexOf("to "+D[q.ans.n].go)<0)out.push("trek had "+q.text);}}});
        ["is","last","not","but"].forEach(f=>{for(let i=0;i<120;i++){const q=DinoNight._make(f);txt("night",q.text);if(DinoNight.rest(q.cl,q.ans).length||q.parts.length!==3)out.push("night "+q.text);}});
        // the sea: whichever way it is told, the first step is what must be done first
        const ways=new Set();["one","two","then","not"].forEach(f=>{for(let i=0;i<160;i++){const q=DinoSwim._make(f);txt("swim",q.text);if(q.st.length<2)continue;const L=q.text.toLowerCase(),a=L.indexOf(q.st[0].say),b=L.indexOf(q.st[1].say);if(a<0||b<0||!q.i||q.i.slice().sort().join()!==q.st.map((x,j)=>j).join())out.push("swim "+q.text);
          const way=/^before/i.test(q.text)?"before":/but first/.test(q.text)?"but first":/^after/i.test(q.text)?"after":q.st.length>2?"three":"first";ways.add(way);if((way==="before"||way==="but first")!==(b<a))out.push("swim order "+q.text);q.parts.forEach((x,j)=>{if(x.toLowerCase().indexOf(q.st[q.i[j]].say)<0)out.push("swim part "+x);});}});
        if(ways.size!==5)out.push("ways "+[...ways]);
        // no card starts at the very easy ones
        if([DinoBeach._form(0),DinoNight._form(0),DinoSwim._form(0)].some(f=>/^(near|is|one)$/.test(f)))out.push("easy forms");
        state.settings.tierOverride=7;if(DinoKit.hard()||/Walk/.test(DinoBeach._text(DinoBeach._make("near").ans,"near")[0][0])||/Take the herd/.test(DinoTrek._make("name").text))out.push("hard at level 7");state.settings.tierOverride=8;
        return{out:[...new Set(out)],n:seen.size};});
      t.ok(!r.out.length&&r.n>200,"every card can be read at level 8, says the right thing, and lights up a word it has ("+r.n+" cards) "+r.out.slice(0,8).join(" | "));
    }
    const shot=async n=>{if(SHOTS)await p.screenshot({path:`${SHOTS}/hard_${n}_${vp.width}.png`});};
    const G=[["beach","DinoBeach","dnb",["near","in","side"]],["trek","DinoTrek","dnt",["name","need","had","left"]],["night","DinoNight","dnz",["is","last","not","but"]],["swim","DinoSwim","dnw",["then","not"]]];
    for(const [id,mod,css,forms] of G){
      await E(id=>Dino.go(id,{}),id);await waitFor(p,m=>{const S=eval(m)._S();return S&&!S._busy();},{arg:mod,timeout:9000});const bad=[];
      for(const f of forms)for(let i=0;i<6;i++){await E(([m,f])=>eval(m)._S()._ask(f),[mod,f]);await p.waitForTimeout(40);
        bad.push(...await E(([m,css,f])=>{const out=[],S=eval(m)._S(),n=document.querySelector("."+css+"-n"),q=document.querySelector("."+css+"-q").getBoundingClientRect(),o=document.querySelector("."+css+"-top canvas").getBoundingClientRect();
          if(q.bottom>innerHeight+1||n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+4)out.push(f+" text does not fit: "+n.textContent);if(o.height<innerHeight*.42)out.push(f+" the picture is only "+Math.round(o.height)+" high");
          const P=m==="DinoSwim"?[]:m==="DinoNight"?DinoNight.IDS.map(k=>S._at(k)):S.q.T.map(x=>S._spot(x));P.forEach((a,j)=>{if(!a||a.x<20||a.x>o.width-20||a.y<20||a.y>o.height-8)out.push(f+" off the screen");P.slice(j+1).forEach(c=>{if(a&&c&&Math.hypot(a.x-c.x,a.y-c.y)<54)out.push(f+" too close");});});return out;},[mod,css,f]));}
      t.ok(!bad.length,tag+": "+id+": the long cards fit, and every place can be tapped "+[...new Set(bad)].slice(0,3).join(" | "));await shot(id);
    }
    await E(()=>Dino.go("clue",{}));await waitFor(p,()=>!!document.querySelector(".dnc-g").dataset.ans);await p.waitForTimeout(300);
    t.ok(await E(()=>{for(let i=0;i<15;i++){DinoClue._S()._ask();if([...document.querySelectorAll(".dnc-n,.dnc-a")].some(x=>{const q=x.getBoundingClientRect();return q.bottom>innerHeight+1||q.right>innerWidth+1||q.height<60||x.scrollWidth>x.clientWidth+2;}))return false;}return document.querySelectorAll(".dnc-a").length===4;}),tag+": the long clues and four animals fit");await shot("clue");
    t.ok(!errs.length,tag+": no page errors "+errs.slice(0,3).join(" | "));await close();}));
  t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
