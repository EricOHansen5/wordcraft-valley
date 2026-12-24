/* ================================================================
   DINO ISLAND: the hub. One overlay (#ovDino, mode "dino"); Dino.go(screen,args) swaps the screen inside it.
   A screen is Dino.screens.<id>={title, mount(body,args)} -> unmount(); body fills the space under the bar.
   dig {id} -> lab {id} -> the dinosaur is alive: run {id}, park {}, book {id}.
   The save is state.dino (DinoS() fills it for any save).
   ================================================================ */
function DinoS(){
  const s=state.dino&&typeof state.dino==="object"?state.dino:(state.dino={});
  const obj=k=>{if(!s[k]||typeof s[k]!=="object"||Array.isArray(s[k]))s[k]={};};
  if(typeof s.seen!=="boolean")s.seen=false;["dinos","tut","fibs"].forEach(obj);
  WCV.dinos.list.forEach(d=>{let x=s.dinos[d.id];if(!x||typeof x!=="object")x=s.dinos[d.id]={};
    if(!Array.isArray(x.bones))x.bones=[];if(typeof x.built!=="boolean")x.built=false;if(!x.paint||typeof x.paint!=="object"){x.paint={c:0,p:0};try{x.paint=Object.assign({},DinoArt.defaults(d.id));}catch(e){}}
    ["fed","runs","best","pets"].forEach(k=>{if(typeof x[k]!=="number")x[k]=0;});if(typeof x.book!=="boolean")x.book=false;});
  return s;
}
const Dino=(()=>{
  const screens={};let ov=null,cur=null,un=null;
  const list=()=>WCV.dinos.list,built=()=>list().filter(d=>DinoS().dinos[d.id].built).map(d=>d.id);
  // a site opens when two dinosaurs of the site before it are built
  function siteOpen(i){return i===0||WCV.dinos.sites[i-1].dinos.filter(id=>DinoS().dinos[id].built).length>=2;}
  function open(){
    DinoS().seen=true;save();
    if(!ov){ov=document.createElement("div");ov.className="overlay";ov.id="ovDino";
      ov.innerHTML=`<div class="dnbar"><button class="hpill dnback" id="dnBack" aria-label="Back">\u2B05</button><b class="dntitle"></b><span class="hpill" id="dnGems"></span></div><div class="dnbody"></div>`;
      document.body.appendChild(ov);ov.querySelector("#dnBack").onclick=back;
      // no page zoom from two busy hands (Safari pinches even with user-scalable=no) and no long-press menu on a picture
      ["gesturestart","gesturechange"].forEach(k=>ov.addEventListener(k,e=>e.preventDefault(),{passive:false}));
      ov.addEventListener("touchmove",e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault();},{passive:false});ov.addEventListener("contextmenu",e=>e.preventDefault());}
    DinoMap.styles();ov.classList.add("on");Modes.open("dino",ov);go("map");
  }
  function bar(){if(ov)ov.querySelector("#dnGems").textContent="\u{1F48E} "+(+state.gems||0);}
  function leave(){DinoKit.cancelAsk();if(un){try{un();}catch(e){console.warn("dino unmount:",e&&e.message);}un=null;}
    // the canvases of the screen he leaves go back at once: an old iPad closes the page when they pile up
    if(ov)ov.querySelectorAll(".dnbody canvas").forEach(DinoKit.zero);DinoKit.freeCv();}
  function go(id,args){
    const s=screens[id];if(!s)return false;leave();cur=id;const b=ov.querySelector(".dnbody");b.innerHTML="";b.className="dnbody dn-"+id;
    ov.querySelector(".dntitle").textContent=typeof s.title==="function"?s.title(args||{}):s.title;bar();
    un=s.mount(b,args||{})||null;return true;
  }
  function back(){Sound.sfx.soft();if(cur==="map")close();else go("map");}
  function close(){leave();cur=null;if(ov){ov.querySelector(".dnbody").innerHTML="";Modes.shut(ov);}try{DinoArt.clear();}catch(e){}try{DinoScene.clear();}catch(e){}}
  return{screens,open,go,back,close,bar,built,siteOpen,cur:()=>cur};
})();
