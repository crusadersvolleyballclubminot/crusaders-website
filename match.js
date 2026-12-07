/* Crusaders Match: flip cards and find the pairs. 1 player (beat your best) or 2 players (most pairs wins). */
(()=>{
const cv=document.getElementById('mtv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,RED='#cd0b3f';
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
const logo=new Image();logo.src='img/logo.jpg';
const LEVELS=[{name:'EASY',c:4,r:3},{name:'MEDIUM',c:4,r:4},{name:'HARD',c:6,r:4},{name:'EXPERT',c:6,r:5}];
let best=store.get('cvc-match',{});
/* ---- card pictures (drawn with simple shapes) ---- */
const O='#111';
function ln(w){ctx.lineWidth=w;ctx.strokeStyle=O;ctx.lineJoin='round';ctx.lineCap='round'}
function poly(pts,fill){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.stroke()}
function circ(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=fill;ctx.fill();ctx.stroke()}
const ICONS={
 ball(){ln(3);circ(0,0,30,'#fff');ctx.strokeStyle=RED;ctx.lineWidth=4;ctx.beginPath();ctx.arc(-34,-8,34,-.5,.75);ctx.stroke();ctx.beginPath();ctx.arc(8,36,32,-2.1,-1.1);ctx.stroke();ctx.strokeStyle=O;ctx.lineWidth=3;ctx.beginPath();ctx.arc(30,-30,34,1.8,2.9);ctx.stroke()},
 helmet(){ln(3);poly([[-22,30],[-24,-10],[-14,-26],[14,-26],[24,-10],[22,30]],'#c4ccd4');ctx.fillStyle=O;ctx.fillRect(-18,-6,36,6);ctx.fillRect(-2,0,4,18);poly([[-6,-26],[-22,-40],[-34,-30],[-14,-22]],RED)},
 shield(){ln(3);poly([[-26,-30],[26,-30],[26,0],[0,32],[-26,0]],RED);ctx.fillStyle='#fff';ctx.fillRect(-5,-24,10,46);ctx.fillRect(-20,-10,40,10)},
 trophy(){ln(3);poly([[-22,-30],[22,-30],[18,0],[0,10],[-18,0]],'#f2c230');ctx.beginPath();ctx.arc(-24,-16,10,1.5,4.8,true);ctx.stroke();ctx.beginPath();ctx.arc(24,-16,10,-1.7,1.6);ctx.stroke();poly([[-5,10],[5,10],[5,20],[-5,20]],'#b8901c');poly([[-16,20],[16,20],[16,30],[-16,30]],'#b8901c')},
 whistle(){ln(3);ctx.beginPath();ctx.moveTo(-30,-26);ctx.quadraticCurveTo(-36,10,-14,6);ctx.strokeStyle=RED;ctx.lineWidth=4;ctx.stroke();ln(3);circ(-4,12,16,'#c4ccd4');poly([[-4,-4],[30,-4],[30,10],[8,10]],'#c4ccd4');circ(-4,12,5,'#555')},
 crown(){ln(3);poly([[-30,20],[-32,-18],[-16,0],[0,-26],[16,0],[32,-18],[30,20]],'#f2c230');circ(0,6,5,RED);circ(-18,10,4,'#7fd0ff');circ(18,10,4,'#7fd0ff');poly([[-30,20],[30,20],[30,28],[-30,28]],'#b8901c')},
 star(){ln(3);const p=[];for(let i=0;i<10;i++){const r=i%2?14:32,a=-Math.PI/2+i*Math.PI/5;p.push([Math.cos(a)*r,Math.sin(a)*r+2])}poly(p,'#f2c230')},
 net(){ln(3);ctx.fillStyle='#9aa3ad';ctx.fillRect(-32,-30,6,60);ctx.fillRect(26,-30,6,60);ctx.strokeRect(-32,-30,6,60);ctx.strokeRect(26,-30,6,60);ctx.lineWidth=1.5;for(let y=-20;y<=10;y+=6){ctx.beginPath();ctx.moveTo(-26,y);ctx.lineTo(26,y);ctx.stroke()}for(let x=-22;x<=22;x+=6){ctx.beginPath();ctx.moveTo(x,-20);ctx.lineTo(x,10);ctx.stroke()}ctx.fillStyle='#fff';ctx.fillRect(-26,-24,52,5);ctx.lineWidth=2;ctx.strokeRect(-26,-24,52,5)},
 shoe(){ln(3);poly([[-30,14],[-28,-12],[-10,-12],[0,-2],[24,4],[32,12],[32,20],[-30,20]],RED);poly([[-30,14],[32,14],[32,22],[-30,22]],'#fff');ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-18+i*7,-8);ctx.lineTo(-12+i*7,-2);ctx.stroke()}},
 bottle(){ln(3);poly([[-12,-22],[12,-22],[14,30],[-14,30]],'#7fd0ff');poly([[-8,-34],[8,-34],[8,-22],[-8,-22]],RED);ctx.fillStyle='#fff';ctx.fillRect(-12,0,26,8);ctx.strokeRect(-12,0,26,8)},
 medal(){ln(3);poly([[-18,-34],[-6,-34],[6,-6],[-6,-6]],RED);poly([[18,-34],[6,-34],[-6,-6],[6,-6]],'#8f0a2c');circ(0,12,20,'#f2c230');ctx.fillStyle='#b8901c';ctx.font='bold 20px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText('1',0,20)},
 castle(){ln(3);poly([[-30,30],[-30,-10],[-22,-10],[-22,-18],[-14,-18],[-14,-10],[-6,-10],[-6,-18],[6,-18],[6,-10],[14,-10],[14,-18],[22,-18],[22,-10],[30,-10],[30,30]],'#9aa3ad');poly([[-8,30],[-8,10],[0,2],[8,10],[8,30]],'#2a2a33');ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(0,-38);ctx.stroke();poly([[0,-38],[16,-33],[0,-28]],RED)},
 troll(){ln(3);poly([[-26,-22],[-30,-36],[-18,-26]],'#efe3bf');poly([[26,-22],[30,-36],[18,-26]],'#efe3bf');circ(0,2,28,'#5c9a34');circ(-10,-4,6,'#fff');circ(10,-4,6,'#fff');ctx.fillStyle='#ff3b3b';ctx.fillRect(-12,-6,4,4);ctx.fillRect(8,-6,4,4);ctx.fillStyle=O;ctx.fillRect(-12,12,24,6);ctx.fillStyle='#fff';ctx.fillRect(-10,12,4,4);ctx.fillRect(6,12,4,4)},
 dragon(){ln(3);poly([[-26,-10],[-12,-30],[-6,-12]],'#8a4ad0');poly([[-30,-14],[16,-18],[34,-4],[30,14],[-4,24],[-30,10]],'#6a2bb0');poly([[0,14],[30,10],[30,16],[0,22]],'#f2a03a');circ(8,-6,5,'#ffd23a');ctx.fillStyle=O;ctx.fillRect(8,-8,3,4);poly([[-20,-14],[-24,-30],[-14,-16]],'#efe3bf')},
 logo(){ctx.save();ctx.beginPath();ctx.arc(0,0,32,0,7);ctx.fillStyle=RED;ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,-32,-32,64,64);ctx.restore();ln(3);ctx.beginPath();ctx.arc(0,0,32,0,7);ctx.stroke()}};
const NAMES=Object.keys(ICONS);
/* ---- state ---- */
let active=false,state='menu',lvl=0,players=1,cards=[],open=[],lock=0,moves=0,matched=0,t0=0,elapsed=0,combo=0,turn=0,pts=[0,0],parts=[],peek=0,lastBest=null,t=0;
function layout(L){const top=50,gap=10,aw=W-40,ah=H-top-14;const cw=Math.min((aw-gap*(L.c-1))/L.c,((ah-gap*(L.r-1))/L.r)/1.18);const ch=cw*1.18,gw=cw*L.c+gap*(L.c-1),gh=ch*L.r+gap*(L.r-1);
  return {cw,ch,x0:(W-gw)/2,y0:top+(ah-gh)/2,gap}}
function start(L,P){lvl=L;players=P;const Lv=LEVELS[L],n=Lv.c*Lv.r/2;const pick=NAMES.slice().sort(()=>Math.random()-.5).slice(0,n);const deck=pick.concat(pick).sort(()=>Math.random()-.5);
  const g=layout(Lv);cards=deck.map((id,i)=>({id,i,c:i%Lv.c,r:Math.floor(i/Lv.c),flip:1,target:1,done:false,shake:0,who:-1,g}));
  open=[];lock=0;moves=0;matched=0;combo=0;turn=0;pts=[0,0];parts=[];elapsed=0;state='peek';peek=Lv.c*Lv.r<=12?110:150;snd('whistle')}
function cardRect(cd){const g=cd.g;return {x:g.x0+cd.c*(g.cw+g.gap),y:g.y0+cd.r*(g.ch+g.gap),w:g.cw,h:g.ch}}
function flipCard(cd){if(state!=='play'||lock>0||cd.done||cd.target===1||open.length>=2)return;cd.target=1;open.push(cd);snd('key');
  if(open.length===2){moves++;const [a,b]=open;if(a.id===b.id){combo++;setTimeout(()=>{a.done=b.done=true;a.who=b.who=turn;matched++;if(players===2)pts[turn]++;open=[];const rc=cardRect(a),rb=cardRect(b);burst(rc.x+rc.w/2,rc.y+rc.h/2);burst(rb.x+rb.w/2,rb.y+rb.h/2);snd(combo>=3?'win':'point');
        if(matched===cards.length/2)finish()},280)}
    else{combo=0;lock=1;setTimeout(()=>{a.shake=b.shake=14;snd('wrong')},380);setTimeout(()=>{a.target=0;b.target=0;open=[];lock=0;if(players===2)turn=1-turn},900)}}}
function burst(x,y){for(let i=0;i<14;i++){const a=Math.random()*6.283,s=1+Math.random()*3;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,t:30+Math.random()*20,c:[RED,'#fff','#f2c230'][i%3]})}}
function finish(){state='done';elapsed=(performance.now()-t0)/1000;const n=cards.length/2;lastBest=null;
  if(players===1){const k=LEVELS[lvl].name,b=best[k]||{};const nb={moves:Math.min(b.moves||1e9,moves),time:Math.min(b.time||1e9,elapsed)};lastBest={moves:moves<(b.moves||1e9),time:elapsed<(b.time||1e9)};best[k]=nb;store.set('cvc-match',best)}
  for(let i=0;i<5;i++)setTimeout(()=>burst(100+Math.random()*600,100+Math.random()*200),i*150);setTimeout(()=>snd('win'),300)}
const starsFor=()=>{const n=cards.length/2;return moves<=Math.ceil(n*1.5)?3:moves<=Math.ceil(n*2.2)?2:1};
/* ---- drawing ---- */
function txt(s,x,y,size,align='center',font='Anton, Impact, sans-serif',col='#fff'){ctx.font=size+'px '+font;ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function drawCard(cd){const r=cardRect(cd);const f=cd.flip,face=f>.5,scale=Math.abs(f*2-1),sh=cd.shake>0?Math.sin(cd.shake*1.6)*4:0;if(cd.shake>0)cd.shake--;
  ctx.save();ctx.translate(r.x+r.w/2+sh,r.y+r.h/2);ctx.scale(Math.max(.02,scale),1);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.roundRect(-r.w/2+3,-r.h/2+5,r.w,r.h,10);ctx.fill();
  if(face){ctx.fillStyle=cd.done?'#fff6dc':'#ffffff';ctx.beginPath();ctx.roundRect(-r.w/2,-r.h/2,r.w,r.h,10);ctx.fill();ctx.strokeStyle=cd.done?(players===2?(cd.who?'#111':RED):'#f2c230'):'#111';ctx.lineWidth=cd.done?5:3;ctx.stroke();
    const k=Math.min(r.w,r.h)/90;ctx.save();ctx.scale(k,k);ICONS[cd.id]();ctx.restore()}
  else{ctx.fillStyle=RED;ctx.beginPath();ctx.roundRect(-r.w/2,-r.h/2,r.w,r.h,10);ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-r.w/2+6,-r.h/2+6,r.w-12,r.h-12,6);ctx.stroke();
    const rr=Math.min(r.w,r.h)*.3;ctx.save();ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.fillStyle='#000';ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,-rr,-rr,rr*2,rr*2);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.stroke()}
  ctx.restore()}
const MB=LEVELS.map((L,i)=>({x:W/2-310+i*158,y:200,w:146,h:92})),PB={x:W/2-160,y:316,w:320,h:46},AB={x:W/2-150,y:330,w:300,h:52},BB={x:W/2-150,y:390,w:300,h:40};
function draw(){t++;ctx.fillStyle='#14141a';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(205,11,63,.08)';for(let i=0;i<12;i++){ctx.beginPath();ctx.arc((i*137+t*.2)%W,(i*71)%H,40,0,7);ctx.fill()}
  if(state==='menu'){txt('CRUSADERS MATCH',W/2,96,52,'center','BPimperial, Impact, sans-serif');txt('Flip two cards at a time and find all the pairs.',W/2,134,20);txt(players===1?'1 PLAYER: beat your best time and moves':'2 PLAYERS: take turns, find a pair and go again. Most pairs wins!',W/2,166,17,'center','Anton, Impact, sans-serif','#f2c230');
    MB.forEach((b,i)=>{const L=LEVELS[i],bk=best[L.name];ctx.fillStyle='#000';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,12);ctx.fill();ctx.strokeStyle=RED;ctx.lineWidth=3;ctx.stroke();txt(L.name,b.x+b.w/2,b.y+32,22);txt((L.c*L.r/2)+' pairs',b.x+b.w/2,b.y+56,15);if(bk&&players===1)txt('Best '+bk.moves+' moves',b.x+b.w/2,b.y+78,13,'center','Anton, Impact, sans-serif','#f2c230')});
    ctx.fillStyle='#000';ctx.beginPath();ctx.roundRect(PB.x,PB.y,PB.w,PB.h,10);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();txt(players===1?'MODE: 1 PLAYER  (tap to switch)':'MODE: 2 PLAYERS  (tap to switch)',W/2,PB.y+30,18);return}
  // HUD
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,40);
  if(state==='play'||state==='peek')elapsed=state==='play'?(performance.now()-t0)/1000:0;
  if(players===1){txt('MOVES '+moves,20,28,20,'left');txt(LEVELS[lvl].name,W/2,28,20);txt('TIME '+fmt(elapsed),W-20,28,20,'right')}
  else{txt('RED '+pts[0],20,28,22,'left','Anton, Impact, sans-serif',turn===0&&state==='play'?'#f2c230':'#fff');txt(state==='play'?(turn===0?"RED'S TURN":"BLACK'S TURN"):LEVELS[lvl].name,W/2,28,20,'center','Anton, Impact, sans-serif',turn===0?'#ff4d77':'#c4ccd4');txt('BLACK '+pts[1],W-20,28,22,'right','Anton, Impact, sans-serif',turn===1&&state==='play'?'#f2c230':'#fff')}
  if(combo>=2&&state==='play')txt('COMBO x'+combo+'!',W/2,64,18,'center','Anton, Impact, sans-serif','#f2c230');
  cards.forEach(cd=>{cd.flip+=(cd.target-cd.flip)*.25;if(Math.abs(cd.target-cd.flip)<.01)cd.flip=cd.target;drawCard(cd)});
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.t--;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,5,5)});parts=parts.filter(p=>p.t>0);
  if(state==='peek'){peek--;txt('MEMORIZE!',W/2,H/2,56,'center','BPimperial, Impact, sans-serif');txt(String(Math.ceil(peek/50)),W/2,H/2+44,30);if(peek<=0){cards.forEach(c=>c.target=0);state='play';t0=performance.now();snd('whistle')}}
  if(state==='done'){ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,W,H);
    if(players===1){txt('ALL PAIRS FOUND!',W/2,130,48,'center','BPimperial, Impact, sans-serif');const s=starsFor();for(let i=0;i<3;i++)star(W/2-60+i*60,186,i<s);txt(moves+' moves  ·  '+fmt(elapsed)+(lastBest&&(lastBest.moves||lastBest.time)?'  ·  NEW BEST!':''),W/2,250,24);const bk=best[LEVELS[lvl].name];txt('Best: '+bk.moves+' moves  ·  '+fmt(bk.time),W/2,284,18,'center','Anton, Impact, sans-serif','#f2c230')}
    else{const w=pts[0]===pts[1]?'IT\'S A TIE!':pts[0]>pts[1]?'RED WINS!':'BLACK WINS!';txt(w,W/2,160,54,'center','BPimperial, Impact, sans-serif');txt('Red '+pts[0]+'  ·  Black '+pts[1],W/2,214,26)}
    btn(AB,'PLAY AGAIN',true);btn(BB,'CHANGE LEVEL',false)}}
function star(x,y,on){ctx.save();ctx.translate(x,y);ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?11:24,a=-Math.PI/2+i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fillStyle=on?'#f2c230':'#333';ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.stroke();ctx.restore()}
function btn(r,label,on){ctx.fillStyle=on?RED:'#000';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.font=(r.h>44?24:18)+'px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+8)}
const fmt=s=>{s=Math.max(0,s);const m=Math.floor(s/60),ss=Math.floor(s%60);return m+':'+String(ss).padStart(2,'0')};
/* ---- input ---- */
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
cv.addEventListener('pointerdown',e=>{e.preventDefault();const rc=cv.getBoundingClientRect(),p={x:(e.clientX-rc.left)/rc.width*W,y:(e.clientY-rc.top)/rc.height*H};
  if(state==='menu'){MB.forEach((b,i)=>{if(inR(p,b)){snd('click');start(i,players)}});if(inR(p,PB)){players=3-players;snd('key')}return}
  if(state==='done'){if(inR(p,AB)){snd('click');start(lvl,players)}else if(inR(p,BB)){state='menu';snd('click')}return}
  if(state==='play'){for(const cd of cards){if(inR(p,cardRect(cd))){flipCard(cd);break}}}});
window.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'&&state!=='menu'){state='menu'}});
let raf=0;function loop(){raf=0;if(!active||document.hidden)return;draw();raf=requestAnimationFrame(loop)}
logo.onload=()=>{if(!active)draw()};
window.MatchGame={show(){active=true;if(!raf)raf=requestAnimationFrame(loop)},pause(){active=false},_s:()=>({state,cards,moves,matched,pts,turn,open}),_t:{start,flip:i=>flipCard(cards[i])}};
draw();
})();
