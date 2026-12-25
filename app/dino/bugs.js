/* ================================================================
   DINO BUGS: animals with no bones inside (sea creatures from before the fish, and the giant bugs)
   Same calls as DinoArt, which hands these over to here. Units with y UP and the ground at 0, facing right.
   build(id, pose, t) makes a list of parts, back to front; a part is {w: the word of the piece it belongs to,
   p: a closed shape | l: a line with a thickness r (or [from, to]), f: which color, far: on the far side}.
   What the ground keeps of such an animal is its shell and its print, so "the skeleton" is the very same parts in stone.
   ================================================================ */
const DinoBugs=(()=>{
  const INK="#3B3024",PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,k)=>{const x=hex(a),y=hex(b);return"rgb("+x.map((v,i)=>Math.round(v+(y[i]-v)*k)).join()+")";};
  // pose numbers: ph the beat, sw how far things swing, bob, pitch, open (claws and mouths), curl (rolled up), up (spikes, sting), eye 1 open 0 shut 2 glad 3 upset
  function poseOf(pose,t,sp,power){
    const P={ph:t*1.1,sw:.35,bob:1.5*sin(t*1.7),pitch:0,open:.25+.1*sin(t*1.3),curl:0,up:0,reach:0,eye:(t%3.7)<.14?0:1,walk:0,low:0,flap:.25,t},go=(f,sw)=>{P.ph=t*f*(sp||1);P.sw=sw;P.walk=1;P.flap=sw;};
    if(pose==="walk"){go(1.1,.6);P.bob=1.4*sin(P.ph*4*PI);}
    else if(pose==="run"){go(2,1);P.bob=2.4*sin(P.ph*4*PI);P.pitch=.03*sin(P.ph*2*PI);}
    else if(pose==="eat"){P.open=.5+.5*sin(t*8);P.pitch=-.1;P.reach=.3+.2*sin(t*4);}
    else if(pose==="roar"){P.open=1;P.pitch=.12;P.up=1+.12*sin(t*30);P.reach=.7;P.flap=.8;P.ph=t*2.4;}
    else if(pose==="sleep"){P.eye=0;P.open=.05;P.low=1;P.bob=.5*sin(t);P.flap=.08;P.ph=t*.4;P.sw=0;}
    else if(pose==="happy"){P.eye=2;P.bob=7*Math.abs(sin(t*5.5));P.pitch=.1*sin(t*5.5);P.open=.7+.3*sin(t*11);P.flap=1;P.ph=t*2.6;P.up=.4;P.reach=.4;}
    else if(pose==="jump"){P.pitch=.16;P.flap=1;P.ph=t*3;P.open=.6;P.walk=2;}
    else if(pose==="duck"){go(1.6,.7);P.low=.6;}
    else if(pose==="hurt"){P.eye=3;P.pitch=.07*sin(t*16);P.open=.8;P.ph=t*2.6;P.flap=.7;}
    else if(pose==="power"){go(2.6,1.1);if(power==="roll"){P.curl=1;P.walk=0;P.bob=0;}else if(power==="spike"){P.up=1.15+.1*sin(t*26);P.open=1;}else if(power==="slash"){P.open=.5+.6*sin(t*14);P.reach=.8+.3*sin(t*7);}else if(power==="gulp"){P.reach=1+.12*sin(t*9);P.open=.5+.5*sin(t*16);}else if(power==="glide"){P.flap=1.2;P.pitch=.1;}else if(power==="sting"||power==="crunch"){P.up=1;P.open=.5+.5*sin(t*13);P.reach=.6;}else if(power==="snip"){P.up=.6;P.open=.5+.5*sin(t*15);P.reach=.8+.3*sin(t*7.5);}else{P.open=.8;P.pitch=-.04;}P.glide=power==="glide";P.power=1;}
    return P;
  }
  const rot=(p,a,o)=>[o[0]+(p[0]-o[0])*cos(a)-(p[1]-o[1])*sin(a),o[1]+(p[0]-o[0])*sin(a)+(p[1]-o[1])*cos(a),p[2]];
  const oval=(x,y,a,b,r)=>{const o=[];for(let i=0;i<14;i++){const q=i/14*2*PI,u=a*cos(q),v=b*sin(q);o.push([x+u*cos(r||0)-v*sin(r||0),y+u*sin(r||0)+v*cos(r||0)]);}return o;};
  // a leaf: from its root, along an angle, so long and so wide, with a bend
  const leaf=(x,y,an,L,w,bend)=>{const o=[],q=[],n=7;for(let i=0;i<=n;i++){const u=i/n,a=an+(bend||0)*u,X=x+L*u*cos(a),Y=y+L*u*sin(a),h=w*Math.pow(sin(PI*clamp(.13+u*.87,0,1)),.75);o.push([X-h*sin(a),Y+h*cos(a)]);q.push([X+h*sin(a),Y-h*cos(a)]);}return o.concat(q.reverse());};
  // the middle line of a body: n+1 places [x, y, half height, angle]
  const spine=(n,f)=>{const o=[];for(let i=0;i<=n;i++)o.push(f(i/n,i));o.forEach((p,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(n,i+1)];p[3]=Math.atan2(b[1]-a[1],b[0]-a[0]);});return o;};
  const eyeOf=(L,w,x,y,r,P,far)=>{L.push({w,p:oval(x,y,r,r),f:"white",far,eye:1});if(P.eye===0)L.push({w,l:[[x-r*.7,y],[x,y-r*.35],[x+r*.7,y]],r:r*.24,f:"ink",eye:1});
    else if(P.eye===2)L.push({w,l:[[x-r*.6,y-r*.2],[x,y+r*.5],[x+r*.6,y-r*.2]],r:r*.3,f:"ink",eye:1});
    else{L.push({w,p:oval(x+r*.25,y+(P.eye===3?r*.2:0),r*.55,r*.62),f:"ink",eye:1});L.push({w,p:oval(x+r*.42,y+r*.28,r*.2,r*.2),f:"white",eye:1,thin:1});}};
  // a jointed leg: hip, how far it reaches forward, how high its knee is; its foot goes round with the beat
  const legAt=(L,w,x,y,P,k,o)=>{const p=((P.ph+k)%1+1)%1,st=(o.step||10)*P.sw*(P.walk?1:0),du=.6;let fx=x+(o.fx||0),fy=0;if(P.walk===2){fx-=(o.step||10)*.8;fy=y*.35;}else if(p<du)fx+=st*(.5-p/du);else{const q=(p-du)/(1-du);fx+=st*(q-.5);fy=(o.lift||6)*sin(q*PI)*P.sw*(P.walk?1:0);}
    const kx=mix(x,fx,.55)+(o.kx||0),ky=y+(o.ky==null?4:o.ky)+fy*.4,r=o.r||2.4;L.push({w,l:[[x,y],[kx,ky],[fx,fy+r*.6]],r:[r,r*.55],f:o.f||"dark",far:o.far});return[fx,fy];};

  const S={
    // Anomalocaris: a row of flaps to swim with, two spiny claws, eyes on stalks, a fan for a tail
    anoma:{paint:{c:3,p:1},swim:1,power:"slash",mouth:[86,30],make(P){const L=[],N=11,wv=(u)=>P.flap*3.4*sin(P.ph*2*PI-u*5),y0=46-P.low*18+P.bob,
        T=spine(N,(u)=>rot([62-u*122,y0+wv(u),mix(17,6,Math.pow(u,1.25)),0],P.pitch,[0,y0])),
        fl=(i,far)=>{const u=i/N,p=T[i],q=sin(P.ph*2*PI-i*.62+(far?.8:0)),Ln=mix(33,15,Math.abs(u-.3)*1.35);return{w:"flap",p:leaf(p[0]+(far?5:0),p[1]-p[2]*(far?.2:.35),-PI/2-.62+P.flap*.5*q+(far?.2:0),Ln,mix(9.4,5,u),-.35),f:far?"dark":"accent",far,k:i};};
        for(let i=N;i>=1;i--)L.push(fl(i,1));
        const e=T[N];[[.62,34],[.95,30],[.28,29],[-.2,22],[-.55,22]].forEach((a,i)=>L.push({w:"fan",p:leaf(e[0]+4,e[1],PI-a[0]+e[3]*.5+.08*sin(P.ph*2*PI),a[1],6.4,.1),f:i%2?"dark":"accent"}));
        const back=T.map(p=>[p[0]-p[2]*sin(p[3]),p[1]+p[2]*cos(p[3])]),low=T.map(p=>[p[0]+p[2]*sin(p[3]),p[1]-p[2]*cos(p[3])]);
        L.push({w:"gill",p:[[T[0][0]+13,T[0][1]]].concat(back,low.slice().reverse()),f:"main",body:1});
        for(let i=1;i<N;i++){const p=T[i],b=back[i],c=low[i];L.push({w:"gill",l:[[b[0],b[1]-1],[p[0]-3.4,p[1]],[c[0],c[1]+2]],r:1.05,f:"dark",thin:1});for(let j=0;j<3;j++)L.push({w:"gill",l:[[b[0]+2+j*2.7,b[1]-2.4],[b[0]+.4+j*2.7,b[1]-p[2]*.75]],r:.8,f:"belly",thin:1});}
        for(let i=N;i>=1;i--)L.push(fl(i,0));
        const h=T[0],H=(x,y)=>rot([h[0]+x,h[1]+y],P.pitch,h),claw=(far)=>{const o=P.open,q=[];let a=-.15-o*.12+P.reach*.3,p=H(far?17:13,far?-4:-8);q.push(p);for(let i=0;i<9;i++){a-=mix(.34,.12,clamp(o*.7+P.reach*.4,0,1));p=[p[0]+mix(6.4,3.6,i/9)*cos(a),p[1]+mix(6.4,3.6,i/9)*sin(a)];q.push(p);}
          for(let i=2;i<9;i++){const m=q[i],n=q[i+1],A=Math.atan2(n[1]-m[1],n[0]-m[0])-1.9;L.push({w:"claw",l:[m,[m[0]+mix(8,4,i/9)*cos(A),m[1]+mix(8,4,i/9)*sin(A)]],r:[1.7,.5],f:"belly",far});}
          L.push({w:"claw",l:q,r:[5.6,2],f:far?"dark":"accent",far});for(let i=1;i<9;i++){const m=q[i],n=q[i+1],A=Math.atan2(n[1]-m[1],n[0]-m[0])+PI/2,z=mix(4.6,1.8,i/9);L.push({w:"claw",l:[[m[0]+z*cos(A),m[1]+z*sin(A)],[m[0]-z*cos(A),m[1]-z*sin(A)]],r:.7,f:"line",far,thin:1});}};
        claw(1);const s1=H(6,20),s2=H(-1,24);L.push({w:"plate",l:[H(2,8),s1],r:[3.4,2.8],f:"dark",far:1});eyeOf(L,"plate",s1[0]+2,s1[1]+3,6.4,P,1);
        L.push({w:"plate",p:[H(-11,14),H(2,18),H(15,12),H(21,1),H(16,-10),H(3,-14),H(-9,-12)],f:"main"});L.push({w:"plate",p:[H(-7,14),H(3,16.6),H(13,11),H(9,6),H(-4,8)],f:"accent",thin:1});
        L.push({w:"plate",p:oval(H(8,-10)[0],H(8,-10)[1],5.4,4.2+P.open*1.6,0),f:"mouth"});claw(0);
        L.push({w:"plate",l:[H(0,8),s2],r:[4,3.2],f:"main"});eyeOf(L,"plate",s2[0]+1,s2[1]+4,8.2,P);return L;}},

    // a trilobite: a head shield, a row of rings, a tail with spikes, and many legs with gills; it can roll up
    trilo:{paint:{c:8,p:0},swim:1,ground:1,power:"roll",mouth:[58,10],make(P){const L=[];
        if(P.curl){const a=-P.t*9,c=[0,25+Math.abs(sin(P.t*9))*2],q=(r,A)=>[c[0]+r*cos(a+A),c[1]+r*sin(a+A)];for(let i=0;i<7;i++){const A=.3+i*.72;L.push({w:"ring",p:[q(12,A-.1),q(25,A-.12),q(26.5,A+.36),q(24,A+.8),q(12,A+.72)],f:i%2?"main":"dark"});}
          for(let i=0;i<4;i++)L.push({w:"spike",l:[q(23,-.1-i*.2),q(33-i*2,-.24-i*.24)],r:[2.4,.5],f:"accent"});L.push({w:"shell",p:[q(4,.3),q(24,-.62),q(27.5,-.2),q(27.5,.35),q(22,.75)],f:"main"});L.push({w:"shell",p:oval(c[0],c[1],12,12),f:"dark"});const e=q(19,.1);L.push({w:"shell",p:oval(e[0],e[1],4,4),f:"ink"});return L;}
        const y0=13-P.low*6+P.bob*.4,N=8,T=spine(N,u=>[36-u*78,y0+7*sin(PI*clamp(u*.9+.1,0,1))+P.flap*.8*sin(P.ph*2*PI-u*5),1,0]).map(p=>rot(p,P.pitch,[0,y0])),top=u=>mix(20,10,Math.pow(u,1.4));
        for(let far=1;far>=0;far--){if(!far)for(let i=0;i<N+3;i++){const x=50-i*9.6;L.push({w:"gill",p:leaf(x-1,y0+3,-PI/2-.5+.2*sin(P.ph*2*PI-i),11,3.4,-.3),f:"belly"});}for(let i=0;i<N+3;i++){const x=52-i*9.6+(far?4:0);legAt(L,"leg",x,y0+2,P,i*.17+(far?.5:0),{fx:-3,kx:3,ky:-1,step:9,lift:4,r:1.9,f:far?"dark":"accent",far});}}
        // two feelers
        [1,0].forEach(far=>{const b=[64,y0+3],q=[b];let a=.35+(far?.25:0)+P.pitch;for(let i=0;i<7;i++){a+=.13*sin(P.t*2.4+i*.8+far)-.03;q.push([q[i][0]+7*cos(a),q[i][1]+7*sin(a)]);}L.push({w:"shell",l:q,r:[1.5,.5],f:"dark",far});});
        const e=T[N];[[.16,29],[.44,24],[-.1,25],[-.34,17]].forEach(a=>L.push({w:"spike",l:[[e[0]+3,e[1]+4],[e[0]-a[1]*cos(a[0])*.55,e[1]+4+a[1]*sin(a[0])*.7],[e[0]-a[1]*cos(a[0]),e[1]+3+a[1]*sin(a[0])]],r:[2.8,.5],f:"accent"}));
        L.push({w:"spike",p:[[e[0]-12,e[1]+1],[e[0]-9,e[1]+10],[e[0]+2,e[1]+13],[e[0]+9,e[1]+12],[e[0]+10,e[1]-1],[e[0]-3,e[1]-4]],f:"main"});
        for(let i=N-1;i>=0;i--){const p=T[i],h=top(i/N);L.push({w:"ring",p:[[p[0]-10,p[1]-3],[p[0]-11,p[1]+h*.62,1],[p[0]-7,p[1]+h-1],[p[0]+1,p[1]+h],[p[0]+5,p[1]+h*.5],[p[0]+4,p[1]-4],[p[0]-4,p[1]-7]],f:"main",k:i,seg:1});L.push({w:"ring",l:[[p[0]-8.5,p[1]+h*.52],[p[0]+2,p[1]+h*.56]],r:.9,f:"line",thin:1});L.push({w:"ring",l:[[p[0]-6,p[1]-4],[p[0]-13,p[1]-8]],r:[2,.5],f:"accent"});}
        const h=T[0],H=(x,y)=>rot([h[0]+x,h[1]+y],P.pitch,h);
        L.push({w:"shell",l:[H(6,-2),H(-9,-5),H(-22,-7)],r:[3.4,.6],f:"accent"});
        L.push({w:"shell",p:[H(-3,-6),H(-5,9),H(-1,17),H(9,19),H(21,15),H(29,6),H(32,-6),H(20,-8),H(8,-9)],f:"main",seg:1,k:9});L.push({w:"shell",p:[H(3,8),H(5,15),H(11,16),H(20,11),H(25,5),H(14,5)],f:"belly",thin:1,soft:1});L.push({w:"shell",l:[H(31,-3.4),H(20,-5),H(4,-5.4)],r:1,f:"line",thin:1});
        const ey=H(9,10);eyeOf(L,"shell",ey[0],ey[1],5.4,P);if(P.eye!==0)L.push({w:"shell",l:[H(18,1),H(21.5,-1.2+(P.eye===2?-1.2:0)),H(25.5,1)],r:.9,f:"line",thin:1});return L;}},

    // Opabinia: five eyes and a long, bendy trunk with a claw at the end
    opab:{paint:{c:2,p:3},swim:1,power:"gulp",mouth:[92,26],make(P){const L=[],N=12,y0=40-P.low*14+P.bob,T=spine(N,u=>rot([40-u*92,y0+P.flap*3*sin(P.ph*2*PI-u*5),mix(12,5.4,Math.pow(u,1.3)),0],P.pitch,[0,y0])),
        fl=(i,far)=>{const u=i/N,p=T[i],q=sin(P.ph*2*PI-i*.6+(far?.8:0));return{w:"flap",p:leaf(p[0]+(far?4:0),p[1]-p[2]*.2,-PI/2-.5+P.flap*.5*q+(far?.22:0),mix(24,13,u),mix(6.4,4.2,u),-.3),f:far?"dark":"accent",far,k:i};};
        for(let i=N;i>=1;i--)L.push(fl(i,1));const e=T[N];[[.85,30],[1.25,25],[.45,26]].forEach((a,i)=>L.push({w:"fan",p:leaf(e[0]+3,e[1]+1,PI-a[0]+.08*sin(P.ph*2*PI),a[1],6,.18),f:i===1?"dark":"accent"}));
        const back=T.map(p=>[p[0]-p[2]*sin(p[3]),p[1]+p[2]*cos(p[3])]),low=T.map(p=>[p[0]+p[2]*sin(p[3]),p[1]-p[2]*cos(p[3])]);L.push({w:"gill",p:[[T[0][0]+7,T[0][1]]].concat(back,low.slice().reverse()),f:"main",body:1});
        for(let i=1;i<N;i++){const b=back[i],p=T[i],c=low[i];L.push({w:"gill",l:[[b[0],b[1]-1],[p[0]-2.6,p[1]],[c[0],c[1]+2]],r:.95,f:"dark",thin:1});L.push({w:"gill",l:[[b[0]+3.4,b[1]-1.6],[p[0]+2.4,p[1]-1]],r:1,f:"belly",thin:1});}
        for(let i=N;i>=1;i--)L.push(fl(i,0));const h=T[0],H=(x,y)=>rot([h[0]+x,h[1]+y],P.pitch,h),
        // the trunk hangs down and forward, and lifts when it reaches
        q=[H(9,-5)];let a=mix(-1.05,.02,clamp(P.reach,0,1))+P.pitch;for(let i=0;i<13;i++){a+=mix(.13,.02,clamp(P.reach,0,1))+.05*sin(P.t*2.2-i*.5);const z=mix(4.8,3.8,i/13);q.push([q[i][0]+z*cos(a),q[i][1]+z*sin(a)]);}
        L.push({w:"trunk",l:q,r:[5.4,3.8],f:"main"});for(let i=1;i<13;i++){const m=q[i],n=q[i+1],A=Math.atan2(n[1]-m[1],n[0]-m[0])+PI/2,z=mix(4.6,3.2,i/13);L.push({w:"trunk",l:[[m[0]+z*cos(A),m[1]+z*sin(A)],[m[0]-z*cos(A),m[1]-z*sin(A)]],r:.7,f:"line",thin:1});}
        const E=q[13],o=.25+P.open*.55;[1,-1].forEach(s=>{const A=a+s*o,m=[E[0]+7*cos(A+s*.3),E[1]+7*sin(A+s*.3)],n=[E[0]+15*cos(A-s*.12),E[1]+15*sin(A-s*.12)];for(let i=0;i<3;i++){const g=[mix(m[0],n[0],i/3),mix(m[1],n[1],i/3)];L.push({w:"claw",l:[g,[g[0]+4*cos(a-s*1.1),g[1]+4*sin(a-s*1.1)]],r:[1.3,.4],f:"belly"});}L.push({w:"claw",l:[E,m,n],r:[3.6,1.3],f:"accent"});});
        L.push({w:"trunk",p:[H(-8,11),H(3,14),H(13,8),H(15,-1),H(9,-10),H(-6,-11)],f:"main"});
        [[-5,17,4.4,1],[8,17,4.4,1],[2,21.5,5,0],[-9,13,5.2,0],[7,12.5,5.6,0]].forEach(g=>{const b=H(g[0]*.75,8),m=H(g[0],g[1]);L.push({w:"trunk",l:[b,m],r:[2.4,2],f:g[3]?"dark":"main",far:g[3]});eyeOf(L,"trunk",m[0],m[1]+2,g[2],P,g[3]);});return L;}},

    // Hallucigenia: a soft tube on thin legs, with a row of long spikes
    hallu:{paint:{c:5,p:0},swim:1,ground:1,power:"spike",mouth:[70,20],make(P){const L=[],N=10,y0=30-P.low*13+P.bob,wv=u=>P.flap*1.6*sin(P.ph*2*PI-u*5),T=spine(N,u=>rot([26-u*70,y0+wv(u)+3*sin(u*PI),mix(6.6,5,u),0],P.pitch,[0,y0])),
        leg=(i,far)=>{const p=T[Math.round(i*1.45)],f=legAt(L,"leg",p[0]+(far?4:0),p[1]-3,P,i*.29+(far?.5:0),{fx:(3-i)*2.6,kx:(3-i)*1.2,ky:-9,step:10,lift:6,r:2.6,f:far?"dark":"main",far});[-1,1].forEach(s=>L.push({w:"claw",l:[[f[0],f[1]+2.4],[f[0]+s*2.6,f[1]+2.4],[f[0]+s*4.6,f[1]-.6]],r:[1.7,.6],f:"accent",far}));},
        sp=(i,far)=>{const p=T[Math.round(i*1.4+.4)],A=PI/2+(i-3)*.13+(far?-.1:.07)+.05*sin(P.t*1.6+i)*(1-Math.min(1,P.up))-(1-Math.min(1,P.up))*(-.16),z=mix(36,30,Math.abs(i-2.5)/3)*(1+.12*P.up);L.push({w:"spike",l:[[p[0]+(far?3:0),p[1]+3],[p[0]+(far?3:0)+z*.5*cos(A),p[1]+3+z*.5*sin(A)],[p[0]+(far?3:0)+z*cos(A+.12),p[1]+3+z*sin(A+.12)]],r:[3.5,.5],f:far?"dark":"accent",far});};
        for(let i=6;i>=0;i--){leg(i,1);sp(i,1);}
        const h=T[0],q=[[h[0]-2,h[1]]];let a=.5+P.pitch-P.reach*.2;for(let i=0;i<8;i++){a-=.17-P.reach*.09-.03*sin(P.t*1.9);q.push([q[i][0]+5*cos(a),q[i][1]+5*sin(a)]);}
        [0,1].forEach(i=>{const p=q[3+i*2];L.push({w:"neck",l:[p,[p[0]+3,p[1]-9],[p[0]+5+2*sin(P.t*3+i),p[1]-17]],r:[1.8,.9],f:"dark"});});
        L.push({w:"neck",l:q,r:[6,5],f:"main"});const b=T.map(p=>[p[0],p[1]]);L.push({w:"back",l:b,r:[6.8,4.6],f:"main",body:1});for(let i=1;i<N;i++){const p=T[i];L.push({w:"back",l:[[p[0],p[1]+p[2]-1.4],[p[0]-1.4,p[1]],[p[0],p[1]-p[2]+1.4]],r:.7,f:"line",thin:1,k:i});}
        for(let i=6;i>=0;i--){sp(i,0);leg(i,0);}
        const E=q[8];L.push({w:"neck",p:oval(E[0]+3,E[1]-.5,9.4,7,a),f:"main"});eyeOf(L,"neck",E[0]+4,E[1]+2.4,3.6,P);L.push({w:"neck",l:[[E[0]+10.6,E[1]-2.6],[E[0]+7.6,E[1]-4.6],[E[0]+4,E[1]-4.2]],r:.9,f:"line",thin:1});if(P.open>.6)L.push({w:"neck",p:oval(E[0]+10,E[1]-3,2.6,2.2),f:"mouth"});return L;}},

    // Arthropleura: a millipede longer than a grown-up, a long row of broad rings on very many legs
    arthro:{paint:{c:8,p:3},power:"ram",mouth:[114,20],make(P){const L=[],N=16,ln=P.power?8:0,y0=20-P.low*8+P.bob*.4,wv=u=>(P.walk?1.5:.7)*sin(P.ph*2*PI-u*9),
        up=u=>P.up*30*Math.pow(clamp(1-u*3.2,0,1),1.6),T=spine(N,u=>[92+ln*(1-u)-u*196,y0+wv(u)+up(u),mix(15.5,9.5,Math.pow(Math.abs(u-.35)/.65,2)),0]),
        leg=(i,far)=>{const p=T[i>>1],q=T[Math.min(N,(i>>1)+1)],k=i%2*.5,x=mix(p[0],q[0],k),y=mix(p[1],q[1],k);if(up(i/2/N)>7){L.push({w:"leg",l:[[x,y-5],[x+7,y-13],[x+4+3*sin(P.t*9+i),y-20]],r:[2.5,1.1],f:far?"dark":"accent",far});return;}legAt(L,"leg",x+(far?4:0),y-5,P,-i*.11+(far?.5:0),{fx:2,kx:4,ky:-3,step:9,lift:5,r:2.5,f:far?"dark":"accent",far});};
        for(let i=2*N-3;i>=1;i--)leg(i,1);const e=T[N];L.push({w:"tail",p:[[e[0]+9,e[1]+9],[e[0]-3,e[1]+8],[e[0]-15,e[1]+1],[e[0]-13,e[1]-5],[e[0],e[1]-7],[e[0]+9,e[1]-6]],f:"main"});
        [1,-1].forEach(k=>L.push({w:"tail",l:[[e[0]-11,e[1]-2],[e[0]-20,e[1]-2+k*3.4]],r:[2.2,.6],f:"accent"}));for(let i=2*N-3;i>=1;i--)leg(i,0);
        // each ring laps over the one behind it, with a lobe that hangs down over the legs
        for(let i=N-1;i>=0;i--){const p=T[i],h=p[2],a=p[3]>0?p[3]-PI:p[3]+PI,H=(x,y)=>rot([p[0]+x,p[1]+y],a*(up(i/N)>1?1:.6),p);
          L.push({w:"ring",p:[H(7,h*.35),H(6,h),H(-1,h+1.6),H(-9,h-.6),H(-10.5,h*.3)],f:"main",seg:1,k:i});L.push({w:"ring",p:[H(7,h*.42),H(-10,h*.36),H(-14,-h*.5,1),H(-8,-h*.62),H(3,-h*.5),H(8,-h*.1)],f:i%2?"main":"alt",seg:1,k:i});
          L.push({w:"ring",l:[H(-7,h*.72),H(4,h*.78)],r:.8,f:"line",thin:1});L.push({w:"ring",p:oval(H(-3,-h*.08)[0],H(-3,-h*.08)[1],2,1.7),f:"accent",thin:1});}
        const h=T[0],A=clamp(P.pitch+up(0)*.012,-.3,.5),H=(x,y)=>rot([h[0]+x,h[1]+y],A,h);
        [1,0].forEach(far=>{const q=[H(15,5)];let a=.25+(far?.4:0)+A;for(let i=0;i<5;i++){a+=.12*sin(P.t*3+i+far)-.06;q.push([q[i][0]+4.6*cos(a),q[i][1]+4.6*sin(a)]);}L.push({w:"plate",l:q,r:[2,1],f:"dark",far});});
        [1,-1].forEach(k=>L.push({w:"jaw",l:[H(13,-5),H(20,-7+k*(1.5+P.open*2.4)),H(22,-9+k*P.open*1.6)],r:[3.4,1],f:"accent"}));
        L.push({w:"plate",p:[H(-6,-9),H(-8,6),H(-2,13),H(9,12),H(18,5),H(19,-3),H(11,-10)],f:"main"});L.push({w:"plate",p:[H(-3,7),H(1,11.4),H(9,10),H(13,6),H(5,6)],f:"belly",thin:1,soft:1});
        const y=H(8,4);eyeOf(L,"plate",y[0],y[1],5,P);if(P.eye!==0)L.push({w:"plate",l:[H(10,-4),H(13,-5.6-(P.eye===2?1:0)),H(17,-3.4)],r:.9,f:"line",thin:1});return L;}},

    // Meganeura: like a dragonfly as big as a hawk. It is always in the air, except when it naps
    megan:{paint:{c:2,p:1},power:"glide",mouth:[40,48],make(P){const L=[],y0=54-P.low*28+P.bob*1.6,lean=P.pitch*.8+.05,R=(x,y)=>rot([x,y0+y],lean,[0,y0]),N=9,
        beat=P.eye===0?.02:P.glide?.1*sin(P.t*3):(P.walk?.62:.5)*sin(P.t*(P.walk?26:19)),T=spine(N,u=>{const p=R(-10-u*92,1+5*sin(u*2.6)+2.5*u*sin(P.t*1.8));return[p[0],p[1],mix(5.6,3.6,Math.pow(u,.6))+(u>.9?1:0),0];}),
        wing=(x,far,hind)=>{const b=R(x,8),a=(hind?2.24:1.72)+(far?-.42:0)+beat*(hind?-1:1)*(far?.8:1)+(P.glide?(hind?.2:-.05):0)+lean,Ln=hind?62:70,w=hind?9.4:7.8,at=(u,v)=>[b[0]+Ln*u*cos(a)-w*v*sin(a),b[1]+Ln*u*sin(a)+w*v*cos(a)];
          L.push({w:"wing",p:[at(0,.35),at(.2,.9),at(.55,1.16),at(.88,1),at(1.02,.2),at(.93,-.72),at(.6,-1.08),at(.25,-.8),at(0,-.3)],f:"glass",far,soft:.8});
          [[.55,.5],[.02,.1],[-.5,-.45]].forEach(v=>L.push({w:"wing",l:[at(.03,v[0]*.4),at(.5,v[0]),at(.95,v[1])],r:.75,f:"vein",far,thin:1}));for(let i=2;i<9;i++)L.push({w:"wing",l:[at(i/9.4,.95),at(i/9.4-.035,-.85)],r:.45,f:"vein",far,thin:1});
          L.push({w:"wing",l:[at(.72,.92),at(.85,.86)],r:1.7,f:"dark",far,thin:1});};
        wing(-2,1,1);wing(9,1,0);
        for(let i=0;i<3;i++){[1,0].forEach(far=>{const h=R(14-i*7+(far?2:0),-6),d=P.eye===0?13:9,w=1.4*sin(P.t*5+i);L.push({w:"leg",l:[h,[h[0]+7-i*3,h[1]-d*.55],[h[0]+3-i*4+w,h[1]-d*1.6]],r:[2,.8],f:far?"dark":"accent",far});});}
        for(let i=N;i>0;i--){const p=T[i],q=T[i-1],z=p[2],A=q[3]+PI,M=(x,y)=>[p[0]+x*cos(A)-y*sin(A),p[1]+x*sin(A)+y*cos(A)];L.push({w:"tail",p:[M(-1.5,z*.8),M(5,z),M(12,z*.92),M(12.4,-z*.92),M(5,-z),M(-1.5,-z*.8)],f:i%2?"main":"alt",seg:1,k:i});}
        const e=T[N];[.35,-.35].forEach(k=>L.push({w:"tail",l:[[e[0],e[1]],[e[0]-9*cos(k),e[1]+9*sin(k)]],r:[1.9,.8],f:"accent"}));
        L.push({w:"chest",p:[R(-14,-3),R(-13,7),R(-3,12),R(12,12),R(21,6),R(21,-4),R(12,-9),R(-4,-8)],f:"main",seg:1,k:1});[[-6,9,-2,-5],[4,10.6,7,-6],[13,9.6,15,-4]].forEach(k=>L.push({w:"chest",l:[R(k[0],k[1]),R((k[0]+k[2])/2-2,2),R(k[2],k[3])],r:1.5,f:"accent",thin:1}));
        wing(-4,0,1);wing(7,0,0);
        L.push({w:"jaw",p:[R(30,-3),R(35,-3+P.open),R(39,-6),R(35,-10-P.open*3),R(29,-9)],f:"accent"});L.push({w:"jaw",p:oval(R(28,0)[0],R(28,0)[1],8.6,8,lean),f:"main"});
        const f=R(33,5.4),n=R(27.5,3.6);eyeOf(L,"jaw",f[0],f[1],5.4,P,1);eyeOf(L,"jaw",n[0],n[1],7,P);[0,1].forEach(i=>L.push({w:"jaw",l:[R(33+i*2,9),R(38+i*3,14)],r:[.9,.5],f:"dark"}));return L;}},

    // Pulmonoscorpius: a scorpion as long as a dog, with big eyes, two claws and a tail that curls over its back
    pulmo:{paint:{c:5,p:0},power:"snip",mouth:[52,16],make(P){const L=[],y0=21-P.low*9+P.bob*.5,R=(x,y)=>rot([x,y0+y],P.pitch,[0,y0]),
        leg=(i,far)=>{const h=R(21-i*10+(far?3:0),-4);legAt(L,"leg",h[0],h[1],P,i*.27+(far?.5:0),{fx:(1.2-i)*9+2,kx:(1.2-i)*3.4,ky:9-P.low*4,step:12,lift:6,r:3,f:far?"dark":"main",far});},
        claw=far=>{const o=P.open,h=R(28,far?1:-3),r=P.reach,E=[h[0]+13,h[1]-6+r*9],W=[h[0]+25+r*7,h[1]+(far?5:1)+r*12];L.push({w:"claw",l:[h,E,W],r:[3.6,3.2],f:far?"dark":"main",far});const a=.12+r*.35+(far?.12:0),at=(x,y)=>[W[0]+x*cos(a)-y*sin(a),W[1]+x*sin(a)+y*cos(a)],g=2+o*7;
          L.push({w:"claw",l:[at(11,-2),at(20,-4-g*.5),at(28,-1-g*.6)],r:[3.4,1],f:far?"dark":"accent",far});L.push({w:"claw",p:[at(-3,-4),at(-1,6),at(9,8.6),at(18,6+g*.4),at(30,1.6+g*.5,1),at(19,1+g*.3),at(13,-4),at(5,-7)],f:far?"dark":"accent",far});};
        claw(1);for(let i=3;i>=0;i--)leg(i,1);
        // the tail: five links up and over, then the sting
        const q=[R(-32,3)];let a=2.75-P.low*.25;for(let i=0;i<5;i++){a-=mix(.52,.62,P.up)*(1-P.low*.45)+.05*sin(P.t*2-i*.6);const z=[12.5,12.5,12.5,13,13][i];q.push([q[i][0]+z*cos(a),q[i][1]+z*sin(a)]);}
        {const E=q[5];a-=.35;const M=(x,y)=>[E[0]+x*cos(a)-y*sin(a),E[1]+x*sin(a)+y*cos(a)];L.push({w:"sting",l:[M(9,0),M(17,-.5),M(22,-7)],r:[3,.5],f:"ink"});L.push({w:"sting",p:[M(-2,-3.4),M(3,-7),M(11,-6),M(15,-1),M(11,5.4),M(3,6),M(-2,3.4)],f:"accent"});}
        for(let i=4;i>=0;i--){const b=q[i],d=q[i+1],A=Math.atan2(d[1]-b[1],d[0]-b[0]),Z=Math.hypot(d[0]-b[0],d[1]-b[1]),z=mix(6.6,4.8,i/4),M=(x,y)=>[b[0]+x*cos(A)-y*sin(A),b[1]+x*sin(A)+y*cos(A)];L.push({w:"tail",p:[M(-2.5,-z*.8),M(Z*.5,-z*1.05),M(Z+1,-z*.86),M(Z+1,z*.86),M(Z*.5,z*1.05),M(-2.5,z*.8)],f:i%2?"main":"alt",seg:1,k:i});}
        for(let i=6;i>=0;i--){const x=13-i*7.4,h=mix(11,8,i/6);L.push({w:"back",p:[R(x+6,-h*.75),R(x+6,h*.8),R(x,h+1),R(x-6,h*.72),R(x-6.5,-h*.7),R(x,-h*.85)],f:i%2?"main":"alt",seg:1,k:i});L.push({w:"back",l:[R(x-4,-h*.5),R(x+3,-h*.55)],r:1.2,f:"belly",thin:1});}
        for(let i=3;i>=0;i--)leg(i,0);
        L.push({w:"back",p:[R(9,-8),R(8,9),R(15,14),R(27,12),R(35,4),R(34,-6),R(24,-10)],f:"main"});const f=R(30,11),n=R(23,9.4);eyeOf(L,"back",f[0],f[1],4.6,P,1);eyeOf(L,"back",n[0],n[1],6.2,P);
        if(P.eye!==0)L.push({w:"back",l:[R(25,-2),R(28.6,-3.6-(P.eye===2?1:0)),R(32.4,-1.6)],r:.9,f:"line",thin:1});[1,-1].forEach(k=>L.push({w:"back",l:[R(33,-5),R(38,-6+k*(1+P.open*1.6))],r:[2,.7],f:"accent"}));claw(0);return L;}}
  };

  /* ---------- the painter ---------- */
  function trace(c,p){const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],s=m(p[n-1],p[0]);c.moveTo(s[0],-s[1]);for(let i=0;i<n;i++){const q=m(p[i],p[(i+1)%n]);if(p[i][2]){c.lineTo(p[i][0],-p[i][1]);c.lineTo(q[0],-q[1]);}else c.quadraticCurveTo(p[i][0],-p[i][1],q[0],-q[1]);}c.closePath();}
  // a line of changing thickness, as one closed shape with round ends
  function tube(c,l,r,g){const P=[];const k=l.length;for(let i=0;i<k-1;i++){const s=i?1:0;for(let j=s;j<=6;j++){const u=j/6,a=l[Math.max(0,i-1)],b=l[i],d=l[i+1],e=l[Math.min(k-1,i+2)],f=q=>.5*(2*b[q]+(d[q]-a[q])*u+(2*a[q]-5*b[q]+4*d[q]-e[q])*u*u+(3*b[q]-a[q]-3*d[q]+e[q])*u*u*u);P.push([f(0),f(1)]);}}
    const R=typeof r==="number"?[r,r]:r,n=P.length-1,w=i=>mix(R[0],R[1],i/n)+(g||0),A=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)];return Math.atan2(b[1]-a[1],b[0]-a[0]);};
    for(let i=0;i<=n;i++){const a=A(i)+PI/2,x=P[i][0]+w(i)*cos(a),y=P[i][1]+w(i)*sin(a);i?c.lineTo(x,-y):c.moveTo(x,-y);}c.arc(P[n][0],-P[n][1],w(n),-(A(n)+PI/2),-(A(n)-PI/2));for(let i=n;i>=0;i--){const a=A(i)-PI/2;c.lineTo(P[i][0]+w(i)*cos(a),-P[i][1]-w(i)*sin(a));}c.arc(P[0][0],-P[0][1],w(0),-(A(0)-PI/2),-(A(0)+PI/2)-2*PI,false);c.closePath();}
  const shapeOf=(c,q,g)=>{c.beginPath();if(q.l)tube(c,q.l,q.r,g);else trace(c,q.p);};
  function colours(id,o){const p=Object.assign({},S[id].paint,o.paint||{}),k=DinoArt.COLORS[p.c]||DinoArt.COLORS[0];return{main:k.main,dark:blend(k.main,k.dark,.62),belly:k.belly,accent:k.accent,line:k.dark,white:"#FFFDF6",ink:INK,mouth:"#8E3B3A",alt:blend(k.main,k.dark,.4),glass:"#E6F3F6",vein:blend("#8FB0BC",k.dark,.35),pat:p.p|0};}
  const STONE={main:"#F1E2BB",dark:"#D8C393",belly:"#FBF1D6",accent:"#E6D2A0",line:"#A48A5C",white:"#D8C393",ink:"#8A7148",mouth:"#8A7148",alt:"#F1E2BB",glass:"#F1E2BB",vein:"#A48A5C",pat:0};
  function paint(c,L,C,lw,mode){// mode: 0 alive, 1 stone, 2 one flat color, 3 a dashed ghost
    c.lineJoin=c.lineCap="round";
    if(mode===2){c.fillStyle=C;L.forEach(q=>{if(q.thin)return;shapeOf(c,q,lw*.5);c.fill();});return;}
    if(mode===3){c.strokeStyle="rgba(236,226,200,.5)";c.lineWidth=lw*.8;if(c.setLineDash)c.setLineDash([lw*3,lw*2.4]);L.forEach(q=>{if(q.thin||q.eye)return;shapeOf(c,q);c.stroke();});if(c.setLineDash)c.setLineDash([]);return;}
    L.forEach(q=>{let f=C[q.f]||q.f;if(!mode&&q.f==="main"&&C.pat&&q.seg&&(C.pat===1&&q.k%2||C.pat===3&&q.k%4<2))f=C.alt;if(!mode&&q.w==="flap"&&C.pat===3&&!q.far&&q.k%4<2)f=C.belly;
      shapeOf(c,q);if(!q.thin){c.strokeStyle=INK;c.lineWidth=lw*(q.eye?1.3:2);c.stroke();}c.fillStyle=f;const sf=q.soft?mode?1:q.soft===1?.4:q.soft:1;c.globalAlpha*=sf;c.fill();c.globalAlpha/=sf;
      if(!mode&&C.pat&&(q.body||C.pat===2&&q.seg)){c.save();shapeOf(c,q);c.clip();c.fillStyle=C.alt;const b=q.p||q.l;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;b.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});if(q.l){y0-=6;y1+=6;}
        if(C.pat===2)for(let i=0;i<(q.seg?2:14);i++){c.beginPath();c.arc(x0+(x1-x0)*((i*.381+.2)%1),-(y0+(y1-y0)*(.45+.45*((i*.618+.1)%1))),q.seg?1.7:2.7,0,7);c.fill();}
        else for(let x=x0+4,i=0;x<x1;x+=C.pat===1?11:20,i++){c.beginPath();c.moveTo(x,-y1-2);c.lineTo(x+(C.pat===1?4:9),-y1-2);c.lineTo(x+(C.pat===1?2:9),-mix(y0,y1,C.pat===1?.35:0));c.lineTo(x-(C.pat===1?0:0),-mix(y0,y1,C.pat===1?.35:0));c.closePath();c.fill();}c.restore();
        if(!q.thin){shapeOf(c,q);c.strokeStyle=INK;c.lineWidth=lw*.9;c.stroke();}}});
  }
  const memo={},bounds=L=>{const b=[1e9,1e9,-1e9,-1e9];L.forEach(q=>{const r=q.l?(typeof q.r==="number"?q.r:Math.max(q.r[0],q.r[1])):0;(q.p||q.l).forEach(p=>{b[0]=Math.min(b[0],p[0]-r);b[1]=Math.min(b[1],p[1]-r);b[2]=Math.max(b[2],p[0]+r);b[3]=Math.max(b[3],p[1]+r);});});return b;};
  const box=id=>memo[id]||(memo[id]=(()=>{const b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<8;i++){const q=bounds(make(id,"idle",i*.7));b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[2]);b[3]=Math.max(b[3],q[3]);}return{x:(b[0]+b[2])/2,y:Math.min(0,b[1]),w:b[2]-b[0],h:b[3]-Math.min(0,b[1])};})());
  function make(id,pose,t,sp){return S[id].make(poseOf(pose||"idle",t||0,sp,S[id].power));}
  function place(id,o){const b=box(id),s=(o.h||100)/b.h;return{x:o.x||0,y:o.y||0,s,d:o.dir<0?-1:1,b,lw:clamp((o.h||100)*.0135,.8,3.6)/s};}
  function at(c,id,o,f){const m=place(id,o);c.save();if(o.alpha!=null)c.globalAlpha*=o.alpha;c.translate(m.x,m.y);c.scale(m.d*m.s,m.s);c.translate(-m.b.x,m.b.y);f(m);c.restore();}
  let flat=null;
  function draw(c,id,o){o=o||{};let L=make(id,o.pose,o.t,o.speed);at(c,id,o,m=>paint(c,L,flat||colours(id,o),m.lw,flat?2:0));}
  function silhouette(c,id,o){flat=o&&o.color||"#2E2620";try{draw(c,id,o);}finally{flat=null;}}
  function skeleton(c,id,o){o=o||{};const L=make(id,o.pose,o.t,o.speed),hv=o.have,got=q=>!hv||hv.indexOf(q.w)>=0;at(c,id,o,m=>{if(o.ghost)paint(c,L.filter(q=>!got(q)),STONE,m.lw,3);paint(c,L.filter(got),STONE,m.lw,1);});}
  const one=(id,w)=>memo[id+w]||(memo[id+w]=(()=>{let B=make(id,"idle",.4).filter(q=>q.w===w&&!q.far);if(w==="flap"||w==="leg")B=B.slice(-Math.min(B.length,w==="leg"?3:4));if(w==="spike"&&id==="hallu")B=B.slice(1,5);if(w==="claw"&&id==="hallu")B=B.slice(-2);if(w==="ring")B=id==="arthro"?B.slice(-28,-16):B.slice(-9);if(w==="claw"&&id==="pulmo")B=B.slice(-2);const b=bounds(B);return{B,x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,z:Math.max(b[2]-b[0],b[3]-b[1])};})());
  function bone(c,id,w,o){o=o||{};const q=one(id,w),z=o.size||60,k=z*.94/q.z;c.save();if(o.alpha!=null)c.globalAlpha*=o.alpha;c.translate(o.x||0,o.y||0);if(o.rot)c.rotate(o.rot);c.scale((o.dir<0?-1:1)*k,k);c.translate(-q.x,q.y);paint(c,q.B,STONE,clamp(z*.015,.9,3)/k,1);
    if(o.dirt)for(let i=0;i<14;i++){const b=q.B[(i*7)%q.B.length],l=b.p||b.l,p=l[(i*3)%l.length];c.fillStyle=i%2?"rgba(140,98,58,.8)":"rgba(176,128,80,.8)";c.beginPath();c.arc(p[0],-p[1],q.z*.02,0,7);c.fill();}c.restore();}
  function bonePos(id,w,o){const m=place(id,o||{}),q=one(id,w);return{x:m.x+m.d*m.s*(q.x-m.b.x),y:m.y-m.s*(q.y-m.b.y),rot:0,size:q.z*m.s/.94};}
  function mouth(id,o){const m=place(id,o||{}),q=S[id].mouth;return{x:m.x+m.d*m.s*(q[0]-m.b.x),y:m.y-m.s*(q[1]-m.b.y)};}
  const aspect=id=>{const b=box(id);return b.w/b.h;};
  const D={has:id=>!!S[id],draw,silhouette,skeleton,bone,bonePos,mouth,aspect,defaults:id=>Object.assign({},S[id].paint)};
  // DinoArt hands these animals over: every other file keeps calling DinoArt
  const A=DinoArt,imgs={};["draw","silhouette","skeleton","bone"].forEach(k=>{const f=A[k];A[k]=(c,id,a,b)=>S[id]?D[k](c,id,a,b):f(c,id,a,b);});["bonePos","mouth","aspect","defaults"].forEach(k=>{const f=A[k];A[k]=(id,a,b)=>S[id]?D[k](id,a,b):f(id,a,b);});
  const pic=(key,W,H,f)=>{if(imgs[key])return imgs[key];const c=document.createElement("canvas");c.width=Math.ceil(W*2);c.height=Math.ceil(H*2);const g=c.getContext("2d");g.scale(2,2);f(g);return imgs[key]=`<img class="dnimg" alt="" draggable="false" width="${Math.round(W)}" height="${Math.round(H)}" src="${c.toDataURL()}">`;};
  const im=A.img,sb=A.svgBone;A.img=(id,o)=>{if(!S[id])return im(id,o);o=o||{};const z=o.size||160,a=aspect(id),W=a>1?z:z*a,H=a>1?z/a:z;return pic(JSON.stringify([id,o]),W,H,g=>(o.silhouette?silhouette:o.skeleton?skeleton:draw)(g,id,{x:W/2,y:H*.975,h:H*.94,t:0.4,paint:o.paint,color:o.color,dir:o.dir,pose:o.pose}));};
  A.svgBone=(id,w,size)=>{if(!S[id])return sb(id,w,size);const z=size||120;return pic("b"+id+w+z,z,z,g=>bone(g,id,w,{x:z/2,y:z/2,size:z*.96}));};
  return D;
})();
