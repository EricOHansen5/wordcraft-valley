// Every animal is drawn whole (app/dino/art.js): an eye where DinoArt.eye says it is, in each pose he sees, and the legs that are
// painted after the head. (A second function named eye once took the place of the one that paints it: no eyes, and no near legs.)
"use strict";
const {launch,check}=require("./lib");
(async()=>{const t=check("dino eyes");
  const {page:p,errs,close,E}=await launch({seed:{gems:50,settings:{goal:0}},home:true,viewport:{width:1024,height:768},settle:300});
  const r=await E(()=>{const bad=[],cv=document.createElement("canvas");cv.width=700;cv.height=420;const c=cv.getContext("2d",{willReadFrequently:true});let n=0;
    const ink=(x,y,w,h)=>{const d=c.getImageData(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h))).data;let k=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)k++;return k;};
    WCV.dinos.list.forEach(d=>["idle","walk","run"].forEach(pose=>{const h=Math.min(200,560/DinoArt.aspect(d.id)),o={x:350,y:330,h,t:.4,pose,dir:1};let ok=false,e=null;
      // a blink is short: one of three moments has the eye open. The animals with no bones have eyes of their own kinds, not looked for here
      for(const tt of[.4,1.3,2.2]){o.t=tt;c.clearRect(0,0,700,420);DinoArt.clear();DinoArt.draw(c,d.id,o);e=DinoArt.eye(d.id,o);const z=Math.max(2,Math.ceil(e.r)),px=c.getImageData(Math.round(e.x)-z,Math.round(e.y)-z,z*2+1,z*2+1).data;let w=0,k=0;
        for(let i=0;i<px.length;i+=4){if(px[i+3]<200)continue;if(px[i]>235&&px[i+1]>230&&px[i+2]>215)w++;if(px[i]<70&&px[i+1]<60&&px[i+2]<55)k++;}if(w>=3&&k>=3){ok=true;break;}}
      n++;if(!ok&&d.kind!=="bug")bad.push(d.id+" "+pose+": no eye");if(!(ink(0,0,700,420)>h*h*.05))bad.push(d.id+" "+pose+": nearly nothing drawn");}));
    // what is painted after the eye is there too: with the eye painting broken, the picture stops at the head
    const whole=id=>{c.clearRect(0,0,700,420);DinoArt.clear();DinoArt.draw(c,id,{x:350,y:330,h:200,t:.4,pose:"idle",dir:1});return ink(0,300,700,40);};
    return{bad,n,feet:["trex","tri","steg","mam"].map(whole)};});
  t.ok(r.n===240&&!r.bad.length,"all eighty animals have an eye, standing, walking and running ("+r.bad.length+" of "+r.n+" without) "+r.bad.join(", "));
  t.ok(r.feet.every(v=>v>1500),"and their legs reach the ground ("+r.feet.join(", ")+")");
  await E(()=>{WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.built=true;x.bones=d.bones.slice();});Dino.open();Dino.go("map");});await p.waitForTimeout(600);
  t.ok(!errs.length,"no page errors "+errs.slice(0,3).join(" | "));await close();t.done();})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
