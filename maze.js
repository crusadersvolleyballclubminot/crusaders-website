/* Castle Chase: an original Crusaders maze chase game.
   Collect every volleyball in the castle while four monsters chase you.
   Grab a golden shield and the monsters panic, so you can bonk them for points. */
(()=>{
const cv=document.getElementById('mcv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,PS=2,OW=W/PS,OH=H/PS,RED='#cd0b3f',TS=12;      // TS = tile size in offscreen pixels
const off=document.createElement('canvas');off.width=OW;off.height=OH;const q=off.getContext('2d');
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
const MAP=[
"#######################",
"#o.........#.........o#",
"#.###.####.#.####.###.#",
"#.....................#",
"#.###.#.#######.#.###.#",
"#.....#....#....#.....#",
"#####.####.#.####.#####",
"#####.#         #.#####",
"......# ###-### #......",
"#####.# #DDDDD# #.#####",
"#####.# ####### #.#####",
"#####.#         #.#####",
"#####.# ####### #.#####",
"#..........#..........#",
"#.###.####.#.####.###.#",
"#o..#......#......#..o#",
"#######################"];
const COLS=23,ROWS=17,TUN=8,OX=Math.floor((OW-COLS*TS)/2),OY=Math.floor((OH-ROWS*TS)/2);
const DIRS=[[0,-1],[-1,0],[0,1],[1,0]];
let g=[],dotsLeft=0,dotsEaten=0;
const CELLS=[[3,2],[19,2],[3,14],[19,14]],GATES_A=[[8,3],[14,3]],GATES_B=[[3,13],[19,13]],LEVERS=[[8,5],[14,5]],EXIT=[11,11];
let cellsUsed=[],keys=0,trail=[],hist=[],delivered=0,leverA=false,gatesB=false,gateT=0,pendA=null,lastTile='';
function emptySpot(){const opts=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(g[r][c]==='.'&&Math.abs(c-pl.x)+Math.abs(r-pl.y)>7&&r!==TUN)opts.push([c,r]);return opts[Math.floor(Math.random()*opts.length)]}
function buildMaze(){g=MAP.map(r=>r.split(''));
  GATES_A.concat(GATES_B).forEach(([c,r])=>g[r][c]='g');LEVERS.forEach(([c,r])=>g[r][c]='L');g[EXIT[1]][EXIT[0]]='X';
  const n=Math.min(4,level+1);cellsUsed=CELLS.slice().sort(()=>Math.random()-.5).slice(0,n);cellsUsed.forEach(([c,r])=>g[r][c]='C');
  dotsLeft=0;dotsEaten=0;g.forEach(r=>r.forEach(c=>{if(c==='.'||c==='o')dotsLeft++}));
  keys=0;trail=[];hist=[];delivered=0;leverA=false;gatesB=false;gateT=0;pendA=null;lastTile='';
  if(!pl)pl={x:11.5,y:11.5};for(let i=0;i<n;i++){const sp=emptySpot();if(sp){g[sp[1]][sp[0]]='K';dotsLeft--}}
  drawWalls()}
const at=(c,r)=>(r<0||r>=ROWS||c<0||c>=COLS)?'#':g[r][c];
const walk=(c,r)=>{if(r===TUN&&(c<0||c>=COLS))return true;const ch=at(c,r);return ch!=='#'&&ch!=='-'&&ch!=='D'&&ch!=='C'&&ch!=='G'};

/* ---- pixel helpers ---- */
function qp(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function sprite(rows,pal,x,y,flip){const n=rows[0].length;rows.forEach((row,ry)=>{for(let k=0;k<n;k++){const ch=row[flip?n-1-k:k];if(ch!=='.'&&pal[ch])qp(x+k,y+ry,1,1,pal[ch])}})}
/* walls are drawn once per level into their own canvas */
const wallC=document.createElement('canvas');wallC.width=OW;wallC.height=OH;const wq=wallC.getContext('2d');
function drawWalls(trim){wq.clearRect(0,0,OW,OH);const P=(x,y,w,h,c)=>{wq.fillStyle=c;wq.fillRect(x,y,w,h)};
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const x=OX+c*TS,y=OY+r*TS,ch=g[r][c];
    if(ch==='#'){P(x,y,TS,TS,'#2a2a33');P(x,y+5,TS,1,'#1e1e26');P(x+((r%2)?3:8),y,1,5,'#1e1e26');P(x+((r%2)?9:2),y+6,1,6,'#1e1e26');
      const tc=trim||RED;
      if(!isWallish(c,r-1))P(x,y,TS,2,tc);if(!isWallish(c,r+1))P(x,y+TS-2,TS,2,tc);if(!isWallish(c-1,r))P(x,y,2,TS,tc);if(!isWallish(c+1,r))P(x+TS-2,y,2,TS,tc)}
    else if(ch==='-'){P(x,y+5,TS,2,'#f2c230')}
    else if(ch==='D'){P(x,y,TS,TS,'#14101a')}}}
function isWallish(c,r){if(c<0||c>=COLS||r<0||r>=ROWS)return true;const ch=g[r][c];return ch==='#'}

/* ---- sprites (all original) ---- */
const KNIGHT={top:['.....ppp......','....pp.ggggg..','...p..ggggggG.','......gkkkkkG.','......ggggggG.','.......GGGG...','...RRrrrrrr...','..RRrrwrrrrgg.','..R.rwwwrrrgg.','..R.rrwrrrr...','....GGGGGGG...'],
  legs:[['.....ll.ll....','.....ll.ll....','....bbb.bbb...'],['....ll...ll...','...ll.....ll..','..bbb.....bbb.']],
  pal:{g:'#c4ccd4',G:'#7d8791',k:'#111111',r:RED,R:'#8f0a2c',w:'#ffffff',l:'#8a96a3',b:'#3a2a20',p:RED}};
const TROLL=['.h..........h.','.hhoooooooohh.','..obbbbbbbbo..','.obeebbbbeebo.','.obeebbbbeebo.','.obbbbddbbbbo.','.obooooooooobo','.obbtbbbbtbbo.','.obbbbbbbbbbo.','oobbbbbbbbbboo','obbbbbbbbbbbbo','obbbbbbbbbbbbo'];
const TFEET=[['.obbo....obbo.','.oooo....oooo.'],['..obbo..obbo..','..oooo..oooo..']];
const SLIME=['..............','.....oooo.....','...oobbbboo...','..obbbbbbbbo..','.obbbeeeebbbo.','.obbeeeeeebbo.','.obbeeeeeebbo.','.obbbeeeebbbo.','obbbbbbbbbbbbo','obbbbbbbbbbbbo','obbboooooobbbo','obbbbbbbbbbbbo'];
const SFEET=[['obbobbbbbbobbo','.oo.oooooo.oo.'],['obbbbobbobbbbo','.oooo.oo.oooo.']];
[KNIGHT.top,...KNIGHT.legs,TROLL,...TFEET,SLIME,...SFEET].flat().forEach(r=>{if(r.length!==14)console.warn('sprite row',r)});
const MON=[
  {name:'GRUMBLE',what:'the troll',body:TROLL,feet:TFEET,pal:{o:'#111',b:'#5c9a34',d:'#2f5a1a',h:'#efe3bf',e:'#fff',t:'#fff'},home:[10,9],corner:[COLS-2,-3],eyes:'troll'},
  {name:'SLURP',what:'the slime',body:SLIME,feet:SFEET,pal:{o:'#111',b:'#8a3fd1',d:'#5a1f99',e:'#fff'},home:[11,9],corner:[1,-3],eyes:'slime'},
  {name:'RUMBLE',what:'the rock ogre',body:TROLL,feet:TFEET,pal:{o:'#111',b:'#e07a1f',d:'#9a4a0c',h:'#9a9aa6',e:'#fff',t:'#fff'},home:[12,9],corner:[COLS-1,ROWS+1],eyes:'troll'},
  {name:'EMBER',what:'the baby dragon',body:TROLL,feet:TFEET,pal:{o:'#111',b:'#d4351c',d:'#8a1a0a',h:'#ffd23a',e:'#fff',t:'#ffd23a'},home:[11,7],corner:[0,ROWS+1],eyes:'troll'}];
const SCARED={o:'#111',b:'#2a3a8c',d:'#1a2560',h:'#2a3a8c',e:'#ffffff',t:'#ffffff'},SCARED2={o:'#111',b:'#ffffff',d:'#cccccc',h:'#ffffff',e:RED,t:RED};
const BONUS=[{n:'WHISTLE',p:100},{n:'WATER BOTTLE',p:300},{n:'KNEE PADS',p:500},{n:'TROPHY',p:700},{n:'GOLDEN BALL',p:1000}];

/* ---- game state ---- */
let active=false,state='menu',t=0,stateT=0,score=0,best=store.get('cvc-maze-best',0),lives=3,level=1,extraGiven=false;
let pl,mons=[],want=null,fright=0,chain=0,modeT=0,modeI=0,bonus=null,bonusGot=[],pops=[];
const MODES=[420,1200,420,1200,300,1200,300,Infinity]; // scatter, chase, scatter, chase...
const spd=()=>({pl:Math.min(0.13,0.1+0.006*(level-1)),mon:Math.min(0.125,0.092+0.007*(level-1)),fr:0.055,eyes:0.22,tun:0.045});
const frightLen=()=>Math.max(90,390-60*(level-1));
function resetActors(){
  pl={x:11.5,y:11.5,tx:11,ty:11,dir:null,face:1,moving:false,run:0};want=null;
  mons=MON.map((m,i)=>({i,def:m,x:m.home[0]+.5,y:m.home[1]+.5,tx:m.home[0],ty:m.home[1],dir:[-1,0],state:i===3?'normal':'den',fr:false,flash:false,release:[0,60,200,0][i]+Math.max(0,40-level*10),bob:i*7}));
  fright=0;chain=0;modeT=0;modeI=0;
}
function startGame(){score=0;lives=3;level=1;extraGiven=false;bonusGot=[];buildMaze();resetActors();bonus=null;pops=[];setState('ready')}
function setState(s){state=s;stateT=0;if(s==='ready')mus(null);if(s==='play')mus(fright>0?'charge':'maze')}
function addScore(n){score+=n;if(!extraGiven&&score>=10000){extraGiven=true;lives++;snd('point');pop(pl.x,pl.y-1.5,'EXTRA LIFE!')}if(score>best){best=score;store.set('cvc-maze-best',best)}}
function pop(x,y,s){pops.push({x,y,s,t:50})}

/* ---- movement on the grid ---- */
function advance(e,sp,decide){let rem=sp,guard=0;
  while(rem>1e-6&&guard++<6){const gx=e.tx+.5,gy=e.ty+.5,dist=Math.abs(gx-e.x)+Math.abs(gy-e.y);
    if(dist>rem){e.x+=Math.sign(gx-e.x)*rem;e.y+=Math.sign(gy-e.y)*rem;rem=0}
    else{e.x=gx;e.y=gy;rem-=dist;if(e.tx<0){e.tx+=COLS;e.x+=COLS}else if(e.tx>=COLS){e.tx-=COLS;e.x-=COLS}
      const nd=decide(e);if(!nd){e.moving=false;rem=0;break}e.moving=true;e.dir=nd;e.tx+=nd[0];e.ty+=nd[1]}}}
function plDecide(e){const c=e.tx,r=e.ty;if(want&&walk(c+want[0],r+want[1]))return want;if(e.dir&&walk(c+e.dir[0],r+e.dir[1]))return e.dir;return null}
function target(m){const d=m.def;if(m.state==='eyes')return [11,7];
  const chase=modeI%2===1;if(!chase)return d.corner;
  const px=Math.floor(pl.x),py=Math.floor(pl.y),pd=pl.dir||[0,0];
  if(m.i===0)return [px,py];
  if(m.i===1)return [px+4*pd[0],py+4*pd[1]];
  if(m.i===2){const a=mons[0],ax=Math.floor(a.x),ay=Math.floor(a.y),fx=px+2*pd[0],fy=py+2*pd[1];return [fx+(fx-ax),fy+(fy-ay)]}
  const dx=px-Math.floor(m.x),dy=py-Math.floor(m.y);return dx*dx+dy*dy>64?[px,py]:d.corner}
function monDecide(m){const c=m.tx,r=m.ty;
  if(m.state==='eyes'&&c===11&&r===7)return null;
  const opts=DIRS.filter(d=>!(m.dir&&d[0]===-m.dir[0]&&d[1]===-m.dir[1])&&walk(c+d[0],r+d[1]));
  if(!opts.length)return m.dir?[-m.dir[0],-m.dir[1]]:null;
  if(m.fr&&m.state==='normal')return opts[Math.floor(Math.random()*opts.length)];
  const [tx,ty]=target(m);let bestD=1e9,bd=opts[0];
  for(const d of opts){const nx=c+d[0],ny=r+d[1],dd=(nx-tx)**2+(ny-ty)**2;if(dd<bestD){bestD=dd;bd=d}}return bd}
function monStep(m){const S=spd();
  if(m.state==='den'){m.bob++;m.y=m.def.home[1]+.5+Math.sin(m.bob*.15)*.25;if(stateT>m.release)m.state='leave';return}
  if(m.state==='leave'){const sp=0.05;if(Math.abs(m.x-11.5)>sp)m.x+=Math.sign(11.5-m.x)*sp;else{m.x=11.5;m.y-=sp;if(m.y<=7.5){m.y=7.5;m.state='normal';m.tx=11;m.ty=7;m.dir=[-1,0]}}return}
  if(m.state==='enter'){m.y+=0.08;if(m.y>=9.5){m.y=9.5;m.state='den';m.release=stateT+50;m.bob=0}return}
  const inTun=m.ty===TUN&&(m.tx<5||m.tx>17);
  const sp=m.state==='eyes'?S.eyes:inTun?S.tun:m.fr?S.fr:S.mon;
  advance(m,sp,monDecide);
  if(m.state==='eyes'&&Math.abs(m.x-11.5)<.01&&Math.abs(m.y-7.5)<.01){m.state='enter';m.x=11.5}}

/* ---- main update ---- */
function update(){t++;stateT++;
  if(state==='ready'){if(stateT>130)setState('play');return}
  if(state==='dying'){if(stateT===1){mus(null);trail.forEach(f=>{g[f.cell[1]][f.cell[0]]='C';keys++});trail=[];hist=[]}if(stateT>110){lives--;if(lives<=0){setState('over');snd('gameover')}else{resetActors();setState('ready')}}return}
  if(state==='clear'){if(stateT%15===0)drawWalls(Math.floor(stateT/15)%2?'#ffffff':RED);if(stateT>130){level++;buildMaze();resetActors();bonus=null;setState('ready')}return}
  if(state!=='play')return;
  // modes
  if(fright<=0){modeT++;if(modeT>MODES[modeI]){modeT=0;modeI++;mons.forEach(m=>{if(m.state==='normal'&&m.dir){m.dir=[-m.dir[0],-m.dir[1]];snapTarget(m)}})}}
  else{fright--;mons.forEach(m=>m.flash=fright<120&&(fright>>3)%2===0);if(fright===0){mons.forEach(m=>{m.fr=false;m.flash=false});mus('maze')}}
  // player
  if(want&&pl.dir&&want[0]===-pl.dir[0]&&want[1]===-pl.dir[1]&&pl.moving){pl.tx-=pl.dir[0];pl.ty-=pl.dir[1];pl.dir=want}
  advance(pl,spd().pl,plDecide);if(pl.dir&&pl.dir[0])pl.face=pl.dir[0];if(pl.moving)pl.run++;
  const c=((Math.floor(pl.x)%COLS)+COLS)%COLS,r=Math.floor(pl.y),ch=at(c,r);
  if(ch==='.'){g[r][c]=' ';dotsLeft--;dotsEaten++;addScore(10);if(dotsEaten%2)snd('key')}
  else if(ch==='o'){g[r][c]=' ';dotsLeft--;dotsEaten++;addScore(50);fright=frightLen();chain=0;snd('point');mus('charge');
    mons.forEach(m=>{if(m.state!=='eyes'&&m.state!=='enter'){m.fr=true;if(m.state==='normal'&&m.dir){m.dir=[-m.dir[0],-m.dir[1]];snapTarget(m)}}})}
  if(pl.moving){hist.push([pl.x,pl.y]);if(hist.length>600)hist.shift()}
  const tk=c+','+r;if(tk!==lastTile){lastTile=tk;
    if(ch==='K'){g[r][c]=' ';keys++;snd('point');pop(pl.x,pl.y-1,'KEY!')}
    if(ch==='L'){leverA=!leverA;pendA=leverA;pop(pl.x,pl.y-1,leverA?'GATES DOWN!':'GATES UP!')}
    if(ch==='X'&&trail.length){const n=trail.length;delivered+=n;addScore(500*n);pop(pl.x,pl.y-1.4,(n>1?n+' TEAMMATES':'TEAMMATE')+' SAFE! +'+500*n);snd('win');trail=[];hist=[]}}
  if(pendA!==null){if(setGates(GATES_A,pendA))pendA=null}
  if(++gateT>=420){if(setGates(GATES_B,!gatesB)){gatesB=!gatesB;gateT=0}else gateT=410}
  // free a teammate when you reach his cell with a key
  for(const [cc,cr] of cellsUsed){if(g[cr][cc]==='C'&&keys>0&&Math.abs(Math.floor(pl.x)-cc)+Math.abs(Math.floor(pl.y)-cr)===1&&Math.abs(pl.x-Math.floor(pl.x)-.5)+Math.abs(pl.y-Math.floor(pl.y)-.5)<.3){
    g[cr][cc]='c';keys--;trail.push({cell:[cc,cr]});addScore(200);pop(cc+.5,cr-.6,'FREED! FOLLOW ME!');snd('clear')}}
  if(delivered>=cellsUsed.length){if(dotsLeft<=0){addScore(2000);pop(11.5,9.5,'CLEAN SWEEP +2000')}setState('clear');mus(null);snd('clear');return}
  if(dotsEaten===70||dotsEaten===170){if(!bonus)bonus={t:560,b:BONUS[Math.min(BONUS.length-1,level-1)]}}
  if(bonus){bonus.t--;if(bonus.t<=0)bonus=null;else if(Math.abs(pl.x-11.5)+Math.abs(pl.y-11.5)<.8){addScore(bonus.b.p);pop(11.5,11.5,'+'+bonus.b.p);snd('coin');bonusGot.push(bonus.b);if(bonusGot.length>6)bonusGot.shift();bonus=null}}
  // monsters
  for(const m of mons){monStep(m);
    if(m.state==='eyes'||m.state==='enter'||m.state==='den')continue;
    if(!m.fr)for(let k=0;k<trail.length;k++){const fp=followerPos(k);if(fp&&Math.abs(m.x-fp[0])+Math.abs(m.y-fp[1])<.6){const lost=trail.splice(k,1)[0];g[lost.cell[1]][lost.cell[0]]='C';const sp=emptySpot();if(sp){g[sp[1]][sp[0]]='K';dotsLeft--}pop(fp[0],fp[1]-1,'CAPTURED! A NEW KEY APPEARED');snd('hurt');break}}
    if(Math.abs(m.x-pl.x)+Math.abs(m.y-pl.y)<.7){
      if(m.fr){m.fr=false;m.flash=false;m.state='eyes';const pts=[200,400,800,1600][Math.min(3,chain++)];addScore(pts);pop(m.x,m.y-1,'BONK! +'+pts);snd('boom');snapTarget(m)}
      else{setState('dying');snd('hurt');return}}}
  pops.forEach(p=>{p.t--;p.y-=.02});pops=pops.filter(p=>p.t>0);
}
function followerPos(k){const i=hist.length-1-(k+1)*9;if(hist.length===0)return null;return hist[Math.max(0,i)]}
function inTile(e,c,r){return Math.abs(e.x-(c+.5))<.55&&Math.abs(e.y-(r+.5))<.55}
function setGates(list,closed){
  if(closed&&list.some(([c,r])=>inTile(pl,c,r)))return false;            // never shut a gate on the knight
  list.forEach(([c,r])=>{g[r][c]=closed?'G':'g';if(!closed)return;
    for(const m of mons){if(m.state==='eyes'||m.state==='enter'||m.state==='den'||m.state==='leave')continue;
      if(inTile(m,c,r)){m.state='eyes';m.fr=false;m.flash=false;addScore(500);pop(m.x,m.y-1,'GATE TRAP! +500');snd('boom');snapTarget(m)}
      else if(m.tx===c&&m.ty===r){m.tx=Math.floor(m.x);m.ty=Math.floor(m.y)}}
    if(pl.tx===c&&pl.ty===r){pl.tx=Math.floor(pl.x);pl.ty=Math.floor(pl.y)}});
  snd(closed?'stomp':'bump');return true}
function snapTarget(m){// make the next target the tile the monster is heading toward in its current direction
  const cx=Math.floor(m.x),cy=Math.floor(m.y);m.tx=cx;m.ty=cy;if(m.dir){const ax=cx+.5-m.x,ay=cy+.5-m.y;if(ax*m.dir[0]+ay*m.dir[1]<0){m.tx+=m.dir[0];m.ty+=m.dir[1]}}}

/* ---- drawing ---- */
function txt(s,x,y,size,align='left',font='Anton, Impact, sans-serif',col='#fff'){ctx.font=size+'px '+font;ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
const sx=x=>OX+x*TS,sy=y=>OY+y*TS;
function drawKnight(x,y,face,frame,flip){const top=KNIGHT.top.concat(KNIGHT.legs[frame]);sprite(top,KNIGHT.pal,Math.round(x-7),Math.round(y-8),flip!==undefined?flip:face<0)}
function drawMon(m,x,y){const d=m.def;
  if(m.state==='eyes'||m.state==='enter'){for(let k=0;k<5;k++){const a=t*.2+k*1.26;qp(x+Math.cos(a)*5-1,y+Math.sin(a)*4-1,2,2,'#9a9aa6')}qp(x-5,y-3,4,4,'#fff');qp(x+1,y-3,4,4,'#fff');const dd=m.dir||[0,0];qp(x-4+dd[0]+1,y-2+dd[1],2,2,'#2a3a8c');qp(x+2+dd[0]+1,y-2+dd[1],2,2,'#2a3a8c');return}
  const pal=m.fr?(m.flash?SCARED2:SCARED):d.pal,fr=(t>>3)%2,rows=d.body.concat(d.feet[fr]),x0=Math.round(x-7),y0=Math.round(y-8);
  sprite(rows,pal,x0,y0,false);
  if(!m.fr){const dd=m.dir||[0,0];if(d.eyes==='slime'){qp(x0+6+dd[0],y0+5+dd[1],2,2,'#111')}else{qp(x0+2+(dd[0]>0?1:0),y0+3+(dd[1]>0?1:0),1,1,'#111');qp(x0+9+(dd[0]>0?1:0),y0+3+(dd[1]>0?1:0),1,1,'#111')}}
  else{qp(x0+3,y0+8,8,1,'#fff');qp(x0+12,y0+2,1,2,'#7fd0ff')}}
function drawMate(x,y,caged){x=Math.round(x);y=Math.round(y);qp(x-3,y-5,6,5,'#111');qp(x-2,y-4,4,4,'#e0ac80');qp(x-2,y-5,4,1,'#2a1a10');qp(x-4,y,8,6,'#111');qp(x-3,y+1,6,4,RED);qp(x-2,y+5,1,2,'#e0ac80');qp(x+1,y+5,1,2,'#e0ac80');if(!caged&&(t>>4)%2)qp(x-1,y-8,2,2,'#fff')}
function drawBonusIcon(b,x,y){const n=b.n;
  if(n==='WHISTLE'){qp(x-4,y-2,7,5,'#111');qp(x-3,y-1,5,3,'#c4ccd4');qp(x+2,y-1,3,2,'#111');qp(x-5,y-4,2,3,RED)}
  else if(n==='WATER BOTTLE'){qp(x-3,y-5,6,11,'#111');qp(x-2,y-4,4,9,'#7fd0ff');qp(x-2,y-6,4,2,RED);qp(x-2,y,4,2,'#fff')}
  else if(n==='KNEE PADS'){qp(x-5,y-4,4,9,'#111');qp(x+1,y-4,4,9,'#111');qp(x-4,y-3,2,7,'#333');qp(x+2,y-3,2,7,'#333');qp(x-4,y-1,2,2,RED);qp(x+2,y-1,2,2,RED)}
  else if(n==='TROPHY'){qp(x-4,y-5,9,6,'#111');qp(x-3,y-4,7,4,'#f2c230');qp(x-1,y+1,3,2,'#b8901c');qp(x-3,y+3,7,2,'#b8901c');qp(x-6,y-4,2,3,'#f2c230');qp(x+5,y-4,2,3,'#f2c230')}
  else{qp(x-4,y-4,9,9,'#111');qp(x-3,y-3,7,7,'#f2c230');qp(x-3,y,7,1,'#b8901c');qp(x,y-3,1,7,'#b8901c')}}
function render(){
  q.fillStyle='#07070b';q.fillRect(0,0,OW,OH);
  q.drawImage(wallC,0,0);
  // volleyballs and shields
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const ch=g[r][c],x=sx(c)+6,y=sy(r)+6;
    if(ch==='.'){qp(x-1,y-1,3,3,'#ffffff');qp(x,y,1,1,RED)}
    else if(ch==='o'&&(state!=='play'||(t>>3)%2)){qp(x-4,y-4,9,1,'#111');qp(x-4,y-4,1,7,'#111');qp(x+4,y-4,1,7,'#111');qp(x-3,y-3,7,6,'#f2c230');qp(x-1,y-3,3,7,'#fff');qp(x-3,y-1,7,2,'#fff');qp(x-3,y+3,1,1,'#111');qp(x+3,y+3,1,1,'#111');qp(x-2,y+3,5,2,'#f2c230');qp(x-1,y+5,3,1,'#f2c230')}}
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const ch=g[r][c],x=sx(c),y=sy(r);
    if(ch==='C'||ch==='c'){qp(x,y,TS,TS,'#14101a');if(ch==='C'){drawMate(x+6,y+7,1);for(let k=1;k<TS;k+=3)qp(x+k,y,1,TS,'#9aa3ad');qp(x,y,TS,1,'#9aa3ad');qp(x,y+TS-1,TS,1,'#9aa3ad');if(keys>0&&(t>>3)%2)qp(x-1,y-1,TS+2,1,'#f2c230')}else{qp(x,y,2,TS,'#9aa3ad')}}
    else if(ch==='K'){const kx=x+1,ky=y+3+((t>>4)%2);qp(kx,ky,6,6,'#111');qp(kx+1,ky+1,4,4,'#f2c230');qp(kx+2,ky+2,2,2,'#111');qp(kx+5,ky+2,6,3,'#111');qp(kx+5,ky+3,5,1,'#f2c230');qp(kx+8,ky+4,1,2,'#f2c230');qp(kx+10,ky+4,1,2,'#f2c230');if((t>>3)%4===0)qp(kx+1,ky,1,1,'#ffffff')}
    else if(ch==='L'){qp(x+3,y+8,6,2,'#555');const d=leverA?1:-1;for(let k=0;k<5;k++)qp(x+6+d*k*.6,y+8-k,1,1,'#c4ccd4');qp(x+6+d*3-1,y+2,3,3,RED)}
    else if(ch==='G'||ch==='g'){const timed=GATES_B.some(([a,b])=>a===c&&b===r),warn=timed&&gateT>360&&(t>>2)%2;
      if(ch==='G'){qp(x,y,TS,TS,'#2a2a33');for(let k=1;k<TS;k+=3)qp(x+k,y,1,TS,warn?'#f2c230':'#9aa3ad');qp(x,y+3,TS,1,'#9aa3ad');qp(x,y+8,TS,1,'#9aa3ad')}
      else{qp(x,y,TS,2,warn?'#f2c230':'#9aa3ad');for(let k=1;k<TS;k+=3)qp(x+k,y+2,1,1,'#9aa3ad')}}
    else if(ch==='X'){const glow=trail.length&&(t>>3)%2;qp(x,y,TS,TS,glow?'#f2c230':RED);qp(x+1,y+1,TS-2,TS-2,RED);qp(x+5,y+2,2,8,'#fff');qp(x+3,y+4,6,2,'#fff')}}
  if(bonus&&(bonus.t>120||(t>>2)%2))drawBonusIcon(bonus.b,sx(11.5),sy(11.5)-10);
  // monsters
  if(state!=='menu'&&(state!=='dying'||stateT<40))for(const m of mons){if(state==='clear')continue;drawMon(m,sx(m.x),sy(m.y))}
  // knight
  if(state==='dying'){const k=stateT;if(k<60){const f=[1,0,-1,0][Math.floor(k/6)%4];drawKnight(sx(pl.x),sy(pl.y),f>=0?1:-1,0)}else if(k<90){const s=(k-60)/30;for(let a=0;a<8;a++){const an=a*.785;qp(sx(pl.x)+Math.cos(an)*s*10,sy(pl.y)+Math.sin(an)*s*10,2,2,a%2?RED:'#fff')}}}
  else if(state!=='menu'){for(let k=trail.length-1;k>=0;k--){const fp=followerPos(k);if(fp)drawMate(sx(fp[0]),sy(fp[1]),0)}drawKnight(sx(pl.x),sy(pl.y),pl.face,pl.moving?Math.floor(pl.run/6)%2:0)}
  // side panel art: lives and bonus items
  for(let i=0;i<Math.min(lives-(state==='play'||state==='dying'?1:0),5);i++)drawKnight(OW-OX+12+(i%3)*15,150+Math.floor(i/3)*16,1,0);
  bonusGot.forEach((b,i)=>drawBonusIcon(b,OW-OX+16+(i%3)*14,196+Math.floor(i/3)*14));
  ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H);
  // text
  const LX=OX*PS/2,RX=W-OX*PS/2;
  txt('SCORE',LX,60,18,'center');txt(String(score),LX,90,26,'center');txt('BEST',LX,140,18,'center');txt(String(best),LX,170,26,'center');
  txt('LEVEL',RX,60,18,'center');txt(String(level),RX,90,26,'center');txt('LIVES',RX,280,16,'center');
  if(state!=='menu'){txt('TEAM SAFE',LX,230,16,'center');txt(delivered+' / '+cellsUsed.length,LX,258,24,'center','Anton, Impact, sans-serif','#7fe07f');txt('KEYS',LX,300,16,'center');txt(String(keys),LX,328,24,'center','Anton, Impact, sans-serif','#f2c230');if(trail.length)txt('FOLLOWING: '+trail.length,LX,368,15,'center','Anton, Impact, sans-serif','#ffffff');}
  pops.forEach(p=>{ctx.globalAlpha=Math.min(1,p.t/20);txt(p.s,sx(p.x)*PS,sy(p.y)*PS,16,'center');ctx.globalAlpha=1});
  if(state==='ready'){txt('FREE '+cellsUsed.length+' TEAMMATES!',W/2,sy(10.5)*PS+8,22,'center','Anton, Impact, sans-serif','#f2c230');txt('Find keys, open the cells, lead them to the red gym door',W/2,sy(10.5)*PS+32,15,'center')}
  if(state==='menu')menu();
  if(state==='paused'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,H/2-10,48,'center','BPimperial, Impact, sans-serif');txt('Tap or press Space to keep going',W/2,H/2+30,20,'center')}
  if(state==='over'){ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(0,0,W,H);txt('GAME OVER',W/2,170,54,'center','BPimperial, Impact, sans-serif');txt('Score '+score+'   ·   Best '+best+'   ·   Level '+level,W/2,214,22,'center');button('PLAY AGAIN')}
}
const BTN={x:W/2-130,y:350,w:260,h:54};
function button(label){ctx.fillStyle=RED;ctx.beginPath();ctx.roundRect(BTN.x,BTN.y,BTN.w,BTN.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.font='24px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(label,W/2,BTN.y+36)}
function menu(){ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(0,0,W,H);
  txt('CASTLE CHASE',W/2,72,52,'center','BPimperial, Impact, sans-serif');
  txt('Monsters locked your teammates in the castle. Find keys, free them, and lead them to the gym door!',W/2,104,16,'center');
  // monster roll call (drawn straight onto the main canvas through the offscreen buffer)
  q.clearRect(0,0,OW,OH);MON.forEach((m,i)=>drawMon({def:m,dir:[0,1],fr:false,state:'normal',i},OW/2-90+i*60,128));
  ctx.drawImage(off,0,0,W,H);
  MON.forEach((m,i)=>{txt(m.name,W/2-180+i*120,300,18,'center');txt(m.what,W/2-180+i*120,322,14,'center')});
  button('START');
}

/* ---- loop ---- */
let raf=0,last=0,acc=0;
function frame(ts){raf=0;if(!active||document.hidden){if(state==='play')setState('paused'),mus(null);render();return}
  let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=0;if(dt>.1)dt=.1;acc+=dt;while(acc>=1/60){update();acc-=1/60}render();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active){last=performance.now();acc=0;raf=requestAnimationFrame(frame)}}
function press(){if(state==='menu'||state==='over'){startGame();return}if(state==='paused'){setState('play');return}}
/* ---- input ---- */
const KD={ArrowUp:0,w:0,W:0,ArrowLeft:1,a:1,A:1,ArrowDown:2,s:2,S:2,ArrowRight:3,d:3,D:3};
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  if(e.key in KD){want=DIRS[KD[e.key]];e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(state==='paused')setState('play');return}
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(!e.repeat)press()}
  else if((e.key==='p'||e.key==='P')&&state==='play'){setState('paused');mus(null)}});
let sw=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  if(state==='menu'||state==='over'){if(x>BTN.x&&x<BTN.x+BTN.w&&y>BTN.y&&y<BTN.y+BTN.h)startGame();return}
  if(state==='paused'){setState('play');return}sw={x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(Math.hypot(dx,dy)>18){want=Math.abs(dx)>Math.abs(dy)?DIRS[dx>0?3:1]:DIRS[dy>0?2:0];sw={x:e.clientX,y:e.clientY}}});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{sw=null}));
document.querySelectorAll('#mpad [data-d]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();want=DIRS[+b.dataset.d];if(state==='paused')setState('play');else if(state==='menu'||state==='over')startGame()}));
buildMaze();resetActors();
window.MazeGame={show(){active=true;render();loop()},pause(){active=false;if(state==='play'){setState('paused');mus(null)}render()},_s:()=>({state,score,lives,level,dotsLeft,pl,mons,g,keys,trail,delivered,cellsUsed,hist,setDots:n=>{dotsLeft=n}})};
})();
