/* Crusaders Beach: 2v2 beach volleyball. 1 player vs the computer, or 2 players on one device. */
(()=>{
const cv=document.getElementById('bcv');if(!cv)return;const c=cv.getContext('2d');
const W=800,H=450,FLOOR=402,NET_X=400,NET_TOP=232,G=0.32,PG=0.55,RED='#cd0b3f';
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
const TEAMS=[{name:'CRUSADERS',jersey:RED,trim:'#111',skin:['#e0ac80','#8d5a3b']},{name:'TIDE',jersey:'#1aa3c4',trim:'#fff',skin:['#c58d62','#f1c7a3']}];
let active=false,state='menu',mode=1,diff=1,target=21,score=[0,0],serving=0,players=[],ball=null,touches=[0,0],lastTeam=-1,lastToucher=null,banner=null,wait=0,t=0,human=[0,null],stats=store.get('cvc-beach',{w:0,l:0});
const keys={},tapped={};
const kd=k=>keys[k]||tapped[k];
const DIFF=[{spd:3.0,react:28,err:0.35,name:'EASY'},{spd:3.7,react:16,err:0.18,name:'NORMAL'},{spd:4.3,react:8,err:0.08,name:'HARD'}];
function mkPlayer(team,i){return {team,i,x:0,y:FLOOR,vx:0,vy:0,air:false,pose:'ready',poseT:0,cool:0,num:team===0?(i?'7':'24'):(i?'3':'11'),skin:TEAMS[team].skin[i],hair:i?'#2a1a10':'#3b2416'}}
function home(p){const L=p.team===0;return {x:L?(p.i===0?150:320):(p.i===0?650:480)}}
function resetPositions(){players.forEach(p=>{p.x=home(p).x;p.y=FLOOR;p.vy=0;p.air=false;p.pose='ready'});
  const sv=players.find(p=>p.team===serving&&p.i===0);sv.x=serving===0?46:754;
  ball={x:sv.x+(serving===0?14:-14),y:FLOOR-150,vx:0,vy:0,held:sv,live:false};touches=[0,0];lastTeam=-1;lastToucher=null;state='serve';wait=0}
function startGame(m){mode=m;score=[0,0];serving=0;players=[mkPlayer(0,0),mkPlayer(0,1),mkPlayer(1,0),mkPlayer(1,1)];human=[0,mode===2?1:null];const pad=document.getElementById('bpad');if(pad)pad.classList.toggle('two',mode===2);resetPositions();window.Snd&&Snd.music('beach')}
/* ---- ball helpers ---- */
function launchTo(x0,y0,x1,y1,peakY){peakY=Math.min(peakY,y0-10,y1-10);const vy=-Math.sqrt(2*G*(y0-peakY)),t1=-vy/G,t2=Math.sqrt(Math.max(0,2*(y1-peakY)/G));return {vx:(x1-x0)/(t1+t2),vy}}
function predictX(yLevel){let x=ball.x,y=ball.y,vx=ball.vx,vy=ball.vy;for(let i=0;i<400;i++){vy+=G;x+=vx;y+=vy;if((x-NET_X)*(x-vx-NET_X)<0&&y>NET_TOP)vx=-vx*0.5;if(vy>0&&y>=yLevel)return x}return x}
const sideOf=x=>x<NET_X?0:1;
/* ---- touching ---- */
function contact(p){
  if(!ball.live||p.cool>0||lastToucher===p)return false;
  const hx=p.x+(p.team===0?6:-6);
  if(p.air){const hy=p.y-178;if(Math.hypot(ball.x-hx,ball.y-hy)<40){
      const nearNet=Math.abs(p.x-NET_X)<70, incoming=sideOf(ball.x)!==p.team||Math.sign(ball.vx)===(p.team===0?-1:1);
      if(nearNet&&incoming&&lastTeam!==p.team&&lastTeam!==-1){block(p);return true}
      if(sideOf(ball.x)===p.team){spike(p);return true}}}
  else{const dx=ball.x-hx,fast=Math.hypot(ball.vx,ball.vy)>8.5,reach=fast?(isHuman(p)?27:30):34;
    if(Math.abs(dx)<reach&&ball.y>p.y-190&&ball.y<p.y-55&&(ball.vy>0||fast)&&sideOf(ball.x)===p.team){
      if(fast&&!isHuman(p)){if(ball.digFor!==p){ball.digFor=p;ball.digOk=R()<0.3+0.13*diff}if(!ball.digOk)return false}
      if(fast&&R()<0.25){if(!touchBy(p))return true;const v=launchTo(ball.x,ball.y,p.team===0?(R()<.5?-60:200):(R()<.5?860:600),FLOOR-10,NET_TOP-40-R()*60);ball.vx=v.vx;ball.vy=v.vy;p.pose='bump';p.poseT=14;banner={text:'SHANKED',n:30};snd('bump');return true}
      pass(p);return true}}
  return false;
}
function touchBy(p){if(lastTeam!==p.team)touches[p.team]=0;touches[p.team]++;lastTeam=p.team;lastToucher=p;p.cool=12;
  if(touches[p.team]>3){fault(p.team,'4 TOUCHES');return false}return true}
function pass(p){
  if(!touchBy(p))return;const n=touches[p.team],L=p.team===0,mate=players.find(q=>q.team===p.team&&q!==p);
  let tx,peak;
  if(n===1){tx=L?clamp(mate.x,250,360):clamp(mate.x,440,550);peak=NET_TOP-90;p.pose='bump';snd('bump')}
  else if(n===2){tx=L?345:455;peak=NET_TOP-120;p.pose='bump';snd('bump')}
  else{tx=L?560+R()*180:240-R()*180;peak=NET_TOP-80;p.pose='bump';snd('bump')}
  // a little error on passes
  const err=(isHuman(p)?0.06:DIFF[diff].err*0.25)*(R()-.5)*200;tx+=err;
  const v=launchTo(ball.x,ball.y,tx,FLOOR-150,peak);ball.vx=v.vx;ball.vy=v.vy;p.poseT=14;
}
function spike(p){
  if(!touchBy(p))return;const L=p.team===0,dir=L?1:-1;let pow=11,depth=0;
  if(isHuman(p)){const k=ctl(p);if(k.back)depth=-1;else if(k.fwd)depth=1}else{depth=R()<.5?-1:R()<.5?0:1;if(R()<DIFF[diff].err*0.5){ /* weak hit */ pow=7}}
  const aboveNet=ball.y<NET_TOP-12;
  if(!aboveNet){const v=launchTo(ball.x,ball.y,L?470+R()*60:330-R()*60,FLOOR-20,NET_TOP-50);ball.vx=v.vx;ball.vy=v.vy;banner={text:'TIP',n:30};snd('bump')}
  else{ball.vx=dir*(pow+(depth===-1?2.5:depth===1?-2.5:0));ball.vy=depth===1?6.5:depth===-1?3.2:4.6;if(!isHuman(p)&&R()<DIFF[diff].err*0.6){if(R()<.5)ball.vy=9;else ball.vx*=1.45}snd('spike')}
  p.pose='spike';p.poseT=16;
}
function block(p){
  lastToucher=p;lastTeam=p.team;touches[p.team]=0;p.cool=12;p.pose='spike';p.poseT=14;
  const dir=p.team===0?-1:1;
  if(R()<(isHuman(p)?0.62:0.35+0.12*diff)){ball.vx=(p.team===0?1:-1)*(3+R()*2);ball.vy=2;banner={text:'BLOCKED!',n:50};snd('stomp')}
  else{ball.vx*=0.45;ball.vy=-4;banner={text:'TOUCHED',n:30};snd('bump')}
}
function point(winner,text){
  if(state!=='play')return;score[winner]++;banner={text,n:80};state='dead';wait=80;
  snd(isHumanTeam(winner)?'point':'lose');
  serving=winner;
  const tgt=target;if(score[winner]>=tgt&&score[winner]-score[1-winner]>=2){state='over';wait=0;window.Snd&&Snd.music(null);
    if(mode===1){if(winner===0)stats.w++;else stats.l++;store.set('cvc-beach',stats)}snd(mode===2||winner===0?'win':'gameover')}
}
function fault(team,text){point(1-team,text)}
const isHuman=p=>p===humanPlayer(0)||p===humanPlayer(1);
const isHumanTeam=t=>t===0||(mode===2&&t===1);
function humanPlayer(team){if(team===1&&mode!==2)return null;return players.find(p=>p.team===team&&p.ctl)||null}
/* ---- controls ---- */
function ctl(p){const team=p.team;if(team===0){return {left:keys.a||(mode===1&&keys.ArrowLeft)||keys.p1l,right:keys.d||(mode===1&&keys.ArrowRight)||keys.p1r,jump:kd('w')||(mode===1&&(kd('ArrowUp')||kd(' ')))||kd('p1j'),
    get fwd(){return this.right},get back(){return this.left}}}
  return {left:keys.ArrowLeft||keys.p2l,right:keys.ArrowRight||keys.p2r,jump:kd('ArrowUp')||kd('p2j'),get fwd(){return this.left},get back(){return this.right}}}
function pickControlled(){
  for(const team of [0,1]){if(!isHumanTeam(team))continue;const mine=players.filter(p=>p.team===team);
    let want=mine.find(p=>p.ctl)||mine[0];
    if(ball.live&&sideOf(ball.x)!==team&&Math.sign(ball.vx)===(team===0?-1:1)){const lx=predictX(FLOOR-110);want=mine.slice().sort((a,b)=>Math.abs(a.x-lx)-Math.abs(b.x-lx))[0]}
    else if(ball.live&&sideOf(ball.x)===team&&touches[team]===2&&lastTeam===team){want=mine.filter(p=>p!==lastToucher)[0]||want}
    if(state==='serve'&&ball.held&&ball.held.team===team)want=ball.held;
    mine.forEach(p=>p.ctl=p===want)}
}
/* ---- AI ---- */
let aiReact=[0,0];
function ai(p){
  const L=p.team===0,dif=DIFF[diff],mate=players.find(q=>q.team===p.team&&q!==p);let tx=home(p).x,wantJump=false;
  if(state==='play'&&ball.live){
    const onMySide=sideOf(ball.x)===p.team,coming=!onMySide&&Math.sign(ball.vx)===(L?-1:1);
    const lx=predictX(FLOOR-110);
    if(coming||onMySide){
      const n=touches[p.team]*(lastTeam===p.team?1:0);
      const mine=[p,mate].sort((a,b)=>Math.abs(a.x-lx)-Math.abs(b.x-lx));
      if(n===0){if(mine[0]===p&&!mate.ctl)tx=lx-(L?6:-6);else if(mine[0]===p&&mate.ctl)tx=lx-(L?6:-6);else tx=L?320:480}
      else if(n===1){if(lastToucher!==p)tx=lx-(L?6:-6);else tx=L?300:500}
      else{if(lastToucher!==p){tx=lx-(L?28:-28);const dist=Math.abs(ball.x-p.x);if(ball.vy>0&&ball.y<NET_TOP+10&&ball.y>NET_TOP-150&&dist<70&&!p.air&&R()>dif.err*0.6)wantJump=true}else tx=L?200:600}
      if(onMySide&&n===0&&mine[0]!==p&&!coming)tx=L?320:480;
    }else{
      // opponent attacking: front player blocks
      const opp=players.filter(q=>q.team!==p.team);const attacker=opp.find(q=>q.air&&Math.abs(q.x-NET_X)<90);
      const front=[p,mate].sort((a,b)=>Math.abs(a.x-NET_X)-Math.abs(b.x-NET_X))[0];
      if(front===p){tx=L?NET_X-34:NET_X+34;if(attacker&&!p.air&&attacker.vy>-6&&R()<0.25+0.2*diff)wantJump=true}else tx=L?170:630;
    }
  }
  if(state==='serve')tx=home(p).x;
  if(p.team===serving&&state==='serve'&&ball.held===p)return;
  const dx=tx-p.x;p.vx=Math.abs(dx)<4?0:Math.sign(dx)*Math.min(dif.spd,Math.abs(dx));
  if(wantJump&&!p.air){p.vy=-10.2;p.air=true}
}
/* ---- update ---- */
function step(){
  t++;if(banner&&banner.n>0)banner.n--;
  if(state==='menu'||state==='over')return;
  pickControlled();
  setTimeout(()=>{for(const k in tapped)tapped[k]=false},0);
  players.forEach(p=>{
    if(p.cool>0)p.cool--;if(p.poseT>0){p.poseT--;if(!p.poseT)p.pose='ready'}
    if(p.ctl&&isHumanTeam(p.team)&&!window._beachAuto){const k=ctl(p);p.vx=(k.right?4.4:0)-(k.left?4.4:0);
      if(k.jump&&!p.air&&!p.jumpHeld&&!(state==='serve'&&ball.held===p)){p.vy=-10.4;p.air=true;snd('jump')}p.jumpHeld=k.jump}
    else ai(p);
    if(state==='serve'&&ball.held===p)p.vx=0;
    p.x+=p.vx;const L=p.team===0;p.x=L?clamp(p.x,30,NET_X-22):clamp(p.x,NET_X+22,770);
    if(p.air){p.vy+=PG;p.y+=p.vy;if(p.y>=FLOOR){p.y=FLOOR;p.vy=0;p.air=false}}
    if(p.air&&p.pose==='ready')p.pose='jump';if(!p.air&&p.pose==='jump')p.pose='ready';
  });
  if(state==='serve'){const s=ball.held;ball.x=s.x+(s.team===0?14:-14);ball.y=FLOOR-150+Math.sin(t*.12)*4;
    const humanServe=isHumanTeam(s.team)&&s.ctl&&!window._beachAuto;
    if(humanServe){const k=ctl(s);if(k.jump&&!s.jumpHeld2){doServe(s,k)}s.jumpHeld2=k.jump;wait++;if(wait>60*6)doServe(s,{})}
    else{wait++;if(wait>70)doServe(s,{})}
    return}
  if(state==='dead'){wait--;ballPhys(true);if(wait<=0)resetPositions();return}
  ballPhys(false);
  for(const p of players){if(contact(p))break}
}
function doServe(s,k){
  const L=s.team===0;let tx=L?520+R()*240:280-R()*240;if(k.fwd)tx=L?470+R()*60:330-R()*60;else if(k.back)tx=L?680+R()*80:120-R()*80;
  const v=launchTo(ball.x,ball.y-30,tx,FLOOR-40,NET_TOP-110);ball.y-=30;ball.vx=v.vx;ball.vy=v.vy;ball.held=null;ball.live=true;
  lastTeam=s.team;lastToucher=s;touches=[0,0];touches[s.team]=3;s.cool=20;s.pose='spike';s.poseT=14;state='play';snd('serve');
  if(!isHumanTeam(s.team)&&R()<DIFF[diff].err*0.25){ball.vx*=1.35}
}
function ballPhys(dead){
  const prevX=ball.x;ball.vy+=G;ball.x+=ball.vx;ball.y+=ball.vy;
  if((prevX-NET_X)*(ball.x-NET_X)<=0&&ball.x!==prevX){
    if(ball.y>NET_TOP-6){ball.x=prevX;ball.vx=-ball.vx*0.35;if(!dead)snd('hit')}
    else if(!dead){const to=sideOf(ball.x);touches[to]=0;lastToucher=null;if(lastTeam===to)lastTeam=1-to}}
  if(ball.y>=FLOOR-8){ball.y=FLOOR-8;
    if(dead){ball.vy=-ball.vy*0.3;ball.vx*=0.6;return}
    const x=ball.x;ball.vy=-ball.vy*0.3;ball.vx*=0.5;
    if(x<20||x>780){const lt=lastTeam;fault(lt,'OUT!')}
    else{const side=sideOf(x);const lt=lastTeam;
      const ace=lt!==side&&touches[side]===0&&lastToucher&&ball.held===null&&lastToucher.pose==='spike'&&touches[lt]===3;
      point(1-side,lt===1-side&&lastToucher&&lastToucher.pose==='spike'?'KILL!':'POINT')}
  }
  if(ball.x<-40||ball.x>W+40){if(!dead)fault(lastTeam,'OUT!')}
}
/* ---- drawing ---- */
function limb(pts,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1]);c.stroke()}
function person(p){
  const fc=p.team===0?1:-1,f=p.y,sk=p.skin,tm=TEAMS[p.team],pose=p.pose;
  c.fillStyle='rgba(0,0,0,'+(0.25-(FLOOR-f)/600)+')';c.beginPath();c.ellipse(p.x,FLOOR+3,26-(FLOOR-f)/8,6,0,0,7);c.fill();
  const bend=pose==='bump'?14:pose==='ready'?8:0,hipY=f-74+bend*.6,shY=f-128+bend*.7,headY=shY-20;
  for(const side of [-1,1]){const kx=p.x+side*9+fc*bend*.9,ky=f-38+bend*.3,ax=p.x+side*11,ay=f-6,tuck=p.air?fc*8:0;limb([p.x+side*8,hipY,kx+tuck,ky,ax+tuck,ay],11,sk);c.fillStyle=sk;c.beginPath();c.ellipse(ax+tuck+fc*3,ay+1,8,3.5,0,0,7);c.fill()}
  c.fillStyle=tm.trim==='#fff'?'#0d5f73':'#111';c.fillRect(p.x-18,hipY-12,36,18);                 // shorts
  const shB={x:p.x-fc*14,y:shY+4},shF={x:p.x+fc*14,y:shY+4};let back,front;
  if(pose==='spike'){front=[shF.x,shF.y,p.x+fc*12,shY-30,p.x+fc*18,shY-60];back=[shB.x,shB.y,p.x+fc*12,shY+6,p.x+fc*28,shY-12]}
  else if(pose==='jump'){front=[shF.x,shF.y,p.x+fc*16,shY-28,p.x+fc*14,shY-58];back=[shB.x,shB.y,p.x-fc*2,shY-26,p.x-fc*4,shY-56]}
  else if(pose==='bump'){front=[shF.x,shF.y,p.x+fc*26,shY+34,p.x+fc*38,shY+52];back=[shB.x,shB.y,p.x+fc*24,shY+36,p.x+fc*36,shY+54]}
  else{front=[shF.x,shF.y,p.x+fc*16,shY+30,p.x+fc*24,shY+10];back=[shB.x,shB.y,p.x+fc*6,shY+32,p.x+fc*16,shY+12]}
  limb(back,9,sk);c.globalAlpha=.18;limb(back,9,'#000');c.globalAlpha=1;
  c.fillStyle=tm.jersey;c.beginPath();c.moveTo(p.x-17,shY);c.quadraticCurveTo(p.x,shY-5,p.x+17,shY);c.lineTo(p.x+16,hipY-10);c.lineTo(p.x-16,hipY-10);c.closePath();c.fill(); // tank top
  c.fillStyle=sk;c.beginPath();c.arc(p.x+fc*2,shY-1,6,0,Math.PI);c.fill();
  c.fillStyle=tm.trim;c.font='18px Anton, Impact, sans-serif';c.textAlign='center';c.fillText(p.num,p.x,shY+30);
  limb(front,9,sk);
  c.fillStyle=sk;c.fillRect(p.x+fc-4,headY+8,8,10);c.beginPath();c.ellipse(p.x+fc*2,headY,12,14,0,0,7);c.fill();
  c.fillStyle=p.hair;c.beginPath();c.ellipse(p.x,headY-6,13,9,0,Math.PI*.9,Math.PI*2.1);c.fill();
  c.fillStyle='#111';c.fillRect(p.x+fc*2,headY-3,fc*11,4);                                          // sunglasses
  c.fillStyle=tm.jersey;c.beginPath();c.ellipse(p.x-fc*1,headY-11,14,4,0,0,7);c.fill();             // visor
  if(p.ctl&&isHumanTeam(p.team)){const y=headY-34+Math.sin(t*.2)*3;c.fillStyle=p.team===0?'#fff':'#ffe58a';c.beginPath();c.moveTo(p.x-9,y-10);c.lineTo(p.x+9,y-10);c.lineTo(p.x,y);c.closePath();c.fill();c.strokeStyle='#000';c.lineWidth=2;c.stroke();
    if(mode===2){c.font='12px Anton, Impact, sans-serif';c.fillStyle='#000';c.textAlign='center';c.fillText(p.team===0?'P1':'P2',p.x,y-13)}}
}
function scene(){
  const g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#3fa9e0');g.addColorStop(1,'#bfe8ff');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='#fff3b0';c.beginPath();c.arc(680,70,34,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.85)';[[120,70,1],[300,48,.8],[520,90,1.1]].forEach(([x,y,s])=>{const ox=(x+t*0.15*s)%(W+120)-60;c.beginPath();c.ellipse(ox,y,40*s,13*s,0,0,7);c.ellipse(ox+26*s,y-8*s,26*s,12*s,0,0,7);c.fill()});
  c.fillStyle='#1f7fb0';c.fillRect(0,280,W,40);c.fillStyle='rgba(255,255,255,.5)';for(let x=0;x<W;x+=40)c.fillRect((x+t*0.5)%W,292+Math.sin((x+t)/30)*3,18,2);
  c.fillStyle='#ecd29a';c.fillRect(0,318,W,H-318);c.fillStyle='#e2c482';for(let i=0;i<60;i++){const x=(i*137)%W,y=330+(i*53)%110;c.fillRect(x,y,3,2)}
  // court lines (ropes)
  c.fillStyle=RED;c.fillRect(20,FLOOR+2,760,3);c.fillRect(18,FLOOR-2,4,10);c.fillRect(778,FLOOR-2,4,10);
  // net
  const NB=NET_TOP+86;c.fillStyle='#d9d3c7';c.fillRect(NET_X-3,NET_TOP-10,6,FLOOR-NET_TOP+10);
  c.fillStyle='rgba(15,15,18,.35)';c.fillRect(NET_X-9,NET_TOP,18,NB-NET_TOP);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;c.beginPath();for(let y=NET_TOP;y<=NB;y+=7){c.moveTo(NET_X-9,y+.5);c.lineTo(NET_X+9,y+.5)}for(let x=NET_X-9;x<=NET_X+9;x+=5){c.moveTo(x+.5,NET_TOP);c.lineTo(x+.5,NB)}c.stroke();
  c.fillStyle='#1aa3c4';c.fillRect(NET_X-11,NET_TOP-5,22,7);c.fillStyle='#1aa3c4';c.fillRect(NET_X-10,NB-2,20,4);
  for(let k=0;k<8;k++){c.fillStyle=k%2?'#fff':RED;c.fillRect(NET_X+5,NET_TOP-60+k*7,4,7)}
}
function vball(x,y){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,FLOOR+3,10,3,0,0,7);c.fill();c.save();c.translate(x,y);c.rotate(t*.15);c.fillStyle='#fff7d6';c.beginPath();c.arc(0,0,10,0,7);c.fill();c.strokeStyle=RED;c.lineWidth=2.5;c.beginPath();c.arc(0,0,7,-.6,1.6);c.stroke();c.strokeStyle='#1aa3c4';c.beginPath();c.arc(0,0,5,2.2,4.4);c.stroke();c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.arc(0,0,10,0,7);c.stroke();c.restore()}
function txt(s,x,y,size,align,color,font){c.font=size+'px '+(font||'Anton, Impact, sans-serif');c.textAlign=align||'center';c.lineJoin='round';c.lineWidth=Math.max(3,size/6);c.strokeStyle='#000';c.strokeText(s,x,y);c.fillStyle=color||'#fff';c.fillText(s,x,y)}
function btn(r,label,on){c.fillStyle=on?RED:'#000';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,12);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.font='20px Anton, Impact, sans-serif';c.textAlign='center';c.fillText(label,r.x+r.w/2,r.y+r.h/2+7)}
const MB={p1:{x:190,y:220,w:200,h:54},p2:{x:410,y:220,w:200,h:54},d:[{x:170,y:296,w:140,h:44},{x:330,y:296,w:140,h:44},{x:490,y:296,w:140,h:44}],pts:[{x:250,y:360,w:90,h:40},{x:355,y:360,w:90,h:40},{x:460,y:360,w:90,h:40}]};
const PTS=[11,15,21];
function draw(){
  scene();players.forEach(person);if(ball&&state!=='menu')vball(ball.x,ball.y);
  if(state!=='menu'){c.fillStyle='rgba(0,0,0,.65)';c.beginPath();c.roundRect(250,8,300,40,10);c.fill();
    txt(TEAMS[0].name+' '+score[0],392,36,22,'right');txt('–',400,36,22);txt(score[1]+' '+TEAMS[1].name,408,36,22,'left');
    c.fillStyle='#fff';c.beginPath();c.arc(serving===0?262:538,28,5,0,7);c.fill();
    if(state==='serve'&&ball.held&&isHumanTeam(ball.held.team))txt((mode===2?(ball.held.team===0?'P1':'P2')+': ':'')+'JUMP TO SERVE (HOLD A DIRECTION TO AIM)',400,80,16);
    if(banner&&banner.n>0){c.globalAlpha=Math.min(1,banner.n/15);txt(banner.text,400,140,44,'center','#fff','BPimperial, Impact, sans-serif');c.globalAlpha=1}}
  if(state==='menu'||state==='over'){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,W,H);
    if(state==='over'){const w=score[0]>score[1]?0:1;txt(mode===2?(w===0?'P1 WINS!':'P2 WINS!'):(w===0?'CRUSADERS WIN!':'TIDE WINS'),W/2,130,48,'center','#fff','BPimperial, Impact, sans-serif');txt(score[0]+' – '+score[1]+(mode===1?'   ·   Record vs computer: '+stats.w+'–'+stats.l:''),W/2,170,20)}
    else{txt('CRUSADERS BEACH',W/2,130,52,'center','#fff','BPimperial, Impact, sans-serif');txt('2 v 2 beach volleyball',W/2,168,20)}
    btn(MB.p1,'1 PLAYER',false);btn(MB.p2,'2 PLAYERS',false);
    MB.d.forEach((r,i)=>btn(r,DIFF[i].name,diff===i));MB.pts.forEach((r,i)=>btn(r,String(PTS[i]),target===PTS[i]));
    txt('Computer level',W/2,292,13);txt('Points to win',W/2,356,13)}
}
const loop=(()=>{let raf=0;const f=()=>{raf=0;if(!active||document.hidden)return;step();draw();raf=requestAnimationFrame(f)};return ()=>{if(!raf&&active)raf=requestAnimationFrame(f)}})();
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
  if(state!=='menu'&&state!=='over')return;e.preventDefault();
  if(inR(p,MB.p1)){snd('click');startGame(1);loop()}else if(inR(p,MB.p2)){snd('click');startGame(2);loop()}
  MB.d.forEach((b,i)=>{if(inR(p,b)){diff=i;store.set('cvc-beach-diff',i);snd('click')}});MB.pts.forEach((b,i)=>{if(inR(p,b)){target=PTS[i];store.set('cvc-beach-pts',target);snd('click')}});draw()});
diff=store.get('cvc-beach-diff',1);target=store.get('cvc-beach-pts',21);
const KEYS=['a','d','w','ArrowLeft','ArrowRight','ArrowUp',' '];
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('input,textarea,select'))return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;if(!KEYS.includes(k)&&k!=='Enter')return;e.preventDefault();if(ae&&ae!==document.body&&ae.blur)ae.blur();
  if((state==='menu'||state==='over')&&(k===' '||k==='Enter')){startGame(mode);loop();return}if(!e.repeat)tapped[k]=true;keys[k]=true});
window.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.querySelectorAll('#bpad [data-k]').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}keys[k]=true;tapped[k]=true;b.classList.add('on')});
  const up=()=>{keys[k]=false;b.classList.remove('on')};['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,up));b.addEventListener('contextmenu',e=>e.preventDefault())});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loop()});
window.BeachGame={show(){active=true;draw();loop();if(state==='play'||state==='serve'||state==='dead')window.Snd&&Snd.music('beach')},pause(){active=false;for(const k in keys)keys[k]=false},_s:()=>({state,score,ball,players,touches,lastTeam,mode,keys})};
draw();
})();
