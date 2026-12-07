/* Crusader Clash: an original volleyball fighting game for the Crusaders.
   1 player arcade (beat the team, then the Troll King) or 2 players on one keyboard. */
(()=>{
const cv=document.getElementById('fcv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,PS=2,OW=400,OH=225,GY=200,RED='#cd0b3f';
const off=document.createElement('canvas');off.width=OW;off.height=OH;const q=off.getContext('2d');
const logo=new Image();logo.src='img/logo.jpg';
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
function qp(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function qcirc(cx,cy,r,c){for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)+r*.4));qp(cx-w,cy+y,w*2+1,1,c)}}
function seg(x0,y0,x1,y1,w,c){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++){qp(x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)}}
function shade(hex,f){const n=parseInt(hex.slice(1),16);const r=Math.round((n>>16&255)*f),g=Math.round((n>>8&255)*f),b=Math.round((n&255)*f);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- fighters ---------- */
const CH=[
 {id:'spike',name:'SIR SPIKE',title:'The Crusader Knight',s:1,spd:1.35,jump:6.4,hp:100,style:'knight',pal:{skin:'#e0ac80',top:RED,trim:'#ffffff',shorts:'#8f0a2c',limb:'#c4ccd4',shoe:'#3a2a20'},special:'serve',super:'charge',spName:'POWER SERVE',suName:'CRUSADER CHARGE',stats:[3,3,3]},
 {id:'leo',name:'LEO',title:'The Libero',s:.95,spd:1.75,jump:6.7,hp:92,style:'player',hair:'band',pal:{skin:'#c58d62',hair:'#2a1a10',top:'#f2c230',trim:'#111111',shorts:'#111111',shoe:'#ffffff'},special:'dive',super:'flurry',spName:'DIVING DIG',suName:'PANCAKE FLURRY',stats:[2,5,2]},
 {id:'tank',name:'TANK',title:'The Middle Blocker',s:1.16,spd:1.1,jump:6.1,hp:115,style:'player',hair:'flat',pal:{skin:'#8d5a3b',hair:'#111111',top:RED,trim:'#ffffff',shorts:'#111111',shoe:'#111111'},special:'stuff',super:'monster',spName:'STUFF BLOCK',suName:'MONSTER BLOCK',stats:[5,1,5]},
 {id:'ace',name:'ACE',title:'The Setter',s:1,spd:1.45,jump:6.5,hp:100,style:'player',hair:'spike',pal:{skin:'#f1c7a3',hair:'#c98a2b',top:'#111111',trim:RED,shorts:RED,shoe:'#111111'},special:'lob',super:'backrow',spName:'SKY SET',suName:'BACK-ROW BOMB',stats:[3,4,3]},
 {id:'troll',name:'GRUMBLE',title:'The Troll King',s:1.28,spd:1.05,jump:5.7,hp:150,style:'troll',pal:{skin:'#5c9a34',hair:'#2f5a1a',top:'#6b4a2a',trim:'#f2c230',shorts:'#6b4a2a',shoe:'#2f5a1a'},special:'shock',super:'rage',spName:'CLUB QUAKE',suName:'TROLL RAGE',stats:[5,1,5],boss:true}];
const PLAYABLE=CH.slice(0,4);

/* ---------- poses (angles in degrees: 0 = straight down, 90 = forward, 180 = up) ---------- */
const P={
 idle:{lean:6,aF:[40,95],aB:[25,105],lF:[18,-14],lB:[-14,-12]},
 walk1:{lean:8,aF:[45,90],aB:[20,100],lF:[30,-18],lB:[-26,-8]},
 walk2:{lean:8,aF:[35,95],aB:[30,95],lF:[-10,-30],lB:[12,-30]},
 crouch:{lean:16,aF:[55,85],aB:[35,95],lF:[75,-125],lB:[30,-110]},
 jump:{lean:10,aF:[120,40],aB:[100,50],lF:[70,-110],lB:[20,-80]},
 jab:{lean:12,aF:[92,0],aB:[30,100],lF:[24,-12],lB:[-20,-10]},
 cjab:{lean:20,aF:[90,0],aB:[35,95],lF:[75,-125],lB:[30,-110]},
 spikeUp:{lean:-4,aF:[172,10],aB:[150,20],lF:[14,-10],lB:[-18,-10]},
 spikeDown:{lean:24,aF:[105,8],aB:[20,40],lF:[30,-14],lB:[-22,-8]},
 sweep:{lean:30,aF:[60,40],aB:[10,60],lF:[88,-2],lB:[40,-120]},
 jkick:{lean:-6,aF:[130,30],aB:[100,40],lF:[88,-4],lB:[10,-90]},
 block:{lean:-4,aF:[120,90],aB:[105,100],lF:[16,-12],lB:[-16,-12]},
 cblock:{lean:8,aF:[120,90],aB:[105,100],lF:[75,-125],lB:[30,-110]},
 hit:{lean:-22,aF:[-30,20],aB:[-50,10],lF:[22,-16],lB:[-10,-10]},
 down:{lean:-88,aF:[-120,0],aB:[-100,0],lF:[92,0],lB:[96,0],lie:true},
 win:{lean:-4,aF:[178,0],aB:[20,110],lF:[12,-8],lB:[-12,-8]},
 serve:{lean:14,aF:[100,0],aB:[150,20],lF:[28,-12],lB:[-22,-10]},
 rise:{lean:-6,aF:[176,0],aB:[170,4],lF:[4,-6],lB:[-8,-20]},
 dive:{lean:78,aF:[95,0],aB:[80,0],lF:[-60,0],lB:[-75,-10]},
 charge:{lean:34,aF:[70,30],aB:[50,40],lF:[44,-30],lB:[-40,-10]},
 slam:{lean:30,aF:[95,-10],aB:[80,-10],lF:[40,-60],lB:[-20,-20]}};
const D2R=Math.PI/180;
function skel(f,pose){const s=f.ch.s*(f.ch.style==='troll'?1:1),th=11*s,sh=11*s,to=15*s,ua=8*s,fa=8*s,hr=5*s,fc=f.face;
  const dir=(a,l)=>[Math.sin(a*D2R)*fc*l,Math.cos(a*D2R)*l];
  const leg=(l)=>{const k=dir(l[0],th),ft=dir(l[0]+l[1],sh);return {knee:k,foot:[k[0]+ft[0],k[1]+ft[1]]}};
  const LF=leg(pose.lF),LB=leg(pose.lB);let hipY;
  if(pose.lie)hipY=-3*s;else hipY=-Math.max(LF.foot[1],LB.foot[1],2);
  const hip=[0,hipY],ta=180-pose.lean,tv=dir(ta,to),neck=[hip[0]+tv[0],hip[1]+tv[1]],hv=dir(ta,hr+1),head=[neck[0]+hv[0],neck[1]+hv[1]];
  const shv=dir(ta,to-2),sho=[hip[0]+shv[0],hip[1]+shv[1]];
  const arm=a=>{const e=dir(a[0],ua),h=dir(a[0]+a[1],fa);return {el:[sho[0]+e[0],sho[1]+e[1]],hand:[sho[0]+e[0]+h[0],sho[1]+e[1]+h[1]]}};
  const AF=arm(pose.aF),AB=arm(pose.aB);const add=p=>[p[0]+hip[0],p[1]+hip[1]];
  return {s,hr,hip,neck,head,sho,AF,AB,LF:{knee:add(LF.knee),foot:add(LF.foot)},LB:{knee:add(LB.knee),foot:add(LB.foot)}}}
function drawFighter(f,pose,flash){const k=skel(f,pose),X=f.x,Y=GY+f.y,s=k.s,c=f.ch,pal=c.pal,ox=v=>X+v[0],oy=v=>Y+v[1];
  const lw=Math.max(3,Math.round(4*s)),tw=Math.round(9*s),O='#111111',sk=flash?'#ffffff':pal.skin,top=flash?'#ffffff':pal.top;
  const limbA=c.style==='knight'?pal.limb:sk,limbL=c.style==='knight'?pal.limb:sk;
  const list=[ // [from,to,width,color,back?]
    [k.sho,k.AB.el,lw,c.style==='player'?top:limbA,1],[k.AB.el,k.AB.hand,lw,limbA,1],
    [k.hip,k.LB.knee,lw+1,limbL,1],[k.LB.knee,k.LB.foot,lw,limbL,1],
    [k.hip,k.neck,tw,top,0],
    [k.hip,k.LF.knee,lw+1,limbL,0],[k.LF.knee,k.LF.foot,lw,limbL,0],
    [k.sho,k.AF.el,lw,c.style==='player'?top:limbA,0],[k.AF.el,k.AF.hand,lw,limbA,0]];
  list.forEach(([a,b,w])=>seg(ox(a),oy(a),ox(b),oy(b),w+2,O));qcirc(ox(k.head),oy(k.head),Math.round(k.hr)+1,O);
  const order=[0,1,2,3,4,5,6];order.forEach(i=>{const [a,b,w,col,bk]=list[i];seg(ox(a),oy(a),ox(b),oy(b),w,bk&&!flash?shade(col,.72):col)});
  // shorts, shoes, knee pads, jersey details
  const hx=ox(k.hip),hy=oy(k.hip);qp(hx-tw/2-1,hy-2*s,tw+2,6*s,O);qp(hx-tw/2,hy-2*s+1,tw,5*s-1,flash?'#fff':pal.shorts);
  [k.LB,k.LF].forEach((L,i)=>{qp(ox(L.foot)-3*s,oy(L.foot)-1,6*s,3,i?pal.shoe:shade(pal.shoe,.7));if(c.style==='player')qp(ox(L.knee)-2,oy(L.knee)-2,4,4,i?'#222':'#111')});
  const mx=(ox(k.hip)+ox(k.neck))/2,my=(oy(k.hip)+oy(k.neck))/2;
  if(c.style==='knight'){qp(mx-1,my-5*s,2,10*s,'#fff');qp(mx-4*s,my-2*s,8*s,2,'#fff')}
  else if(c.style==='player'){qp(mx-tw/2,oy(k.neck)+1,tw,2,pal.trim);qp(mx-1,my-2,3,4,pal.trim)}
  else{qp(mx-tw/2,my+2,tw,3,pal.top)}
  for(let i=7;i<9;i++){const [a,b,w,col]=list[i];seg(ox(a),oy(a),ox(b),oy(b),w,col)}
  qp(ox(k.AF.hand)-2,oy(k.AF.hand)-2,4,4,c.style==='knight'?'#7d8791':sk);
  // head
  const hx2=ox(k.head),hy2=oy(k.head),r=Math.round(k.hr),fc=f.face;
  if(c.style==='knight'){qcirc(hx2,hy2,r,flash?'#fff':'#c4ccd4');qp(hx2-r+(fc>0?3:0),hy2-1,r*2-3,2,'#111');qp(hx2-fc*r-1,hy2-r-3,3,4,RED);qp(hx2-fc*(r+3)-1,hy2-r-1,4,3,RED)}
  else{qcirc(hx2,hy2,r,sk);qp(hx2+fc*2-1,hy2-1,2,2,'#111');
    if(c.style==='troll'){qp(hx2-r,hy2-r-3,2,4,'#efe3bf');qp(hx2+r-1,hy2-r-3,2,4,'#efe3bf');qp(hx2-4,hy2-r-4,9,3,pal.trim);for(let i=0;i<3;i++)qp(hx2-4+i*4,hy2-r-6,1,2,pal.trim);qp(hx2+fc*1-1,hy2+2,4,1,'#fff')}
    else{const hc=pal.hair;qp(hx2-r,hy2-r,r*2+1,3,hc);qp(hx2-fc*r-(fc>0?0:1),hy2-r,2,r,hc);
      if(c.hair==='band')qp(hx2-r,hy2-r+2,r*2+1,2,RED);if(c.hair==='flat')qp(hx2-r,hy2-r-2,r*2+1,3,hc);if(c.hair==='spike')for(let i=-r;i<=r;i+=3)qp(hx2+i,hy2-r-2,2,2,hc)}}
  f.handPos=[ox(k.AF.hand),oy(k.AF.hand)];}

/* ---------- moves ---------- */
const MV={
 L:{dur:14,hits:[[3,6,[6,-36,17,8],5,12,8,2.2,'mid']],pose:'jab'},
 H:{dur:26,hits:[[8,12,[2,-48,22,18],11,18,12,3.4,'mid']],pose:[[0,'spikeUp'],[8,'spikeDown']],heavy:1},
 cL:{dur:13,hits:[[3,6,[6,-20,16,8],4,11,7,2,'low']],pose:'cjab',crouch:1},
 cH:{dur:30,hits:[[7,12,[4,-8,26,8],10,20,12,2,'low',1]],pose:'sweep',crouch:1,heavy:1},
 jL:{air:1,hits:[[3,14,[2,-26,16,10],6,14,9,1.5,'air']],pose:'jkick'},
 jH:{air:1,hits:[[5,14,[0,-36,20,16],10,18,11,2,'air']],pose:[[0,'spikeUp'],[5,'spikeDown']],heavy:1},
 serve:{dur:34,proj:{f:10,type:'ball',vx:3.4,vy:0,g:0,dmg:9,lvl:'mid'},pose:'serve',sp:1},
 lob:{dur:34,proj:{f:10,type:'lob',vx:2.3,vy:-4.6,g:.17,dmg:9,lvl:'air'},pose:'serve',sp:1},
 shock:{dur:42,proj:{f:16,type:'wave',vx:2.6,vy:0,g:0,dmg:12,lvl:'low'},pose:[[0,'spikeUp'],[14,'slam']],sp:1},
 dive:{dur:36,vx:[[4,22,4]],hits:[[4,22,[0,-12,20,12],9,20,12,2.5,'low',1]],pose:'dive',low:[4,26],sp:1},
 stuff:{dur:44,air:1,launch:{f:3,vy:-6.6,vx:.6},inv:[1,9],hits:[[3,16,[-2,-64,20,44],12,22,12,2,'mid',1]],pose:'rise',sp:1},
 charge:{dur:46,vx:[[2,28,5]],hits:[[2,28,[0,-44,22,40],6,16,10,2,'mid']],every:7,last:1,pose:'charge',sup:1},
 rage:{dur:46,vx:[[2,28,4.6]],hits:[[2,28,[0,-56,26,52],7,16,10,2,'mid']],every:7,last:1,pose:'charge',sup:1},
 flurry:{dur:52,vx:[[4,40,1]],hits:[[6,40,[4,-40,20,30],4,14,8,1,'mid']],every:5,last:1,pose:[[0,'jab'],[3,'cjab'],[6,'jab'],[9,'spikeDown'],[12,'jab'],[15,'cjab'],[18,'jab'],[21,'spikeDown'],[24,'jab'],[27,'cjab'],[30,'jab'],[33,'spikeDown'],[36,'jab'],[40,'win']],sup:1},
 monster:{air:1,launch:{f:3,vy:-7,vx:1.8},inv:[1,12],hits:[[3,18,[-2,-64,22,48],10,20,12,2,'mid']],landProj:{type:'wave',vx:3.2,dmg:16,lvl:'low',big:1},pose:'rise',sup:1},
 backrow:{air:1,launch:{f:3,vy:-7.6,vx:2.6},inv:[1,10],dive:{f:20,vy:6.5,vx:3.4},hits:[[20,99,[0,-40,26,36],24,26,14,3,'air',1]],pose:[[0,'jump'],[14,'spikeUp'],[20,'spikeDown']],sup:1}};
function poseOf(m,t){if(typeof m.pose==='string')return m.pose;let p=m.pose[0][1];for(const [f,n] of m.pose)if(t>=f)p=n;return p}

/* ---------- game state ---------- */
let active=false,mode='title',vs=false,t=0,mt=0,fighters=[],projs=[],sparks=[],texts=[],freeze=0,superFx=null,round=1,timer=60,timerF=0,stage=0,ladder=[],ladderI=0,diff=.4,shake=0,result=null;
let sel=[0,1],selStep=0,menuI=0;const clashWins=()=>store.get('cvc-clash-champ',0);
function mkF(ch,x,face,isAI){return {ch,x,y:0,vx:0,vy:0,face,hp:ch.hp,maxhp:ch.hp,meter:0,state:'idle',st:0,move:null,mt:0,stun:0,bstun:0,ground:true,crouch:false,wins:0,combo:0,inp:{},prev:{},ai:isAI?{t:0,act:null,hold:0}:null,mhit:-99,lowT:0,landT:0,hasProj:false}}
function startMatch(p1,p2,ai2,stg){fighters=[mkF(CH[p1],120,1,false),mkF(CH[p2],280,-1,ai2)];fighters.forEach(f=>f.opp=null);fighters[0].opp=fighters[1];fighters[1].opp=fighters[0];stage=stg;round=1;startRound()}
function startRound(){projs=[];sparks=[];texts=[];fighters.forEach((f,i)=>{Object.assign(f,{x:i?280:120,y:0,vx:0,vy:0,face:i?-1:1,hp:f.maxhp,state:'idle',st:0,move:null,mt:0,stun:0,bstun:0,ground:true,combo:0,mhit:-99,landT:0});if(round===1)f.meter=0});
  timer=60;timerF=0;mode='intro';mt=0;mus(null);if(round===1)snd('whistle')}
function say(txt,sub,big,dur){texts=[{txt,sub,big,t:dur||80}]}

/* ---------- input ---------- */
const keys={},tapped={};const MAP1={a:'l',A:'l',d:'r',D:'r',w:'u',W:'u',s:'d',S:'d',f:'L',F:'L',g:'H',G:'H',h:'S',H:'S'};
const MAP1x={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',j:'L',J:'L',z:'L',Z:'L',k:'H',K:'H',x:'H',X:'H',l:'S',c:'S',C:'S'};
const MAP2={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',',':'L','.':'H','/':'S','1':'L','2':'H','3':'S'};
const pad={};
function readInput(i){const o={},on=k=>keys[k]||tapped[k];if(i===0){for(const k in MAP1)if(on(k)){o[MAP1[k]]=1;tapped[k]=0}if(!vs)for(const k in MAP1x)if(on(k)){o[MAP1x[k]]=1;tapped[k]=0}for(const k in pad)if(pad[k]||tapped['pad'+k]){o[k]=1;tapped['pad'+k]=0}}
  else for(const k in MAP2)if(on(k)){o[MAP2[k]]=1;tapped[k]=0}return o}

/* ---------- AI ---------- */
function aiInput(f){const o=f.opp,a=f.ai,inp={},dx=o.x-f.x,dist=Math.abs(dx),tw=dx>0?'r':'l',aw=dx>0?'l':'r';a.t++;
  const react=Math.random()<.25+.6*diff;
  const threat=o.move&&!o.move.sp&&dist<52&&o.mt<9;const proj=projs.find(p=>p.owner===o&&Math.sign(f.x-p.x)===Math.sign(p.vx)&&Math.abs(f.x-p.x)<90);
  if(a.hold>0){a.hold--;Object.assign(inp,a.act||{});return inp}
  if(f.stun>0||f.state==='down')return inp;
  if(proj&&react){if(Math.random()<.5){a.act={u:1,[tw]:1};a.hold=8}else{a.act={[aw]:1,d:proj.lvl==='low'?1:0};a.hold=20}return Object.assign(inp,a.act)}
  if(threat&&react&&Math.random()<.35+.45*diff){a.act={[aw]:1,d:o.move.crouch?1:0};a.hold=10;return Object.assign(inp,a.act)}
  if(!o.ground&&dist<60&&o.vy>-2&&react&&Math.random()<.04+.12*diff){if(f.ch.special==='stuff')inp.S=1;else{inp.H=1}return inp}
  if(f.meter>=100&&Math.random()<.02+.03*diff&&(dist<70||f.ch.super==='backrow')){inp.S=1;return inp}
  if(o.stun>0&&dist<40&&f.move&&Math.random()<.3+.5*diff){inp[Math.random()<.5?'H':'S']=1;return inp}
  if(f.move)return inp;
  const r=Math.random();
  if(dist>110){if(['serve','lob','shock'].includes(f.ch.special)&&!f.hasProj&&r<.012+.03*diff)inp.S=1;else if(r<.006)a.act={u:1,[tw]:1},a.hold=6;else inp[tw]=1}
  else if(dist>34){if(r<.008+.01*diff){a.act={u:1,[tw]:1};a.hold=6}else if(f.ch.special==='dive'&&r<.02)inp.S=1;else if(['serve','lob','shock'].includes(f.ch.special)&&!f.hasProj&&r<.008)inp.S=1;else if(r<.03)inp[aw]=1;else inp[tw]=1}
  else{if(r<.04+.08*diff){const c=Math.random();if(c<.35)inp.L=1;else if(c<.55)inp.H=1;else if(c<.7){inp.d=1;inp.L=1}else if(c<.85){inp.d=1;inp.H=1}else inp.S=1}
    else if(r<.1)a.act={[aw]:1},a.hold=12;else if(o.move&&Math.random()<diff*.5){a.act={[aw]:1};a.hold=12}}
  if(!o.ground&&f.ground&&dist<45&&inp.H){a.act={};}
  return inp}

/* ---------- simulation ---------- */
const hurt=f=>{const s=f.ch.s;if(f.state==='down'||f.state==='getup'||f.state==='ko')return null;if(f.move&&f.move.inv&&f.mt>=f.move.inv[0]&&f.mt<=f.move.inv[1])return null;
  let h=50*s;if(f.crouch||(f.move&&f.move.crouch))h=34*s;if(f.move&&f.move.low&&f.mt>=f.move.low[0]&&f.mt<=f.move.low[1])h=14*s;if(!f.ground)h=40*s;
  return {x:f.x-9*s,y:GY+f.y-h,w:18*s,h}};
const ov=(a,b)=>a&&b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function canAct(f){return f.stun<=0&&f.bstun<=0&&!f.move&&f.state!=='down'&&f.state!=='getup'&&f.state!=='ko'&&f.landT<=0}
function doMove(f,name){const m=MV[name];f.move=m;f.mname=name;f.mt=0;f.mhit=-99;f.hits=0;if(m.sup){f.meter=0;superFx={f,t:30,name:f.ch.suName};snd('point')}else if(m.sp)snd('serve');else snd('jump');if(m.sp&&!m.sup)f.spName=f.ch.spName}
function blocking(f,att){if(!(f.ground&&(canAct(f)||f.bstun>0)))return false;const back=f.face>0?f.inp.l:f.inp.r;return !!back}
function applyHit(att,def,h,isProj){const [, , , dmg0,stun,bst,push,lvl,kd]=h;
  const crouchBlk=def.inp.d;let blocked=false;
  if(blocking(def,att)){if(lvl==='low'&&crouchBlk)blocked=true;else if(lvl==='air'&&!crouchBlk)blocked=true;else if(lvl==='mid')blocked=true}
  const dirx=Math.sign(def.x-att.x)||att.face;
  if(blocked){def.bstun=bst;def.vx=dirx*push*.9;const chip=(att.move&&(att.move.sp||att.move.sup))||isProj?(att.move&&att.move.sup?3:1):0;def.hp=Math.max(1,def.hp-chip);att.meter=Math.min(100,att.meter+3);def.meter=Math.min(100,def.meter+4);
    spark(def.x-dirx*8,GY+def.y-30*def.ch.s,'#7fd0ff');snd('bump');freeze=4;return}
  const scale=Math.max(.45,1-.12*def.combo),dmg=Math.max(1,Math.round(dmg0*1.3*scale));def.hp=Math.max(0,def.hp-dmg);def.combo++;att.meter=Math.min(100,att.meter+dmg*.9);def.meter=Math.min(100,def.meter+dmg*.5);
  def.move=null;def.crouch=false;
  if(kd||!def.ground||def.hp<=0){def.state='air_hit';def.ground=false;def.vy=-3.6;def.vx=dirx*2.2;def.stun=999}else{def.stun=stun;def.state='hit';def.vx=dirx*push}
  const big=dmg>=10;spark(def.x-dirx*6,GY+def.y-32*def.ch.s,big?'#ffe066':'#ffffff',big);snd(big?'boom':'hit');freeze=big?8:5;if(big)shake=8;
  if(def.combo>=2)att.comboShow={n:def.combo,t:60}}
function spark(x,y,c,big){for(let i=0;i<(big?12:7);i++){const a=Math.random()*6.283,sp=1+Math.random()*(big?3:2);sparks.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:14+Math.random()*8,c})}}
function stepFighter(f){const o=f.opp,m=f.move,s=f.ch.s;
  f.prevInp=f.inp;f.inp=f.ai?aiInput(f):readInput(fighters.indexOf(f));const pr=k=>f.inp[k]&&!(f.prevInp||{})[k];
  if(f.landT>0)f.landT--;
  // facing
  if(f.ground&&!f.move&&f.stun<=0&&f.state!=='down')f.face=o.x>f.x?1:-1;
  if(f.state==='ko'){f.vy+=.32;f.y=Math.min(0,f.y+f.vy);f.x+=f.vx;f.vx*=.92;if(f.y>=0){f.ground=true;f.vx*=.8}return}
  if(f.state==='down'){f.st++;f.vx*=.85;f.x+=f.vx;if(f.st>44){f.state='getup';f.st=0}return}
  if(f.state==='getup'){f.st++;if(f.st>14){f.state='idle';f.stun=0;f.combo=0}return}
  if(f.state==='air_hit'){f.vy+=.3;f.y+=f.vy;f.x+=f.vx;if(f.y>=0){f.y=0;f.vy=0;f.ground=true;f.vx*=.5;if(f.hp<=0){f.state='ko'}else{f.state='down';f.st=0;f.stun=0;snd('stomp')}}return}
  if(f.stun>0){f.stun--;f.x+=f.vx;f.vx*=.82;if(f.stun<=0){f.state='idle';f.combo=0}return}
  if(f.bstun>0){f.bstun--;f.x+=f.vx;f.vx*=.8;f.state=f.inp.d?'cblock':'block';return}
  if(m){f.mt++;const t2=f.mt;
    if(m.vx)for(const [a,b,v] of m.vx){if(t2>=a&&t2<=b)f.vx=v*f.face;else if(t2===b+1)f.vx=0}
    if(m.launch&&t2===m.launch.f){f.vy=m.launch.vy;f.vx=m.launch.vx*f.face;f.ground=false}
    if(m.dive&&t2===m.dive.f){f.vy=m.dive.vy;f.vx=m.dive.vx*f.face}
    if(m.proj&&t2===m.proj.f){const pj=m.proj,hp=f.handPos||[f.x,GY-36];projs.push({owner:f,x:f.x+f.face*14*s,y:GY+f.y-34*s,vx:pj.vx*f.face,vy:pj.vy,g:pj.g,type:pj.type,dmg:pj.dmg,lvl:pj.lvl,life:240});if(pj.type==='wave')projs[projs.length-1].y=GY-6}
    // hits
    for(const h of m.hits||[]){if(t2<h[0]||t2>h[1])continue;if(m.every?(t2-f.mhit<m.every):f.mhit>=0)continue;
      const [bx,by,bw,bh]=h[2],box={x:f.face>0?f.x+bx*s:f.x-(bx+bw)*s,y:GY+f.y+by*s,w:bw*s,h:bh*s};
      if(ov(box,hurt(o))){f.mhit=t2;f.hits++;const isLast=m.last&&t2+m.every>h[1];const hh=h.slice();if(m.every&&!isLast)hh[8]=0;else if(m.every&&isLast)hh[8]=1;applyHit(f,o,hh,false)}}
    if(!m.air&&t2>=m.dur){f.move=null;f.vx=0}
  }
  // physics
  if(!f.ground){f.vy+=.32;f.y+=f.vy;f.x+=f.vx;if(f.y>=0){f.y=0;f.vy=0;f.ground=true;f.vx=0;if(f.move&&f.move.air){if(f.move.landProj){const lp=f.move.landProj;projs.push({owner:f,x:f.x+f.face*12,y:GY-6,vx:lp.vx*f.face,vy:0,g:0,type:'wave',dmg:lp.dmg,lvl:lp.lvl,life:240,big:1});shake=10;snd('boom')}f.move=null;f.landT=5}else f.landT=2}}
  else if(f.move){f.x+=f.vx}
  if(canAct(f)&&f.ground){
    f.crouch=!!f.inp.d;const fwd=f.face>0?f.inp.r:f.inp.l,back=f.face>0?f.inp.l:f.inp.r;
    if(pr('S')){if(f.meter>=100)doMove(f,f.ch.super);else if(['serve','lob','shock'].includes(f.ch.special)&&projs.some(p=>p.owner===f)){doMove(f,f.crouch?'cL':'L')}else doMove(f,f.ch.special)}
    else if(pr('H'))doMove(f,f.crouch?'cH':'H');
    else if(pr('L'))doMove(f,f.crouch?'cL':'L');
    else if(f.inp.u){f.ground=false;f.vy=-f.ch.jump;f.vx=(fwd?f.ch.spd*1.3:back?-f.ch.spd*1.3:0)*f.face;f.state='jump';snd('jump')}
    else if(f.crouch){f.vx=0;f.state=back&&o.move?'cblock':'crouch'}
    else if(fwd){f.x+=f.ch.spd*f.face;f.state='walk';f.st++}
    else if(back){f.x-=f.ch.spd*.8*f.face;f.state=(o.move||projs.some(p=>p.owner===o))&&Math.abs(o.x-f.x)<120?'block':'walk';f.st++}
    else f.state='idle'}
  else if(!f.ground&&!f.move&&f.stun<=0){if(pr('L'))doMove(f,'jL');else if(pr('H'))doMove(f,'jH')}
  else if(f.move&&f.ground&&f.mhit>0&&(pr('S')||pr('H'))&&!f.move.sp&&!f.move.sup&&f.mt>f.mhit){// cancel a connecting normal into a special or heavy
    if(pr('S'))doMove(f,f.meter>=100?f.ch.super:f.ch.special);else if(f.mname==='L'||f.mname==='cL')doMove(f,f.crouch?'cH':'H')}
}
function stepWorld(){const [a,b]=fighters;
  stepFighter(a);stepFighter(b);
  // push apart and walls
  const minD=(a.ch.s+b.ch.s)*9;if(Math.abs(a.y-b.y)<40){const d=b.x-a.x;if(Math.abs(d)<minD){const p=(minD-Math.abs(d))/2*(d>=0?1:-1);a.x-=p;b.x+=p}}
  fighters.forEach(f=>{f.x=Math.max(14,Math.min(OW-14,f.x))});
  // projectiles
  for(const p of projs){p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.life--;if(p.type==='lob'&&p.y>GY-4)p.dead=true;if(p.x<-20||p.x>OW+20||p.life<=0)p.dead=true;
    const tgt=p.owner.opp,box={x:p.x-5,y:p.y-5,w:10,h:p.type==='wave'?(p.big?14:10):10};if(p.type==='wave'){box.y=GY-box.h}
    if(!p.dead&&ov(box,hurt(tgt))){p.dead=true;applyHit(p.owner,tgt,[0,0,0,p.dmg,20,12,2.4,p.lvl,p.big?1:0],true)}
    for(const p2 of projs)if(p2!==p&&p2.owner!==p.owner&&!p.dead&&!p2.dead&&Math.abs(p.x-p2.x)<9&&Math.abs(p.y-p2.y)<12){p.dead=p2.dead=true;spark(p.x,p.y,'#ffe066');snd('hit')}}
  projs=projs.filter(p=>!p.dead);fighters.forEach(f=>f.hasProj=projs.some(p=>p.owner===f));
  // timer and KO
  if(++timerF>=60){timerF=0;timer--;}
  const ko=fighters.find(f=>f.hp<=0);
  if(ko||timer<=0){const w=ko?ko.opp:(a.hp/a.maxhp>b.hp/b.maxhp?a:b.hp/b.maxhp>a.hp/a.maxhp?b:null);endRound(w,!!ko)}}
function endRound(w,ko){mode='ko';mt=0;result={w,ko};mus(null);snd(ko?'crash':'whistle');say(ko?'K.O.!':'TIME!','',1,90);if(w){w.wins++;if(w.hp===w.maxhp)setTimeout(()=>{},0)}
  fighters.forEach(f=>{if(f!==w&&f.hp<=0&&f.state!=='ko'&&f.state!=='air_hit'){f.state='air_hit';f.vy=-3.5;f.vx=(f.x<w.x?-1:1)*2;f.ground=false}})}

/* ---------- update by mode ---------- */
function update(){t++;mt++;
  sparks.forEach(s=>{s.x+=s.vx;s.y+=s.vy;s.vy+=.1;s.t--});sparks=sparks.filter(s=>s.t>0);texts.forEach(x=>x.t--);texts=texts.filter(x=>x.t>0);if(shake>0)shake--;
  fighters.forEach(f=>{if(f.comboShow&&--f.comboShow.t<=0)f.comboShow=null});
  if(mode==='intro'){if(mt===1)say('ROUND '+round,round===3?'FINAL ROUND':'',1,70);if(mt===75){say('FIGHT!','',1,40);snd('whistle');mus(fighters[1].ch.boss?'boss':'fight')}if(mt>=80)mode='fight';return}
  if(mode==='fight'){if(superFx){if(--superFx.t<=0)superFx=null;return}if(freeze>0){freeze--;return}stepWorld();return}
  if(mode==='ko'){if(mt<50&&mt%3)return;fighters.forEach(f=>{if(f.state==='air_hit'||f.state==='ko'){f.vy+=.3;f.y=Math.min(0,f.y+f.vy);f.x+=f.vx;if(f.y>=0){f.vx*=.8;f.state='ko';f.ground=true}}});
    if(mt===110){const w=result.w;if(w){w.state='win';say(w.ch.name+' WINS!',w.hp===w.maxhp?'PERFECT!':'',0,120);snd(w.ai?'lose':'win')}else say('DRAW','',0,100)}
    if(mt>=220){const m=fighters.find(f=>f.wins>=2);if(m){matchEnd(m)}else{round++;startRound()}}return}
}
function matchEnd(w){mt=0;if(vs){mode='vsEnd';result={w};return}
  if(w===fighters[0]){ladderI++;if(ladderI>=ladder.length){mode='champion';store.set('cvc-clash-champ',clashWins()+1);snd('crowd');mus(null);window.Snd&&Snd.celebrate&&Snd.celebrate('fanfare');return}mode='next'}else mode='lost'}
function startArcade(){ladder=shuffle([0,1,2,3].filter(i=>i!==sel[0])).concat([4]);ladderI=0;nextFight()}
function nextFight(){const oi=ladder[ladderI];diff=oi===4?.85:.32+ladderI*.17;vs=false;const p1w=0;startMatch(sel[0],oi,true,oi===4?3:ladderI%3);fighters[0].wins=0;fighters[1].wins=0}

/* ---------- drawing ---------- */
function bg(){const th=stage;
  if(th===0){q.fillStyle='#1a1418';q.fillRect(0,0,OW,OH);for(let r=0;r<5;r++){qp(0,40+r*16,OW,14,r%2?'#2a2026':'#241b20');for(let x=4+(r%2)*6;x<OW;x+=12){const b=Math.sin(t*.15+x*.3+r)>.6?-1:0,cols=[RED,'#ffffff','#111','#e0ac80','#8d5a3b','#f2c230'];qcirc(x,40+r*16+5+b,3,cols[(x*7+r*3)%6]);qp(x-3,40+r*16+8+b,7,5,cols[(x*3+r)%6])}}
    qp(0,120,OW,24,'#111');qp(100,124,200,16,RED);for(let i=0;i<9;i++)qp(116+i*20,128,10,8,'#ffffff');qp(0,144,OW,56,'#2a2026');qp(60,92,3,108,'#888');qp(337,92,3,108,'#888');qp(63,96,274,2,'#fff');for(let x=63;x<337;x+=6)qp(x,98,1,22,'rgba(255,255,255,.35)');for(let y=100;y<120;y+=6)qp(63,y,274,1,'rgba(255,255,255,.35)');qp(63,120,274,2,'#fff');
    qp(0,GY,OW,OH-GY,'#c98a4b');for(let x=0;x<OW;x+=26)qp(x,GY,1,OH-GY,'#a8723b');qp(0,GY,OW,2,'#e8b070');qp(0,GY+12,OW,1,RED)}
  else if(th===1){const pal=['#05081a','#0a1230','#101c44','#18275a','#22346e'];for(let i=0;i<5;i++)qp(0,i*40,OW,41,pal[i]);qcirc(330,40,12,'#e9eef5');for(let i=0;i<50;i++)if((i*7+t>>5)%4)qp((i*61)%OW,(i*23)%120,1,1,'#fff');
    qp(0,110,OW,90,'#2a2a33');for(let i=0;i<20;i++)qp(i*20,102,12,10,'#2a2a33');for(let y=110;y<200;y+=8){qp(0,y,OW,1,'#1e1e26');for(let x=(y/8)%2?10:0;x<OW;x+=20)qp(x,y,1,8,'#1e1e26')}
    [80,320].forEach(x=>{qp(x-2,130,4,12,'#3a2a20');const fl=(t>>2)%3;qp(x-3,122-fl,6,8,'#ff7a1a');qp(x-1,124-fl,2,4,'#ffe066')});qp(170,120,60,80,'#111');qp(176,126,48,74,RED);qp(198,130,4,60,'#fff');qp(186,150,28,4,'#fff');
    qp(0,GY,OW,OH-GY,'#dfe7ef');qp(0,GY,OW,3,'#ffffff');for(let x=0;x<OW;x+=17)qp(x+(t%17),GY+10+(x%3)*4,3,1,'#bfd3e6')}
  else if(th===2){const pal=['#03050f','#071027','#0c1a3c','#132552','#1c3368'];for(let i=0;i<5;i++)qp(0,i*40,OW,41,pal[i]);for(let i=0;i<14;i++){const x=i*30-5,h=50+(i*37%70);qp(x,170-h,26,h,'#070a16');let s=i*997;for(let y=170-h+4;y<166;y+=6)for(let wx=x+3;wx<x+23;wx+=5){s=(s*9301+49297)%233280;if(s%4===0)qp(wx,y,2,3,'#cfe3ff')}}
    qp(300,108,30,40,'#2c2c36');qp(304,148,4,22,'#2c2c36');qp(322,148,4,22,'#2c2c36');qp(300,112,30,6,RED);qp(0,170,OW,30,'#3a3a44');qp(0,170,OW,2,'#55555f');qp(0,GY,OW,OH-GY,'#4a4a54');qp(0,GY,OW,2,'#6a6a74');for(let x=0;x<OW;x+=40)qp(x,GY,1,OH-GY,'#3a3a44')}
  else{q.fillStyle='#0d0b10';q.fillRect(0,0,OW,OH);for(let y=0;y<GY;y+=10){qp(0,y,OW,1,'#18141c');for(let x=(y/10)%2?12:0;x<OW;x+=24)qp(x,y,1,10,'#18141c')}
    [40,120,280,360].forEach(x=>{qp(x-2,96,4,14,'#3a2a20');const fl=(t>>2)%3;qp(x-3,88-fl,6,9,'#ff7a1a');qp(x-1,90-fl,2,5,'#ffe066')});
    qp(176,70,48,130,'#2a0a14');qp(170,64,60,10,'#3a0a1a');for(let i=0;i<5;i++)qp(172+i*12,56,6,10,'#f2c230');qp(180,120,40,60,'#5a0a22');qp(0,GY,OW,OH-GY,'#2a2026');qp(140,GY,120,OH-GY,'#7a0c30');qp(140,GY,120,2,'#a80d3a')}}
function txt(s,x,y,size,align='left',font='Anton, Impact, sans-serif',col='#fff'){ctx.font=size+'px '+font;ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function poseFor(f){if(f.state==='ko'||f.state==='down')return P.down;if(f.state==='air_hit')return P.hit;if(f.state==='getup')return P.crouch;if(f.stun>0||f.state==='hit')return P.hit;
  if(f.state==='win')return P.win;if(f.move)return P[poseOf(f.move,f.mt)];if(f.bstun>0||f.state==='block'||f.state==='cblock')return f.inp.d?P.cblock:P.block;
  if(!f.ground)return P.jump;if(f.crouch)return P.crouch;if(f.state==='walk')return (Math.floor(f.st/8)%2)?P.walk1:P.walk2;return P.idle}
function drawProj(p){const x=Math.round(p.x),y=Math.round(p.y);
  if(p.type==='wave'){const h=p.big?14:10;for(let i=0;i<5;i++){const hh=h-Math.abs(i-2)*3+((t>>1)%2);qp(x-6+i*3,GY-hh,3,hh,i%2?'#ff7a1a':'#f2c230')}qp(x-7,GY-2,15,2,'#c4200f');return}
  qcirc(x,y,5,'#111');qcirc(x,y,4,'#ffffff');qp(x-4,y,9,1,RED);qp(x,y-4,1,9,RED);qp(x-p.vx*2-1,y-1,3,3,'rgba(255,255,255,.5)')}
function hud(){const [a,b]=fighters;const bar=(f,x,dirR)=>{const w=300,fr=Math.max(0,f.hp/f.maxhp);ctx.fillStyle='#000';ctx.fillRect(x-2,14,w+4,22);ctx.fillStyle='#444';ctx.fillRect(x,16,w,18);ctx.fillStyle=fr>.3?'#f2c230':RED;const fw=w*fr;ctx.fillRect(dirR?x+w-fw:x,16,fw,18);
    txt(f.ch.name,dirR?x+w:x,56,18,dirR?'right':'left');for(let i=0;i<2;i++){ctx.fillStyle=i<f.wins?'#fff':'#333';ctx.beginPath();ctx.arc(dirR?x+w-130-i*18:x+130+i*18,50,6,0,7);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.stroke()}
    const mw=160,mf=f.meter/100;ctx.fillStyle='#000';ctx.fillRect(dirR?W-24-mw-2:22,H-30,mw+4,14);ctx.fillStyle=mf>=1?((t>>3)%2?RED:'#f2c230'):'#7fd0ff';ctx.fillRect(dirR?W-24-mw*mf:24,H-28,mw*mf,10);
    txt(mf>=1?'SUPER READY!':'SUPER',dirR?W-24-mw-10:24+mw+10,H-17,16,dirR?'right':'left');if(f.comboShow&&f.comboShow.n>=2)txt(f.comboShow.n+' HITS!',dirR?W-40:40,120,26,dirR?'right':'left','Anton, Impact, sans-serif','#f2c230')};
  bar(a,30,false);bar(b,W-330,true);ctx.fillStyle='#000';ctx.fillRect(W/2-34,10,68,48);txt(String(Math.max(0,timer)),W/2,50,36,'center');
  if(!vs&&mode!=='title')txt('FIGHT '+(ladderI+1)+' OF '+ladder.length,W/2,78,14,'center')}
function fighterPreview(ch,x,flash,y=-55){const f={ch,x,y,face:1};drawFighter(f,P.idle,flash)}
function btn(r,label,on){ctx.fillStyle=on?RED:'#000';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.font='22px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+8)}
const B1={x:W/2-160,y:250,w:320,h:52},B2={x:W/2-160,y:314,w:320,h:52};
function badge(cx,cy,r){ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=RED;ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,cx-r,cy-r,r*2,r*2);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke()}
const SLOT=i=>({x:W/2-300+i*150,y:110,w:140,h:200});
function render(){
  if(mode==='title'||mode==='select'||mode==='champion'){stage=0;bg();q.fillStyle='rgba(0,0,0,.5)';q.fillRect(0,0,OW,OH);
    if(mode==='select'){PLAYABLE.forEach((c,i)=>{const sx=(W/2-300+i*150+70)/PS;fighterPreview(c,sx,false)})}
    if(mode==='champion'){const ch=CH[sel[0]];const f={ch,x:OW/2,y:-2,face:1};drawFighter(f,P.win,false)}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H)}
  else{bg();projs.forEach(drawProj);
    const order=fighters.slice().sort((a,b)=>(a.move?1:0)-(b.move?1:0));
    order.forEach(f=>{const fl=superFx&&superFx.f===f&&(t>>1)%2;drawFighter(f,poseFor(f),fl||(f.stun>0&&freeze>0&&(t>>1)%2))});
    sparks.forEach(s=>qp(s.x,s.y,2,2,s.c));
    if(window._fbox)fighters.forEach(f=>{const h=hurt(f);if(h){q.strokeStyle='#0f0';q.strokeRect(h.x,h.y,h.w,h.h)}});
    ctx.save();if(shake>0)ctx.translate(Math.random()*8-4,Math.random()*8-4);ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H);ctx.restore();
    if(superFx){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);txt(superFx.name+'!',W/2,200,40,'center','BPimperial, Impact, sans-serif','#f2c230')}
    hud()}
  texts.forEach(x=>{ctx.globalAlpha=Math.min(1,x.t/15);txt(x.txt,W/2,x.big?210:190,x.big?64:44,'center','BPimperial, Impact, sans-serif');if(x.sub)txt(x.sub,W/2,x.big?250:230,24,'center','Anton, Impact, sans-serif','#f2c230');ctx.globalAlpha=1});
  if(mode==='title'){badge(W/2,80,52);txt('CRUSADER CLASH',W/2,186,56,'center','BPimperial, Impact, sans-serif');txt('Volleyball moves. Crusader heart. Champions: '+clashWins(),W/2,222,18,'center');btn(B1,'1 PLAYER  ·  ARCADE',menuI===0);btn(B2,'2 PLAYERS  ·  VERSUS',menuI===1);
    txt('Move: arrows or WASD   ·   Bump: J or F   ·   Spike: K or G   ·   Serve (special): L or H',W/2,400,15,'center');txt('2 players: P1 = WASD + F G H,  P2 = arrows + ,  .  /',W/2,424,15,'center')}
  if(mode==='select'){txt(vs&&selStep===1?'PLAYER 2: PICK YOUR FIGHTER':'PICK YOUR FIGHTER',W/2,50,34,'center','BPimperial, Impact, sans-serif');
    PLAYABLE.forEach((c,i)=>{const r=SLOT(i),on=sel[selStep]===i;ctx.strokeStyle=on?(selStep?'#7fd0ff':RED):'rgba(255,255,255,.3)';ctx.lineWidth=on?5:2;ctx.strokeRect(r.x,r.y-20,r.w,r.h);txt(c.name,r.x+r.w/2,r.y+r.h+8,18,'center');txt(c.title,r.x+r.w/2,r.y+r.h+28,13,'center');
      if(vs&&selStep===1&&sel[0]===i)txt('P1',r.x+12,r.y,16,'left','Anton, Impact, sans-serif',RED)});
    const c=PLAYABLE[sel[selStep]];['POWER','SPEED','TOUGH'].forEach((n,i)=>{txt(n,W/2-90,380+i*20,14,'right');for(let k=0;k<5;k++){ctx.fillStyle=k<c.stats[i]?RED:'#333';ctx.fillRect(W/2-80+k*24,369+i*20,20,10)}});
    txt('Special: '+c.spName+'   ·   Super: '+c.suName,W/2,440,15,'center');txt('◀ ▶ to choose, attack button or tap to pick',W/2,92,14,'center')}
  if(mode==='next'||mode==='lost'||mode==='vsEnd'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);
    if(mode==='next'){const nx=CH[ladder[ladderI]];txt('NEXT CHALLENGER',W/2,170,40,'center','BPimperial, Impact, sans-serif');txt(nx.name+'  ·  '+nx.title,W/2,212,26,'center','Anton, Impact, sans-serif',nx.boss?'#7fe07f':'#f2c230');if(nx.boss)txt('The Troll King wants the Crusaders gym. Defend it!',W/2,242,18,'center');btn(B1,'FIGHT!',true)}
    else if(mode==='lost'){txt('DEFEATED!',W/2,170,48,'center','BPimperial, Impact, sans-serif');txt('Crusaders never quit.',W/2,210,22,'center');btn(B1,'TRY AGAIN',true);btn(B2,'MAIN MENU',false)}
    else{txt((result.w===fighters[0]?'PLAYER 1':'PLAYER 2')+' WINS THE MATCH!',W/2,170,40,'center','BPimperial, Impact, sans-serif');btn(B1,'REMATCH',true);btn(B2,'MAIN MENU',false)}}
  if(mode==='champion'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);badge(W/2,70,46);txt('CRUSADER CLASH CHAMPION!',W/2,150,40,'center','BPimperial, Impact, sans-serif');txt(CH[sel[0]].name+' saved the Crusaders gym from the Troll King!',W/2,184,20,'center','Anton, Impact, sans-serif','#f2c230');btn(B2,'MAIN MENU',true)}
  if(mode==='paused'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,210,50,'center','BPimperial, Impact, sans-serif');txt('Tap or press Enter to keep fighting',W/2,250,20,'center')}
}
/* ---------- menus and input ---------- */
let prevMode=null;
function choose(i){if(mode==='title'){menuI=i;vs=i===1;selStep=0;sel=[0,1];mode='select';snd('click');return}}
function confirmSel(){snd('point');if(vs&&selStep===0){selStep=1;if(sel[1]===sel[0])sel[1]=(sel[0]+1)%4;return}if(vs){startMatch(sel[0],sel[1],false,Math.floor(Math.random()*3))}else startArcade()}
function menuKey(k){if(mode==='title'){if(k==='l'||k==='r'||k==='u'||k==='d'){menuI=1-menuI;snd('key')}else if(k==='ok')choose(menuI)}
  else if(mode==='select'){if(k==='l'){sel[selStep]=(sel[selStep]+3)%4;snd('key')}else if(k==='r'){sel[selStep]=(sel[selStep]+1)%4;snd('key')}else if(k==='ok')confirmSel();else if(k==='back'){mode='title'}}
  else if(mode==='next'&&k==='ok')nextFight();
  else if(mode==='lost'){if(k==='ok')nextFight();else if(k==='back')mode='title'}
  else if(mode==='vsEnd'){if(k==='ok')startMatch(sel[0],sel[1],false,Math.floor(Math.random()*3));else if(k==='back')mode='title'}
  else if(mode==='champion'&&k==='ok'){mode='title';mus(null)}
  else if(mode==='paused'&&k==='ok'){mode=prevMode;if(mode==='fight')mus(fighters[1].ch.boss?'boss':'fight')}}
const MENUK={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'u',w:'u',W:'u',ArrowDown:'d',s:'d',S:'d',Enter:'ok',' ':'ok',f:'ok',F:'ok',j:'ok',J:'ok',z:'ok',Z:'ok',Escape:'back'};
const GAMEKEYS=new Set([...Object.keys(MAP1),...Object.keys(MAP1x),...Object.keys(MAP2),' ']);
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  const inFight=mode==='fight'||mode==='intro'||mode==='ko';
  if(inFight){if(GAMEKEYS.has(e.key)){keys[e.key]=true;if(!e.repeat)tapped[e.key]=1;e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur()}if((e.key==='Enter'||e.key==='p'||e.key==='P')&&mode==='fight'){prevMode=mode;mode='paused';mus(null)}return}
  const k=MENUK[e.key]||(e.key===','||e.key==='.'||e.key==='1'?'ok':null);if(k){e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(!e.repeat)menuKey(k)}});
window.addEventListener('keyup',e=>{keys[e.key]=false});window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in pad)pad[k]=false});
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,inR=b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h;
  if(mode==='title'){if(inR(B1))choose(0);else if(inR(B2))choose(1)}
  else if(mode==='select'){for(let i=0;i<4;i++){const s=SLOT(i);if(x>s.x&&x<s.x+s.w&&y>s.y-20&&y<s.y+s.h){if(sel[selStep]===i)confirmSel();else{sel[selStep]=i;snd('key')}}}}
  else if(mode==='next'||mode==='lost'||mode==='vsEnd'){if(inR(B1))menuKey('ok');else if(inR(B2))menuKey('back')}
  else if(mode==='champion'){if(inR(B2))menuKey('ok')}
  else if(mode==='paused')menuKey('ok')});
document.querySelectorAll('#fpad [data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}pad[k]=1;tapped['pad'+k]=1;b.classList.add('on');
    if(mode!=='fight'&&mode!=='intro'&&mode!=='ko'){const mk={l:'l',r:'r',u:'u',d:'d',L:'ok',H:'ok',S:'ok'}[k];if(mk)menuKey(mk)}});
  const up=()=>{pad[k]=0;b.classList.remove('on')};['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,up));b.addEventListener('contextmenu',e=>e.preventDefault())});
/* ---------- loop ---------- */
let raf=0,last=0,acc=0;
function frame(ts){raf=0;if(!active||document.hidden){if(mode==='fight'){prevMode='fight';mode='paused';mus(null)}render();return}
  let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=0;if(dt>.1)dt=.1;acc+=dt;while(acc>=1/60){update();acc-=1/60}render();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active){last=performance.now();acc=0;raf=requestAnimationFrame(frame)}}
logo.onload=()=>{if(!active)return;render()};
window.FightGame={show(){active=true;render();loop()},pause(){active=false;for(const k in keys)keys[k]=false;if(mode==='fight'){prevMode='fight';mode='paused';mus(null)}render()},
  _s:()=>({mode,fighters,projs,timer,round,ladderI,ladder,sel}),_t:{startMatch,setDiff:d=>{diff=d},setVs:v=>{vs=v},ladderSet:l=>{ladder=l;ladderI=0}}};
})();
