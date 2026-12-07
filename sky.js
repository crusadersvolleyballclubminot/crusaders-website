/* Sky Crusader: an original Crusaders arcade shooter.
   Fly the Crusader shield and spike volleyballs at the monsters swooping over Minot. */
(()=>{
const cv=document.getElementById('scv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,PS=2,OW=400,OH=225,RED='#cd0b3f',PY=204;
const off=document.createElement('canvas');off.width=OW;off.height=OH;const q=off.getContext('2d');
const logo=new Image();logo.src='img/logo.jpg';
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
function qp(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function qcirc(cx,cy,r,c){for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)+r*.4));qp(cx-w,cy+y,w*2+1,1,c)}}
const SHIP=['......kk......','.....kRRk.....','.....kRRk.....','....kRwwRk....','.k..kRwwRk..k.','.gk.kwwwwk.kg.','.ggkkRwwRkkgg.','gggggRwwRggggg','.ggk.kRRk.kgg.','..k..kRRk..k..','......kk......'];
const SPAL={k:'#111111',R:RED,w:'#ffffff',g:'#c4ccd4'};
SHIP.forEach(r=>{if(r.length!==14)console.warn('ship row',r)});
const TYPES={bat:{hp:1,pts:50,dpts:100,w:12,h:9},imp:{hp:1,pts:80,dpts:160,w:12,h:11},dragon:{hp:2,pts:150,dpts:400,w:14,h:12}};
let active=false,state='title',t=0,st=0,score=0,best=store.get('cvc-sky-best',0),lives=3,wave=1,nextLife=20000;
let pl,shots=[],eshots=[],en=[],parts=[],pops=[],items=[],boss=null,bonus=null,banner=null,shake=0,form={sway:0},stars=[];
for(let i=0;i<70;i++)stars.push({x:Math.random()*OW,y:Math.random()*OH,s:.3+Math.random()*1.2,c:Math.random()<.2?'#f2c230':'#ffffff'});
const keys={};let touchX=null,touching=false;
function resetPlayer(){pl={x:OW/2,cool:0,inv:120,dbl:0,rapid:0,shield:false,dead:0}}
function newGame(){score=0;lives=3;wave=1;nextLife=20000;resetPlayer();startWave();state='play';mus('sky')}
function startWave(){shots=[];eshots=[];en=[];items=[];boss=null;bonus=null;
  if(wave%5===0){boss={x:OW/2,y:-40,hp:30+wave*4,max:30+wave*4,t:0,inv:0,enter:true};banner={txt:'WAVE '+wave,sub:'GRUMBLECLAW ATTACKS!',t:150};mus('boss');snd('boom');setTimeout(()=>snd('roar'),300);return}
  if(wave%5===4){bonus={hits:0,total:40,t:0};banner={txt:'BONUS ROUND',sub:'Hit them all for a big bonus!',t:150};
    for(let g=0;g<5;g++)for(let i=0;i<8;i++){const left=g%2===0;en.push({type:['bat','imp','dragon','bat','imp'][g],hp:1,state:'bonus',delay:g*150+i*10,t:0,left,phase:g*.7,x:-30,y:-30,w:12,h:10})}mus('sky');return}
  banner={txt:'WAVE '+wave,sub:wave===1?'Defend Minot!':'',t:120};
  const rows=[['dragon',4],['imp',8],['imp',8],['bat',10],['bat',10]];let k=0;
  rows.forEach(([type,n],r)=>{for(let c=0;c<n;c++){const T=TYPES[type],side=(k%2?1:-1);en.push({type,hp:T.hp,c:c-(n-1)/2,r,state:'wait',delay:Math.floor(k/8)*70+(k%8)*7+40,t:0,side,x:0,y:-20,w:T.w,h:T.h});k++}});
  if(wave>1)mus('sky')}
function slotPos(e){return {x:OW/2+e.c*22+form.sway,y:30+e.r*16}}
function bez(p0,p1,p2,p3,u){const a=1-u;return a*a*a*p0+3*a*a*u*p1+3*a*u*u*p2+u*u*u*p3}
function fireE(x,y,aim){const sp=1.9+Math.min(1.4,wave*.08);let vx=0,vy=sp;if(aim){const dx=pl.x-x,dy=PY-y,d=Math.hypot(dx,dy)||1;vx=dx/d*sp;vy=dy/d*sp;if(vy<.8)vy=.8}eshots.push({x,y,vx,vy})}
function boom(x,y,c,n){for(let i=0;i<(n||10);i++){const a=Math.random()*6.283,s=.5+Math.random()*2;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:18+Math.random()*14,c:i%3?c:'#ffffff'})}}
function addScore(n,x,y){score+=n;if(x!==undefined)pops.push({x,y,txt:'+'+n,t:40});if(score>=nextLife){lives++;nextLife+=50000;snd('point');banner={txt:'EXTRA LIFE!',sub:'',t:80}}if(score>best){best=score;store.set('cvc-sky-best',best)}}
function killPlayer(){if(pl.inv>0||pl.dead)return;if(pl.shield){pl.shield=false;pl.inv=80;snd('hit');boom(pl.x,PY,'#7fd0ff',14);return}
  pl.dead=1;boom(pl.x,PY,RED,26);shake=16;snd('crash');lives--;mus(null);}
function update(){t++;st++;
  stars.forEach(s=>{s.y+=s.s*(state==='play'?1:.4);if(s.y>OH){s.y=0;s.x=Math.random()*OW}});
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy*=.97;p.t--});parts=parts.filter(p=>p.t>0);pops.forEach(p=>{p.y-=.4;p.t--});pops=pops.filter(p=>p.t>0);if(shake>0)shake--;
  if(banner&&--banner.t<=0)banner=null;
  if(state!=='play')return;
  form.sway=Math.sin(t*.018)*24;
  // player
  if(pl.dead){pl.dead++;if(pl.dead>100){if(lives<=0){state='over';snd('gameover');return}resetPlayer();mus(boss?'boss':'sky')}}
  else{const L=keys.ArrowLeft||keys.a||keys.A,R=keys.ArrowRight||keys.d||keys.D;let vx=0;if(L)vx-=2.8;if(R)vx+=2.8;
    if(touchX!==null){const d=touchX-pl.x;vx=Math.max(-3.2,Math.min(3.2,d*.25))}
    pl.x=Math.max(10,Math.min(OW-10,pl.x+vx));if(pl.cool>0)pl.cool--;if(pl.inv>0)pl.inv--;if(pl.dbl>0)pl.dbl--;if(pl.rapid>0)pl.rapid--;
    const fire=keys[' ']||keys.j||keys.J||keys.z||keys.Z||touching,maxShots=pl.dbl>0?4:(pl.rapid>0?4:2);
    if(fire&&pl.cool<=0&&shots.length<maxShots){if(pl.dbl>0){shots.push({x:pl.x-5,y:PY-8},{x:pl.x+5,y:PY-8})}else shots.push({x:pl.x,y:PY-8});pl.cool=pl.rapid>0?7:13;snd('key')}}
  shots.forEach(s=>s.y-=5.5);shots=shots.filter(s=>s.y>-6&&!s.dead);
  eshots.forEach(s=>{s.x+=s.vx;s.y+=s.vy});eshots=eshots.filter(s=>s.y<OH+6&&s.x>-6&&s.x<OW+6&&!s.dead);
  items.forEach(it=>{it.y+=.9;it.t++});items=items.filter(it=>it.y<OH+8&&!it.got);
  // enemies
  const divers=en.filter(e=>e.state==='dive').length,maxDiv=Math.min(6,1+Math.floor(wave/2)),divChance=Math.min(.02,.004+wave*.0016);
  const allIn=en.every(e=>e.state!=='wait'&&e.state!=='enter');
  for(const e of en){e.t++;
    if(e.state==='wait'){if(e.t>=e.delay){e.state='enter';e.t=0;e.sx=e.side<0?-20:OW+20}continue}
    if(e.state==='enter'){const u=Math.min(1,e.t/95),s=slotPos(e),cx=OW/2+e.side*-70;e.x=bez(e.sx,e.sx+e.side*-160,cx,s.x,u);e.y=bez(-20,150,140,s.y,u);if(u>=1)e.state='form';continue}
    if(e.state==='form'){const s=slotPos(e);e.x=s.x;e.y=s.y;
      if(allIn&&!pl.dead&&divers<maxDiv&&Math.random()<divChance/Math.max(1,en.length/12)){e.state='dive';e.t=0;e.x0=e.x;e.y0=e.y;e.dir=Math.random()<.5?-1:1;e.shots=0;snd('serve')}
      else if(wave>=3&&!pl.dead&&Math.random()<.0004*wave)fireE(e.x,e.y+5,false);continue}
    if(e.state==='dive'){const sp=1.35+Math.min(1.1,wave*.07);e.y+=sp;const prog=Math.min(1,e.t/90);e.x=e.x0+e.dir*42*Math.sin(e.t*.045)+(pl.x-e.x0)*prog*.65;
      if(!pl.dead&&(e.t===28||e.t===58)&&Math.random()<.55+wave*.03&&e.y<PY-40)fireE(e.x,e.y+5,true);
      if(e.y>OH+14){e.state='return';e.y=-14}continue}
    if(e.state==='return'){const s=slotPos(e),dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy);if(d<3){e.state='form'}else{e.x+=dx/d*2.6;e.y+=dy/d*2.6}continue}
    if(e.state==='bonus'){if(e.t<e.delay)continue;const k=e.t-e.delay;e.x=e.left?-20+k*1.7:OW+20-k*1.7;e.y=40+Math.sin(k*.035+e.phase)*45+k*.18;if(k>290)e.gone=true}}
  // boss
  if(boss){boss.t++;if(boss.inv>0)boss.inv--;if(boss.enter){boss.y+=.6;if(boss.y>=42)boss.enter=false}else{boss.x=OW/2+Math.sin(boss.t*.012)*130;boss.y=42+Math.sin(boss.t*.03)*8;
      const rate=Math.max(40,90-wave*3);if(!pl.dead&&boss.t%rate===0){snd('crash');for(let i=-2;i<=2;i++)eshots.push({x:boss.x,y:boss.y+12,vx:i*.7,vy:1.9,fire:1})}
      if(!pl.dead&&boss.t%(rate*2)===rate)fireE(boss.x,boss.y+12,true);
      if(boss.t%300===150&&en.length<8)for(let i=0;i<3;i++)en.push({type:'bat',hp:1,state:'dive',t:0,x0:boss.x+(i-1)*20,y0:boss.y,x:boss.x,y:boss.y,dir:i%2?1:-1,c:i-1,r:3,w:12,h:9,shots:0,summoned:1})}}
  // collisions: player shots
  for(const s of shots){
    for(const e of en){if(e.state==='wait'||e.gone||e.dead)continue;if(Math.abs(s.x-e.x)<e.w/2+1&&Math.abs(s.y-e.y)<e.h/2+2){s.dead=true;e.hp--;
      if(e.hp<=0){e.dead=true;const T=TYPES[e.type];if(e.state==='bonus'){bonus.hits++;addScore(100,e.x,e.y)}else addScore(e.state==='dive'?T.dpts:T.pts,e.x,e.y);boom(e.x,e.y,e.type==='bat'?'#8a3fd1':e.type==='imp'?'#5c9a34':'#ff7a1a');snd('stomp');
        if(!e.summoned&&e.state!=='bonus'&&Math.random()<.08)items.push({x:e.x,y:e.y,type:['double','rapid','shield','double','rapid'][Math.floor(Math.random()*5)],t:0})}
      else{snd('hit');e.flash=6}break}}
    if(!s.dead&&boss&&!boss.enter&&Math.abs(s.x-boss.x)<22&&Math.abs(s.y-boss.y)<12){s.dead=true;boss.hp--;boss.inv=4;snd('hit');if(boss.hp<=0){addScore(5000+wave*500,boss.x,boss.y);for(let i=0;i<5;i++)boom(boss.x+(Math.random()*30-15),boss.y+(Math.random()*16-8),i%2?'#8a3fd1':'#ff7a1a',16);shake=20;snd('roar');setTimeout(()=>snd('win'),900);boss=null;banner={txt:'DRAGON DEFEATED!',sub:'+'+(5000+wave*500),t:120}}}}
  en=en.filter(e=>!e.dead&&!e.gone);
  // enemy shots and divers vs player
  if(!pl.dead){for(const s of eshots)if(Math.abs(s.x-pl.x)<6&&Math.abs(s.y-PY)<6){s.dead=true;killPlayer()}
    for(const e of en)if((e.state==='dive'||e.state==='return')&&Math.abs(e.x-pl.x)<e.w/2+5&&Math.abs(e.y-PY)<e.h/2+4){e.dead=true;boom(e.x,e.y,'#ffffff');killPlayer()}
    for(const it of items)if(Math.abs(it.x-pl.x)<10&&Math.abs(it.y-PY)<10){it.got=true;snd('point');if(it.type==='double'){pl.dbl=900;banner={txt:'DOUBLE SPIKE!',sub:'',t:60}}else if(it.type==='rapid'){pl.rapid=900;banner={txt:'RAPID FIRE!',sub:'',t:60}}else{pl.shield=true;banner={txt:'SHIELD!',sub:'',t:60}}}}
  en=en.filter(e=>!e.dead);
  // wave clear
  if(!boss&&en.length===0&&!pl.dead){if(bonus){const perf=bonus.hits>=bonus.total,b=perf?10000:bonus.hits*100;if(b)addScore(b);banner={txt:perf?'PERFECT!':'BONUS: '+bonus.hits+' OF '+bonus.total,sub:'+'+b,t:130};bonus=null}
    wave++;st=0;state='between'}
}
function updateBetween(){if(state==='between'&&st>120){state='play';startWave()}}
/* ---- drawing ---- */
function drawShip(x,y){const fl=(t>>2)%2;SHIP.forEach((row,ry)=>{for(let k=0;k<14;k++){const ch=row[k];if(ch!=='.')qp(x-7+k,y-6+ry,1,1,pl&&pl.dbl>0&&ch==='g'?'#f2c230':SPAL[ch])}});qp(x-2,y+5,2,2+fl,'#ff7a1a');qp(x+1,y+5,2,3-fl,'#ffe066')}
function drawEnemy(e){const x=Math.round(e.x),y=Math.round(e.y),fl=(t>>3)%2,flash=e.flash>0;if(e.flash>0)e.flash--;const C=c=>flash?'#ffffff':c;
  if(e.type==='bat'){const wy=fl?-3:1;for(let i=0;i<5;i++){qp(x-3-i-1,y+wy*(i/4)-1,1,3-Math.floor(i/2),C('#5a1f99'));qp(x+3+i,y+wy*(i/4)-1,1,3-Math.floor(i/2),C('#5a1f99'))}qcirc(x,y,3,C('#111'));qcirc(x,y,2,C('#8a3fd1'));qp(x-2,y-1,1,1,'#ff3b3b');qp(x+1,y-1,1,1,'#ff3b3b');qp(x-2,y-4,1,2,C('#8a3fd1'));qp(x+2,y-4,1,2,C('#8a3fd1'))}
  else if(e.type==='imp'){const wy=fl?-2:1;for(let i=0;i<4;i++){qp(x-6-i,y-2+wy*(i/3),1,3,C('#2f5a1a'));qp(x+5+i,y-2+wy*(i/3),1,3,C('#2f5a1a'))}qp(x-5,y-4,10,9,C('#111'));qp(x-4,y-3,8,7,C('#5c9a34'));qp(x-5,y-6,2,3,C('#efe3bf'));qp(x+3,y-6,2,3,C('#efe3bf'));qp(x-3,y-2,2,2,'#ff3b3b');qp(x+1,y-2,2,2,'#ff3b3b');qp(x-2,y+2,4,1,'#111');qp(x-2,y+2,1,1,'#fff');qp(x+1,y+2,1,1,'#fff')}
  else{const wy=fl?-3:1;for(let i=0;i<6;i++){qp(x-5-i,y-3+wy*(i/5),1,4-Math.floor(i/2),C('#8a1a0a'));qp(x+4+i,y-3+wy*(i/5),1,4-Math.floor(i/2),C('#8a1a0a'))}qp(x-5,y-5,10,11,C('#111'));qp(x-4,y-4,8,9,C(e.hp>1?'#d4351c':'#ff7a1a'));qp(x-2,y,4,4,C('#f2c230'));qp(x-3,y-3,2,2,'#ffe066');qp(x+1,y-3,2,2,'#ffe066');qp(x-4,y-7,1,3,C('#ffd23a'));qp(x+3,y-7,1,3,C('#ffd23a'));qp(x-1,y+6,2,2,C('#d4351c'))}}
function drawBoss(b){const x=Math.round(b.x),y=Math.round(b.y),fl=Math.sin(b.t*.15)>0,C=c=>b.inv>0&&(t>>1)%2?'#ffffff':c;
  for(let i=0;i<14;i++){const w=fl?14-i:i+3;qp(x-10-w,y-8+(fl?i:-2+i),w,1,C(i===0?'#111':'#8a4ad0'));qp(x+10,y-8+(fl?i:-2+i),w,1,C(i===0?'#111':'#8a4ad0'))}
  qp(x-12,y-6,24,18,C('#111'));qp(x-11,y-5,22,16,C('#6a2bb0'));qp(x-6,y-1,12,10,C('#f2a03a'));for(let i=0;i<3;i++)qp(x-5,y+i*3,10,1,C('#c9781e'));
  qp(x-7,y+11,14,8,C('#111'));qp(x-6,y+11,12,7,C('#6a2bb0'));qp(x-4,y+18,1,2,'#fff');qp(x-1,y+18,1,2,'#fff');qp(x+2,y+18,1,2,'#fff');qp(x-4,y+13,2,2,'#ffd23a');qp(x+2,y+13,2,2,'#ffd23a');qp(x-4,y+14,1,1,'#111');qp(x+3,y+14,1,1,'#111');
  qp(x-7,y+7,2,5,C('#efe3bf'));qp(x+5,y+7,2,5,C('#efe3bf'));if(b.t%Math.max(40,90-wave*3)<12){qp(x-3,y+19,6,4,'#ff7a1a');qp(x-1,y+20,2,3,'#ffe066')}}
function drawItem(it){const x=Math.round(it.x),y=Math.round(it.y);qp(x-6,y-6,13,13,'#111');qp(x-5,y-5,11,11,it.type==='double'?'#f2c230':it.type==='rapid'?RED:'#7fd0ff');
  if(it.type==='double'){qp(x-3,y-2,2,5,'#fff');qp(x+1,y-2,2,5,'#fff')}else if(it.type==='rapid'){for(let i=0;i<3;i++)qp(x-3+i*2,y-3+i*2,3,2,'#fff')}else{qp(x-3,y-3,7,1,'#fff');qp(x-3,y-3,1,5,'#fff');qp(x+3,y-3,1,5,'#fff');qp(x-2,y+2,5,1,'#fff');qp(x-1,y+3,3,1,'#fff')}
  if((t>>3)%2)qp(x+6,y-8,1,3,'#fff')}
function txt(s,x,y,size,align='left',font='Anton, Impact, sans-serif',col='#fff'){ctx.font=size+'px '+font;ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function badge(cx,cy,r){ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=RED;ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,cx-r,cy-r,r*2,r*2);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke()}
const BTN={x:W/2-140,y:320,w:280,h:56};
function btn(label){ctx.fillStyle=RED;ctx.beginPath();ctx.roundRect(BTN.x,BTN.y,BTN.w,BTN.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.font='24px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(label,W/2,BTN.y+37)}
function render(){
  const g=['#03050f','#071027','#0c1a3c','#132552','#1c3368'];for(let i=0;i<5;i++)qp(0,i*45,OW,46,g[i]);
  stars.forEach(s=>qp(s.x,s.y,s.s>1?2:1,s.s>1?2:1,s.c));
  // Minot skyline far below
  for(let i=0;i<20;i++){const x=i*21,h=6+(i*7%10);qp(x,OH-h,18,h,'#05070f');if(i%3===0)qp(x+6,OH-h+2,2,2,'#f6d36b')}qp(250,OH-26,10,26,'#05070f');qp(252,OH-32,6,6,'#05070f');qp(254,OH-38,1,6,RED);
  if(state==='play'||state==='between'||state==='over'||state==='paused'){
    items.forEach(drawItem);en.forEach(e=>{if(e.state!=='wait')drawEnemy(e)});if(boss)drawBoss(boss);
    shots.forEach(s=>{const x=Math.round(s.x),y=Math.round(s.y);qp(x-2,y-2,5,5,'#111');qp(x-1,y-2,3,5,'#fff');qp(x-2,y-1,5,3,'#fff');qp(x,y-1,1,3,RED);qp(x-1,y+3,3,2,'rgba(255,255,255,.35)')});
    eshots.forEach(s=>{const x=Math.round(s.x),y=Math.round(s.y),c=(t>>2)%2;qp(x-2,y-2,4,5,'#c4200f');qp(x-1,y-1,2,3,c?'#ffe066':'#ff7a1a')});
    if(pl&&!pl.dead&&!(pl.inv>0&&(t>>2)%2)){drawShip(pl.x,PY);if(pl.shield){const a=(t>>3)%2?'#7fd0ff':'#cfeaff';for(let i=0;i<20;i++){const an=i/20*6.283;qp(pl.x+Math.cos(an)*11,PY+Math.sin(an)*10,1,1,a)}}}}
  parts.forEach(p=>qp(p.x,p.y,2,2,p.c));
  if(state==='title')for(let i=0;i<3;i++)drawEnemy({type:['bat','imp','dragon'][i],x:OW/2-40+i*40,y:96+Math.sin(t*.05+i)*4,hp:2})
  ctx.save();if(shake>0)ctx.translate(Math.random()*8-4,Math.random()*8-4);ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H);ctx.restore();
  pops.forEach(p=>{ctx.globalAlpha=Math.min(1,p.t/15);txt(p.txt,p.x*PS,p.y*PS,14,'center');ctx.globalAlpha=1});
  if(state!=='title'){txt(String(score),20,36,26);txt('BEST '+best,W/2,30,16,'center');txt('WAVE '+wave,W-20,36,22,'right');
ctx.fillStyle='#fff';ctx.font='16px Anton, Impact, sans-serif';ctx.textAlign='left';ctx.fillText('LIVES '+lives,20,H-14);
    const pw=[];if(pl&&pl.dbl>0)pw.push('DOUBLE');if(pl&&pl.rapid>0)pw.push('RAPID');if(pl&&pl.shield)pw.push('SHIELD');if(pw.length)txt(pw.join('  ·  '),W-20,H-14,16,'right','Anton, Impact, sans-serif','#f2c230');
    if(boss){const bw=300,f=boss.hp/boss.max;ctx.fillStyle='#000';ctx.fillRect(W/2-bw/2-2,44,bw+4,14);ctx.fillStyle=RED;ctx.fillRect(W/2-bw/2,46,bw*f,10);txt('GRUMBLECLAW',W/2,76,16,'center')}
    if(bonus)txt('HITS '+bonus.hits+' / '+bonus.total,W/2,64,18,'center','Anton, Impact, sans-serif','#f2c230')}
  if(banner){ctx.globalAlpha=Math.min(1,banner.t/20);txt(banner.txt,W/2,200,44,'center','BPimperial, Impact, sans-serif');if(banner.sub)txt(banner.sub,W/2,236,22,'center','Anton, Impact, sans-serif','#f2c230');ctx.globalAlpha=1}
  if(state==='title'){badge(W/2,70,46);txt('SKY CRUSADER',W/2,160,54,'center','BPimperial, Impact, sans-serif');txt('Monsters are swooping over Minot. Spike them out of the sky!',W/2,262,18,'center');
    txt('← → or A D to fly   ·   Space or J to spike   ·   Phone: drag your finger, it fires by itself',W/2,290,16,'center');txt('Best: '+best,W/2,405,18,'center');btn('TAKE OFF')}
  if(state==='over'){ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,W,H);txt('GAME OVER',W/2,180,54,'center','BPimperial, Impact, sans-serif');txt('Score '+score+'   ·   Best '+best+'   ·   Wave '+wave,W/2,224,22,'center');btn('FLY AGAIN')}
  if(state==='paused'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,210,50,'center','BPimperial, Impact, sans-serif');txt('Tap or press Space to keep flying',W/2,250,20,'center')}}
/* ---- loop and input ---- */
let raf=0,last=0,acc=0;
function frame(ts){raf=0;if(!active||document.hidden){if(state==='play'||state==='between'){state='paused';mus(null)}render();return}
  let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=0;if(dt>.1)dt=.1;acc+=dt;while(acc>=1/60){update();updateBetween();acc-=1/60}render();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active){last=performance.now();acc=0;raf=requestAnimationFrame(frame)}}
function press(){if(state==='title'||state==='over')newGame();else if(state==='paused'){state=en.length||boss?'play':'between';mus(boss?'boss':'sky')}}
const GK=new Set(['ArrowLeft','ArrowRight','a','A','d','D',' ','j','J','z','Z']);
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  if(GK.has(e.key)||e.key==='Enter'){e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();keys[e.key]=true;if((e.key===' '||e.key==='Enter')&&!e.repeat&&state!=='play'&&state!=='between')press()}
  else if((e.key==='p'||e.key==='P')&&state==='play'){state='paused';mus(null)}});
window.addEventListener('keyup',e=>{keys[e.key]=false});window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;touching=false;touchX=null});
const toX=e=>{const r=cv.getBoundingClientRect();return (e.clientX-r.left)/r.width*OW};
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state!=='play'&&state!=='between'){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(state==='paused'||(x>BTN.x&&x<BTN.x+BTN.w&&y>BTN.y&&y<BTN.y+BTN.h))press();return}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}touching=true;touchX=toX(e)});
cv.addEventListener('pointermove',e=>{if(touching)touchX=toX(e)});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{touching=false;touchX=null}));
logo.onload=()=>{if(state==='title')render()};
window.SkyGame={show(){active=true;render();loop()},pause(){active=false;for(const k in keys)keys[k]=false;touching=false;touchX=null;if(state==='play'||state==='between'){state='paused';mus(null)}render()},
  _s:()=>({state,score,lives,wave,en,boss,pl,bonus,setWave:w=>{wave=w;startWave()}})};
})();
