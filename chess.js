/* Crusaders Chess: full rules (castling, en passant, promotion, check, mate, draws) vs the computer or a friend.
   Red plays the white role and moves first. */
(()=>{
const cv=document.getElementById('chv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,RED='#cd0b3f',S=52,BX=24,BY=16;
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
const logo=new Image();logo.src='img/logo.jpg';
/* ---------- engine ---------- */
const isW=p=>p>='A'&&p<='Z',isB=p=>p>='a'&&p<='z',own=(p,s)=>p!=='.'&&(s==='w'?isW(p):isB(p)),opp=s=>s==='w'?'b':'w';
const VAL={P:100,N:320,B:330,R:500,Q:900,K:0};
const PST={
 P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
 N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
 B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
 R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
 Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
 K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
 KE:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],DIAG=[[-1,-1],[-1,1],[1,-1],[1,1]],ORTH=[[-1,0],[1,0],[0,-1],[0,1]];
let G; // game state
function initState(){return {b:'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'.split(''),side:'w',cr:{K:1,Q:1,k:1,q:1},ep:-1,half:0,full:1,keys:[]}}
const key=g=>g.b.join('')+g.side+(g.cr.K?'K':'')+(g.cr.Q?'Q':'')+(g.cr.k?'k':'')+(g.cr.q?'q':'')+g.ep;
function attacked(g,sq,by){const b=g.b,r=sq>>3,c=sq&7,at=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8?b[rr*8+cc]:null;
  const P=by==='w'?'P':'p',N=by==='w'?'N':'n',Bq=by==='w'?'BQ':'bq',Rq=by==='w'?'RQ':'rq',K=by==='w'?'K':'k';
  const pr=by==='w'?r+1:r-1;if(at(pr,c-1)===P||at(pr,c+1)===P)return true;
  for(const [dr,dc] of KN)if(at(r+dr,c+dc)===N)return true;for(const [dr,dc] of KG)if(at(r+dr,c+dc)===K)return true;
  for(const [dr,dc] of DIAG){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p!=='.'){if(Bq.includes(p))return true;break}rr+=dr;cc+=dc}}
  for(const [dr,dc] of ORTH){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p!=='.'){if(Rq.includes(p))return true;break}rr+=dr;cc+=dc}}
  return false}
const kingSq=(g,s)=>g.b.indexOf(s==='w'?'K':'k');
function pseudo(g,capsOnly){const b=g.b,s=g.side,out=[];
  for(let i=0;i<64;i++){const p=b[i];if(!own(p,s))continue;const r=i>>3,c=i&7,u=p.toUpperCase();
    const add=(to,flag)=>{const cap=b[to];if(capsOnly&&cap==='.'&&flag!=='ep'&&!(u==='P'&&((to>>3)===0||(to>>3)===7)))return;
      if(u==='P'&&((to>>3)===0||(to>>3)===7)){for(const pr of 'QRBN')out.push({from:i,to,p,cap,promo:s==='w'?pr:pr.toLowerCase()})}else out.push({from:i,to,p,cap:flag==='ep'?(s==='w'?'p':'P'):cap,flag})};
    if(u==='P'){const d=s==='w'?-1:1,r1=r+d;if(r1>=0&&r1<8){if(b[r1*8+c]==='.'){add(r1*8+c);const start=s==='w'?6:1;if(r===start&&b[(r+2*d)*8+c]==='.')add((r+2*d)*8+c,'double')}
        for(const dc of [-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const t=r1*8+cc;if(b[t]!=='.'&&!own(b[t],s))add(t);else if(t===g.ep)add(t,'ep')}}}
    else if(u==='N'||u==='K'){for(const [dr,dc] of (u==='N'?KN:KG)){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const t=rr*8+cc;if(!own(b[t],s))add(t)}
      if(u==='K'&&!capsOnly){const o=opp(s);if(s==='w'&&i===60){if(g.cr.K&&b[61]==='.'&&b[62]==='.'&&b[63]==='R'&&!attacked(g,60,o)&&!attacked(g,61,o)&&!attacked(g,62,o))out.push({from:60,to:62,p,cap:'.',flag:'castleK'});
          if(g.cr.Q&&b[59]==='.'&&b[58]==='.'&&b[57]==='.'&&b[56]==='R'&&!attacked(g,60,o)&&!attacked(g,59,o)&&!attacked(g,58,o))out.push({from:60,to:58,p,cap:'.',flag:'castleQ'})}
        if(s==='b'&&i===4){if(g.cr.k&&b[5]==='.'&&b[6]==='.'&&b[7]==='r'&&!attacked(g,4,o)&&!attacked(g,5,o)&&!attacked(g,6,o))out.push({from:4,to:6,p,cap:'.',flag:'castleK'});
          if(g.cr.q&&b[3]==='.'&&b[2]==='.'&&b[1]==='.'&&b[0]==='r'&&!attacked(g,4,o)&&!attacked(g,3,o)&&!attacked(g,2,o))out.push({from:4,to:2,p,cap:'.',flag:'castleQ'})}}}
    else{const dirs=u==='B'?DIAG:u==='R'?ORTH:DIAG.concat(ORTH);for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const t=rr*8+cc;if(b[t]==='.'){add(t)}else{if(!own(b[t],s))add(t);break}rr+=dr;cc+=dc}}}}
  return out}
function make(g,m){const b=g.b,u={cr:{...g.cr},ep:g.ep,half:g.half,full:g.full,m};
  b[m.to]=m.promo||m.p;b[m.from]='.';
  if(m.flag==='ep'){const cs=m.to+(g.side==='w'?8:-8);b[cs]='.'}
  if(m.flag==='castleK'){if(g.side==='w'){b[61]='R';b[63]='.'}else{b[5]='r';b[7]='.'}}
  if(m.flag==='castleQ'){if(g.side==='w'){b[59]='R';b[56]='.'}else{b[3]='r';b[0]='.'}}
  if(m.p==='K'){g.cr.K=0;g.cr.Q=0}if(m.p==='k'){g.cr.k=0;g.cr.q=0}
  [[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(([sq,f])=>{if(m.from===sq||m.to===sq)g.cr[f]=0});
  g.ep=m.flag==='double'?(m.from+m.to)/2:-1;g.half=(m.p.toUpperCase()==='P'||m.cap!=='.')?0:g.half+1;if(g.side==='b')g.full++;g.side=opp(g.side);return u}
function unmake(g,u){const m=u.m,b=g.b;g.side=opp(g.side);b[m.from]=m.p;b[m.to]=m.flag==='ep'?'.':m.cap;
  if(m.flag==='ep'){b[m.to+(g.side==='w'?8:-8)]=m.cap}
  if(m.flag==='castleK'){if(g.side==='w'){b[63]='R';b[61]='.'}else{b[7]='r';b[5]='.'}}
  if(m.flag==='castleQ'){if(g.side==='w'){b[56]='R';b[59]='.'}else{b[0]='r';b[3]='.'}}
  g.cr=u.cr;g.ep=u.ep;g.half=u.half;g.full=u.full}
function legal(g,capsOnly){const s=g.side,out=[];for(const m of pseudo(g,capsOnly)){const u=make(g,m);if(!attacked(g,kingSq(g,s),g.side))out.push(m);unmake(g,u)}return out}
const inCheck=g=>attacked(g,kingSq(g,g.side),opp(g.side));
function evaluate(g){let s=0,mat=0;const b=g.b;for(let i=0;i<64;i++){const p=b[i];if(p==='.'||p==='K'||p==='k')continue;mat+=VAL[p.toUpperCase()]}
  const end=mat<=2600;
  for(let i=0;i<64;i++){const p=b[i];if(p==='.')continue;const u=p.toUpperCase(),w=isW(p),idx=w?i:((7-(i>>3))*8+(i&7));s+=(w?1:-1)*(VAL[u]+(u==='K'?(end?PST.KE:PST.K)[idx]:PST[u][idx]))}return s}
let nodes=0,stopAt=0,aborted=false;
const MVV=m=>(m.cap!=='.'?VAL[m.cap.toUpperCase()]*10-VAL[m.p.toUpperCase()]/10:0)+(m.promo?800:0);
function quiesce(g,a,bt,d){nodes++;const sgn=g.side==='w'?1:-1,stand=sgn*evaluate(g);if(stand>=bt)return bt;if(stand>a)a=stand;if(d<=0)return a;
  const ms=legal(g,true).sort((x,y)=>MVV(y)-MVV(x));for(const m of ms){const u=make(g,m);const v=-quiesce(g,-bt,-a,d-1);unmake(g,u);if(v>=bt)return bt;if(v>a)a=v}return a}
function negamax(g,depth,a,bt,ply){if((++nodes&1023)===0&&performance.now()>stopAt)aborted=true;if(aborted)return 0;
  if(depth<=0)return quiesce(g,a,bt,5);
  const ms=legal(g).sort((x,y)=>MVV(y)-MVV(x));if(!ms.length)return inCheck(g)?-100000+ply:0;if(g.half>=100)return 0;
  let best=-1e9;for(const m of ms){const u=make(g,m);const v=-negamax(g,depth-1,-bt,-a,ply+1);unmake(g,u);if(aborted)return 0;if(v>best)best=v;if(v>a)a=v;if(a>=bt)break}return best}
function think(g,level){const ms=legal(g);if(!ms.length)return null;const L=[{d:1,t:200},{d:3,t:700},{d:5,t:1600}][level];stopAt=performance.now()+L.t;aborted=false;nodes=0;
  let scored=ms.map(m=>({m,v:0}));let bestM=ms[0];
  for(let d=1;d<=L.d;d++){const res=[];let a=-1e9;for(const sm of scored){const u=make(g,sm.m);const v=-negamax(g,d-1,-1e9,-a+1,1);unmake(g,u);if(aborted)break;res.push({m:sm.m,v});if(v>a)a=v}
    if(aborted)break;res.sort((x,y)=>y.v-x.v);scored=res.concat(scored.filter(s=>!res.includes(s)));bestM=res[0].m;if(res[0].v>90000)break}
  if(level===0){const top=scored[0].v,pool=scored.filter(s=>s.v>=top-130);return pool[Math.floor(Math.random()*pool.length)].m}
  return bestM}
const FILES='abcdefgh',sqName=i=>FILES[i&7]+(8-(i>>3));
function san(g,m,all){if(m.flag==='castleK')return 'O-O';if(m.flag==='castleQ')return 'O-O-O';const u=m.p.toUpperCase();let s='';
  if(u!=='P'){s=u;const others=all.filter(o=>o!==m&&o.p===m.p&&o.to===m.to&&o.from!==m.from);if(others.length){if(others.every(o=>(o.from&7)!==(m.from&7)))s+=FILES[m.from&7];else if(others.every(o=>(o.from>>3)!==(m.from>>3)))s+=8-(m.from>>3);else s+=sqName(m.from)}}
  if(m.cap!=='.'){if(u==='P')s+=FILES[m.from&7];s+='x'}s+=sqName(m.to);if(m.promo)s+='='+m.promo.toUpperCase();
  const uu=make(g,m);const chk=inCheck(g),mate=chk&&!legal(g).length;unmake(g,uu);return s+(mate?'#':chk?'+':'')}
/* ---------- game flow ---------- */
let active=false,mode='cpu',level=1,sel=-1,moves=[],hist=[],sans=[],last=null,result='',thinking=false,promoPick=null,anim=null,stats=store.get('cvc-chess',{w:0,l:0,d:0});
const LEVELS=['EASY','MEDIUM','HARD'];
function newGame(){G=initState();G.keys=[key(G)];sel=-1;hist=[];sans=[];last=null;result='';thinking=false;promoPick=null;anim=null;moves=legal(G)}
function checkEnd(){const ms=legal(G);moves=ms;const k=key(G);G.keys.push(k);
  if(!ms.length){result=inCheck(G)?(G.side==='w'?'CHECKMATE: BLACK WINS':'CHECKMATE: RED WINS'):'STALEMATE: DRAW'}
  else if(G.half>=100)result='DRAW: 50 MOVES';
  else if(G.keys.filter(x=>x===k).length>=3)result='DRAW: SAME POSITION 3 TIMES';
  else{const pcs=G.b.filter(p=>p!=='.'&&p!=='K'&&p!=='k');if(pcs.every(p=>'NBnb'.includes(p))&&pcs.length<=1)result='DRAW: NOT ENOUGH PIECES'}
  if(result){if(mode==='cpu'){if(result.includes('RED WINS'))stats.w++;else if(result.includes('BLACK WINS'))stats.l++;else stats.d++;store.set('cvc-chess',stats)}
    setTimeout(()=>snd(result.includes('DRAW')?'clear':(mode==='cpu'&&result.includes('BLACK'))?'lose':'win'),400)}
  else if(inCheck(G))snd('whistle')}
function play(m){const all=legal(G);const sn=san(G,m,all);const snap={b:G.b.slice(),side:G.side,cr:{...G.cr},ep:G.ep,half:G.half,full:G.full,keys:G.keys.slice(),last,sans:sans.slice()};hist.push(snap);
  anim={m,t:0,from:G.b.slice()};make(G,m);last=m;sans.push(sn);snd(m.cap!=='.'?'hit':m.flag&&m.flag.startsWith('castle')?'bump':'click');sel=-1;checkEnd();
  if(!result&&mode==='cpu'&&G.side==='b'){thinking=true;setTimeout(()=>{const cm=think(G,level);thinking=false;if(cm&&!result&&G.side==='b')play(cm)},420)}}
function undo(){if(thinking||!hist.length)return;let h=hist.pop();if(mode==='cpu'&&h.side==='b'&&hist.length)h=hist.pop();if(mode==='cpu'&&h.side==='b')return;
  G.b=h.b;G.side=h.side;G.cr=h.cr;G.ep=h.ep;G.half=h.half;G.full=h.full;G.keys=h.keys;last=h.last;sans=h.sans;result='';sel=-1;promoPick=null;anim=null;moves=legal(G);snd('key')}
/* ---------- drawing ---------- */
const SPR={
 P:['................','................','................','......####......','.....######.....','.....######.....','......####......','.....######.....','......####......','......####......','.....######.....','....########....','...##########...','...##########...','................','................'],
 R:['................','................','...##..##..##...','...##########...','...##########...','....########....','.....######.....','.....######.....','.....######.....','.....######.....','....########....','...##########...','..############..','..############..','................','................'],
 N:['................','................','......##........','.....####.......','....######......','...########.....','...##.#####.....','..#########.....','..###..#####....','.......#####....','......######....','.....#######....','....#########...','...###########..','...###########..','................'],
 B:['................','.......##.......','......####......','.....###.##.....','.....##.###.....','.....######.....','......####......','.......##.......','......####......','......####......','.....######.....','....########....','...##########...','...##########...','................','................'],
 Q:['................','..#...#..#...#..','..##.##..##.##..','...##########...','...##########...','....########....','.....######.....','.....######.....','......####......','.....######.....','.....######.....','....########....','...##########...','..############..','..############..','................'],
 K:['.......##.......','......####......','.......##.......','.....######.....','....########....','....########....','.....######.....','......####......','......####......','.....######.....','.....######.....','....########....','...##########...','..############..','..############..','................']};
const sprC={};
function sprite(p){if(sprC[p])return sprC[p];const u=p.toUpperCase(),w=isW(p),rows=SPR[u],c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');
  const fill=w?RED:'#1d1d22',hi=w?'#ff4d77':'#4a4a55',ol=w?'#111111':'#e9eef5';
  const at=(r,cc)=>r>=0&&r<16&&cc>=0&&cc<16&&rows[r][cc]==='#';
  for(let r=0;r<16;r++)for(let cc=0;cc<16;cc++){if(at(r,cc)){x.fillStyle=(!at(r,cc-1)||!at(r-1,cc))?hi:fill;x.fillRect(cc,r,1,1)}else if(at(r-1,cc)||at(r+1,cc)||at(r,cc-1)||at(r,cc+1)){x.fillStyle=ol;x.fillRect(cc,r,1,1)}}
  if(!w){x.fillStyle=RED;if(u==='K'){x.fillRect(7,0,2,1)}}
  sprC[p]=c;return c}
const sq=i=>({x:BX+(i&7)*S,y:BY+(i>>3)*S});
let style=store.get('cvc-chess-style','crusaders');
const CL={light:'#f0d9b5',dark:'#b58863'},CR={light:'#e8e2d6',dark:'#6b6b74'};const pal=()=>style==='classic'?CL:CR;
const T=s=>style==='classic'?s.replace(/RED/g,'WHITE'):s;
function classic(p,x,y,size){const k=size/45,w=isW(p),u=p.toUpperCase();ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(k,k);
  const g=ctx.createLinearGradient(10,0,36,0);if(w){g.addColorStop(0,'#ffffff');g.addColorStop(1,'#cfcfcf')}else{g.addColorStop(0,'#555');g.addColorStop(1,'#111')}
  const F=()=>{ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=w?'#1a1a1a':'#000';ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.stroke()},D=w?'#1a1a1a':'#e6e6e6';
  const base=(a,b2)=>{ctx.beginPath();ctx.moveTo(a,40);ctx.lineTo(a,37);ctx.quadraticCurveTo(a,34.5,a+3,34.5);ctx.lineTo(b2-3,34.5);ctx.quadraticCurveTo(b2,34.5,b2,37);ctx.lineTo(b2,40);ctx.closePath();F()};
  const collar=(cy,rx)=>{ctx.beginPath();ctx.ellipse(22.5,cy,rx,2.4,0,0,7);F()};
  if(u==='P'){ctx.beginPath();ctx.moveTo(16.5,35);ctx.quadraticCurveTo(17.5,25,20.3,21);ctx.lineTo(24.7,21);ctx.quadraticCurveTo(27.5,25,28.5,35);ctx.closePath();F();collar(21,5.2);ctx.beginPath();ctx.arc(22.5,14,5.6,0,7);F();base(12.5,32.5)}
  else if(u==='R'){ctx.beginPath();ctx.rect(15.5,16,14,17);F();ctx.beginPath();ctx.moveTo(12,17);ctx.lineTo(12,9);ctx.lineTo(15.5,9);ctx.lineTo(15.5,12);ctx.lineTo(19.8,12);ctx.lineTo(19.8,9);ctx.lineTo(25.2,9);ctx.lineTo(25.2,12);ctx.lineTo(29.5,12);ctx.lineTo(29.5,9);ctx.lineTo(33,9);ctx.lineTo(33,17);ctx.closePath();F();
    ctx.beginPath();ctx.rect(13,31,19,4);F();base(10.5,34.5);ctx.strokeStyle=D;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(15.5,17);ctx.lineTo(29.5,17);ctx.stroke()}
  else if(u==='B'){ctx.beginPath();ctx.rect(19,28,7,5);F();ctx.beginPath();ctx.moveTo(22.5,9.5);ctx.bezierCurveTo(30.5,14,31.5,22.5,27,29);ctx.lineTo(18,29);ctx.bezierCurveTo(13.5,22.5,14.5,14,22.5,9.5);ctx.closePath();F();
    ctx.beginPath();ctx.arc(22.5,7.5,2.6,0,7);F();collar(30,7.5);ctx.strokeStyle=D;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(20,15.5);ctx.lineTo(25.5,21.5);ctx.stroke();base(11.5,33.5)}
  else if(u==='N'){ctx.beginPath();ctx.moveTo(15.5,34.5);ctx.bezierCurveTo(15.5,28,18.5,25,20.5,22.5);ctx.lineTo(13.5,24);ctx.bezierCurveTo(10,24.5,8,21.5,9.5,19);ctx.lineTo(18.5,9.5);ctx.lineTo(20.5,4.5);ctx.lineTo(23.5,8.5);
    ctx.bezierCurveTo(31.5,10.5,35,20,33,34.5);ctx.closePath();F();ctx.fillStyle=D;ctx.beginPath();ctx.arc(18,13.5,1.3,0,7);ctx.fill();ctx.beginPath();ctx.arc(11.5,20.3,.9,0,7);ctx.fill();
    ctx.strokeStyle=D;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(25,10.5);ctx.bezierCurveTo(30,14,31,21,30,30);ctx.stroke();base(11.5,34.5)}
  else if(u==='Q'){ctx.beginPath();ctx.moveTo(14,32);ctx.lineTo(10,13.5);ctx.lineTo(15.5,22);ctx.lineTo(16.5,10.5);ctx.lineTo(20.3,21);ctx.lineTo(22.5,8.5);ctx.lineTo(24.7,21);ctx.lineTo(28.5,10.5);ctx.lineTo(29.5,22);ctx.lineTo(35,13.5);ctx.lineTo(31,32);ctx.closePath();F();
    [[10,12.5],[16.5,9.5],[22.5,7.5],[28.5,9.5],[35,12.5]].forEach(([a,b2])=>{ctx.beginPath();ctx.arc(a,b2,2.3,0,7);F()});collar(31.5,9);base(11,34)}
  else{ctx.beginPath();ctx.moveTo(14,32);ctx.bezierCurveTo(10.5,24.5,11.5,17.5,17,15.5);ctx.lineTo(28,15.5);ctx.bezierCurveTo(33.5,17.5,34.5,24.5,31,32);ctx.closePath();F();ctx.beginPath();ctx.rect(18,12,9,3.6);F();
    ctx.beginPath();ctx.rect(21.2,2.5,2.6,9.5);F();ctx.beginPath();ctx.rect(18.3,5,8.4,2.6);F();collar(31.5,9);base(11,34);ctx.strokeStyle=D;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(22.5,17);ctx.lineTo(22.5,29);ctx.stroke()}
  ctx.restore()}
function drawPiece(p,x,y,size){size=size||S;if(style==='classic'){classic(p,x+size/2,y+size/2,size*.92);return}ctx.imageSmoothingEnabled=false;const z=size*48/52;ctx.drawImage(sprite(p),x+(size-z)/2,y+(size-z)/2,z,z)}
function draw(){ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);
  ctx.fillStyle=style==='classic'?'#3b2a1e':RED;ctx.fillRect(BX-8,BY-8,S*8+16,S*8+16);ctx.fillStyle='#000';ctx.fillRect(BX-4,BY-4,S*8+8,S*8+8);
  for(let i=0;i<64;i++){const {x,y}=sq(i);ctx.fillStyle=((i>>3)+(i&7))%2?pal().dark:pal().light;ctx.fillRect(x,y,S,S)}
  ctx.font='11px Montserrat, sans-serif';for(let i=0;i<8;i++){ctx.fillStyle=i%2?pal().light:pal().dark;ctx.textAlign='left';ctx.fillText(8-i,BX+2,BY+i*S+12);ctx.fillStyle=(i+1)%2?pal().light:pal().dark;ctx.textAlign='right';ctx.fillText(FILES[i],BX+i*S+S-3,BY+8*S-3)}
  if(last){[last.from,last.to].forEach(i=>{const {x,y}=sq(i);ctx.fillStyle=style==='classic'?'rgba(205,210,90,.55)':'rgba(242,194,48,.38)';ctx.fillRect(x,y,S,S)})}
  if(!result&&inCheck(G)){const {x,y}=sq(kingSq(G,G.side));const gr=ctx.createRadialGradient(x+S/2,y+S/2,4,x+S/2,y+S/2,S*.7);gr.addColorStop(0,'rgba(205,11,63,.95)');gr.addColorStop(1,'rgba(205,11,63,0)');ctx.fillStyle=gr;ctx.fillRect(x,y,S,S)}
  if(sel>=0){const {x,y}=sq(sel);ctx.fillStyle=style==='classic'?'rgba(20,85,30,.45)':'rgba(205,11,63,.35)';ctx.fillRect(x,y,S,S)}
  // pieces
  let A=null;const AN=anim;if(anim){anim.t=Math.min(1,anim.t+.14);const a=sq(anim.m.from),b2=sq(anim.m.to),e=1-Math.pow(1-anim.t,3);A={x:a.x+(b2.x-a.x)*e,y:a.y+(b2.y-a.y)*e};if(anim.t>=1)anim=null}
  for(let i=0;i<64;i++){const p=G.b[i];if(p==='.')continue;if(A&&i===AN.m.to)continue;const {x,y}=sq(i);drawPiece(p,x,y)}
  if(A){if(AN.m.cap!=='.'&&AN.t<.7){const t2=AN.m.flag==='ep'?AN.m.to+(AN.m.p==='P'?8:-8):AN.m.to,{x,y}=sq(t2);ctx.globalAlpha=1-AN.t;drawPiece(AN.m.cap,x,y);ctx.globalAlpha=1}drawPiece(AN.m.promo||AN.m.p,A.x,A.y)}
  if(sel>=0)moves.filter(m=>m.from===sel).forEach(m=>{const {x,y}=sq(m.to);if(G.b[m.to]!=='.'||m.flag==='ep'){ctx.strokeStyle=style==='classic'?'rgba(20,85,30,.6)':'rgba(205,11,63,.85)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x+S/2,y+S/2,S/2-4,0,7);ctx.stroke()}else{ctx.fillStyle=style==='classic'?'rgba(20,85,30,.55)':'rgba(205,11,63,.7)';ctx.beginPath();ctx.arc(x+S/2,y+S/2,7,0,7);ctx.fill()}});
  if(promoPick){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(BX,BY,S*8,S*8);ctx.fillStyle='#fff';ctx.font='22px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText('PROMOTE YOUR PAWN',BX+S*4,BY+S*3-8);
    [...'QRBN'].forEach((u,k)=>{const x=BX+S*2+k*S,y=BY+S*3+6;ctx.fillStyle=k%2?pal().dark:pal().light;ctx.fillRect(x,y,S,S);ctx.strokeStyle=RED;ctx.lineWidth=3;ctx.strokeRect(x,y,S,S);drawPiece(G.side==='w'?u:u.toLowerCase(),x,y)})}
  if(result){ctx.save();ctx.beginPath();ctx.arc(BX+S*4,BY+S*4,58,0,7);ctx.fillStyle=RED;ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,BX+S*4-58,BY+S*4-58,116,116);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(BX+S*4,BY+S*4,58,0,7);ctx.stroke()}
  // panel
  const PX=470;ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='34px BPimperial, Impact, sans-serif';ctx.fillText('CRUSADERS CHESS',PX,50);
  ctx.font='19px Anton, Impact, sans-serif';const st=result?result:thinking?'COMPUTER IS THINKING...':(mode==='cpu'?(G.side==='w'?'YOUR MOVE (RED)':'COMPUTER IS THINKING...'):(G.side==='w'?"RED'S MOVE":"BLACK'S MOVE"))+(inCheck(G)?'  ·  CHECK!':'');
  ctx.fillStyle=result||inCheck(G)?'#f2c230':'#fff';ctx.fillText(T(st),PX,86);
  // captured
  const start='rnbqkbnrpppppppp'.split('').concat('RNBQKBNRPPPPPPPP'.split('')),count=p=>G.b.filter(x=>x===p).length,capd=s=>'QRBNP'.split('').map(u=>s==='w'?u.toLowerCase():u).flatMap(p=>{const n=start.filter(x=>x===p).length-count(p);return Array(Math.max(0,n)).fill(p)});
  ctx.font='14px Anton, Impact, sans-serif';ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText(T('RED TOOK:'),PX,112);ctx.fillText('BLACK TOOK:',PX,140);
  capd('w').forEach((p,k)=>drawPiece(p,PX+92+k*15,97,20));capd('b').forEach((p,k)=>drawPiece(p,PX+100+k*15,125,20));
  // moves list
  ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='14px Montserrat, sans-serif';const pairs=[];for(let i=0;i<sans.length;i+=2)pairs.push((i/2+1)+'. '+sans[i]+(sans[i+1]?'  '+sans[i+1]:''));pairs.slice(-3).forEach((l,k)=>ctx.fillText(l,PX,166+k*18));
  BTNS.forEach(b=>{const on=b.id==='new';ctx.fillStyle=on?RED:'#000';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,10);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.font='17px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(b.label(),b.x+b.w/2,b.y+b.h/2+6);ctx.textAlign='left'});
  ctx.fillStyle='rgba(255,255,255,.6)';ctx.font='13px Montserrat, sans-serif';ctx.fillText(mode==='cpu'?'Record vs computer: '+stats.w+' W  ·  '+stats.l+' L  ·  '+stats.d+' D':'Pass the device after each move.',PX,436)}
const BTNS=[{id:'new',x:470,y:212,w:300,h:38,label:()=>'NEW GAME'},{id:'mode',x:470,y:256,w:300,h:34,label:()=>mode==='cpu'?'MODE: VS COMPUTER':'MODE: 2 PLAYERS'},
  {id:'lvl',x:470,y:296,w:300,h:34,label:()=>mode==='cpu'?'LEVEL: '+LEVELS[level]:T('RED MOVES FIRST')},{id:'style',x:470,y:336,w:300,h:34,label:()=>style==='classic'?'STYLE: CLASSIC':'STYLE: CRUSADERS'},{id:'undo',x:470,y:376,w:300,h:34,label:()=>'UNDO MOVE'}];
/* ---------- input ---------- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();const rc=cv.getBoundingClientRect(),x=(e.clientX-rc.left)/rc.width*W,y=(e.clientY-rc.top)/rc.height*H;
  for(const b of BTNS)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){if(b.id==='new'){newGame();snd('click')}else if(b.id==='mode'){mode=mode==='cpu'?'pvp':'cpu';newGame();snd('click')}else if(b.id==='lvl'&&mode==='cpu'){level=(level+1)%3;snd('key')}else if(b.id==='undo')undo();else if(b.id==='style'){style=style==='classic'?'crusaders':'classic';store.set('cvc-chess-style',style);snd('key')}return}
  if(promoPick){for(let k=0;k<4;k++){const bx=BX+S*2+k*S,by=BY+S*3+6;if(x>=bx&&x<bx+S&&y>=by&&y<by+S){const u='QRBN'[k],pr=G.side==='w'?u:u.toLowerCase();const m=promoPick.find(mm=>mm.promo===pr);promoPick=null;play(m);return}}return}
  if(result||thinking||(mode==='cpu'&&G.side==='b'))return;
  const c=Math.floor((x-BX)/S),r=Math.floor((y-BY)/S);if(r<0||r>7||c<0||c>7)return;const i=r*8+c;
  if(sel>=0){const cand=moves.filter(m=>m.from===sel&&m.to===i);if(cand.length){if(cand.length>1&&cand[0].promo){promoPick=cand;return}play(cand[0]);return}}
  if(own(G.b[i],G.side)&&moves.some(m=>m.from===i)){sel=i;snd('key')}else if(own(G.b[i],G.side)){sel=-1;snd('wrong')}else sel=-1});
let raf=0;function loop(){raf=0;if(!active||document.hidden)return;draw();raf=requestAnimationFrame(loop)}
logo.onload=()=>draw();
newGame();draw();
window.ChessGame={show(){active=true;if(!raf)raf=requestAnimationFrame(loop)},pause(){active=false},
  _s:()=>({G,moves,result,sans,thinking,mode,level}),_t:{legal,make,unmake,think,initState,key,san,setFEN:(rows,side,cr,ep)=>{G=initState();G.b=rows.join('').split('');G.side=side;G.cr=cr||{K:0,Q:0,k:0,q:0};G.ep=ep===undefined?-1:ep;G.keys=[key(G)];result='';moves=legal(G)},perft:function perft(g,d){if(d===0)return 1;let n=0;for(const m of legal(g)){const u=make(g,m);n+=perft(g,d-1);unmake(g,u)}return n}}};
})();
