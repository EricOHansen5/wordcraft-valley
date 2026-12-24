/* Wordcraft Valley: Dino Island (the DINO sections play it). Plain data, ASCII only. */
"use strict";window.WCV=window.WCV||{};WCV.dinos={
  sites:[
    {id:"hell",name:"Hell Creek",place:"Montana, USA",period:"Cretaceous",mya:66,dinos:["trex","tri","anky","pachy"]},
    {id:"morrison",name:"Rock Ridge",place:"Colorado, USA",period:"Jurassic",mya:150,dinos:["steg","brachi","allo","diplo"]},
    {id:"gobi",name:"Red Sands",place:"Gobi Desert, Mongolia",period:"Cretaceous",mya:75,dinos:["raptor","proto","theri","ovi"]}],
  // bones: the word on each bone's tag, in the order he digs them
  list:[
    {id:"trex",name:"Tyrannosaurus rex",short:"T. rex",syl:["tie","RAN","oh","SORE","us"],diet:"meat",power:"roar",bones:["leg","rib","jaw","tail","skull"]},
    {id:"tri",name:"Triceratops",short:"Triceratops",syl:["try","SAIR","uh","tops"],diet:"plants",power:"charge",bones:["leg","rib","hip","horn","skull"]},
    {id:"anky",name:"Ankylosaurus",short:"Ankylosaurus",syl:["an","KY","low","SORE","us"],diet:"plants",power:"club",bones:["leg","rib","plate","skull","club"]},
    {id:"pachy",name:"Pachycephalosaurus",short:"Pachy",syl:["pack","ee","SEF","uh","low","SORE","us"],diet:"plants",power:"bonk",bones:["leg","rib","hip","tail","skull"]},
    {id:"steg",name:"Stegosaurus",short:"Stegosaurus",syl:["STEG","oh","SORE","us"],diet:"plants",power:"spike",bones:["leg","rib","plate","spike","skull"]},
    {id:"brachi",name:"Brachiosaurus",short:"Brachiosaurus",syl:["BRACK","ee","oh","SORE","us"],diet:"plants",power:"reach",bones:["leg","rib","hip","neck","skull"]},
    {id:"allo",name:"Allosaurus",short:"Allosaurus",syl:["AL","oh","SORE","us"],diet:"meat",power:"roar",bones:["leg","rib","claw","jaw","skull"]},
    {id:"diplo",name:"Diplodocus",short:"Diplodocus",syl:["dip","LOD","oh","kus"],diet:"plants",power:"whip",bones:["leg","rib","neck","tail","skull"]},
    {id:"raptor",name:"Velociraptor",short:"Velociraptor",syl:["vel","OSS","ee","RAP","tor"],diet:"meat",power:"leap",bones:["leg","rib","arm","claw","skull"]},
    {id:"proto",name:"Protoceratops",short:"Protoceratops",syl:["PRO","toe","SAIR","uh","tops"],diet:"plants",power:"dig",bones:["leg","rib","beak","tail","skull"]},
    {id:"theri",name:"Therizinosaurus",short:"Therizinosaurus",syl:["THAIR","ih","ZEEN","oh","SORE","us"],diet:"plants",power:"slash",bones:["leg","rib","arm","claw","neck"]},
    {id:"ovi",name:"Oviraptor",short:"Oviraptor",syl:["OH","vee","RAP","tor"],diet:"both",power:"dash",bones:["leg","rib","arm","beak","skull"]}],
  // the words: p sound tiles, t level, look two look-alikes
  words:{
    leg:{p:["l","e","g"],t:2,look:["log","peg"]},rib:{p:["r","i","b"],t:2,look:["rub","rip"]},hip:{p:["h","i","p"],t:2,look:["hop","lip"]},
    jaw:{p:["j","aw"],t:8,look:["jam","saw"]},tail:{p:["t","ai","l"],t:7,look:["tall","nail"]},skull:{p:["s","k","u","ll"],t:4,look:["skill","shell"]},
    horn:{p:["h","or","n"],t:6,look:["corn","hand"]},plate:{p:["p","l","a_e","t"],t:5,look:["plant","skate"]},club:{p:["c","l","u","b"],t:4,look:["clap","cub"]},
    spike:{p:["s","p","i_e","k"],t:5,look:["spin","smoke"]},neck:{p:["n","e","ck"],t:3,look:["nest","net"]},claw:{p:["c","l","aw"],t:8,look:["clap","crow"]},
    arm:{p:["ar","m"],t:6,look:["ram","art"]},beak:{p:["b","ea","k"],t:7,look:["bake","back"]}},
  facts:{},foods:[],fibs:[],lines:{}
};
