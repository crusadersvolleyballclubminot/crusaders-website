/* Serve Challenge: aim, pick your serve, then time your contact at the top of the toss.
   Passers move to dig your serve, so find the seams, serve hard and chain aces. */
(()=>{
const cv=document.getElementById('svc');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,PS=2,OW=400,OH=225,RED='#cd0b3f';
const off=document.createElement('canvas');off.width=OW;off.height=OH;const q=off.getContext('2d');
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
function qp(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function qcirc(cx,cy,r,c){for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)+r*.4));qp(cx-w,cy+y,w*2+1,1,c)}}
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const CX0=30,CX1=370,NET=200,CY0=46,CY1=196,ATK=257,SX=16;
const ZONES={1:[285,CY0],6:[285,CY0+50],5:[285,CY0+100],2:[NET,CY0],3:[NET,CY0+50],4:[NET,CY0+100]};
const TEAMS=[['Bismarck Bison','#7a4a2a'],['Fargo Frost','#7fd0ff'],['Grand Forks Flyers','#2f8f4f'],['Brandon Blizzard','#2f5fd0'],['Regina Rush','#f2c230'],['Saskatoon Storm','#5a5a6a'],['Winnipeg Wolves','#8a3fd1'],['Duluth Dragons','#e07a1f'],['Twin Cities Titans','#111111'],['The Troll Kings','#5c9a34']];
const scEl=document.getElementById('svsc'),bsEl=document.getElementById('svbs');
let prog=store.get('cvc-serve2',{stars:Array(10).fill(0),ace:0});if(!prog.stars||prog.stars.length!==10)prog={stars:Array(10).fill(0),ace:0};
let active=false,state='menu',t=0,st=0,mode='career',lvl=0,serveN=0,score=0,streak=0,strikes=0,aces=0,lastRes=null,callZone=0;
let sy=121,ret={x:300,y:121},type='jump',tossT=0,ball=null,passers=[],wind={x:0,y:0},parts=[],crowdJump=0;
if(bsEl)bsEl.textContent=prog.ace;
const goals=L=>[100,220,360];
const level=()=>mode==='career'?lvl:Math.min(9,Math.floor(serveN/4));
function setupServe(){serveN++;const L=level(),n=[2,3,3,4,4,5,5,6,6,6][L];passers=[];
  for(let i=0;i<n;i++){let p,tries=0;do{p={x:NET+14+R()*(CX1-NET-24),y:CY0+10+R()*(CY1-CY0-20)};tries++}while(tries<60&&passers.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<34));passers.push({x:p.x,y:p.y,hx:p.x,hy:p.y,dive:0,face:-1})}
  wind=L>=3?{x:(R()-.5)*(.18+L*.03),y:(R()-.5)*(.3+L*.05)}:{x:0,y:0};
  callZone=serveN%3===0?1+Math.floor(R()*6):0;tossT=0;ball=null;state='aim';st=0;if(callZone)snd('whistle')}
function startMatch(m,L){mode=m;lvl=L;serveN=0;score=0;streak=0;strikes=0;aces=0;lastRes=null;if(scEl)scEl.textContent=0;state='intro';st=0;mus('spike')}
function hit(){const e=clamp((tossT-34)/26,-1,1),ae=Math.abs(e),perfect=ae<=.2,jump=type==='jump';
  const wob=jump?6:4,tx0=ret.x+Math.sin(t*.09)*wob*(.5+ae),ty0=ret.y+Math.cos(t*.11)*wob*(.5+ae);
  const scat=ae*(jump?40:22),a=R()*6.283,rr=Math.sqrt(R())*scat;let tx=tx0+e*(jump?34:18)+Math.cos(a)*rr,ty=ty0+Math.sin(a)*rr;
  const n=jump?Math.round(32+ae*10):52;tx+=wind.x*n*(jump?.7:1.4);ty+=wind.y*n*(jump?.7:1.4);
  ball={x0:SX+6,y0:sy,x1:tx,y1:ty,f:0,n,jump,perfect,e,decoy:{x:tx+(R()-.5)*50,y:ty+(R()-.5)*50},fire:streak>=2};
  state='fly';st=0;snd(jump?'spike':'serve');if(perfect){burst(SX+8,sy-14,'#f2c230',10)}}
function burst(x,y,c,n){for(let i=0;i<n;i++){const a=R()*6.283,s=.5+R()*2;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,t:20+R()*15,c})}}
function judge(){const b=ball,x=b.x1,y=b.y1,L=level();let pts=0,label='',sub=[],good=false,ace=false;
  if(x<NET){label='INTO THE NET';snd('wrong')}
  else if(x>CX1||y<CY0||y>CY1){label='OUT!';snd('wrong')}
  else{const reach=9+L*.25;let best=null,bd=1e9;for(const p of passers){const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p}}
    if(best&&bd<=reach*.55){label='PASSED';sub.push('They dug it. Find the open floor!');best.dive=20;snd('bump');good=true}
    else if(best&&bd<=reach){label='SHANKED!';pts=10;best.dive=20;snd('hit');good=true}
    else{ace=true;label='ACE!';pts=30;if(b.jump){pts+=10;sub.push('jump +10')}if(b.perfect){pts+=10;sub.push('perfect +10')}crowdJump=40;burst(x,y,RED,18);burst(x,y,'#ffffff',10)}
    if(callZone){const z=ZONES[callZone];if(x>=z[0]&&x<z[0]+85&&y>=z[1]&&y<z[1]+50){pts+=20;sub.push('zone '+callZone+' +20')}}}
  if(ace){streak++;aces++;const m=streak>=3?2:streak===2?1.5:1;pts=Math.round(pts*m);if(m>1)sub.push((streak>=3?'ON FIRE ':'')+'x'+m);snd(streak>=3?'win':'point')}
  else{streak=0;if(mode==='ace'&&!(label==='SHANKED!'))strikes++}
  score+=pts;if(scEl)scEl.textContent=score;lastRes={label,sub:sub.join('  ·  '),pts,x,y,ace};state='result';st=0}
function endMatch(){state='end';st=0;mus(null);
  if(mode==='career'){const g=goals(lvl),s=score>=g[2]?3:score>=g[1]?2:score>=g[0]?1:0;lastRes.stars=s;if(s>prog.stars[lvl])prog.stars[lvl]=s;snd(s?'win':'lose')}
  else{lastRes.newBest=score>prog.ace;if(score>prog.ace)prog.ace=score;if(bsEl)bsEl.textContent=prog.ace;snd('clear');snd('crowd')}store.set('cvc-serve2',prog)}
function update(){t++;st++;if(crowdJump>0)crowdJump--;parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.t--});parts=parts.filter(p=>p.t>0);
  if(state==='intro'){if(st>100)setupServe();return}
  if(state==='toss'){tossT++;if(tossT>70){lastRes={label:'MISSED TOSS',sub:'Hit the ball near the top of the toss',pts:0};streak=0;if(mode==='ace')strikes++;state='result';st=0;snd('wrong')}return}
  if(state==='fly'){const b=ball;b.f++;const L=level(),react=Math.max(5,15-L)+(b.jump?0:9),spd=.8+L*.15;
    for(const p of passers){if(b.f<react)continue;const tgt=(!b.jump&&b.f<b.n*.55)?b.decoy:{x:b.x1,y:b.y1};const dx=tgt.x-p.x,dy=tgt.y-p.y,d=Math.hypot(dx,dy);if(d>1){p.x+=dx/d*Math.min(spd,d);p.y+=dy/d*Math.min(spd,d)}p.face=dx<0?-1:1}
    if(b.f>=b.n)judge();return}
  if(state==='result'){passers.forEach(p=>{if(p.dive>0)p.dive--});if(st>95){const done=mode==='career'?serveN>=10:strikes>=3;if(done)endMatch();else setupServe()}}}
/* ---- drawing ---- */
function txt(s,x,y,size,align='center',font='Anton, Impact, sans-serif',col='#fff'){ctx.font=size+'px '+font;ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function crowd(y0,h){qp(0,y0,OW,h,'#1a1418');const cols=[RED,'#ffffff','#111','#e0ac80','#8d5a3b','#f2c230','#c58d62'];for(let r=0;r<Math.floor(h/9);r++)for(let x=3+(r%2)*5;x<OW;x+=10){const j=crowdJump>0&&((x+r*7)%3===0)?-Math.abs(Math.sin((crowdJump+x)*.4))*3:0;qcirc(x,y0+4+r*9+j,2,cols[(x*7+r*3)%7]);qp(x-2,y0+6+r*9+j,5,3,cols[(x*3+r)%7])}}
function player(x,y,col,face,dive){x=Math.round(x);y=Math.round(y);qp(x-8,y+6,16,4,'rgba(0,0,0,.25)');const sk='#e0ac80',dk=col==='#111111'?'#444':col;
  if(dive>0){const dx=face*7;qp(x-7+dx/2,y-3,14,8,'#111');qp(x-6+dx/2,y-2,12,6,dk);qp(x+face*11-2,y-2,4,4,'#111');qp(x+face*11-1,y-1,2,2,sk);qp(x+face*11-2,y+2,4,3,'#111');qp(x+face*11-1,y+2,2,2,sk);qcirc(x-face*2,y,4,'#111');qcirc(x-face*2,y,3,sk);return}
  qp(x-8,y-4,16,9,'#111');qp(x-7,y-3,14,7,dk);qp(x-1,y-3,2,7,'#ffffff');qp(x-10,y-2,3,5,'#111');qp(x-9,y-1,1,3,sk);qp(x+7,y-2,3,5,'#111');qp(x+8,y-1,1,3,sk);qcirc(x,y-1,4,'#111');qcirc(x,y-1,3,sk);qp(x-3,y-4,6,2,'#2a1a10')}
function vb(x,y,r){qcirc(x,y,r+1,'#111');qcirc(x,y,r,'#ffffff');qp(x-r,y,r*2+1,1,RED);qp(x,y-r+1,1,r,RED)}
function render(){
  qp(0,0,OW,OH,'#14141a');crowd(0,42);crowd(200,25);
  qp(CX0-6,CY0-4,CX1-CX0+12,CY1-CY0+8,'#a8723b');qp(CX0,CY0,CX1-CX0,CY1-CY0,'#c98a4b');qp(CX0,CY0,NET-CX0,CY1-CY0,'rgba(205,11,63,.16)');for(let x=CX0;x<CX1;x+=17)qp(x,CY0,1,CY1-CY0,'rgba(0,0,0,.08)');
  qp(CX0,CY0,CX1-CX0,2,'#fff');qp(CX0,CY1-2,CX1-CX0,2,'#fff');qp(CX0,CY0,2,CY1-CY0,'#fff');qp(CX1-2,CY0,2,CY1-CY0,'#fff');qp(143,CY0,1,CY1-CY0,'#fff');qp(ATK,CY0,1,CY1-CY0,'#fff');
  if(state!=='menu'){for(const z in ZONES){const [zx,zy]=ZONES[z],hi=callZone===+z&&(state==='aim'||state==='toss'||state==='fly');if(hi)qp(zx+1,zy+1,84,49,'rgba(242,194,48,'+(.25+.12*Math.sin(t*.15))+')');}}
  // net (seen from above with a shadow)
  qp(NET+1,CY0-6,5,CY1-CY0+12,'rgba(0,0,0,.25)');qp(NET-2,CY0-6,4,CY1-CY0+12,'#222');for(let y=CY0-6;y<CY1+6;y+=3)qp(NET-2,y,4,1,'#ddd');qp(NET-3,CY0-9,6,4,'#9aa3ad');qp(NET-3,CY1+5,6,4,'#9aa3ad');
  if(state==='menu'){ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H);return}
  const col=mode==='career'?TEAMS[lvl][1]:TEAMS[level()][1];
  passers.forEach(p=>player(p.x,p.y,col,p.face,p.dive));
  // server and ball
  player(SX,sy,RED,1,0);
  if(state==='aim'||state==='toss'){const jump=type==='jump',wob=jump?6:4;const rx=ret.x+Math.sin(t*.09)*wob*.5,ry=ret.y+Math.cos(t*.11)*wob*.5,c=ret.x<NET||ret.x>CX1||ret.y<CY0||ret.y>CY1?RED:'#ffffff';
    for(let i=0;i<12;i++){const a=i/12*6.283;qp(rx+Math.cos(a)*7,ry+Math.sin(a)*7,1,1,c)}qp(rx-1,ry-4,2,8,c);qp(rx-4,ry-1,8,2,c);
    for(let i=1;i<12;i++){const k=i/12;if(i%2)qp(SX+6+(rx-SX-6)*k,sy+(ry-sy)*k-Math.sin(k*Math.PI)*12,1,1,'rgba(255,255,255,.45)')}}
  if(state==='aim')vb(SX+5,sy-4,2);
  if(state==='toss'){const h=Math.sin(Math.min(1,tossT/68)*Math.PI)*34;vb(SX+5,sy-6-h,3)}
  if(state==='fly'||state==='result'){const b=ball;if(b){const k=Math.min(1,b.f/b.n),x=b.x0+(b.x1-b.x0)*k,yb=b.y0+(b.y1-b.y0)*k+(b.jump?0:Math.sin(k*18)*3*(1-k)),z=Math.sin(k*Math.PI)*(b.jump?26:36);
      if(state==='fly'){qp(x-3,yb+1,7,3,'rgba(0,0,0,.3)');if(b.fire)for(let i=1;i<6;i++){const kk=Math.max(0,k-i*.02);qp(b.x0+(b.x1-b.x0)*kk-1,b.y0+(b.y1-b.y0)*kk-Math.sin(kk*Math.PI)*(b.jump?26:36)-1,3,3,i%2?'#ff7a1a':'#f2c230')}vb(Math.round(x),Math.round(yb-z),z>16?4:3)}
      else if(lastRes&&lastRes.x!==undefined){const pass=lastRes.label==='PASSED'||lastRes.label==='SHANKED!';const s2=Math.min(1,st/40);const bx=pass?lastRes.x+(lastRes.x<300?40:-30)*s2:lastRes.x,by=pass?lastRes.y-Math.sin(s2*Math.PI)*30:lastRes.y;vb(Math.round(bx),Math.round(by),3)}}}
  parts.forEach(p=>qp(p.x,p.y,2,2,p.c));
  ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H);
  // HUD
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,40);
  if(mode==='career'){const g=goals(lvl);txt('VS '+TEAMS[lvl][0].toUpperCase(),16,28,18,'left');txt('SERVE '+Math.min(serveN,10)+' / 10',W/2-40,28,18);txt('SCORE '+score,W-260,28,20,'left');for(let i=0;i<3;i++)star(W-90+i*26,20,score>=g[i])}
  else{txt('ACE ATTACK',16,28,18,'left');txt('SCORE '+score,W/2,28,20);txt('MISSES '+'X'.repeat(strikes)+'·'.repeat(Math.max(0,3-strikes)),W-16,28,18,'right','Anton, Impact, sans-serif',strikes?RED:'#fff')}
  if(streak>=2&&state!=='end')txt(streak>=3?'ON FIRE! x2':'ACE STREAK x1.5',W/2,64,18,'center','Anton, Impact, sans-serif',streak>=3?'#ff7a1a':'#f2c230');
  if(wind.x||wind.y){const wx=W-70,wy=80,m=Math.hypot(wind.x,wind.y),ang=Math.atan2(wind.y,wind.x);ctx.save();ctx.translate(wx,wy);ctx.rotate(ang);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(18,0);ctx.lineTo(10,-7);ctx.moveTo(18,0);ctx.lineTo(10,7);ctx.stroke();ctx.restore();txt('WIND '+Math.round(m*40),wx,wy+30,14)}
  if(state==='aim'||state==='toss'){btnR(TB1,'JUMP SERVE',type==='jump');btnR(TB2,'FLOAT SERVE',type==='float');
    if(state==='aim'){btnR(SB,'TOSS',true);txt(callZone?"COACH'S CALL: ZONE "+callZone+" (+20)":'Tap their court to aim  ·  Space or TOSS to toss',W/2,H-56,16,'center','Anton, Impact, sans-serif',callZone?'#f2c230':'#fff')}
    else{const bx=W/2-200,by=330,bw=400,bh=22,fx=f=>bx+bw*f/70;ctx.fillStyle='#000';ctx.fillRect(bx-4,by-4,bw+8,bh+8);ctx.fillStyle='#333';ctx.fillRect(bx,by,bw,bh);
      ctx.fillStyle='rgba(242,194,48,.45)';ctx.fillRect(fx(21),by,fx(47)-fx(21),bh);ctx.fillStyle='#f2c230';ctx.fillRect(fx(30),by,fx(38)-fx(30),bh);txt('PERFECT',fx(34),by-8,13,'center','Anton, Impact, sans-serif','#f2c230');
      const mx=fx(Math.min(70,tossT));ctx.fillStyle='#fff';ctx.fillRect(mx-3,by-6,6,bh+12);ctx.strokeStyle=RED;ctx.lineWidth=2;ctx.strokeRect(mx-3,by-6,6,bh+12);
      txt('HIT IT AT THE TOP!  (Space or tap)',W/2,H-56,20,'center','Anton, Impact, sans-serif','#f2c230')}}
  if(state==='intro'){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,H);txt(mode==='career'?TEAMS[lvl][0].toUpperCase():'ACE ATTACK',W/2,190,46,'center','BPimperial, Impact, sans-serif');
    txt(mode==='career'?'10 serves  ·  Goal: '+goals(lvl)[0]+' for 1 star, '+goals(lvl)[2]+' for 3 stars':'Serve until you miss 3 times. Passes count as misses!',W/2,232,20);if(mode==='career'&&lvl>=3)txt('Watch the wind!',W/2,262,18,'center','Anton, Impact, sans-serif','#7fd0ff')}
  if(state==='result'&&lastRes){const big=lastRes.ace;txt(lastRes.label,W/2,big?170:160,big?64:44,'center','BPimperial, Impact, sans-serif',big?'#ffffff':lastRes.pts?'#f2c230':'#ffffff');txt((lastRes.pts?'+'+lastRes.pts:'0')+(lastRes.sub?'   '+lastRes.sub:''),W/2,big?206:196,20)}
  if(state==='end'){ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(0,0,W,H);
    if(mode==='career'){const s=lastRes.stars;txt(s?'YOU BEAT '+TEAMS[lvl][0].toUpperCase()+'!':'NOT QUITE!',W/2,150,40,'center','BPimperial, Impact, sans-serif');for(let i=0;i<3;i++)star(W/2-50+i*50,190,i<s,1.8);txt('Score '+score+'  ·  '+aces+' aces',W/2,250,22);
      btnR(EB1,s&&lvl<9?'NEXT TEAM':'SERVE AGAIN',true);btnR(EB2,'ALL TEAMS',false)}
    else{txt('ACE ATTACK OVER',W/2,160,44,'center','BPimperial, Impact, sans-serif');txt('Score '+score+'  ·  '+aces+' aces  ·  Best '+prog.ace+(lastRes.newBest?'  ·  NEW BEST!':''),W/2,206,22);btnR(EB1,'PLAY AGAIN',true);btnR(EB2,'MENU',false)}}
  if(state==='paused'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,210,50,'center','BPimperial, Impact, sans-serif');txt('Tap to keep serving',W/2,250,20)}
}
function menuDraw(){render();ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(0,0,W,H);txt('SERVE CHALLENGE',W/2,58,44,'center','BPimperial, Impact, sans-serif');txt('Beat all 10 teams. Find the seams, time your contact, chain aces.',W/2,88,17);
  TEAMS.forEach((tm,i)=>{const r=card(i),open=i===0||prog.stars[i-1]>0;ctx.fillStyle=open?'#000':'#222';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.fill();ctx.strokeStyle=open?tm[1]==='#111111'?'#fff':tm[1]:'#444';ctx.lineWidth=3;ctx.stroke();
    txt((i+1)+'',r.x+16,r.y+24,16,'center','Anton, Impact, sans-serif',open?'#fff':'#666');const nm=tm[0].split(' ');txt(nm.slice(0,-1).join(' '),r.x+r.w/2,r.y+30,13,'center','Anton, Impact, sans-serif',open?'#fff':'#666');txt(nm[nm.length-1],r.x+r.w/2,r.y+48,15,'center','Anton, Impact, sans-serif',open?'#fff':'#666');
    if(open)for(let k=0;k<3;k++)star(r.x+r.w/2-22+k*22,r.y+66,k<prog.stars[i],.8);else txt('LOCKED',r.x+r.w/2,r.y+72,12,'center','Anton, Impact, sans-serif','#666')});
  btnR(AB,'ACE ATTACK  ·  BEST '+prog.ace,true);txt('Total stars: '+prog.stars.reduce((a,b)=>a+b,0)+' / 30',W/2,436,16)}
function star(x,y,on,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?5:11,a=-Math.PI/2+i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fillStyle=on?'#f2c230':'#333';ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
const TB1={x:16,y:398,w:150,h:40},TB2={x:174,y:398,w:150,h:40},SB={x:W-176,y:392,w:160,h:48},EB1={x:W/2-150,y:290,w:300,h:52},EB2={x:W/2-150,y:352,w:300,h:44},AB={x:W/2-170,y:350,w:340,h:52};
const card=i=>({x:W/2-370+(i%5)*150,y:112+Math.floor(i/5)*110,w:140,h:96});
function btnR(r,label,on){ctx.fillStyle=on?RED:'#000';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,10);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=on?3:2;ctx.stroke();ctx.fillStyle='#fff';ctx.font=(r.h>44?22:17)+'px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+7)}
function draw(){if(state==='menu')menuDraw();else render()}
/* ---- input ---- */
function toss(){if(state!=='aim')return;state='toss';tossT=0;snd('jump')}
function press(){if(state==='aim')toss();else if(state==='toss')hit();else if(state==='paused'){state=prevState;mus('spike')}}
let prevState='aim',dragging=null;
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
function setRet(p){ret.x=clamp(p.x/PS,NET-20,CX1+20);ret.y=clamp(p.y/PS,CY0-15,CY1+15)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
  if(state==='menu'){for(let i=0;i<10;i++)if(inR(p,card(i))&&(i===0||prog.stars[i-1]>0)){snd('click');startMatch('career',i);return}if(inR(p,AB)){snd('click');startMatch('ace',0)}return}
  if(state==='end'){if(inR(p,EB1)){if(mode==='career'&&lastRes.stars&&lvl<9)startMatch('career',lvl+1);else startMatch(mode,lvl)}else if(inR(p,EB2)){state='menu';mus(null)}return}
  if(state==='paused'){press();return}
  if(state==='toss'){hit();return}
  if(state==='aim'){if(inR(p,TB1)){type='jump';snd('key');return}if(inR(p,TB2)){type='float';snd('key');return}if(inR(p,SB)){toss();return}
    if(p.x>W*.45){setRet(p);dragging='ret'}else if(p.x<W*.18){dragging='srv';sy=clamp(p.y/PS,CY0+4,CY1-4)}try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener('pointermove',e=>{if(!dragging||state!=='aim')return;const r=cv.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};if(dragging==='ret')setRet(p);else sy=clamp(p.y/PS,CY0+4,CY1-4)});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{dragging=null}));
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,ae=document.activeElement;if(ae&&ae.closest&&ae.closest('input,textarea,select'))return;
  const mv={ArrowUp:[0,-3],ArrowDown:[0,3],ArrowLeft:[-3,0],ArrowRight:[3,0]}[k];
  if(mv&&state==='aim'){e.preventDefault();ret.x=clamp(ret.x+mv[0],NET-20,CX1+20);ret.y=clamp(ret.y+mv[1],CY0-15,CY1+15);return}
  if((k==='w'||k==='W')&&state==='aim'){sy=clamp(sy-4,CY0+4,CY1-4);return}if((k==='s'||k==='S')&&state==='aim'){sy=clamp(sy+4,CY0+4,CY1-4);return}
  if((k==='1'||k==='j'||k==='J')&&state==='aim'){type='jump';snd('key');return}if((k==='2'||k==='f'||k==='F')&&state==='aim'){type='float';snd('key');return}
  if(k===' '||k==='Enter'){e.preventDefault();if(ae&&ae!==document.body&&ae.blur)ae.blur();if(e.repeat)return;
    if(state==='menu')startMatch('career',Math.max(0,prog.stars.findIndex(s=>s===0)===-1?9:prog.stars.findIndex(s=>s===0)));else if(state==='end'){if(mode==='career'&&lastRes.stars&&lvl<9)startMatch('career',lvl+1);else startMatch(mode,lvl)}else press()}
  else if(k==='Escape'&&(state==='end'||state==='aim')){state='menu';mus(null)}});
/* ---- loop ---- */
let raf=0,last=0,acc=0;
function frame(ts){raf=0;if(!active||document.hidden){if(state==='aim'||state==='toss'){prevState='aim';state='paused';mus(null)}draw();return}
  let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=0;if(dt>.1)dt=.1;acc+=dt;while(acc>=1/60){update();acc-=1/60}draw();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active){last=performance.now();acc=0;raf=requestAnimationFrame(frame)}}
window.ServeGame={show(){active=true;draw();loop();if(state!=='menu'&&state!=='end'&&state!=='paused')mus('spike')},pause(){active=false;draw()},
  _s:()=>({state,score,serveN,passers,ball,ret,lastRes,streak,mode,lvl,prog,setType:v=>{type=v},tossT:()=>tossT})};
draw();
})();
