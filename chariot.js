/* Crusader Chariot: an original Crusaders arcade racer.
   Race a chariot through the four kingdoms of the Crusaders world against seven rival teams.
   The road is drawn with the classic "pseudo-3D" segment method used by 80s and 90s arcade racers. */
(()=>{
const cv=document.getElementById('rcv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,OW=400,OH=225,RED='#cd0b3f',GOLD='#f2c230';
const off=document.createElement('canvas');off.width=OW;off.height=OH;const g=off.getContext('2d');
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
const hum=(v,f)=>window.Snd&&Snd.hum&&Snd.hum(v,f);let gal=0,galBeat=0;
let R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const easeIn=(a,b,k)=>a+(b-a)*Math.pow(k,2),easeInOut=(a,b,k)=>a+(b-a)*((-Math.cos(k*Math.PI)/2)+0.5);

/* ---------- camera and road ---------- */
const FOV=100,CAM_H=1000,DEPTH=1/Math.tan((FOV/2)*Math.PI/180),SEG=200,RUMBLE=3,ROAD_W=1400,DRAW=170,PLAYER_Z=CAM_H*DEPTH,LANES=3;
const MAX=SEG*50,ACCEL=MAX/4.5,BRAKE=-MAX,OFF_DECEL=-MAX/2,OFF_LIMIT=MAX/4,CENTRI=0.22,SK=2000,LAPS=2;

/* ---------- the four kingdoms ---------- */
const KINGDOMS=[
 {name:'Mynothold',sub:'Snowy fields at dusk',sky:['#1d2a4a','#5b4a78','#c77f95','#efb3a6'],grass:['#eef2f6','#dfe6ee'],rumble:[RED,'#ffffff'],road:['#5d5d66','#585861'],lane:'#eeeeee',fog:'#d9b9bf',hills:'#8e93b6',hills2:'#b7a9c4',scen:['pine','pine','tower','banner','rock','pine'],speeds:[0.82,0.95],trolls:6},
 {name:'Brandmoor',sub:'Golden prairie at sunset',sky:['#273d78','#7a5a8a','#e7905a','#f8c25a'],grass:['#cfa94c','#c49d42'],rumble:[RED,'#ffffff'],road:['#6a6a6e','#646468'],lane:'#f4f4f4',fog:'#f0c27a',hills:'#9c6a52',hills2:'#c48a5a',scen:['elevator','hay','barn','banner','birch','hay','fence'],speeds:[0.85,0.97],trolls:9},
 {name:'Wynnipike',sub:'Frozen forest under the northern lights',sky:['#03050c','#08101f','#122039','#1d3050'],grass:['#b9c6d6','#adbbcc'],rumble:['#2fb37a','#ffffff'],road:['#3e414a','#3a3d46'],lane:'#d8e2ee',fog:'#1d3050',hills:'#26364f',hills2:'#33486a',scen:['pine','pine','pine','birch','rock','banner'],speeds:[0.86,0.98],trolls:11,night:true},
 {name:'Minnapolle',sub:'The great city. Grumbleclaw is watching.',sky:['#200a12','#4a1420','#9a3428','#e0703a'],grass:['#6f6b72','#67636a'],rumble:[GOLD,'#1a1a1a'],road:['#4b4851','#46434c'],lane:'#f2c230',fog:'#8e3e30',hills:'#3a1c26',hills2:'#56303a',scen:['building','lamp','building','tower','banner','lamp','building'],speeds:[0.86,0.98],trolls:10,dragon:true}];
const RIVALS=[['Prairie Storm','#3a6fd8'],['Red River Rapids','#e8742a'],['Badlands Bison','#8b5a2b'],['Northern Lights','#2fb37a'],['Dakota Dust Devils','#c9a227'],['Missouri Monarchs','#7b4fd0'],['Agassiz Lakers','#1aa3c4']];

/* ---------- pixel sprites (drawn once into little canvases) ---------- */
const SPR={};
function mk(name,w,h,k,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const r=(a,b,ww,hh,col)=>{x.fillStyle=col;x.fillRect(a,b,ww,hh)};fn(r,x);SPR[name]={c,w,h,k};return SPR[name]}
function tri(r,cx,top,h,w0,w1,col){for(let i=0;i<h;i++){const w=Math.round(lerp(w0,w1,i/(h-1)));r(cx-Math.floor(w/2),top+i,w,1,col)}}
function pineFn(snow){return r=>{r(8,24,3,6,'#4a2e1b');const g1=snow?'#2f5a46':'#2d5a2a',g2=snow?'#24493a':'#244a22';
  tri(r,9,2,9,1,9,g1);tri(r,9,8,9,4,13,g2);tri(r,9,14,11,6,18,g1);
  if(snow){tri(r,9,2,3,1,4,'#ffffff');r(4,9,3,1,'#ffffff');r(11,10,3,1,'#ffffff');r(2,16,4,1,'#ffffff');r(12,17,5,1,'#ffffff');r(6,22,6,1,'#eef4ff')}}}
mk('pine',18,30,3.2,pineFn(true));mk('pineg',18,30,3.2,pineFn(false));
mk('birch',14,30,2.8,r=>{r(6,4,2,26,'#eeeeee');r(6,10,2,1,'#222');r(7,16,1,1,'#222');r(6,22,2,1,'#222');r(2,8,4,1,'#cfcfcf');r(8,12,4,1,'#cfcfcf');r(1,6,2,2,'#cfcfcf');r(11,10,2,2,'#cfcfcf');r(4,2,1,4,'#bdbdbd');r(9,1,1,5,'#bdbdbd');r(3,1,8,1,'#e8eef4')});
mk('tower',20,40,3.6,r=>{r(2,8,16,32,'#3b3742');r(2,8,16,2,'#4c4756');for(let i=0;i<4;i++)r(2+i*4,4,3,4,'#3b3742');r(8,16,4,6,'#f2c230');r(8,30,4,10,'#1a1a1f');r(9,0,1,4,'#888');r(10,0,6,3,RED);r(12,1,2,1,'#fff')});
mk('banner',10,30,2.6,r=>{r(1,0,2,30,'#6b4a2a');r(0,0,4,1,GOLD);r(3,2,7,12,RED);r(3,13,2,2,RED);r(8,13,2,2,RED);r(6,4,1,8,'#fff');r(4,7,5,1,'#fff')});
mk('rock',14,9,2.2,r=>{r(2,2,10,7,'#7c7f88');r(4,0,6,2,'#8d9099');r(1,5,12,4,'#6c6f78');r(3,2,3,2,'#a2a5ad');r(2,8,11,1,'#55575f')});
mk('elevator',18,40,3.8,r=>{r(1,8,16,32,'#d9d4c7');r(1,8,16,2,'#bfb8a8');r(3,0,12,8,'#b9b2a2');r(5,2,8,3,'#8e877a');for(let y=12;y<38;y+=6)r(1,y,16,1,'#bdb6a6');r(6,30,6,10,'#6b4a2a');r(2,14,14,4,RED);r(4,15,10,2,'#ffffff')});
mk('hay',16,10,2.2,r=>{r(1,2,14,8,'#d8b040');r(2,1,12,1,'#e6c35a');r(1,5,14,1,'#b8902c');r(7,2,2,8,'#a07a22');r(2,9,13,1,'#9a7420')});
mk('barn',26,20,3.4,r=>{tri(r,13,0,8,4,26,'#3a2020');r(1,8,24,12,'#a3232e');r(1,8,24,1,'#7a1820');r(9,11,8,9,'#ffffff');r(10,12,6,8,'#7a1820');r(10,12,6,1,'#fff');r(12,4,2,3,'#fff')});
mk('fence',24,8,2.4,r=>{r(0,2,24,1,'#8a6a42');r(0,5,24,1,'#8a6a42');for(let x=0;x<24;x+=6)r(x,0,2,8,'#6b4a2a')});
mk('lamp',6,26,2.6,r=>{r(2,6,2,20,'#2a2a30');r(0,24,6,2,'#2a2a30');r(0,2,6,4,'#2a2a30');r(1,3,4,3,'#ffd36a');r(2,0,2,2,'#2a2a30')});
['#4a3f52','#5a3a3a','#3f4a58'].forEach((col,i)=>mk('building'+i,24,50,4,r=>{r(0,6,24,44,col);r(0,6,24,2,'#222');tri(r,12,0,6,6,22,'#2a2226');for(let y=12;y<44;y+=8)for(let x=3;x<21;x+=6)r(x,y,3,4,(x+y+i)%3?'#ffcf6a':'#2a2430');r(9,42,6,8,'#1a1418')}));
SPR.building=SPR.building0;
mk('crowd',36,18,3,r=>{r(0,8,36,10,'#3a3a44');r(0,12,36,1,'#2a2a33');const cols=[RED,'#fff',RED,'#111',GOLD,RED];for(let x=1;x<35;x+=3){r(x,3+(x%2),2,2,'#e0b090');r(x,5+(x%2),2,3,cols[x%6])}r(0,0,36,2,RED);r(0,2,36,1,'#fff')});
mk('sign',14,16,2.2,r=>{r(6,8,2,8,'#444');r(0,0,14,9,'#ffffff');r(1,1,12,7,RED);for(let i=0;i<3;i++){r(4+i,2+i,2,1,'#fff');r(4+i,6-i,2,1,'#fff')}});
mk('signL',14,16,2.2,r=>{r(6,8,2,8,'#444');r(0,0,14,9,'#ffffff');r(1,1,12,7,RED);for(let i=0;i<3;i++){r(8-i,2+i,2,1,'#fff');r(8-i,6-i,2,1,'#fff')}});
mk('arch',12,34,2.8,r=>{r(4,0,4,34,'#2a2a30');r(3,0,6,2,GOLD);r(0,4,12,4,RED);r(0,8,12,1,'#fff')});
mk('troll',14,17,1.9,r=>{r(3,15,3,2,'#2c4a1c');r(8,15,3,2,'#2c4a1c');r(3,7,8,8,'#4f8a2e');r(3,13,8,2,'#6b4a2a');r(4,1,6,6,'#5f9e36');r(3,0,2,2,'#5f9e36');r(9,0,2,2,'#5f9e36');r(5,3,1,1,'#ff3030');r(8,3,1,1,'#ff3030');r(5,5,4,1,'#1c2a10');r(1,8,2,5,'#5f9e36');r(11,8,2,5,'#5f9e36');r(0,4,2,6,'#7a5a3a')});
mk('ball',8,8,1.1,r=>{r(2,0,4,8,'#fff');r(0,2,8,4,'#fff');r(1,1,6,6,'#fff');r(2,1,1,6,RED);r(5,2,2,1,RED);r(1,5,3,1,RED);r(0,2,1,4,'#ccc')});
mk('gsign',16,18,2.2,r=>{r(7,10,2,8,'#444');r(0,0,16,11,'#111');r(1,1,14,9,GOLD);r(4,3,8,7,'#111');r(5,4,6,6,GOLD);r(6,5,4,5,'#111')});
mk('jsign',16,18,2.2,r=>{r(7,10,2,8,'#444');r(0,0,16,11,'#111');r(1,1,14,9,'#ffffff');for(let i=0;i<8;i++)r(3+i,8-Math.floor(i*0.6),1,1+Math.floor(i*0.6),RED)});
mk('fire',12,14,2,r=>{r(2,6,8,8,'#ff5a1a');r(3,3,6,6,'#ff8a2a');r(4,1,4,5,'#ffcf3a');r(5,0,2,3,'#fff2a0');r(1,10,10,4,'#c8301a')});
/* chariots seen from behind: two horses ahead, the driver, the cart and its wheels */
function chariot(col,frame,lean,plume,hB,hL){const c=document.createElement('canvas');c.width=36;c.height=30;const x=c.getContext('2d');const r=(a,b,w,h,cc)=>{x.fillStyle=cc;x.fillRect(a,b,w,h)};
  const L=lean*2,dk='#111',hb=hB||'#6b4422',hl=hL||'#8b5a2e';
  for(const hx of [7,21]){const up=frame?1:0,X=hx+L;r(X,1+up,8,8,hb);r(X+1,1+up,6,2,hl);r(X+3,0+up,2,2,hb);r(X+3,6+up,2,6,'#2a1a10');
    const a=frame?[0,5]:[2,3];r(X+a[0]+1,9,2,5-(frame?1:0),hb);r(X+a[1]+1,9,2,4+(frame?1:0),hb);r(X+a[0]+1,13,2,1,dk);r(X+a[1]+1,13,2,1,dk)}
  r(10+L,10,2,6,'#c8a050');r(24+L,10,2,6,'#c8a050');                                    // reins / poles
  r(15+L,5,6,6,'#c4ccd4');r(15+L,5,6,1,'#e8eef4');r(16+L,1,4,4,plume);r(17+L,0,2,2,plume);  // helmet and plume
  r(13+L,11,10,6,col);r(13+L,11,10,1,'#ffffff');r(11+L,12,3,2,col);r(22+L,12,3,2,col);   // shoulders and arms
  r(7,16,22,10,col);r(7,16,22,2,GOLD);r(9,18,18,6,'#000000');r(10,19,16,4,col);r(16,19,4,4,'#ffffff');r(17,18,2,6,'#ffffff');  // cart with a cross
  for(const wx of [2,29]){r(wx,15,5,14,'#2a2a2a');r(wx+1,16,3,12,'#5a5048');r(wx+2,15+(frame?3:6),1,6,'#b0a080')}
  r(5,28,26,2,'rgba(0,0,0,.35)');return c}
const CH={};function chariotSet(col,plume,h){const k=col+plume+(h?h[0]:'');if(!CH[k]){CH[k]=[];for(let f=0;f<2;f++)for(let l=-1;l<=1;l++)CH[k].push(chariot(col,f,l,plume,h&&h[0],h&&h[1]))}return CH[k]}
const chFrame=(set,frame,lean)=>set[frame*3+lean+1];

/* ---------- track building ---------- */
let segs=[],trackLen=0,K=null,kIdx=0;
const lastY=()=>segs.length?segs[segs.length-1].p2.world.y:0;
function addSeg(curve,y){const n=segs.length;segs.push({index:n,p1:{world:{y:lastY(),z:n*SEG},camera:{},screen:{}},p2:{world:{y,z:(n+1)*SEG},camera:{},screen:{}},curve,sprites:[],cars:[],haz:[],color:Math.floor(n/RUMBLE)%2})}
function addRoad(en,ho,le,curve,y){const sy=lastY(),ey=sy+(y||0)*SEG,t=en+ho+le;for(let i=0;i<en;i++)addSeg(easeIn(0,curve,i/en),easeInOut(sy,ey,i/t));for(let i=0;i<ho;i++)addSeg(curve,easeInOut(sy,ey,(en+i)/t));for(let i=0;i<le;i++)addSeg(easeInOut(curve,0,i/le),easeInOut(sy,ey,(en+ho+i)/t))}
const st=n=>addRoad(n,n,n,0,0),cu=(n,c,h)=>addRoad(n,n,n,c,h||0),hi=(n,h)=>addRoad(n,n,n,0,h);
function rolling(n,h){addRoad(n,n,n,0,h/2);addRoad(n,n,n,0,-h);addRoad(n,n,n,0,h);addRoad(n,n,n,0,0);addRoad(n,n,n,0,h/2);addRoad(n,n,n,0,0)}
function bumps(){[[5],[-2],[-5],[8],[5],[-7],[5],[-2]].forEach(([h])=>addRoad(10,10,10,0,h))}
function finish(n,c){addRoad(n,n,n,c,-lastY()/SEG)}
const LAYOUTS=[
 ()=>{st(25);cu(50,2);hi(50,20);cu(50,-4,20);st(40);cu(40,-2);cu(40,4);cu(40,2,-20);st(25);rolling(25,20);cu(50,-3);finish(60,2)},
 ()=>{st(25);rolling(25,30);cu(50,4,20);st(25);cu(40,-4);cu(40,4,-30);bumps();cu(60,-3,30);st(25);cu(40,5);finish(60,-2)},
 ()=>{st(25);cu(40,-4,30);cu(40,5,-20);st(20);bumps();cu(50,-6,40);hi(30,-40);cu(40,4);cu(40,-4,20);st(20);cu(60,6,-30);finish(50,-3)},
 ()=>{st(25);cu(40,5,30);cu(30,-6,-20);st(20);cu(40,6);rolling(20,30);cu(40,-5,30);bumps();cu(40,4,-40);cu(30,-6);st(20);cu(50,5,20);finish(50,-2)}];

/* ---------- chariots, difficulty and rivals ---------- */
const CARS=[
 {name:'CRUSADER',sub:'Balanced. Good at everything.',spd:1,acc:1,grip:1,bst:1,horse:['#6b4422','#8b5a2e'],stats:[3,3,3,3]},
 {name:'STORMRUNNER',sub:'Quick off the line and sticks to the curves.',spd:.95,acc:1.2,grip:1.15,bst:1,horse:['#2a2a2e','#4a4a52'],stats:[2,5,5,3]},
 {name:'THUNDERHOOF',sub:'Highest top speed, but it slides in curves.',spd:1.05,acc:.92,grip:.9,bst:1,horse:['#d4d4d8','#f4f4f4'],stats:[5,2,2,3],lock:'Win any race to unlock'},
 {name:'GOLDEN LANCE',sub:'Fills its boost fast and boosts longer.',spd:1.01,acc:1.05,grip:1,bst:1.4,horse:['#c8a050','#e6c878'],stats:[3,3,3,5],lock:'Win the Crusade Cup to unlock'}];
const PAINTS=[['RED',RED,RED],['BLACK','#1c1c22',RED],['WHITE','#e8e8ee',RED],['GOLD',GOLD,'#ffffff']];
const DIFFS=[
 {name:'EASY',spd:.82,rb:[.85,1.02],ram:0,door:.46,trolls:.6,crash:50,desc:'Rivals go easy and gates are wide. Great for new racers.'},
 {name:'NORMAL',spd:1,rb:[.93,1.06],ram:1,door:.36,trolls:1,crash:70,desc:'The real race. Watch out for your grudge rival.'},
 {name:'HARD',spd:1.1,rb:[.98,1.08],ram:2,door:.32,trolls:1.2,crash:75,desc:'Fast, rough rivals. Win the Cup here for a GOLD chariot.'}];
const GRUDGE=[0,2,3,1];
const TAUNTS=['We’ll blow right past you, Crusaders!','Minnapolle is OUR city. Turn back!','Bison don’t move over. Ever.','You’ll only see our lights. From behind.','Eat our dust!','Kings of the road, coming through.','Too slow, Crusaders!'];
const PTS=[10,8,6,5,4,3,2,1];
const GATECOL=[['#5b5868','#46434f','#7a7688'],['#a3232e','#7a1820','#ffffff'],['#bcd2e6','#9ab4cc','#ffffff'],['#2f2a38','#1e1a26',GOLD]];
const SV=Object.assign({diff:1,car:0,paint:0,won:0,cupWon:0,gold:0,mirror:0,cupBest:{}},store.get('cvc-chariot-v2',{}));
const saveSV=()=>store.set('cvc-chariot-v2',SV);
const carOK=i=>i<2||(i===2&&SV.won)||(i===3&&SV.cupWon),paintOK=i=>i<3||SV.gold;
if(!carOK(SV.car))SV.car=0;if(!paintOK(SV.paint))SV.paint=0;

/* ---------- track features ---------- */
let mode='single',mirror=false;
function buildTrack(i){
  if(mode==='trial'){let sd=1234567+i*7919;R=()=>(sd=(sd*16807)%2147483647)/2147483647}
  mirror=!!SV.mirror;segs=[];K=KINGDOMS[i];LAYOUTS[i]();if(mirror)segs.forEach(s=>{s.curve=-s.curve});trackLen=segs.length*SEG;
  const pick=a=>a[Math.floor(R()*a.length)],n=segs.length,D=DIFFS[SV.diff];
  for(let s=0;s<14;s+=1){if(s%4===0){segs[s].sprites.push({s:'crowd',o:-1.6-R()*0.2});segs[s].sprites.push({s:'crowd',o:1.6+R()*0.2})}}
  segs[2].sprites.push({s:'arch',o:-1.12},{s:'arch',o:1.12});segs[2].finish=true;
  for(let s=n-40;s<n;s+=5){segs[s].sprites.push({s:'banner',o:-1.3},{s:'banner',o:1.3})}
  for(let s=16;s<n-6;s+=ri(3,6)){const side=R()<0.5?-1:1,name=pick(K.scen),nm=name==='building'?'building'+ri(0,2):name;
    segs[s].sprites.push({s:nm,o:side*(1.35+R()*(name==='building'?0.8:1.6))});if(R()<0.45){const n2=pick(K.scen);segs[s].sprites.push({s:n2==='building'?'building'+ri(0,2):n2,o:-side*(1.5+R()*1.6)})}}
  for(let s=20;s<n;s++){const c=segs[s].curve,p=segs[s-1].curve;if(Math.abs(c)>=3.5&&Math.abs(p)<3.5)for(let k=-12;k<0;k+=4)segs[s+k]&&segs[s+k].sprites.push({s:c>0?'sign':'signL',o:c>0?-1.18:1.18})}
  // gates, jumps and boost pads go on straight stretches, spread apart
  const straight=s=>{for(let k=-30;k<14;k++){const g=segs[s+k];if(!g||Math.abs(g.curve)>0.6)return false}return true};
  const used=[2];const far=s=>used.every(u=>Math.abs(u-s)>45);
  const spot=(a,b)=>{const c=[];for(let s=Math.floor(n*a);s<n*b&&s<n-40;s+=3)if(s>60&&straight(s)&&far(s))c.push(s);return c.length?c[Math.floor(R()*c.length)]:-1};
  const nG=i>=2?2:1;for(let k=0;k<nG;k++){const s=spot(.15+k*.4,.55+k*.4);if(s<0)continue;used.push(s);const door=(ri(0,2)-1)*0.6;segs[s].gate={door,kind:i};
    for(let j=3;j<10;j++)segs[s-j].pad=door;for(let j=14;j<31;j+=8)segs[s-j].sprites.push({s:'gsign',o:-1.25},{s:'gsign',o:1.25});
    for(let j=-2;j<3;j++)segs[s+j].sprites=segs[s+j].sprites.filter(sp=>Math.abs(sp.o)>2.1)}
  for(let k=0;k<2;k++){const s=spot(.1+k*.45,.5+k*.45);if(s<0)continue;used.push(s);segs[s].ramp=true;segs[s-10].sprites.push({s:'jsign',o:-1.2},{s:'jsign',o:1.2})}
  for(let k=0;k<3;k++){const s=spot(.08,.95);if(s<0)continue;used.push(s);const o=(ri(0,2)-1)*0.6;for(let j=0;j<5;j++)segs[s+j].pad=o}
  const clear=s=>{for(let j=-12;j<6;j++){const g=segs[s+j];if(g&&(g.gate||g.ramp))return false}return true};
  for(let s=60;s<n-30;s+=ri(55,85)){const o=(ri(0,2)-1)*0.6;if(!clear(s)||!clear(s+12))continue;for(let k=0;k<5;k++)segs[s+k*3].haz.push({s:'ball',o,ball:true})}
  const nt=Math.round(K.trolls*D.trolls);for(let k=0;k<nt;k++){const s=ri(90,n-40);if(!clear(s))continue;segs[s].haz.push({s:'troll',o:(R()*1.4-0.7),troll:true,dir:R()<0.5?-1:1})}
  R=Math.random}
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const findSeg=z=>segs[Math.floor(z/SEG)%segs.length];
const wrap=(z)=>{while(z>=trackLen)z-=trackLen;while(z<0)z+=trackLen;return z};

/* ---------- race state ---------- */
let pausedFrom='race',active=false,state='title',t=0,raf=0,last=0;
let pos=0,px=0,speed=0,lap=0,raceT=0,lapT=0,bestLap=0,boost=0,boostT=0,crash=0,cars=[],finished=null,cd=0,skyOff=0,shake=0,pops=[],dust=[],banner=null,fires=[],dragon={x:0,t:0},unlocked=store.get('cvc-chariot-unlocked',0),best=store.get('cvc-chariot-best',{}),sel=0,results=null,takedowns=0,steerT=0;
let airT=0,airMax=1,slow=0,flash=0,lastSi=0,lastPad=-99,lastPl=8,plHold=0,rammed=null,lastTd=-9,photo=false,lapTimes=[],cupI=0,cupPts={},cupGain={},mi=0,bi=0,gc=0,tags=[],conf=[];
let ghost=null,gi=0,rec=[],ghostNew=false;
const keys={left:false,right:false,brake:false};
const pz=()=>wrap(pos+PLAYER_Z);
const D=()=>DIFFS[SV.diff],C=()=>CARS[SV.car];
const ghostKey=i=>'cvc-chariot-ghost-'+i+(SV.mirror?'m':'');
function addBoost(n){boost=Math.min(100,boost+n*C().bst)}
function startRace(i){kIdx=i;window.Snd&&Snd.stopSample&&Snd.stopSample('fanfare');if(i===KINGDOMS.length-1||mode==='cup')window.Snd&&Snd.preload&&Snd.preload('fanfare');buildTrack(i);sel=i;
  const grid=trackLen-34*SEG;pos=wrap(grid-PLAYER_Z);px=0.35;speed=0;lap=0;raceT=0;lapT=0;bestLap=0;boost=20;boostT=0;crash=0;pops=[];dust=[];fires=[];finished=null;takedowns=0;banner=null;crashWhy=[];
  results=null;airT=0;slow=0;flash=0;lastPl=8;plHold=0;rammed=null;lastTd=-9;photo=false;lapTimes=[];dragon={x:0,t:0};rec=[];gi=0;ghostNew=false;tags=[];
  const d=D();
  if(mode==='trial'){cars=[];px=0;ghost=store.get(ghostKey(i),null)}
  else{ghost=null;cars=RIVALS.map((r,k)=>{const z=wrap(grid+(8-k)*2*SEG),sp=lerp(K.speeds[0],K.speeds[1],(6-k)/6)*MAX*d.spd;
    return {name:r[0],col:r[1],idx:k,set:chariotSet(r[1],'#ffffff'),z,o:k%2?0.45:-0.45,v:0,top:sp,lap:0,wreck:0,done:null,lastRel:0,ramCd:200,airT:0}});
    const gr=cars[GRUDGE[i]];gr.grudge=1;gr.mean=d.ram>0;gr.top*=1.03;if(d.ram>=2)cars.forEach((c,k)=>{if(k%3===0)c.mean=1});
    cars.forEach(c=>findSeg(c.z).cars.push(c))}
  lastSi=findSeg(pz()).index;state='count';cd=180;mus(null)}
const progress=c=>c.lap*trackLen+(c.lap===0&&c.z>trackLen/2?c.z-trackLen:c.z);
const myProg=()=>lap*trackLen+(lap===0&&pz()>trackLen/2?pz()-trackLen:pz());
function place(){const me=myProg();return 1+cars.filter(c=>c.done!=null?(finished==null||c.done<finished.t):progress(c)>me).length}
const ord=n=>n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
function pop(txt,col){pops.push({txt,col:col||'#fff',t:70})}
function startCup(){mode='cup';cupI=0;cupPts={CRUSADERS:0};cupGain={};RIVALS.forEach(r=>cupPts[r[0]]=0);startRace(0)}

/* ---------- update ---------- */
function gateCheck(sg){const d=sg.gate.door;if(Math.abs(px-d)<D().door){addBoost(10);boostT=Math.max(boostT,40);pop('THROUGH THE GATE! +10',GOLD);snd('coin');snd('whoosh')}else if(Math.abs(px)<1.7){pop('HIT THE WALL!',RED);doCrash('gate');px=d}}
function update(dt){
  t++;if(shake>0)shake--;pops.forEach(p=>p.t--);pops=pops.filter(p=>p.t>0);if(banner&&banner.t>0)banner.t--;if(flash>0)flash--;
  dust.forEach(d=>{d.x+=d.vx;d.y+=d.vy;d.t--});dust=dust.filter(d=>d.t>0);
  if(state==='count'){cd--;if(cd%60===0&&cd>0)snd('click');if(cd===0){state='race';snd('whistle');snd('crowd');setTimeout(()=>snd('neigh'),250);if(K.dragon)setTimeout(()=>snd('roar'),1600);mus('race');banner={txt:'GO!',t:60}}updateCars(dt,true);return}
  if(state!=='race'&&state!=='done')return;
  const car=C(),TOP=MAX*car.spd,seg=findSeg(pos+PLAYER_Z),pct=Math.min(1.32,speed/MAX),dx=dt*2.5*pct*(0.82+0.18*car.grip);
  if(state==='race'){raceT+=dt;lapT+=dt}
  if(crash>0){crash--;speed=Math.max(0,speed+BRAKE*0.8*dt);if(crash===0){px=clamp(px,-0.9,0.9);pop('BACK ON THE ROAD','#fff')}}
  else{
    const auto=state==='done',sm=airT>0?0.5:1;
    if(!auto){if(keys.left)px-=dx*sm;else if(keys.right)px+=dx*sm}else px=lerp(px,0,0.02);
    steerT=keys.left&&!auto?-1:keys.right&&!auto?1:0;
    if(airT<=0)px-=dx*Math.min(1,pct)*seg.curve*CENTRI/car.grip;
    const top=boostT>0?TOP*1.32:TOP;
    if(auto)speed+=BRAKE*0.35*dt;else if(keys.brake)speed+=BRAKE*dt;else speed+=ACCEL*car.acc*(boostT>0?2.2:1)*dt;
    if(speed>top)speed=Math.max(top,speed-ACCEL*2*dt);
    if((px<-1||px>1)&&airT<=0){if(speed>OFF_LIMIT)speed+=OFF_DECEL/car.grip*dt;if(t%3===0)dust.push({x:OW/2+(R()-.5)*50,y:OH-14,vx:(R()-.5)*2,vy:-R()*1.2,t:22,c:K.grass[1]});shake=Math.max(shake,2);
      for(const s of seg.sprites){const sp=SPR[s.s];if(!sp)continue;const sw=sp.w*sp.k*0.00714;if(Math.abs(px-(s.o+Math.sign(s.o)*sw/2))<sw/2+0.12&&s.s!=='crowd'||(s.s==='crowd'&&Math.abs(px-s.o)<0.3)){doCrash('scenery:'+s.s);break}}}
    px=clamp(px,-2.6,2.6);
  }
  if(boostT>0){boostT--;if(t%2===0)dust.push({x:OW/2+(R()-.5)*30,y:OH-10,vx:(R()-.5)*1.5,vy:1.5+R(),t:14,c:R()<.5?GOLD:'#ffffff'})}
  speed=clamp(speed,0,TOP*1.32);
  const oldPz=pz();pos=wrap(pos+speed*dt);const nz=pz();
  // gates and jumps when you cross their segment
  const ni=findSeg(nz).index;if(ni!==lastSi&&(ni-lastSi+segs.length)%segs.length>4)lastSi=ni;if(ni!==lastSi){for(let k=1;k<=4;k++){const idx=(lastSi+k)%segs.length,sg=segs[idx];
      if(sg.gate&&crash===0)gateCheck(sg);if(sg.ramp&&airT<=0&&crash===0&&speed>MAX*0.4){airMax=airT=Math.round(24+28*Math.min(1.3,speed/MAX));snd('whoosh');snd('swish')}
      if(idx===ni)break}lastSi=ni}
  if(airT>0){airT--;if(airT===0){snd('stomp');shake=Math.max(shake,5);addBoost(8);pop('BIG AIR! +8',GOLD)}}
  if(seg.pad!=null&&airT<=0&&crash===0&&Math.abs(px-seg.pad)<0.3){if(boostT<45){boostT=45;snd('whoosh');if(t-lastPad>90)pop('BOOST PAD!',GOLD);lastPad=t}}
  if(nz<oldPz-trackLen/2){lap++;
    if(lap>=2){lapTimes.push(lapT);if(mode==='trial'&&rec.length>20&&(!ghost||lapT<ghost.t)){ghost={t:lapT,d:rec};store.set(ghostKey(kIdx),ghost);ghostNew=true;pop('NEW BEST LAP! GHOST SAVED',GOLD)}}
    rec=[];gi=0;
    if(lap>=1&&lap<=LAPS){if(lap>1){if(!bestLap||lapT<bestLap)bestLap=lapT;}snd('check');snd('crowd');lapT=0;if(lap===LAPS){banner={txt:'FINAL LAP!',t:110};if(K.dragon&&mode!=='trial'){dragon.fury=1;setTimeout(()=>{banner={txt:'GRUMBLECLAW IS FURIOUS!',t:110};snd('roar')},1600)}}}
    if(lap>LAPS&&state==='race')finishRace()}
  if(mode==='trial'&&lap>=1&&state==='race'&&t%3===0)rec.push([Math.round(lapT*100)/100,Math.round(nz),Math.round(px*100)/100]);
  skyOff+=seg.curve*pct*0.006;
  const offRoad=(px<-1||px>1)&&airT<=0,sp=speed/MAX;
  const real=!!(window.Snd&&Snd.loopSet&&Snd.loopSet('gallop',crash>0||sp<0.03?0:(airT>0?0.12:0.3+0.85*Math.min(1,sp)),0.72+0.42*Math.min(1.3,sp)));
  if(!real&&sp>0.05&&crash===0&&airT<=0){const cyc=lerp(0.6,0.27,Math.min(1,sp));gal+=dt;const ph=gal/cyc,beats=[0,0.17,0.33];if(ph>=1){gal-=cyc;galBeat=0}while(galBeat<3&&ph>=beats[galBeat]){snd('hoof');galBeat++}}
  hum(crash>0?0:real?(offRoad?0.2:0.03):(0.05+0.2*Math.min(1,sp))+(offRoad?0.18:0),offRoad?160:180+Math.min(1.3,sp)*520);
  const pseg=findSeg(pos+PLAYER_Z);
  if(airT<=0)for(const s of [pseg,segs[(pseg.index+1)%segs.length]]){for(const h of s.haz){if(h.gone)continue;const hw=SPR[h.s].w*SPR[h.s].k*0.00714;
    if(Math.abs(px-h.o)<hw/2+0.13){if(h.ball){h.gone=true;addBoost(7);snd('coin')}
      else if(h.troll&&crash===0){h.gone=true;if(boostT>0){pop('TROLL TOSSED!',GOLD);snd('stomp');addBoost(6)}else{pop('TROLL!',RED);doCrash('troll')}}}
    else if(h.troll&&!h.near&&Math.abs(px-h.o)<hw/2+0.32&&crash===0){h.near=true;addBoost(5);pop('NEAR MISS +5',GOLD);snd('whoosh')}}}
  if(t%2===0)for(let k=0;k<30;k++){const s=segs[(pseg.index+k)%segs.length];for(const h of s.haz)if(h.troll&&!h.gone){h.o+=h.dir*0.006;if(Math.abs(h.o)>0.85)h.dir*=-1}}
  if(K.dragon)updateDragon(dt);
  updateCars(dt,false);
  if(airT<=0)collideCars(dt);
  if(rammed&&--rammed.t<=0)rammed=null;
  if(state==='race'&&mode!=='trial'){const p=place();if(p!==lastPl){if(++plHold>12){if(p<lastPl&&raceT>4)pop(p===1?'INTO THE LEAD!':'UP TO '+ord(p).toUpperCase(),p===1?GOLD:'#ffffff');lastPl=p;plHold=0}}else plHold=0}
  if(state==='done'&&speed<10&&!results)showResults();
}
let crashWhy=[];function doCrash(why){crashWhy.push(why||'?');crash=D().crash;speed=Math.min(speed,MAX*0.25);shake=14;snd('crash');setTimeout(()=>snd('neigh'),180);boostT=0;airT=0;slow=Math.max(slow,20)}
function useBoost(){if(state!=='race'||crash>0||boostT>0)return;if(boost<34){pop('FILL YOUR BOOST: VOLLEYBALLS, JUMPS, NEAR MISSES, TAKEDOWNS','#ffffff');return}boost-=34;boostT=Math.round(150*(C().bst>1?1.25:1));snd('whip');setTimeout(()=>snd('whoosh'),120);if(R()<0.5)setTimeout(()=>snd('neigh'),200);pop('HYAH!',GOLD)}
function updateDragon(dt){dragon.t++;dragon.x=Math.sin(dragon.t*0.006)*130;
  if(state==='race'&&dragon.t%(dragon.fury?110:230)===0){const z=wrap(pz()+SEG*ri(115,150));if((dragon.drops=(dragon.drops||0)+1)%3===1)snd('roar');fires.push({z,o:R()*1.6-0.8,h:1,burn:0})}
  for(const f of fires){if(f.h>0){f.h-=1/75;if(f.h<=0){f.h=0;f.burn=200;const s=findSeg(f.z);s.haz.push({s:'fire',o:f.o,fire:true,f});snd('boom')}}else if(f.burn>0){f.burn--;if(f.burn===0){const s=findSeg(f.z);s.haz=s.haz.filter(h=>h.f!==f)}}}
  fires=fires.filter(f=>f.h>0||f.burn>0);
  if(airT>0)return;const pseg=findSeg(pos+PLAYER_Z);for(const h of pseg.haz)if(h.fire&&crash===0&&Math.abs(px-h.o)<0.2){pop('SCORCHED!',RED);doCrash('fire')}}
function nearMe(c){let gap=(c.z-pz());if(gap>trackLen/2)gap-=trackLen;if(gap<-trackLen/2)gap+=trackLen;return Math.abs(gap)<SEG*40}
function updateCars(dt,frozen){const d=D();
  for(const c of cars){const old=findSeg(c.z);if(c.ramCd>0)c.ramCd--;if(c.airT>0)c.airT--;
    if(!frozen){if(c.wreck>0){c.wreck--;c.v=Math.max(c.v-MAX*dt,MAX*0.15);c.o+=c.push*0.03;c.push*=0.92}
      else{const gap=(progress(c)-myProg())/SEG,rb=gap>60?d.rb[0]:gap<-60?d.rb[1]:1,tgt=c.top*rb*(finished?0.8:1);c.v+=clamp(tgt-c.v,-ACCEL*dt,ACCEL*0.95*dt);
        c.o+=steerCar(c)*dt;c.o=clamp(c.o,-0.85,0.85)}
      const oz=c.z;c.z=wrap(c.z+c.v*dt);if(c.z<oz-trackLen/2){c.lap++;if(c.lap>LAPS&&c.done==null)c.done=raceT}}
    const nw=findSeg(c.z);if(old!==nw){const i=old.cars.indexOf(c);if(i>=0)old.cars.splice(i,1);nw.cars.push(c);
      if(!frozen){if(nw.gate)c.o=nw.gate.door;if(nw.ramp)c.airT=c.airMax=28;
        if(c.wreck===0&&c.airT<=0)for(const h of nw.haz){if((h.troll||h.fire)&&!h.gone&&Math.abs(h.o-c.o)<0.2){if(R()<0.45){c.wreck=80;c.push=R()<0.5?-1:1;if(h.troll)h.gone=true;if(nearMe(c))pop(c.name.toUpperCase()+(h.troll?' HIT A TROLL!':' GOT SCORCHED!'),'#ffffff')}else c.o+=c.o>h.o?0.25:-0.25}}}}}}
function steerCar(c){const ahead=24,cs=findSeg(c.z);let dir=0;
  for(let i=1;i<ahead;i++){const s=segs[(cs.index+i)%segs.length];if(s.gate){const dd=s.gate.door-c.o;return Math.abs(dd)<0.05?0:Math.sign(dd)*(1.2+4/i)}}
  if(c.mean&&c.ramCd<=0&&state==='race'&&D().ram>0){let dz=c.z-pz();if(dz>trackLen/2)dz-=trackLen;if(dz<-trackLen/2)dz+=trackLen;if(Math.abs(dz)<SEG*2.5&&Math.abs(px-c.o)<0.7&&Math.abs(px)<1.1){c.ramDir=Math.sign(px-c.o);return c.ramDir*1.6}}
  c.ramDir=0;
  for(let i=1;i<ahead;i++){const s=segs[(cs.index+i)%segs.length];
    if(s===findSeg(pz())&&speed<c.v&&Math.abs(px-c.o)<0.4){dir=px>0.4?-1:px<-0.4?1:(c.o>px?1:-1);return dir*(3/i+0.6)}
    for(const o of s.cars){if(o!==c&&o.v<c.v&&Math.abs(o.o-c.o)<0.4){dir=o.o>0.4?-1:o.o<-0.4?1:(c.o>o.o?1:-1);return dir*(3/i+0.6)}}}
  return c.o<-0.9?0.6:c.o>0.9?-0.6:0}
function collideCars(dt){if(crash>0)return;const me=pz(),d=D();
  for(const c of cars){let dz=c.z-me;if(dz>trackLen/2)dz-=trackLen;if(dz<-trackLen/2)dz+=trackLen;
    const lat=Math.abs(c.o-px),cw=0.23;
    const rel=dz>0?1:-1;if(c.lastRel===1&&rel===-1&&lat<cw*1.9&&lat>cw*0.9&&c.wreck===0){addBoost(6);pop('CLOSE PASS +6',GOLD);snd('whoosh')}c.lastRel=rel;
    if(c.airT>0)continue;
    if(lat<cw*0.95&&dz>-SEG*0.6&&dz<SEG*0.9){
      if(Math.abs(dz)<SEG*0.55&&steerT!==0&&Math.sign(c.o-px)===steerT&&speed>MAX*0.45&&c.wreck===0){
        c.wreck=110;c.push=steerT;c.v*=0.5;takedowns++;addBoost(18);shake=8;snd('stomp');snd('crowd');slow=50;flash=6;
        const rev=c.grudge||(rammed&&rammed.c===c);if(rev){addBoost(12);banner={txt:'REVENGE!',t:90}}
        if(raceT-lastTd<3.5){addBoost(10);banner={txt:'DOUBLE TAKEDOWN!',t:100}}else if(!rev)banner={txt:'TAKEDOWN!',t:70};lastTd=raceT;
        pop(c.name.toUpperCase()+' WRECKED!'+(rev?' +30':' +18'),GOLD)}
      else if(c.mean&&c.ramCd<=0&&c.wreck===0&&c.ramDir&&Math.abs(dz)<SEG*0.7&&!(steerT!==0&&Math.sign(c.o-px)===steerT)){
        px+=Math.sign(px-c.o||c.ramDir)*(0.22+0.1*d.ram);speed*=0.9;c.ramCd=d.ram>=2?200:300;shake=10;snd('bump');snd('crash');rammed={c,t:600};pop('RAMMED BY '+c.name.toUpperCase()+'!',RED)}
      else if(dz>0&&speed>c.v){speed=c.v*0.92;pos=wrap(c.z-PLAYER_Z-SEG*0.95);shake=6;snd('bump')}
      else if(dz<=0&&c.v>speed){c.v=speed*0.9}}}}
function finishRace(){snd('crowd');setTimeout(()=>snd('neigh'),600);if(lapT>0&&(!bestLap||lapT<bestLap))bestLap=lapT;const p=mode==='trial'?1:place();finished={t:raceT,place:p};state='done';mus(null);
  if(mode!=='trial'){const mp=myProg();photo=cars.some(c=>(c.done!=null&&raceT-c.done<0.4)||(c.done==null&&Math.abs(progress(c)-mp)<SEG*3))}
  snd(p<=3?'win':'gameover');banner={txt:mode==='trial'?'FINISH!':photo?'PHOTO FINISH! '+ord(p).toUpperCase():p<=3?'FINISH! '+ord(p).toUpperCase()+'!':'FINISHED '+ord(p).toUpperCase(),t:200}}
function showResults(){
  const fp=finished.place,unl=[];
  if(mode==='trial'){results={trial:true,laps:lapTimes.slice(),best:Math.min(...lapTimes),time:finished.t,ghostNew,unl};state='results';bi=1;return}
  const order=cars.map(c=>({name:c.name,col:c.col,set:c.set,p:progress(c),done:c.done})).concat([{name:'CRUSADERS',col:PAINTS[SV.paint][1],set:mySet(),me:true}]);
  const rest=order.filter(o=>!o.me).sort((a,b)=>(a.done!=null&&b.done!=null?a.done-b.done:a.done!=null?-1:b.done!=null?1:b.p-a.p));
  rest.splice(fp-1,0,order.find(o=>o.me));
  const won=fp<=3;const bk=best[kIdx];if(won&&!SV.mirror&&(!bk||finished.t<bk))best[kIdx]=finished.t;store.set('cvc-chariot-best',best);
  if(won&&kIdx>=unlocked&&unlocked<KINGDOMS.length-1){unlocked=kIdx+1;store.set('cvc-chariot-unlocked',unlocked);unl.push(KINGDOMS[kIdx+1].name.toUpperCase()+' unlocked for Single Race')}
  if(fp===1&&!SV.won){SV.won=1;unl.push('THUNDERHOOF chariot unlocked in the Garage!')}
  if(mode==='cup'){cupGain={};rest.forEach((o,i)=>{const g=PTS[i]||0;cupPts[o.name]=(cupPts[o.name]||0)+g;cupGain[o.name]=g})}
  saveSV();results={order:rest,place:fp,won,time:finished.t,bestLap,takedowns,photo,unl};state='results';bi=mode==='cup'?0:(won&&kIdx<KINGDOMS.length-1?2:1);
  if(mode==='single'&&won&&kIdx===KINGDOMS.length-1)window.Snd&&Snd.celebrate&&Snd.celebrate('fanfare')}
function standings(){return Object.keys(cupPts).map(n=>{const r=RIVALS.find(r=>r[0]===n);return {name:n,pts:cupPts[n],gain:cupGain[n]||0,me:n==='CRUSADERS',col:r?r[1]:PAINTS[SV.paint][1],set:r?chariotSet(r[1],'#ffffff'):mySet()}}).sort((a,b)=>b.pts-a.pts||(a.me?-1:b.me?1:0))}
function endCup(){const st=standings(),rank=st.findIndex(s=>s.me)+1,unl=[];
  if(rank===1){if(!SV.cupWon){SV.cupWon=1;unl.push('GOLDEN LANCE chariot unlocked!','MIRROR tracks unlocked!')}if(SV.diff===2&&!SV.gold){SV.gold=1;unl.push('GOLD paint unlocked for every chariot!')}}
  const bb=SV.cupBest[SV.diff];if(!bb||rank<bb)SV.cupBest[SV.diff]=rank;saveSV();
  results={cup:true,st,rank,unl};state='podium';bi=0;conf=[];snd('crowd');if(rank<=3)window.Snd&&Snd.celebrate&&Snd.celebrate('fanfare')}
const mySet=()=>chariotSet(PAINTS[SV.paint][1],PAINTS[SV.paint][2],C().horse);

/* ---------- drawing ---------- */
const fmt=s=>{const m=Math.floor(s/60),x=s-m*60;return m+':'+(x<10?'0':'')+x.toFixed(2)};
function poly(x1,y1,x2,y2,x3,y3,x4,y4,c){g.fillStyle=c;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x3,y3);g.lineTo(x4,y4);g.closePath();g.fill()}
function mix(a,b,k){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const c=[16,8,0].map(s=>Math.round(lerp((A>>s)&255,(B>>s)&255,k)));return 'rgb('+c.join(',')+')'}
function project(p,cx,cy,cz){p.camera.x=(p.world.x||0)-cx;p.camera.y=p.world.y-cy;p.camera.z=p.world.z-cz;p.screen.scale=DEPTH/p.camera.z;p.screen.x=Math.round(OW/2+p.screen.scale*p.camera.x*OW/2);p.screen.y=Math.round(OH/2-p.screen.scale*p.camera.y*OH/2);p.screen.w=Math.round(p.screen.scale*ROAD_W*OW/2)}
function background(){
  const sk=K.sky,hz=OH*0.55;for(let i=0;i<4;i++){g.fillStyle=sk[i];g.fillRect(0,Math.floor(i*hz/4),OW,Math.ceil(hz/4)+1)}g.fillStyle=sk[3];g.fillRect(0,hz-2,OW,OH-hz+2);
  if(K.night){for(let i=0;i<60;i++){const x=(i*73+Math.floor(skyOff*20))%OW,y=(i*37)%70;g.fillStyle=i%7?'#9fb3d9':'#ffffff';g.fillRect((x+OW)%OW,y,1,1)}
    for(let b=0;b<3;b++){g.fillStyle=['rgba(80,255,170,.16)','rgba(60,220,200,.12)','rgba(150,110,255,.1)'][b];for(let x=0;x<OW;x+=2){const y=22+b*9+Math.sin((x+skyOff*40)*0.03+b+t*0.01)*8;g.fillRect(x,y,2,10+b*2)}}}
  if(K.dragon){const dx=Math.round(OW/2+dragon.x),dy=Math.round((dragon.fury?44:54)+Math.sin(dragon.t*0.03)*6),up=Math.sin(dragon.t*(dragon.fury?0.32:0.22))>0,dir=Math.cos(dragon.t*0.006)>0?1:-1,d=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(dir>0?dx+x:dx-x-w,dy+y,w,h)},B='#4a1018',Dk='#2a070c';
    d(-16,0,26,7,B);d(-16,5,24,2,'#c0392b');d(-28,2,13,3,B);d(-33,0,6,3,B);d(8,-4,7,6,B);d(14,-3,6,4,B);d(18,-2,3,1,'#ff9a3a');d(10,-7,2,3,Dk);d(13,-7,2,3,Dk);
    if(up){d(-10,-14,8,14,Dk);d(-3,-18,7,18,Dk);d(-12,-16,4,3,Dk)}else{d(-12,6,8,9,Dk);d(-4,6,8,12,Dk)}
    d(-6,7,2,4,B);d(4,7,2,4,B);if((dragon.t>>3)%(dragon.fury?3:6)===0){d(21,-3,6,2,'#ff7a1a');d(26,-4,4,4,'#ffcf3a')}}
  const layer=(col,amp,base,par,seed)=>{g.fillStyle=col;const o=skyOff*par;for(let x=0;x<OW;x+=2){const w=(x/OW*6.283*2+o+seed);const y=base-Math.abs(Math.sin(w))*amp-Math.abs(Math.sin(w*2.3+seed))*amp*0.4;g.fillRect(x,y,2,hz-y+60)}};
  layer(K.hills2,26,hz,0.6,1);layer(K.hills,16,hz+4,1.2,3);
  if(kIdx===3){g.fillStyle='#2a1218';const o=(skyOff*90)%OW;for(let i=0;i<14;i++){const bx=((i*31+o)%(OW+40)+OW+40)%(OW+40)-20,bh=18+((i*53)%26);g.fillRect(bx,hz+4-bh,14+(i%3)*4,bh);if(i%4===0){g.fillRect(bx+4,hz+4-bh-8,3,8)}}}
  if(kIdx===0){g.fillStyle='#4a4366';const o=(skyOff*70)%OW;for(let i=0;i<3;i++){const bx=((i*150+o)%(OW+60)+OW+60)%(OW+60)-30;g.fillRect(bx,hz-18,22,18);g.fillRect(bx-4,hz-26,7,26);g.fillRect(bx+19,hz-24,7,24)}}
}
function sprite(sp,scale,x,y,offX,clipY){if(!sp)return;const dw=sp.w*sp.k*scale*SK,dh=sp.h*sp.k*scale*SK;let dx=x+dw*offX,dy=y-dh;if(dw<1||dw>OW*3)return;
  const clipH=clipY?Math.max(0,dy+dh-clipY):0;if(clipH>=dh)return;g.drawImage(sp.c,0,0,sp.w,sp.h-sp.h*clipH/dh,Math.round(dx),Math.round(dy),Math.round(dw),Math.round(dh-clipH))}
function drawGate(s){const p=s.p1.screen,w=p.w,x0=p.x,y=p.y,h=w*0.95,dh=w*0.62,dw=w*D().door,dx=x0+s.gate.door*w,C2=GATECOL[s.gate.kind];if(w<2)return;
  g.save();g.beginPath();g.rect(0,0,OW,s.clip);g.clip();g.globalAlpha=1-s.fog*0.6;
  const L=x0-w*1.75,Rr=x0+w*1.75;g.fillStyle=C2[0];g.fillRect(L,y-h,dx-dw-L,h);g.fillRect(dx+dw,y-h,Rr-dx-dw,h);g.fillRect(dx-dw,y-h,dw*2,h-dh);
  g.fillStyle=C2[1];const bh=Math.max(2,h/7);for(let yy=y-h+bh;yy<y;yy+=bh){g.fillRect(L,yy,dx-dw-L,Math.max(1,bh/6));g.fillRect(dx+dw,yy,Rr-dx-dw,Math.max(1,bh/6))}
  const cw=Math.max(2,w/7);for(let xx=L;xx<Rr;xx+=cw*2)g.fillRect(xx,y-h-cw*0.8,cw,cw*0.8);
  g.fillStyle=C2[2];const fw=Math.max(1,w/30);g.fillRect(dx-dw-fw,y-dh-fw,dw*2+fw*2,fw);g.fillRect(dx-dw-fw,y-dh,fw,dh);g.fillRect(dx+dw,y-dh,fw,dh);
  if(s.gate.kind===3){g.fillStyle=GOLD;g.fillRect(x0-w*0.15,y-h+bh*0.6,w*0.3,bh*0.9)}g.restore()}
function render(){
  g.imageSmoothingEnabled=false;
  if(!K){K=KINGDOMS[sel];buildTrack(sel)}
  background();tags=[];
  const base=findSeg(pos),bpct=(pos%SEG)/SEG,pseg=findSeg(pos+PLAYER_Z),ppct=((pos+PLAYER_Z)%SEG)/SEG,py=lerp(pseg.p1.world.y,pseg.p2.world.y,ppct);
  let maxy=OH,x=0,dx=-(base.curve*bpct);const cx=px*ROAD_W,cy=py+CAM_H;
  for(let n=0;n<DRAW;n++){const s=segs[(base.index+n)%segs.length],looped=s.index<base.index,fog=Math.pow(n/DRAW,1.6);s.clip=maxy;s.fog=fog;
    project(s.p1,cx-x,cy,pos-(looped?trackLen:0));project(s.p2,cx-x-dx,cy,pos-(looped?trackLen:0));x+=dx;dx+=s.curve;
    if(s.p1.camera.z<=DEPTH||s.p2.screen.y>=s.p1.screen.y||s.p2.screen.y>=maxy)continue;
    const p1=s.p1.screen,p2=s.p2.screen,c=s.color,f=k=>mix(k,K.fog,fog*0.85);
    g.fillStyle=f(K.grass[c]);g.fillRect(0,p2.y,OW,p1.y-p2.y+1);
    const r1=p1.w/6,r2=p2.w/6;poly(p1.x-p1.w-r1,p1.y,p1.x-p1.w,p1.y,p2.x-p2.w,p2.y,p2.x-p2.w-r2,p2.y,f(K.rumble[c]));poly(p1.x+p1.w+r1,p1.y,p1.x+p1.w,p1.y,p2.x+p2.w,p2.y,p2.x+p2.w+r2,p2.y,f(K.rumble[c]));
    poly(p1.x-p1.w,p1.y,p1.x+p1.w,p1.y,p2.x+p2.w,p2.y,p2.x-p2.w,p2.y,f(s.ramp?'#8a5a2a':K.road[c]));
    if(s.finish||s.index===3){const sq=8;for(let k=0;k<sq;k++){const a=lerp(-1,1,k/sq),b=lerp(-1,1,(k+1)/sq);poly(p1.x+p1.w*a,p1.y,p1.x+p1.w*b,p1.y,p2.x+p2.w*b,p2.y,p2.x+p2.w*a,p2.y,(k+(s.index===3?1:0))%2?'#ffffff':'#111111')}}
    else if(s.ramp){for(let k=0;k<6;k++){const a=lerp(-1,1,k/6)+0.02,b=lerp(-1,1,(k+1)/6)-0.02;poly(p1.x+p1.w*a,p1.y,p1.x+p1.w*b,p1.y,p2.x+p2.w*b,p2.y,p2.x+p2.w*a,p2.y,f(k%2?'#a8743a':'#b98446'))}}
    else if(c){const lw1=p1.w/40,lw2=p2.w/40;for(let l=1;l<LANES;l++){const a=-1+2*l/LANES;poly(p1.x+p1.w*a-lw1/2,p1.y,p1.x+p1.w*a+lw1/2,p1.y,p2.x+p2.w*a+lw2/2,p2.y,p2.x+p2.w*a-lw2/2,p2.y,f(K.lane))}}
    if(s.pad!=null){const a=s.pad-0.26,b=s.pad+0.26,on=((s.index+(t>>2))%3)===0;poly(p1.x+p1.w*a,p1.y,p1.x+p1.w*b,p1.y,p2.x+p2.w*b,p2.y,p2.x+p2.w*a,p2.y,f(on?'#fff3a0':GOLD));const m=(a+b)/2;poly(p1.x+p1.w*(m-0.08),p1.y,p1.x+p1.w*(m+0.08),p1.y,p2.x+p2.w*(m+0.02),p2.y,p2.x+p2.w*(m-0.02),p2.y,f(on?GOLD:'#c48a10'))}
    maxy=p1.y}
  let gz=null,gpx=0;if(ghost&&mode==='trial'&&lap>=1&&state!=='title'){const d=ghost.d;while(gi<d.length-1&&d[gi+1][0]<=lapT)gi++;if(gi<d.length-1){gz=d[gi][1];gpx=d[gi][2]}}
  for(let n=DRAW-1;n>0;n--){const s=segs[(base.index+n)%segs.length];if(s.p1.camera.z<=DEPTH)continue;const sc=s.p1.screen.scale;
    for(const sp of s.sprites){sprite(SPR[sp.s],sc,s.p1.screen.x+sc*sp.o*ROAD_W*OW/2,s.p1.screen.y,sp.o<0?-1:0,s.clip)}
    if(s.gate)drawGate(s);
    for(const h of s.haz){if(h.gone)continue;const spr=SPR[h.s];const hx=s.p1.screen.x+sc*h.o*ROAD_W*OW/2;
      if(h.troll){const bob=Math.sin(t*0.2+h.o*10)>0?1:0;sprite(spr,sc,hx,s.p1.screen.y-bob,-0.5,s.clip)}
      else if(h.ball){sprite(spr,sc,hx,s.p1.screen.y-sc*SK*6,-0.5,s.clip)}
      else sprite(spr,sc,hx,s.p1.screen.y,-0.5,s.clip)}
    for(const f of fires){if(f.h>0&&findSeg(f.z)===s){const fx=s.p1.screen.x+sc*f.o*ROAD_W*OW/2,rad=Math.max(1,sc*SK*14*(1.1-f.h));g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(fx,s.p1.screen.y,rad,rad*0.35,0,0,7);g.fill();
      sprite(SPR.fire,sc,fx,s.p1.screen.y-f.h*sc*SK*160,-0.5,0)}}
    if(gz!=null&&findSeg(gz)===s){g.globalAlpha=0.45;sprite({c:chFrame(chariotSet('#ffffff','#ffffff',['#dddddd','#ffffff']),(t>>3)%2,0),w:36,h:30,k:1.9},sc,s.p1.screen.x+sc*gpx*ROAD_W*OW/2,s.p1.screen.y,-0.5,s.clip);g.globalAlpha=1}
    for(const c of s.cars){const pct=(c.z%SEG)/SEG,csc=lerp(s.p1.screen.scale,s.p2.screen.scale,pct),cxs=lerp(s.p1.screen.x,s.p2.screen.x,pct)+csc*c.o*ROAD_W*OW/2,cys=lerp(s.p1.screen.y,s.p2.screen.y,pct);
      const lean=c.wreck>0?(t>>2)%3-1:Math.sign(s.curve)*(Math.abs(s.curve)>2?1:0);const fr=c.wreck>0?0:((t+c.name.length*3)>>3)%2;
      const lift=(c.wreck>0?Math.abs(Math.sin(c.wreck*0.3))*csc*SK*10:0)+(c.airT>0?Math.sin(Math.PI*(1-c.airT/c.airMax))*csc*SK*40:0);
      sprite({c:chFrame(c.set,fr,lean),w:36,h:30,k:1.9},csc,cxs,cys-lift,-0.5,s.clip);
      if(n<40&&c.done==null&&cys<s.clip)tags.push({x:cxs*2,y:(cys-lift-30*1.9*csc*SK)*2-6,name:c.name,col:c.col,gr:c.grudge,big:n<14})}}
  const bounce=(speed>0&&airT<=0?((t>>2)%2):0)+(px<-1||px>1?(t%2):0),pl=mySet();
  const lean=crash>0?((t>>2)%3)-1:steerT!==0?steerT:Math.abs(pseg.curve)>3?Math.sign(pseg.curve):0,fr=speed>MAX*0.05?((t>>(boostT>0?2:3))%2):0;
  const PS2=2.1,pw=36*PS2,ph=30*PS2,pxs=OW/2-pw/2+(crash>0?Math.sin(crash*0.5)*6:0),lift=airT>0?Math.sin(Math.PI*(1-airT/airMax))*(26+26*Math.min(1,speed/MAX)):0,pys=OH-ph-2-bounce-lift;
  if(lift>0){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(OW/2,OH-5,pw*0.4*(1-lift/60),5,0,0,7);g.fill()}
  g.drawImage(chFrame(pl,fr,lean),Math.round(pxs),Math.round(pys),pw,ph);
  dust.forEach(d=>{g.fillStyle=d.c;g.fillRect(Math.round(d.x),Math.round(d.y),2,2)});
  if(boostT>0){g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<10;i++){const a=(i/10)*6.283+t*0.1,r1=60+((t*7+i*13)%60);g.fillRect(OW/2+Math.cos(a)*r1*1.6,OH/2+Math.sin(a)*r1*0.8,2,2)}}
}
function txt(s,x,y,size,align,col,font,maxW){const fam=font||'Anton, Impact, sans-serif';ctx.font=size+'px '+fam;if(maxW){let sz=size;while(sz>8&&ctx.measureText(s).width>maxW){sz--;ctx.font=sz+'px '+fam}size=sz}ctx.textAlign=align||'center';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y)}
function wrapT(s,x,y,maxW,lh,size,col){ctx.font=size+'px Anton, Impact, sans-serif';const words=s.split(' ');let line='',yy=y;for(const w of words){const tl=line?line+' '+w:w;if(ctx.measureText(tl).width>maxW&&line){txt(line,x,yy,size,'center',col);line=w;yy+=lh}else line=tl}if(line)txt(line,x,yy,size,'center',col);return yy+lh}
function button(r,label,on,dis,cur){ctx.fillStyle=dis?'#333':on?RED:'#000';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.strokeStyle=cur?GOLD:dis?'#666':'#fff';ctx.lineWidth=cur?4:3;ctx.stroke();txt(label,r.x+r.w/2,r.y+r.h/2+8,r.h<46?18:22,'center',dis?'#888':'#fff',undefined,r.w-16)}
const KBTN=i=>({x:40+(i%2)*370,y:150+Math.floor(i/2)*92,w:350,h:80});
const RB3=[{x:60,y:392,w:220,h:46},{x:290,y:392,w:220,h:46},{x:520,y:392,w:220,h:46}];
function btns(){const L=[];
  if(state==='title'){[['CRUSADE CUP','All 4 kingdoms. Most points wins the trophy.',startCup],['SINGLE RACE','Pick a kingdom and race the pack.',()=>{mode='single';state='kingdoms';bi=Math.min(sel,unlocked)}],['TIME TRIAL','Race your own ghost and beat your best lap.',()=>{mode='trial';state='kingdoms';bi=Math.min(sel,unlocked)}],['GARAGE','Chariot: '+C().name+'  ·  '+PAINTS[SV.paint][0],()=>{state='garage';gc=SV.car}]].forEach((b,i)=>L.push({r:KBTN(i),label:b[0],sub:b[1],act:b[2],big:1}));
    DIFFS.forEach((d,i)=>L.push({r:{x:40+i*126,y:352,w:116,h:40},label:d.name,on:SV.diff===i,act:()=>{SV.diff=i;saveSV();snd('key')}}));
    if(SV.cupWon)L.push({r:{x:W-250,y:352,w:210,h:40},label:'MIRROR: '+(SV.mirror?'ON':'OFF'),on:!!SV.mirror,act:()=>{SV.mirror=SV.mirror?0:1;saveSV();buildTrack(sel);snd('key')}});return L}
  if(state==='kingdoms'){KINGDOMS.forEach((k,i)=>{const lock=i>unlocked;const g2=mode==='trial'&&store.get(ghostKey(i),null);L.push({r:KBTN(i),label:(i+1)+'. '+k.name.toUpperCase()+(lock?'  (LOCKED)':''),sub:lock?'Finish top 3 in '+KINGDOMS[i-1].name+' to unlock':mode==='trial'?(g2?'Ghost best lap '+fmt(g2.t):'No ghost yet. Set a time!'):k.sub+(best[i]?'  ·  Best '+fmt(best[i]):''),big:1,dis:lock,act:()=>{if(lock){snd('wrong');return}startRace(i)}})});
    L.push({r:{x:20,y:16,w:110,h:40},label:'◀ BACK',act:()=>{state='title';snd('click')}});return L}
  if(state==='garage'){L.push({r:{x:24,y:150,w:64,h:110},label:'◀',act:()=>{gc=(gc+3)%4;snd('key');if(carOK(gc)){SV.car=gc;saveSV()}}},{r:{x:W-88,y:150,w:64,h:110},label:'▶',act:()=>{gc=(gc+1)%4;snd('key');if(carOK(gc)){SV.car=gc;saveSV()}}},
      {r:{x:W/2-230,y:392,w:220,h:46},label:'PAINT: '+PAINTS[SV.paint][0],act:()=>{let p=SV.paint;do{p=(p+1)%4}while(!paintOK(p));SV.paint=p;saveSV();snd('key')}},{r:{x:W/2+10,y:392,w:220,h:46},label:'DONE',on:1,act:()=>{if(!carOK(gc))gc=SV.car;state='title';snd('click')}});return L}
  if(state==='results'){if(mode==='cup')L.push({r:RB3[1],label:'STANDINGS',on:1,act:()=>{state='standings';bi=0;snd('click')}});
    else{const next=mode==='single'&&results.won&&kIdx<KINGDOMS.length-1&&kIdx+1<=unlocked;L.push({r:RB3[0],label:'MAIN MENU',act:toTitle},{r:RB3[1],label:mode==='trial'?'TRY AGAIN':'RACE AGAIN',on:!next,act:()=>startRace(kIdx)});if(next)L.push({r:RB3[2],label:'NEXT KINGDOM',on:1,act:()=>startRace(kIdx+1)})}return L}
  if(state==='standings'){L.push({r:RB3[1],label:cupI>=3?'TROPHY CEREMONY':'NEXT RACE',on:1,act:()=>{if(cupI>=3)endCup();else{cupI++;startRace(cupI)}}});return L}
  if(state==='podium'){L.push({r:RB3[1],label:'MAIN MENU',on:1,act:toTitle});return L}
  if(state==='paused'){L.push({r:{x:W/2-150,y:250,w:300,h:52},label:'KEEP RACING',on:1,act:()=>{state=pausedFrom;if(state==='race')mus('race')}},{r:{x:W/2-150,y:316,w:300,h:52},label:'QUIT TO MENU',act:toTitle});return L}
  return L}
function toTitle(){window.Snd&&Snd.stopSample&&Snd.stopSample('fanfare');state='title';results=null;mus(null);mi=0;snd('click');K=KINGDOMS[sel];mode='single';buildTrack(sel)}
function drawBtns(cur){btns().forEach((b,i)=>{if(b.big){const r=b.r,on=i===cur;ctx.fillStyle=b.dis?'#222':on?RED:'#000';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.strokeStyle=on?GOLD:b.dis?'#555':'#fff';ctx.lineWidth=on?4:2;ctx.stroke();
    txt(b.label,r.x+20,r.y+34,24,'left',b.dis?'#888':'#fff',undefined,r.w-36);txt(b.sub,r.x+20,r.y+60,13,'left',b.dis?'#777':'#e8e8e8','Montserrat, sans-serif',r.w-36)}else button(b.r,b.label,b.on,b.dis,i===cur)})}
function podiumDraw(list,cx,by,sc){const spots=[[1,cx-150*sc,58],[0,cx,84],[2,cx+150*sc,40]];ctx.imageSmoothingEnabled=false;
  spots.forEach(([k,x,h])=>{const o=list[k];if(!o)return;const hh=h*sc;ctx.fillStyle=k===0?GOLD:k===1?'#c0c4cc':'#c8803a';ctx.fillRect(x-60*sc,by-hh,120*sc,hh);ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.strokeRect(x-60*sc,by-hh,120*sc,hh);
    txt(String(k+1),x,by-hh/2+14*sc,34*sc,'center','#000','BPimperial, Impact, sans-serif');const cw=36*3*sc,ch2=30*3*sc;ctx.drawImage(chFrame(o.set,(t>>3)%2,0),x-cw/2,by-hh-ch2,cw,ch2);
    txt(o.name.toUpperCase(),x,by+18*sc,15*sc,'center',o.me?GOLD:'#fff')})}
function drawChariotBig(set,x,y,s){ctx.imageSmoothingEnabled=false;ctx.drawImage(chFrame(set,(t>>3)%2,0),x-18*s,y-30*s,36*s,30*s)}
function draw(){
  const sh=shake?(R()-.5)*shake*0.6:0;
  render();ctx.imageSmoothingEnabled=false;
  if(slow>0&&state==='race'){const z=1.1;ctx.drawImage(off,OW*(1-1/z)/2,OH*(1-1/z),OW/z,OH/z,sh,sh,W,H)}else ctx.drawImage(off,sh,sh,W,H);
  if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(flash/10)+')';ctx.fillRect(0,0,W,H)}
  if(state==='title'){ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,W,H);txt('CRUSADER CHARIOT',W/2,64,46,'center','#fff','BPimperial, Impact, sans-serif');txt('Race through the four kingdoms of the Crusaders world.',W/2,98,17,'center','#ddd','Montserrat, sans-serif',W-40);
    txt('Cup wins: '+(SV.cupBest[SV.diff]===1?'yes on '+DIFFS[SV.diff].name:'not yet on '+DIFFS[SV.diff].name)+(SV.cupWon?'':'   ·   Win the Cup to unlock more'),W/2,126,14,'center',GOLD,'Montserrat, sans-serif',W-40);
    drawBtns(mi);txt(DIFFS[SV.diff].desc,W/2,416,15,'center','#e8e8e8','Montserrat, sans-serif',W-40);txt('Arrows to choose, Space or Enter to pick. Or just tap.',W/2,H-10,13,'center','#bbb','Montserrat, sans-serif',W-40);return}
  if(state==='kingdoms'){ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,W,H);txt(mode==='trial'?'TIME TRIAL':'SINGLE RACE',W/2,70,44,'center','#fff','BPimperial, Impact, sans-serif');
    txt(mode==='trial'?'No rivals. Beat your ghost: the see-through chariot is your best lap.':'Finish in the top 3 to unlock the next kingdom.  ·  '+DIFFS[SV.diff].name+(SV.mirror?'  ·  MIRROR':''),W/2,108,16,'center','#ddd','Montserrat, sans-serif',W-40);drawBtns(bi);return}
  if(state==='garage'){ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(0,0,W,H);const cr=CARS[gc],ok=carOK(gc);txt('GARAGE',W/2,44,36,'center','#fff','BPimperial, Impact, sans-serif');
    if(ok)drawChariotBig(chariotSet(PAINTS[SV.paint][1],PAINTS[SV.paint][2],cr.horse),W/2,262,4.3);else{ctx.globalAlpha=.25;drawChariotBig(chariotSet('#000000','#000000',['#000000','#111111']),W/2,262,4.3);ctx.globalAlpha=1;txt('LOCKED',W/2,205,40,'center','#888','BPimperial, Impact, sans-serif')}
    txt(cr.name,W/2,82,28,'center',ok?GOLD:'#888');txt(ok?cr.sub:cr.lock,W/2,106,16,'center','#e8e8e8','Montserrat, sans-serif',W-40);
    ['SPEED','ACCEL','GRIP','BOOST'].forEach((n,k)=>{const x0=W/2-330+k*170;txt(n,x0+50,298,14,'right');for(let j=0;j<5;j++){ctx.fillStyle=j<cr.stats[k]?RED:'#333';ctx.fillRect(x0+58+j*18,288,14,10)}});
    txt(ok&&SV.car===gc?'SELECTED':'',W/2,330,18,'center',GOLD);txt(SV.gold?'':'GOLD paint: win the Cup on HARD',W/2,360,14,'center','#bbb','Montserrat, sans-serif',W-40);drawBtns(-1);return}
  if(state!=='podium'&&state!=='standings'){
  if(mode==='trial'){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,W,52);txt('TIME TRIAL',20,36,26,'left',GOLD);
    if(ghost&&lap>=1&&state==='race'){const d=ghost.d,mz=pz();let gt=null;for(let i=0;i<d.length;i++)if(d[i][1]>=mz&&d[i][1]-mz<SEG*20){gt=d[i][0];break}if(gt!=null){const dl=lapT-gt;txt((dl<0?'-':'+')+Math.abs(dl).toFixed(2),190,36,22,'left',dl<0?'#7fe07f':'#ff6a6a')}}}
  else{const p=place();ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,W,52);txt(ord(p).toUpperCase(),20,42,40,'left',p<=3?GOLD:'#fff');txt('OF 8',20+ctx.measureText(ord(p).toUpperCase()).width+10,40,16,'left','#ddd');}
  txt('LAP '+Math.min(Math.max(lap,1),LAPS)+'/'+LAPS,W/2,24,20);txt(fmt(mode==='trial'&&lap>=1?lapT:raceT),W/2,46,18,'center','#ddd');
  txt(Math.round(speed/MAX*48)+' MPH',W-20,26,22,'right',boostT>0?GOLD:'#fff');
  ctx.fillStyle='#000';ctx.fillRect(W-170,34,150,12);ctx.fillStyle=boost>=34?GOLD:'#777';ctx.fillRect(W-168,36,146*boost/100,8);ctx.fillStyle='#000';ctx.fillRect(W-168+146*0.34,34,2,12);ctx.fillRect(W-168+146*0.68,34,2,12);txt('BOOST',W-176,45,13,'right');
  if(mode!=='trial'){const tx0=240,tw=320,ty=62;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(tx0-6,ty-6,tw+12,12);
    const tot=LAPS*trackLen;cars.forEach(c=>{const f=clamp(progress(c)/tot,0,1);ctx.fillStyle=c.col;ctx.fillRect(tx0+f*tw-3,ty-3,6,6)});ctx.fillStyle=RED;const mf=clamp(myProg()/tot,0,1);ctx.fillRect(tx0+mf*tw-5,ty-5,10,10);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(tx0+mf*tw-5,ty-5,10,10);
    if(mode==='cup'&&state!=='count')txt('CUP RACE '+(cupI+1)+' OF 4',W/2,86,13,'center',GOLD)}
  if(state==='race')tags.forEach(tg=>{txt(tg.name.toUpperCase()+(tg.gr?' !':''),tg.x,tg.y,tg.big?14:11,'center',tg.gr?'#ff6a6a':'#ffffff')});
  pops.slice(-3).forEach((q,i)=>{ctx.globalAlpha=Math.min(1,q.t/20);txt(q.txt,W/2,140+i*28,20,'center',q.col);ctx.globalAlpha=1});
  if(banner&&banner.t>0&&(state==='race'||state==='done'||state==='count')){ctx.globalAlpha=Math.min(1,banner.t/20);txt(banner.txt,W/2,206,banner.txt.length>16?42:54,'center','#fff','BPimperial, Impact, sans-serif');ctx.globalAlpha=1}
  if(state==='count'){const n=Math.ceil(cd/60);txt(n>0?String(n):'',W/2,300,80,'center',GOLD,'BPimperial, Impact, sans-serif');txt((mode==='cup'?'CUP RACE '+(cupI+1)+': ':'')+KINGDOMS[kIdx].name.toUpperCase()+(mirror?' (MIRROR)':''),W/2,118,30,'center','#fff','BPimperial, Impact, sans-serif');
    if(mode==='trial')txt(ghost?'Beat your ghost: best lap '+fmt(ghost.t):'Set a lap time. Your best lap becomes your ghost.',W/2,150,17,'center','#eee','Montserrat, sans-serif',W-40);
    else{const gr=cars.find(c=>c.grudge);txt('GRUDGE MATCH: '+gr.name.toUpperCase(),W/2,152,20,'center','#ff6a6a');wrapT('“'+TAUNTS[gr.idx]+'”',W/2,178,600,22,17,'#ffffff')}}
  }
  if(state==='paused'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,200,50,'center','#fff','BPimperial, Impact, sans-serif');drawBtns(bi);return}
  if(state==='results'){const r=results;ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(0,0,W,H);
    if(r.trial){txt('TIME TRIAL: '+KINGDOMS[kIdx].name.toUpperCase(),W/2,60,34,'center',GOLD,'BPimperial, Impact, sans-serif');r.laps.forEach((l,i)=>txt('LAP '+(i+1)+':  '+fmt(l)+(l===r.best?'  ★':''),W/2,120+i*34,24,'center',l===r.best?GOLD:'#fff'));
      txt(r.ghostNew?'NEW BEST LAP! Your ghost has been saved.':'Ghost best lap: '+(ghost?fmt(ghost.t):'none'),W/2,230,20,'center',r.ghostNew?'#7fe07f':'#ddd');drawBtns(bi);return}
    const champ=mode==='single'&&r.won&&kIdx===KINGDOMS.length-1;
    txt(mode==='cup'?'CUP RACE '+(cupI+1)+': '+ord(r.place).toUpperCase()+' PLACE':champ?'CHAMPION OF THE FOUR KINGDOMS!':r.won?ord(r.place).toUpperCase()+' PLACE! '+KINGDOMS[kIdx].name.toUpperCase()+' CONQUERED':ord(r.place).toUpperCase()+' PLACE',W/2,46,champ?32:30,'center',r.won?GOLD:'#fff','BPimperial, Impact, sans-serif');
    txt('Time '+fmt(r.time)+(r.bestLap?'  ·  Best lap '+fmt(r.bestLap):'')+'  ·  Takedowns '+r.takedowns+(r.photo?'  ·  PHOTO FINISH':''),W/2,74,15,'center','#ddd','Montserrat, sans-serif',W-40);
    podiumDraw(r.order.slice(0,3).map(o=>({name:o.name,set:o.set,me:o.me})),190,330,0.8);
    r.order.forEach((o,i)=>{const y=106+i*32;ctx.fillStyle=o.me?'rgba(205,11,63,.55)':'rgba(255,255,255,.06)';ctx.fillRect(400,y-21,360,27);ctx.fillStyle=o.col;ctx.fillRect(410,y-15,14,14);txt(ord(i+1),440,y,16,'left',i<3?GOLD:'#fff');txt(o.name.toUpperCase(),484,y,16,'left',o.me?'#fff':'#ddd');if(mode==='cup')txt('+'+(PTS[i]||0),750,y,16,'right',GOLD)});
    (r.unl||[]).forEach((u,i)=>txt('NEW: '+u,W/2,374-i*17,14,'center','#7fd0ff'));drawBtns(bi);return}
  if(state==='standings'){ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(0,0,W,H);txt('CRUSADE CUP STANDINGS',W/2,50,34,'center',GOLD,'BPimperial, Impact, sans-serif');txt('After race '+(cupI+1)+' of 4  ·  '+DIFFS[SV.diff].name,W/2,76,15,'center','#ddd','Montserrat, sans-serif',W-40);
    standings().forEach((o,i)=>{const y=110+i*32;ctx.fillStyle=o.me?'rgba(205,11,63,.55)':'rgba(255,255,255,.06)';ctx.fillRect(170,y-21,460,27);ctx.fillStyle=o.col;ctx.fillRect(180,y-15,14,14);txt(ord(i+1),210,y,16,'left',i<3?GOLD:'#fff');txt(o.name.toUpperCase(),256,y,16,'left');txt(o.pts+' PTS',600,y,16,'right',GOLD);txt('+'+o.gain,622,y,13,'right','#9fd')});
    drawBtns(bi);return}
  if(state==='podium'){const r=results;ctx.fillStyle='rgba(0,0,0,.82)';ctx.fillRect(0,0,W,H);conf.forEach(c=>{ctx.fillStyle=c.c;ctx.fillRect(c.x,c.y,5,5)});
    txt(r.rank===1?'CRUSADE CUP CHAMPIONS!':'CRUSADE CUP: '+ord(r.rank).toUpperCase()+' PLACE',W/2,50,r.rank===1?40:34,'center',r.rank===1?GOLD:'#fff','BPimperial, Impact, sans-serif');
    txt(DIFFS[SV.diff].name+(SV.mirror?'  ·  MIRROR':'')+'  ·  '+r.st.find(s=>s.me).pts+' points',W/2,78,16,'center','#ddd','Montserrat, sans-serif',W-40);
    podiumDraw(r.st.slice(0,3),W/2,330,1);r.unl.forEach((u,i)=>txt('NEW: '+u,W/2,110+i*22,17,'center','#7fd0ff'));if(r.rank>1&&!r.unl.length)txt('Win the Cup to unlock the Golden Lance and Mirror tracks.',W/2,112,16,'center','#ddd','Montserrat, sans-serif',W-40);drawBtns(bi);return}
}

/* ---------- loop and input ---------- */
function frame(ts){raf=0;if(!active)return;let dt=Math.min(0.05,(ts-(last||ts))/1000)||1/60;last=ts;
  if(state!=='race'&&state!=='done'){hum(0);window.Snd&&Snd.loopStop&&Snd.loopStop('gallop')}
  if(slow>0){slow--;dt*=0.35}
  if(state==='podium'){if(t%2===0)conf.push({x:R()*W,y:-6,vy:1.5+R()*2,vx:R()-.5,c:[RED,GOLD,'#fff','#7fd0ff'][Math.floor(R()*4)]});conf.forEach(c=>{c.x+=c.vx;c.y+=c.vy});conf=conf.filter(c=>c.y<H)}
  let acc=dt;while(acc>0){const d=Math.min(acc,1/60);if(state==='race'||state==='done'||state==='count')update(d);else t++;acc-=d}
  draw();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active){last=0;raf=requestAnimationFrame(frame)}}
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
const MENU=new Set(['title','kingdoms','garage','results','standings','podium','paused']);
function curIdx(){return state==='title'?mi:bi}
function setIdx(v){if(state==='title')mi=v;else bi=v}
function nav(dx,dy){const L=btns();if(!L.length)return;if(state==='garage'){if(dx)L[dx<0?0:1].act();else if(dy)L[2].act();return}
  let i=curIdx();if(i<0||i>=L.length)i=0;
  if(dy&&L[i].big){const ni=i+dy*2;if(ni>=0&&ni<L.length&&(L[ni].big||dy>0))i=Math.min(ni,L.length-1);else if(dy>0)i=L.findIndex(b=>!b.big)}
  else if(dy&&!L[i].big){if(dy>0)return;const bigs=L.map((b,k)=>b.big?k:-1).filter(k=>k>=0);if(bigs.length)i=bigs[bigs.length-1]}
  else i=(i+(dx||dy)+L.length)%L.length;
  setIdx(i);snd('key')}
function press(p){
  if(state==='race'||state==='count'){if(state==='race'&&!p)useBoost();return}
  const L=btns();if(p){for(let i=0;i<L.length;i++)if(inR(p,L[i].r)){setIdx(i);L[i].act();return}return}
  if(state==='garage'){L[3].act();return}
  const i=curIdx();if(L[i])L[i].act()}
const KM={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowDown:'brake',s:'brake',S:'brake'};
const BOOSTK=new Set([' ','Shift','j','J','Enter']),GOK=new Set(['ArrowUp','w','W']);
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  if(MENU.has(state)){const k=e.key,m={ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0],ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1]}[k];
    if(m){e.preventDefault();nav(m[0],m[1]);return}
    if(BOOSTK.has(k)){e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(!e.repeat)press(null);return}
    if(k==='Escape'){e.preventDefault();if(state==='kingdoms'||state==='garage'){if(state==='garage'&&!carOK(gc))gc=SV.car;state='title'}else if(state==='paused'){state=pausedFrom;if(state==='race')mus('race')}return}return}
  if(KM[e.key]){e.preventDefault();keys[KM[e.key]]=true;return}
  if(GOK.has(e.key)){e.preventDefault();return}
  if(BOOSTK.has(e.key)){e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(!e.repeat)press(null);return}
  if((e.key==='p'||e.key==='P'||e.key==='Escape')&&(state==='race'||state==='count')){pausedFrom=state;state='paused';bi=0;mus(null)}});
window.addEventListener('keyup',e=>{if(KM[e.key])keys[KM[e.key]]=false});
window.addEventListener('blur',()=>{keys.left=keys.right=keys.brake=false});
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
  if(state==='race'||state==='count'){if(p.y<56&&p.x>W/2-90&&p.x<W/2+90){pausedFrom=state;state='paused';bi=0;mus(null)}return}press(p)});
document.querySelectorAll('#rpad [data-k]').forEach(b=>{const k=b.dataset.k;
  const down=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');if(MENU.has(state)){if(k==='boost')press(null);else if(k==='left')nav(-1,0);else if(k==='right')nav(1,0);else if(k==='brake')nav(0,1);return}if(k==='boost'){press(null)}else keys[k]=true};
  const up=()=>{b.classList.remove('on');if(k!=='boost')keys[k]=false};
  b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state==='race'||state==='count')){pausedFrom=state;state='paused';bi=0;mus(null)}});
window.ChariotGame={show(){gal=0;window.Snd&&Snd.preload&&Snd.preload('gallop');active=true;if(!K){K=KINGDOMS[sel];buildTrack(sel)}loop()},pause(){active=false;hum(0);window.Snd&&Snd.loopStop&&Snd.loopStop('gallop');keys.left=keys.right=keys.brake=false;if(state==='race'||state==='count'){pausedFrom=state;state='paused';bi=0;mus(null)}draw()},
  _s:()=>({state,mode,pos,px,speed,lap,place:(state==='title'||mode==='trial'||!cars.length)?0:place(),boost,boostT,crash,airT,cars,results,raceT,trackLen,segs:segs.length,unlocked,keys,SV,cupPts,ghost,lapTimes,start:startRace,why:()=>crashWhy,setPos:z=>{pos=wrap(z)},
    ahead:n=>{const b=findSeg(pz()).index,out=[];for(let i=1;i<=n;i++){const sg=segs[(b+i)%segs.length];sg.haz.forEach(h=>{if(!h.gone&&!h.ball)out.push({i,o:h.o,k:'h'})});if(sg.gate)out.push({i,o:sg.gate.door,k:'g'});if(sg.pad!=null)out.push({i,o:sg.pad,k:'p'});sg.cars.forEach(c=>out.push({i,o:c.o,k:'c',v:c.v}))}return out}}),
  _t:{update,draw,startCup,setMode:m=>{mode=m},get state(){return state},set state(v){state=v},btns,press,nav,showResults,endCup}};
})();
