/* Crusaders Games: Rotation Puzzle (Serve Challenge lives in serve.js) */
(()=>{
const RED='#cd0b3f', W=800, H=450;
const R=Math.random, ri=(a,b)=>a+Math.floor(R()*(b-a+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
function txt(c,s,x,y,size,align,color,font){c.font=size+'px '+(font||'Anton, Impact, sans-serif');c.textAlign=align||'center';c.lineJoin='round';c.lineWidth=Math.max(3,size/6);c.strokeStyle='#000';c.strokeText(s,x,y);c.fillStyle=color||'#fff';c.fillText(s,x,y)}
function btn(c,r,label,primary){c.fillStyle=primary?RED:'#000';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,12);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.font='22px Anton, Impact, sans-serif';c.textAlign='center';c.fillText(label,r.x+r.w/2,r.y+r.h/2+8)}
const inR=(p,r)=>p&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
function vball(c,x,y,r){c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle=RED;c.lineWidth=2.5;c.beginPath();c.arc(x,y,r*.7,-.6,1.6);c.stroke();c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
function cpos(cv,e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
function looper(isActive,step,draw){let raf=0;const f=()=>{raf=0;if(!isActive()||document.hidden)return;step();draw();raf=requestAnimationFrame(f)};return ()=>{if(!raf&&isActive())raf=requestAnimationFrame(f)}}

/* ================= ROTATION PUZZLE ================= */
(()=>{
  const cv=document.getElementById('rpcv');if(!cv)return;const c=cv.getContext('2d');
  const ORDERS={'5-1':['S','OH1','MB1','OPP','OH2','MB2'],'6-2':['S1','OH1','MB1','S2','OH2','MB2']}, SEQ=[1,2,3,4,5,6];
  let ORDER=ORDERS['5-1'];
  const NAME={S:'the setter',S1:'Setter 1',S2:'Setter 2',OH1:'Outside 1',MB1:'Middle 1',OPP:'the opposite',OH2:'Outside 2',MB2:'Middle 2'};
  const isSetter=r=>r==='S'||r==='S1'||r==='S2';
  // our half court, net at the top, seen from behind our end line
  const CX=250,CY=70,ZW=120,ZH=165;
  const ZR={4:{x:CX,y:CY},3:{x:CX+ZW,y:CY},2:{x:CX+2*ZW,y:CY},5:{x:CX,y:CY+ZH},6:{x:CX+ZW,y:CY+ZH},1:{x:CX+2*ZW,y:CY+ZH}};
  const zc=z=>({x:ZR[z].x+ZW/2,y:ZR[z].y+ZH/2});
  const lineup=sz=>{const o={};SEQ.forEach(z=>{o[z]=ORDER[((SEQ.indexOf(z)-SEQ.indexOf(sz))%6+6)%6]});return o};
  const rotOnce=sz=>sz===1?6:sz-1;
  const TRAY=[{x:690,y:110},{x:750,y:110},{x:690,y:190},{x:750,y:190},{x:690,y:270},{x:750,y:270}];
  const CHECK={x:640,y:356,w:150,h:54},NEXT={x:640,y:356,w:150,h:54};
  const SYSB={'5-1':{x:W/2-260,y:262,w:160,h:56},'6-2':{x:W/2-80,y:262,w:160,h:56},both:{x:W/2+100,y:262,w:160,h:56}};
  let sysMode=store.get('cvc-rotation-sys','both');
  let active=false,state='ready',qn=0,score=0,right=0,best=store.get('cvc-rotation-best',0),P=null,t=0,sel=null,dragTok=null,startT=0,fb=null;
  const scEl=document.getElementById('rpsc'),bsEl=document.getElementById('rpbs');if(bsEl)bsEl.textContent=best;
  const ROUND=8,PLANS={'5-1':['place','rotate','serve','fix','place','rotate','fix','serve'],'6-2':['place','setter','rotate','fix','serve','setter','rotate','place']};
  function newPuzzle(){
    qn++;const sys=sysMode==='both'?(qn%2?'5-1':'6-2'):sysMode;ORDER=ORDERS[sys];const type=PLANS[sys][(qn-1)%8];const sz=ri(1,6);sel=null;dragTok=null;fb=null;startT=performance.now();const S0=ORDER[0];
    if(type==='place'){P={type,sz,answer:lineup(sz),at:{},tray:ORDER.slice().sort(()=>R()-.5),prompt:'Put '+(sys==='5-1'?'the setter':'Setter 1 (S1)')+' in zone '+sz+' and fill in the rest in order'}}
    else if(type==='rotate'){const nz=rotOnce(sz);P={type,sz,ref:lineup(sz),answer:lineup(nz),at:{},tray:ORDER.slice().sort(()=>R()-.5),prompt:'You won the serve back! Rotate once clockwise'}}
    else if(type==='fix'){const ans=lineup(sz),at={...ans};const zs=SEQ.filter(z=>at[z]!==S0);const a=zs.splice(ri(0,zs.length-1),1)[0],b=zs[ri(0,zs.length-1)];[at[a],at[b]]=[at[b],at[a]];P={type,sz,answer:ans,at,tray:[],prompt:'Two players are in the wrong spots. Tap them to swap'}}
    else if(type==='setter'){const L=lineup(sz);const setter=[1,6,5].map(z=>L[z]).find(isSetter);P={type,sz,at:L,answer:L,tray:[],server:setter,prompt:'Which setter is running the offense in this rotation? Tap him'}}
    else{const L=lineup(sz);P={type,sz,at:L,answer:L,tray:[],server:L[2],prompt:'You just won the rally back. Tap the player who serves next'}}
    P.sys=sys;
    state='play';
  }
  function start(){qn=0;score=0;right=0;if(scEl)scEl.textContent=0;newPuzzle()}
  function tokPos(role){for(const z in P.at)if(P.at[z]===role)return zc(+z);const i=P.tray.indexOf(role);return i>=0?TRAY[i]:null}
  function tokenAt(p){const roles=Object.values(P.at).concat(P.tray);for(const r of roles){const q=tokPos(r);if(q&&Math.hypot(p.x-q.x,p.y-q.y)<28)return r}return null}
  function zoneAt(p){for(const z in ZR){const r=ZR[z];if(p.x>=r.x&&p.x<r.x+ZW&&p.y>=r.y&&p.y<r.y+ZH)return +z}return 0}
  function place(role,z){
    const from=Object.keys(P.at).find(k=>P.at[k]===role);const occupant=P.at[z];
    if(from)delete P.at[from];else P.tray.splice(P.tray.indexOf(role),1);
    if(occupant&&occupant!==role){if(from)P.at[from]=occupant;else P.tray.push(occupant)}
    P.at[z]=role;snd('key');
  }
  function finish(ok,msg){
    const secs=(performance.now()-startT)/1000;let pts=0;
    if(ok){right++;pts=100+Math.max(0,Math.round(50-secs*3));score+=pts;snd('correct')}else snd('wrong');
    if(scEl)scEl.textContent=score;fb={ok,pts,msg:msg||'',n:0};state='feedback';
  }
  function check(){
    if(P.type==='place'||P.type==='rotate'){if(P.tray.length)return;const wrong=SEQ.filter(z=>P.at[z]!==P.answer[z]);P.wrong=wrong;finish(!wrong.length,wrong.length?(P.sys==='5-1'?'The setter':'S1')+' goes in zone '+(P.type==='rotate'?rotOnce(P.sz):P.sz)+', then '+(P.sys==='5-1'?'S, OH, MB, OPP, OH, MB':'S1, OH, MB, S2, OH, MB')+' around the court':'')}
    else if(P.type==='fix'){const wrong=SEQ.filter(z=>P.at[z]!==P.answer[z]);if(!wrong.length)finish(true)}
  }
  function input(p){
    if(state==='ready'||state==='over'){for(const k in SYSB)if(inR(p,SYSB[k])){sysMode=k;store.set('cvc-rotation-sys',k);start();snd('click')}return}
    if(state==='feedback'){if(inR(p,NEXT)){snd('click');if(qn>=ROUND){state='over';if(score>best){best=score;store.set('cvc-rotation-best',best);if(bsEl)bsEl.textContent=best}snd(right>=6?'win':'clear')}else newPuzzle()}return}
    if(state!=='play')return;
    if(P.type==='serve'){const r=tokenAt(p);if(!r)return;finish(r===P.server,r===P.server?'':'The player in zone 2 rotates into zone 1 and serves: '+NAME[P.server]);P.picked=r;return}
    if(P.type==='setter'){const r=tokenAt(p);if(!r)return;finish(r===P.server,r===P.server?'':'Back-row setter sets, front-row setter hits: '+NAME[P.server]);P.picked=r;return}
    if(P.type==='fix'){const r=tokenAt(p);if(!r)return;if(!sel){sel=r;snd('click');return}if(sel===r){sel=null;return}
      const za=Object.keys(P.at).find(k=>P.at[k]===sel),zb=Object.keys(P.at).find(k=>P.at[k]===r);[P.at[za],P.at[zb]]=[P.at[zb],P.at[za]];sel=null;snd('key');P.tries=(P.tries||0)+1;
      const wrong=SEQ.filter(z=>P.at[z]!==P.answer[z]);if(!wrong.length)finish(true);else if(P.tries>=3){P.at={...P.answer};finish(false,'Opposites face each other: S and OPP, OH and OH, MB and MB')}return}
    if(inR(p,CHECK)&&!P.tray.length){check();return}
    const r=tokenAt(p);if(r){sel=r;dragTok={role:r,x:p.x,y:p.y,moved:false};return}
    const z=zoneAt(p);if(z&&sel){place(sel,z);sel=null}
  }
  function step(){t++;if(fb)fb.n++}
  function token(x,y,role,opts){opts=opts||{};const r=opts.r||26;
    if(opts.glow){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,r+6+Math.sin(t*.25)*2,0,7);c.stroke()}
    c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+3,y+r*.35,r*.9,r*.35,0,0,7);c.fill();
    c.fillStyle=isSetter(role)?'#000':RED;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle=opts.bad?'#fff':'#000';c.lineWidth=opts.bad?4:2;c.stroke();
    txt(c,role,x,y+r*0.28,Math.round(r*0.62));if(opts.bad){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(x+r*.5,y-r*.9);c.lineTo(x+r*.95,y-r*.45);c.moveTo(x+r*.95,y-r*.9);c.lineTo(x+r*.5,y-r*.45);c.stroke()}}
  function court(x0,y0,zw,zh,labels){
    c.fillStyle='#c98b4a';c.fillRect(x0,y0,zw*3,zh*2);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(x0,y0,zw*3,zh*2);
    c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.45)';c.beginPath();c.moveTo(x0+zw,y0);c.lineTo(x0+zw,y0+zh*2);c.moveTo(x0+2*zw,y0);c.lineTo(x0+2*zw,y0+zh*2);c.moveTo(x0,y0+zh);c.lineTo(x0+zw*3,y0+zh);c.stroke();
    c.fillStyle='#fff';c.fillRect(x0-6,y0-7,zw*3+12,6);
    if(labels){const order=[[4,0,0],[3,1,0],[2,2,0],[5,0,1],[6,1,1],[1,2,1]];order.forEach(([z,i,j])=>txt(c,String(z),x0+i*zw+14,y0+j*zh+24,16,'center','rgba(255,255,255,.75)'))}
  }
  function draw(){
    c.fillStyle='#14141a';c.fillRect(0,0,W,H);
    c.fillStyle='#000';c.fillRect(0,0,W,40);txt(c,'PUZZLE '+Math.max(1,Math.min(qn,ROUND))+' / '+ROUND,20,28,20,'left');txt(c,'SCORE '+score,400,28,22);txt(c,'BEST '+best,780,28,18,'right');
    txt(c,'NET',CX+ZW*1.5,60,14);if(P&&state!=='ready')txt(c,P.sys+' SYSTEM',110,68,16,'center',RED);
    court(CX,CY,ZW,ZH,true);
    if(P&&state!=='ready'){
      // prompt
      txt(c,P.prompt.toUpperCase(),400,436,17);
      // reference (rotate puzzles)
      if(P.type==='rotate'){txt(c,'NOW',110,96,18);court(30,108,54,64,false);SEQ.forEach(z=>{const zr={4:[0,0],3:[1,0],2:[2,0],5:[0,1],6:[1,1],1:[2,1]}[z];token(30+zr[0]*54+27,108+zr[1]*64+32,P.ref[z],{r:17})});
        c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(111,300,26,-2.6,1.9);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(95,322);c.lineTo(87,307);c.lineTo(105,309);c.fill();txt(c,'CLOCKWISE',111,352,14)}
      else if(P.type==='place'){txt(c,'ORDER',110,110,18);(P.sys==='5-1'?['S','OH','MB','OPP','OH','MB']:['S1','OH','MB','S2','OH','MB']).forEach((r,i)=>txt(c,(i+1)+'. '+r,110,140+i*26,18));txt(c,'Opposites face',110,310,13);txt(c,'each other',110,328,13)}
      else if(P.type==='fix'){txt(c,'TIP',110,120,18);txt(c,P.sys==='5-1'?'S faces OPP':'S1 faces S2',110,150,15);txt(c,'OH faces OH',110,174,15);txt(c,'MB faces MB',110,198,15)}
      else if(P.type==='setter'){txt(c,'6-2 TIP',110,120,18);txt(c,'Two setters.',110,150,15);txt(c,'The one in the',110,174,15);txt(c,'BACK row sets.',110,198,15);txt(c,'Back row = 5, 6, 1',110,226,14)}
      else{txt(c,'TIP',110,120,18);txt(c,'Everyone moves',110,150,15);txt(c,'one spot clockwise.',110,170,15);txt(c,'Who lands in',110,198,15);txt(c,'zone 1?',110,218,15)}
      // tray
      if(P.type==='place'||P.type==='rotate'){c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.roundRect(650,70,140,240,12);c.fill();txt(c,P.tray.length?'PLAYERS':'ALL SET',720,92,15)}
      // tokens
      const showAns=state==='feedback'&&!fb.ok&&(P.type==='place'||P.type==='rotate');
      for(const z of SEQ){const role=P.at[z];if(!role)continue;if(dragTok&&dragTok.moved&&dragTok.role===role)continue;const q=zc(z);
        const bad=state==='feedback'&&P.wrong&&P.wrong.includes(z);const glow=sel===role||(state==='feedback'&&(P.type==='serve'||P.type==='setter')&&role===P.server);token(q.x,q.y,role,{bad,glow})}
      P.tray.forEach((role,i)=>{if(dragTok&&dragTok.moved&&dragTok.role===role)return;token(TRAY[i].x,TRAY[i].y,role,{r:24,glow:sel===role})});
      if(dragTok&&dragTok.moved)token(dragTok.x,dragTok.y,dragTok.role,{glow:true});
      if(showAns&&fb.n>40){SEQ.forEach(z=>{const q=zc(z);c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.roundRect(q.x-34,q.y+30,68,22,6);c.fill();txt(c,P.answer[z],q.x,q.y+47,15)})}
      if(state==='play'&&(P.type==='place'||P.type==='rotate'))btn(c,CHECK,'CHECK',!P.tray.length);
      if(state==='feedback'){c.fillStyle='rgba(0,0,0,.72)';c.beginPath();c.roundRect(170,150,460,110,16);c.fill();
        txt(c,fb.ok?'CORRECT!':'NOT QUITE',400,195,36,'center','#fff','BPimperial, Impact, sans-serif');txt(c,fb.ok?'+'+fb.pts:(showAns?'Correct spots are shown in the labels':''),400,222,16);
        if(fb.msg)txt(c,fb.msg,400,248,13);btn(c,NEXT,qn>=ROUND?'FINISH':'NEXT',true)}
    }
    if(state==='ready'||state==='over'){c.fillStyle='rgba(0,0,0,.66)';c.fillRect(0,0,W,H);txt(c,state==='over'?'ROTATION MASTER?':'ROTATION PUZZLE',W/2,170,52,'center','#fff','BPimperial, Impact, sans-serif');
      txt(c,state==='over'?right+' of '+ROUND+' correct   ·   Score '+score+'   ·   Best '+best:'8 puzzles. Learn where everyone stands and how the team rotates.',W/2,214,19);
      txt(c,state==='over'?'PLAY AGAIN: PICK A SYSTEM':'PICK A SYSTEM',W/2,250,16);btn(c,SYSB['5-1'],'5-1',sysMode==='5-1');btn(c,SYSB['6-2'],'6-2',sysMode==='6-2');btn(c,SYSB.both,'BOTH',sysMode==='both')}
  }
  const loop=looper(()=>active,step,draw);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}input(cpos(cv,e));loop()});
  cv.addEventListener('pointermove',e=>{if(!dragTok)return;const p=cpos(cv,e);if(Math.hypot(p.x-dragTok.x,p.y-dragTok.y)>6||dragTok.moved){dragTok.moved=true;dragTok.x=p.x;dragTok.y=p.y}});
  const up=e=>{if(!dragTok)return;const d=dragTok;dragTok=null;if(!d.moved)return;const z=zoneAt(cpos(cv,e));if(z){place(d.role,z);sel=null}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{dragTok=null});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)loop()});
  window.RotationGame={show(){active=true;draw();loop()},pause(){active=false;draw()},_s:()=>({state,P,qn,score,right})};
  draw();
})();
})();
