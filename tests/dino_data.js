// Dino Island data (app/content/dinos.js): every shape is complete, ids are unique, every sentence he reads himself
// decodes at level 11 or lower, look-alikes differ, plain ASCII. Node + the page in jsdom (for Decode).
"use strict";
const fs=require("fs"),path=require("path"),{JSDOM}=require("jsdom"),fdb=require("fake-indexeddb");
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log("PASS "+m);}else{fail++;console.log("FAIL "+m);}};
const done=()=>{console.log(`dino data: ${pass} passed, ${fail} failed`);process.exit(fail?1:0);};
const FILE=path.join(__dirname,"../app/content/dinos.js"),src=fs.readFileSync(FILE,"utf8");
let D=null;try{global.window=global;require(FILE);D=global.WCV&&global.WCV.dinos;}catch(e){console.log(String(e));}
ok(!!D,"app/content/dinos.js loads and sets WCV.dinos");
if(!D)done();

const str=s=>typeof s==="string"&&s.trim()===s&&s.length>0,url=s=>/^https:\/\/\S+$/.test(s),count=s=>s.split(/\s+/).length;
const uniq=a=>new Set(a).size===a.length;
const PROPS="tulip tube wiwax bug worm fern cycad conifer ginkgo horsetail log rock boulder egg eggcrack nest meat fish leaf berry flower bush puddle mud volcano bone crate tent jeep flag sign cone nut moss bud stem frond weed sponge clam squid bubble shrimp coil lily".split(" ");
ok(/^[\x00-\x7f]*$/.test(src)&&!/<\/script/i.test(src),"plain ASCII, no closing script tag");

// ---------- sites, dinosaurs, bones ----------
const ids=D.list.map(d=>d.id);
ok(ids.length===80&&uniq(ids),"80 animals, each id once");
ok(D.sites.length===20&&uniq(D.sites.map(s=>s.id))&&D.sites.map(s=>s.dinos).flat().sort().join()===ids.slice().sort().join(),"20 sites, every animal at exactly one");
ok(D.sites.every(s=>str(s.name)&&str(s.place)&&str(s.period)&&s.mya>0),"every site has a name, place, period and age");
for(const d of D.list){
  ok(str(d.name)&&str(d.short)&&d.syl.length>1&&["meat","plants","both"].includes(d.diet)&&str(d.power),`${d.id}: name, syllables, diet, power`);
  ok(d.bones.length===5&&uniq(d.bones)&&d.bones.every(b=>D.words[b]),`${d.id}: five different bones, each a known word`);
}
ok(D.list.filter(d=>d.kind==="reptile").map(d=>d.id).join()==="tylo,elasmo,arche,ptera,sarco,posto,desma,drepa,boa,carbo,ichthy,plesi,dimor"&&D.list.filter(d=>d.swim).map(d=>d.id).join()==="tylo,elasmo,arche,dunk,titan,clado,cten,anoma,trilo,opab,hallu,ichthy,plesi,doru,basilo"&&D.list.filter(d=>d.live).map(d=>d.id).join()==="tylo,elasmo,boa,ichthy,plesi","thirteen reptiles that are not dinosaurs: five swim, five have live babies, and two whales swim too");
ok(["tylo","elasmo","arche","ptera"].every(id=>!/dinosaur/i.test(D.facts[id].read)),"no page of theirs calls them dinosaurs");
ok(D.list.filter(d=>d.kind==="mammal").map(d=>d.id).join()==="mam,saber,wolf,sloth,parac,woolly,rhino,clion,steppe,paki,ambulo,doru,basilo"&&D.list.every(d=>d.kind===undefined||["reptile","mammal","early","fish","bug","bird"].includes(d.kind)),"eight mammals of the Ice Age, one from long before it, and four early whales");
ok(["mam","saber","wolf","sloth"].every(id=>!/dinosaur/i.test([D.facts[id].read,D.facts[id].tell,D.facts[id].alive].concat(D.facts[id].more).join())),"nothing said about them calls them dinosaurs");
ok(D.list.filter(d=>d.kind==="early").map(d=>d.id).join()==="dime,eryo,boom,coty,hylo,koola"&&D.list.filter(d=>d.wet).map(d=>d.id).join()==="eryo,boom,koola","five from before the dinosaurs and one that lived on beside them, three of them amphibians");
ok(["dime","eryo","boom","coty"].every(id=>!/(your|this|a) dinosaur[.!]/i.test([D.facts[id].read,D.facts[id].alive].concat(D.facts[id].more).join())),"nothing said about them calls them dinosaurs");
ok(D.list.filter(d=>d.kind==="fish").map(d=>d.id).join()==="dunk,titan,clado,cten"&&["dunk","titan","clado","cten"].every(id=>!/(your|this|a) dinosaur[.!]/i.test([D.facts[id].read,D.facts[id].alive].concat(D.facts[id].more).join())),"four of the first big fish, none of them called a dinosaur");
ok(D.list.filter(d=>d.kind==="bug").map(d=>d.id).join()==="anoma,trilo,opab,hallu,arthro,megan,pulmo"&&["anoma","trilo","opab","hallu","arthro","megan","pulmo"].every(id=>!/(your|this|a) (dinosaur|bone)[.!]/i.test([D.facts[id].read,D.facts[id].alive].concat(D.facts[id].more).join())),"seven animals with no bones, never called dinosaurs");
ok(D.sites.every(s=>s.mya>=1||str(s.ago)),"a site younger than a million years says how old it is in words");
// ---------- words and foods ----------
const spell=p=>{let end="";const s=p.map(x=>{if(/^[a-z]_e$/.test(x)){end="e";return x[0];}return x;}).join("");return s+end;};
const wordOk=(w,o)=>{ok(spell(o.p)===w&&o.t>0,`${w}: its sound tiles spell it`);
  ok(o.look.length===2&&uniq([w].concat(o.look))&&o.look.every(str),`${w}: two look-alikes, all different`);};
for(const w in D.words)wordOk(w,D.words[w]);
for(const f of D.foods){wordOk(f.w,f);ok(PROPS.includes(f.art)&&["plants","meat"].includes(f.kind),`${f.w}: a known prop and a kind`);}
ok(D.foods.length>=12&&uniq(D.foods.map(f=>f.w))&&!D.foods.some(f=>f.w==="grass"),"12 or more foods, each once, no grass");
ok(["plants","meat"].every(k=>D.foods.filter(f=>f.kind===k).length>=4),"at least 4 plant foods and 4 meat foods");
// ---------- facts ----------
ok(Object.keys(D.facts).sort().join()===ids.slice().sort().join(),"facts for every dinosaur and no other");
for(const id of ids){const f=D.facts[id];if(!f)continue;
  ok([f.read,f.tell,f.alive,f.where,f.name_means].every(str)&&f.more.length===3&&f.more.every(str)&&uniq([f.tell].concat(f.more)),`${id}: every text is there`);
  ok([f.lengthM,f.heightM,f.weightKg,f.mya].every(n=>typeof n==="number"&&n>0),`${id}: length, height, weight, age`);
  ok(f.food.length>0&&f.food.every(x=>PROPS.includes(x))&&f.src.length>0&&f.src.every(url),`${id}: foods are props, sources are links`);
}
// ---------- fibs and lines ----------
const yes=D.fibs.filter(f=>f.ok===true).length;
ok(D.fibs.length>=24&&uniq(D.fibs.map(f=>f.id))&&uniq(D.fibs.map(f=>f.say)),`${D.fibs.length} fibs, each once`);
ok(yes>=D.fibs.length*.4&&yes<=D.fibs.length*.6,`about half are true (${yes})`);
const badFib=D.fibs.filter(f=>!(str(f.say)&&str(f.why)&&typeof f.ok==="boolean"&&(f.dino===null||ids.includes(f.dino))&&url(f.src)));
ok(!badFib.length,"every fib is complete"+(badFib.length?": "+badFib.map(f=>f.id):""));
const KEYS="map_hello site_locked new_site all_done".split(" ").concat(D.sites.map(s=>"tell_"+s.id)),noLine=KEYS.filter(k=>!str(D.lines[k]));
ok(!noLine.length,"every shared line is there"+(noLine.length?": "+noLine:""));

// each spoken line gets a recorded clip: 20 words at most, numbers written as words, no site name he shouldn't hear
const spoken=ids.map(id=>D.facts[id]).filter(Boolean).map(f=>[f.read,f.tell,f.alive].concat(f.more)).flat()
  .concat(D.fibs.map(f=>[f.say,f.why]).flat(),Object.values(D.lines)),badSay=spoken.filter(s=>count(s)>20||/\d/.test(s));
ok(!badSay.length,`${spoken.length} spoken lines: 20 words at most, no digits`+(badSay.length?": "+badSay.join(" | "):""));
ok(!/hell creek/i.test(JSON.stringify(D)),"the first site is called Bone Creek everywhere");

// ---------- the page: reading level ----------
const errors=[],dom=new JSDOM(require("./page").html(),{runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){
  w.indexedDB=fdb.indexedDB;w.IDBKeyRange=fdb.IDBKeyRange;
  w.speechSynthesis={cancel(){},getVoices:()=>[],addEventListener(){},speak(u){u.onend&&u.onend();}};
  w.SpeechSynthesisUtterance=function(t){this.text=t;};w.Audio=function(){return{play:()=>Promise.resolve()};};
  w.matchMedia=()=>({matches:false,addListener(){},removeListener(){}});w.URL.createObjectURL=()=>"blob:x";
  w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){}});
  w.onerror=(m,s,l,c,e)=>errors.push(e?e.stack.split("\n").slice(0,2).join(" | "):m);}});
setTimeout(()=>{
  const hard=t=>{try{return dom.window.eval(`Decode.check(${JSON.stringify(t)},11)`).filter(x=>!x.ok).map(x=>x.w+" "+x.t);}catch(e){return["(Decode failed: "+e.message+") "+errors.join(" / ")];}};
  for(const id of ids){const t=(D.facts[id]||{}).read||"",bad=hard(t);ok(t&&!bad.length,`${id}: readable at level 11: "${t}"${bad.length?" (not yet: "+bad.join(", ")+")":""}`);}
  const top={};ids.forEach(id=>{const m=dom.window.eval(`Math.max(...Decode.check(${JSON.stringify(D.facts[id].read)},11).map(x=>x.t))`);top[id]=m;});const l=ids.map(id=>top[id]);
  ok(l.filter(t=>t>=8).length>=60&&l.filter(t=>t>9).length<=24,`the lines are for a reader getting ready for 2nd grade (level 8 or more: ${l.filter(t=>t>=8).length}, above 9: ${l.filter(t=>t>9).length})`);
  done();
},1500);
