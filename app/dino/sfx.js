/* ================================================================
   DINO SFX: Dino Island's voices, tools and music, all synthesised on the game's own Sound.ctx()
   Voices follow the research where there is some: the big meat-eaters boom with a closed mouth, as crocodiles do; the
   long-necks hum; the horned ones honk; the feathered ones chirp, cluck and trill; Ankylosaurus chirps like a flute over
   a rumble (the 2023 Pinacosaurus larynx). Nobody knows the real sounds. An iPad speaker plays little under 150 Hz, so
   every low voice carries its upper harmonics through "throat" filters.
   Each sound is one group of nodes that unplugs itself when its last source ends. Music is written as bars of scale
   steps, played by one timer that looks .3 s ahead; it parks for a rest, a hidden page, another mode or
   settings.ambient off, and goes on from the same bar. Nothing here throws, and a suspended context gets nothing.
   ================================================================ */
const DinoSfx=(()=>{
  const rnd=(a,b)=>a+Math.random()*(b-a),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const quiet=()=>{try{return Rest.quiet();}catch(e){return false;}};
  const talking=()=>{try{return Sound.busy();}catch(e){return false;}};
  // the game's context if it is running, else null (never one of our own, and never woken while he rests)
  function live(){if(quiet())return null;try{const c=Sound.ctx();return c&&c.state==="running"?c:null;}catch(e){return null;}}

  /* ---- the bus: a gentle limiter, so a stomp, a roar and a crunch together never clip ---- */
  const buses=new WeakMap();
  function bus(c){let b=buses.get(c);if(b)return b;
    const l=c.createDynamicsCompressor(),g=c.createGain();l.threshold.value=-12;l.knee.value=8;l.ratio.value=6;l.attack.value=.004;l.release.value=.16;
    g.gain.value=.62;l.connect(g);g.connect(c.destination);      // .62 takes back the compressor's own make-up gain
    const len=c.sampleRate*2,n=c.createBuffer(1,len,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    b={in:l,noise:n};buses.set(c,b);return b;}

  /* ---- a group: oscillators and noise with envelopes, unplugged together ---- */
  // Safari can collect a playing source and then never say it ended, so every group is held here with the time it is over,
  // and a group past its time is unplugged by the next one made (else the 24 allowed fill up and the island goes silent)
  let groups=0;const plugged=new Set();
  const sweep=()=>plugged.forEach(p=>{if(p.c.currentTime>p.over+.5||p.c.state==="closed")p.off();});
  function group(c,dest,gain){
    const out=c.createGain(),nodes=[out];let left=0,sealed=false;sweep();out.gain.value=gain;out.connect(dest);groups++;
    const me={c,over:c.currentTime,src:[],off(){if(!plugged.delete(me))return;me.src.forEach(s=>{s.onended=null;});nodes.forEach(n=>{try{n.disconnect();}catch(e){}});nodes.length=0;groups--;}};plugged.add(me);
    const add=n=>{nodes.push(n);return n;};
    const free=()=>{if(sealed&&left<=0)me.off();};
    const run=(s,t,d,off)=>{left++;me.src.push(s);me.over=Math.max(me.over,t+d);s.onended=()=>{s.onended=null;left--;free();};if(off==null)s.start(t);else s.start(t,off);s.stop(t+d+.03);};
    // attack a, then either a struck fall (no r) or held and let go over the last r seconds
    const env=(p,t,d,g,a,r)=>{a=Math.min(a||.004,d*.6);p.setValueAtTime(0,t);p.linearRampToValueAtTime(g,t+a);
      if(r){p.setValueAtTime(g,Math.max(t+a,t+d-r));p.linearRampToValueAtTime(0,t+d);}
      else{p.exponentialRampToValueAtTime(.0002,t+d);p.linearRampToValueAtTime(0,t+d+.01);}};
    // a pitch: a number, or [f0,f1,...] spread evenly over the sound, or [[place 0-1,f],...]
    const pitch=(p,f,t,d)=>{if(typeof f==="number"){p.setValueAtTime(f,t);return;}
      f.forEach((x,i)=>{const at=Array.isArray(x)?x:[i/(f.length-1),x];if(!i)p.setValueAtTime(at[1],t);else p.exponentialRampToValueAtTime(at[1],t+Math.max(.002,at[0]*d));});};
    const filt=(type,f,q,t,d)=>{const x=add(c.createBiquadFilter());x.type=type;pitch(x.frequency,f,t,d);x.Q.value=q||.7;return x;};
    const lfo=(hz,depth,param,t,d)=>{const o=add(c.createOscillator()),g=add(c.createGain());o.frequency.value=hz;g.gain.value=depth;o.connect(g);g.connect(param);run(o,t,d);};
    const G={
      // o: {a,r,lp,vib:[hz,part of the pitch]}
      osc(type,f,t,d,g,o){o=o||{};const s=add(c.createOscillator()),e=add(c.createGain());s.type=type;pitch(s.frequency,f,t,d);
        if(o.vib)lfo(o.vib[0],(typeof f==="number"?f:Array.isArray(f[0])?f[0][1]:f[0])*o.vib[1],s.frequency,t,d);
        env(e.gain,t,d,g,o.a,o.r);let n=s;if(o.lp){n=filt("lowpass",o.lp,.7,t,d);s.connect(n);}n.connect(e);e.connect(out);run(s,t,d);},
      // o: {type,f,q,a,r,am:[hz,depth]}
      noise(t,d,g,o){o=o||{};const s=add(c.createBufferSource()),e=add(c.createGain()),x=filt(o.type||"bandpass",o.f||1000,o.q,t,d);
        s.buffer=bus(c).noise;s.loop=true;env(e.gain,t,d,g,o.a,o.r);s.connect(x);x.connect(e);
        if(o.am){const m=add(c.createGain());m.gain.value=1-o.am[1]/2;lfo(o.am[0],o.am[1]/2,m.gain,t,d);e.connect(m);m.connect(out);}else e.connect(out);
        run(s,t,d,Math.random()*1.9);},
      // a throat: two rough strings through formants. o: {type,F:[[hz,q,gain]],a,r,rough:[hz,part],am:[hz,depth],vib}
      throat(f,t,d,g,o){const e=add(c.createGain()),mix=add(c.createGain());env(e.gain,t,d,g,o.a||.06,o.r||d*.35);
        const base=Array.isArray(f)?(Array.isArray(f[0])?f[0][1]:f[0]):f;
        [0,11].forEach(cents=>{const s=add(c.createOscillator());s.type=o.type||"sawtooth";s.detune.value=cents;pitch(s.frequency,f,t,d);
          if(o.rough)lfo(o.rough[0],base*o.rough[1],s.frequency,t,d);if(o.vib)lfo(o.vib[0],base*o.vib[1],s.frequency,t,d);s.connect(mix);run(s,t,d);});
        mix.gain.value=.5;o.F.forEach(x=>{const b=filt("bandpass",x[0],x[1],t,d),k=add(c.createGain());k.gain.value=x[2];mix.connect(b);b.connect(k);k.connect(e);});
        if(o.am){const m=add(c.createGain());m.gain.value=1-o.am[1]/2;lfo(o.am[0],o.am[1]/2,m.gain,t,d);e.connect(m);m.connect(out);}else e.connect(out);},
      end(){sealed=true;free();}};
    return G;
  }
  // build(G,t) makes one sound now; at most 24 at once, so a storm of taps stays light
  function shoot(gain,build){
    const c=live();if(!c)return;if(groups>=24){sweep();if(groups>=24)return;}let G=null;
    try{G=group(c,bus(c).in,gain*(talking()?.45:1));build(G,c.currentTime+.012);}catch(e){}
    if(G)G.end();}

  /* ---- voices: each species' own call. p pitch, d length, g loudness, so every mood is still that animal ---- */
  const boom=(G,t,f,d,g,F,o)=>{G.throat([[0,f*.82],[.3,f*1.12],[1,f*.72]],t,d,g,Object.assign({F,a:d*.3,r:d*.5},o));
    G.osc("triangle",[f*3.3,f*4.5,f*2.9],t,d,g*.3,{a:d*.3,r:d*.5});};
  const CALL={
    // closed-mouth booms with a slow swell and a second, lower answer
    trex:(G,t,p,d,g)=>{boom(G,t,66*p,1.7*d,g,[[190,3,.9],[330,3,1.9],[560,4,1.7],[950,5,1]],{rough:[21,.09],am:[19,.45]});
      G.noise(t+.1*d,1.4*d,g*.4,{f:[260,620,240],q:1.1,a:.5*d,r:.7*d,am:[19,.8]});if(d>.6)boom(G,t+1.45*d,54*p,1*d,g*.75,[[170,3,.9],[300,3,1.8],[500,4,1.5],[820,5,.8]],{am:[15,.4]});},
    // higher and raspier: three pushes
    allo:(G,t,p,d,g)=>[0,.36,.74].forEach((s,i)=>{if(d<.6&&i>1)return;const l=(i===2?.95:.42)*d;
      G.throat([[0,98*p],[.35,(138+i*8)*p],[1,92*p]],t+s*d,l,g*(.75+i*.12),{F:[[260,3,1.2],[560,4,1.1],[1150,5,.5]],a:l*.25,r:l*.5,rough:[31,.1],am:[27,.4]});
      G.noise(t+s*d,l,g*.28,{f:[500,1000,420],q:1.2,a:l*.3,r:l*.5});}),
    // a whale of a hum that rises, hangs and sinks
    brachi:(G,t,p,d,g)=>{const f=[[0,108*p],[.4,172*p],[.65,164*p],[1,92*p]],L=2.7*d,o={a:L*.25,r:L*.45,vib:[4.2,.012]};
      [1,2,3,4].forEach((h,i)=>G.osc("sine",f.map(x=>[x[0],x[1]*h]),t,L,g*[.6,.55,.28,.1][i],o));G.noise(t,L,g*.08,{f:380,q:1,a:L*.4,r:L*.5});},
    // two long notes, the second bending up, with a soft shimmer
    diplo:(G,t,p,d,g)=>[[0,[132*p,126*p,118*p],1.1],[.95,[118*p,150*p,208*p],1.5]].forEach(n=>[1,2,3,5].forEach((h,i)=>
      G.osc(i?"sine":"triangle",n[1].map(x=>x*h),t+n[0]*d,n[2]*d,g*[.6,.45,.22,.07][i],{a:.3*d,r:.6*d,vib:[5.5,.018]}))),
    // a big round bellow, then a honk
    tri:(G,t,p,d,g)=>{const F=[[330,3,1.3],[760,4,.9],[1350,5,.3]];G.throat([[0,118*p],[.25,176*p],[.7,164*p],[1,112*p]],t,1.05*d,g,{F,a:.1*d,r:.4*d,rough:[24,.05],am:[23,.25]});
      G.throat([[0,150*p],[.3,205*p],[1,150*p]],t+1.02*d,.48*d,g*.8,{F,a:.05*d,r:.22*d});},
    // the same family, small: a quick hronk-hronk
    proto:(G,t,p,d,g)=>[0,.3,.56].forEach((s,i)=>G.throat([[0,235*p],[.35,(320+i*22)*p],[1,215*p]],t+s*d,.24*d,g*(.8+i*.1),{type:"square",F:[[520,3,1],[1150,4,.7],[2000,5,.2]],a:.03,r:.12*d})),
    // a slow creaky groan
    steg:(G,t,p,d,g)=>{G.throat([[0,86*p],[.3,78*p],[.6,112*p],[1,74*p]],t,1.8*d,g,{F:[[230,4,1.5],[480,5,1],[880,6,.4]],a:.35*d,r:.7*d,am:[11,.75]});
      G.osc("sine",[172*p,156*p,224*p,148*p],t,1.8*d,g*.25,{a:.4*d,r:.8*d});},
    // flute chirps over a rumble
    anky:(G,t,p,d,g)=>{G.throat([[0,84*p],[.5,98*p],[1,76*p]],t,1.7*d,g*.6,{F:[[210,3,1.4],[420,4,.8]],a:.3*d,r:.7*d,am:[16,.5]});
      [[.12,[560,840,790],.34],[.52,[700,1010,930],.3],[.86,[840,1180,760],.62]].forEach(n=>{const f=n[1].map(x=>x*p);
        G.osc("triangle",f,t+n[0]*d,n[2]*d,g*.36,{a:.05*d,r:.16*d,vib:[13,.022]});G.noise(t+n[0]*d,n[2]*d,g*.18,{f,q:9,a:.03,r:.12*d});});},
    // a wobbly bleat
    pachy:(G,t,p,d,g)=>[[0,.42],[.48,.75]].forEach((n,i)=>G.throat([[0,250*p],[.2,(330+i*30)*p],[1,262*p]],t+n[0]*d,n[1]*d,g,{F:[[620,3,1.1],[1250,4,.7],[2300,6,.18]],a:.04,r:.25*d,am:[13,.7],vib:[13,.03]})),
    // two chirps up, then a trill coming down
    raptor:(G,t,p,d,g)=>{[[0,1150,1850],[.17,1300,2100]].forEach(n=>G.osc("triangle",[n[1]*p,n[2]*p,n[1]*1.15*p],t+n[0]*d,.13*d,g*.5,{a:.012,r:.06*d}));
      for(let i=0;i<7;i++)G.osc("triangle",[(1750-i*85)*p,(1330-i*70)*p],t+(.38+i*.066)*d,.06*d,g*(.5-i*.04),{a:.006,r:.03*d});
      G.throat([[0,300*p],[1,240*p]],t+.36*d,.5*d,g*.3,{F:[[700,3,1],[1500,4,.5]],a:.05,r:.25*d,am:[15,.9]});},
    // a very big goose: deep hoots and a rattle in the throat
    theri:(G,t,p,d,g)=>[[0,.4,1],[.46,.4,1.12],[.95,.85,.9]].forEach(n=>{const f=n[2]*p;G.throat([[0,168*f],[.3,222*f],[1,158*f]],t+n[0]*d,n[1]*d,g*.85,{F:[[300,3,1.2],[680,4,.8],[1500,6,.2]],a:.07*d,r:.22*d});
      G.osc("sine",[336*f,444*f,316*f],t+n[0]*d,n[1]*d,g*.2,{a:.07*d,r:.22*d,vib:[7,.02]});}),
    // cluck, cluck, cluck, coo
    ovi:(G,t,p,d,g)=>{[0,.15,.3].forEach((s,i)=>{G.osc("triangle",[(620+i*50)*p,(940+i*40)*p,520*p],t+s*d,.085*d,g*.6,{a:.006,r:.05*d});G.noise(t+s*d,.03,g*.3,{f:1900*p,q:2});});
      G.osc("triangle",[[0,560*p],[.3,820*p],[1,600*p]],t+.5*d,.62*d,g*.5,{a:.05*d,r:.3*d,vib:[21,.05]});},
    // a slide trumpet: air through a long hollow crest. One low note, then one that climbs and hangs
    para:(G,t,p,d,g)=>[[0,[[0,104*p],[.2,116*p],[1,108*p]],.75],[.72,[[0,112*p],[.35,164*p],[.75,174*p],[1,138*p]],1.35]].forEach((n,i)=>{
      G.throat(n[1],t+n[0]*d,n[2]*d,g*(.8+i*.15),{F:[[250,3,1.1],[520,4,1.1],[930,5,.6],[1500,6,.2]],a:.09*d,r:.35*d,vib:[5,.012]});[2,3].forEach((h,j)=>G.osc("triangle",n[1].map(x=>[x[0],x[1]*h]),t+n[0]*d,n[2]*d,g*[.26,.12][j],{a:.1*d,r:.4*d,vib:[5,.012]}));}),
    // a rough snort and a bellow
    styra:(G,t,p,d,g)=>{G.noise(t,.22*d,g*.4,{f:[900,420],q:1,a:.03,r:.12*d});const F=[[380,3,1.3],[840,4,.9],[1500,5,.3]];
      G.throat([[0,140*p],[.3,196*p],[1,126*p]],t+.2*d,.95*d,g,{F,a:.08*d,r:.4*d,rough:[27,.07],am:[25,.3]});},
    // T. rex's cousin: the same boom, a step higher and quicker
    gorgo:(G,t,p,d,g)=>{boom(G,t,84*p,1.25*d,g,[[230,3,1],[420,3,1.8],[720,4,1.4],[1150,5,.7]],{rough:[25,.1],am:[22,.4]});G.noise(t+.08*d,1*d,g*.32,{f:[340,760,300],q:1.1,a:.35*d,r:.5*d,am:[22,.7]});},
    // an ostrich's boom, boom, then two quick peeps
    strut:(G,t,p,d,g)=>{[0,.3].forEach((s,i)=>G.throat([[0,150*p],[.4,(182+i*20)*p],[1,140*p]],t+s*d,.27*d,g*.8,{F:[[300,3,1.3],[620,4,.7]],a:.05*d,r:.14*d}));
      [0,.13].forEach((s,i)=>G.osc("triangle",[(900+i*160)*p,(1350+i*180)*p],t+(.68+s)*d,.1*d,g*.5,{a:.01,r:.06*d}));},
    // under the sea: a deep growl with a stream of clicks
    tylo:(G,t,p,d,g)=>{G.throat([[0,74*p],[.4,108*p],[1,62*p]],t,1.3*d,g,{F:[[210,3,1.4],[430,4,1],[820,5,.4]],a:.3*d,r:.6*d,rough:[29,.08]});
      for(let i=0;i<9;i++)G.noise(t+(.1+i*.1)*d,.03,g*.4,{f:(900+i*70)*p,q:5});},
    // a long whale song that climbs, then slides away
    elasmo:(G,t,p,d,g)=>{const f=[[0,150*p],[.3,290*p],[.55,250*p],[.75,340*p],[1,170*p]],L=2.1*d;[1,2,3].forEach((h,i)=>G.osc("sine",f.map(x=>[x[0],x[1]*h]),t,L,g*[.7,.28,.1][i],{a:L*.2,r:L*.4,vib:[5,.02]}));},
    // huff ... and a slow, low creak
    arche:(G,t,p,d,g)=>{G.noise(t,.4*d,g*.5,{f:[420,900,300],q:1,a:.12*d,r:.22*d});G.throat([[0,96*p],[.5,122*p],[1,84*p]],t+.45*d,.95*d,g,{F:[[260,4,1.4],[560,5,.8]],a:.2*d,r:.45*d,am:[9,.7]});},
    // a big sea bird: two rasping cries
    ptera:(G,t,p,d,g)=>[[0,.4,1],[.42,.7,1.14]].forEach(n=>{const q=n[2]*p;G.throat([[0,420*q],[.25,640*q],[1,380*q]],t+n[0]*d,n[1]*d,g*.8,{F:[[900,3,1.2],[1900,4,.8],[3100,6,.25]],a:.03*d,r:.2*d,rough:[41,.08]});G.noise(t+n[0]*d,n[1]*d,g*.18,{f:[1500,2300,1200],q:2,a:.04*d,r:.2*d});}),
    // a trumpet that climbs and breaks, over a low rumble
    mam:(G,t,p,d,g)=>{G.throat([[0,72*p],[.5,88*p],[1,64*p]],t,1.5*d,g*.55,{F:[[210,3,1.2],[430,4,.8]],a:.2*d,r:.6*d,am:[13,.5]});
      G.throat([[0,300*p],[.18,520*p],[.6,590*p],[1,390*p]],t+.12*d,1.15*d,g*.8,{F:[[820,3,1.3],[1650,4,1],[2700,5,.4]],a:.05*d,r:.35*d,rough:[37,.05],vib:[8,.015]});G.noise(t+.12*d,1.1*d,g*.16,{f:[900,1900,1100],q:1.5,a:.05*d,r:.35*d});},
    // a big cat: a growl that opens into a roar
    saber:(G,t,p,d,g)=>{G.throat([[0,92*p],[.35,158*p],[.7,140*p],[1,84*p]],t,1.35*d,g,{F:[[420,3,1.3],[860,4,1],[1500,5,.45]],a:.16*d,r:.5*d,rough:[31,.12],am:[27,.45]});G.noise(t+.1*d,1.1*d,g*.3,{f:[500,1100,420],q:1,a:.2*d,r:.5*d,am:[27,.6]});},
    // a long howl, a little lower than a gray wolf's
    wolf:(G,t,p,d,g)=>{const f=[[0,250*p],[.16,430*p],[.55,455*p],[.8,400*p],[1,270*p]],L=2*d;[1,2,3].forEach((h,i)=>G.osc(i?"sine":"triangle",f.map(x=>[x[0],x[1]*h]),t,L,g*[.6,.26,.1][i],{a:L*.12,r:L*.4,vib:[5,.012]}));},
    // two slow, sleepy bellows
    sloth:(G,t,p,d,g)=>[[0,.6,1],[.72,.95,.88]].forEach(n=>{const q=n[2]*p;G.throat([[0,118*q],[.35,150*q],[1,96*q]],t+n[0]*d,n[1]*d,g*.9,{F:[[330,3,1.4],[700,4,.8],[1300,5,.2]],a:.12*d,r:.35*d,am:[8,.3]});G.noise(t+n[0]*d,n[1]*d,g*.12,{f:[500,800,400],q:1,a:.12*d,r:.3*d});}),
    // a long, rough hiss with a low growl under it
    dime:(G,t,p,d,g)=>{G.noise(t,1.3*d,g*.5,{f:[900,2100,700],q:.9,a:.2*d,r:.55*d,am:[21,.35]});G.throat([[0,78*p],[.4,104*p],[1,66*p]],t+.08*d,1.15*d,g*.7,{F:[[300,3,1.3],[720,4,.7],[1400,5,.2]],a:.18*d,r:.5*d,am:[21,.4]});},
    // three deep croaks, like a very big frog
    eryo:(G,t,p,d,g)=>[[0,1],[.42,1.06],[.84,.92]].forEach(n=>{const q=n[1]*p;G.throat([[0,84*q],[.3,112*q],[1,78*q]],t+n[0]*d,.36*d,g,{F:[[360,3,1.5],[820,4,.8],[1500,5,.2]],a:.03*d,r:.12*d,am:[32,.75]});}),
    // quick, small croaks with a bubble at the end
    boom:(G,t,p,d,g)=>{[[0,1],[.2,1.12],[.4,1.05],[.6,1.2]].forEach(n=>{const q=n[1]*p;G.throat([[0,190*q],[.4,255*q],[1,180*q]],t+n[0]*d,.17*d,g*.8,{F:[[620,3,1.4],[1350,4,.7],[2300,5,.2]],a:.02*d,r:.07*d,am:[40,.6]});});G.osc("sine",[[0,300*p],[1,820*p]],t+.84*d,.13*d,g*.4,{a:.02*d,r:.06*d});},
    // a slow, round grunt, then a sigh
    coty:(G,t,p,d,g)=>{G.throat([[0,92*p],[.4,124*p],[1,74*p]],t,.95*d,g,{F:[[280,3,1.5],[620,4,.8],[1150,5,.2]],a:.14*d,r:.35*d,am:[9,.35]});G.noise(t+1.0*d,.7*d,g*.22,{f:[700,480,300],q:1,a:.12*d,r:.45*d});},
    // fish have no voice we know of, so these are the sounds they make: two snaps of the jaws, and bubbles
    dunk:(G,t,p,d,g)=>{[0,.34].forEach((n,i)=>{G.noise(t+n*d,.05,g*.66,{f:(1500-i*250)*p,q:1.6});G.osc("sine",[[0,190*p],[1,62*p]],t+n*d,.2*d,g*.65,{a:.004,r:.14*d});});G.noise(t+.5*d,.5*d,g*.25,{f:[300,700,260],q:1,a:.14*d,r:.3*d});bubbles(G,t+.62*d,6,p,d,g);},
    // a great slow gulp
    titan:(G,t,p,d,g)=>{G.noise(t,.9*d,g*.45,{f:[260,820,300],q:1.2,a:.4*d,r:.35*d});G.osc("sine",[[0,110*p],[.6,230*p],[1,70*p]],t+.85*d,.38*d,g,{a:.05*d,r:.2*d});bubbles(G,t+1.2*d,7,p*.8,d,g);},
    // a swish, and it is gone
    clado:(G,t,p,d,g)=>{[0,.24].forEach(n=>G.noise(t+n*d,.24*d,g*.7,{f:[600*p,2100*p,700*p],q:1.1,a:.07*d,r:.14*d}));bubbles(G,t+.5*d,5,p*1.4,d,g);},
    cten:(G,t,p,d,g)=>{G.noise(t,.3*d,g*.6,{f:[480*p,1500*p,520*p],q:1.1,a:.1*d,r:.16*d});G.noise(t+.32*d,.04,g*.7,{f:1900*p,q:2});G.osc("sine",[[0,240*p],[1,90*p]],t+.32*d,.16*d,g*.58,{a:.004,r:.1*d});bubbles(G,t+.55*d,5,p*1.15,d,g);},
    // a small, quick crow's caw, and wings
    micro:(G,t,p,d,g)=>{[0,.3].forEach((n,i)=>G.throat([[0,560*p],[.3,(720+i*60)*p],[1,470*p]],t+n*d,.22*d,g*.8,{F:[[1150,4,1],[2300,5,.6]],a:.012,r:.1*d,am:[34,.6]}));for(let i=0;i<4;i++)G.noise(t+(.62+i*.1)*d,.07*d,g*.35,{f:[500*p,1300*p,500*p],q:1,a:.02*d,r:.04*d});},
    // quick high peeps
    sino:(G,t,p,d,g)=>{[0,.13,.26,.46].forEach((n,i)=>G.osc("triangle",[(1500+i*110)*p,(2150+i*90)*p,(1650+i*60)*p],t+n*d,.09*d,g*.55,{a:.008,r:.05*d}));},
    // a deep boom that swells, then a hoarse breath
    yuty:(G,t,p,d,g)=>{G.throat([[0,78*p],[.3,122*p],[1,70*p]],t,1.05*d,g*1.1,{F:[[340,3,1.2],[820,4,.7],[1700,6,.2]],a:.12*d,r:.4*d,am:[19,.55]});G.noise(t+.15*d,.9*d,g*.4,{f:[420*p,900*p,360*p],q:1.1,a:.15*d,r:.45*d});},
    // a parrot's squawk, and two clicks of the beak
    psit:(G,t,p,d,g)=>{G.throat([[0,430*p],[.25,620*p],[1,380*p]],t,.34*d,g*.9,{F:[[950,4,1.1],[1900,5,.7]],a:.015,r:.14*d,am:[26,.65]});[.46,.6].forEach(n=>G.noise(t+n*d,.03,g,{f:2300*p,q:3}));},
    // the biggest of all: a very low, slow call, and a thump you can feel
    argen:(G,t,p,d,g)=>{const f=[[0,74*p],[.4,118*p],[.7,110*p],[1,62*p]],L=2.6*d,o={a:L*.22,r:L*.45,vib:[3.6,.012]};[1,2,3,4].forEach((h,i)=>G.osc("sine",f.map(x=>[x[0],x[1]*h]),t,L,g*[.5,.6,.36,.16][i],o));G.noise(t,L,g*.08,{f:300,q:1,a:L*.4,r:L*.5});},
    // a roar with a hiss in it
    giga:(G,t,p,d,g)=>{boom(G,t,74*p,1.4*d,g*.86,[[210,3,1],[380,3,1.9],[640,4,1.5],[1060,5,.8]],{rough:[23,.09],am:[17,.45]});G.noise(t+.2*d,1.1*d,g*.36,{f:[900,1700,700],q:1,a:.4*d,r:.6*d,am:[24,.5]});},
    // a bull's snort, then a short bellow
    carno:(G,t,p,d,g)=>{G.noise(t,.16*d,g*.8,{f:[700*p,420*p],q:1.4,a:.01,r:.09*d});G.throat([[0,104*p],[.35,168*p],[1,96*p]],t+.24*d,.75*d,g,{F:[[290,3,1.2],[660,4,1],[1250,5,.3]],a:.06*d,r:.3*d,am:[21,.4]});},
    // after the dinosaurs: a long hiss, a huff and a snap, a screech with a low boom under it, and a very low rumble
    boa:(G,t,p,d,g)=>{G.noise(t,1.1*d,g*.62,{f:[2600*p,4200*p,3000*p],q:1.2,a:.16*d,r:.5*d});G.noise(t+.1*d,.9*d,g*.3,{f:[700*p,1100*p,600*p],q:1,a:.3*d,r:.4*d});},
    carbo:(G,t,p,d,g)=>{G.noise(t,.55*d,g*.5,{f:[500*p,900*p,420*p],q:1.1,a:.12*d,r:.3*d});[.66,.82].forEach(n=>G.noise(t+n*d,.03,g*.8,{f:900*p,q:3}));},
    kelen:(G,t,p,d,g)=>{[[0,.5,1],[.52,.62,.88]].forEach(n=>{const q=n[2]*p;G.throat([[0,240*q],[.3,420*q],[1,230*q]],t+n[0]*d,n[1]*d,g*.55,{F:[[900,3,1.4],[1900,4,.8]],a:.03*d,r:.2*d,rough:[38,.06]});});boom(G,t,96*p,1*d,g*.45,[[240,3,1],[480,3,1]]);},
    // Whale Valley: two sharp yips; a low, wet growl; quick clicks and a rising whistle; one long, deep moan
    paki:(G,t,p,d,g)=>{[[0,.2],[.3,.26]].forEach(n=>G.throat([[0,420*p],[.3,640*p],[1,380*p]],t+n[0]*d,n[1]*d,g*.6,{F:[[900,3,1.3],[1900,4,.6]],a:.02*d,r:.1*d}));},
    ambulo:(G,t,p,d,g)=>{G.throat([[0,90*p],[.3,130*p],[1,76*p]],t,.9*d,g*.9,{F:[[340,3,1.5],[760,4,.8]],a:.06*d,r:.3*d,am:[22,.7]});},
    doru:(G,t,p,d,g)=>{for(let i=0;i<6;i++)G.noise(t+i*.05*d,.025,g*.3,{f:(2100+i*140)*p,q:6});G.osc("sine",[620*p,980*p,1380*p],t+.36*d,.5*d,g*.42,{a:.04,r:.14*d});},
    basilo:(G,t,p,d,g)=>{G.throat([[0,70*p],[.35,104*p],[.8,92*p],[1,60*p]],t,1.3*d,g,{F:[[260,3,1.6],[560,5,.9]],a:.12*d,r:.45*d,vib:[4,.02]});},
    // Polar Night: three quick chirps; a rasping bark; two honks through a hollow nose; two slow, deep croaks
    leael:(G,t,p,d,g)=>{[[0,.16],[.22,.16],[.44,.24]].forEach(n=>G.throat([[0,760*p],[.5,1120*p],[1,820*p]],t+n[0]*d,n[1]*d,g*.45,{F:[[1500,3,1.2],[2900,4,.6]],a:.02*d,r:.08*d}));},
    austro:(G,t,p,d,g)=>{G.throat([[0,150*p],[.25,230*p],[.7,200*p],[1,120*p]],t,d,g*.8,{F:[[520,3,1.4],[1100,4,.9],[2100,5,.3]],a:.06*d,r:.35*d,rough:[37,.14]});G.noise(t,.9*d,g*.25,{f:[900,1800,700],q:1,a:.05*d,r:.4*d});},
    mutta:(G,t,p,d,g)=>{[[0,.5,1],[.62,.8,.94]].forEach(n=>G.throat([[0,150*n[2]*p],[.15,196*n[2]*p],[.8,190*n[2]*p],[1,140*n[2]*p]],t+n[0]*d,n[1]*d,g*.8,{F:[[300,3,1.6],[640,5,1],[1250,6,.3]],a:.04*d,r:.2*d,vib:[6,.012]}));},
    koola:(G,t,p,d,g)=>[[0,1],[.5,.9]].forEach(n=>{const q=n[1]*p;G.throat([[0,62*q],[.3,84*q],[1,56*q]],t+n[0]*d,.46*d,g,{F:[[300,3,1.5],[700,4,.8]],a:.04*d,r:.16*d,am:[26,.8]});}),
    // the Frozen North: a warm trumpet, lower and shorter than the Columbian mammoth's; a huff and a squeal; a deep double roar; a long grunt
    woolly:(G,t,p,d,g)=>{G.throat([[0,66*p],[.5,80*p],[1,60*p]],t,1.3*d,g*.5,{F:[[200,3,1.2],[410,4,.8]],a:.2*d,r:.5*d,am:[11,.5]});G.throat([[0,250*p],[.25,430*p],[.55,400*p],[1,300*p]],t+.1*d,.95*d,g*.75,{F:[[720,3,1.3],[1450,4,.9],[2400,5,.3]],a:.06*d,r:.35*d,rough:[33,.06],vib:[7,.015]});},
    rhino:(G,t,p,d,g)=>{[0,.24].forEach(s=>G.noise(t+s*d,.18*d,g*.55,{f:[700,320],q:1,a:.02*d,r:.12*d}));G.throat([[0,170*p],[.3,300*p],[1,210*p]],t+.5*d,.7*d,g*.65,{F:[[520,3,1.3],[1200,4,.8]],a:.05*d,r:.3*d,rough:[41,.08]});},
    clion:(G,t,p,d,g)=>{[[0,.75,1],[.8,.95,.88]].forEach(n=>{G.throat([[0,84*n[2]*p],[.3,150*n[2]*p],[1,78*n[2]*p]],t+n[0]*d,n[1]*d,g*.95,{F:[[390,3,1.4],[800,4,1],[1400,5,.4]],a:.1*d,r:.4*d,rough:[29,.12],am:[24,.4]});G.noise(t+n[0]*d,n[1]*d,g*.22,{f:[480,900,380],q:1,a:.1*d,r:.4*d});});},
    steppe:(G,t,p,d,g)=>{G.throat([[0,88*p],[.3,112*p],[.7,104*p],[1,74*p]],t,1.35*d,g*.85,{F:[[280,3,1.4],[620,4,.8]],a:.15*d,r:.5*d,rough:[22,.12],am:[18,.5]});},
    // the Jurassic Coast: a run of dolphin squeaks, a low song that bends, a scratchy screech, and a slow grumble with a puff
    ichthy:(G,t,p,d,g)=>{[0,.16,.34,.58].forEach((s,i)=>G.osc("sine",[(760+i*130)*p,(1250+i*110)*p,(880+i*90)*p],t+s*d,.15*d,g*.42,{a:.02,r:.08*d}));for(let i=0;i<7;i++)G.noise(t+(.75+i*.055)*d,.025,g*.3,{f:(1900+i*120)*p,q:6});},
    plesi:(G,t,p,d,g)=>{const f=[[0,210*p],[.35,330*p],[.6,240*p],[1,290*p]],L=1.5*d;[1,2].forEach((h,i)=>G.osc("sine",f.map(x=>[x[0],x[1]*h]),t,L,g*[.7,.22][i],{a:L*.2,r:L*.4,vib:[6,.025]}));},
    dimor:(G,t,p,d,g)=>{[[0,.22,1],[.27,.2,1.1],[.52,.42,.94]].forEach(n=>G.throat([[0,560*n[2]*p],[.3,820*n[2]*p],[1,520*n[2]*p]],t+n[0]*d,n[1]*d,g*.6,{F:[[1100,3,1.2],[2300,4,.7]],a:.02*d,r:.12*d,rough:[46,.1]}));},
    sceli:(G,t,p,d,g)=>{G.throat([[0,98*p],[.45,124*p],[1,88*p]],t,1.1*d,g*.75,{F:[[250,3,1.4],[520,4,.9]],a:.18*d,r:.4*d,am:[12,.4]});G.noise(t+1.05*d,.3*d,g*.35,{f:[700,340],q:1,a:.05*d,r:.18*d});},
    // Egg Mountain: a long soft honk, two quick chirps, a double hoot, and a snort with a grunt
    maia:(G,t,p,d,g)=>{G.throat([[0,120*p],[.2,170*p],[.7,165*p],[1,118*p]],t,1.1*d,g*.7,{F:[[420,3,1.3],[900,4,.9],[1700,5,.3]],a:.08*d,r:.3*d});},
    oro:(G,t,p,d,g)=>{[[0,.2],[.28,.26]].forEach(n=>G.throat([[0,620*p],[.4,980*p],[1,700*p]],t+n[0]*d,n[1]*d,g*.5,{F:[[1300,3,1.2],[2600,4,.6]],a:.02*d,r:.1*d}));},
    trood:(G,t,p,d,g)=>{[[0,.3,1],[.38,.5,.86]].forEach(n=>G.throat([[0,300*n[2]*p],[.25,390*n[2]*p],[1,310*n[2]*p]],t+n[0]*d,n[1]*d,g*.6,{F:[[520,4,1.4],[1100,4,.5]],a:.04*d,r:.16*d}));},
    eini:(G,t,p,d,g)=>{G.noise(t,.2*d,g*.4,{f:[800,380],q:1,a:.03,r:.1*d});G.throat([[0,95*p],[.3,130*p],[1,82*p]],t+.2*d,.6*d,g*.75,{F:[[360,3,1.3],[800,4,.9],[1500,5,.3]],a:.05*d,r:.2*d,rough:[30,.12]});},
    parac:(G,t,p,d,g)=>{boom(G,t,66*p,1.4*d,g*.8,[[190,3,1.1],[380,3,1.4],[700,4,.8]],{am:[11,.4]});},
    // the first dinosaurs and their neighbors: quick chirps, a deep croc growl, a grunt, and a click and squeak
    coelo:(G,t,p,d,g)=>{[[0,1],[.17,1.15],[.34,1.05],[.62,.9]].forEach(n=>{const q=n[1]*p;G.throat([[0,330*q],[.3,470*q],[1,300*q]],t+n[0]*d,.14*d,g*.62,{F:[[950,3,1.4],[2200,4,.8]],a:.014*d,r:.06*d});});},
    posto:(G,t,p,d,g)=>{boom(G,t,82*p,1.2*d,g*.8,[[230,3,1],[420,3,1.7],[760,4,1.2]],{rough:[27,.1],am:[21,.5]});G.noise(t+.25*d,.8*d,g*.3,{f:[1100,1900,800],q:1,a:.3*d,r:.4*d});},
    desma:(G,t,p,d,g)=>{[[0,.34,1],[.45,.5,.86]].forEach(n=>{const q=n[2]*p;G.throat([[0,120*q],[.35,150*q],[1,98*q]],t+n[0]*d,n[1]*d,g*.78,{F:[[420,3,1.5],[980,4,.9]],a:.03*d,r:.16*d});});},
    drepa:(G,t,p,d,g)=>{[0,.07,.14].forEach(n=>G.noise(t+n*d,.02,g*.7,{f:2300*p,q:5}));[[.26,1],[.44,1.2]].forEach(n=>{const q=n[1]*p;G.throat([[0,560*q],[.4,800*q],[1,520*q]],t+n[0]*d,.13*d,g*.58,{F:[[1400,3,1.2],[2900,4,.6]],a:.012*d,r:.06*d});});},
    // giant bugs: many small feet and a hiss, a deep buzz, clicking claws; and a little lizard's chirp
    arthro:(G,t,p,d,g)=>{for(let i=0;i<14;i++)G.noise(t+i*.036*d,.014,g*(.3+.2*(i%2)),{f:(1300+i%4*300)*p,q:4});G.noise(t+.5*d,.45*d,g*.34,{f:[1500*p,2600*p,1300*p],q:1.3,a:.08*d,r:.2*d});},
    megan:(G,t,p,d,g)=>{[[0,.34],[.4,.55]].forEach(n=>{G.osc("sawtooth",[[0,118*p],[.3,150*p],[1,112*p]],t+n[0]*d,n[1]*d,g*.2,{a:.06*d,r:.14*d,vib:[31,.09]});G.osc("triangle",[[0,236*p],[.3,300*p],[1,224*p]],t+n[0]*d,n[1]*d,g*.26,{a:.06*d,r:.14*d,vib:[31,.07]});});},
    pulmo:(G,t,p,d,g)=>{[0,.1,.26,.36].forEach((n,i)=>G.noise(t+n*d,.022,g*.75,{f:(i%2?2500:1700)*p,q:5}));G.noise(t+.52*d,.4*d,g*.3,{f:[900*p,2100*p,1000*p],q:1.6,a:.05*d,r:.2*d});},
    hylo:(G,t,p,d,g)=>{[[0,1],[.15,1.12],[.38,1.05]].forEach(n=>{const q=n[1]*p;G.throat([[0,520*q],[.3,760*q],[1,470*q]],t+n[0]*d,.11*d,g*.62,{F:[[1300,3,1.2],[2700,4,.6]],a:.012*d,r:.05*d});});},
    // nobody knows what these sounded like, so: water, clicks and bubbles. Two claws, and a wave of flaps
    anoma:(G,t,p,d,g)=>{[0,.12].forEach(n=>G.noise(t+n*d,.03,g*.7,{f:2300*p,q:3}));for(let i=0;i<5;i++)G.noise(t+(.28+i*.11)*d,.1*d,g*.36,{f:[420*p,980*p,420*p],q:1.1,a:.03*d,r:.05*d});bubbles(G,t+.85*d,5,p*.9,d,g);},
    // a rattle of little legs, then it rolls
    trilo:(G,t,p,d,g)=>{for(let i=0;i<9;i++)G.noise(t+i*.055*d,.018,g*.5,{f:(1700+i%3*420)*p,q:4});G.osc("sine",[[0,170*p],[.5,250*p],[1,130*p]],t+.55*d,.42*d,g*.45,{a:.05*d,r:.18*d});bubbles(G,t+.95*d,4,p*1.2,d,g);},
    // a long slurp up the trunk
    opab:(G,t,p,d,g)=>{G.osc("triangle",[[0,210*p],[.8,760*p],[1,980*p]],t,.55*d,g*.4,{a:.06*d,r:.08*d,vib:[17,.05]});G.noise(t,.55*d,g*.3,{f:[500*p,1900*p],q:2,a:.08*d,r:.08*d});G.osc("sine",[[0,300*p],[1,110*p]],t+.62*d,.14*d,g*.6,{a:.005,r:.08*d});bubbles(G,t+.8*d,5,p*1.3,d,g);},
    // spikes that ring like a small comb
    hallu:(G,t,p,d,g)=>{[0,1,2,3,4,5,6].forEach(i=>G.osc("triangle",[(880+i*150)*p,(860+i*150)*p],t+i*.07*d,.2*d,g*.26,{a:.004,r:.14*d}));bubbles(G,t+.7*d,4,p*1.5,d,g);},
    // a deep, wet growl that bubbles
    spino:(G,t,p,d,g)=>{boom(G,t,68*p,1.3*d,g*.8,[[190,3,1],[340,3,1.8],[720,4,1.2],[1180,5,.5]],{rough:[19,.1],am:[13,.5]});for(let i=0;i<6;i++)G.osc("sine",[(210+i%3*90)*p,(420+i%3*120)*p],t+(.35+i*.13)*d,.09,g*.3,{a:.01,r:.05});},
    // a crocodile's low rumble, then a snap
    sarco:(G,t,p,d,g)=>{boom(G,t,54*p,1.1*d,g*.8,[[150,3,1],[300,4,1.7],[560,4,.9]],{rough:[27,.12],am:[27,.6]});G.noise(t+1.12*d,.05,g*.8,{f:[2400,700],q:1.2,a:.002,r:.04});},
    // a soft honk through a wide, flat mouth
    niger:(G,t,p,d,g)=>{[1,2,3].forEach((h,i)=>G.osc(i?"sine":"triangle",[128*p*h,172*p*h,166*p*h,118*p*h],t,1.2*d,g*[.6,.42,.2][i],{a:.16*d,r:.4*d,vib:[4.5,.02]}));},
    // two notes, like a big soft horn
    ouran:(G,t,p,d,g)=>{[[0,150,.5],[.5,200,.8]].forEach(n=>[1,2,3].forEach((h,i)=>G.osc(i?"sine":"triangle",[n[1]*p*h,n[1]*1.06*p*h,n[1]*.96*p*h],t+n[0]*d,n[2]*d,g*[.55,.4,.18][i],{a:.08*d,r:.25*d})));},
    // a long, reedy hoot, and its spines rattle
    amarga:(G,t,p,d,g)=>{[1,2,3].forEach((h,i)=>G.osc(i?"sine":"triangle",[150*p*h,205*p*h,160*p*h],t,1.1*d,g*[.6,.4,.16][i],{a:.2*d,r:.45*d,vib:[5,.016]}));for(let i=0;i<7;i++)G.noise(t+(.75+i*.07)*d,.03,g*.45,{f:(1700+i%3*320)*p,q:4});}};
  function bubbles(G,t,n,p,d,g){for(let i=0;i<n;i++){const f=(330+(i*37%5)*90)*p;G.osc("sine",[[0,f],[1,f*2.1]],t+i*.095*d,.085*d,g*.45,{a:.012*d,r:.05*d});}}
  // [loudness, size]: size 1 is the biggest; it sets how deep the crunching and the breathing are
  const BODY={trex:[.5,1],allo:[1.1,.75],brachi:[.42,1],diplo:[.42,.95],tri:[.75,.8],proto:[.58,.35],steg:[.85,.85],anky:[.7,.7],pachy:[.95,.45],raptor:[.55,.2],theri:[.58,.75],ovi:[.5,.25],para:[.62,.8],styra:[.75,.65],gorgo:[.7,.85],strut:[.62,.35],tylo:[.75,.9],elasmo:[.5,.6],arche:[.8,.7],ptera:[.55,.35],mam:[.7,.95],saber:[.8,.45],wolf:[.7,.35],sloth:[.7,.7],dime:[.75,.6],eryo:[.7,.55],boom:[.6,.25],coty:[.55,.65],dunk:[.64,.6],titan:[.8,.7],clado:[.75,.35],cten:[.66,.35],micro:[.55,.15],sino:[.5,.15],yuty:[.72,.85],psit:[.6,.3],argen:[.4,1],giga:[.66,.95],carno:[.8,.75],amarga:[.55,.75],spino:[.64,.95],sarco:[.6,.7],niger:[.5,.8],ouran:[.55,.75],anoma:[.8,.5],trilo:[.8,.3],opab:[.7,.3],hallu:[.7,.25],arthro:[.7,.4],megan:[.9,.2],pulmo:[.7,.3],hylo:[.8,.15],coelo:[.65,.28],posto:[.65,.8],desma:[.7,.6],drepa:[.75,.2],boa:[.8,.5],carbo:[.7,.6],kelen:[.7,.5],parac:[.6,.95],maia:[.62,.75],oro:[.6,.2],trood:[.6,.25],eini:[.75,.6],ichthy:[.78,.35],plesi:[.6,.45],dimor:[.6,.25],sceli:[.65,.5],woolly:[.7,.85],rhino:[.75,.65],clion:[.8,.5],steppe:[.7,.65],leael:[1.3,.3],austro:[1,.7],mutta:[.7,.85],koola:[.6,.6],paki:[1.1,.4],ambulo:[.75,.6],doru:[.9,.6],basilo:[.5,.95]};
  function crunch(G,t,n,size,g){for(let i=0;i<n;i++){const s=t+i*(.17+size*.07);G.noise(s,.07+size*.05,g,{f:[rnd(1500,2100)-size*700,500],q:.9});
    G.noise(s+.035,.04,g*.6,{f:rnd(2200,3400)-size*900,q:1.4});G.osc("sine",[250-size*70,140-size*30],s,.09,g*.6);}return n*(.17+size*.07);}
  function voice(id,mood){
    if(!own(CALL,id))return;const f=CALL[id],b=BODY[id],v=rnd(.96,1.05);
    if(mood==="happy")shoot(b[0]*.8,(G,t)=>{f(G,t,1.2*v,.42,.9);f(G,t+(id==="brachi"||id==="diplo"||id==="argen"?1.05:.72),1.36*v,.48,1);});
    else if(mood==="sleepy")shoot(b[0]*.42,(G,t)=>{f(G,t,.86*v,.8,.8);      // a small call, then a long breath in and out
      G.noise(t+1.5,.9,.3/b[0],{f:[420-b[1]*120,900-b[1]*300],q:1,a:.5,r:.35});G.noise(t+2.5,1.2,.34/b[0],{f:[800-b[1]*300,300],q:1,a:.3,r:.8});});
    else if(mood==="eat")shoot(1+b[1]*.25,(G,t)=>{const at=crunch(G,t,3,b[1],.42);f(G,t+at+.1,1.1*v,.34,b[0]*.45);});
    else shoot(b[0],(G,t)=>f(G,t,v,1,1));
  }

  /* ---- effects ---- */
  const mar=(G,f,t,g,d)=>{G.osc("sine",f,t,d||.42,g);G.osc("sine",f*3.93,t,.09,g*.3);};      // a wooden bar
  const grains=(G,t,n,span,g,lo,hi)=>{for(let i=0;i<n;i++)G.noise(t+span*(i+Math.random())/n,rnd(.018,.045),g*rnd(.45,1)*(1-.5*i/n),{f:rnd(lo,hi),q:2});};
  const twinkle=(G,t,n,g,step)=>{const s=[1047,1175,1319,1568,1760,2093,2349,2637];for(let i=0;i<n;i++){const f=s[Math.min(7,Math.floor(i*7/n+Math.random()*2))];G.osc("sine",f,t+i*(step||.055),.32,g);G.osc("sine",f*2.01,t+i*(step||.055),.12,g*.25);}};
  const FX={
    brush:(G,t,v)=>{const up=Math.random()<.5,a=rnd(1700,2300),b=rnd(2900,4000);G.noise(t,rnd(.09,.13),.34,{f:up?[a,b]:[b,a],q:.7,a:.03,r:.06});},
    pick:(G,t,v)=>{G.osc("triangle",[1500*v,820*v],t,.05,.2);G.noise(t,.03,.5,{type:"highpass",f:2400*v});G.osc("sine",[270*v,150*v],t,.11,.5);grains(G,t+.05,5,.22,.32,800,2600);},
    ping:(G,t)=>[[0,.4],[.27,.13],[.54,.05]].forEach(e=>G.osc("sine",[784,770],t+e[0],.6,e[1],{a:.006})),
    pingnear:(G,t)=>[0,.13].forEach((s,i)=>[[0,.34],[.24,.1]].forEach(e=>{const f=i?1568:1319;G.osc("sine",f,t+s+e[0],.42,e[1]);G.osc("triangle",f*2,t+s+e[0],.16,e[1]*.28);})),
    bonefound:(G,t)=>{G.osc("sine",[220,130],t,.12,.4);[523,659,784,1047,1319].forEach((f,i)=>mar(G,f,t+.04+i*.085,.36,i===4?.8:.4));[659,784].forEach(f=>mar(G,f,t+.38,.16,.8));twinkle(G,t+.5,5,.1);},
    snap:(G,t,v)=>{G.noise(t,.022,.75,{f:1700*v,q:1.6});G.osc("triangle",[520*v,240*v],t,.07,.55);G.noise(t+.045,.02,.5,{f:1150*v,q:2});G.osc("sine",[330*v,190*v],t+.045,.11,.5);
      G.osc("sine",2093*v,t+.09,.3,.12);G.osc("sine",3136*v,t+.14,.3,.09);},
    plaster:(G,t,v)=>{G.noise(t,.16,.6,{type:"lowpass",f:[1500*v,320]});G.osc("sine",[230*v,120*v],t,.13,.4);G.noise(t+.09,.17,.3,{f:[500*v,1500*v,700*v],q:3,a:.05,r:.08});},
    step:(G,t,v)=>{G.osc("sine",[210*v,120*v],t,.09,.34);G.noise(t,.06,.3,{type:"lowpass",f:900*v});},
    bigstep:(G,t,v)=>{G.osc("sine",[130*v,58*v],t,.34,.5);G.osc("triangle",[390*v,210*v],t,.26,.85);G.noise(t,.2,.55,{type:"lowpass",f:[850,220]});grains(G,t+.09,7,.32,.24,1300,3400);},
    jump:(G,t,v)=>{G.osc("triangle",[250*v,640*v],t,.2,.34,{a:.012});G.noise(t,.16,.1,{f:[700,2200],q:1,a:.05});},
    land:(G,t,v)=>{G.osc("sine",[190*v,85*v],t,.17,.6);G.osc("triangle",[340*v,200*v],t,.1,.42);G.noise(t+.015,.2,.3,{f:[1100,420],q:.6,a:.02});},
    bonk:(G,t,v)=>{G.osc("sine",[620*v,390*v],t,.13,.5);G.osc("triangle",[310*v,190*v],t,.17,.42);G.noise(t,.018,.45,{f:1500,q:1.5});G.osc("sine",[300*v,420*v,330*v,390*v,350*v],t+.13,.36,.17,{a:.03});},
    whoosh:(G,t,v)=>G.noise(t,.42,.55,{f:[[0,380*v],[.5,2100*v],[1,650*v]],q:1.1,a:.17,r:.22}),
    munch:(G,t)=>crunch(G,t,3,rnd(.35,.6),.5),
    splash:(G,t,v)=>{G.noise(t,.42,.5,{f:[2600*v,750],q:.6,a:.012});G.osc("sine",[320*v,130],t,.14,.32);for(let i=0;i<5;i++){const f=rnd(480,1100);G.osc("sine",[f,f*1.7],t+.14+i*rnd(.05,.075),.07,.17);}},
    egg:(G,t,v)=>{[0,.16,.27].forEach((s,i)=>{G.noise(t+s,.025,.55,{f:rnd(2300,3300),q:1.4});G.osc("triangle",[1100*v,640*v],t+s,.035,.3);grains(G,t+s+.02,2,.06,.25,2500,4200);});G.osc("triangle",[1250*v,1900*v,1500*v],t+.46,.14,.2,{a:.015,r:.06});},
    spray:(G,t,v)=>{G.noise(t,.3,.3,{f:[4200*v,5200],q:.6,a:.02,r:.12});G.noise(t,.3,.16,{f:2300*v,q:.8,a:.02,r:.12});},
    pop:(G,t,v)=>{G.osc("sine",[380*v,980*v],t,.085,.55);G.noise(t,.012,.25,{f:2200,q:1});},
    sparkle:(G,t)=>twinkle(G,t,7,.19),
    levelup:(G,t)=>{[523,659,784,1047].forEach((f,i)=>{mar(G,f,t+i*.1,.3);G.osc("triangle",f,t+i*.1,.16,.13,{lp:2600});});
      [523,784,1047,1319].forEach(f=>{G.osc("triangle",f,t+.46,.95,.15,{a:.02,r:.6,lp:2400});mar(G,f,t+.46,.13,.8);});G.osc("sine",[196,131],t+.46,.35,.4);twinkle(G,t+.62,7,.1,.07);}};
  const LEVEL={step:1.8,bigstep:.9,land:1.25,plaster:1.7,splash:1.35,brush:.8,pop:1.3,jump:1.3,bonk:1.2,spray:.55,levelup:.62,bonefound:.85,egg:.8},GAP={brush:55,step:60,pick:60,sparkle:90,ping:90};const lastAt={};
  function play(name){
    if(!own(FX,name))return;const now=Date.now(),gap=GAP[name]||35;if(lastAt[name]&&now-lastAt[name]<gap&&now>=lastAt[name])return;lastAt[name]=now;      // a doubled call in one frame is one sound
    shoot(LEVEL[name]||1,(G,t)=>FX[name](G,t,rnd(.92,1.09)));}

  /* ---- music ----
     A tune is 16 bars: chords (scale steps) and a melody of 8 half-beats a bar. 0-9 a-e are scale steps up from the key
     note, z y x the three under it, "." is a rest. Each time round is arranged differently (4 ways), so 64 bars go by
     before it comes back the same; grace notes are left to chance. */
  const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10];
  const step=ch=>{const i="zyx".indexOf(ch);return i>=0?-1-i:parseInt(ch,16);};
  const TUNES={
    // curious and bouncy
    dig:{bpm:104,key:60,scale:MAJ,swing:.1,lead:"mar",alt:"pluck",arp:"pluck",kit:"hand",level:.5,
      ch:[0,0,3,4,0,5,3,0,5,3,0,4,3,4,0,0],
      mel:"0.24.2.4 7.42..2. 5.35.3.5 4.6.8... 0.24.2.4 7.57.9.7 5.3.5.3. 2.0.0... 9.79.7.5 7.53.5.. 4.24.7.4 6.84.6.. 5.7.a.9. 8.6.4.6. 7.42.4.2 0...0..."},
    // careful tinkering: short plucks and a tick-tock
    lab:{bpm:90,key:65,scale:MAJ,swing:.14,lead:"pluck",alt:"kal",arp:"mar",kit:"tick",level:.6,
      ch:[0,1,4,0,0,3,4,0,5,1,4,2,3,4,0,0],
      mel:"4...2.4. 5.3.1... 6.4.1.4. 2...0... 4.7.4.2. 5...3.5. 8.6.4.6. 7....... 9...7.5. 8.5.3... 6.8.6.4. 6...4.2. 5.3.5.7. 6.4.1.z. 0.2.4.2. 0......."},
    // off we go
    run:{bpm:138,key:62,scale:MAJ,swing:0,lead:"mar",alt:"horn",arp:"pluck",kit:"drive",level:.55,
      ch:[0,4,5,3,0,4,3,4,5,3,0,4,3,4,0,0],
      mel:"4.44.2.4 6.66.4.. 7.77.5.7 5.3.5... 7.77.4.7 8.86.8.. a.97.5.7 8...6... 9.97.9.. 7.75.7.. 4.47.9.7 8.64.6.. a.a9.7.. 8.89.8.6 7.42.4.7 7...7..."},
    // slow and dreamy
    park:{bpm:70,key:63,scale:MAJ,swing:0,lead:"kal",alt:"pluck",arp:"kal",kit:"soft",pad:true,level:.42,
      ch:[0,3,5,3,0,2,3,4,5,2,3,0,1,4,0,0],
      mel:"4...7... 5..3.... 9...7... 7..5.... 4...2.4. 6...4... 5.7.a... 8....... 9...c... b..9.... a...7... 9..7.... 8...5.3. 6...4... 7..4..2. 0......."},
    // an adventure theme: a horn over hand drums, minor to bright and home
    map:{bpm:108,key:62,scale:MIN,swing:0,lead:"horn",alt:"mar",arp:"pluck",kit:"march",level:.6,
      ch:[0,5,2,6,0,5,6,0,2,6,0,5,5,6,0,0],
      mel:"0..04.4. 5..45.7. 6..42.4. 3..1.... 0..04.4. 7..57.9. 8..68.a. 7....... 9..b9.6. 8..a8.6. 7..97.4. 5..7.... 7.9.7.5. 8.a.8.6. 7..42.4. 0..0...."}};
  Object.keys(TUNES).forEach(k=>{TUNES[k].bars=TUNES[k].mel.split(" ");});
  const INST={
    mar:(G,f,t,g)=>{G.osc("sine",f,t,.5,g);G.osc("sine",f*3.93,t,.08,g*.22);},
    pluck:(G,f,t,g)=>G.osc("triangle",f,t,.36,g*.9,{lp:[2600,700]}),
    kal:(G,f,t,g)=>{G.osc("sine",f,t,1.1,g);G.osc("sine",f*2,t,.5,g*.22);G.osc("sine",f*5.4,t,.05,g*.12);},
    horn:(G,f,t,g,d)=>G.osc("sawtooth",f,t,Math.max(.24,d),g*.62,{a:.05,r:.12,lp:[800,1500,900],vib:[5,.004]}),
    bass:(G,f,t,g,d)=>{G.osc("triangle",f,t,d,g,{lp:700});G.osc("sine",f*2,t,d*.7,g*.45);},
    pad:(G,f,t,g,d)=>{G.osc("triangle",f,t,d,g,{a:d*.35,r:d*.45,lp:1100});G.osc("triangle",f*1.004,t,d,g*.7,{a:d*.4,r:d*.45,lp:1100});},
    lo:(G,v,t,g)=>{G.osc("sine",[190*v,105*v],t,.17,g);G.noise(t,.03,g*.35,{f:700,q:1});},
    hi:(G,v,t,g)=>{G.osc("sine",[330*v,250*v],t,.1,g*.7);G.noise(t,.025,g*.4,{f:1700,q:1.2});},
    sh:(G,v,t,g)=>G.noise(t,.05,g*.42,{type:"highpass",f:5200,a:.012}),
    wood:(G,v,t,g)=>G.osc("sine",[980*v,860*v],t,.05,g*.6)};
  // drums, 16 steps a bar: capitals are played harder; the second bar of each pair answers the first
  const KIT={
    hand:{lo:["L.....l.L.......","L.....l.L...l..."],hi:["....h..h....h...","....h..h....h.hh"],sh:["..s...s...s...s.","..s...s...s...s."]},
    tick:{wood:["w.......o.......","w.......o.....o."],lo:["l...............","l.........l....."],sh:["....s.......s...","....s.......s..."]},
    drive:{lo:["L...L...L...L...","L...L...L...L.l."],hi:["....H.......H..h","....H..h....H.hh"],sh:["s.s.s.s.s.s.s.s.","s.s.s.s.s.s.s.s."]},
    soft:{lo:["l...............","l.........l....."],sh:["........s.......","....s.......s..."]},
    march:{lo:["L.....l.L.......","L.....l.L.l....."],hi:["....H...h.h.H...","....H...h.h.H.hh"],sh:["....s.......s...","..s...s...s...s."]}};
  const MUSIC=.2,AHEAD=.3;
  let want=null,tune=null,timer=null,armed=false,notes=0;
  function freq(T,deg,oct){const n=Math.floor(deg/7);return 440*Math.pow(2,(T.key+T.scale[deg-n*7]+12*(n+(oct||0))-69)/12);}
  // sixteenth i of the song: whatever starts there. The arrangement goes by which time round it is (pass 0-3)
  function sixteenth(U,i,t){
    const T=U.T,s=i%16,bar=Math.floor(i/16)%16,all=Math.floor(i/16),pass=Math.floor(all/16)%4,q=60/T.bpm/4,ch=T.ch[bar],sec=bar>>2;
    const hit=(inst,f,g,d)=>{notes++;const G=group(U.c,U.out,1);try{INST[inst](G,f,t,g*rnd(.88,1.06),d);}finally{G.end();}};
    // drums come in after 4 bars the first time, and thin out for the third time's first half
    const K=KIT[T.kit],thin=(all<4)||(pass===2&&sec<2);
    Object.keys(K).forEach(k=>{if(thin&&k!=="sh"&&k!=="wood")return;const x=K[k][bar%2][s];if(x!=="."){hit(k,(x==="o"?.75:1)*rnd(.97,1.03),x===x.toUpperCase()?.62:.4);}});
    // bass: the root, then its fifth; the run's bass never stops
    if(T.kit==="drive"?s%4===2||s===0:s===0||(s===10&&T.kit!=="soft")){const d=ch+(s===10||(T.kit==="drive"&&s===14)?4:0);hit("bass",freq(T,d,d>4?-2:-1),.42,T.kit==="soft"?q*12:q*(T.kit==="drive"?2.2:5));}
    if(T.pad&&s===0)[0,2,4].forEach(k=>hit("pad",freq(T,ch+k,ch>3?-1:0),.13,q*17));
    // broken chords under the tune, in a pattern that changes with the section; they carry the third time's opening alone
    const solo=pass===2&&sec<2,A=[[0,2,4,2],[4,2,0,2],[0,4,2,4],[0,2,4,7]][(sec+pass)%4];
    if(s%2===0&&(T.kit==="soft"?s%4===2:s%4===2||(solo||pass===3||sec===2)&&s%8!==0))hit(T.arp,freq(T,ch+A[(s>>1)%4],ch>3?-1:0),solo?.3:.17);
    // the melody: second time round on the other instrument, an octave apart when that suits it
    if(s%2===0&&!solo){const line=T.bars[bar],j=s>>1,x=line[j];if(x!=="."){let L=1;while(j+L<8&&line[j+L]===".")L++;
      const alt=pass===1||(pass===3&&sec===2),inst=alt?T.alt:T.lead,o=inst==="horn"||T.key>62?0:1,f=freq(T,step(x),o);
      hit(inst,f,.5,Math.min(L,4)*q*2*.92);
      if(pass===3&&s%8===0)hit("kal",f*(o?1:2),.12);
      if(L>1&&all>=16&&Math.random()<.12&&s<14){const g=freq(T,step(x)+(Math.random()<.5?2:4),o);U.grace={i:i+2,f:g,inst};}}
      else if(U.grace&&U.grace.i===i){hit(U.grace.inst,U.grace.f,.2,q*1.5);}}
  }
  const allowed=()=>{try{if(state.settings.ambient===false)return false;const m=Modes.top();return m==="dino"||m==="dinoread";}catch(e){return false;}};
  // the tune's own gain is faded and unplugged, so what was already lined up goes with it
  function park(){if(!tune)return;const U=tune;tune=null;pos[U.name]=Math.floor(U.i/16)*16;
    try{const g=U.out.gain,n=U.c.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(0,n,.08);}catch(e){}
    setTimeout(()=>{try{U.out.disconnect();}catch(e){}},700);}
  const pos={};      // where each tune was, in sixteenths: coming back goes on from that bar
  function tick(){
    clearTimeout(timer);timer=null;if(!want)return;
    if(quiet()){park();return;}      // resting or hidden: no timer at all, Rest.onWake starts it again
    if(!allowed()){park();timer=setTimeout(tick,1000);return;}
    const c=live();if(!c){park();timer=setTimeout(tick,500);return;}
    try{
      if(tune&&(tune.name!==want||tune.c!==c))park();
      const T=TUNES[want],now=c.currentTime;
      if(!tune){const out=c.createGain();out.gain.value=0;out.connect(c.destination);tune={name:want,T,c,out,i:pos[want]||0,next:now+.08,vol:-1};}
      const U=tune,vol=MUSIC*T.level*(talking()?.32:1);
      if(vol!==U.vol){U.out.gain.setTargetAtTime(vol,now,vol<U.vol?.07:.45);U.vol=vol;}      // down fast for the voice, back up slowly
      const q=60/T.bpm/4;if(U.next<now-.02)U.next=now+.03;      // the page was held up: go on from here, never catch up in a burst
      while(U.next<now+AHEAD){const off=U.i%4===2?T.swing*q*2:0;sixteenth(U,U.i,U.next+off);U.i++;U.next+=q;}
    }catch(e){}
    timer=setTimeout(tick,110);
  }
  const wake=()=>{if(want)tick();};
  function music(name){
    if(!own(TUNES,name))return;if(want===name&&(tune||timer))return;
    if(!armed){armed=true;try{Rest.onWake(wake);}catch(e){}document.addEventListener("visibilitychange",wake);}
    want=name;tick();}
  function stop(){want=null;clearTimeout(timer);timer=null;park();}
  // _stats is for the tests: groups still plugged in, the tune playing, notes so far
  return{voice,play,music,stop,_stats:()=>({groups,tune:tune&&tune.name,want,timer:!!timer,notes,step:tune?tune.i:0}),
    _names:{voices:Object.keys(CALL),moods:["roar","happy","sleepy","eat"],fx:Object.keys(FX),tunes:Object.keys(TUNES)}};
})();
