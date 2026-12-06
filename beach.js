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
  ball={x:sv.x+(serving===0?14:-14),y:FLOOR-150,vx:0,vy:0,held:sv,live:false,served:false};touches=[0,0];lastTeam=-1;lastToucher=null;state='serve';wait=0}
function startGame(m){mode=m;score=[0,0];serving=0;players=[mkPlayer(0,0),mkPlayer(0,1),mkPlayer(1,0),mkPlayer(1,1)];human=[0,mode===2?1:null];const pad=document.getElementById('bpad');if(pad)pad.classList.toggle('two',mode===2);resetPositions();window.Snd&&Snd.music('beach')}
/* ---- ball helpers ---- */
function launchTo(x0,y0,x1,y1,peakY){peakY=Math.min(peakY,y0-10,y1-10);const vy=-Math.sqrt(2*G*(y0-peakY)),t1=-vy/G,t2=Math.sqrt(Math.max(0,2*(y1-peakY)/G));return {vx:(x1-x0)/(t1+t2),vy}}
function predictX(yLevel){let x=ball.x,y=ball.y,vx=ball.vx,vy=ball.vy;for(let i=0;i<400;i++){vy+=G;x+=vx;y+=vy;if((x-NET_X)*(x-vx-NET_X)<0&&y>NET_TOP)vx=-vx*0.5;if(vy>0&&y>=yLevel)return x}return x}
const sideOf=x=>x<NET_X?0:1;
/* ---- touching ---- */
function contact(p){
  if(!ball.live||p.cool>0||lastToucher===p)return false;
  const sameTeam=lastTeam===p.team;if(ball.served&&sameTeam)return false;   // teammates never touch their own serveif(sameTeam&&t-(ball.lastT||0)<24)return false;   // give the ball time to travel between teammates
  const hx=p.x+(p.team===0?6:-6);
  if(p.air){const hy=p.y-178;if(Math.hypot(ball.x-hx,ball.y-hy)<40){
      const nearNet=Math.abs(p.x-NET_X)<70, incoming=sideOf(ball.x)!==p.team||Math.sign(ball.vx)===(p.team===0?-1:1);
      if(nearNet&&incoming&&lastTeam!==p.team&&lastTeam!==-1){block(p);return true}
      if(sideOf(ball.x)===p.team){spike(p);return true}}}
  else{const dx=ball.x-hx,fast=!sameTeam&&Math.hypot(ball.vx,ball.vy)>8.5,reach=fast?(isHuman(p)?27:30):34;
    if(Math.abs(dx)<reach&&ball.y>p.y-190&&ball.y<p.y-55&&(ball.vy>0||fast)&&sideOf(ball.x)===p.team){
      if(fast&&!isHuman(p)){if(ball.digFor!==p){ball.digFor=p;ball.digOk=R()<0.3+0.13*diff}if(!ball.digOk)return false}
      if(fast&&R()<0.1){if(!touchBy(p))return true;const v=launchTo(ball.x,ball.y,p.team===0?(R()<.3?-40:120+R()*200):(R()<.3?840:480+R()*200),FLOOR-10,NET_TOP-40-R()*60);ball.vx=v.vx;ball.vy=v.vy;p.pose='bump';p.poseT=14;banner={text:'SHANKED',n:30};snd('bump');return true}
      pass(p);return true}}
  return false;
}
function touchBy(p){ball.lastT=t;if(lastTeam!==p.team)touches[p.team]=0;touches[p.team]++;if(window._btrace)_btrace.push([t,p.team,p.i,touches[p.team],Math.round(ball.x),Math.round(ball.y),Math.round(ball.vx*10)/10,Math.round(ball.vy*10)/10,lastTeam]);lastTeam=p.team;lastToucher=p;p.cool=12;
  if(touches[p.team]>3){fault(p.team,'4 TOUCHES');return false}return true}
function pass(p){
  if(!touchBy(p))return;ball.kind='pass';const n=touches[p.team],L=p.team===0,mate=players.find(q=>q.team===p.team&&q!==p);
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
  ball.kind='tip';if(!aboveNet){const v=launchTo(ball.x,ball.y,L?470+R()*60:330-R()*60,FLOOR-20,NET_TOP-50);ball.vx=v.vx;ball.vy=v.vy;banner={text:'TIP',n:30};snd('bump')}
  else{ball.kind='spike';ball.vx=dir*(pow+(depth===-1?1.4:depth===1?-2.5:0));ball.vy=depth===1?6.5:depth===-1?3.2:4.6;if(!isHuman(p)&&R()<DIFF[diff].err*0.6){if(R()<.5)ball.vy=9;else ball.vx*=1.45}snd('spike')}
  p.pose='spike';p.poseT=16;
}
function block(p){
  ball.lastT=t;lastToucher=p;lastTeam=p.team;touches[p.team]=0;p.cool=12;p.pose='spike';p.poseT=14;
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
  const v=launchTo(ball.x,ball.y-30,tx,FLOOR-40,NET_TOP-110);ball.y-=30;ball.vx=v.vx;ball.vy=v.vy;ball.held=null;ball.live=true;ball.served=true;ball.kind='serve';
  lastTeam=s.team;lastToucher=s;touches=[0,0];touches[s.team]=3;s.cool=20;s.pose='spike';s.poseT=14;state='play';snd('serve');
  if(!isHumanTeam(s.team)&&R()<DIFF[diff].err*0.25){ball.vx*=1.35}
}
function ballPhys(dead){
  const prevX=ball.x;ball.vy+=G;ball.x+=ball.vx;ball.y+=ball.vy;
  if((prevX-NET_X)*(ball.x-NET_X)<=0&&ball.x!==prevX){
    if(ball.y>NET_TOP-6){ball.x=prevX;ball.vx=-ball.vx*0.35;if(!dead)snd('hit')}
    else if(!dead){const to=sideOf(ball.x);ball.served=false;touches[to]=0;lastToucher=null;if(lastTeam===to)lastTeam=1-to}}
  if(ball.y>=FLOOR-8){ball.y=FLOOR-8;
    if(dead){ball.vy=-ball.vy*0.3;ball.vx*=0.6;return}
    const x=ball.x;ball.vy=-ball.vy*0.3;ball.vx*=0.5;
    if(x<20||x>780){const lt=lastTeam;fault(lt,'OUT!')}
    else{const side=sideOf(x);const lt=lastTeam;
      const ace=lt!==side&&touches[side]===0&&lastToucher&&ball.held===null&&lastToucher.pose==='spike'&&touches[lt]===3;
      point(1-side,lt!==1-side?'POINT':ball.kind==='spike'?'KILL!':ball.kind==='serve'?'ACE!':ball.kind==='tip'?'TIP KILL!':'POINT')}
  }
  if(ball.x<-40||ball.x>W+40){if(!dead)fault(lastTeam,'OUT!')}
}
/* ---- drawing ---- */
/* ---- retro pixel-art drawing: everything is drawn at 1/3 size, then scaled up with crisp pixels ---- */
const PS=3, OW=Math.ceil(W/PS), OH=Math.ceil(H/PS);
const off=document.createElement('canvas');off.width=OW;off.height=OH;const o=off.getContext('2d');
const P=v=>Math.round(v/PS);
function px(x,y,w,h,col){o.fillStyle=col;o.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function pline(x0,y0,x1,y1,th,col){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;px(x-th/2,y-th/2,th,th,col)}}
function shade(hex,k){const n=parseInt(hex.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0')).join('')}
const SKY=['#2b86c9','#3a97d6','#4fa8e0','#69b9e8','#86c9ee','#a6d8f2'];
function scene(){
  const hz=P(300);
  for(let i=0;i<SKY.length;i++){px(0,i*hz/SKY.length,OW,hz/SKY.length+1,SKY[i])}
  // sun
  const sx=P(680),sy=P(70);for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const d=x*x+y*y;if(d<=121)px(sx+x,sy+y,1,1,d<64?'#fff6c2':'#ffe27a')}
  // clouds
  [[120,60,1],[330,42,.8],[540,86,1.1]].forEach(([x,y,s],k)=>{const cx=((P(x)+t*0.05*s)%(OW+40))-20,cy=P(y);px(cx,cy,22*s,5,'#ffffff');px(cx+4*s,cy-3,12*s,3,'#ffffff');px(cx+2,cy+5,18*s,2,'#dbeefa')});
  // ocean
  px(0,hz,OW,P(40),'#1b74a8');px(0,hz,OW,2,'#3b97c9');
  for(let i=0;i<14;i++){const wx=((i*23+t*0.2)%(OW+10))-5,wy=hz+4+(i%3)*4;px(wx,wy,6,1,'#9fd6f2')}
  // sand
  const sy0=P(318);px(0,sy0,OW,OH-sy0,'#f0d9a0');px(0,sy0,OW,2,'#fbe7b6');
  for(let i=0;i<70;i++){px((i*37)%OW,sy0+4+(i*19)%(OH-sy0-4),1,1,i%2?'#d9bd80':'#e6cc8f')}
  // umbrella and cooler (decor, behind the court)
  const ux=P(735),uy=P(330);pline(ux,uy,ux,uy-28,1,'#6b4a2b');
  for(let k=-12;k<=12;k++){const h=Math.round(5-Math.abs(k)*0.35);px(ux+k,uy-30-h,1,h+2,Math.floor((k+12)/4)%2?'#ffffff':RED)}
  px(P(40),P(380),10,6,'#1aa3c4');px(P(40),P(380),10,2,'#ffffff');
  // court rope and corner flags
  const fy=P(FLOOR);px(P(20),fy+1,P(760),1,RED);px(P(20),fy-2,1,4,RED);px(P(780),fy-2,1,4,RED);
  // net: posts, mesh, tape, antennas
  const nx=P(NET_X),nt=P(NET_TOP),nb=P(NET_TOP+86);px(nx-1,nt-4,2,fy-nt+4,'#cfc6b4');px(nx-1,nt-4,1,fy-nt+4,'#e9e2d3');
  for(let y=nt;y<=nb;y++)for(let x=nx-3;x<=nx+3;x++){if((y-nt)%2===0||(x-nx+3)%2===0)px(x,y,1,1,'rgba(255,255,255,.75)')}
  px(nx-4,nt-2,9,2,'#ffffff');px(nx-3,nb,7,1,'#ffffff');
  for(let k=0;k<10;k++)px(nx+2,nt-22+k*2,1,2,k%2?'#ffffff':RED);
}
function person(p){
  const fc=p.team===0?1:-1,tm=TEAMS[p.team],sk=p.skin,skD=shade(sk,.8),pose=p.pose;
  const fx=P(p.x),fy=P(p.y);
  // shadow on the sand
  const sh=Math.max(3,8-Math.round((FLOOR-p.y)/30));px(fx-sh,P(FLOOR)+1,sh*2,1,'rgba(0,0,0,.25)');
  const bend=pose==='bump'?4:pose==='ready'?2:0;
  const hipY=fy-24+bend, shY=fy-42+bend, headY=shY-11;
  // legs
  for(const side of [-1,1]){const hx=fx+side*2,kx=fx+side*2+fc*bend,ky=fy-12+Math.round(bend/2),tuck=p.air?fc*3:0;
    pline(hx,hipY,kx+tuck,ky,3,side<0?skD:sk);pline(kx+tuck,ky,fx+side*3+tuck,fy-2,3,side<0?skD:sk);px(fx+side*3+tuck-1+(fc>0?0:-1),fy-1,4,1,side<0?skD:sk)}
  // shorts
  const shorts=p.team===0?'#151515':'#0d5f73';px(fx-5,hipY-3,10,5,shorts);px(fx-5,hipY+2,4,1,shorts);px(fx+1,hipY+2,4,1,shorts);
  // arms (back arm first)
  const sB={x:fx-fc*4,y:shY+2},sF={x:fx+fc*4,y:shY+2};let back,front;
  if(pose==='spike'){front=[sF.x,sF.y,fx+fc*4,shY-9,fx+fc*6,shY-18];back=[sB.x,sB.y,fx+fc*4,shY+3,fx+fc*9,shY-3]}
  else if(pose==='jump'){front=[sF.x,sF.y,fx+fc*5,shY-8,fx+fc*4,shY-17];back=[sB.x,sB.y,fx-fc*1,shY-8,fx-fc*1,shY-17]}
  else if(pose==='bump'){front=[sF.x,sF.y,fx+fc*8,shY+9,fx+fc*12,shY+14];back=[sB.x,sB.y,fx+fc*7,shY+10,fx+fc*11,shY+15]}
  else{front=[sF.x,sF.y,fx+fc*5,shY+9,fx+fc*8,shY+4];back=[sB.x,sB.y,fx+fc*2,shY+9,fx+fc*5,shY+4]}
  pline(back[0],back[1],back[2],back[3],2,skD);pline(back[2],back[3],back[4],back[5],2,skD);
  // tank top
  px(fx-5,shY,10,hipY-shY-2,tm.jersey);px(fx-5,shY,1,hipY-shY-2,shade(tm.jersey,.8));px(fx-2,shY,4,2,sk);
  px(fx-5,shY+6,10,1,tm.trim);
  pline(front[0],front[1],front[2],front[3],2,sk);pline(front[2],front[3],front[4],front[5],2,sk);
  // head
  px(fx-1,headY+9,3,2,skD);                                   // neck
  px(fx-4,headY,9,10,sk);px(fx-4,headY+8,9,2,skD);            // face
  px(fx-4,headY-1,9,3,p.hair);px(fx-fc*4-(fc>0?0:0),headY+1,1,4,p.hair);
  px(fx-5,headY-1,11,1,tm.jersey);px(fc>0?fx+4:fx-7,headY,3,1,tm.jersey);   // visor + brim
  px(fc>0?fx:fx-4,headY+4,5,1,'#111');px(fc>0?fx+4:fx-4,headY+4,1,2,'#111'); // sunglasses
  px(fc>0?fx+2:fx-3,headY+7,2,1,shade(sk,.6));                // mouth
  // controlled-player arrow
  if(p.ctl&&isHumanTeam(p.team)){const ay=headY-8+Math.round(Math.sin(t*.2)*1.5),col=p.team===0?'#ffffff':'#ffe27a';
    px(fx-3,ay,7,1,'#000');px(fx-3,ay+1,7,1,col);px(fx-2,ay+2,5,1,col);px(fx-1,ay+3,3,1,col);px(fx,ay+4,1,1,col);px(fx-4,ay,1,2,'#000');px(fx+4,ay,1,2,'#000')}
}
function vball(x,y){const bx=P(x),by=P(y);px(bx-2,P(FLOOR)+1,5,1,'rgba(0,0,0,.25)');
  px(bx-2,by-3,5,7,'#000');px(bx-3,by-2,7,5,'#000');px(bx-1,by-2,3,5,'#fff7d6');px(bx-2,by-1,5,3,'#fff7d6');
  const r=Math.floor(t/4)%4;px(bx-2+r%3,by-1+(r>>1),2,1,RED);px(bx+1-(r%2),by+1,1,1,'#1aa3c4')}
function txt(s,x,y,size,align,color,font){c.font=size+'px '+(font||'Anton, Impact, sans-serif');c.textAlign=align||'center';c.lineJoin='round';c.lineWidth=Math.max(3,size/6);c.strokeStyle='#000';c.strokeText(s,x,y);c.fillStyle=color||'#fff';c.fillText(s,x,y)}
function btn(r,label,on){c.fillStyle=on?RED:'#000';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,12);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.font='20px Anton, Impact, sans-serif';c.textAlign='center';c.fillText(label,r.x+r.w/2,r.y+r.h/2+7)}
const MB={p1:{x:190,y:220,w:200,h:54},p2:{x:410,y:220,w:200,h:54},d:[{x:170,y:296,w:140,h:44},{x:330,y:296,w:140,h:44},{x:490,y:296,w:140,h:44}],pts:[{x:250,y:360,w:90,h:40},{x:355,y:360,w:90,h:40},{x:460,y:360,w:90,h:40}]};
const PTS=[11,15,21];
function draw(){
  o.clearRect(0,0,OW,OH);scene();players.forEach(person);if(ball&&state!=='menu')vball(ball.x,ball.y);
  c.imageSmoothingEnabled=false;c.drawImage(off,0,0,OW*PS,OH*PS);
  if(state!=='menu'){c.fillStyle='rgba(0,0,0,.65)';c.beginPath();c.roundRect(250,8,300,40,10);c.fill();
    txt(TEAMS[0].name+'   '+score[0]+'  –  '+score[1]+'   '+TEAMS[1].name,400,36,22);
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
window.BeachGame={show(){active=true;draw();loop();if(state==='play'||state==='serve'||state==='dead')window.Snd&&Snd.music('beach')},pause(){active=false;for(const k in keys)keys[k]=false},_s:()=>({state,score,ball,players,touches,lastTeam,mode,keys,banner})};
draw();
})();
