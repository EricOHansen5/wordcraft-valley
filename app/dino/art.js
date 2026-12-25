/* ================================================================
   DINO ART: the dinosaurs and the other old animals, and their bones, drawn from one jointed rig
   Everything is in "units" with y UP and the ground at 0, facing right: rig() bends a species' spine, neck, tail,
   legs (two-bone IK, so the feet stay on the ground) and arms for a pose; the painter lays skin on those joints and
   the bone list lays bones on the very same ones, so a skeleton always sits inside its animal.
   One silhouette: every part is inked first and filled after, so limbs melt into the body with no seams.
   ================================================================ */
const DinoArt=(()=>{
  const INK="#3B3024",CREAM="#F6EACB",CREAM2="#D9C79C",SUB=5,PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>v<a?a:v>b?b:v;
  const COLORS=[
    {name:"Fern",main:"#74B24A",belly:"#F3E7AE",dark:"#47802F",accent:"#E8953A"},
    {name:"Rust",main:"#E58A3C",belly:"#FDE6B8",dark:"#A95620",accent:"#C8452F"},
    {name:"Lagoon",main:"#38AA9D",belly:"#DDF2CF",dark:"#1F736B",accent:"#F2A33C"},
    {name:"Clay",main:"#D95B4B",belly:"#FBDDBB",dark:"#97352D",accent:"#F2C14B"},
    {name:"Sky",main:"#5297DD",belly:"#E1EFF8",dark:"#30639F",accent:"#F28C5A"},
    {name:"Plum",main:"#9470CE",belly:"#EFE1F6",dark:"#624594",accent:"#F2B84B"},
    {name:"Sun",main:"#E9BC45",belly:"#FFF4CC",dark:"#AC7F20",accent:"#3F8FA8"},
    {name:"Stone",main:"#9A8B78",belly:"#EDE2CC",dark:"#625545",accent:"#D9793A"},
    {name:"Bark",main:"#A8744A",belly:"#F0DDBB",dark:"#6B4527",accent:"#E0A24A"},
    {name:"Snow",main:"#BFD0DA",belly:"#F7FBFC",dark:"#71899A",accent:"#5B9BD6"}];
  const PATTERNS=["plain","stripes","spots","bands"];
  const mix=(a,b,k)=>{const f=(s,i)=>parseInt(s.substr(1+i*2,2),16);let o="#";for(let i=0;i<3;i++)o+=("0"+Math.round(f(a,i)+(f(b,i)-f(a,i))*k).toString(16)).slice(-2);return o;};

  /* ---------- the species ----------
     tail, fwd: spine points [x,y,radius] back and forward from the hip; nk: where fwd turns into neck; legs: j joint, a thigh, b shin,
     m foot bone, r radii, fx where the foot stands; h: the head in its own units, from the skull's hinge on the neck, facing +x
     (a third number 1 on a point = a sharp corner). */
  const S={
    trex:{paint:{c:0,p:1},hip:[0,102,31],tail:[[-34,106,23],[-70,111,14.5],[-106,116,8.5],[-142,119,3]],fwd:[[32,102,33],[62,108,28],[84,126,22],[97,142,23]],nk:3,ha:.02,
      hind:{j:[0,92],a:50,b:46,m:30,ma:2.0,r:[23,13,7.5,7],fx:4,f:29,k:"claw"},arm:{j:[70,96],a:13,b:12,r:[6,4.5,3.4],a0:-1.9,b0:-.5,n:2,c:6},st:.62,
      h:{up:[[-14,8],[-6,22],[10,28],[22,27],[33,22],[48,20],[62,14],[67,4],[65,-6,1],[50,-7],[34,-9],[17,-5],[2,-15],[-12,-14]],jaw:[[-4,-6],[14,-6],[34,-5],[50,-3],[61,-4],[61,-11],[48,-18],[26,-22],[4,-22],[-8,-16]],jp:[4,-8],
        lip:[8,11],eye:[22,15,6.6],nos:[59,9],brow:1,teeth:[30,62,-6,7,6],holes:[[40,8,6.5,6],[5,8,5,8],[56,8,3.5,3]]}},
    allo:{paint:{c:4,p:1},hip:[0,100,26],tail:[[-34,104,19],[-72,110,12],[-112,116,7],[-150,119,2.6]],fwd:[[30,101,27],[58,109,23],[80,128,16],[93,144,16]],nk:3,ha:0,
      hind:{j:[0,92],a:49,b:48,m:31,ma:2.0,r:[20,11,6.6,6],fx:4,f:27,k:"claw"},arm:{j:[64,99],a:23,b:20,r:[7.5,5.5,4],a0:-1.9,b0:-.35,n:3,c:11},st:.68,
      h:{up:[[-11,4],[-5,16],[8,20],[18,19],[34,15],[50,12],[60,5],[61,-4,1],[46,-6],[30,-8],[13,-4],[0,-13],[-11,-11]],jaw:[[-4,-6],[12,-6],[30,-4],[46,-3],[57,-3],[56,-9],[42,-14],[22,-17],[2,-18],[-8,-13]],jp:[2,-7],
        lip:[7,10],eye:[18,10,5.6],nos:[54,5],teeth:[26,57,-5,7,4.4],browhorn:[[17,18],[29,15.5],[27,28]],holes:[[34,6,7,5],[4,4,4,6],[52,4,3,2.4]]}},
    tri:{paint:{c:1,p:0},hip:[0,80,35],tail:[[-34,70,22],[-60,56,13],[-84,44,6.5],[-102,37,2.5]],fwd:[[32,82,40],[64,76,37],[88,74,29],[102,76,24]],nk:3,ha:-.12,quad:1,
      hind:{j:[-2,66],a:36,b:31,m:11,ma:1.75,r:[24,15,11.5,12],fx:-2,f:19,k:"pad"},fore:{j:[74,58],a:28,b:26,m:11,ma:1.6,r:[18,12.5,10,11],fx:2,f:17,k:"pad"},st:.62,
      h:{frill:[[10,-16],[-12,-10],[-32,10],[-42,36],[-36,60],[-16,70],[6,64],[20,44],[24,20]],fholes:[[-18,34,8,12,-.3]],studs:1,
        up:[[-4,8],[4,20],[18,24],[32,18],[44,10],[56,5],[66,-4],[69,-16],[64,-23,1],[54,-17],[38,-20],[21,-14],[4,-20],[-6,-10]],jaw:[[2,-10],[20,-14],[40,-13],[54,-13],[61,-19],[52,-25],[34,-28],[16,-28],[0,-20]],jp:[6,-14],
        lip:[8,11],eye:[25,7,6],nos:[55,-3],beak:[[53,5],[60,4],[67,-4],[69,-16],[64,-23,1],[55,-15]],horns:[[[12,20],[26,20],[60,58],4],[[41,10],[53,8],[56,27],2]],farhorn:[[20,20],[32,18],[70,52],4],holes:[[52,-4,4.5,4]]}},
    proto:{paint:{c:6,p:2},hip:[0,54,24],tail:[[-24,50,17],[-48,41,11],[-70,31,6],[-88,24,2.4]],fwd:[[24,55,27],[48,51,24],[64,52,19],[74,55,16]],nk:3,ha:-.08,quad:1,
      hind:{j:[-2,45],a:26,b:23,m:10,ma:1.9,r:[16,9.5,7,7],fx:-1,f:15,k:"pad"},fore:{j:[52,39],a:19,b:18,m:8,ma:1.7,r:[11,7.5,6,6.5],fx:2,f:13,k:"pad"},st:.66,
      h:{frill:[[8,-14],[-12,-8],[-28,8],[-34,30],[-24,46],[-6,46],[8,34],[16,16]],fholes:[[-14,24,7,9,-.5]],
        up:[[-4,6],[4,18],[16,22],[28,18],[38,15],[48,7],[53,-4],[52,-15],[47,-20,1],[42,-13],[28,-16],[14,-10],[2,-17],[-6,-8]],jaw:[[0,-8],[16,-12],[32,-10],[42,-10],[47,-15],[40,-21],[26,-24],[10,-24],[-2,-17]],jp:[4,-11],
        lip:[8,11],eye:[20,8,6],nos:[43,4],beak:[[42,12],[48,7],[53,-4],[52,-15],[47,-20,1],[42,-11]],holes:[[36,4,4,4]]}},
    anky:{paint:{c:7,p:0},hip:[0,54,32],tail:[[-34,48,20],[-62,42,12],[-92,40,8],[-118,42,8]],fwd:[[34,56,35],[66,51,31],[88,46,22],[100,44,18]],nk:3,ha:-.05,quad:1,club:1,armour:1,
      hind:{j:[0,40],a:22,b:20,m:8,ma:1.7,r:[17,12,9.5,10],fx:0,f:16,k:"pad"},fore:{j:[70,37],a:19,b:18,m:8,ma:1.6,r:[14,11,9,9.5],fx:2,f:15,k:"pad"},st:.6,
      h:{up:[[-6,6],[2,16],[14,20],[28,17],[38,11],[45,2],[45,-9],[41,-15,1],[28,-13],[13,-8],[2,-14],[-6,-8]],jaw:[[-2,-7],[12,-9],[28,-8],[39,-10],[38,-17],[24,-20],[8,-20],[-4,-14]],jp:[2,-8],
        lip:[7,9],eye:[24,6,5],nos:[39,2],beak:[[36,12],[43,6],[46,-4],[44,-13],[41,-15,1],[36,-10]],horns:[[[-4,15],[8,19],[-13,29],0],[[-4,-2],[4,-10],[-14,-16],0]],holes:[[36,2,3,3]]}},
    pachy:{paint:{c:3,p:0},hip:[0,78,21],tail:[[-26,80,16],[-56,85,10],[-86,90,5.5],[-112,93,2.2]],fwd:[[24,82,22],[44,92,17],[56,108,11.5],[63,121,11]],nk:3,ha:0,
      hind:{j:[0,72],a:38,b:37,m:23,ma:2.0,r:[17,9.5,6,5.5],fx:3,f:21,k:"claw"},arm:{j:[48,84],a:17,b:15,r:[5.5,4,3],a0:-1.9,b0:-.4,n:3,c:4},st:.7,
      h:{up:[[-11,-4],[-12,10],[-5,26],[8,34],[21,31],[28,20],[31,12],[40,7],[45,-1],[42,-9,1],[28,-9],[13,-4],[0,-13],[-9,-11]],jaw:[[-3,-6],[12,-7],[28,-6],[40,-7],[37,-13],[22,-16],[6,-17],[-6,-13]],jp:[2,-7],
        dome:[[-12,12],[-5,26],[8,34],[21,31],[28,20],[18,15],[2,13]],knobs:[[-13,10,3.6],[-12,2,3.4],[-5,13,3],[4,14,2.6],[29,14,2.8],[35,11,2.4]],lip:[9,11],eye:[19,6,6],nos:[39,2],beak:[[38,9],[44,3],[45,-4],[42,-10,1],[37,-7]],holes:[[36,2,3.4,3]]}},
    steg:{paint:{c:2,p:0},hip:[0,88,35],tail:[[-34,80,23],[-66,74,14],[-98,74,8],[-126,79,3.4]],fwd:[[30,90,38],[60,74,33],[84,56,21],[104,46,13]],nk:3,ha:-.12,quad:1,plates:1,thag:1,
      hind:{j:[-2,72],a:41,b:32,m:11,ma:1.75,r:[24,14,10.5,11],fx:-1,f:18,k:"pad"},fore:{j:[66,54],a:25,b:23,m:10,ma:1.6,r:[16,11,8.5,9.5],fx:1,f:15,k:"pad"},st:.55,
      h:{up:[[-7,3],[0,11],[10,13],[22,9],[33,5],[39,-1],[38,-7,1],[26,-7],[12,-3],[0,-10],[-7,-7]],jaw:[[-3,-5],[10,-6],[24,-4],[36,-6],[32,-11],[18,-13],[4,-13],[-5,-10]],jp:[1,-6],
        z:1.3,lip:[6,8],eye:[14,5,5.8],nos:[33,1],beak:[[30,6],[37,2],[39,-4],[38,-8,1],[31,-5]],holes:[[26,1,3,2.4]]}},
    brachi:{paint:{c:4,p:2},hip:[0,118,28],tail:[[-32,109,19],[-62,93,12],[-92,78,7],[-122,68,2.6]],fwd:[[30,126,34],[60,138,33],[82,156,23],[95,182,15.5],[105,212,12],[114,240,10.5],[123,264,10.5]],nk:3,ha:-.1,quad:1,
      hind:{q:1.07,j:[-2,106],a:44,b:38,m:12,ma:1.7,r:[22,14,11,11.5],fx:-1,f:18,k:"pad"},fore:{q:1.05,j:[66,124],a:52,b:44,m:12,ma:1.6,r:[19,12.5,10.5,11],fx:1,f:16,k:"pad"},st:.5,
      h:{up:[[-8,2],[-3,12],[6,20],[14,19],[19,11],[30,8],[37,2],[37,-6,1],[24,-7],[10,-3],[0,-10],[-8,-8]],jaw:[[-3,-5],[10,-6],[24,-4],[35,-5],[32,-11],[18,-13],[4,-13],[-6,-10]],jp:[1,-6],z:1.35,
        lip:[7,9],eye:[10,6,6],nos:[15,14],teeth:[18,35,-5,6,2.4],holes:[[17,11,3.4,4],[25,2,3.4,2.4]]}},
    diplo:{paint:{c:5,p:3},hip:[0,88,27],tail:[[-34,86,19],[-72,80,12.5],[-112,74,8],[-154,71,5.2],[-198,74,3.6],[-244,83,2.5],[-290,97,1.6]],fwd:[[30,91,31],[60,93,27],[88,101,19],[118,112,13.6],[152,124,10.8],[188,135,9.2],[224,144,8.4],[256,150,8]],nk:3,ha:-.12,quad:1,
      hind:{j:[-2,76],a:41,b:36,m:12,ma:1.7,r:[22,13.5,10.5,11],fx:-1,f:17,k:"pad"},fore:{q:1.08,j:[62,68],a:34,b:31,m:12,ma:1.6,r:[16,10.5,8.6,9.6],fx:1,f:14,k:"pad"},st:.55,
      h:{up:[[-7,2],[-1,10],[9,12],[20,9],[32,5],[38,0],[37,-6,1],[24,-7],[10,-3],[0,-9],[-7,-7]],jaw:[[-3,-4],[10,-6],[24,-4],[35,-6],[32,-11],[18,-12],[4,-12],[-5,-9]],jp:[1,-6],
        z:1.08,lip:[6,8],eye:[11,4,6],nos:[20,7],teeth:[25,36,-5,5,2.6],holes:[[22,2,4,2.6]]}},
    raptor:{paint:{c:1,p:1},hip:[0,62,17],tail:[[-24,66,11],[-54,71,6.5],[-86,75,4.6],[-114,78,3]],fwd:[[20,65,18],[38,75,14],[47,90,9],[55,103,8.5]],nk:3,ha:0,feather:1,wing:1,frond:"long",
      hind:{j:[0,56],a:31,b:32,m:22,ma:2.0,r:[14,7.5,4.2,4],fx:3,f:18,k:"claw",sickle:1},arm:{j:[40,68],a:18,b:18,r:[5.5,4.4,3.2],a0:-2.0,b0:.0,n:3,c:7},st:.85,
      h:{up:[[-9,2],[-4,12],[6,16],[15,14],[27,9],[39,7],[46,1],[45,-4,1],[32,-5],[17,-2],[4,-9],[-8,-8]],jaw:[[-3,-4],[10,-5],[24,-3],[42,-3],[40,-8],[26,-11],[8,-12],[-5,-9]],jp:[1,-5],
        lip:[7,9],eye:[12,7,5.4],nos:[40,3],brow:1,teeth:[22,43,-4,6,3],holes:[[26,3,5,3.2],[1,4,2.6,4]]}},
    ovi:{paint:{c:2,p:2},hip:[0,72,20],tail:[[-22,76,14],[-42,82,9],[-60,88,6.5],[-74,93,5]],fwd:[[20,75,21],[38,86,16],[46,103,9.5],[53,120,8.5]],nk:3,ha:0,feather:1,wing:1,frond:"fan",
      hind:{j:[0,66],a:35,b:36,m:24,ma:2.0,r:[16,8.4,4.8,4.6],fx:3,f:19,k:"claw"},arm:{j:[40,78],a:20,b:20,r:[6,4.8,3.4],a0:-2.0,b0:.0,n:3,c:7},st:.8,
      h:{up:[[-9,0],[-7,13],[2,20],[14,19],[24,13],[32,4],[33,-6],[28,-12,1],[22,-9],[12,-4],[2,-10],[-8,-9]],jaw:[[-3,-5],[10,-6],[20,-6],[26,-10],[20,-16],[8,-16],[-5,-11]],jp:[1,-6],
        crest:[[-4,14],[-3,28],[6,37],[17,35],[23,25],[26,11],[12,15]],lip:[7,9],eye:[12,6,6],nos:[27,6],beak:[[22,14],[30,8],[33,-2],[32,-8],[28,-12,1],[22,-6]],holes:[[22,4,3,4]]}},
    theri:{paint:{c:5,p:3},hip:[0,104,31],tail:[[-30,99,22],[-56,94,14],[-80,92,8],[-98,92,4]],fwd:[[22,112,40],[46,132,31],[62,156,17],[70,180,11.5],[78,202,9.5],[88,219,9]],nk:3,ha:-.02,feather:1,frond:"tuft",
      hind:{j:[4,88],a:46,b:42,m:20,ma:1.85,r:[25,13,9,8.5],fx:4,f:27,k:"claw"},arm:{j:[56,130],a:34,b:32,r:[11,8,5.6],a0:-1.75,b0:-.35,n:3,c:44},st:.5,
      h:{up:[[-8,1],[-4,11],[6,15],[16,13],[26,8],[35,4],[39,-2],[37,-7,1],[25,-7],[12,-3],[0,-10],[-8,-8]],jaw:[[-3,-4],[10,-6],[24,-4],[35,-6],[32,-11],[18,-13],[4,-13],[-5,-9]],jp:[1,-6],
        z:1.3,lip:[7,9],eye:[13,5,6.2],nos:[32,2],beak:[[29,7],[36,3],[39,-3],[37,-8,1],[31,-5]],holes:[[25,2,3.4,2.4]]}},
    para:{paint:{c:2,p:3},hip:[0,106,33],tail:[[-34,108,26],[-72,106,17.5],[-112,102,10.5],[-154,99,4]],fwd:[[32,103,35],[62,95,28],[84,103,18.5],[99,121,14],[108,138,12.5]],nk:3,ha:-.12,quad:1,
      hind:{j:[-2,92],a:48,b:43,m:22,ma:1.85,r:[25,13.5,9,9.5],fx:0,f:21,k:"pad"},fore:{j:[64,82],a:33,b:31,m:13,ma:1.7,r:[11.5,7.5,5.4,6],fx:3,f:12,k:"pad"},st:.62,
      h:{up:[[-9,3],[-5,13],[5,19],[16,18],[28,12],[40,8],[53,7],[62,3],[63,-6,1],[50,-5],[32,-6],[15,-4],[2,-11],[-8,-9]],jaw:[[-3,-5],[12,-7],[30,-6],[48,-6],[59,-8],[55,-14],[38,-14],[20,-15],[4,-15],[-6,-10]],jp:[2,-7],
        z:1.06,crest:[[20,16],[12,25],[-6,35],[-28,45],[-50,53],[-60,50],[-56,41],[-40,31],[-22,21],[-6,9]],lip:[8,10],eye:[14,8,6.2],nos:[52,3],beak:[[50,8],[59,5],[63,-1],[63,-6,1],[53,-3]],holes:[[34,3,7,2.8],[2,4,2.6,4]]}},
    styra:{paint:{c:3,p:2},hip:[0,72,32],tail:[[-32,64,21],[-58,51,12.5],[-80,40,6.5],[-98,33,2.5]],fwd:[[30,74,36],[58,69,34],[80,67,27],[93,69,22]],nk:3,ha:-.12,quad:1,
      hind:{j:[-2,60],a:33,b:28,m:10,ma:1.75,r:[22,13.5,10.5,11],fx:-2,f:18,k:"pad"},fore:{j:[67,53],a:26,b:24,m:10,ma:1.6,r:[16.5,11.5,9.2,10],fx:2,f:16,k:"pad"},st:.62,
      h:{frill:[[10,-16],[-10,-10],[-25,8],[-31,28],[-25,46],[-10,53],[7,48],[18,34],[24,18]],fholes:[[-9,28,6,9,-.35]],
        spikes:[[[-28,16],[-31,29],[-66,24],3],[[-31,28],[-27,42],[-68,54],3],[[-25,42],[-14,52],[-50,82],3],[[-12,51],[1,51],[-14,88],2]],
        up:[[-4,8],[4,19],[17,23],[31,17],[43,11],[55,5],[65,-4],[68,-16],[63,-23,1],[53,-17],[38,-20],[21,-14],[4,-20],[-6,-10]],jaw:[[2,-10],[20,-14],[40,-13],[53,-13],[60,-19],[51,-25],[34,-28],[16,-28],[0,-20]],jp:[6,-14],
        lip:[8,11],eye:[24,7,6],nos:[57,-4],beak:[[52,5],[59,4],[66,-4],[68,-16],[63,-23,1],[54,-15]],horns:[[[37,12],[53,7],[60,56],2]],holes:[[53,-6,4,3.6]]}},
    gorgo:{paint:{c:5,p:1},hip:[0,104,26],tail:[[-34,107,19],[-70,111,12.5],[-108,115,7.4],[-148,118,2.6]],fwd:[[30,104,28],[58,110,24],[78,127,18],[91,142,18]],nk:3,ha:.01,
      hind:{j:[0,95],a:50,b:50,m:34,ma:2.0,r:[20.5,11,6.4,6],fx:4,f:28,k:"claw"},arm:{j:[64,99],a:12,b:11,r:[5.6,4.2,3.2],a0:-1.9,b0:-.5,n:2,c:6},st:.68,
      h:{up:[[-12,6],[-5,19],[9,24],[21,22],[35,18],[50,15],[62,9],[65,0],[63,-7,1],[48,-7],[32,-9],[15,-5],[1,-14],[-11,-12]],jaw:[[-4,-6],[13,-6],[32,-5],[48,-3],[59,-4],[58,-10],[45,-15],[24,-18],[3,-19],[-8,-14]],jp:[3,-7],
        lip:[8,11],eye:[20,12,5.8],nos:[57,6],teeth:[28,60,-6,7,5],browhorn:[[21,21],[30,18],[25,30]],holes:[[37,6,7,5],[4,6,4.4,7],[53,5,3.2,2.6]]}},
    strut:{paint:{c:6,p:0},hip:[0,103,20],tail:[[-28,105,14],[-60,107,8.5],[-96,107,5.6],[-132,104,3]],fwd:[[24,103,21.5],[46,109,16.5],[60,128,9.5],[69,150,7.6],[79,170,7.4]],nk:3,ha:-.05,feather:1,wing:1,frond:"fan",
      hind:{j:[0,96],a:42,b:54,m:38,ma:2.0,r:[17.5,8.4,4.6,4.6],fx:4,f:23,k:"claw"},arm:{j:[47,99],a:23,b:23,r:[5.8,4.4,3.2],a0:-1.85,b0:-.15,n:3,c:10},st:.8,
      h:{up:[[-8,1],[-5,11],[4,16],[14,14],[24,8],[36,4],[43,-1],[42,-6,1],[28,-6],[14,-3],[2,-9],[-7,-7]],jaw:[[-3,-4],[10,-5],[26,-5],[40,-6],[36,-10],[22,-11],[6,-12],[-5,-9]],jp:[1,-5],
        z:1.02,lip:[6,8],eye:[11,6,6.2],nos:[33,2],beak:[[24,8],[36,4],[43,-1],[42,-6,1],[28,-4]],holes:[[25,1,4,2.4]]}},
    // the sea: swim = fins (k:"fin", an: the way one points) and no feet; fluke, shell; fing = a wing finger as long as this, folded up when it walks
    tylo:{paint:{c:4,p:3},swim:1,quad:1,fluke:1,hip:[0,58,20],tail:[[-30,58,16.5],[-62,58,13],[-96,58,10],[-128,58,7.5],[-156,58,5.6],[-178,57,4]],fwd:[[32,59,24],[64,61,24],[92,63,19],[110,64,15]],nk:3,ha:0,
      hind:{j:[0,48],a:11,b:11,r:[9,9,8,2.5],f:20,an:-2.35,k:"fin"},fore:{j:[80,50],a:15,b:14,r:[10,11,10,2.5],f:28,an:-2.15,k:"fin"},st:.6,
      h:{up:[[-12,6],[-4,16],[10,19],[26,15],[46,9],[62,5],[71,0],[68,-5,1],[50,-6],[30,-7],[12,-4],[0,-12],[-11,-11]],jaw:[[-4,-6],[14,-6],[32,-5],[50,-4],[63,-5],[59,-10],[40,-15],[20,-17],[2,-17],[-8,-13]],jp:[2,-7],
        lip:[7,10],eye:[17,9,5.8],nos:[48,6],brow:1,teeth:[26,62,-5,9,4.8],holes:[[36,4,7,3.4],[4,4,4,6]]}},
    elasmo:{paint:{c:2,p:0},swim:1,quad:1,hip:[0,66,21],tail:[[-26,65,14],[-50,64,8.5],[-72,64,4]],fwd:[[28,68,28],[58,70,24],[80,75,14],[104,82,10],[130,90,8.4],[156,99,7.4],[182,108,6.8],[204,115,6.6]],nk:3,ha:-.05,
      hind:{j:[-4,58],a:15,b:14,r:[9,11,10,2.5],f:34,an:-2.55,k:"fin"},fore:{j:[52,58],a:16,b:15,r:[10,12,11,2.5],f:40,an:-2.3,k:"fin"},st:.6,
      h:{up:[[-7,2],[-3,9],[6,12],[16,10],[27,6],[36,1],[36,-5,1],[24,-5],[11,-3],[1,-8],[-7,-7]],jaw:[[-3,-4],[10,-5],[22,-4],[34,-5],[31,-10],[18,-12],[4,-12],[-5,-9]],jp:[1,-5],
        z:1.12,lip:[6,8],eye:[11,5,5.4],nos:[25,4],teeth:[14,35,-4,7,4.6],holes:[[21,2,3.4,2.4],[2,3,2.4,3.6]]}},
    arche:{paint:{c:0,p:0},swim:1,quad:1,shell:1,hip:[0,68,20],tail:[[-20,63,9],[-34,59,3.5]],fwd:[[26,71,29],[56,73,27],[78,74,15],[94,76,13]],nk:3,ha:-.08,
      hind:{j:[-6,58],a:13,b:12,r:[8,9.5,9,3.5],f:20,an:-2.7,k:"fin"},fore:{j:[66,62],a:24,b:22,r:[11,12.5,11,2.5],f:40,an:-2.42,k:"fin"},st:.6,
      h:{up:[[-10,2],[-7,14],[4,21],[18,20],[30,14],[38,5],[40,-6],[35,-14,1],[28,-8],[14,-5],[2,-11],[-9,-10]],jaw:[[-3,-6],[10,-7],[22,-8],[30,-11],[25,-17],[10,-18],[-5,-13]],jp:[1,-7],
        lip:[7,9],eye:[17,8,5.8],nos:[34,6],beak:[[26,16],[36,8],[40,-2],[40,-8],[35,-14,1],[27,-7]],holes:[[4,5,4,5]]}},
    ptera:{paint:{c:7,p:0},quad:1,hip:[0,54,11],tail:[[-14,50,6],[-24,46,2.5]],fwd:[[16,62,14],[32,73,13],[43,88,8.6],[52,103,7.6],[60,116,7.2]],nk:3,ha:-.3,
      hind:{j:[0,52],a:28,b:27,m:8,ma:1.7,r:[9,6,4.2,4.2],fx:-6,f:13,k:"pad"},fore:{j:[30,67],a:27,b:38,m:8,ma:1.6,r:[8,5.8,4.8,4.6],fx:9,f:11,k:"pad",fing:88},st:.55,
      h:{up:[[-8,2],[-5,12],[5,17],[16,14],[36,8],[62,3],[90,-1],[93,-5,1],[60,-5],[30,-5],[13,-3],[1,-9],[-8,-8]],jaw:[[-3,-5],[12,-6],[34,-6],[62,-6],[88,-6],[62,-10],[30,-12],[8,-12],[-5,-9]],jp:[1,-6],
        crest:[[6,15],[-2,22],[-22,33],[-48,44],[-66,50],[-62,42],[-42,29],[-20,15],[-7,7]],lip:[7,10],eye:[12,6,5.6],nos:[36,4],beak:[[34,9],[62,3],[90,-1],[93,-5,1],[60,-5],[34,-5]],holes:[[26,3,6,2.6]]}},
    // the Ice Age: fur (how shaggy) and hairy legs; ears [a, b, tip, bow]; fangs; tusk and trunk are tubes [x,y,radius] on the head
    mam:{paint:{c:8,p:0},quad:1,fur:1.5,hip:[0,104,35],tail:[[-26,100,22],[-41,82,5.5],[-47,62,3.4],[-48,46,5]],fwd:[[34,112,42],[68,126,42],[92,140,33],[106,148,28]],nk:3,ha:-.04,
      hind:{j:[-3,84],a:42,b:36,m:10,ma:1.7,r:[27,17,14,15],fx:-1,f:20,k:"pad"},fore:{j:[70,94],a:46,b:42,m:10,ma:1.6,r:[24,16,13.5,14.5],fx:1,f:19,k:"pad"},st:.5,
      h:{up:[[-18,-10],[-19,14],[-10,36],[4,48],[18,46],[28,32],[34,16],[40,2],[39,-14,1],[26,-20],[10,-20],[-4,-24],[-15,-22]],jaw:[[-6,-16],[8,-20],[20,-21],[30,-24],[26,-34],[14,-37],[0,-33],[-10,-25]],jp:[0,-18],
        lip:[8,10],eye:[17,8,5.6],nos:[60,-200],trunk:[[27,6,14],[38,-12,12.5],[46,-34,10.5],[48,-58,8.6],[48,-80,7],[54,-96,5.8],[64,-101,4.6]],tusk:[[26,-16,6],[36,-36,6.4],[56,-50,6],[78,-48,5],[94,-34,3.6],[100,-18,1.4]],flap:[[-3,20],[-14,22],[-24,12],[-25,-6],[-16,-16],[-6,-8]],holes:[[29,20,5,7]]}},
    saber:{paint:{c:6,p:2},quad:1,fur:.7,hip:[0,64,20],tail:[[-20,66,9.5],[-34,62,5.4],[-45,60,5]],fwd:[[26,67,23],[52,72,24],[68,82,18.5],[79,91,16]],nk:3,ha:0,
      hind:{j:[-2,54],a:30,b:27,m:16,ma:1.9,r:[18,9.5,6.8,7.6],fx:-1,f:17,k:"pad"},fore:{j:[54,58],a:27,b:26,m:10,ma:1.65,r:[15.5,10.5,8.8,9.4],fx:2,f:17,k:"pad"},st:.66,
      h:{up:[[-15,0],[-14,15],[-4,25],[9,26],[19,20],[25,13],[33,11],[38,5],[37,-4,1],[28,-8],[15,-7],[3,-12],[-11,-13]],jaw:[[-5,-7],[9,-9],[22,-10],[32,-9],[32,-17],[22,-21],[6,-20],[-8,-15]],jp:[1,-8],z:1.16,whisk:1,
        lip:[8,11],eye:[14,11,6],nos:[35,6],snub:1,ears:[[-9,19],[3,26],[-6,35],4],fangs:[[24,-6],[32,-6],[27,-33],-3.5],teeth:[14,23,-9,2,3],holes:[[29,5,3.4,3],[0,5,4,5]]}},
    wolf:{paint:{c:7,p:0},quad:1,fur:1,hip:[0,68,16],tail:[[-17,68,7],[-34,60,9.5],[-52,48,10],[-68,36,3]],fwd:[[25,69,18],[48,71,21],[62,83,16],[74,95,13.5]],nk:3,ha:-.02,
      hind:{j:[-2,60],a:30,b:29,m:19,ma:1.95,r:[14.5,8,5,5.6],fx:-1,f:14,k:"pad"},fore:{j:[50,58],a:27,b:28,m:10,ma:1.65,r:[12,7.4,5.6,6.2],fx:2,f:13,k:"pad"},st:.75,
      h:{up:[[-11,0],[-8,14],[2,20],[14,18],[23,11],[36,8],[50,5],[54,-1],[51,-7,1],[36,-8],[20,-7],[4,-12],[-9,-11]],jaw:[[-4,-7],[14,-9],[32,-9],[46,-9],[43,-14],[26,-17],[8,-17],[-6,-13]],jp:[1,-7],z:1.1,
        lip:[8,11],eye:[16,7,5],nos:[50,3],snub:1,ears:[[-8,13],[5,20],[-6,39],1.5],teeth:[24,48,-7,5,4],holes:[[34,1,5,2.6],[2,3,3,5]]}},
    sloth:{paint:{c:8,p:0},quad:1,fur:1.3,hip:[0,80,35],tail:[[-30,66,24],[-56,46,15],[-78,29,9],[-96,20,4.5]],fwd:[[32,87,35],[60,95,29],[80,106,20],[94,116,15.5]],nk:3,ha:-.06,
      hind:{j:[-2,62],a:33,b:28,m:10,ma:1.75,r:[26,17,13,13],fx:-1,f:23,k:"pad"},fore:{j:[62,80],a:38,b:35,m:10,ma:1.6,r:[17,12.5,10.5,10.5],fx:2,f:15,k:"pad",long:1},st:.5,
      h:{up:[[-10,2],[-7,14],[3,19],[15,17],[26,12],[37,9],[43,3],[43,-5,1],[31,-8],[16,-6],[3,-11],[-9,-10]],jaw:[[-3,-6],[12,-8],[26,-9],[38,-9],[36,-15],[22,-17],[6,-17],[-6,-12]],jp:[1,-7],z:1.15,
        lip:[7,10],eye:[14,7,5.2],nos:[40,3],snub:1,ears:[[-7,9],[1,14],[-8,20],2.5],holes:[[28,2,5,3],[2,4,3,5]]}},
    // before the dinosaurs: sail = skin over tall spines of the back [height, first and last joint, counted from the hip]; H.boom = a head like a boomerang (its frill is two horns)
    dime:{paint:{c:3,p:3},quad:1,sail:[84,-6,17],hip:[0,50,20],tail:[[-26,47,14],[-56,40,9],[-88,31,5.5],[-118,23,3],[-140,18,1.6]],fwd:[[28,52,23],[54,54,22],[74,59,17],[88,65,15]],nk:3,ha:-.02,
      hind:{j:[-2,42],a:26,b:22,m:9,ma:1.8,r:[14,9,7,7.5],fx:-1,f:17,k:"pad"},fore:{j:[56,44],a:24,b:21,m:9,ma:1.65,r:[12.5,8.5,6.8,7.2],fx:2,f:15,k:"pad"},st:.6,
      h:{up:[[-12,2],[-9,16],[2,25],[16,26],[30,22],[44,15],[54,6],[55,-4,1],[44,-8],[34,-5],[18,-7],[3,-13],[-10,-12]],jaw:[[-4,-7],[12,-9],[30,-9],[48,-9],[50,-14],[36,-18],[16,-21],[0,-21],[-9,-16]],jp:[1,-8],z:1.15,
        lip:[7,11],eye:[14,14,5.4],nos:[50,3],teeth:[18,52,-9,6,7],fangs:[[34,-4],[42,-5],[37,-21],-2],holes:[[34,8,5,4],[2,6,5,6]]}},
    eryo:{paint:{c:0,p:2},quad:1,hip:[0,42,23],tail:[[-26,37,16],[-52,29,10],[-74,22,5],[-88,18,2.5]],fwd:[[28,43,27],[54,43,26],[74,45,21],[86,47,18]],nk:3,ha:0,
      hind:{j:[-2,35],a:21,b:18,m:8,ma:1.8,r:[14,9.5,8,8.5],fx:-1,f:17,k:"pad"},fore:{j:[56,35],a:20,b:18,m:8,ma:1.65,r:[13,9.5,8,8.5],fx:2,f:15,k:"pad"},st:.6,
      h:{up:[[-12,2],[-10,13],[0,18],[8,24],[18,22],[25,14],[42,12],[58,8],[67,1],[66,-6,1],[48,-8],[30,-7],[12,-9],[0,-12],[-11,-11]],jaw:[[-5,-7],[14,-10],[36,-9],[58,-8],[63,-13],[46,-19],[20,-22],[0,-21],[-10,-15]],jp:[0,-9],z:1.15,
        lip:[9,13],eye:[11,15,6.2],nos:[60,5],teeth:[24,62,-9,9,4.4],holes:[[38,4,5,3],[56,5,3,2.4]]}},
    boom:{paint:{c:2,p:1},quad:1,hip:[0,24,14],tail:[[-22,22,10.5],[-46,19,7.5],[-72,15,5],[-98,11,3],[-118,9,1.6]],fwd:[[24,25,17],[44,27,16],[58,31,13],[68,36,11]],nk:3,ha:.06,
      hind:{j:[-4,19],a:11,b:9,m:5,ma:1.8,r:[7.5,5,4,4.4],fx:-1,f:11,k:"pad"},fore:{j:[42,20],a:11,b:9,m:5,ma:1.65,r:[7.5,5,4,4.4],fx:2,f:10,k:"pad"},st:.75,
      h:{boom:1,frill:[[14,16],[0,28],[-20,42],[-42,50],[-40,38],[-24,20],[-17,5],[-24,-3],[-42,-9],[-52,-18],[-36,-22],[-14,-20],[12,-12]],fholes:[],
        up:[[-10,2],[-6,14],[5,19],[17,18],[27,12],[34,4],[33,-4,1],[21,-7],[9,-8],[-1,-11],[-10,-9]],jaw:[[-3,-6],[10,-9],[24,-8],[31,-8],[27,-13],[13,-16],[1,-15],[-7,-12]],jp:[1,-7],z:1.1,
        lip:[6,9],eye:[15,11,5.8],nos:[30,4],holes:[[27,5,2.6,2.2]]}},
    coty:{paint:{c:5,p:0},quad:1,hip:[0,62,37],tail:[[-34,54,27],[-68,42,16],[-100,30,8.5],[-130,21,3.6]],fwd:[[34,66,47],[68,66,41],[92,68,22],[106,73,14]],nk:3,ha:-.12,
      hind:{j:[-2,46],a:27,b:23,m:10,ma:1.75,r:[22,14,11.5,12],fx:-1,f:20,k:"pad"},fore:{j:[74,46],a:26,b:23,m:10,ma:1.6,r:[19,13.5,11,11.5],fx:2,f:18,k:"pad",long:1},st:.5,
      h:{up:[[-8,2],[-6,11],[3,15],[13,14],[23,9],[31,2],[29,-6,1],[18,-6],[8,-5],[1,-9],[-7,-8]],jaw:[[-3,-5],[8,-7],[18,-7],[24,-8],[19,-13],[8,-14],[-4,-11]],jp:[1,-6],z:1.2,
        lip:[6,9],eye:[10,6,4.8],nos:[25,3],snub:1,holes:[[22,4,4,3]]}},
    // the first big fish: fish = fins of rods; fluke 2 and 3, a moon tail and one with a long top; dor = fins on the back [place from the hip, height, length, spine];
    // gill = slits; mail = armour from this place on the back to the head, seams its lines on the head; blades = jaws of bone, sharp as scissors
    dunk:{paint:{c:7,p:0},swim:1,quad:1,fish:1,fluke:3,mail:6,gape:.13,dor:[[1,24,44]],hip:[0,62,25],tail:[[-26,62,19],[-50,62,13.5],[-72,63,9],[-92,65,6]],fwd:[[28,62,33],[56,63,38],[82,65,36],[102,66,30]],nk:4,ha:0,
      hind:{j:[-8,46],a:9,b:8,r:[8,8,6,2.5],f:12,an:-2.5,k:"fin"},fore:{j:[58,42],a:15,b:14,r:[13,13,10,2.5],f:20,an:-2.35,k:"fin"},st:.6,
      h:{up:[[-14,8],[-10,21],[4,24],[18,21],[29,14],[36,4],[38,-6,1],[28,-7],[16,-7],[4,-9],[-6,-13],[-13,-12]],jaw:[[-7,-8],[6,-9],[20,-9],[33,-9],[33,-15],[22,-21],[6,-23],[-8,-18]],jp:[-2,-9],z:1.3,
        lip:[6,9],eye:[24,10,4.6],nos:[34,4],brow:1,blades:{up:[[38,-2],[39,-9],[34,-23,1],[29,-10],[21,-15,1],[13,-8],[20,-2]],lo:[[34,-14],[33,-8],[29,5,1],[25,-8],[17,-4,1],[10,-10],[22,-16]]},
        seams:[[[9,23],[11,12],[17,2],[15,-7]],[[-8,3],[2,5],[11,12]],[[17,2],[24,1],[34,-4]]],holes:[]}},
    titan:{paint:{c:4,p:0},swim:1,quad:1,fish:1,fluke:3,mail:8,dor:[[0,22,46]],hip:[0,62,24],tail:[[-32,62,18],[-64,62,13],[-94,63,9],[-122,64,6.5],[-144,66,5]],fwd:[[34,62,29],[70,62,31],[104,62,28],[126,61,23]],nk:4,ha:0,
      hind:{j:[-10,46],a:10,b:9,r:[8,8,6,2.5],f:14,an:-2.55,k:"fin"},fore:{j:[74,42],a:19,b:18,r:[12,13,11,2.5],f:28,an:-2.35,k:"fin"},st:.6,
      h:{up:[[-14,6],[-9,17],[6,19],[24,16],[42,10],[55,3],[57,-4,1],[42,-6],[24,-7],[8,-9],[-5,-13],[-13,-11]],jaw:[[-8,-9],[10,-9],[30,-8],[53,-7],[53,-11],[34,-17],[10,-20],[-8,-17]],jp:[-3,-10],z:1.15,
        lip:[6,9],eye:[37,4.4,3.7],nos:[51,2],seams:[[[12,19],[14,8],[22,0],[22,-7]],[[-9,2],[4,3],[14,8]],[[22,0],[40,-1],[52,-3]]],holes:[]}},
    clado:{paint:{c:4,p:0},swim:1,quad:1,fish:1,fluke:2,gill:5,dor:[[13,24,30,13],[-8,17,24]],hip:[0,60,17],tail:[[-26,60,13.5],[-52,60,9.5],[-78,60,6.5],[-100,60,4.6]],fwd:[[30,60,20.5],[60,60,21],[86,61,17.5],[102,61,14]],nk:3,ha:0,
      hind:{j:[-14,49],a:9,b:8,r:[9,8,6,2],f:14,an:-2.75,k:"fin"},fore:{j:[62,48],a:20,b:18,r:[15,15,11,2],f:32,an:-2.4,k:"fin"},st:.6,
      h:{up:[[-12,4],[-6,13],[8,14],[22,11],[34,6],[40,0],[39,-5,1],[26,-5],[12,-6],[0,-9],[-10,-9]],jaw:[[-5,-7],[10,-7],[24,-6],[37,-6],[33,-11],[18,-15],[2,-15],[-7,-12]],jp:[0,-8],
        lip:[6,8],eye:[21,3.4,5.4],nos:[36,1],teeth:[14,36,-6,8,3.6],holes:[[8,4,4,3]]}},
    cten:{paint:{c:8,p:2},swim:1,quad:1,fish:1,fluke:3,gill:5,dor:[[14,27,34,33],[-9,23,30,27]],hip:[0,60,20],tail:[[-26,60,15.5],[-52,60,11],[-78,61,7.5],[-100,64,5]],fwd:[[28,60,25],[56,61,26],[80,62,21],[96,62,17]],nk:3,ha:0,
      hind:{j:[-10,47],a:10,b:9,r:[10,9,7,2.5],f:14,an:-2.65,k:"fin"},fore:{j:[60,45],a:17,b:15,r:[15,14,11,2.5],f:24,an:-2.35,k:"fin"},st:.6,
      h:{up:[[-13,5],[-7,16],[8,18],[24,15],[38,9],[46,2],[43,-6,1],[28,-6],[13,-7],[0,-11],[-11,-11]],jaw:[[-5,-8],[11,-8],[26,-8],[40,-7],[36,-13],[20,-18],[2,-18],[-8,-14]],jp:[0,-9],
        lip:[6,8],eye:[22,8,5.2],nos:[41,3],teeth:[14,40,-7,8,4.6],holes:[[8,5,4.5,3.5]]}}
  };

  /* ---------- the pose: a handful of numbers ---------- */
  const POWER={trex:"roar",allo:"roar",tri:"ram",pachy:"ram",anky:"swing",steg:"swing",diplo:"swing",brachi:"reach",raptor:"leap",proto:"dig",theri:"slash",ovi:"dash",para:"roar",styra:"ram",gorgo:"roar",strut:"dash",tylo:"ram",elasmo:"reach",arche:"crunch",ptera:"fly",mam:"ram",saber:"leap",wolf:"roar",sloth:"dig",dime:"crunch",eryo:"leap",boom:"ram",coty:"dig",dunk:"crunch",titan:"gulp",clado:"dash",cten:"ram"};
  const blink=(id,t)=>{const b=(t+id.length*.7)%3.7;return b<.14?Math.abs(b-.07)/.07:1;},beat=(id,pose)=>S[id].swim?(pose==="walk"?.6:1.25):S[id].quad?(pose==="walk"?.75:1.7):pose==="walk"?.95:2.1;
  function poseOf(id,pose,t,sp){
    const s=S[id],q=s.quad,P={bob:0,pitch:0,neck:0,head:0,jaw:0,tail:0,amp:.045,tf:1.7,drop:0,eye:1,arm:0,fore:0,gait:0,st:0,lift:0,ph:0,flat:0,tuck:0,air:0,fly:0,sw:t*1.7,fa:.17,br:1+.014*sin(t*2.1)};
    const leg=s.hind.j[1],lanky=s.fwd.length>5;
    const go=(f,st,lift)=>{P.gait=1;P.ph=t*f*(sp||1);P.st=st*s.st*leg*2;P.lift=lift*leg;P.br=1+.014*sin(P.ph*2*PI);};
    P.eye=blink(id,t);
    if(s.swim){// it hangs in the water: fins row (sw their beat, fa how far) and the tail sways
      const row=(f,a,amp)=>{P.gait=1;P.ph=t*f*(sp||1);P.sw=P.ph*2*PI;P.fa=a;P.amp=s.fluke?amp:amp*.4;P.bob=4*sin(P.sw);},T=s.fluke?1:.5;P.bob=4*sin(t*1.5);P.amp=.05*T;P.head=.03*sin(t*1.3);
      if(pose==="walk"){row(beat(id,pose),.36,.1);P.neck=.03*sin(P.sw+1);}
      else if(pose==="run"){row(beat(id,pose),.55,.17);P.pitch=.03*sin(P.sw);P.neck=.04*sin(P.sw+2);P.head=.03;P.jaw=.06;}
      else if(pose==="eat"){P.pitch=-.1;P.neck=-.22;P.head=-.1+.05*sin(t*8);P.jaw=.2+.18*sin(t*9);}
      else if(pose==="roar"){P.pitch=.1;P.neck=.14;P.head=.18+.02*sin(t*40);P.jaw=.42+.14*sin(t*3.2);P.fa=.3;P.sw=t*4;}
      else if(pose==="sleep"){P.eye=0;P.drop=8;P.bob=2*sin(t*.9);P.fa=.06;P.amp=.02;P.neck=-.12;P.head=-.1;P.br=1+.03*sin(t*1.6);}
      else if(pose==="happy"){P.pitch=.14*sin(t*5.5);P.bob=8*Math.abs(sin(t*5.5));P.sw=t*11;P.fa=.4;P.amp=.13*T;P.tf=9;P.jaw=.24;P.eye=2;P.head=.1;}
      else if(pose==="jump"){P.pitch=.26;P.sw=t*10;P.fa=.6;P.amp=.15*T;P.tf=10;P.jaw=.12;P.neck=.05;}
      else if(pose==="duck"){row(1,.4,.12);P.drop=14;P.pitch=-.08;P.neck=-.05;}
      else if(pose==="hurt"){P.pitch=.06*sin(t*16);P.neck=.1*sin(t*13);P.eye=3;P.jaw=.16;P.sw=t*12;P.fa=.3;}
      else if(pose==="power"){const w=POWER[id];row(2,.6,.2);P.pitch=0;if(w==="reach"){P.neck=.1+.04*sin(t*3);P.head=.2;P.jaw=.2+.14*sin(t*8);}else if(w==="crunch")P.jaw=.34+.3*sin(t*15);else if(w==="gulp"){P.jaw=.62+.08*sin(t*4);P.head=.12;}else{P.head=.06;P.jaw=.03;}}
      if(s.gape&&pose!=="sleep")P.jaw+=s.gape;return P;}
    if(pose==="walk"){go(beat(id,pose),.62,.17);P.bob=(q?1:2)*cos(P.ph*4*PI);P.head=.05*sin(P.ph*4*PI);P.neck=.04*sin(P.ph*4*PI+1);P.amp=.07;P.tf=4;}
    else if(pose==="run"){go(beat(id,pose),q?.86:1.05,.36);P.bob=(q?3:5)*sin(P.ph*4*PI);P.pitch=q?.035*sin(P.ph*2*PI):-.07;P.neck=lanky?-.1:q?.05*sin(P.ph*2*PI+2):-.08;P.head=.07*sin(P.ph*4*PI)+.08;P.amp=.1;P.tf=9;P.tail=.1;P.arm=.3;P.jaw=.1;}
    else if(pose==="eat"){const e=eatNeck(id);P.pitch=e.p;P.neck=e.n;P.head=e.h+.05*sin(t*8);P.jaw=.16+.16*sin(t*9);P.tail=.12;P.drop=q?0:leg*.12;}
    else if(pose==="roar"){const k=.5+.5*sin(t*3.2),j=.02*sin(t*40);P.pitch=q?.03:.1;P.neck=lanky?.12:.22;P.head=.3+j;P.jaw=.42+.16*k;P.tail=-.12;P.amp=.09;P.tf=6;P.arm=.5;P.drop=leg*.05;P.br=1.05;}
    else if(pose==="sleep"){P.drop=sleepDrop(id);const n=sleepNeck(id);P.neck=n.n;P.head=n.h;P.eye=0;P.flat=1;P.amp=.012;P.tf=1.2;P.tail=n.tail;P.br=1+.03*sin(t*1.6);}
    else if(pose==="happy"){const a=Math.abs(sin(t*5.5));P.air=a*leg*.16;P.head=.16+.08*sin(t*11);P.neck=.08;P.jaw=.26;P.amp=.17;P.tf=11;P.tail=.15;P.arm=.7+.3*sin(t*11);P.eye=2;}
    else if(pose==="jump"){P.tuck=1;P.pitch=q?.06:.1;P.head=.06;P.tail=.16;P.arm=.9;P.jaw=.2;P.neck=.05;if(s.fore&&s.fore.fing){P.fly=1;P.sw=t*9;P.jaw=.04;P.pitch=.02;P.neck=-.3;P.head=.2;}}
    else if(pose==="duck"){go(q?1.4:1.8,.6,.16);P.drop=leg*(q?.34:.42);P.pitch=q?-.05:-.1;P.neck=duckNeck(id,P.drop,P.pitch,lanky?-.75:-.45);P.head=-P.neck*.6-s.ha;P.tail=.12;P.flat=.4;}
    else if(pose==="hurt"){P.pitch=.05*sin(t*16);P.neck=.18+.06*sin(t*13);P.head=.12*sin(t*15);P.eye=3;P.jaw=.16;P.amp=.12;P.tf=12;P.arm=.6;}
    else if(pose==="power"){const w=POWER[id],k=(t*1.1)%1,e=k<.35?k/.35:k<.5?1-(k-.35)/.15*2:-1+(k-.5)/.5;
      if(w==="roar")return poseOf(id,"roar",t,sp);if(w==="fly"){const F=poseOf(id,"jump",t*.55,sp);F.pitch=-.04;return F;}
      if(w==="ram"){go(q?1.9:2.3,.95,.34);P.pitch=q?-.06:-.26;P.neck=q?-.3:-.5;P.head=q?-.38:-.75;P.tail=.24;P.amp=.08;P.tf=9;P.bob=2.5*sin(P.ph*4*PI);}
      else if(w==="swing"){P.tail=.5*e+.12;P.amp=.2;P.tf=9;P.head=.1;P.pitch=.02*e;P.jaw=.12;}
      else if(w==="reach"){P.pitch=.07;P.neck=.13+.03*sin(t*3);P.head=.32;P.jaw=.15+.12*sin(t*8);P.tail=-.1;}
      else if(w==="leap"){P.tuck=1.5;P.pitch=.2;P.arm=1.2;P.jaw=.35;P.tail=.12;P.head=-.1;}
      else if(w==="dig"){P.neck=-.22;P.head=-.1;P.fore=1;P.pitch=-.05;P.tail=.2;P.amp=.12;P.tf=10;P.ph=t*3.2;}
      else if(w==="slash"){P.arm=1.1+.75*sin(t*7);P.pitch=.06;P.neck=.08;P.jaw=.22;P.head=.05;}
      else{go(2.8,1.15,.4);P.pitch=-.2;P.neck=-.35;P.head=.42;P.tail=.16;P.amp=.08;P.tf=12;P.arm=.5;P.bob=3*sin(P.ph*4*PI);}}
    else{P.bob=.7*sin(t*2.1);P.neck=.03*sin(t*1.1);P.head=.045*sin(t*1.3+1);}
    return P;
  }
  // how far down he lies, and the bend that lays the head on the ground (worked out once per species)
  const memo={},once=(k,f)=>memo[k]||(memo[k]=f());
  const sleepDrop=id=>once("sd"+id,()=>{const s=S[id];let m=1e9;[s.hip].concat(s.fwd.slice(0,2)).forEach(p=>m=Math.min(m,p[1]-p[2]));return{v:m-2};}).v;
  const headLow=h=>{let m=0;h.jaw.concat(h.up,h.fangs?[h.fangs[2]]:[],h.tusk?[[0,-56]]:[],h.boom?h.frill:[]).forEach(p=>m=Math.min(m,p[1]));return-m*(h.z||1);};
  const solve=(id,drop,p,want)=>{const s=S[id];let a=-3.1,b=.4;for(let i=0;i<18;i++){const m=(a+b)/2,f=spineFwd(s,{pitch:p,neck:m,br:1},drop,0),e=f[f.length-1];if(e[1]>want)b=m;else a=m;}return(a+b)/2;};
  const sleepNeck=id=>once("sn"+id,()=>{const s=S[id],n=solve(id,sleepDrop(id),0,headLow(s.h)+1),tl=s.tail[s.tail.length-1];return{n:Math.min(n,.1),h:-n*.6-s.ha,tail:-clamp((tl[1]-sleepDrop(id)-6)/160,-.4,.75)};});
  const duckNeck=(id,drop,p,n)=>once("dn"+id,()=>({n:Math.max(n,solve(id,drop,p,headLow(S[id].h)+5))})).n;
  const eatNeck=id=>once("en"+id,()=>{const s=S[id];if(id==="brachi")return{p:.02,n:-.25,h:.1};if(s.h.trunk)return{p:-.02,n:-.16,h:0};const p=s.quad?-.04:-.32,want=headLow(s.h)+(s.quad?23:25)*(s.h.z||1),n=s.fur?Math.max(-1.3,solve(id,0,p,want)):solve(id,s.quad?0:s.hind.j[1]*.12,p,want);return{p,n:Math.max(n,-2.2),h:-n*.6-p*.5-.42};});

  /* ---------- the rig ---------- */
  function spineFwd(s,P,drop,up){
    const pts=[[s.hip[0],s.hip[1]-drop+up,s.hip[2]*P.br]];let px=s.hip[0],py=s.hip[1],x=px,y=pts[0][1];const n=s.fwd.length;
    for(let i=0;i<n;i++){const f=s.fwd[i],dx=f[0]-px,dy=f[1]-py,L=Math.sqrt(dx*dx+dy*dy),k=i<s.nk-1?0:(i-s.nk+2)/(n-s.nk+1),a=Math.atan2(dy,dx)+P.pitch+P.neck*k;
      x+=L*cos(a);y+=L*sin(a);pts.push([x,y,f[2]*(i<s.nk-1?P.br:1)]);px=f[0];py=f[1];}
    return pts;
  }
  function ik(h,ax,ay,a,b,bend){
    let dx=ax-h[0],dy=ay-h[1],d=Math.sqrt(dx*dx+dy*dy)||1;const D=clamp(d,Math.abs(a-b)+1,(a+b)*.995);dx*=D/d;dy*=D/d;
    const an=Math.atan2(dy,dx)+bend*Math.acos(clamp((a*a+D*D-b*b)/(2*a*D),-1,1));
    return[[h[0]+a*cos(an),h[1]+a*sin(an)],[h[0]+dx,h[1]+dy]];
  }
  function legOf(L,j,P,ph,far,front,up){
    if(L.k==="fin"){const w=P.sw+(front?0:1.1)+(far?.5:0),an=L.an+P.pitch+P.fa*sin(w)+(far?.24:0),a2=an+P.fa*.7*sin(w-.9)-.14,a3=a2+P.fa*.8*sin(w-1.7)-.12,kn=[j[0]+L.a*cos(an),j[1]+L.a*sin(an)],ak=[kn[0]+L.b*cos(a2),kn[1]+L.b*sin(a2)];return{L,hip:j,knee:kn,ank:ak,foot:[ak[0]+L.f*cos(a3),ak[1]+L.f*sin(a3)],fa:0,far,front};}
    // a wing spread: the arm goes out and the long finger back from it, up and down with the beat
    if(L.fing&&P.fly){const u=.5+.42*sin(P.sw)+(far?.14:0),z=L.fing/66,x=j[0]+(far?7:0),y=j[1];return{L,hip:[x,y],knee:[x+7*z,y+26*u*z+3],ank:[x+18*z,y+56*u*z+5],foot:[x+24*z,y+58*u*z+2],tip:[x-66*z,y+112*u*z-4],root:[j[0]-32,y-16],open:1,fa:0,far,front};}
    let fx=j[0]+L.fx+(P.gait?0:far?(front?-9:11):(front?3:-3)),fy=0,ma=L.ma,fa=0;const H=L.j[1];
    if(P.gait){const p=((P.ph+ph)%1+1)%1,du=P.lift>H*.25?.45:.62;
      if(p<du){const k=p/du;fx+=P.st*(.5-k);const r=Math.max(0,(k-.7)/.3);ma-=.45*r;fa=-.35*r;fy=r*2;}
      else{const k=(p-du)/(1-du),e=k*k*(3-2*k);fx+=P.st*(e-.5);fy=P.lift*sin(k*PI);fa=-.75*sin(k*PI)*(1-k)+.2*k*sin(k*PI);ma-=.5*sin(k*PI)*(1-k);}}
    if(P.fly){fx-=26;fy+=H*.42;fa=-1.1;}else if(P.tuck){const b=far?1:-1;fx+=(front?16:-6+b*14)*P.tuck;fy+=H*(front?.34:.26+(P.tuck>1?.1*b:0));fa=front?-.4:P.tuck>1?.35:-.35;}
    if(P.flat){ma+=P.flat*(front?.2:.75);fx+=P.flat*(front?16:12);}
    if(front&&P.fore){const p=P.ph*2*PI+(far?PI:0);fx+=12+13*cos(p);fy+=Math.max(0,11*sin(p));fa=-.3;}
    fy+=up;
    const tipOf_=(an,a)=>L.fing?[an[0]+L.fing*cos(a),an[1]+L.fing*sin(a)]:null;if(P.flat===1){const a=L.a,r=L.r,q=far?4:0;return front?{L,tip:tipOf_([j[0]+a*.3+q,r[2]+2],2.9),hip:j,knee:[j[0]-a*.3,r[1]+2],ank:[j[0]+a*.3+q,r[2]+2],foot:[j[0]+a*.62+q,5],fa:0,far,front}:{L,hip:j,knee:[j[0]+a*.5+q,Math.max(r[1]+3,j[1]*.75)],ank:[j[0]-a*.12+q,r[2]+3],foot:[j[0]+a*.3+q,5],fa:0,far,front};}
    if(fa<0)fy-=sin(fa)*L.f*.85;
    const lk=(L.q||(L.k==="pad"?1.12:1.27))*(H-5-L.m*sin(L.ma))/(L.a+L.b),an=[fx+L.m*cos(ma+fa*.4),fy+5+L.m*sin(ma+fa*.4)],r=ik(j,an[0],an[1],L.a*lk,L.b*lk,front?-1:1);
    return{L,hip:j,knee:r[0],ank:r[1],foot:[fx+r[1][0]-an[0],fy+5+r[1][1]-an[1]],tip:tipOf_(r[1],2.42+(far?-.08:0)),fa,far,front};
  }
  function rig(id,pose,t,sp){
    const s=S[id],P=poseOf(id,pose||"idle",t||0,sp),up=P.bob+P.air,fw=spineFwd(s,P,P.drop,up);
    const tl=[];let px=s.hip[0],py=s.hip[1],x=fw[0][0],y=fw[0][1];const n=s.tail.length;
    for(let i=0;i<n;i++){const f=s.tail[i],dx=f[0]-px,dy=f[1]-py,L=Math.sqrt(dx*dx+dy*dy),k=(i+1)/n;
      const a=Math.atan2(dy,dx)+P.pitch*.7-P.tail*k*1.4+P.amp*(i+1)*sin((P.gait?P.ph*2*PI:(t||0)*P.tf)-i*.75)*(s.fish?.3:n>5?.45:1);
      x+=L*cos(a);y+=L*sin(a);const r=f[2];if(y<r+1)y=r+1;tl.push([x,y,r]);px=f[0];py=f[1];}
    const e=fw[fw.length-1],R={id,s,P,nt:n,sp:tl.slice().reverse().concat(fw),head:{x:e[0],y:e[1],a:s.ha+P.pitch*.5+P.neck*.6+P.head,jaw:P.jaw}};
    const c=cos(P.pitch),q=sin(P.pitch),jt=j=>{const dx=j[0]-s.hip[0],dy=j[1]-s.hip[1];return[fw[0][0]+dx*c-dy*q,fw[0][1]+dx*q+dy*c];};
    const G=P.lift>s.hind.j[1]*.25&&s.quad?[0,.12,.5,.62]:s.quad?[0,.5,.75,.25]:[0,.5];
    const hj=jt(s.hind.j);R.hn=legOf(s.hind,hj,P,G[0],0,0,P.air);R.hf=legOf(s.hind,[hj[0]+3,hj[1]],P,G[1],1,0,P.air);
    if(s.fore){const fj=jt(s.fore.j);R.fn=legOf(s.fore,fj,P,G[2],0,1,P.air);R.ff=legOf(s.fore,[fj[0]+3,fj[1]],P,G[3],1,1,P.air);}
    if(s.arm){const A=s.arm,aj=jt(A.j),mk=far=>{const sw=P.gait?.25*sin(P.ph*2*PI+(far?PI:0)):.05*sin((t||0)*1.7+(far?1:0)),fold=P.flat>0,a=fold?-2.75:A.a0+P.pitch+P.arm*.75+sw,b=fold?.3:A.b0+P.pitch+P.arm*.6+sw*1.3,j=[aj[0]+(far?5:0),aj[1]+(far?2:0)],el=[j[0]+A.a*cos(a),j[1]+A.a*sin(a)];
        return{A,j,el,wr:[el[0]+A.b*cos(b),el[1]+A.b*sin(b)],b,far,fold};};R.an=mk(0);R.af=mk(1);}
    return R;
  }

  /* ---------- shapes ---------- */
  // the mapper: units to pixels. BB, when on, gathers the box of all that is drawn.
  let M={x:0,y:0,s:1,d:1},BB=null;
  const X=p=>{const v=M.x+M.d*M.s*p[0];if(BB){if(v<BB[0])BB[0]=v;if(v>BB[2])BB[2]=v;}return v;},Y=p=>{const v=M.y-M.s*p[1];if(BB){if(v<BB[1])BB[1]=v;if(v>BB[3])BB[3]=v;}return v;};
  // a smooth closed (or open) curve through points; a third number of 1 makes that point a corner
  function blob(pts,open,into){
    const c=into||new Path2D(),n=pts.length,m=open?n-1:n;c.moveTo(X(pts[0]),Y(pts[0]));
    for(let i=0;i<m;i++){const p0=pts[open?Math.max(0,i-1):(i+n-1)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[open?Math.min(n-1,i+2):(i+2)%n],k=1/6,k1=p1[2]===1?0:k,k2=p2[2]===1?0:k,sv=BB;
      BB=null;const a=X([p1[0]+(p2[0]-p0[0])*k1]),b=Y([0,p1[1]+(p2[1]-p0[1])*k1]),d=X([p2[0]-(p3[0]-p1[0])*k2]),e=Y([0,p2[1]-(p3[1]-p1[1])*k2]);BB=sv;
      c.bezierCurveTo(a,b,d,e,X(p2),Y(p2));}
    if(!open)c.closePath();return c;
  }
  function line(pts,into){const c=into||new Path2D(),n=pts.length;c.moveTo(X(pts[0]),Y(pts[0]));for(let i=1;i<n-1;i++){const x=X(pts[i]),y=Y(pts[i]);c.quadraticCurveTo(x,y,(x+X(pts[i+1]))/2,(y+Y(pts[i+1]))/2);}c.lineTo(X(pts[n-1]),Y(pts[n-1]));return c;}
  function poly(pts,into){const c=into||new Path2D(),n=pts.length;let x=X(pts[0]),y=Y(pts[0]),lx=X(pts[n-1]),ly=Y(pts[n-1]);c.moveTo((x+lx)/2,(y+ly)/2);
    for(let i=0;i<n;i++){const q=pts[(i+1)%n],nx=X(q),ny=Y(q);c.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);x=nx;y=ny;}c.closePath();return c;}
  const ring=(x,y,rx,ry,a)=>{if(ry==null)ry=rx;const p=[],u0=cos(a||0),v0=sin(a||0);for(let i=0;i<8;i++){const q=i*PI/4,u=rx*cos(q),v=ry*sin(q);p.push([x+u*u0-v*v0,y+u*v0+v*u0]);}return p;};
  const oval=(x,y,rx,ry,a,into)=>blob(ring(x,y,rx,ry,a),0,into);
  // a body with a changing width along a curve through [x,y,r]: its two edges, its middle and its outline
  function tube(pts,sub){
    sub=sub||SUB;const mid=[],n=pts.length;
    for(let i=0;i<n-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)];
      for(let k=0;k<sub;k++){const u=k/sub,u2=u*u,u3=u2*u,f=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u2+(3*b[j]-a[j]-3*c[j]+d[j])*u3);mid.push([f(0),f(1),Math.max(.6,f(2))]);}}
    mid.push(pts[n-1].slice());const top=[],bot=[],m=mid.length;
    for(let i=0;i<m;i++){const a=mid[Math.max(0,i-1)],b=mid[Math.min(m-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/L,ny=dx/L,p=mid[i];p[3]=nx;p[4]=ny;top.push([p[0]+nx*p[2],p[1]+ny*p[2]]);bot.push([p[0]-nx*p[2],p[1]-ny*p[2]]);}
    return{mid,top,bot,all:()=>top.concat(bot.slice().reverse())};
  }
  const off=(T,i,k)=>{const p=T.mid[i];return[p[0]+p[3]*p[2]*k,p[1]+p[4]*p[2]*k];};
  const strip=(T,a,b,k1,k2,s)=>{const o=[],q=[];for(let i=a;i<=b;i++){const d=Math.min(i-a,b-i),e=s?Math.min(1,(d+.1)/s):d?1:.5,m=(k1+k2)/2;o.push(off(T,i,m+(k1-m)*e));q.push(off(T,i,m+(k2-m)*e));}return o.concat(q.reverse());};
  // a horn, spike or claw: base corners a and b, tip, and how much it bows
  const horn=(a,b,tip,bow)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=tip[0]-mx,dy=tip[1]-my,L=Math.sqrt(dx*dx+dy*dy)||1,nx=dy/L*bow,ny=-dx/L*bow;
    return[[a[0],a[1],1],[(a[0]+tip[0])/2+nx,(a[1]+tip[1])/2+ny],[tip[0],tip[1],1],[(b[0]+tip[0])/2+nx,(b[1]+tip[1])/2+ny],[b[0],b[1],1]];};
  const spikeAt=(x,y,an,len,w,bow)=>{const c=cos(an),q=sin(an);return horn([x-q*w,y+c*w],[x+q*w,y-c*w],[x+c*len,y+q*len],bow||0);};
  const leaf=(x,y,an,len,w)=>{const c=cos(an),q=sin(an),f=(u,v,z)=>[x+u*c-v*q,y+u*q+v*c,z];return[f(0,-w*.3),f(len*.5,-w),f(len*.82,-w*.75),f(len,0,1),f(len*.82,w*.75),f(len*.5,w),f(0,w*.3)];};
  const headAt=(R,jaw)=>{const h=R.head,H=R.s.h,z=H.z||1,c=cos(h.a)*z,q=sin(h.a)*z,jc=cos(-h.jaw),js=sin(-h.jaw),J=H.jp;
    return p=>{let x=p[0],y=p[1];if(jaw){const u=x-J[0],v=y-J[1];x=J[0]+u*jc-v*js;y=J[1]+u*js+v*jc;}return[h.x+x*c-y*q,h.y+x*q+y*c,p[2]];};};
  const tipOf=H=>{let b=0;H.jaw.forEach((p,i)=>{if(p[0]>H.jaw[b][0]+.01)b=i;});return b;};
  const headTube=(R,pts,sw)=>{const f=headAt(R),z=R.s.h.z||1,t=R.P.sw*.8,j=R.head.jaw;let gx=0;return tube(pts.map((p,i)=>{const k=sw?i/(pts.length-1):0,u=k*k,q=f([p[0]+u*(6*sin(t-i*.5)+j*70),p[1]+u*j*95]),r=p[2]*z;if(sw&&q[1]<r){gx+=(r-q[1])*.22;q[1]=r;}return[q[0]+gx,q[1],r];}),4);};
  const roundEar=(H,at,k)=>{const e=H.ears,f=at||(p=>p),a=e[0],b=e[1],t=e[2],m=(p,u)=>[(a[0]+b[0])/2+(p[0]-(a[0]+b[0])/2)*u,(a[1]+b[1])/2+(p[1]-(a[1]+b[1])/2)*u,p[2]],w=e[3];return[[a[0],a[1]-3],[a[0]-w,(a[1]*2+t[1])/3+1],[t[0]-w*.7,t[1]-w],[t[0]+w*.7,t[1]-w*.6],[b[0]+w*.1,(b[1]+t[1])/2],[b[0],b[1]-3]].map(p=>f(m(p,k||1)));};
  const hornAt=(f,h)=>horn(f(h[0]),f(h[1]),f(h[2]),h[3]||0);

  /* ---------- skin ---------- */
  let flat=null;// one colour for everything (a silhouette)
  const inkOf=(c,p,w)=>{c.strokeStyle=flat||INK;c.lineWidth=w;c.stroke(p);},fillOf=(c,p,col)=>{c.fillStyle=flat||col;c.fill(p);};
  const both=(c,p,col,w)=>{inkOf(c,p,w);fillOf(c,p,col);};
  const legTube=g=>{const L=g.L,r=L.r,m=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],q=m(g.hip,g.knee,.55),w=m(g.knee,g.ank,.32);
    return tube([[g.hip[0],g.hip[1],r[0]],[q[0],q[1],r[0]*.84],[g.knee[0],g.knee[1],r[1]],[w[0],w[1],r[1]*.94],[g.ank[0],g.ank[1],r[2]],[g.foot[0],g.foot[1]+(L.k==="pad"?0:1),r[3]]],3);};
  const footPts=g=>{const L=g.L,f=L.f,c=cos(g.fa),q=sin(g.fa),r=L.r[3],x=g.foot[0],y=g.foot[1]-5,m=p=>[x+p[0]*c-p[1]*q,y+p[0]*q+p[1]*c,p[2]];
    return{m,o:(L.k==="pad"?[[-r*1.02,r*1.1],[-r*1.12,2],[-r*.8,0],[f-r*.6,0],[f-r*.25,4],[f-r*.55,r*.85],[r*.8,r*1.5]]:[[-r*1.1,r*1.1],[-r*1.2,1.5],[-r*.6,0],[f*.8,0],[f,2],[f*.93,r*.9],[f*.5,r*1.35],[r*.6,r*2.1]]).map(m)};};
  const FLUKE=[[-18,-4],[2,-15],[20,-29,1],[13,-9],[16,6],[36,28,1],[12,21],[-8,8]];
  const MOON=[[-16,-5],[0,-8],[14,-26],[36,-50,1],[29,-24],[21,0],[27,22],[32,44,1],[12,23],[0,8],[-16,5]],TOPPED=[[-18,-5],[2,-10],[24,-28],[54,-52,1],[46,-32,1],[38,-26],[22,-3],[24,10],[29,29,1],[10,18],[-2,7],[-18,5]];
  // a fin on a fish's back, with the spine that holds up its front
  const dorAt=(T,hip,d)=>{const[u,h,w,k]=d,p=T.mid[clamp(hip+u,1,T.mid.length-2)],f=(l,z,e)=>[p[0]+p[3]*(p[2]*.8+z)+l*p[4],p[1]+p[4]*(p[2]*.8+z)-l*p[3],e];
    return{f,fin:[f(w*.5,-4),f(w*.24,h*.56),f(-w*.2,h*.95),f(-w*.52,h,1),f(-w*.36,h*.5),f(-w*.66,h*.1,1),f(-w*.5,-4)],spine:k?horn(f(w*.5+5,-6),f(w*.5-3,-6),f(w*.5-k*.62,k*.92),k*.16):null};};
  const flukeAt=(T,s)=>{const e=T.mid[0],an=Math.atan2(-e[3],e[4])+PI,c=cos(an),q=sin(an);return(s.fluke===2?MOON:s.fluke===3?TOPPED:FLUKE).map(p=>[e[0]+p[0]*c-p[1]*q,e[1]+p[0]*q+p[1]*c,p[2]]);};
  // the turtle's shell rides on the spine: a dome from tail to neck; k draws it smaller, for its ridges
  const shellAt=(T,hip,k)=>{const a=hip-8,b=hip+15,o=[],q=[];for(let i=a;i<=b;i++){const u=(i-a)/(b-a),w=Math.pow(sin(PI*clamp(u,.02,.98)),.55);o.push(off(T,i,-.12+w*1.42*(k||1)));q.push(off(T,i,-.12-w*.16));}return{all:o.concat(q.slice().reverse()),top:o};};
  // the sail: a tall fan of spines from the back, with skin between them; its edge dips a little from spine to spine
  const sailAt=(T,s,hip)=>{const[h,a0,b0]=s.sail,a=Math.max(1,hip+a0),b=Math.min(T.mid.length-2,hip+b0),top=[],base=[];for(let i=a;i<=b;i++){const u=(i-a)/(b-a),p=T.mid[i],z=p[2]*.6+h*Math.pow(sin(PI*clamp(.04+u*.9,0,1)),.72)*((i-a)%2?.95:1),l=(u-.45)*16;top.push([p[0]+p[3]*z+l*p[4],p[1]+p[4]*z-l*p[3]]);base.push(off(T,i,.35));}return{top,base,all:top.concat(base.slice().reverse())};};
  const finTube=g=>tube([[g.hip[0],g.hip[1],g.L.r[0]],[g.knee[0],g.knee[1],g.L.r[1]],[g.ank[0],g.ank[1],g.L.r[2]],[g.foot[0],g.foot[1],g.L.r[3]]],4);
  // a wing: skin from the long finger back to the body; folded, a slim sail behind the arm
  const skinOf=g=>g.open?[[g.hip[0],g.hip[1],1],[g.knee[0],g.knee[1]],[g.ank[0],g.ank[1],1],[(g.ank[0]+g.tip[0])/2-4,(g.ank[1]+g.tip[1])/2+7*Math.sign(g.tip[1]-g.hip[1]||1)],[g.tip[0],g.tip[1],1],[(g.tip[0]+g.root[0])/2+12,(g.tip[1]+g.root[1])/2-4],[g.root[0],g.root[1],1]]
    :[[g.ank[0]+2,g.ank[1],1],[(g.ank[0]+g.tip[0])/2+5,(g.ank[1]+g.tip[1])/2+4],[g.tip[0],g.tip[1],1],[g.tip[0]*.45+g.ank[0]*.55-9,g.tip[1]*.45+g.ank[1]*.55-9]];
  function paintLeg(c,g,C,lw,far){
    if(g.L.k==="fin"){const T=finTube(g),b=poly(T.all()),col=far?C.far:C.main;if(far)inkOf(c,b,lw*2);else{inkOf(c,line(T.top.slice(3)),lw*2);inkOf(c,line(T.bot.slice(3)),lw*2);const e=T.mid[T.mid.length-1];both(c,oval(e[0],e[1],e[2],e[2]),col,lw*2);fillOf(c,oval(g.hip[0],g.hip[1],g.L.r[0],g.L.r[0]),col);}
      fillOf(c,b,col);if(!far&&!flat){fillOf(c,poly(strip(T,3,T.mid.length-1,-1,-.3,3)),C.shade);c.strokeStyle=C.mark;c.lineWidth=lw;for(let i=0;i<3;i++)c.stroke(line([off(T,7,-.5+i*.5),off(T,10,-.45+i*.45)]));}return;}
    if(g.tip){both(c,blob(skinOf(g)),far?mix(C.accent,INK,.28):C.accent,lw*2);if(!flat){c.strokeStyle=C.accent2;c.lineWidth=lw*1.1;if(g.open)[.35,.68].forEach(k=>c.stroke(line([[g.ank[0]+(g.tip[0]-g.ank[0])*k,g.ank[1]+(g.tip[1]-g.ank[1])*k],[g.root[0]+(g.hip[0]-g.root[0])*(1-k),g.root[1]+(g.hip[1]-g.root[1])*(1-k)]])));}
      if(g.open){const T=tube([[g.hip[0],g.hip[1],7],[g.knee[0],g.knee[1],5.4],[g.ank[0],g.ank[1],4.6],[g.tip[0],g.tip[1],1.6]],4);both(c,poly(T.all()),far?C.far:C.main,lw*2);return;}
      const F=tube([[g.ank[0],g.ank[1],4.4],[(g.ank[0]+g.tip[0])/2+3,(g.ank[1]+g.tip[1])/2+2,3.4],[g.tip[0],g.tip[1],1.3]],4);both(c,poly(F.all()),far?C.far:C.main,lw*2);}
    const T=legTube(g),F=footPts(g),body=poly(T.all()),ft=blob(F.o),col=far?C.far:C.main,L=g.L,r=L.r[3],f=L.f;
    if(far)inkOf(c,body,lw*2);else{inkOf(c,line(T.top.slice(5)),lw*2);inkOf(c,line(T.bot.slice(5)),lw*2);}
    inkOf(c,ft,lw*2);if(!far)fillOf(c,oval(g.hip[0],g.hip[1],L.r[0],L.r[0]),col);fillOf(c,body,col);fillOf(c,ft,col);
    if(!far&&!flat)fillOf(c,poly(strip(T,5,T.mid.length-1,-1,-.4,4)),C.shade);
    if(L.k==="pad"){if(!flat){const q=new Path2D();for(let i=0;i<3;i++)blob([[f-r*.45-i*r*.62,0,1],[f-r*.42-i*r*.62,r*.55],[f-r*.72-i*r*.62,r*.62],[f-r*.95-i*r*.62,0,1]].map(F.m),0,q);both(c,q,far?CREAM2:CREAM,lw*.9);if(L.long)longClaws(F,L).forEach(p=>both(c,blob(p),far?CREAM2:CREAM,lw*1.6));}}
    else{for(let i=0;i<2;i++)both(c,blob(horn([f*(.92-i*.36),r],[f*(.86-i*.36),0],[f*(1.24-i*.36),-.3],0).map(F.m)),far?CREAM2:CREAM,lw*1.1);
      if(L.sickle)both(c,blob(horn([f*.38,r*1.2],[f*.63,r*1.1],[f*.92,r*3.7],-3.6).map(F.m)),far?CREAM2:CREAM,lw*1.2);}
  }
  const longClaws=(F,L)=>[0,1,2].map(i=>horn([L.f*(.8-i*.32),9-i*.5],[L.f*(.72-i*.32),2],[L.f*(1.75-i*.36),.5],-5).map(F.m));
  const clawOf=(a,i)=>{const A=a.A,an=a.b-.75+i*.34;return A.c>20?spikeAt(a.wr[0]+cos(an+1.2)*(i-1)*3,a.wr[1]+sin(an+1.2)*(i-1)*3,an,A.c,4.6,-5):null;};
  function paintArm(c,a,C,lw,far,s){
    const A=a.A,T=tube([[a.j[0],a.j[1],A.r[0]],[a.el[0],a.el[1],A.r[1]],[a.wr[0],a.wr[1],A.r[2]]],4),col=far?C.far:C.main;
    if(s.wing)for(let i=0;i<6;i++){const k=i/5,x=a.wr[0]+(a.el[0]-a.wr[0])*k,y=a.wr[1]+(a.el[1]-a.wr[1])*k;both(c,blob(leaf(x,y,a.fold?PI+.1-k*.25:a.b-1.15-k*.95,A.b*(1.75-k*.55),A.b*.2)),i%2?col:(far?mix(C.accent,INK,.25):C.accent),lw*1.4);}
    for(let i=0;i<A.n;i++){const an=a.b-.55+i*.5;both(c,blob(clawOf(a,i)||spikeAt(a.wr[0]+cos(an)*A.r[2]*.4,a.wr[1]+sin(an)*A.r[2]*.4,an,A.c+A.r[2]*.6,A.r[2]*.72,-1)),far?CREAM2:CREAM,lw*1.6);}
    const p=poly(T.all()),h=oval(a.wr[0],a.wr[1],A.r[2]*.95,A.r[2]*.95);
    if(!far)fillOf(c,oval(a.j[0],a.j[1],A.r[0]*1.05,A.r[0]*1.05),col);
    if(far)inkOf(c,p,lw*2);else{inkOf(c,line(T.top.slice(2)),lw*2);inkOf(c,line(T.bot.slice(2)),lw*2);}
    inkOf(c,h,lw*2);fillOf(c,p,col);fillOf(c,h,col);
  }
  // plates, two rows: [spine place 0..1, height, width]
  const PLATES=[[.95,11,9],[.88,17,13],[.81,24,17],[.73,33,22],[.64,42,27],[.54,45,29],[.44,38,25],[.35,28,20],[.27,19,14],[.2,12,10]];
  const plateAt=(T,p,far)=>{const n=T.mid.length-1,u=(p[0]-(far?.04:0))*n,i=clamp(Math.floor(u),0,n-1),k=u-i,a=T.mid[i],b=T.mid[i+1],l=j=>a[j]+(b[j]-a[j])*k,nx=l(3),ny=l(4),r=l(2)*.86,x=l(0)+nx*r,y=l(1)+ny*r,h=p[1]+l(2)*.14,w=p[2]/2,f=(U,V,z)=>[x+ny*U+nx*V,y-nx*U+ny*V,z];
    return[f(-w*.7,-2),f(-w*1.05,h*.45),f(-w*.35,h*.86),f(-w*.1,h,1),f(w*.55,h*.8),f(w*1.0,h*.42),f(w*.65,-2)];};
  const thagAt=(T,far)=>[1,5].map(i0=>{const p=T.mid[i0+(far?2:0)],a=Math.atan2(p[4],p[3])+(far?.35:.85);return spikeAt(p[0]+p[3]*p[2]*.3,p[1]+p[4]*p[2]*.3,a,30,4.4,0);});
  const clubAt=T=>{const p=T.mid[0];return[[9,6],[2,15],[-12,17],[-19,9],[-27,8],[-31,0],[-27,-8],[-19,-9],[-12,-15],[2,-13],[9,-6]].map(q=>[p[0]+q[0],p[1]+q[1]]);};
  const scutes=(T,g)=>{const o=[],n=T.mid.length-1;for(let u=.16;u<.95;u+=.072){const p=T.mid[Math.round(u*n)],a=Math.atan2(p[4],p[3]),z=clamp(p[2]*.34,3.4,11)*(g||1);o.push(spikeAt(p[0]+p[3]*p[2]*.9,p[1]+p[4]*p[2]*.9,a+.35,z*1.35,z*.86,-.6));}return o;};
  const studs=(H,at,len,w)=>{const f=H.frill.map(at),z=at([-6,24]),o=[];for(let i=1;i<f.length-1;i++){const a=f[i],b=f[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,an=Math.atan2(my-z[1],mx-z[0]);o.push(spikeAt(mx-cos(an)*2.5,my-sin(an)*2.5,an,len,w,0));}return o;};
  function paintSkin(c,R,C,lw,pat,o){
    const s=R.s,H=s.h,n=(R.sp.length-1)*SUB,at=headAt(R),jt=headAt(R,1),e9=at([9,2]),T=tube(R.sp.concat([[e9[0],e9[1],R.sp[R.sp.length-1][2]*.55]])),body=poly(T.all()),hip=R.nt*SUB,m=a=>a.map(at),mj=a=>a.map(jt);
    T.mid.length=T.top.length=T.bot.length=n+1;c.lineJoin=c.lineCap="round";
    paintLeg(c,R.hf,C,lw,1);if(R.ff)paintLeg(c,R.ff,C,lw,1);if(R.af)paintArm(c,R.af,C,lw,1,s);
    if(s.thag)thagAt(T,1).forEach(p=>both(c,blob(p),CREAM2,lw*2));
    if(s.plates){PLATES.forEach(p=>both(c,blob(plateAt(T,p,1)),C.accent2,lw*2));PLATES.forEach(p=>{const q=plateAt(T,p,0);both(c,blob(q),C.accent,lw*2);
      if(!flat&&p[1]>14){c.strokeStyle=C.accent2;c.lineWidth=lw;const b=[(q[0][0]+q[6][0])/2,(q[0][1]+q[6][1])/2],t=q[3],g=k=>[b[0]+(t[0]-b[0])*k,b[1]+(t[1]-b[1])*k];c.stroke(line([g(.35),g(.8)]));}});}
    if(s.sail){const q=sailAt(T,s,hip);both(c,poly(q.all),C.accent,lw*2);if(!flat){const N=q.top.length,m=(i,k)=>[q.base[i][0]+(q.top[i][0]-q.base[i][0])*k,q.base[i][1]+(q.top[i][1]-q.base[i][1])*k];fillOf(c,poly(q.top.map((p,i)=>m(i,.62)).concat(q.base.slice().reverse())),mix(C.accent,C.main,.45));c.strokeStyle=C.accent2;c.lineWidth=lw*1.4;for(let i=1;i<N-1;i+=2)c.stroke(line([m(i,.1),m(i,.5),m(i,.95)]));}}
    if(s.frond){const e=T.mid[0],an=Math.atan2(-e[3],e[4])+PI,k=s.frond,N=k==="tuft"?4:7;
      for(let i=0;i<N;i++){const u=i/(N-1),lg=k==="long",q=lg?T.mid[Math.round(u*7)]:e,A2=lg?an+(i?(i%2?1:-1)*(.2+u*.12):0):an+(u-.5)*(k==="fan"?1.5:.9),len=lg?31-u*5:k==="fan"?38-Math.abs(u-.5)*12:24;
        both(c,blob(leaf(q[0],q[1],A2,len,k==="fan"?7:4.8)),i%2?C.main:C.accent,lw*2);}}
    if(s.armour)scutes(T).forEach(p=>both(c,blob(p),C.accent2,lw*2));if(s.fluke)both(c,blob(flukeAt(T,s)),C.main,lw*2);
    if(s.dor)s.dor.forEach(d=>{const q=dorAt(T,hip,d);both(c,blob(q.fin),C.main,lw*2);if(!flat){c.strokeStyle=C.mark;c.lineWidth=lw;[.12,-.08,-.26].forEach(k=>c.stroke(line([q.f(d[2]*k,d[1]*.2),q.f(d[2]*(k-.2),d[1]*.62)])));}if(q.spine)both(c,blob(q.spine),CREAM,lw*1.8);});
    if(s.club){both(c,blob(clubAt(T)),C.accent2,lw*2);if(!flat){const p=T.mid[0];fillOf(c,oval(p[0]-9,p[1]+9,7,3.4,.2),"rgba(255,255,255,.22)");c.strokeStyle=INK;c.lineWidth=lw;c.stroke(line([[p[0]-20,p[1]+7],[p[0]-15,p[1]],[p[0]-20,p[1]-7]]));}}
    // one silhouette: ink it all, then fill it all
    const tufts=s.feather||s.fur?tuftPath(T,hip,n,s.fur):null,head=blob(m(H.up)),jaw=blob(mj(H.jaw));
    if(H.tusk){const f=headTube(R,H.tusk.map(p=>[p[0]+7,p[1]+3,p[2]]));both(c,poly(f.all()),CREAM2,lw*2);}
    if(H.ears)both(c,blob(roundEar(H,p=>at([p[0]+9,p[1]+1]))),C.far,lw*2);if(H.fangs)both(c,blob(hornAt(at,H.fangs.slice(0,3).map(p=>[p[0]+5,p[1]+1]).concat(H.fangs[3]))),CREAM2,lw*1.6);
    if(!H.frill){if(H.crest)both(c,blob(m(H.crest)),C.accent,lw*2);if(H.knobs)H.knobs.slice(0,2).forEach(k=>{const w=at(k);both(c,oval(w[0],w[1],k[2],k[2]),CREAM,lw*2);});inkOf(c,head,lw*2);inkOf(c,jaw,lw*2);}if(tufts)inkOf(c,tufts,lw*2);inkOf(c,body,lw*2);if(tufts)fillOf(c,tufts,C.main);fillOf(c,body,C.main);
    if(!flat){
      fillOf(c,poly(strip(T,2,n,-1,-.34)),C.belly);
      pattern(c,T,C,pat,n);
      fillOf(c,poly(strip(T,hip-6,n-(s.nk<s.fwd.length-2?6:2),-1,-.7,5)),C.shade);
      fillOf(c,poly(strip(T,Math.max(1,hip-10),n-3,.84,.56,6)),C.hi);
      if(s.armour)armour(c,T,C,lw,hip,n);
      if(s.mail)mailOn(c,T,C,lw,hip+s.mail,n);
      if(s.gill){c.strokeStyle=C.dark;c.lineWidth=lw*1.5;for(let i=0;i<s.gill;i++)c.stroke(line([off(T,n-2-i,.3),off(T,n-3-i,-.05),off(T,n-2-i,-.42)]));}
    }
    if(s.shell){const q=shellAt(T,hip);both(c,poly(q.all),C.accent2,lw*2);if(!flat){fillOf(c,poly(shellAt(T,hip,.9).all),C.accent);c.strokeStyle=C.accent2;c.lineWidth=lw*1.5;[.72,.5,.28].forEach(k=>c.stroke(line(shellAt(T,hip,k).top.slice(2,-2))));}}
    if(H.farhorn)both(c,blob(hornAt(at,H.farhorn)),CREAM2,lw*2);
    if(H.frill){if(H.studs)studs(H,at,9,6).forEach(p=>both(c,blob(p),CREAM,lw*2));if(H.spikes)H.spikes.forEach(h=>both(c,blob(hornAt(at,h)),CREAM,lw*2));
      both(c,blob(m(H.frill)),C.main,lw*2);if(!flat){const z=H.frill.reduce((q,p)=>[q[0]+p[0]/H.frill.length,q[1]+p[1]/H.frill.length],[0,0]);fillOf(c,blob(m(H.frill.map(p=>[z[0]+(p[0]-z[0])*.74,z[1]+(p[1]-z[1])*.74]))),mix(C.accent,C.main,.25));}}
    if(R.head.jaw>.05){const a=at(H.up[H.lip[0]]),tp=H.jaw[tipOf(H)],b=jt(tp),z=at(H.jp);fillOf(c,blob([[a[0],a[1],1],[(a[0]+b[0])*.4+z[0]*.2,(a[1]+b[1])*.4+z[1]*.2],[b[0],b[1],1],jt([H.jp[0]+8,H.jp[1]-4]),[z[0],z[1]],at([H.jp[0]+8,H.jp[1]+4])]),"#8E2F35");
      if(!flat)fillOf(c,blob(mj([[H.jp[0]+8,H.jp[1]-3],[(H.jp[0]+tp[0])*.55,tp[1]+4],[tp[0]-7,tp[1]+1],[H.jp[0]+10,H.jp[1]-7]])),"#E8808A");}
    if(H.frill)inkOf(c,head,lw*2);
    if(H.teeth&&R.head.jaw>.12)teeth(c,H,jt,lw,-1);if(H.blades&&R.head.jaw>.05)both(c,blob(mj(H.blades.lo)),CREAM,lw*1.7);
    if(H.frill)inkOf(c,jaw,lw*2);if(R.head.jaw<=.05)fillOf(c,blob(m(H.up.slice(H.lip[0],H.lip[1]+1).concat([[H.jp[0],H.jp[1]-5],[(H.jp[0]+H.up[H.lip[0]][0])/2,H.jp[1]-7]]))),C.belly);fillOf(c,jaw,s.mail?C.mail2:C.belly);fillOf(c,head,s.mail?C.mail:C.main);
    if(H.blades){both(c,blob(m(H.blades.up)),CREAM,lw*1.7);inkOf(c,line(m(H.up.slice(4,6).concat([H.up[6]]))),lw*2);fillOf(c,blob(m(H.up.slice(0,H.up.length))),C.mail);}
    if(H.seams&&!flat){c.strokeStyle=C.dark;c.lineWidth=lw*1.3;H.seams.forEach(q=>c.stroke(line(m(q))));}
    if(!flat){
      if(H.dome){fillOf(c,blob(m(H.dome)),C.accent);c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=lw*1.6;c.stroke(line(m([[3,28],[11,30],[18,27]])));}
      if(H.knobs)H.knobs.slice(2).forEach(k=>{const w=at(k);both(c,oval(w[0],w[1],k[2]*.8,k[2]*.8),CREAM,lw*1.4);});if(H.beak)fillOf(c,blob(m(H.beak)),mix(CREAM,C.accent2,.35));
      if(H.teeth)teeth(c,H,at,lw,1);
      {const e=H.up[H.lip[1]],z=H.eye[2]*.5,k=at([e[0]-z*1.6,e[1]+z*2.4]);if(!s.armour)fillOf(c,oval(k[0],k[1],z*1.7*(H.z||1),z*1.2*(H.z||1),R.head.a),C.cheek);if(R.head.jaw>.05)inkOf(c,line(mj(H.jaw.slice(1,tipOf(H)+1))),lw*1.25);inkOf(c,line(m(H.up.slice(H.lip[0],H.lip[1]+1).concat([[e[0]-z*.8,e[1]+z*.5],[e[0]-z*.9,e[1]+z*1.3]]))),lw*1.4);}
      const no=at(H.nos);if(!H.trunk)fillOf(c,H.snub?oval(no[0],no[1],4.6*(H.z||1),3.4*(H.z||1),R.head.a-.4):oval(no[0],no[1],1.9,1.2,R.head.a+.5),INK);
    }
    if(H.browhorn)both(c,blob(hornAt(at,H.browhorn)),C.accent,lw*1.6);
    if(H.horns)H.horns.forEach(h=>both(c,blob(hornAt(at,h)),CREAM,lw*2));
    if(H.ears){both(c,blob(roundEar(H,at)),C.main,lw*2);fillOf(c,oval(...at([(H.ears[0][0]+H.ears[1][0])/2+1,(H.ears[0][1]+H.ears[1][1])/2-3]).slice(0,2),(H.ears[1][0]-H.ears[0][0])*.62,4.5,R.head.a+.4),C.main);if(!flat)fillOf(c,blob(roundEar(H,at,.62)),C.cheek);}
    if(H.fangs)both(c,blob(hornAt(at,H.fangs)),"#FFFBEE",lw*1.8);if(H.whisk&&!flat){c.strokeStyle=INK;c.lineWidth=lw*.7;[[1,3],[-2,0],[-5,-3]].forEach(w=>c.stroke(line(m([[27,w[0]],[17,w[0]+w[1]*.4],[7,w[0]+w[1]*1.6]]))));}
    if(H.trunk){const q=headTube(R,H.trunk,1),b=poly(q.all()),e=q.mid[q.mid.length-1];inkOf(c,line(q.top.slice(5)),lw*2);inkOf(c,line(q.bot.slice(3)),lw*2);both(c,oval(e[0],e[1],e[2],e[2]),C.main,lw*2);fillOf(c,b,C.main);
      if(!flat){fillOf(c,poly(strip(q,3,q.mid.length-1,-1,-.35,3)),C.shade);c.strokeStyle=C.mark;c.lineWidth=lw;for(let i=6;i<q.mid.length-3;i+=3)c.stroke(line([off(q,i,.95),off(q,i,.2)]));}}
    if(H.tusk){const q=headTube(R,H.tusk);both(c,poly(q.all()),"#FFFBEE",lw*2);if(!flat)fillOf(c,poly(strip(q,1,q.mid.length-2,-1,-.35,3)),C.shade);}
    if(H.flap)both(c,blob(m(H.flap)),flat||mix(C.main,C.dark,.22),lw*1.8);
    if(!flat)eye(c,R,at,lw,o);
    if(s.thag)thagAt(T,0).forEach(p=>both(c,blob(p),CREAM,lw*2));
    if(R.fn)paintLeg(c,R.fn,C,lw,0);paintLeg(c,R.hn,C,lw,0);if(R.an)paintArm(c,R.an,C,lw,0,s);
  }
  function tuftPath(T,hip,n,fur){const c=new Path2D();for(let i=fur?2:3;i<n-1;i+=2){const p=T.mid[i],z0=clamp(p[2]*.4,3.4,10)*(fur||1),tx=-p[4],ty=p[3];
      [1,-1].forEach(sd=>{const z=fur&&sd>0?z0/fur*.7:z0;if(sd<0&&i>hip+(fur?20:12))return;const a=off(T,i,.9*sd),b=off(T,Math.min(n,i+2),.9*sd);line([a,[a[0]+p[3]*sd*z*.6+tx*z*.9,a[1]+p[4]*sd*z*.6+ty*z*.9],b],c);c.closePath();});}return c;}
  const lipY=(H,x)=>{const u=H.up;for(let i=H.lip[0];i<H.lip[1];i++){const a=u[i],b=u[i+1];if(x<=a[0]&&x>=b[0])return a[1]+(b[1]-a[1])*(a[0]-x)/(a[0]-b[0]);}return u[H.lip[0]][1];};
  const teethPts=(H,f,sd,k)=>{const q=H.teeth,o=[];for(let i=0;i<q[3];i++){const u=(i+.5)/q[3],x=q[0]+(q[1]-q[0])*u,w=(q[1]-q[0])/q[3]*.43,y=sd>0?lipY(H,x):q[2],z=q[4]*(sd>0?1:.7)*(i%2?.8:1)*(k||1);o.push([[x-w,y+1.5,1],[x+w,y+1.5,1],[x+w*.2,sd>0?y-z:y+z+1,1]].map(f));}return o;};
  function teeth(c,H,f,lw,sd){const p=new Path2D();teethPts(H,f,sd).forEach(q=>blob(q,0,p));inkOf(c,p,lw*.8);fillOf(c,p,"#FFFBEE");}
  function eye(c,R,at,lw,o){
    const H=R.s.h,e=H.eye,r=e[2]*1.1,rz=r*(H.z||1),w=at(e),a=R.head.a;let k=R.P.eye;if(o.mood==="sleepy"&&k===1)k=.45;
    c.strokeStyle=INK;c.lineWidth=lw*1.5;
    if(k===2||k===0){const d=k===2?1:-1;c.stroke(line([[e[0]-r*.95,e[1]-r*.2*d],[e[0]-r*.4,e[1]+r*.62*d],[e[0]+r*.4,e[1]+r*.62*d],[e[0]+r*.95,e[1]-r*.2*d]].map(at)));return;}
    if(k===3){c.stroke(line([[e[0]-r*.7,e[1]+r*.7],[e[0]+r*.6,e[1]],[e[0]+r*.6,e[1]],[e[0]-r*.7,e[1]-r*.7]].map(at)));return;}
    both(c,oval(w[0],w[1],rz,Math.max(.6,rz*k),a),"#FFFDF4",lw*1.7);
    if(k>.3){const p=at([e[0]+r*.24,e[1]-r*.04]);fillOf(c,oval(p[0],p[1],rz*.62,rz*.7*Math.min(1,k),a),"#2A2018");const g=at([e[0]+r*.42,e[1]+r*.3]);fillOf(c,oval(g[0],g[1],rz*.25,rz*.25*k),"#FFFFFF");}
    if(H.brow){c.strokeStyle=INK;c.lineWidth=lw*1.8;c.stroke(line([[e[0]-r*.9,e[1]+r*1.5],[e[0]+r*.2,e[1]+r*1.75],[e[0]+r*1.2,e[1]+r*1.15]].map(at)));}
  }
  function pattern(c,T,C,p,n){
    if(!p)return;const q=new Path2D();
    if(p===1)for(let i=2;i<n-3;i+=2){const w=T.mid[i][2],d=clamp(1-w*.035,-.15,.6)+(i%4?.2:0);poly([off(T,i,.98),off(T,i+1,1),off(T,i+1,(1+d)/2),off(T,i,d),off(T,i,(1+d)/2)],q);}
    else if(p===2)for(let i=3,j=0;i<n-3;i+=2,j++){const w=T.mid[i][2],u=off(T,i,[.62,.12,.42][j%3]);oval(u[0],u[1],clamp(w*.17,1,5.4),clamp(w*.15,1,4.6),0,q);if(w>20){const v=off(T,i+1,[.0,.68,-.12][j%3]);oval(v[0],v[1],w*.1,w*.1,0,q);}}
    else for(let i=2;i<n-3;i+=4)poly([off(T,i,1),off(T,i+1,1),off(T,i+2,1),off(T,i+2,.3),off(T,i+2,-.3),off(T,i+1,-.36),off(T,i,-.3),off(T,i,.3)],q);
    fillOf(c,q,C.mark);
  }
  // a fish's coat of plates, over the shoulders
  function mailOn(c,T,C,lw,a,n){const m=Math.round((a+n)/2)+1;fillOf(c,poly([off(T,a+1,1)].concat(T.top.slice(a+2,n+1),T.bot.slice(a+4,n+1).reverse(),[off(T,a+3,-1),off(T,a+1,-.55),off(T,a-2,0),off(T,a,.6)])),C.mail);fillOf(c,poly(strip(T,a+3,n,-1,-.45,3)),C.mail2);
    c.strokeStyle=C.dark;c.lineWidth=lw*1.3;c.stroke(line([off(T,a+1,1),off(T,a,.6),off(T,a-2,0),off(T,a+1,-.55),off(T,a+3,-1)]));c.stroke(line([off(T,a-1,.18),off(T,m-2,.3),off(T,n-2,.12)]));c.stroke(line([off(T,m,.98),off(T,m-1,.3),off(T,m+1,-.4),off(T,m,-.98)]));c.stroke(line([off(T,n-1,.98),off(T,n-3,.2),off(T,n-2,-.4),off(T,n-1,-.98)]));}
  function armour(c,T,C,lw,hip,n){
    fillOf(c,poly(strip(T,hip-8,n-3,.99,.02)),C.mark);
    const a=new Path2D(),b=new Path2D();// one path each: many small bumps, two strokes
    for(let i=hip-8;i<n-3;i+=2)for(let j=0;j<2;j++){const w=T.mid[i+j][2],u=off(T,i+j,j?.56:.2);if(w>14)oval(u[0],u[1],w*.13,w*.11,0,a);}
    for(let i=hip-6;i<n-2;i+=3){const u=off(T,i,-.05),z=clamp(T.mid[i][2]*.4,5,13);blob(spikeAt(u[0],u[1],-PI/2-.75,z*1.25,z*.5,1),0,b);}
    both(c,a,CREAM2,lw*1.2);both(c,b,CREAM,lw*1.6);
  }

  /* ---------- bones: a list of {w word, own the word of his five it goes with, p points, k "hole"|"line"|"tooth", far} on the same joints ---------- */
  // where a part goes when his five bones have no word for it. "*" = always there: no Therizinosaurus neck or skull has ever
  // been found, so those are never a bone to dig up, just part of the frame.
  const HOME={fin:["tail"],gill:["jaw"],rib:["tail","plate"],sail:["rib"],flipper:["rib"],wing:["rib"],shell:["rib"],foot:["leg"],hip:["leg"],neck:["rib"],arm:["rib"],tail:["hip","rib"],jaw:["skull"],horn:["skull"],tusk:["skull"],fang:["skull"],beak:["skull"],crest:["skull"],skull:["rib"],claw:["arm"],plate:["rib"],spike:["tail","rib"],club:["tail","rib"]};
  const wordsOf=id=>{try{return WCV.dinos.list.find(d=>d.id===id).bones;}catch(e){return["leg","rib","skull"];}};
  const ownOf=(id,W,w)=>{let g=0;while(W.indexOf(w)<0&&g++<5){if(id==="theri"&&(w==="neck"||w==="skull"))return"*";const h=HOME[w]||["rib"];w=h.find(x=>W.indexOf(x)>=0)||h[h.length-1];}return w;};
  // a limb bone: a shaft with a knob at each end
  const shaft=(a,b,r)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy)||1,u=[dx/L,dy/L],f=(k,v)=>[a[0]+u[0]*k-u[1]*v,a[1]+u[1]*k+u[0]*v],e=Math.min(r*1.5,L*.3);
    return[f(-r*.5,0),f(-r*.55,r*1.05),f(e*.55,r*1.15),f(e*1.3,r*.62),f(L-e*1.3,r*.6),f(L-e*.5,r*1.1),f(L+r*.45,r),f(L+r*.4,0),f(L+r*.45,-r),f(L-e*.5,-r*1.1),f(L-e*1.3,-r*.6),f(e*1.3,-r*.62),f(e*.55,-r*1.15),f(-r*.55,-r*1.05)];};
  function bonesOf(R){
    const s=R.s,H=s.h,T=tube(R.sp),n=T.mid.length-1,hip=R.nt*SUB,B=[],at=headAt(R),jt=headAt(R,1),neck0=hip+(s.nk-1)*SUB+2,W=wordsOf(R.id),own={};
    const add=(w,p,k,far)=>B.push({w,p,k:k||"",far:far?1:0,own:own[w]||(own[w]=ownOf(R.id,W,w))});
    const fan=(w,b,t,r,far,n)=>{for(let i=0;i<n;i++){const u=(i+.5)/n,p=b(u),q=t(u),f=k=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,x=-(q[1]-p[1])/L*r,y=(q[0]-p[0])/L*r;[[0,.46,1.15],[.53,1,.8]].forEach(z=>{const a=f(z[0]),b=f(z[1]),g=z[2];add(w,[[a[0]+x*g,a[1]+y*g],[b[0]+x*g*.7,b[1]+y*g*.7],[b[0]-x*g*.7,b[1]-y*g*.7],[a[0]-x*g,a[1]-y*g]],"",far);});}};
    const legB=(g,far)=>{if(g.L.k==="fin"){const T=finTube(g),z=g.L.r[2]/10,at2=(i,k)=>off(T,i,k);
        if(s.fish){[-.5,0,.5].forEach(k=>add("fin",shaft(at2(1,k),at2(4,k),2.6*z),"",far));fan("fin",u=>at2(5,(u*2-1)*.8),u=>at2(11,(u*2-1)*.86),1.7*z,far,6);return;}add("flipper",shaft(g.hip,g.knee,3.6*z),"",far);[-.42,.42].forEach(k=>add("flipper",shaft(at2(5,k),at2(7,k),2.3*z),"",far));
        [-.72,-.24,.24,.72].forEach((k,i)=>{[[8,9],[9,10],[10,11]].forEach(q=>add("flipper",shaft(at2(q[0],k),at2(q[1],k),1.8*z),"",far));});return;}
      if(g.tip){const h=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];add("wing",shaft(g.hip,g.knee,2.8),"",far);add("wing",shaft(g.knee,g.ank,2.5),"",far);[[0,.36,2.3],[.38,.7,1.9],[.72,1,1.5]].forEach(q=>add("wing",shaft(h(g.ank,g.tip,q[0]),h(g.ank,g.tip,q[1]),q[2]),"",far));
        for(let i=0;i<3;i++)add("wing",g.open?spikeAt(g.ank[0]+i*3,g.ank[1],.5-i*.4,10,1.8,-1):shaft([g.ank[0]+i,g.ank[1]-1],[g.foot[0]+3+i*4,2],1.2),"",far);return;}
      const r=g.L.r,pad=g.L.k==="pad",k=pad?1:.9,F=footPts(g),f=g.L.f,q=g.L.r[3],t0=[g.foot[0],g.foot[1]-1];
      add("leg",shaft(g.hip,g.knee,clamp(r[0]*.24*k,2.6,6)),"",far);add("leg",shaft(g.knee,g.ank,clamp(r[1]*.32*k,2,4.6)),"",far);
      add("foot",shaft(g.ank,t0,clamp(r[2]*.36,1.6,3.6)),"",far);
      for(let i=0;i<3;i++){add("foot",shaft([t0[0]+1-i,t0[1]-.5],F.m([f*(.86-i*.27)-(pad?2:0),2.4]),1.7),"",far);if(i<2)add("foot",horn(F.m([f*(.84-i*.27),4.4]),F.m([f*(.84-i*.27),.4]),F.m([f*(1.16-i*.27),0]),0),"",far);}
      if(g.L.long)longClaws(F,g.L).forEach(p=>add("claw",p,"",far));if(g.L.sickle)add("claw",horn(F.m([f*.38,q*1.2]),F.m([f*.63,q*1.1]),F.m([f*.92,q*3.8]),-3.6),"",far);};
    const armB=(a,far)=>{const A=a.A;add("arm",shaft(a.j,a.el,A.r[0]*.42),"",far);add("arm",shaft(a.el,a.wr,A.r[1]*.42),"",far);
      for(let i=0;i<A.n;i++){const an=a.b-.55+i*.5,u=[a.wr[0]+cos(an)*A.r[2]*1.5,a.wr[1]+sin(an)*A.r[2]*1.5],q=clawOf(a,i);if(q)add("claw",q,"",far);else{add("arm",shaft(a.wr,u,A.r[2]*.34),"",far);add("claw",spikeAt(u[0],u[1],an,A.c*1.1,A.r[2]*.55,-1),"",far);}}};
    legB(R.hf,1);if(R.ff)legB(R.ff,1);if(R.af)armB(R.af,1);
    if(s.thag)thagAt(T,1).forEach(p=>add("spike",p,"",1));
    if(s.plates){PLATES.forEach(p=>add("plate",plateAt(T,p,1),"",1));PLATES.forEach(p=>add("plate",plateAt(T,p,0)));}
    if(s.shell){const q=shellAt(T,hip,.94);add("shell",q.all);const m=q.top.length;for(let i=2;i<m-4;i+=4){const j=Math.min(m-3,i+3),lo=k=>off(T,hip-8+k,.02),f=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];add("shell",[f(q.top[i],lo(i),.16),f(q.top[j],lo(j),.16),f(q.top[j],lo(j),.92),f(q.top[i],lo(i),.92)],"hole");}}
    if(s.fish){const q=flukeAt(T,s),e=T.mid[1],m=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],in_=(p,k)=>m(e,p,k),moon=s.fluke===2,tp=q[3],bt=q[moon?7:8],md=q[moon?5:6];
      fan("tail",u=>in_(m(md,tp,u*.6),.25),u=>in_(m(md,tp,.15+u*.85),.9),1.6,0,5);fan("tail",u=>in_(m(md,bt,u*.6),.25),u=>in_(m(md,bt,.2+u*.8),.88),1.6,0,4);
      if(s.mail){const a=hip+s.mail-1,w=(n-3-a)/2;[0,1].forEach(j=>[[.95,.32],[.24,-.3],[-.38,-.95]].forEach(k=>{const i0=Math.round(a+j*w)+1,i1=Math.round(a+(j+1)*w)-1;add("plate",strip(T,i0,i1,k[0],k[1]).map(p=>[p[0],p[1]]));}));}
      if(s.gill)for(let i=0;i<s.gill;i++)add("gill",[off(T,n-1-i,.5),off(T,n-2.5-i|0,0),off(T,n-1-i,-.62),off(T,n-1-i,-.5),off(T,n-2-i,0)].map(p=>[p[0]+(i%2?.6:0),p[1]]));}
    if(s.dor)s.dor.forEach(d=>{const q=dorAt(T,hip,d);if(q.spine)add("spike",q.spine);fan("fin",u=>q.f(d[2]*(.38-u*.8),1),u=>q.f(d[2]*(.18-u*.62),d[1]*(.62+.26*Math.sin(u*PI*.9))),1.5,0,5);});
    if(s.sail){const q=sailAt(T,s,hip);for(let i=0;i<q.top.length;i+=2)add("sail",shaft(q.base[i],[q.base[i][0]+(q.top[i][0]-q.base[i][0])*.97,q.base[i][1]+(q.top[i][1]-q.base[i][1])*.97],1.7));}
    // the spine: a block and a fin for each vertebra
    const vert=(w,i0,i1,step,sc,kk)=>{for(let i=i0;i<i1;i+=step){const j=Math.min(n,i+step),a=off(T,i,kk),b=off(T,j,kk),p=T.mid[i],r=clamp(p[2]*sc,1.1,5.2),fx=(a[0]+b[0])/2,fy=(a[1]+b[1])/2,g=.12,q=[a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g],z=[b[0]-(b[0]-a[0])*g,b[1]-(b[1]-a[1])*g],h=Math.min(r*2.4,p[2]*.8);
        add(w,[[q[0]+p[3]*r,q[1]+p[4]*r],[fx+p[3]*h-p[4]*r*.6,fy+p[4]*h+p[3]*r*.6],[fx+p[3]*h+p[4]*r*.3,fy+p[4]*h-p[3]*r*.3],[z[0]+p[3]*r,z[1]+p[4]*r],[z[0]-p[3]*r,z[1]-p[4]*r],[fx-p[3]*r*.7,fy-p[4]*r*.7],[q[0]-p[3]*r,q[1]-p[4]*r]]);}};
    vert("tail",1,s.fish?hip:hip-1,2,.3,.12);if(s.fish)vert("rib",s.fish&&hip%2?hip:hip+1,s.mail?hip+s.mail:n-2,2,.17,.1);else vert("rib",hip+1,neck0,2,.17,.62);if(!s.fish)vert("neck",neck0,n,s.fwd.length>5?3:2,.34,.2);
    // ribs hang from the back and curl forward
    if(!s.fish)for(let i=hip+3;i<=neck0-1;i+=2){const a=off(T,i,.56),p=T.mid[i],tp=(i>=neck0-2||i===hip+3)?.78:1,d=p[2]*1.32*tp,w=clamp(p[2]*.075,1.5,2.8),nx=p[3]*.45,ny=p[4]*.45+.55,f=(k,v)=>[a[0]-nx*d*k+v,a[1]-ny*d*k];add("rib",[f(0,-w),f(.3,-w*3.2),f(.65,-w*2.8),f(1,w*.8),f(1,w*2.4),f(.66,-w*.6),f(.3,-w),f(0,w)]);}
    if(!s.fish){const p=R.hn.hip,r=s.hip[2]*.42,y=off(T,hip,.45);add("hip",[[y[0]-r*1.25,y[1]-1],[y[0]-r*.4,y[1]+r*.42],[y[0]+r*.8,y[1]+r*.4],[y[0]+r*1.4,y[1]-r*.2],[p[0]+r*.62,p[1]+r*.1],[p[0]+r*.9,p[1]-r],[p[0]+r*.35,p[1]-r*.95],[p[0]+r*.02,p[1]-r*.25],[p[0]-r*.7,p[1]-r],[p[0]-r*1.2,p[1]-r*.75],[p[0]-r*.5,p[1]+r*.2]]);add("hip",ring(p[0],p[1],r*.24),"hole");}
    if(s.club){add("club",clubAt(T));const p=T.mid[0];add("club",[[p[0]-4,p[1]+13],[p[0]-9,p[1]],[p[0]-4,p[1]-12]],"line");}
    if(s.armour){scutes(T,1.35).forEach(p=>add("plate",p));for(let i=hip-6;i<n-4;i+=3)for(let j=0;j<2;j++){const w=T.mid[i+j][2],u=off(T,i+j,j?.6:.28);add("plate",ring(u[0],u[1],w*.17,w*.13));}}
    if(s.thag)thagAt(T,0).forEach(p=>add("spike",p));
    // the skull is the head itself, drawn in a little, with its windows
    const zc=H.up.reduce((q,p)=>[q[0]+p[0]/H.up.length,q[1]+p[1]/H.up.length],[0,0]),inn=(p,k)=>[zc[0]+(p[0]-zc[0])*k,zc[1]+(p[1]-zc[1])*k,p[2]],e=H.eye;
    if(H.farhorn)add("horn",hornAt(at,H.farhorn),"",1);if(H.tusk)add("tusk",headTube(R,H.tusk.map(p=>[p[0]+7,p[1]+3,p[2]])).all(),"",1);
    if(H.frill){if(H.studs)studs(H,at,7,5.4).forEach(p=>add("skull",p));if(H.spikes)H.spikes.forEach(h=>add("spike",hornAt(at,h)));
      add(H.boom?"horn":"skull",H.frill.map(p=>at([p[0]*.95,(H.boom?8:20)+(p[1]-(H.boom?8:20))*.95])));H.fholes.forEach(q=>{const w=at(q);add("skull",ring(w[0],w[1],q[2],q[3],q[4]+R.head.a),"hole");});}
    if(H.crest)add("crest",H.crest.map(p=>at(inn(p,.95))));
    add("jaw",H.jaw.map(p=>jt([p[0]*.97,p[1]*.94])));
    if(H.blades)add("jaw",H.blades.lo.map(jt));if(H.seams)H.seams.forEach(q=>B.seams=(B.seams||[]).concat([q]));
    if(H.teeth)teethPts(H,jt,-1,1.15).forEach(p=>add("jaw",p,"tooth"));
    if(H.beak){const i=tipOf(H),p=H.jaw[i],q=H.jaw[i+1];add("beak",[[p[0]-13,p[1]+1],[p[0]+.5,p[1]+1.5,1],[p[0]-4,(p[1]+q[1])/2-1],[p[0]-13,q[1]+1]].map(jt));}
    if(H.teeth)teethPts(H,at,1,1.15).forEach(p=>add("skull",p,"tooth"));
    if(H.knobs)H.knobs.forEach(k=>{const w=at(k);add("skull",ring(w[0],w[1],k[2]*.9));});
    add("skull",H.up.map(p=>at(inn(p,.95))));
    if(H.blades)add("fang",H.blades.up.map(at));if(B.seams)B.seams.forEach(q=>add("skull",q.map(p=>at(inn(p,.93))),"line"));
    if(H.beak)add("beak",H.beak.map(p=>at(inn(p,.97))));
    if(H.dome)add("skull",[[-9,12],[2,15],[16,15],[26,19]].map(at),"line");
    if(H.browhorn)add("skull",hornAt(at,H.browhorn));
    H.holes.concat([[e[0],e[1],e[2]*.92,e[2]*.92]]).forEach(q=>{const w=at(inn(q,.95)),hz=H.z||1;add("skull",ring(w[0],w[1],q[2]*hz,q[3]*hz,R.head.a),"hole");});
    if(H.horns)H.horns.forEach(h=>add("horn",hornAt(at,h)));if(H.fangs)add("fang",hornAt(at,H.fangs));if(H.tusk)add("tusk",headTube(R,H.tusk).all());
    if(R.fn){const k=B.length;legB(R.fn,0);if(s.fish)B.slice(k).forEach(b=>b.top=1);}legB(R.hn,0);if(R.an)armB(R.an,0);
    return B;
  }
  function paintBone(c,b,lw,ghost){
    const p=blob(b.p,b.k==="line");
    if(ghost){if(b.k||b.far)return;c.fillStyle="rgba(255,248,225,.16)";c.fill(p);c.strokeStyle="rgba(255,248,225,.85)";c.lineWidth=lw*.9;c.stroke(p);return;}
    if(b.k==="hole"){fillOf(c,p,INK);return;}if(b.k==="line"){c.strokeStyle="rgba(59,48,36,.55)";c.lineWidth=lw;c.stroke(p);return;}
    inkOf(c,p,lw*(b.k==="tooth"?1:1.8));fillOf(c,p,b.k==="tooth"?"#FFFBEE":b.far?CREAM2:CREAM);
  }

  /* ---------- the public side ---------- */
  const known=id=>S[id]?id:"trex";
  const cc={},cols=(paint,id)=>{const p=Object.assign({},S[id].paint,paint||{}),N=COLORS.length,i=((p.c|0)%N+N)%N;return cc[i]||(cc[i]=(()=>{const q=COLORS[i];return Object.assign({far:mix(q.main,q.dark,.62),mark:mix(q.main,q.dark,.62),accent2:mix(q.accent,q.dark,.45),cheek:mix(q.main,"#FFD9C2",.36),mail:mix(q.main,"#F3E3C0",.42),mail2:mix(q.main,"#FBF0D6",.66),shade:"rgba(70,40,20,.13)",hi:"rgba(255,255,255,.2)"},q);})());};
  // his idle box in units: every species is scaled so this is h tall, centred on x
  const box=id=>once("box"+id,()=>{const sm=M,sb=BB,sf=flat,no={};["stroke","fill"].forEach(k=>no[k]=()=>{});M={x:0,y:0,s:1,d:1};BB=[1e9,1e9,-1e9,-1e9];flat="#000";let b;
    try{paintSkin(no,rig(id,"idle",0),cols(null,id),2,0,{});b=BB;}finally{flat=sf;M=sm;BB=sb;}return{x0:b[0],x1:b[2],h:-b[1],w:b[2]-b[0]};});
  const setM=(id,o)=>{const b=box(id),k=(o.h||100)/b.h,d=o.dir<0?-1:1;M={s:k,d,x:(o.x||0)-d*k*(b.x0+b.x1)/2,y:o.y||0};return clamp((o.h||100)*.0125,.7,4.2);};
  // see-through as one piece, not part by part
  let tmp=null;
  function whole(c,o,id,fn){const a=o.alpha==null?1:o.alpha;if(a>=.99){c.save();fn(c);c.restore();return;}if(a<=0)return;
    const h=o.h||100,x=o.x||0,y=o.y||0,W=Math.ceil(h*Math.max(1,box(id).w/box(id).h)*1.5),H=Math.ceil(h*1.9);tmp=tmp||document.createElement("canvas");tmp.width=W*2;tmp.height=H*2;const g=tmp.getContext("2d");g.setTransform(2,0,0,2,0,0);M=Object.assign({},M,{x:M.x-x+W/2,y:M.y-y+h*1.5});fn(g);c.save();c.globalAlpha*=a;c.drawImage(tmp,x-W/2,y-h*1.5,W,H);c.restore();}
  /* Kept frames: a dinosaur is painted into a small canvas a few times a second and that picture is drawn in between. Walk and run
     are closed cycles, so their frames stay and are used again; other poses repaint one canvas in place. At most BUILDS paintings a
     tick over all dinosaurs (the rest show their last frame), CAP bytes in all, the longest unused goes first. */
  const CAP=32e6,BUILDS=3,CYC={walk:24,run:16},RATE={idle:10,eat:12,sleep:6},GROW=1.06;
  let kept=[],bytes=0,tick=1,left=BUILDS,waiting=false;const groups={},sizes={};
  const beatTick=()=>{if(waiting||typeof requestAnimationFrame!=="function")return;waiting=true;requestAnimationFrame(()=>{waiting=false;tick++;left=BUILDS;});};
  // all the room a pose can need, from the joints alone (cheap)
  const extent=(id,pose)=>once("ex"+id+pose,()=>{const s=S[id],H=s.h,b=[1e9,1e9,-1e9,-1e9],put=(p,r)=>{b[0]=Math.min(b[0],p[0]-r);b[1]=Math.min(b[1],p[1]-r);b[2]=Math.max(b[2],p[0]+r);b[3]=Math.max(b[3],p[1]+r);},f=CYC[pose]?beat(id,pose):0;
    for(let i=0;i<24;i++){const R=rig(id,pose,f?i/24/f:i*.271,1),at=headAt(R),jt=headAt(R,1);R.sp.forEach((p,j)=>put(p,p[2]+(j===0&&(s.frond||s.club||s.thag||s.fluke)?(s.fish?62:42):s.feather||s.armour||s.fur?20:4)));if(s.sail)R.sp.forEach(p=>{b[3]=Math.max(b[3],p[1]+p[2]+s.sail[0]+6);b[0]=Math.min(b[0],p[0]-30);b[2]=Math.max(b[2],p[0]+30);});if(s.dor)R.sp.forEach(p=>{b[3]=Math.max(b[3],p[1]+p[2]+34);});if(s.plates||s.shell)R.sp.forEach(p=>{b[3]=Math.max(b[3],p[1]+p[2]+48);});
      H.up.concat(H.frill||[],H.crest||[],H.browhorn||[]).forEach(p=>put(at(p),8));H.jaw.forEach(p=>put(jt(p),4));(H.trunk||[]).concat(H.tusk||[]).forEach(p=>put(at(p),16));(H.ears?[H.ears]:[]).concat(H.fangs?[H.fangs]:[],H.horns||[],H.spikes||[],H.farhorn?[H.farhorn]:[]).forEach(h=>put(at(h[2]),4));
      [R.hn,R.hf,R.fn,R.ff].forEach(g=>{if(g){if(g.tip)put(g.tip,9);put(g.foot,g.L.f+10);put(g.knee,g.L.r[1]+4);}});[R.an,R.af].forEach(a=>{if(a){put(a.wr,Math.max(a.A.c,s.wing?a.A.b*1.9:0)+8);put(a.el,a.A.r[1]+4);}});}
    return{x0:b[0]-4,y0:(s.swim?b[1]:Math.max(b[1],-22))-2,x1:b[2]+4,y1:b[3]+4};});
  const drop=e=>{kept.splice(kept.indexOf(e),1);const g=groups[e.key];g.splice(g.indexOf(e),1);if(!g.length)delete groups[e.key];bytes-=e.size;e.size=0;};
  // when full, a cycle that does not fit gives up its own newest frame, not its oldest: so the rest of its frames still get used
  const room=(key,W,H,cyc)=>{const size=W*H*4;let cv=null;while(bytes+size>CAP){let old=null;for(let i=0;i<kept.length;i++)if(kept[i].used<tick&&(!old||kept[i].used<old.used))old=kept[i];if(cyc&&old&&tick-old.used<90&&groups[key]&&groups[key].length>1){let own=null;groups[key].forEach(q=>{if(q.used<tick&&(!own||q.used>own.used))own=q;});old=own||old;}if(!old)return null;drop(old);if(cv)cv.width=cv.height=0;cv=old.cv;}
    cv=cv||document.createElement("canvas");if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}const e={key,cv,g:cv.getContext("2d"),size,used:tick,made:0,t:0,i:0,head:null};bytes+=size;kept.push(e);(groups[key]||(groups[key]=[])).push(e);return e;};
  const clear=()=>{kept.slice().forEach(e=>{drop(e);e.cv.width=e.cv.height=0;});if(tmp){tmp.width=tmp.height=0;}seen=[];};
  function cached(c,id,o,p,pose){
    if(!c.drawImage)return false;const h=o.h||100,t=o.t||0,m=c.getTransform?c.getTransform():null,sc=m?Math.sqrt(m.a*m.a+m.b*m.b):Math.min(2,window.devicePixelRatio||1),hp=h*sc;if(!(hp>4))return false;
    const sk=id+p.c+p.p+pose,z0=sizes[sk]||(sizes[sk]={h:0,n:0});if(Math.abs(z0.h-hp)<.01)z0.n++;else{z0.h=hp;z0.n=0;}
    // a steady size is kept exactly (sharp, and quick to draw); one that is changing, in steps
    const step=z0.n>1?hp.toFixed(2):Math.ceil(Math.log(hp)/Math.log(GROW)-1e-6),H=z0.n>1?hp:Math.pow(GROW,step),b=box(id),u=H/b.h,x=extent(id,pose),W=Math.ceil((x.x1-x.x0)*u),T=Math.ceil((x.y1-x.y0)*u);if(W*T*4>5e6)return false;
    const key=id+"|"+p.c+"|"+p.p+"|"+pose+(z0.n>1?"=":"|")+step+"|"+(o.mood||""),n=CYC[pose],g=groups[key]||[];let e=null,make=false,at=t,sp=o.speed;
    if(n){const f=beat(id,pose),ph=t*f*(sp||1),i=Math.floor((ph-Math.floor(ph))*n)%n;let d9=4,last=-9;sp=1;at=i/n/f;for(let j=0;j<g.length;j++){let d=Math.abs(g[j].i-i);d=Math.min(d,n-d);if(d<d9){d9=d;e=g[j];}if(g[j].made>last)last=g[j].made;}
      if(d9&&left>0&&(!e||tick-last>=(kept.length&&bytes+W*T*4>CAP?4:2))){const z=room(key,W,T,1);if(z){e=z;e.i=i;make=true;}}}
    else{const q=RATE[pose]||30;let d9=.5;for(let j=0;j<g.length;j++){const d=t-g[j].t;if(d>-1e-6&&d<d9){d9=d;e=g[j];}}
      if(!e){if(left>0){e=room(key,W,T);make=!!e;}}else if(d9>=1/q-.002&&left>0&&tick-e.made>=(q>15?2:q>10?5:6))make=true;}
    if(!e)return false;
    const cx=(b.x0+b.x1)/2,lw=clamp(h*.0125,.7,4.2),still=pose!=="sleep"&&pose!=="happy"&&pose!=="hurt";
    if(make){left--;const R=rig(id,pose,at,sp);if(still)R.P.eye=1;M={s:u,d:1,x:-x.x0*u,y:x.y1*u};e.g.setTransform(1,0,0,1,0,0);e.g.clearRect(0,0,W,T);paintSkin(e.g,R,cols(o.paint,id),lw*H/h,p.p|0,o);e.head=R.head;e.t=t;e.made=tick;}
    e.used=tick;const r=h/H,a=o.alpha==null?1:o.alpha;if(a<=0)return true;
    c.save();if(a<1)c.globalAlpha*=a;c.translate(o.x||0,o.y||0);c.scale(o.dir<0?-r:r,r);let ax=(x.x0-cx)*u,ay=-x.y1*u;
    if(m&&!m.b&&!m.c&&m.a>0&&z0.n>1){const d=o.dir<0?-1:1,px=m.a*(o.x||0)+m.e+d*ax,py=m.d*(o.y||0)+m.f+ay;ax+=d*(Math.round(px)-px);ay+=Math.round(py)-py;}// on whole pixels
    c.drawImage(e.cv,ax,ay);c.restore();
    // a blink is quicker than the frames: a lid over the kept eye
    const k=still?blink(id,t):1;if(k<1){setM(id,o);const R={s:S[id],head:e.head,P:{eye:k}},f=headAt(R),E=S[id].h.eye,w=f(E),z=E[2]*1.1*(S[id].h.z||1);c.save();if(a<1)c.globalAlpha*=a;c.lineJoin=c.lineCap="round";both(c,oval(w[0],w[1],z*1.02,z*1.02),cols(o.paint,id).main,.01);c.strokeStyle=cols(o.paint,id).main;c.lineWidth=lw*2;c.stroke(oval(w[0],w[1],z,z));eye(c,R,f,lw,o);c.restore();}
    return true;
  }
  // who is this? The same animal, near where it was last tick: when its pose changes, its joints glide over (BLEND seconds, painted live)
  const BLEND=.15;let seen=[];
  const blendK=(a,b,k)=>{if(a===b||a==null)return b;if(typeof b==="number")return a+(b-a)*k;if(typeof b!=="object")return b;if(Array.isArray(b))return b.map((v,i)=>blendK(a[i],v,k));const o={};for(const q in b)o[q]=blendK(a[q],b[q],k);return o;};
  function gliding(id,p,pose,o){
    const now=performance.now(),x=o.x||0,y=o.y||0,h=o.h||100;let e=null,far=h*.7;
    for(let i=seen.length-1;i>=0;i--){const q=seen[i];if(now-q.at>250){seen.splice(i,1);continue;}if(q.id!==id||q.c!==p.c||q.p!==p.p||q.tick===tick)continue;const d=Math.abs(q.x-x)+Math.abs(q.y-y);if(d<far){far=d;e=q;}}
    if(!e){if(seen.length<40)seen.push({id,c:p.c,p:p.p,x,y,pose,from:null,since:0,at:now,tick,t:o.t||0});return null;}
    if(e.pose!==pose){e.from=e.pose;e.ft=e.t;e.since=now;e.pose=pose;}e.x=x;e.y=y;e.at=now;e.tick=tick;e.t=o.t||0;
    if(!e.from)return null;const k=(now-e.since)/1000/BLEND;if(k>=1){e.from=null;return null;}return{from:e.from,t:e.ft+(now-e.since)/1000,k:k*k*(3-2*k)};
  }
  function draw(c,id,o){id=known(id);o=o||{};const p=Object.assign({},S[id].paint,o.paint||{}),pose=o.pose||"idle";let g=null;
    if(!flat&&!o.live){beatTick();g=gliding(id,p,pose,o);if(!g&&cached(c,id,o,p,pose))return;}
    const lw=setM(id,o);let R=rig(id,pose,o.t||0,o.speed);if(g){const A=rig(id,g.from,g.t,o.speed);["sp","head","hn","hf","fn","ff","an","af"].forEach(q=>{if(R[q])R[q]=blendK(A[q],R[q],g.k);});}
    whole(c,o,id,z=>paintSkin(z,R,cols(o.paint,id),lw,p.p|0,o));}
  function silhouette(c,id,o){flat=(o&&o.color)||"#2E2620";try{draw(c,id,o);}finally{flat=null;}}
  function skeleton(c,id,o){id=known(id);o=o||{};const lw=setM(id,o),B=bonesOf(rig(id,o.pose,o.t||0,o.speed)),hv=o.have,got=b=>!hv||b.own==="*"||hv.indexOf(b.own)>=0;
    whole(c,o,id,g=>{g.lineJoin=g.lineCap="round";if(o.ghost){g.save();if(g.setLineDash)g.setLineDash([lw*3,lw*2.4]);B.forEach(b=>{if(!got(b))paintBone(g,b,lw,1);});g.restore();}B.forEach(b=>{if(got(b))paintBone(g,b,lw);});});}
  // one bone alone: the near side's, exactly as it lies in the skeleton
  const single=(id,w)=>once("one"+id+w,()=>{const all=bonesOf(rig(id,"idle",0)),W=wordsOf(id),near=k=>all.filter(b=>!(b.far&&k!=="plate")&&(b.w===k||(k==="leg"&&b.w==="foot"&&W.indexOf("foot")<0)));let B=near(w);
    if((w==="leg"||w==="foot")&&S[id].quad&&!S[id].fore.fing)B=B.slice(B.length/2);if(w==="flipper")B=B.slice(0,B.length/2);if(w==="fin")B=B.filter(b=>b.top);
    if(w==="skull"){B=all.filter(b=>!b.far&&b.own==="skull"&&["skull","jaw","horn","beak","crest","tusk","fang"].indexOf(b.w)>=0);}
    if(w==="claw"&&S[id].hind.sickle)B=B.slice(0,1);// the famous one
    if(w==="plate"&&!S[id].fish)B=S[id].plates?B.filter(b=>!b.far).slice(4,7):B.filter(b=>b.p[0][0]>8&&b.p[0][0]<62);// a few of the biggest, so it reads on a tag
    if(!B.length)B=near("leg");
    const q=[1e9,1e9,-1e9,-1e9];B.forEach(b=>b.p.forEach(p=>{q[0]=Math.min(q[0],p[0]);q[1]=Math.min(q[1],p[1]);q[2]=Math.max(q[2],p[0]);q[3]=Math.max(q[3],p[1]);}));return{B,x:(q[0]+q[2])/2,y:(q[1]+q[3])/2,z:Math.max(q[2]-q[0],q[3]-q[1])};});
  function bone(c,id,w,o){id=known(id);o=o||{};const s=single(id,w),z=o.size||60,k=z*.94/s.z;c.save();if(o.alpha!=null)c.globalAlpha*=o.alpha;c.translate(o.x||0,o.y||0);if(o.rot)c.rotate(o.rot);if(o.dir<0)c.scale(-1,1);M={x:-s.x*k,y:s.y*k,s:k,d:1};c.lineJoin=c.lineCap="round";
    const lw=clamp(z*.017,.9,3.4);s.B.forEach(b=>paintBone(c,b,lw));
    if(o.dirt)for(let i=0;i<14;i++){const b=s.B[(i*7)%s.B.length].p,p=b[(i*3)%b.length];c.fillStyle=i%2?"rgba(140,98,58,.8)":"rgba(176,128,80,.8)";c.fill(oval(p[0],p[1],s.z*(.02+.012*(i%3)),s.z*.018));}c.restore();}
  function bonePos(id,w,o){id=known(id);setM(id,o||{});const s=single(id,w);return{x:M.x+M.d*M.s*s.x,y:M.y-M.s*s.y,rot:0,size:s.z*M.s/.94};}
  function mouth(id,o){id=known(id);o=o||{};setM(id,o);const R=rig(id,o.pose,o.t||0,o.speed),H=R.s.h,a=headAt(R)(H.up[H.lip[0]]),b=headAt(R,1)(H.jaw[tipOf(H)]);return{x:M.x+M.d*M.s*(a[0]+b[0])/2,y:M.y-M.s*(a[1]+b[1])/2};}
  const aspect=id=>{const b=box(known(id));return b.w/b.h;};
  const imgs={},tag=(c,w,h)=>`<img class="dnimg" alt="" draggable="false" width="${Math.round(w)}" height="${Math.round(h)}" src="${c.toDataURL()}">`;
  function img(id,o){id=known(id);o=o||{};const k=JSON.stringify([id,o]);if(imgs[k])return imgs[k];const z=o.size||160,a=aspect(id),W=a>1?z:z*a,H=a>1?z/a:z,c=document.createElement("canvas");c.width=Math.ceil(W*2);c.height=Math.ceil(H*2);const g=c.getContext("2d");g.scale(2,2);
    (o.silhouette?silhouette:o.skeleton?skeleton:draw)(g,id,{live:true,x:W/2,y:H*.975,h:H*.94,t:0,paint:o.paint,color:o.color,dir:o.dir,pose:o.pose});return imgs[k]=tag(c,W,H);}
  function svgBone(id,w,size){const z=size||120,k="b"+id+w+z;if(imgs[k])return imgs[k];const c=document.createElement("canvas");c.width=c.height=z*2;const g=c.getContext("2d");g.scale(2,2);bone(g,id,w,{x:z/2,y:z/2,size:z*.96});return imgs[k]=tag(c,z,z);}
  return{draw,clear,aspect,COLORS,PATTERNS,mouth,skeleton,bone,bonePos,svgBone,img,silhouette,defaults:id=>Object.assign({},S[known(id)].paint)};
})();
