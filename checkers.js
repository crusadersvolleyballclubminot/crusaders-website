/* Crusaders Checkers: standard checkers (forced jumps, multi-jumps, kings) vs the computer or a friend. */
(()=>{
const cv=document.getElementById('ckv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,RED='#cd0b3f',S=52,BX=24,BY=16; // board 416x416
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
const logo=new Image();logo.src='img/logo.jpg';
let active=false,board,turn=1,mode='cpu',level=1,sel=null,prefix=[],legal=[],history=[],lastMove=null,anim=null,winner=0,quiet=0,thinking=false,msg='',msgT=0,stats=store.get('cvc-checkers',{w:0,l:0});
const LEVELS=['EASY','MEDIUM','HARD'];
function newGame(){board=[];for(let r=0;r<8;r++){board.push([]);for(let c=0;c<8;c++)board[r].push((r+c)%2===1?(r<3?-1:r>4?1:0):0)}
  turn=1;sel=null;prefix=[];history=[];lastMove=null;anim=null;winner=0;quiet=0;thinking=false;legal=genMoves(board,turn);msg='';draw()}
/* ---- rules ---- */
const inB=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function dirsOf(p){return Math.abs(p)===2?[[-1,-1],[-1,1],[1,-1],[1,1]]:p>0?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]}
function genMoves(b,side){const caps=[],steps=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=b[r][c];if(!p||Math.sign(p)!==side)continue;
    // captures (depth-first for multi-jumps)
    const dfs=(rr,cc,piece,path,taken)=>{let ext=false;for(const [dr,dc] of dirsOf(piece)){const mr=rr+dr,mc=cc+dc,tr=rr+2*dr,tc=cc+2*dc;
        if(!inB(tr,tc))continue;const mid=b[mr][mc];if(!mid||Math.sign(mid)===side||taken.some(t=>t[0]===mr&&t[1]===mc))continue;
        if(b[tr][tc]!==0&&!(tr===r&&tc===c))continue;
        ext=true;const crown=Math.abs(piece)===1&&(side>0?tr===0:tr===7);const np=[...path,[tr,tc]],nt=[...taken,[mr,mc]];
        if(crown)caps.push({path:np,caps:nt});else if(!dfs(tr,tc,piece,np,nt))caps.push({path:np,caps:nt})}
      return ext};
    dfs(r,c,p,[[r,c]],[]);
    for(const [dr,dc] of dirsOf(p)){const tr=r+dr,tc=c+dc;if(inB(tr,tc)&&b[tr][tc]===0)steps.push({path:[[r,c],[tr,tc]],caps:[]})}}
  return caps.length?caps:steps}
function apply(b,m){const nb=b.map(row=>row.slice()),[sr,sc]=m.path[0],[er,ec]=m.path[m.path.length-1];let p=nb[sr][sc];nb[sr][sc]=0;m.caps.forEach(([r,c])=>nb[r][c]=0);
  if(Math.abs(p)===1&&((p>0&&er===0)||(p<0&&er===7)))p*=2;nb[er][ec]=p;return nb}
/* ---- computer ---- */
function evalB(b){let s=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=b[r][c];if(!p)continue;const k=Math.abs(p)===2;let v=k?175:100;
  if(!k)v+=(p>0?(7-r):r)*4;if(c>=2&&c<=5&&r>=2&&r<=5)v+=6;if(!k&&((p>0&&r===7)||(p<0&&r===0)))v+=8;s+=Math.sign(p)*v}return s}
function search(b,side,depth,a,bt){const ms=genMoves(b,side);if(!ms.length)return -100000-depth;if(depth===0)return side*evalB(b);
  let best=-1e9;for(const m of ms){const v=-search(apply(b,m),-side,depth-1,-bt,-a);if(v>best)best=v;if(v>a)a=v;if(a>=bt)break}return best}
function cpuMove(){const ms=genMoves(board,-1);if(!ms.length)return null;
  if(level===0&&Math.random()<.45)return ms[Math.floor(Math.random()*ms.length)];
  const depth=[2,4,7][level];let best=null,bv=-1e9;const sh=ms.slice().sort(()=>Math.random()-.5);
  for(const m of sh){const v=-search(apply(board,m),1,depth-1,-1e9,1e9);if(v>bv){bv=v;best=m}}return best}
/* ---- turn flow ---- */
function doMove(m,who){history.push({board:board.map(r=>r.slice()),turn,lastMove,quiet});const before=board[m.path[0][0]][m.path[0][1]];
  anim={m,piece:before,t:0,from:board,to:apply(board,m)};board=anim.to;lastMove=m;quiet=m.caps.length?0:quiet+1;
  snd(m.caps.length?'hit':'click');const [er,ec]=m.path[m.path.length-1];if(Math.abs(before)===1&&Math.abs(board[er][ec])===2){setTimeout(()=>snd('point'),m.path.length*150)}
  turn=-turn;sel=null;prefix=[];legal=genMoves(board,turn);
  if(!legal.length){winner=-turn;finish()}else if(quiet>=80){winner=2;finish()}
  else if(mode==='cpu'&&turn===-1){thinking=true;setTimeout(()=>{if(!active&&!thinking)return;const cm=cpuMove();thinking=false;if(cm&&!winner)doMove(cm,'cpu')},450+m.path.length*150)}}
function finish(){if(mode==='cpu'){if(winner===1)stats.w++;else if(winner===-1)stats.l++;store.set('cvc-checkers',stats)}setTimeout(()=>snd(winner===1||mode==='pvp'?'win':winner===2?'clear':'lose'),500)}
function undo(){if(!history.length||thinking||anim&&anim.t<1)return;let h=history.pop();if(mode==='cpu'&&h.turn===-1&&history.length)h=history.pop();
  if(mode==='cpu'&&h.turn===-1)return;board=h.board;turn=h.turn;lastMove=h.lastMove;quiet=h.quiet;winner=0;sel=null;prefix=[];legal=genMoves(board,turn);anim=null;snd('key')}
/* ---- drawing ---- */
const sq=(r,c)=>({x:BX+c*S,y:BY+r*S});
function piece(x,y,p,lift){const red=p>0,k=Math.abs(p)===2,r=S*.38;y-=lift||0;
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(x+2,y+5+(lift||0),r,r*.9,0,0,7);ctx.fill();
  ctx.fillStyle=red?'#8f0a2c':'#000';ctx.beginPath();ctx.arc(x,y+3,r,0,7);ctx.fill();
  ctx.fillStyle=red?RED:'#222';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle=red?'#ff4d77':'#c4ccd4';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r-4,0,7);ctx.stroke();
  ctx.strokeStyle=red?'#fff':'#9aa3ad';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  if(k){ctx.fillStyle='#f2c230';ctx.strokeStyle='#000';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-11,y+6);ctx.lineTo(x-12,y-6);ctx.lineTo(x-5,y);ctx.lineTo(x,y-9);ctx.lineTo(x+5,y);ctx.lineTo(x+12,y-6);ctx.lineTo(x+11,y+6);ctx.closePath();ctx.fill();ctx.stroke()}
  else{ctx.fillStyle=red?'#fff':'#c4ccd4';ctx.fillRect(x-2,y-8,4,16);ctx.fillRect(x-7,y-3,14,4)}}
function draw(){ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#000';ctx.fillRect(BX-8,BY-8,S*8+16,S*8+16);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(BX-8,BY-8,S*8+16,S*8+16);
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const {x,y}=sq(r,c);ctx.fillStyle=(r+c)%2?'#1b1b1f':RED;ctx.fillRect(x,y,S,S);if((r+c)%2===0){ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(x,y+S-4,S,4)}}
  if(lastMove)lastMove.path.forEach(([r,c])=>{const {x,y}=sq(r,c);ctx.fillStyle='rgba(242,194,48,.18)';ctx.fillRect(x,y,S,S)});
  // hints
  const myTurn=!winner&&!(mode==='cpu'&&turn===-1)&&!(anim&&anim.t<1);
  if(myTurn){const movable=new Set(legal.map(m=>m.path[0].join()));
    if(!sel)movable.forEach(k=>{const [r,c]=k.split(',').map(Number),{x,y}=sq(r,c);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.strokeRect(x+3,y+3,S-6,S-6)});
    if(sel){const {x,y}=sq(sel[0],sel[1]);ctx.strokeStyle='#f2c230';ctx.lineWidth=4;ctx.strokeRect(x+2,y+2,S-4,S-4);
      const nexts=legal.filter(m=>prefixMatch(m)).map(m=>m.path[prefix.length]);nexts.forEach(([r,c])=>{const p=sq(r,c);ctx.fillStyle='rgba(242,194,48,.55)';ctx.beginPath();ctx.arc(p.x+S/2,p.y+S/2,9,0,7);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.stroke()})}}
  // pieces
  let animXY=null;if(anim){anim.t=Math.min(1,anim.t+1/ (anim.m.path.length*9));const segs=anim.m.path.length-1,f=anim.t*segs,i=Math.min(segs-1,Math.floor(f)),k=f-i,a=anim.m.path[i],b=anim.m.path[i+1],pa=sq(a[0],a[1]),pb=sq(b[0],b[1]);
    animXY={x:pa.x+(pb.x-pa.x)*k+S/2,y:pa.y+(pb.y-pa.y)*k+S/2,lift:anim.m.caps.length?Math.sin(k*Math.PI)*16:0,end:anim.m.path[segs],gone:anim.m.caps.slice(0,i+(k>.5?1:0))}}
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){let p=board[r][c];if(animXY&&anim.t<1){if(r===animXY.end[0]&&c===animXY.end[1])continue;}
    if(p){const {x,y}=sq(r,c);const selLift=sel&&sel[0]===r&&sel[1]===c?4:0;piece(x+S/2,y+S/2,p,selLift)}}
  if(animXY&&anim.t<1){anim.m.caps.forEach(([r,c],j)=>{if(j>=animXY.gone.length){const {x,y}=sq(r,c);piece(x+S/2,y+S/2,anim.from[r][c])}});piece(animXY.x,animXY.y,anim.piece,animXY.lift)}
  if(anim&&anim.t>=1)anim=null;
  // side panel
  const PX=470;ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='34px BPimperial, Impact, sans-serif';ctx.fillText('CRUSADERS CHECKERS',PX,52);
  const cnt=s=>board.flat().filter(p=>Math.sign(p)===s).length;
  ctx.font='20px Anton, Impact, sans-serif';
  const status=winner?(winner===2?'DRAW: 40 MOVES WITH NO JUMP':mode==='cpu'?(winner===1?'YOU WIN!':'COMPUTER WINS'):(winner===1?'RED WINS!':'BLACK WINS!')):thinking||(mode==='cpu'&&turn===-1)?'COMPUTER IS THINKING...':mode==='cpu'?'YOUR MOVE (RED)':(turn===1?"RED'S MOVE":"BLACK'S MOVE");
  ctx.fillStyle=winner?'#f2c230':'#fff';ctx.fillText(status,PX,94);
  if(!winner&&legal.length&&legal[0].caps.length&&!(mode==='cpu'&&turn===-1)){ctx.fillStyle='#f2c230';ctx.font='16px Anton, Impact, sans-serif';ctx.fillText('You have a jump, so you must take it!',PX,120)}
  ctx.font='17px Anton, Impact, sans-serif';ctx.fillStyle='#fff';ctx.fillText('RED PIECES: '+cnt(1)+'      BLACK PIECES: '+cnt(-1),PX,150);
  if(mode==='cpu'){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText('Record vs computer: '+stats.w+' W  ·  '+stats.l+' L',PX,176)}
  BTNS.forEach(b=>{const lab=b.label();const on=b.id==='new';ctx.fillStyle=on?RED:'#000';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,10);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.font='18px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(lab,b.x+b.w/2,b.y+b.h/2+7);ctx.textAlign='left'});
  ctx.fillStyle='rgba(255,255,255,.6)';ctx.font='14px Montserrat, sans-serif';ctx.fillText('Tap a piece, then tap where to go.',PX,410);ctx.fillText('Reach the far side to earn a crown.',PX,430);
  if(winner){ctx.save();ctx.beginPath();ctx.arc(BX+S*4,BY+S*4,62,0,7);ctx.fillStyle=RED;ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,BX+S*4-62,BY+S*4-62,124,124);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(BX+S*4,BY+S*4,62,0,7);ctx.stroke()}
}
const BTNS=[{id:'new',x:470,y:200,w:300,h:44,label:()=>'NEW GAME'},{id:'mode',x:470,y:252,w:300,h:40,label:()=>mode==='cpu'?'MODE: VS COMPUTER':'MODE: 2 PLAYERS'},
  {id:'lvl',x:470,y:300,w:300,h:40,label:()=>mode==='cpu'?'LEVEL: '+LEVELS[level]:'PASS THE DEVICE EACH TURN'},{id:'undo',x:470,y:348,w:300,h:36,label:()=>'UNDO MOVE'}];
function prefixMatch(m){if(m.path.length<=prefix.length)return false;for(let i=0;i<prefix.length;i++)if(m.path[i][0]!==prefix[i][0]||m.path[i][1]!==prefix[i][1])return false;return true}
/* ---- input ---- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();const rc=cv.getBoundingClientRect(),x=(e.clientX-rc.left)/rc.width*W,y=(e.clientY-rc.top)/rc.height*H;
  for(const b of BTNS)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){if(b.id==='new'){newGame();snd('click')}else if(b.id==='mode'){mode=mode==='cpu'?'pvp':'cpu';newGame();snd('click')}else if(b.id==='lvl'&&mode==='cpu'){level=(level+1)%3;snd('key')}else if(b.id==='undo')undo();return}
  if(winner||anim&&anim.t<1||(mode==='cpu'&&turn===-1))return;
  const c=Math.floor((x-BX)/S),r=Math.floor((y-BY)/S);if(!inB(r,c))return;
  if(sel){const cand=legal.filter(prefixMatch).filter(m=>m.path[prefix.length][0]===r&&m.path[prefix.length][1]===c);
    if(cand.length){prefix=[...prefix,[r,c]];const done=cand.find(m=>m.path.length===prefix.length);if(done){doMove(done,'you')}else snd('key');return}}
  if(prefix.length>1)return; // in the middle of a multi-jump, finish it
  if(legal.some(m=>m.path[0][0]===r&&m.path[0][1]===c)){sel=[r,c];prefix=[[r,c]];snd('key')}
  else if(board[r][c]&&Math.sign(board[r][c])===turn){msg=legal[0]&&legal[0].caps.length?'You must jump!':'That piece is stuck';sel=null;prefix=[];snd('wrong')}
  else{sel=null;prefix=[]}});
let raf=0;function loop(){raf=0;if(!active||document.hidden)return;draw();raf=requestAnimationFrame(loop)}
logo.onload=()=>draw();
newGame();
window.CheckersGame={show(){active=true;if(!raf)raf=requestAnimationFrame(loop)},pause(){active=false},_s:()=>({board,turn,legal,winner,mode,level,thinking,history}),_t:{cpu:l=>{const o=level;level=l;const t0=performance.now();const m=cpuMove();level=o;return {ms:Math.round(performance.now()-t0),m}},genMoves,apply,setBoard:b=>{board=b;legal=genMoves(board,turn)},setTurn:v=>{turn=v;legal=genMoves(board,turn)}}};
})();
