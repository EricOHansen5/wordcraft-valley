/* ================================================================
   DINO ISLAND: the hub. One overlay (#ovDino, mode "dino"); Dino.go(screen,args) swaps the screen inside it.
   A screen is Dino.screens.<id>={title, mount(body,args)} -> unmount(); body fills the space under the bar.
   dig {id} -> lab {id} -> the dinosaur is alive: run {id}, park {}, book {id}. track {}: Track Detective. nest {id}: the nests of Egg Mountain. beach {}: Mary Anning's beach. trek {}: the mammoth herd. night {}: the lamp in the polar night. swim {}: the warm sea of the whales. hall {}: his museum. games {}: the games hut (a screen with up:"games" goes back to it); clue {}: Who is it? name {}: Say the big name. diner {}: Dino Diner. line {}: Line them up. tar {}, river {}, bugs {}, ghost {}, order {}, bite {}, abc {}, mean {}: the word games of eight islands (isle.js). radio {}: Ranger Radio, and {site} its report. deep {site}: Deep Dig, the fossils under an island. safari {site}: Photo Safari, and {site, play} with the camera. race {site}: the Big Race, and {site, id, run} the race itself.
   The save is state.dino (DinoS() fills it for any save).
   ================================================================ */
function DinoS(){
  const s=state.dino&&typeof state.dino==="object"?state.dino:(state.dino={});
  const obj=k=>{if(!s[k]||typeof s[k]!=="object"||Array.isArray(s[k]))s[k]={};};
  if(typeof s.seen!=="boolean")s.seen=false;["dinos","tut","fibs","tracks","gold"].forEach(obj);
  WCV.dinos.list.forEach(d=>{let x=s.dinos[d.id];if(!x||typeof x!=="object")x=s.dinos[d.id]={};
    if(!Array.isArray(x.bones))x.bones=[];if(typeof x.built!=="boolean")x.built=false;if(!x.paint||typeof x.paint!=="object"){x.paint={c:0,p:0};try{x.paint=Object.assign({},DinoArt.defaults(d.id));}catch(e){}}
    ["fed","runs","best","pets"].forEach(k=>{if(typeof x[k]!=="number")x[k]=0;});if(typeof x.book!=="boolean")x.book=false;});
  return s;
}
const Dino=(()=>{
  const screens={};let ov=null,cur=null,un=null,arg={};
  const list=()=>WCV.dinos.list,built=()=>list().filter(d=>DinoS().dinos[d.id].built).map(d=>d.id);
  // three stars for each animal: he built it, ran with it and read its page. They are read from the save, so old saves have theirs
  const starsOf=id=>{const x=DinoS().dinos[id];return[!!x.built,!!x.built&&x.runs>0,!!x.built&&!!x.book];};
  const siteStars=i=>WCV.dinos.sites[i].dinos.reduce((n,id)=>n+starsOf(id).filter(Boolean).length,0),siteAll=i=>WCV.dinos.sites[i].dinos.length*3,gold=i=>siteStars(i)>=siteAll(i);
  // a star he has just won: its animal's three stars drop in over the screen, the new one last (k: 0 built, 1 run, 2 read)
  function star(id,k){
    if(!ov)return;const old=ov.querySelector(".dnstar"),on=starsOf(id),i=WCV.dinos.sites.findIndex(s=>s.dinos.indexOf(id)>=0),e=document.createElement("div");if(old)old.remove();
    e.className="dnstar"+(gold(i)?" gold":"");e.setAttribute("aria-hidden","true");
    e.innerHTML=["\u{1F9B4}","\u{1F3C3}","\u{1F4D6}"].map((p,j)=>`<span class="${on[j]?"on":""}${j===k?" new":""}"><b>\u2605</b><i>${p}</i></span>`).join("")+`<em>${siteStars(i)} / ${siteAll(i)}</em>`;
    ov.appendChild(e);try{DinoSfx.play("sparkle");}catch(x){}setTimeout(()=>e.remove(),2900);
  }
  // a site opens when two dinosaurs of the site before it are built, or (a site with `stars`) when the one before has that many stars
  function siteOpen(i){if(i&&WCV.dinos.sites[i].stars)return siteStars(i-1)>=WCV.dinos.sites[i].stars;return i===0||WCV.dinos.sites[i-1].dinos.filter(id=>DinoS().dinos[id].built).length>=2;}
  function open(){
    DinoS().seen=true;save();
    if(!ov){ov=document.createElement("div");ov.className="overlay";ov.id="ovDino";
      ov.innerHTML=`<div class="dnbar"><button class="hpill dnback" id="dnBack" aria-label="Back">\u2B05</button><b class="dntitle"></b><span class="hpill" id="dnGems"></span></div><div class="dnbody"></div>`;
      document.body.appendChild(ov);ov.querySelector("#dnBack").onclick=back;
      DinoKit.still(ov);}
    DinoMap.styles();ov.classList.add("on");Modes.open("dino",ov);go("map");
  }
  function bar(){if(ov)ov.querySelector("#dnGems").textContent="\u{1F48E} "+(+state.gems||0);}
  function leave(){DinoKit.cancelAsk();if(un){try{un();}catch(e){console.warn("dino unmount:",e&&e.message);}un=null;}
    // the canvases of the screen he leaves go back at once: an old iPad closes the page when they pile up
    if(ov)ov.querySelectorAll(".dnbody canvas").forEach(DinoKit.zero);DinoKit.freeCv();}
  function go(id,args){
    const s=screens[id];if(!s)return false;leave();cur=id;arg=args||{};const b=ov.querySelector(".dnbody");b.innerHTML="";b.className="dnbody dn-"+id;
    ov.querySelector(".dntitle").textContent=typeof s.title==="function"?s.title(args||{}):s.title;bar();
    un=s.mount(b,args||{})||null;return true;
  }
  function back(){Sound.sfx.soft();if(cur==="map")close();else{
    // a screen's `up` is the screen that Back goes to, or up(args) that says it: a name, or [name, args]
    const s=screens[cur],u=s&&(typeof s.up==="function"?s.up(arg):s.up),to=Array.isArray(u)?u:[u];if(to[0]&&screens[to[0]])go(to[0],to[1]);else go("map");}}
  function close(){leave();cur=null;if(ov){ov.querySelector(".dnbody").innerHTML="";Modes.shut(ov);}try{DinoArt.clear();}catch(e){}try{DinoScene.clear();}catch(e){}}
  return{screens,open,go,back,close,bar,built,siteOpen,starsOf,siteStars,siteAll,gold,star,cur:()=>cur};
})();
