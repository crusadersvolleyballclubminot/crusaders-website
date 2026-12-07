/* Crusader's Lair: an original Crusaders take on the classic "interactive cartoon" arcade game.
   Grumbleclaw stole the championship trophy. Go down into his lair and press the right move at the right moment. */
(()=>{
const cv=document.getElementById('lcv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,OW=400,OH=225,FL=184,RED='#cd0b3f',GOLD='#f2c230';
const off=document.createElement('canvas');off.width=OW;off.height=OH;const g=off.getContext('2d');
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const circ=(cx,cy,rad,c)=>{for(let y=-rad;y<=rad;y++){const w=Math.round(Math.sqrt(Math.max(0,rad*rad-y*y)));r(cx-w,cy+y,w*2+1,1,c)}};

/* ---------- the knight ---------- */
const AR='#c4ccd4',AD='#8a94a0',AL='#eef2f6';
function knight(x,y,pose,f,opt){opt=opt||{};x=Math.round(x);y=Math.round(y);const burnt=pose==='burnt',slimed=pose==='slimed';
  const A=burnt?'#2a2a2a':slimed?'#7fd14a':AR,D=burnt?'#151515':slimed?'#4f9a2a':AD,T=burnt?'#3a2020':slimed?'#5fb83a':RED,Wt=burnt?'#555':slimed?'#c9f0a0':'#fff';
  if(pose==='flat'){r(x-14,y-5,28,5,A);r(x-10,y-7,20,3,T);r(x-2,y-7,3,3,Wt);r(x+10,y-8,6,4,A);r(x+14,y-10,3,3,RED);for(let i=0;i<3;i++){const a=f*0.15+i*2.1;r(x+Math.cos(a)*10,y-16+Math.sin(a)*3,2,2,GOLD)}return}
  if(pose==='fall'){const s=1-(opt.k||0)*0.6;const yy=y+(opt.k||0)*40;r(x-4*s,yy-28*s,8*s,8*s,A);r(x-5*s,yy-20*s,10*s,10*s,T);r(x-9*s,yy-30*s,3*s,10*s,A);r(x+6*s,yy-30*s,3*s,10*s,A);return}
  let up=0,lean=0,crouch=0;if(pose==='duck')crouch=11;if(pose==='jump')up=opt.h||0;if(pose==='dash'||pose==='roll')lean=3;
  const Y=y-up,step=pose==='walk'?((f>>3)%2):0;
  // legs and boots
  if(pose==='jump'){r(x-6,Y-12,5,6,A);r(x+2,Y-10,5,6,A);r(x-7,Y-7,5,2,'#333');r(x+2,Y-5,5,2,'#333')}
  else{const lh=10-crouch*0.6;r(x-5,Y-lh-1+step,4,lh-1,A);r(x+1,Y-lh-1+(1-step),4,lh-1,A);r(x-6,Y-2,5,2,'#333');r(x+1,Y-2,5,2,'#333')}
  const by=Y-crouch*0.9; // body base
  r(x-6+lean,by-21,12,12,T);r(x-1+lean,by-20,2,9,Wt);r(x-4+lean,by-17,8,2,Wt);r(x-6+lean,by-10,12,1,D);
  // shield arm
  r(x-11+lean,by-21,5,10,RED);r(x-11+lean,by-21,5,1,GOLD);r(x-9+lean,by-19,1,7,Wt);
  // helmet + plume
  r(x-5+lean,by-31,10,10,A);r(x-5+lean,by-31,10,2,AL);r(x-1+lean,by-27,6,2,'#111');r(x-2+lean,by-35,4,4,burnt?'#444':RED);r(x-4+lean,by-34,2,2,burnt?'#444':RED);
  // sword arm
  if(pose==='swing'){const k=opt.k||0;if(k<0.35){r(x+6,by-26,3,8,A);r(x+7,by-38,2,12,'#e8eef4');r(x+5,by-26,6,2,GOLD)}else{r(x+6,by-20,8,3,A);r(x+13,by-20,16,2,'#e8eef4');r(x+12,by-22,2,6,GOLD);if(k<0.8){g.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<6;i++)r(x+14+i*3,by-30+i*2,3,2,'rgba(255,255,255,.55)')}}}
  else{r(x+6+lean,by-20,3,8,A);r(x+8+lean,by-14,4,2,GOLD);r(x+9+lean,by-25,2,11,burnt?'#555':'#e8eef4')}
  if(burnt)for(let i=0;i<3;i++){const sy=((f*0.6+i*14)%40);circ(x-4+i*4,by-36-sy,2+(sy>>4),'rgba(120,120,120,'+(0.6-sy/70).toFixed(2)+')')}
  if(slimed){r(x-7,by-36,14,3,'#7fd14a');r(x-6,by-33,2,6,'#7fd14a');r(x+3,by-33,2,8,'#7fd14a')}
  if(opt.net){g.strokeStyle='rgba(230,220,180,.85)';g.lineWidth=1;for(let i=-16;i<=16;i+=4){g.beginPath();g.moveTo(x+i,y-40);g.lineTo(x+i*0.6,y);g.stroke()}for(let j=y-38;j<y;j+=5){g.beginPath();g.moveTo(x-16,j);g.lineTo(x+16,j);g.stroke()}}
  if(opt.dizzy)for(let i=0;i<3;i++){const a=f*0.2+i*2.1;r(x+Math.cos(a)*9-1,by-40+Math.sin(a)*3,3,3,GOLD)}
}

/* ---------- monsters ---------- */
function troll(x,y,f,club,flip){const s=flip?-1:1,R2=(a,b,w,h,c)=>r(s>0?x+a:x-a-w,y+b,w,h,c),G1='#4f8a2e',G2='#3a6a20',G3='#6aa83c';const st=(f>>3)%2;
  R2(-8,-3+st,6,3,'#2c4a1c');R2(2,-3+(1-st),6,3,'#2c4a1c');R2(-9,-16,18,13,G1);R2(-9,-8,18,3,'#6b4a2a');R2(-7,-28,14,12,G3);R2(-8,-30,3,3,G3);R2(5,-30,3,3,G3);
  R2(-4,-24,2,2,'#ff3030');R2(2,-24,2,2,'#ff3030');R2(-4,-19,8,1,'#1c2a10');R2(-3,-18,1,2,'#fff');R2(2,-18,1,2,'#fff');
  if(club==='up'){R2(-13,-30,4,14,G1);R2(-15,-44,7,15,'#7a5a3a');R2(-16,-46,9,4,'#5a3e22')}else{R2(-14,-16,4,10,G1);R2(-26,-10,14,5,'#7a5a3a')}R2(9,-16,4,10,G2)}
function bandit(x,y,f){r(x-5,y-10,4,10,'#3a3030');r(x+1,y-10,4,10,'#3a3030');r(x-6,y-22,12,12,'#4a4a52');r(x-5,y-31,10,9,'#e0b090');r(x-5,y-31,10,3,'#222');r(x-5,y-27,10,2,'#111');r(x-3,y-27,2,1,'#fff');r(x+2,y-27,2,1,'#fff');r(x-9,y-21,3,8,'#4a4a52');r(x+6,y-21,3,8,'#4a4a52')}
function bat(x,y,f){const up=(f>>2)%2;r(x-2,y-2,4,4,'#2a1a30');if(up){r(x-8,y-6,6,3,'#3a2a44');r(x+2,y-6,6,3,'#3a2a44')}else{r(x-8,y,6,3,'#3a2a44');r(x+2,y,6,3,'#3a2a44')}r(x-1,y-1,1,1,'#ff4040');r(x+1,y-1,1,1,'#ff4040')}
function dragon(x,y,f,o){o=o||{};const B='#7a1a28',D='#4a0e18',L='#c0392b',hx=x-40+(o.lunge||0)*-70,hy=y-62+(o.lunge||0)*30+(o.recoil||0)*-14,fl=Math.sin(f*0.12)>0;
  // wings
  if(fl){for(let i=0;i<5;i++)r(x-10+i*10,y-120+i*6,12,40-i*6,D)}else{for(let i=0;i<5;i++)r(x-10+i*10,y-96+i*2,12,26,D)}
  r(x-20,y-60,90,50,B);r(x-14,y-26,78,14,L);for(let i=0;i<6;i++)r(x-10+i*12,y-66,6,8,D);
  r(x-18,y-14,14,14,B);r(x+40,y-14,14,14,B);r(x-20,y-2,18,3,'#222');r(x+38,y-2,18,3,'#222');
  // tail
  const tw=o.tail||0;r(x+66,y-34+tw*20,40,10,B);r(x+100,y-30+tw*30,30,8,B);r(x+124,y-34+tw*36,10,10,D);
  // neck + head
  g.strokeStyle=B;g.lineWidth=16;g.beginPath();g.moveTo(x-4,y-50);g.quadraticCurveTo(x-20,y-90,hx+20,hy+8);g.stroke();
  r(hx-24,hy-6,40,22,B);r(hx-34,hy+2,14,12,B);r(hx-34,hy+12,30,4,L);r(hx-6,hy-12,6,8,D);r(hx+6,hy-14,6,9,D);
  r(hx-10,hy,6,5,o.hurt?'#fff':GOLD);r(hx-8,hy+1,2,3,'#111');r(hx-32,hy+3,3,2,'#111');
  if(o.fire){const n=o.fire;for(let i=0;i<14;i++){const fx=hx-40-i*12*n,fy=hy+10+Math.sin(f*0.5+i)*4+i*n*2.2;circ(fx,fy,4+i*0.6,i%3?'#ff8a2a':'#ffd23a')}}}

/* ---------- rooms (each is a list of dangers you must answer) ---------- */
const ROOMS=[
 {name:'The Gate',theme:'gate',steps:['door','blade','pit']},
 {name:'Hall of Blades',theme:'blades',steps:['blade','arrow','blade','exitR']},
 {name:'Troll Bridge',theme:'bridge',steps:['pit','troll','rock']},
 {name:'The Bandit Cellar',theme:'cellar',steps:['bandit','bats','spikes']},
 {name:'The Grumbling Slime',theme:'slime',steps:['slime','rock','slime','exitL']},
 {name:'Boulder Run',theme:'run',chain:true,steps:['boulder','pit','boulder','door']},
 {name:'The Furnace',theme:'furnace',steps:['fire','spikes','arrow','fire']},
 {name:'Troll Barracks',theme:'barracks',steps:['troll','bandit','bats','troll']},
 {name:'The Crumbling Treasury',theme:'treasury',chain:true,steps:['rock','blade','pit','rock','exitR']},
 {name:"Grumbleclaw's Throne",theme:'throne',steps:['dfire','dtail','dlunge','dfire','dtail','dlunge','ddive','dfire','ddive','dlunge']}];
const KEYOF={door:'right',blade:'down',pit:'up',arrow:'sword',exitR:'right',exitL:'left',troll:'sword',rock:'right',bandit:'right',bats:'sword',spikes:'left',slime:'up',boulder:'up',fire:'right',dfire:'left',dtail:'up',dlunge:'sword',ddive:'right'};
const DEATH={door:'bonk',blade:'bonk',pit:'fall',arrow:'flat',exitR:'fall',exitL:'fall',troll:'launch',rock:'flat',bandit:'net',bats:'dizzy',spikes:'launch',slime:'slimed',boulder:'flat',fire:'burnt',dfire:'burnt',dtail:'launch',dlunge:'flat',ddive:'flat'};
const GAGS={bonk:['BONK!','Ouch. Right on the helmet.'],fall:['AAAAAHHH...','That was a long way down.'],flat:['SQUASHED!','Flat as a pancake.'],launch:['YEEOWW!','Launched clean out of the room.'],net:['CAUGHT!','Tangled in a bandit net.'],dizzy:['BATTY!','The bats got the best of you.'],slimed:['SPLAT!','Covered in grumbling slime.'],burnt:['TOASTED!','Extra crispy.']};
const KEYLBL={up:'▲ JUMP',down:'▼ DUCK',left:'◀ LEFT',right:'▶ RIGHT',sword:'SWORD'};

/* ---------- state ---------- */
let scroll=0,lastKx=150,punch=0,roomDeaths=0,runDeaths=0,perfectMsg=0,grade='',cam={x:0,y:0,w:OW},active=false,raf=0,state='title',t=0,mode=0,room=0,step=0,phase='in',pf=0,lives=5,score=0,shown=0,flash=0,deathKind='',save=store.get('cvc-lair',{reached:0,best:0}),startSel=0,pausedFrom='play',titleSel=0,ok=false,lastKey=null,cardT=0,winT=0,stepRes=0;
const PH={in:34,warn:0,prompt:0,ok:46,dead:110,out:14};
function warnLen(h){return {door:40,blade:46,pit:34,arrow:36,exitR:40,exitL:40,troll:46,rock:40,bandit:36,bats:40,spikes:34,slime:40,boulder:44,fire:38,dfire:44,dtail:40,dlunge:40,ddive:50}[h]||40}
function windowLen(){const base=mode===0?62:40;return Math.round(base*(1-0.028*room))}
const haz=()=>ROOMS[room].steps[step];
const HSND={door:['clank',null],blade:[null,'swish'],pit:['rumble',null],arrow:[null,'twang'],troll:['grunt','grunt'],rock:['rumble',null],bandit:[null,'whoosh'],bats:['squeak','squeak'],spikes:[null,'clank'],slime:['squelch','squelch'],boulder:['rumble','rumble'],fire:[null,'fwoosh'],dfire:['roar','fwoosh'],dtail:[null,'swish'],dlunge:[null,'grunt'],ddive:['roar','swish'],exitR:[null,null],exitL:[null,null]};
const ORIGIN={door:[250,44],blade:[95,30],pit:[150,FL+8],arrow:[330,FL-24],troll:[330,FL-30],rock:[150,24],bandit:[124,22],bats:[330,FL-34],spikes:[150,FL-6],slime:[330,FL-12],boulder:[330,FL-22],fire:[14,FL-14]};
function newGame(m,from){mode=m;room=from||0;lives=m===0?7:5;score=0;runDeaths=0;startRoom()}
function startRoom(){step=0;roomDeaths=0;state='card';cardT=110;snd('whistle');mus(room===ROOMS.length-1?'boss':'lair');if(room===ROOMS.length-1)setTimeout(()=>snd('roar'),500)}
function startStep(){phase=haz().startsWith('d')?'warn':'in';pf=0;ok=false;lastKey=null;state='play';if(phase==='warn')hsnd(0)}
function hsnd(i){const s=HSND[haz()];if(s&&s[i])snd(s[i])}
function setPhase(p){phase=p;pf=0}
function press(k){
  if(state==='title'){return}
  if(state!=='play')return;
  if(phase!=='prompt'){return}
  if(k===KEYOF[haz()]){ok=true;stepRes=Math.max(0,1-pf/windowLen());const pts=100*(room+1)+Math.round(stepRes*100);score+=pts;snd(k==='sword'?'spike':'whoosh');setPhase('ok');if(haz()==='dlunge'){snd('roar')}}
  else fail()}
function fail(){deathKind=DEATH[haz()];roomDeaths++;runDeaths++;setPhase('dead');punch=-8;snd(deathKind==='fall'?'lose':deathKind==='burnt'?'boom':'crash');if(deathKind==='launch'||deathKind==='bonk')setTimeout(()=>snd('hurt'),150);flash=8}
function update(){
  t++;if(flash>0)flash--;if(punch>0)punch--;else if(punch<0)punch++;if(perfectMsg>0)perfectMsg--;
  if(state==='card'){if(--cardT<=0)startStep();return}
  if(state==='win'){winT++;return}
  if(state!=='play')return;
  pf++;const h=haz();
  const inLen=ROOMS[room].chain&&step>0?16:PH.in;
  if(phase==='in'){scroll+=ROOMS[room].chain&&step>0?Math.max(0,(lastKx-150))/16+2:4;if(pf>=inLen){setPhase('warn');hsnd(0)}}
  else if(phase==='warn'&&pf>=warnLen(h)){setPhase('prompt');snd('key');hsnd(1);punch=10;flash=3}
  else if(phase==='prompt'&&pf>=windowLen())fail();
  else if(phase==='ok'&&pf>=PH.ok){if(step+1<ROOMS[room].steps.length){step++;if(ROOMS[room].chain||haz().startsWith('d')){if(haz().startsWith('d')){setPhase('warn');hsnd(0)}else setPhase('in')}else setPhase('out')}else roomClear()}
  else if(phase==='out'&&pf>=PH.out)startStep();
  else if(phase==='dead'&&pf>=PH.dead){lives--;if(lives<=0){state='over';mus(null);snd('gameover');saveProg()}else{state='card';cardT=80;step=0}}
}
function roomClear(){score+=250;snd('check');if(roomDeaths===0){score+=1000;perfectMsg=150}if(room+1>save.reached&&room+1<ROOMS.length)save.reached=room+1;saveProg();
  if(room===ROOMS.length-1){state='win';winT=0;score+=lives*500;grade=runDeaths===0?'S':runDeaths<=2?'A':runDeaths<=5?'B':'C';const order='CBAS';if(!save.grade||order.indexOf(grade)>order.indexOf(save.grade))save.grade=grade;if(mode===1)save.knight=true;saveProg();mus(null);snd('crowd');window.Snd&&Snd.celebrate&&Snd.celebrate('fanfare');return}
  room++;startRoom()}
function saveProg(){if(score>save.best)save.best=score;store.set('cvc-lair',save)}

/* ---------- drawing a room ---------- */
const TH={gate:['#3d3a42','#2e2b33','#5a5560'],blades:['#2e3446','#232838','#4a5370'],bridge:['#1d1a22','#141118','#3a3240'],cellar:['#33281f','#241c16','#4a3a2c'],slime:['#22342a','#18261e','#35503f'],run:['#4a3a2a','#3a2c1e','#6a5238'],furnace:['#3a1c16','#2a120e','#5a2a1c'],barracks:['#3a2e22','#2a2018','#5a4632'],treasury:['#33264a','#241a36','#4a3a6a'],throne:['#2e1218','#200a10','#4a1c24']};
function bg(){const th=ROOMS[room].theme,C=TH[th],so=Math.round(scroll)%24,s4=Math.round(scroll)%400;
  r(0,0,OW,OH,C[1]);for(let y=8;y<FL;y+=12)for(let x=((y/12)%2)*12-24-so;x<OW+24;x+=24){r(x,y,23,11,C[0])}
  g.save();g.translate(-s4,0);for(let rep2=0;rep2<2;rep2++){if(rep2)g.translate(400,0);bgDeco(th,C)}g.restore()}
function bgDeco(th,C){
  // floor
  if(th==='bridge'){r(0,FL,OW,OH-FL,'#0a080c');for(let x=0;x<OW;x+=14)r(x,FL-2,12,6,'#6b4a2a');r(0,FL-12,OW,1,'#8a6a42')}
  else if(th==='slime'){r(0,FL,OW,10,'#3a3a3a');r(0,FL+10,OW,OH-FL,'#3f8a2a');for(let x=0;x<OW;x+=10){const y=FL+12+Math.sin(t*0.08+x*0.2)*2;r(x,y,10,2,'#6fc04a')}}
  else{r(0,FL,OW,OH-FL,C[2]);r(0,FL,OW,2,'#000');for(let x=0;x<OW;x+=20)r(x,FL+8+((x/20)%2)*8,18,1,'rgba(0,0,0,.3)')}
  if(th==='cellar'){}
  // torches
  for(const tx of [60,340]){r(tx-2,90,4,14,'#5a3a20');const fl=Math.sin(t*0.4+tx)*1.5;circ(tx,84+fl,5,'#ff8a2a');circ(tx,85,3,'#ffd23a');g.fillStyle='rgba(255,170,60,.06)';g.beginPath();g.arc(tx,86,46,0,7);g.fill()}
  if(th==='gate'){r(150,40,100,8,'#5a3a20');r(150,40,8,FL-40,'#5a3a20');r(242,40,8,FL-40,'#5a3a20')}
  if(th==='blades'||th==='throne'){for(const bx of [110,290]){r(bx,30,24,40,RED);r(bx,70,10,6,RED);r(bx+14,70,10,6,RED);r(bx+10,36,4,26,'#fff');r(bx+4,44,16,4,'#fff')}}
  if(th==='cellar'){for(const bx of [20,350])r(bx,FL-26,22,26,'#6b4a2a')}
  if(th==='furnace'){for(let i=0;i<8;i++)r(i*50+((t>>2)%10),FL+6+(i%3)*6,30,2,'#ff6a1a');g.fillStyle='rgba(255,80,20,.08)';g.fillRect(0,0,OW,OH)}
  if(th==='barracks'){for(const bx of [24,330]){r(bx,60,40,4,'#6b4a2a');for(let i=0;i<4;i++)r(bx+4+i*9,40,2,24,'#c4ccd4')}}
  if(th==='treasury'){for(const [px,s] of [[30,22],[360,26],[300,14]]){for(let i=0;i<s;i+=2)r(px-s+i,FL-((s-Math.abs(i-s))*0.5),2,(s-Math.abs(i-s))*0.5,i%4?GOLD:'#d4a017')}}
  if(th==='throne'){r(330,FL-60,50,60,'#4a1c24');r(334,FL-110,42,52,'#5a2430');r(346,FL-130,18,20,'#5a2430')}
  if(th==='run'){r(0,30,OW,6,'#2a1e12')}
}
/* each danger: what it looks like in each phase, and where the knight is */
function scene(){
  if(phase==='out'){knight(300,FL,'stand',t,{});if(ROOMS[room].theme==='throne')drawTrophy(355,FL-128);g.fillStyle='rgba(0,0,0,'+(pf/PH.out).toFixed(2)+')';g.fillRect(0,0,OW,OH);return}
  const h=haz(),p=phase,k=pf/(p==='in'?PH.in:p==='warn'?warnLen(h):p==='prompt'?windowLen():p==='ok'?PH.ok:p==='dead'?PH.dead:PH.out),KX=150;
  let kx=KX,ky=FL,pose='stand',opt={};
  if(p==='in'){kx=ROOMS[room].chain&&step>0?lerp(lastKx,KX,ease(Math.min(1,k))):KX;knight(kx,ky,'walk',t*2,{});if(ROOMS[room].theme==='throne')drawTrophy(355,FL-128);return}
  const tt=p==='warn'?k*0.6:p==='prompt'?0.6+k*0.4:p==='in'?0:1; // how far the danger has come (reaches 1 at the end of the window)
  const dead=p==='dead',okp=p==='ok',dk=dead?Math.min(1,k*2.2):0,ok2=okp?k:0;
  switch(h){
    case 'door':{const dy=okp?lerp(tt*70,80,ok2):dead?80:tt*70;for(let i=0;i<5;i++)r(232+i*8,40,3,dy+4,'#5a5a62');r(228,40+dy,44,4,'#5a5a62');for(let i=0;i<5;i++)r(232+i*8,40+dy+4,3,4,'#3a3a40');
      if(okp){kx=lerp(KX,330,ease(ok2));pose=ok2<1?'dash':'stand'}if(dead){kx=KX+50;pose=dk<0.5?'dash':'stand';opt.dizzy=dk>=0.5}break}
    case 'blade':{const th=dead?lerp(-0.3,0,Math.min(1,dk*3)):okp?lerp(-0.25,1.5,ok2):lerp(-1.5,-0.25,tt);const px=KX+6,py=8,L=126;const bx=px+Math.sin(th)*L,by=py+Math.cos(th)*L;
      g.strokeStyle='#8a8a92';g.lineWidth=2;g.beginPath();g.moveTo(px,py);g.lineTo(bx,by);g.stroke();for(let i=-9;i<=9;i++)r(bx+i-1,by+Math.abs(i)*0.6-2,2,6-Math.abs(i)*0.3,i%3?'#dfe6ee':'#ffffff');
      if(okp)pose=ok2<0.75?'duck':'stand';if(dead){pose='stand';opt.dizzy=true;kx=KX-dk*30}break}
    case 'pit':{const crack=tt;if(!okp){for(let i=0;i<6;i++){r(KX-30+i*12,FL-1,2,4+crack*10,'#000');r(KX-30+i*12+2,FL+2+crack*6,4,1,'#000')}if(tt>0.3)for(let i=0;i<5;i++){const dy=((t*2+i*17)%40);r(KX-28+i*13,FL+dy,2,2,'#8a7a6a')}}
      const open=dead?1:okp?1:Math.max(0,(tt-0.8)*5);if(open>0)r(KX-34,FL,68*open,OH-FL,'#000');
      if(okp){const j=ease(ok2);kx=lerp(KX,KX+150,j);pose=ok2<1?'jump':'stand';opt.h=Math.sin(j*Math.PI)*50}if(dead){pose='fall';opt.k=dk}break}
    case 'arrow':{const ax=okp?lerp(KX+60,KX+20,ok2):dead?KX+12:lerp(OW+20,KX+60,tt);
      if(!okp||ok2<0.3)for(let i=0;i<3;i++){r(ax+i*14,FL-22+i*4,14,2,'#8a6a42');r(ax+i*14-3,FL-23+i*4,3,4,'#c4ccd4');r(ax+i*14+12,FL-24+i*4,4,6,'#fff')}
      else for(let i=0;i<3;i++){const fx=KX+20+ok2*40*(i+1),fy=FL-30-ok2*60*(i%2?1:-0.5);r(fx,fy,10,2,'#8a6a42')}
      if(okp){pose='swing';opt.k=ok2}if(dead){pose='flat'}break}
    case 'exitR':case 'exitL':{const right=h==='exitR';for(const [dx,isR] of [[40,false],[340,true]]){r(dx-16,FL-56,32,56,'#0b080c');r(dx-18,FL-60,36,4,'#6b4a2a');const glow=(isR===right)&&(p==='prompt'||p==='warn')&&((t>>3)%2||mode===0);if(glow){g.strokeStyle=GOLD;g.lineWidth=2;g.strokeRect(dx-17,FL-57,34,57)}}
      if(okp){kx=lerp(KX,right?340:40,ease(ok2));pose='walk';if(ok2>0.9)pose='stand'}if(dead){const wx=right?40:340;kx=lerp(KX,wx,Math.min(1,dk*1.4));pose=dk<0.7?'walk':'fall';opt.k=Math.max(0,(dk-0.7)*3)}break}
    case 'troll':{let tx=lerp(OW+30,KX+44,Math.min(1,tt*1.1)),club=tt>0.75?'up':'down',ty=FL;
      if(okp){tx=KX+44+ok2*260;ty=FL-Math.sin(ok2*Math.PI)*80;pose='swing';opt.k=ok2;if(ok2<0.5)r(KX+30,FL-40,2,2,'#fff')}
      if(dead){club='down';kx=KX-dk*200;ky=FL-Math.sin(dk*Math.PI)*60;pose=dk<1?'jump':'stand';opt.h=0}
      if(!okp||ok2<0.95)troll(tx,ty,t,club,true);if(okp&&ok2<0.4){textAt('POW!',KX+40,FL-50,GOLD)}break}
    case 'rock':{const ry=okp?lerp(20+tt*130,FL-14,Math.min(1,ok2*2.5)):dead?FL-10:lerp(-20,150,tt);circ(KX,FL-1,10+tt*8,'rgba(0,0,0,.35)');circ(KX,ry,14,'#6c6f78');circ(KX-4,ry-4,6,'#8d9099');
      if(okp){kx=lerp(KX,KX+120,ease(Math.min(1,ok2*1.4)));pose=ok2<0.7?'dash':'stand'}if(dead){pose='flat'}break}
    case 'bandit':{const bx=KX-26,by=okp?lerp(lerp(20,60,tt),FL,ok2):dead?FL:lerp(-10,60,tt);bandit(bx,by,t);g.strokeStyle='rgba(230,220,180,.8)';g.lineWidth=1;if(by<FL-30){for(let i=0;i<4;i++){g.beginPath();g.moveTo(bx+6,by-16);g.lineTo(bx+20+i*6,by+10);g.stroke()}}
      if(okp){kx=lerp(KX,KX+110,ease(ok2));pose=ok2<0.8?'roll':'stand'}if(dead){pose='stand';opt.net=true}break}
    case 'bats':{const bxs=okp?KX+30:lerp(OW+20,KX+30,tt);for(let i=0;i<6;i++){let x=bxs+i*10+Math.sin(t*0.3+i)*5,y=FL-30+Math.cos(t*0.25+i*2)*8;if(okp){x+=ok2*(i%2?120:60);y-=ok2*(40+i*15)}if(dead){x=KX+Math.sin(t*0.4+i)*14;y=FL-34+Math.cos(t*0.3+i)*10}bat(x,y,t+i*3)}
      if(okp){pose='swing';opt.k=ok2}if(dead){pose='stand';opt.dizzy=true}break}
    case 'spikes':{const sh=dead?10:okp?lerp(10*tt,10,ok2):tt>0.7?(tt-0.7)*12:0;for(let i=-3;i<=3;i++){r(KX+i*8-2,FL-sh,4,sh+1,'#c4ccd4');r(KX+i*8-1,FL-sh-2,2,2,'#fff')}if(!okp&&!dead&&(t>>2)%2&&tt>0.3)r(KX-24,FL-1,48,1,'#fff');
      if(okp){const j=ease(ok2);kx=lerp(KX,KX-60,j);pose=ok2<1?'jump':'stand';opt.h=Math.sin(j*Math.PI)*24}if(dead){ky=FL-Math.sin(Math.min(1,dk)*Math.PI)*70;pose='jump';opt.h=0;if(dk<0.6)textAt('YOWCH!',KX,FL-70,'#fff')}break}
    case 'slime':{const sx=okp?lerp(KX+30,-80,ok2):dead?KX-20:lerp(OW+40,KX+30,tt);for(let i=0;i<60;i+=3){const hh=10+Math.sin(i*0.3+t*0.2)*4;r(sx-30+i,FL-hh,3,hh,'#6fc04a')}r(sx-30,FL-16,60,4,'#9fe07a');r(sx-12,FL-12,3,3,'#1a3010');r(sx+4,FL-12,3,3,'#1a3010');
      if(okp){const j=ease(Math.min(1,ok2*1.3));pose=ok2<0.77?'jump':'stand';opt.h=Math.sin(j*Math.PI)*42}if(dead){pose='slimed'}break}
    case 'boulder':{const bx=okp?lerp(KX+20,-60,ok2):dead?KX+4:lerp(OW+40,KX+20,tt),rot=t*0.2;circ(bx,FL-20,20,'#7a6248');circ(bx-6,FL-26,7,'#9a8060');r(bx+Math.cos(rot)*12-2,FL-20+Math.sin(rot)*12-2,4,4,'#5a4630');
      if(okp){const j=ease(Math.min(1,ok2*1.4));pose=ok2<0.72?'jump':'stand';opt.h=Math.sin(j*Math.PI)*56}if(dead){pose='flat'}break}
    case 'fire':{const reach=dead?KX+20:okp?lerp(tt*(KX-20),KX-40,ok2):tt*(KX-20);for(let x=0;x<reach;x+=6){const fy=FL-16+Math.sin(x*0.3+t*0.5)*4;circ(x,fy,5+((x+t)%7>3?1:0),(x+t)%9>4?'#ff8a2a':'#ffd23a')}r(0,FL-24,10,20,'#2a2a2a');
      if(okp){kx=lerp(KX,KX+120,ease(ok2));pose=ok2<0.8?'dash':'stand'}if(dead){pose='burnt'}break}
    case 'ddive':{const sx=okp?lerp(KX+10,OW+200,ok2):dead?KX+10:lerp(-120,KX+10,tt),sy=okp?lerp(FL-10,-60,ok2):dead?FL-10:lerp(-40,FL-10,tt);
      if(p==='warn'&&k<0.5)textAt('HE TAKES TO THE AIR!',200,60,GOLD);circ(sx-20,FL-1,8+tt*16,'rgba(0,0,0,.3)');
      g.save();g.translate(sx,sy);g.scale(0.55,0.55);dragon(0,0,t,{});g.restore();
      if(okp){kx=lerp(KX,KX+120,ease(ok2));pose=ok2<0.8?'roll':'stand'}if(dead)pose='flat';break}
    case 'dfire':case 'dtail':case 'dlunge':{const DX=300,o={};
      if(h==='dfire'){o.fire=p==='prompt'?0.3+k*0.4:okp?0.7+ok2*0.3:dead?1:p==='warn'&&k>0.7?(k-0.7):0;if(okp){const j=ease(ok2);kx=lerp(KX,60,j);pose=ok2<1?'jump':'stand';opt.h=Math.sin(j*Math.PI)*30}if(dead)pose='burnt'}
      if(h==='dtail'){o.tail=p==='prompt'?k:p==='warn'?k*0.3:okp?1:dead?1:0;const sweep=p==='prompt'||okp||dead;if(sweep){const tx=okp?lerp(KX+40,-40,ok2):dead?KX:lerp(DX,KX+40,k);r(tx,FL-12,120,10,'#7a1a28');r(tx,FL-12,8,10,'#4a0e18')}
        if(okp){const j=ease(Math.min(1,ok2*1.3));pose=ok2<0.77?'jump':'stand';opt.h=Math.sin(j*Math.PI)*44}if(dead){kx=KX-dk*200;ky=FL-Math.sin(dk*Math.PI)*60;pose='jump';opt.h=0}}
      if(h==='dlunge'){o.lunge=p==='prompt'?0.5+k*0.5:p==='warn'?k*0.5:dead?1:0;if(okp){o.recoil=1-ok2;o.hurt=ok2<0.5;pose='swing';opt.k=Math.min(1,ok2*1.5);if(ok2<0.4)textAt('THWACK!',KX+50,FL-80,GOLD)}if(dead)pose='flat'}
      if(p==='in'){pose='walk'}
      const finalHit=h==='dlunge'&&step===ROOMS[room].steps.length-1&&okp;dragon(DX,FL,t,finalHit?{recoil:1,hurt:true}:o);break}
  }
  if(p==='warn'&&ORIGIN[h]&&(t>>3)%2){const ox=clamp(ORIGIN[h][0],cam.x+14,cam.x+cam.w-14),oy=clamp(ORIGIN[h][1],cam.y+24,FL-6);circ(ox,oy-6,7,'rgba(0,0,0,.6)');textAt('!',ox,oy+2,GOLD)}
  knight(kx,ky,pose,t,opt);if(okp||dead)lastKx=kx;
  // trophy on the throne
  if(ROOMS[room].theme==='throne')drawTrophy(355,FL-128);
}
const deferredText=[];function textAt(s,x,y,c){deferredText.push([s,x*2,y*2,c])}
function drawTrophy(x,y){r(x-6,y,12,8,GOLD);r(x-8,y,2,4,GOLD);r(x+6,y,2,4,GOLD);r(x-1,y+8,2,3,'#d4a017');r(x-4,y+11,8,3,RED);if((t>>3)%3===0)r(x-3,y+1,2,2,'#fff')}

/* ---------- screen ---------- */
function txt(s,x,y,size,align,col,font){ctx.font=size+'px '+(font||'Anton, Impact, sans-serif');ctx.textAlign=align||'center';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y)}
const BTN=(i,n,y,w)=>({x:W/2-(n*(w+16)-16)/2+i*(w+16),y,w,h:56});
function button(b,label,on,dis){ctx.fillStyle=dis?'#333':on?RED:'#000';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,12);ctx.fill();ctx.strokeStyle=dis?'#666':'#fff';ctx.lineWidth=3;ctx.stroke();txt(label,b.x+b.w/2,b.y+b.h/2+8,20,'center',dis?'#888':'#fff')}
function keyIcon(k,x,y,s){ctx.save();ctx.translate(x,y);const pulse=1+Math.sin(t*0.4)*0.06;ctx.scale(pulse,pulse);ctx.fillStyle=RED;ctx.beginPath();ctx.arc(0,0,s,0,7);ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='#fff';const a=s*0.5;ctx.beginPath();
  if(k==='up'){ctx.moveTo(0,-a);ctx.lineTo(a,a*0.6);ctx.lineTo(-a,a*0.6)}else if(k==='down'){ctx.moveTo(0,a);ctx.lineTo(a,-a*0.6);ctx.lineTo(-a,-a*0.6)}else if(k==='left'){ctx.moveTo(-a,0);ctx.lineTo(a*0.6,-a);ctx.lineTo(a*0.6,a)}else if(k==='right'){ctx.moveTo(a,0);ctx.lineTo(-a*0.6,-a);ctx.lineTo(-a*0.6,a)}
  if(k!=='sword')ctx.fill();else{ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,-a*1.25);ctx.lineTo(4,-a*1.0);ctx.lineTo(4,a*0.35);ctx.lineTo(-4,a*0.35);ctx.lineTo(-4,-a*1.0);ctx.closePath();ctx.fill();ctx.fillStyle=GOLD;ctx.fillRect(-a*0.55,a*0.35,a*1.1,6);ctx.fillRect(-2.5,a*0.35,5,a*0.55);ctx.beginPath();ctx.arc(0,a*0.95,4,0,7);ctx.fill()}ctx.restore()}
function draw(){
  deferredText.length=0;
  if(state==='title'||state==='over'){room=Math.min(room,ROOMS.length-1)}
  bg();if(ROOMS[room].theme==='cellar'){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,OW,OH)}if(state==='play')scene();else if(state==='card'||state==='paused'||state==='over'){knight(150,FL,'stand',t,{});if(ROOMS[room].theme==='throne'){dragon(300,FL,t,{});drawTrophy(355,FL-128)}}
  else if(state==='win'){dragon(300+Math.min(winT,120)*2,FL-Math.min(winT,120)*1.2,t,{hurt:true});const kx=Math.min(330,150+winT*1.5);knight(kx,FL,winT>120?'stand':'walk',t,{});drawTrophy(kx+8,winT>120?FL-46-Math.abs(Math.sin(t*0.1))*6:FL-128)}
  else if(state==='title'){dragon(300,FL,t,{fire:Math.max(0,Math.sin(t*0.02))*0.5});knight(120,FL,'stand',t,{});drawTrophy(355,FL-128)}
  const wide=state!=='play'&&state!=='card'||ROOMS[room].theme==='throne'||(state==='play'&&haz().startsWith('exit')),pw=punch>0?punch*2.4:0,tg=wide?{x:0,y:0,w:OW}:{x:42+pw*0.45,y:FL+22-163+pw*0.4,w:290-pw};
  const kc=state==='play'&&!wide?(punch>0?0.5:0.14):1;cam.x=lerp(cam.x,tg.x,kc);cam.y=lerp(cam.y,tg.y,kc);cam.w=lerp(cam.w,tg.w,kc);
  const shake=punch<0?(R()-.5)*(-punch)*0.8:state==='play'&&phase==='prompt'&&!wide?(R()-.5)*1.2:0,ch=cam.w*OH/OW;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(off,cam.x+shake,cam.y,cam.w,ch,0,0,W,H);
  if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(flash/10)+')';ctx.fillRect(0,0,W,H)}
  {const sc=W/cam.w;deferredText.forEach(d=>txt(d[0],(d[1]/2-cam.x)*sc,(d[2]/2-cam.y)*sc,30,'center',d[3],'BPimperial, Impact, sans-serif'))}
  // HUD
  if(state==='play'||state==='card'||state==='paused'){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,W,40);txt('ROOM '+(room+1)+'/'+ROOMS.length,16,28,20,'left');txt(ROOMS[room].name.toUpperCase(),W/2,28,20);txt('♥'.repeat(Math.max(0,lives)),W-16,28,20,'right',RED);txt(String(score),W-16,60,18,'right','#fff')}
  if(state==='play'){
    if(phase==='prompt'){const k=KEYOF[haz()],left=1-pf/windowLen();
      if(mode===0){keyIcon(k,W/2,110,38);txt(KEYLBL[k],W/2,176,22,'center','#fff')}else{if((t>>2)%2){txt('!',W/2,130,70,'center',GOLD,'BPimperial, Impact, sans-serif')}}
      ctx.fillStyle='#000';ctx.fillRect(W/2-120,196,240,10);ctx.fillStyle=left>0.35?GOLD:RED;ctx.fillRect(W/2-118,198,236*left,6)}
    if(phase==='dead'){const G=GAGS[deathKind]||['OOPS!',''];const a=Math.min(1,pf/12);ctx.globalAlpha=a;txt(G[0],W/2,120,54,'center','#fff','BPimperial, Impact, sans-serif');txt(G[1],W/2,156,18,'center','#eee','Montserrat, sans-serif');txt(lives>1?(lives-1)+' '+(lives-1===1?'life':'lives')+' left. The room starts over.':'That was your last life...',W/2,186,16,'center','#ddd','Montserrat, sans-serif');ctx.globalAlpha=1}
    if(phase==='ok'&&pf<24){txt('NICE!',W/2,120,30,'center',GOLD,'BPimperial, Impact, sans-serif')}}
  if(state==='card'){ctx.fillStyle='rgba(0,0,0,'+(cardT>20?0.7:cardT/28)+')';ctx.fillRect(0,40,W,H-40);txt('ROOM '+(room+1),W/2,170,26,'center',GOLD);txt(ROOMS[room].name.toUpperCase(),W/2,220,46,'center','#fff','BPimperial, Impact, sans-serif');
    if(perfectMsg>0)txt('PERFECT ROOM! +1000',W/2,120,30,'center',GOLD,'BPimperial, Impact, sans-serif');
    txt(room===ROOMS.length-1?'Grumbleclaw guards the trophy. Strike his nose!':mode===0?'Watch the danger. Press the move that glows.':'No hints. Read the danger and react.',W/2,262,17,'center','#ddd','Montserrat, sans-serif')}
  if(state==='paused'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,210,50,'center','#fff','BPimperial, Impact, sans-serif');txt('Tap or press Space to keep going',W/2,250,17,'center','#ddd','Montserrat, sans-serif')}
  if(state==='title'){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,H);txt("CRUSADER'S LAIR",W/2,72,52,'center','#fff','BPimperial, Impact, sans-serif');txt('Grumbleclaw stole the championship trophy. Go get it back.',W/2,108,18,'center','#eee','Montserrat, sans-serif');
    button(BTN(0,2,170,250),'SQUIRE (HINTS)',titleSel===0);button(BTN(1,2,170,250),'KNIGHT (NO HINTS)',titleSel===1);
    txt('Start at room:',W/2-120,276,18,'right','#fff','Montserrat, sans-serif');for(let i=0;i<ROOMS.length;i++){const b={x:W/2-110+i*34,y:252,w:30,h:34},lock=i>save.reached;ctx.fillStyle=lock?'#222':i===startSel?GOLD:'#000';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,6);ctx.fill();ctx.strokeStyle=lock?'#444':'#fff';ctx.lineWidth=2;ctx.stroke();txt(String(i+1),b.x+15,b.y+24,16,'center',lock?'#555':i===startSel?'#000':'#fff')}
    txt('Rooms you reach unlock here, so you can practice the hard ones.'+(save.best?'  ·  Best score '+save.best:'')+(save.grade?'  ·  Best grade '+save.grade+(save.knight?' (Knight ★)':''):''),W/2,318,14,'center','#ccc','Montserrat, sans-serif');txt('Arrows or WASD to move, Space for your sword. Phones: buttons under the game.',W/2,420,14,'center','#bbb','Montserrat, sans-serif')}
  if(state==='over'){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(0,0,W,H);txt('GAME OVER',W/2,160,56,'center','#fff','BPimperial, Impact, sans-serif');txt('You made it to room '+(room+1)+': '+ROOMS[room].name+'  ·  Score '+score,W/2,200,18,'center','#ddd','Montserrat, sans-serif');button(BTN(0,2,250,240),'TRY THIS ROOM',true);button(BTN(1,2,250,240),'MENU',false)}
  if(state==='win'&&winT>60){ctx.fillStyle='rgba(0,0,0,'+Math.min(0.55,(winT-60)/120)+')';ctx.fillRect(0,0,W,H);txt('TROPHY RECOVERED!',W/2,120,50,'center',GOLD,'BPimperial, Impact, sans-serif');txt('Grumbleclaw flew off grumbling. The Crusaders get their trophy back.',W/2,158,18,'center','#fff','Montserrat, sans-serif');
    txt('Score '+score+'   ·   Best '+save.best+(mode===1?'   ·   Knight mode!':''),W/2,190,18,'center','#ddd','Montserrat, sans-serif');
    if(winT>90){txt('GRADE',W/2,236,18,'center','#fff');txt(grade+(mode===1?' ★':''),W/2,296,64,'center',grade==='S'?GOLD:'#fff','BPimperial, Impact, sans-serif');txt(runDeaths===0?'Not a single wipeout!':runDeaths+' wipeout'+(runDeaths===1?'':'s'),W/2,326,15,'center','#ddd','Montserrat, sans-serif')}if(winT>150)button(BTN(0,1,370,240),'PLAY AGAIN',true)}
}

/* ---------- loop and input ---------- */
function frame(){raf=0;if(!active)return;if(state!=='paused'&&state!=='title'&&state!=='over')update();else t++;draw();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active)raf=requestAnimationFrame(frame)}
const inR=(p,b)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
function tap(p){
  if(state==='paused'){state=pausedFrom;mus(room===ROOMS.length-1?'boss':'lair');return}
  if(state==='title'){if(!p){newGame(titleSel,startSel);return}
    for(let i=0;i<2;i++)if(inR(p,BTN(i,2,170,250))){titleSel=i;newGame(i,startSel);return}
    for(let i=0;i<ROOMS.length;i++)if(inR(p,{x:W/2-110+i*34,y:252,w:30,h:34})){if(i<=save.reached){startSel=i;snd('key')}else snd('wrong');return}return}
  if(state==='over'){if(!p||inR(p,BTN(0,2,250,240))){lives=mode===0?7:5;score=0;startRoom()}else if(inR(p,BTN(1,2,250,240))){state='title';startSel=Math.min(save.reached,room)}return}
  if(state==='win'&&winT>150){state='title';room=0;startSel=0;return}}
const KM={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',' ':'sword',j:'sword',J:'sword',f:'sword',F:'sword',Enter:'sword'};
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;const k=KM[e.key];
  if((e.key==='p'||e.key==='P'||e.key==='Escape')&&(state==='play'||state==='card')){pausedFrom=state;state='paused';mus(null);return}
  if(!k)return;e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(e.repeat)return;
  if(state==='title'){if(k==='left'||k==='right'){titleSel=k==='left'?0:1;snd('key')}else if(k==='up'||k==='down'){startSel=clamp(startSel+(k==='up'?1:-1),0,save.reached);snd('key')}else tap(null);return}
  if(state==='play')press(k);else tap(null)});
cv.addEventListener('pointerdown',e=>{e.preventDefault();const b=cv.getBoundingClientRect();tap({x:(e.clientX-b.left)/b.width*W,y:(e.clientY-b.top)/b.height*H})});
document.querySelectorAll('#lpad [data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');if(state==='play')press(k);else if(state==='title'&&k!=='sword'){if(k==='left'||k==='right')titleSel=k==='left'?0:1}else tap(null)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('on')))});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state==='play'||state==='card')){pausedFrom=state;state='paused';mus(null)}});
window.LairGame={show(){active=true;draw();loop()},pause(){active=false;if(state==='play'||state==='card'){pausedFrom=state;state='paused';mus(null)}draw()},
  _s:()=>({state,room,step,phase,pf,lives,score,key:state==='play'?KEYOF[haz()]:null,save,newGame,press})};
})();
