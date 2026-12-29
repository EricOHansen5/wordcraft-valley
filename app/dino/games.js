/* ================================================================
   DINO GAMES: the games hut
   The map's Games button opens a page with a tile for each small game. A game adds itself where its code lives:
   DinoGames.add({id, name, icon, sub, order, open, screen}); a tile shows when open() says so.
   ================================================================ */
const DinoGames=(()=>{
  const K=DinoKit,INK="#2e2620",all=[],LINES={hello:"Pick a game to play!"};
  const add=g=>{if(!all.some(x=>x.id===g.id)){all.push(g);all.sort((a,b)=>(a.order||0)-(b.order||0));}};
  const ok=g=>{try{return !g.open||!!g.open();}catch(e){return false;}},list=()=>all.filter(ok),open=()=>list().length>0;
  const css=`
.dng{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:14px;padding:14px;background:linear-gradient(#bfe6f5 0,#d9f0d0 60%,#9fcf86 100%);overflow:auto}
.dng h3{margin:auto 0 0;color:${INK};font:900 clamp(26px,4.4vw,40px)/1.1 ui-rounded,system-ui,sans-serif}
.dng-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,300px));gap:14px;justify-content:center;width:100%;margin-bottom:auto}
.dng.many{gap:10px}.dng.many .dng-g{grid-template-columns:repeat(auto-fit,minmax(170px,230px));gap:12px}.dng.many .dng-t{padding:8px 8px 10px;font-size:clamp(19px,2.5vw,24px);border-radius:20px}.dng.many .dng-t i{font-size:clamp(40px,5.6vw,56px)}
.dng-t{display:flex;flex-direction:column;align-items:center;gap:4px;border:4px solid ${INK};border-radius:24px;background:#fffaf0;padding:14px 10px;color:${INK};box-shadow:0 6px 0 rgba(0,0,0,.3);touch-action:manipulation;font:900 clamp(22px,3.4vw,30px)/1.15 ui-rounded,system-ui,sans-serif}
.dng-t i{font-style:normal;font-size:clamp(48px,9vw,76px);line-height:1}.dng-t small{font-size:.62em;font-weight:800;opacity:.75}
.dngam{position:absolute;z-index:2;right:12px;top:10px;min-height:52px;font-size:19px;padding:6px 12px;background:#cfeaff}
@media(orientation:portrait){.dngam{right:auto;left:12px;top:72px}.dngam.solo{top:10px}}`;
  function mount(b){
    const L=list();if(!L.length){Dino.go("map");return null;}
    b.innerHTML=`<div class="dng${L.length>8?" many":""}"><h3>Games</h3><div class="dng-g">${L.map(g=>`<button class="dng-t" data-g="${g.id}"><i>${g.icon}</i><span>${g.name}</span>${g.sub?`<small>${g.sub}</small>`:""}</button>`).join("")}</div></div>`;
    b.querySelectorAll("[data-g]").forEach(e=>e.onclick=()=>{const g=all.find(x=>x.id===e.dataset.g);Sound.sfx.pop();Dino.go(g.screen||g.id,{});});
    const T=DinoS().tut;if(!T.games){T.games=1;save();K.say(LINES.hello);}
    return null;
  }
  Dino.screens.games={title:"Games",mount};
  return{css,add,list,open,voiceLines:()=>[LINES.hello]};
})();
