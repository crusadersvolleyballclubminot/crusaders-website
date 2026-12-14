/* Crusader Clash: an original volleyball fighting game for the Crusaders.
   Story mode (6 fights, three difficulties), 2-player versus, and a training room. */
(()=>{
const cv=document.getElementById('fcv');if(!cv)return;const ctx=cv.getContext('2d');
const W=800,H=450,PS=2,OW=400,OH=225,GY=200,RED='#cd0b3f',GOLD='#f2c230';
const off=document.createElement('canvas');off.width=OW;off.height=OH;const q=off.getContext('2d');
const logo=new Image();logo.src='img/logo.jpg';
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),mus=n=>window.Snd&&Snd.music(n);
const TOUCH=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
function qp(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function qcirc(cx,cy,r,c){for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)+r*.4));qp(cx-w,cy+y,w*2+1,1,c)}}
function seg(x0,y0,x1,y1,w,c){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++){qp(x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)}}
function shade(hex,f){const n=parseInt(hex.slice(1),16);const r=Math.min(255,Math.round((n>>16&255)*f)),g=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- fighters ---------- */
const CH=[
 {id:'spike',name:'SIR SPIKE',title:'The Crusader Knight',s:1,spd:1.35,jump:6.4,hp:100,style:'knight',pal:{skin:'#e0ac80',top:RED,trim:'#ffffff',shorts:'#8f0a2c',limb:'#c4ccd4',shoe:'#3a2a20'},special:'serve',super:'charge',spName:'POWER SERVE',suName:'CRUSADER CHARGE',stats:[3,3,3],rival:'train',
  fog:'Why do I always have to carry this whole team?',clear:'My helmet is clear again. Let’s go get him together.',
  wins:['A Crusader never quits on a teammate.','Shake it off. We need you.','Next point. Always the next point.'],
  ending:'The fog lifts. Sir Spike gathers everyone at center court. “No more blaming. We fix it together.” The Crusaders banner rises over the gym once more.'},
 {id:'leo',name:'LEO',title:'The Libero',s:.95,spd:1.75,jump:6.7,hp:92,style:'player',hair:'band',pal:{skin:'#c58d62',hair:'#2a1a10',top:GOLD,trim:'#111111',shorts:'#111111',shoe:'#ffffff'},special:'dive',super:'flurry',spName:'DIVING DIG',suName:'PANCAKE FLURRY',stats:[2,5,2],rival:'blaze',
  fog:'Nobody passes as good as me. Nobody!',clear:'Sorry. I’ll own my passes from now on.',
  wins:['Nothing hits the floor on my watch.','Too slow! Way too slow.','Dig it, love it.'],
  ending:'Leo dives one last time and the fog scatters like dust. From now on every ball that hits the floor is his to own, and he likes it that way.'},
 {id:'tank',name:'TANK',title:'The Middle Blocker',s:1.16,spd:1.1,jump:6.1,hp:115,style:'player',hair:'flat',pal:{skin:'#8d5a3b',hair:'#111111',top:RED,trim:'#ffffff',shorts:'#111111',shoe:'#111111'},special:'stuff',super:'monster',spName:'STUFF BLOCK',suName:'MONSTER BLOCK',stats:[5,1,5],rival:'train',
  fog:'The setter never gives me the ball. Not fair!',clear:'My bad. I’ll be ready for whatever set comes.',
  wins:['Not in my house.','The net is closed.','Get that weak stuff outta here!'],
  ending:'Tank stuffs Grumble at the net so hard the fog blows right out the gym doors. The middle is closed. Forever.'},
 {id:'ace',name:'ACE',title:'The Setter',s:1,spd:1.45,jump:6.5,hp:100,style:'player',hair:'spike',pal:{skin:'#f1c7a3',hair:'#c98a2b',top:'#111111',trim:RED,shorts:RED,shoe:'#111111'},special:'lob',super:'backrow',spName:'SKY SET',suName:'BACK-ROW BOMB',stats:[3,4,3],rival:'griedl',
  fog:'Every bad set is the hitter’s fault. Every one.',clear:'You’re right. We win and lose together.',
  wins:['I saw that coming three moves ago.','Perfect set, perfect finish.','Run the play. Win the point.'],
  ending:'Ace calls the last play and the whole team runs it perfectly. A setter is only as good as the team, and this team is very good.'},
 {id:'train',name:'TRAIN',title:'The Quick Middle',s:1.12,spd:1.5,jump:6.6,hp:108,style:'player',hair:'buzz',pal:{skin:'#6e4630',hair:'#111111',top:'#ffffff',trim:RED,shorts:'#111111',shoe:RED},special:'slide',super:'steam',spName:'SLIDE ATTACK',suName:'FULL STEAM AHEAD',stats:[4,4,3],rival:'tank',
  fog:'Practice is pointless. I’m already good enough.',clear:'Okay. Extra reps after this. I’m in.',
  wins:['Choo choo! All aboard!','You can’t stop the Train.','First one in the gym. Last one out.'],
  ending:'Full steam! Train blows the fog clean out of Minot. He’s first in the gym and last out every day after that.'},
 {id:'blaze',name:'BLAZE',title:'The Outside Hitter',s:1.04,spd:1.45,jump:6.9,hp:95,style:'player',hair:'mohawk',pal:{skin:'#f1c7a3',hair:'#e0531a',top:RED,trim:GOLD,shorts:'#111111',shoe:'#ffffff'},special:'fire',super:'inferno',spName:'FIRE SPIKE',suName:'BLAZING BARRAGE',stats:[5,3,2],rival:'leo',
  fog:'If coach doesn’t play me every point, I quit.',clear:'I’ll earn my spot. Every single point.',
  wins:['Too hot to handle!','Heat check: passed.','Set me. Every time.'],
  ending:'Blaze’s last spike lights up the gym and burns the fog away. He finally gets it: the spot is earned, one point at a time.'},
 {id:'griedl',name:'GRIEDL',title:'The Coach',s:1,spd:1.4,jump:6.3,hp:105,style:'coach',hair:'pony',pal:{skin:'#e8b58f',hair:'#7a4a22',top:'#111111',trim:RED,shorts:'#111111',limb:'#111111',shoe:'#ffffff'},special:'whistle',super:'drill',spName:'WHISTLE BLAST',suName:'BALL CART DRILL',stats:[3,3,4],rival:'spike',
  fog:'Why even try? This team will never be ready.',clear:'Good. That’s the Crusader I coached. Now finish this.',
  wins:['Again. Til it’s right.','That’s why we drill it.','Hustle wins. Every time.'],
  ending:'Coach Griedl blows the whistle. “Line up. Again, til it’s right.” Nobody grumbles. They just line up. That’s how champions are made.'},
 {id:'sneer',name:'SNEER',title:'The Bandit',s:1.06,spd:1.6,jump:6.6,hp:120,style:'bandit',pal:{skin:'#c9a27a',top:'#3b3b46',trim:'#c0392b',shorts:'#2a2a32',limb:'#2a2a32',shoe:'#111111'},special:'tomato',super:'sneak',spName:'TOMATO TOSS',suName:'SNEAK ATTACK',stats:[4,4,2],rival:'spike',boss:1,
  fog:'Boooo! You’ll never make it, kid. Give up now!',clear:'Ugh... fine. I’m outta here.',
  wins:['Boooo! Ha ha!','Too easy. Booooo!','Nobody cheers for you!'],
  ending:'Sneer looks at the cheering crowd... and for the first time, he cheers too. Maybe being a fan is better than being a bandit.'},
 {id:'troll',name:'GRUMBLE',title:'The Troll King',s:1.28,spd:1.05,jump:5.7,hp:150,style:'troll',pal:{skin:'#5c9a34',hair:'#2f5a1a',top:'#6b4a2a',trim:GOLD,shorts:'#6b4a2a',shoe:'#2f5a1a'},special:'shock',super:'rage',spName:'CLUB QUAKE',suName:'TROLL RAGE',stats:[5,1,5],rival:'spike',boss:2,
  fog:'My fog is everywhere! Soon EVERY team will be grumbling!',clear:'Nooo! My beautiful fog... it’s clearing!',
  wins:['Grumble grumble. I win.','Hmph. Nobody beats the king.','Go cry about it. I would.'],
  ending:'Grumble beat everyone... but nobody cheers for a grumbler. He sits alone in his throne room and wonders what it would feel like to be on a team.'}];
const IDX=Object.fromEntries(CH.map((c,i)=>[c.id,i])),SNEER=7,TROLL=8;
const PROJ_SP=new Set(['serve','lob','shock','fire','whistle','tomato']),DASH_SP=new Set(['dive','slide']),RANGED_SUP=new Set(['backrow','drill','sneak','inferno']);
function costumePal(ch,c){const p=ch.pal;if(c===1)return Object.assign({},p,{top:p.top==='#1f3c88'?'#ffffff':'#1f3c88',trim:'#ffffff',shorts:'#14275e',hair:p.hair},ch.style==='knight'?{limb:'#9aa6b2'}:{},ch.style==='coach'||ch.style==='bandit'?{limb:'#14275e'}:{});
  if(c===2)return Object.assign({},p,{top:GOLD,trim:'#111111',shorts:'#b8860b'},ch.style==='knight'?{limb:'#e8c24a'}:{},ch.style==='coach'||ch.style==='bandit'?{limb:'#b8860b'}:{});return p}
const COSTUME=['HOME','AWAY','GOLD'];

/* ---------- save ---------- */
const S=Object.assign({champ:{},gold:{},un:{},diff:1,wins:0},store.get('cvc-clash-v2',{}));
const oldChamps=store.get('cvc-clash-champ',0);
const save=()=>store.set('cvc-clash-v2',S);
const champions=()=>S.wins+oldChamps;
const unlocked=i=>i<SNEER||(i===SNEER&&S.un.sneer)||(i===TROLL&&S.un.grumble);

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
 slam:{lean:30,aF:[95,-10],aB:[80,-10],lF:[40,-60],lB:[-20,-20]},
 whistle:{lean:4,aF:[60,110],aB:[25,105],lF:[18,-14],lB:[-14,-12]},
 ready:{lean:10,aF:[70,60],aB:[50,70],lF:[30,-30],lB:[-20,-26]}};
const D2R=Math.PI/180;
function skel(f,pose){const s=f.ch.s,th=11*s,sh=11*s,to=15*s,ua=8*s,fa=8*s,hr=5*s,fc=f.face;
  const dir=(a,l)=>[Math.sin(a*D2R)*fc*l,Math.cos(a*D2R)*l];
  const leg=(l)=>{const k=dir(l[0],th),ft=dir(l[0]+l[1],sh);return {knee:k,foot:[k[0]+ft[0],k[1]+ft[1]]}};
  const LF=leg(pose.lF),LB=leg(pose.lB);let hipY;
  if(pose.lie)hipY=-3*s;else hipY=-Math.max(LF.foot[1],LB.foot[1],2);
  const hip=[0,hipY],ta=180-pose.lean,tv=dir(ta,to),neck=[hip[0]+tv[0],hip[1]+tv[1]],hv=dir(ta,hr+1),head=[neck[0]+hv[0],neck[1]+hv[1]];
  const shv=dir(ta,to-2),sho=[hip[0]+shv[0],hip[1]+shv[1]];
  const arm=a=>{const e=dir(a[0],ua),h=dir(a[0]+a[1],fa);return {el:[sho[0]+e[0],sho[1]+e[1]],hand:[sho[0]+e[0]+h[0],sho[1]+e[1]+h[1]]}};
  const AF=arm(pose.aF),AB=arm(pose.aB);const add=p=>[p[0]+hip[0],p[1]+hip[1]];
  return {s,hr,hip,neck,head,sho,AF,AB,LF:{knee:add(LF.knee),foot:add(LF.foot)},LB:{knee:add(LB.knee),foot:add(LB.foot)}}}
function drawFighter(f,pose,flash){const k=skel(f,pose),X=f.x,Y=GY+f.y,s=k.s,c=f.ch,pal=f.pal||c.pal,st=c.style,ox=v=>X+v[0],oy=v=>Y+v[1];
  const lw=Math.max(3,Math.round(4*s)),tw=Math.round(9*s),O='#111111',W1='#ffffff',sk=flash?W1:pal.skin,top=flash?W1:pal.top;
  const suit=st==='coach'||st==='bandit';
  const legC=flash?W1:(st==='knight'||suit)?pal.limb:sk,armL=st==='knight'?(flash?W1:pal.limb):sk;
  const upA=(st==='player'||suit)?top:armL,foA=suit?top:armL;
  const list=[[k.sho,k.AB.el,lw,upA,1],[k.AB.el,k.AB.hand,lw,foA,1],[k.hip,k.LB.knee,lw+1,legC,1],[k.LB.knee,k.LB.foot,lw,legC,1],[k.hip,k.neck,tw,top,0],
    [k.hip,k.LF.knee,lw+1,legC,0],[k.LF.knee,k.LF.foot,lw,legC,0],[k.sho,k.AF.el,lw,upA,0],[k.AF.el,k.AF.hand,lw,foA,0]];
  list.forEach(([a,b,w])=>seg(ox(a),oy(a),ox(b),oy(b),w+2,O));qcirc(ox(k.head),oy(k.head),Math.round(k.hr)+1,O);
  for(let i=0;i<7;i++){const [a,b,w,col,bk]=list[i];seg(ox(a),oy(a),ox(b),oy(b),w,bk&&!flash?shade(col,.72):col)}
  const hx=ox(k.hip),hy=oy(k.hip);qp(hx-tw/2-1,hy-2*s,tw+2,6*s,O);qp(hx-tw/2,hy-2*s+1,tw,5*s-1,flash?W1:pal.shorts);
  [k.LB,k.LF].forEach((L,i)=>{qp(ox(L.foot)-3*s,oy(L.foot)-1,6*s,3,i?pal.shoe:shade(pal.shoe,.7));if(st==='player')qp(ox(L.knee)-2,oy(L.knee)-2,4,4,i?'#222':'#111')});
  const mx=(ox(k.hip)+ox(k.neck))/2,my=(oy(k.hip)+oy(k.neck))/2,fc=f.face;
  if(st==='knight'){qp(mx-1,my-5*s,2,10*s,W1);qp(mx-4*s,my-2*s,8*s,2,W1)}
  else if(st==='player'){qp(mx-tw/2,oy(k.neck)+1,tw,2,pal.trim);qp(mx-1,my-2,3,4,pal.trim)}
  else if(st==='coach'){qp(mx-tw/2,my-6*s,2,12*s,pal.trim);qp(mx+tw/2-2,my-6*s,2,12*s,pal.trim);qp(mx+fc*2-1,my-5*s,1,6*s,'#888');qp(mx+fc*2-1,my+1,3,2,'#c4ccd4')}
  else if(st==='bandit'){qp(mx-tw/2,oy(k.neck)+1,tw,3,pal.trim);qp(mx-fc*tw/2-1,oy(k.neck)+3,3,6,pal.trim)}
  else{qp(mx-tw/2,my+2,tw,3,pal.top)}
  for(let i=7;i<9;i++){const [a,b,w,col]=list[i];seg(ox(a),oy(a),ox(b),oy(b),w,col)}
  qp(ox(k.AF.hand)-2,oy(k.AF.hand)-2,4,4,st==='knight'?'#7d8791':st==='bandit'?'#222':sk);
  const hx2=ox(k.head),hy2=oy(k.head),r=Math.round(k.hr);
  if(st==='knight'){qcirc(hx2,hy2,r,flash?W1:(pal.limb==='#c4ccd4'?'#c4ccd4':pal.limb));qp(hx2-r+(fc>0?3:0),hy2-1,r*2-3,2,'#111');qp(hx2-fc*r-1,hy2-r-3,3,4,pal.top===GOLD?'#111':RED);qp(hx2-fc*(r+3)-1,hy2-r-1,4,3,pal.top===GOLD?'#111':RED)}
  else if(st==='bandit'){qcirc(hx2,hy2,r+1,flash?W1:shade(pal.top,.85));qcirc(hx2+fc,hy2+1,r-2,sk);qp(hx2-r+1,hy2-2,r*2-1,3,'#111');qp(hx2+fc*2-1,hy2-1,2,1,'#fff');qp(hx2+fc*1-1,hy2+2,3,1,'#5a2a1a')}
  else{qcirc(hx2,hy2,r,sk);qp(hx2+fc*2-1,hy2-1,2,2,'#111');
    if(st==='troll'){qp(hx2-r,hy2-r-3,2,4,'#efe3bf');qp(hx2+r-1,hy2-r-3,2,4,'#efe3bf');qp(hx2-4,hy2-r-4,9,3,pal.trim);for(let i=0;i<3;i++)qp(hx2-4+i*4,hy2-r-6,1,2,pal.trim);qp(hx2+fc*1-1,hy2+2,4,1,'#fff')}
    else{const hc=pal.hair;
      if(c.hair==='mohawk'){qp(hx2-2,hy2-r-4,5,6,hc);qp(hx2-fc*3-1,hy2-r-2,3,4,hc)}
      else{qp(hx2-r,hy2-r,r*2+1,c.hair==='buzz'?2:3,hc);qp(hx2-fc*r-(fc>0?0:1),hy2-r,2,c.hair==='buzz'?r-1:r,hc)}
      if(c.hair==='band')qp(hx2-r,hy2-r+2,r*2+1,2,RED);if(c.hair==='flat')qp(hx2-r,hy2-r-2,r*2+1,3,hc);if(c.hair==='spike')for(let i=-r;i<=r;i+=3)qp(hx2+i,hy2-r-2,2,2,hc);
      if(c.hair==='pony'){qp(hx2-fc*(r+2)-1,hy2-r+2,3,8,hc);qp(hx2-fc*(r+1)-1,hy2-r+1,3,2,RED)}}}
  f.handPos=[ox(k.AF.hand),oy(k.AF.hand)];}

/* ---------- moves ----------
   hit = [from,to,[x,y,w,h],damage,stun,blockstun,push,level,knockdown] */
const MV={
 L:{dur:14,hits:[[3,6,[6,-36,17,8],5,17,8,1.6,'mid']],pose:'jab'},
 H:{dur:26,hits:[[8,12,[2,-48,22,18],11,18,12,3.4,'mid']],pose:[[0,'spikeUp'],[8,'spikeDown']],heavy:1},
 cL:{dur:13,hits:[[3,6,[6,-20,16,8],4,16,7,1.6,'low']],pose:'cjab',crouch:1},
 cH:{dur:30,hits:[[7,12,[4,-8,26,8],10,20,12,2,'low',1]],pose:'sweep',crouch:1,heavy:1},
 jL:{air:1,hits:[[3,16,[2,-28,18,14],6,14,9,1.5,'air']],pose:'jkick'},
 jH:{air:1,hits:[[4,18,[0,-38,22,26],10,18,11,2,'air']],pose:[[0,'spikeUp'],[5,'spikeDown']],heavy:1},
 serve:{dur:34,proj:{f:10,type:'ball',vx:3.4,vy:0,g:0,dmg:9,lvl:'mid'},pose:'serve',sp:1},
 lob:{dur:34,proj:{f:10,type:'lob',vx:2.3,vy:-4.6,g:.17,dmg:9,lvl:'air'},pose:'serve',sp:1},
 shock:{dur:42,proj:{f:16,type:'wave',vx:2.6,vy:0,g:0,dmg:12,lvl:'low'},pose:[[0,'spikeUp'],[14,'slam']],sp:1},
 dive:{dur:36,vx:[[4,22,4]],hits:[[4,22,[0,-12,20,12],9,20,12,2.5,'low',1]],pose:'dive',low:[4,26],sp:1},
 stuff:{dur:44,air:1,launch:{f:3,vy:-6.6,vx:.6},inv:[1,9],hits:[[3,16,[-2,-64,20,44],12,22,12,2,'mid',1]],pose:'rise',sp:1},
 slide:{dur:34,vx:[[2,22,4.2]],hits:[[12,22,[0,-50,22,32],10,18,12,2.8,'mid']],pose:[[0,'charge'],[12,'spikeUp'],[17,'spikeDown']],sp:1},
 fire:{air:1,launch:{f:3,vy:-6,vx:.6},projs:[{f:12,type:'fire',vx:3.4,vy:2.4,dmg:11,lvl:'mid'}],pose:[[0,'jump'],[8,'spikeUp'],[12,'spikeDown']],sp:1},
 whistle:{dur:36,projs:[{f:12,type:'sound',vx:3.2,vy:0,dmg:5,lvl:'mid',stun:36,life:72}],pose:'whistle',sp:1},
 tomato:{dur:34,projs:[{f:10,type:'tomato',vx:2.4,vy:-4.2,g:.17,dmg:9,lvl:'air'}],pose:'serve',sp:1},
 charge:{dur:46,vx:[[2,28,5]],hits:[[2,28,[0,-44,22,40],6,16,10,2,'mid']],every:7,last:1,pose:'charge',sup:1},
 rage:{dur:46,vx:[[2,28,4.6]],hits:[[2,28,[0,-56,26,52],7,16,10,2,'mid']],every:7,last:1,pose:'charge',sup:1},
 steam:{dur:52,vx:[[2,34,5.2]],hits:[[2,34,[0,-48,24,44],6,16,10,2,'mid']],every:6,last:1,pose:'charge',sup:1,steam:1},
 flurry:{dur:52,vx:[[4,40,1]],hits:[[6,40,[4,-40,20,30],4,14,8,1,'mid']],every:5,last:1,pose:[[0,'jab'],[3,'cjab'],[6,'jab'],[9,'spikeDown'],[12,'jab'],[15,'cjab'],[18,'jab'],[21,'spikeDown'],[24,'jab'],[27,'cjab'],[30,'jab'],[33,'spikeDown'],[36,'jab'],[40,'win']],sup:1},
 monster:{air:1,launch:{f:3,vy:-7,vx:1.8},inv:[1,12],hits:[[3,18,[-2,-64,22,48],10,20,12,2,'mid']],landProj:{type:'wave',vx:3.2,dmg:16,lvl:'low',big:1},pose:'rise',sup:1},
 backrow:{air:1,launch:{f:3,vy:-7.6,vx:2.6},inv:[1,10],dive:{f:20,vy:6.5,vx:3.4},hits:[[20,99,[0,-40,26,36],24,26,14,3,'air',1]],pose:[[0,'jump'],[14,'spikeUp'],[20,'spikeDown']],sup:1},
 inferno:{air:1,launch:{f:3,vy:-7.2,vx:.4},inv:[1,14],projs:[{f:10,type:'fire',vx:3.6,vy:2.6,dmg:9,lvl:'mid'},{f:16,type:'fire',vx:3.6,vy:2.6,dmg:9,lvl:'mid'},{f:22,type:'fire',vx:3.6,vy:2.6,dmg:13,lvl:'mid',kd:1,big:1}],pose:[[0,'jump'],[7,'spikeUp'],[10,'spikeDown'],[13,'spikeUp'],[16,'spikeDown'],[19,'spikeUp'],[22,'spikeDown']],sup:1},
 drill:{dur:62,rain:{from:10,to:50,every:5,dmg:6},pose:[[0,'whistle'],[10,'win']],sup:1},
 sneak:{dur:48,inv:[1,18],teleport:18,hits:[[20,44,[0,-44,20,36],6,14,10,1.6,'mid']],every:6,last:1,pose:[[0,'crouch'],[18,'jab'],[24,'spikeDown'],[30,'jab'],[36,'spikeDown'],[42,'jab']],sup:1}};
function poseOf(m,t){if(typeof m.pose==='string')return m.pose;let p=m.pose[0][1];for(const [f,n] of m.pose)if(t>=f)p=n;return p}

/* ---------- difficulty ---------- */
const DIFFS=[
 {name:'EASY',desc:'Auto-block helps you defend. Great for new fighters.',ai:[.06,.1,.14,.18,.2,.22],taken:.7,guard:1,bossHp:.8},
 {name:'NORMAL',desc:'The real Crusader Clash. Block, combo and win.',ai:[.18,.25,.32,.4,.5,.6],taken:1,guard:0,bossHp:1},
 {name:'HARD',desc:'For champions only. Win here to unlock a GOLD jersey.',ai:[.45,.52,.6,.68,.78,.86],taken:1.1,guard:0,bossHp:1.05}];

/* ---------- game state ---------- */
let active=false,mode='title',vs=false,training=false,t=0,mt=0,fighters=[],projs=[],sparks=[],texts=[],calls=[],freeze=0,superFx=null,round=1,timer=60,timerF=0,stage=0,ladder=[],ladderI=0,diffI=S.diff||1,shake=0,result=null,firstHit=false,flash=0;
let sel=[0,1],cos=[0,0],selStep=0,menuI=0,prevMode=null,story=null,cam={x:OW/2,y:0,z:1};
function mkF(ch,x,face,isAI,pal){return {ch,pal:pal||ch.pal,x,y:0,vx:0,vy:0,face,hp:ch.hp,maxhp:ch.hp,trail:ch.hp,trailD:0,meter:0,state:'idle',st:0,move:null,mt:0,stun:0,bstun:0,ground:true,crouch:false,wins:0,combo:0,inp:{},prevInp:{},ai:isAI?{t:0,act:null,hold:0}:null,aiD:.4,mhit:-99,landT:0,hasProj:false,blockStreak:0,guard:0}}
function startMatch(p1,p2,ai2,stg,pal1,pal2){fighters=[mkF(CH[p1],120,1,false,pal1),mkF(CH[p2],280,-1,ai2,pal2)];fighters[0].opp=fighters[1];fighters[1].opp=fighters[0];stage=stg;round=1;startRound()}
function startRound(){projs=[];sparks=[];texts=[];calls=[];firstHit=false;fighters.forEach((f,i)=>{Object.assign(f,{x:i?280:120,y:0,vx:0,vy:0,face:i?-1:1,hp:f.maxhp,trail:f.maxhp,trailD:0,state:'idle',st:0,move:null,mt:0,stun:0,bstun:0,ground:true,combo:0,mhit:-99,landT:0,blockStreak:0});if(round===1)f.meter=0});
  timer=60;timerF=0;mode='intro';mt=0;cam={x:OW/2,y:0,z:1};mus(null);if(round===1)snd('whistle')}
function say(txt,sub,big,dur){texts=[{txt,sub,big,t:dur||80}]}
function call(txt,col){calls=[{txt,col:col||GOLD,t:55}]}

/* ---------- input ---------- */
const keys={},tapped={};const MAP1={a:'l',A:'l',d:'r',D:'r',w:'u',W:'u',s:'d',S:'d',f:'L',F:'L',g:'H',G:'H',h:'S',H:'S'};
const MAP1x={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',j:'L',J:'L',z:'L',Z:'L',k:'H',K:'H',x:'H',X:'H',l:'S',L:'S',c:'S',C:'S'};
const MAP2={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',',':'L','.':'H','/':'S','1':'L','2':'H','3':'S'};
const pad={};
function readInput(i){const o={},on=k=>keys[k]||tapped[k];if(i===0){for(const k in MAP1)if(on(k)){o[MAP1[k]]=1;tapped[k]=0}if(!vs)for(const k in MAP1x)if(on(k)){o[MAP1x[k]]=1;tapped[k]=0}for(const k in pad)if(pad[k]||tapped['pad'+k]){o[k]=1;tapped['pad'+k]=0}}
  else for(const k in MAP2)if(on(k)){o[MAP2[k]]=1;tapped[k]=0}return o}

/* ---------- AI ---------- */
const hitsLow=m=>m&&(m.crouch||(m.hits||[]).some(h=>h[7]==='low'));
function aiInput(f){const o=f.opp,a=f.ai,inp={},dx=o.x-f.x,dist=Math.abs(dx),tw=dx>0?'r':'l',aw=dx>0?'l':'r',D=f.aiD,sp=f.ch.special;a.t++;
  if(a.hold>0){a.hold--;return Object.assign(inp,a.act||{})}
  if(f.stun>0||f.state==='down')return inp;
  const react=Math.random()<.18+.72*D;
  const threat=o.move&&((!o.move.sp&&!o.move.sup&&dist<56&&o.mt<10)||(o.move.sup&&dist<90)||(DASH_SP.has(o.mname)&&dist<110));
  const proj=projs.find(p=>p.owner===o&&(p.type==='rain'?Math.abs(p.x-f.x)<34:(Math.sign(f.x-p.x)===Math.sign(p.vx)&&Math.abs(f.x-p.x)<90)));
  if(proj&&react){if(proj.type!=='rain'&&proj.type!=='sound'&&proj.lvl!=='air'&&Math.random()<.35){a.act={u:1,[tw]:1};a.hold=8}else{a.act={[aw]:1,d:proj.lvl==='low'?1:0};a.hold=18}return Object.assign(inp,a.act)}
  if(threat&&react&&Math.random()<.2+.65*D){a.act={[aw]:1,d:hitsLow(o.move)?1:0};a.hold=10;return Object.assign(inp,a.act)}
  if(!o.ground&&dist<60&&o.vy>-2&&react&&Math.random()<.03+.12*D){if(sp==='stuff')inp.S=1;else inp.H=1;return inp}
  if(f.meter>=100&&Math.random()<.015+.04*D&&(dist<70||RANGED_SUP.has(f.ch.super))){inp.S=1;return inp}
  if(o.stun>0&&dist<40&&f.move&&Math.random()<.25+.55*D){inp[Math.random()<.5?'H':'S']=1;return inp}
  if(f.move)return inp;
  const r=Math.random();
  if(dist>110){if(PROJ_SP.has(sp)&&!f.hasProj&&r<.008+.03*D)inp.S=1;else if(DASH_SP.has(sp)&&dist<150&&r<.003+.012*D)inp.S=1;else if(r<.006)a.act={u:1,[tw]:1},a.hold=6;else inp[tw]=1}
  else if(dist>34){if(r<.006+.01*D){a.act={u:1,[tw]:1};a.hold=6}else if(DASH_SP.has(sp)&&r<.003+.016*D)inp.S=1;else if(PROJ_SP.has(sp)&&!f.hasProj&&r<.004+.008*D)inp.S=1;else if(r<.03)inp[aw]=1;else inp[tw]=1}
  else{if(r<.03+.09*D){const c=Math.random();if(c<.35)inp.L=1;else if(c<.55)inp.H=1;else if(c<.7){inp.d=1;inp.L=1}else if(c<.85){inp.d=1;inp.H=1}else inp.S=1}
    else if(r<.1)a.act={[aw]:1},a.hold=12;else if(o.move&&Math.random()<D*.5){a.act={[aw]:1};a.hold=12}}
  return inp}

/* ---------- training ---------- */
const LESSONS=[
 {n:'MOVE',k:'Walk toward the dummy, then walk away from it.',kt:'Use ◀ and ▶ to walk.',chk:s=>s.fwd>25&&s.back>25},
 {n:'JUMP',k:'Press UP (W or ↑) to jump. Jump twice.',kt:'Tap ▲ to jump. Jump twice.',chk:s=>s.jumps>=2},
 {n:'CROUCH',k:'Hold DOWN (S or ↓) to crouch.',kt:'Hold ▼ to crouch.',chk:s=>s.crouchT>40},
 {n:'BUMP',k:'Get close and press BUMP (F or J). Land 3 bumps.',kt:'Get close and tap BUMP. Land 3 bumps.',chk:s=>(s.h.L||0)+(s.h.cL||0)+(s.h.jL||0)>=3},
 {n:'SPIKE',k:'Press SPIKE (G or K) for a big hit. Land 2.',kt:'Tap SPIKE for a big hit. Land 2.',chk:s=>(s.h.H||0)>=2},
 {n:'SWEEP',k:'Hold DOWN and press SPIKE to sweep the legs.',kt:'Hold ▼ and tap SPIKE to sweep the legs.',chk:s=>(s.h.cH||0)>=1},
 {n:'JUMP ATTACK',k:'Jump at the dummy and press SPIKE in the air.',kt:'Jump at the dummy and tap SPIKE in the air.',chk:s=>(s.h.jH||0)+(s.h.jL||0)>=1||s.jA>=1},
 {n:'SERVE',k:'Press SERVE (H or L) to do your special move: ',kt:'Tap SERVE to do your special move: ',sp:1,chk:s=>s.spU>=1},
 {n:'BLOCK',k:'The dummy will spike you! Hold AWAY from it to block. Block 2.',kt:'The dummy will spike you! Hold the arrow AWAY from it to block. Block 2.',dummy:'H',chk:s=>s.blocks>=2},
 {n:'LOW BLOCK',k:'Now it sweeps low. Hold AWAY and DOWN together. Block 2.',kt:'Now it sweeps low. Hold AWAY and ▼ together. Block 2.',dummy:'cH',chk:s=>s.lowBlocks>=2},
 {n:'COMBO',k:'Land a BUMP, then press SPIKE right away for a 2-hit combo.',kt:'Land a BUMP, then tap SPIKE right away for a 2-hit combo.',chk:s=>s.maxCombo>=2},
 {n:'SUPER',k:'Your SUPER bar is full! Press SERVE for ',kt:'Your SUPER bar is full! Tap SERVE for ',su:1,meter:1,chk:s=>s.supU>=1}];
let lesson=0,TS=null,lessonDone=0;
function resetTS(){TS={fwd:0,back:0,jumps:0,crouchT:0,h:{},sp:0,sup:0,spU:0,supU:0,jA:0,blocks:0,lowBlocks:0,maxCombo:0}}
function startLesson(i){lesson=i;resetTS();lessonDone=0;const [a,b]=fighters;Object.assign(b,{x:280,y:0,vx:0,vy:0,hp:b.maxhp,state:'idle',move:null,stun:0,bstun:0,ground:true});a.hp=a.maxhp;a.meter=LESSONS[i].meter?100:0;b.meter=0;projs=[];a.trail=a.hp;b.trail=b.hp}
function dummyInput(f){const L=LESSONS[lesson],o=f.opp,dist=Math.abs(o.x-f.x),inp={};if(!L.dummy||lessonDone)return inp;f.dt=(f.dt||0)+1;
  if(dist>30){inp[o.x>f.x?'r':'l']=1;return inp}
  if(f.dt%70===0){if(L.dummy==='cH'){inp.d=1;inp.H=1}else inp.H=1}return inp}
function startTraining(){training=true;vs=false;startMatch(sel[0],0,false,0,costumePal(CH[sel[0]],cos[0]),costumePal(CH[0],1));fighters[1].dummy=1;fighters[1].ch=Object.assign({},CH[0],{name:'DUMMY'});mode='fight';mt=0;startLesson(0);mus(null)}

/* ---------- simulation ---------- */
const hurt=f=>{const s=f.ch.s;if(f.state==='down'||f.state==='getup'||f.state==='ko')return null;if(f.move&&f.move.inv&&f.mt>=f.move.inv[0]&&f.mt<=f.move.inv[1])return null;
  let h=50*s;if(f.crouch||(f.move&&f.move.crouch))h=34*s;if(f.move&&f.move.low&&f.mt>=f.move.low[0]&&f.mt<=f.move.low[1])h=14*s;if(!f.ground)h=40*s;
  return {x:f.x-9*s,y:GY+f.y-h,w:18*s,h}};
const ov=(a,b)=>a&&b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function canAct(f){return f.stun<=0&&f.bstun<=0&&!f.move&&f.state!=='down'&&f.state!=='getup'&&f.state!=='ko'&&f.landT<=0}
function doMove(f,name){const m=MV[name];f.move=m;f.mname=name;f.mt=0;f.mhit=-99;f.hits=0;if(training&&f===fighters[0]){if(m.sp)TS.spU++;if(m.sup)TS.supU++;if(m.air&&!m.sp&&!m.sup&&Math.abs(f.opp.x-f.x)<70)TS.jA++}if(m.sup){f.meter=0;superFx={f,t:34,name:f.ch.suName};snd('point');snd('fwoosh')}else if(m.sp)snd('serve');else snd(m.heavy?'swish':'jump')}
function blockLvl(f,lvl){if(!(f.ground&&(canAct(f)||f.bstun>0)))return 0;const back=f.face>0?f.inp.l:f.inp.r;if(back)return f.inp.d?'low':'high';
  if(f.guard){const fwd=f.face>0?f.inp.r:f.inp.l;if(!fwd&&!f.inp.L&&!f.inp.H&&!f.inp.S&&!f.inp.u)return lvl==='low'?'low':'high'}return 0}
function takenMult(def){return (!vs&&!training&&def===fighters[0])?DIFFS[diffI].taken:1}
function applyHit(att,def,h,isProj,src){const [, , , dmg0,stun,bst,push,lvl,kd]=h;
  const b=blockLvl(def,lvl),blocked=!!b&&(lvl==='mid'||(lvl==='low'&&b==='low')||(lvl==='air'&&b==='high'));
  const dirx=Math.sign(def.x-att.x)||att.face;
  if(blocked){def.bstun=bst;def.vx=dirx*push*.9;def.state=b==='low'?'cblock':'block';const chip=(att.move&&(att.move.sp||att.move.sup))||isProj?(att.move&&att.move.sup?3:1):0;def.hp=Math.max(1,def.hp-chip);att.meter=Math.min(100,att.meter+3);def.meter=Math.min(100,def.meter+4);
    if(++def.blockStreak===3&&!training)call('GREAT DEFENSE!','#7fd0ff');
    if(training&&def===fighters[0]){TS.blocks++;if(lvl==='low')TS.lowBlocks++}
    spark(def.x-dirx*8,GY+def.y-30*def.ch.s,'#7fd0ff');snd('bump');freeze=4;return}
  def.blockStreak=0;
  const ctr=!isProj&&def.move&&!def.move.sup&&def.mhit<0&&def.mt<8;
  const scale=Math.max(.45,1-.12*def.combo),dmg=Math.max(1,Math.round(dmg0*1.3*scale*(ctr?1.2:1)*takenMult(def)));def.hp=Math.max(0,def.hp-dmg);def.trailD=26;def.combo++;att.meter=Math.min(100,att.meter+dmg*.9);def.meter=Math.min(100,def.meter+dmg*.5);
  def.move=null;def.crouch=false;
  if(kd||!def.ground||def.hp<=0){def.state='air_hit';def.ground=false;def.vy=-3.6;def.vx=dirx*2.2;def.stun=999}else{def.stun=stun;def.state='hit';def.vx=dirx*push}
  const big=dmg>=10;spark(def.x-dirx*6,GY+def.y-32*def.ch.s,big?'#ffe066':'#ffffff',big);snd(big?'boom':'hit');freeze=big?8:5;if(big)shake=8;
  if(!training){if(!firstHit){firstHit=true;call('FIRST HIT!')}else if(ctr)call('COUNTER!','#ff7a5a');else if(def.combo===4)call('AMAZING COMBO!');
    if(kd&&att.move&&att.move.sup)snd('crowd')}
  if(def.combo>=2)att.comboShow={n:def.combo,t:60};
  if(training&&att===fighters[0]){const n=src||att.mname,mv=MV[n];TS.h[n]=(TS.h[n]||0)+1;if(mv&&mv.sp)TS.sp++;if(mv&&mv.sup)TS.sup++;TS.maxCombo=Math.max(TS.maxCombo,def.combo)}}
function spark(x,y,c,big,n){for(let i=0;i<(n||(big?12:7));i++){const a=Math.random()*6.283,sp=1+Math.random()*(big?3:2);sparks.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:14+Math.random()*8,c})}}
function smoke(x,y){for(let i=0;i<14;i++){const a=Math.random()*6.283,sp=.4+Math.random()*1.4;sparks.push({x:x+Math.cos(a)*6,y:y+Math.sin(a)*10,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.4,t:20+Math.random()*12,c:i%2?'#9a9aa6':'#55555f',sz:3,ng:1})}}
function spawnProj(f,pj){const s=f.ch.s,p={owner:f,src:f.mname,x:f.x+f.face*14*s,y:GY+f.y-34*s,vx:pj.vx*f.face,vy:pj.vy||0,g:pj.g||0,type:pj.type,dmg:pj.dmg,lvl:pj.lvl,life:pj.life||240,stun:pj.stun,kd:pj.kd,big:pj.big};
  if(p.type==='wave')p.y=GY-6;if(p.type==='fire'&&!f.ground)p.y=GY+f.y-44*s;projs.push(p);const sn={fire:'fwoosh',sound:'whistle',tomato:'swish'}[p.type];if(sn)snd(sn)}
function stepFighter(f){const o=f.opp,m=f.move,s=f.ch.s;
  f.prevInp=f.inp;f.inp=f.dummy?dummyInput(f):(window._clashBot&&!f.ai&&f===fighters[0])?window._clashBot(f,o,projs):f.ai?aiInput(f):readInput(fighters.indexOf(f));const pr=k=>f.inp[k]&&!(f.prevInp||{})[k];
  if(f.landT>0)f.landT--;
  if(f.ground&&!f.move&&f.stun<=0&&f.state!=='down')f.face=o.x>f.x?1:-1;
  if(f.state==='ko'){f.vy+=.32;f.y=Math.min(0,f.y+f.vy);f.x+=f.vx;f.vx*=.92;if(f.y>=0){f.ground=true;f.vx*=.8}return}
  if(f.state==='down'){f.st++;f.vx*=.85;f.x+=f.vx;if(f.st>44){f.state='getup';f.st=0}return}
  if(f.state==='getup'){f.st++;if(f.st>14){f.state='idle';f.stun=0;f.combo=0}return}
  if(f.state==='air_hit'){f.vy+=.3;f.y+=f.vy;f.x+=f.vx;if(f.y>=0){f.y=0;f.vy=0;f.ground=true;f.vx*=.5;if(f.hp<=0){f.state='ko'}else{f.state='down';f.st=0;f.stun=0;snd('stomp')}}return}
  if(f.stun>0){f.stun--;f.x+=f.vx;f.vx*=.82;if(f.stun<=0){f.state='idle';f.combo=0}return}
  if(f.bstun>0){f.bstun--;f.x+=f.vx;f.vx*=.8;return}
  if(m){f.mt++;const t2=f.mt;
    if(m.vx)for(const [a,b,v] of m.vx){if(t2>=a&&t2<=b)f.vx=v*f.face;else if(t2===b+1)f.vx=0}
    if(m.launch&&t2===m.launch.f){f.vy=m.launch.vy;f.vx=m.launch.vx*f.face;f.ground=false}
    if(m.dive&&t2===m.dive.f){f.vy=m.dive.vy;f.vx=m.dive.vx*f.face}
    if(m.proj&&t2===m.proj.f)spawnProj(f,m.proj);
    if(m.projs)for(const pj of m.projs)if(pj.f===t2)spawnProj(f,pj);
    if(m.rain&&t2>=m.rain.from&&t2<=m.rain.to&&(t2-m.rain.from)%m.rain.every===0){const last=t2+m.rain.every>m.rain.to;projs.push({owner:f,src:f.mname,x:clamp(o.x+(Math.random()*44-22),10,OW-10),y:-8,vx:0,vy:3.4,g:.12,type:'rain',dmg:m.rain.dmg,lvl:'air',life:140,stun:14,kd:last?1:0});if(t2===m.rain.from)snd('whistle')}
    if(m.teleport&&t2===m.teleport){smoke(f.x,GY+f.y-24*s);const side=f.x<o.x?1:-1;let nx=o.x+side*24;if(nx<14||nx>OW-14)nx=o.x-side*24;f.x=nx;f.face=o.x>f.x?1:-1;smoke(f.x,GY-24*s);snd('whoosh')}
    if(m.steam&&t2%2===0)sparks.push({x:f.x-f.face*10*s,y:GY+f.y-44*s,vx:-f.face*(.4+Math.random()),vy:-.5-Math.random()*.7,t:24,c:t2%4?'#dfe7ef':'#ffffff',sz:3,ng:1});
    for(const h of m.hits||[]){if(t2<h[0]||t2>h[1])continue;if(m.every?(t2-f.mhit<m.every):f.mhit>=0)continue;if(m.teleport&&t2<m.teleport)continue;
      const [bx,by,bw,bh]=h[2],box={x:f.face>0?f.x+bx*s:f.x-(bx+bw)*s,y:GY+f.y+by*s,w:bw*s,h:bh*s};
      if(ov(box,hurt(o))){f.mhit=t2;f.hits++;const isLast=m.last&&t2+m.every>h[1];const hh=h.slice();if(m.every&&!isLast)hh[8]=0;else if(m.every&&isLast)hh[8]=1;applyHit(f,o,hh,false)}}
    if(!m.air&&t2>=m.dur){f.move=null;f.vx=0}
  }
  if(!f.ground){f.vy+=.32;f.y+=f.vy;f.x+=f.vx;if(f.y>=0){f.y=0;f.vy=0;f.ground=true;f.vx=0;if(f.move&&f.move.air){if(f.move.landProj){const lp=f.move.landProj;projs.push({owner:f,src:f.mname,x:f.x+f.face*12,y:GY-6,vx:lp.vx*f.face,vy:0,g:0,type:'wave',dmg:lp.dmg,lvl:lp.lvl,life:240,big:1});shake=10;snd('boom')}f.move=null;f.landT=5}else f.landT=2}}
  else if(f.move){f.x+=f.vx}
  if(canAct(f)&&f.ground){
    f.crouch=!!f.inp.d;const fwd=f.face>0?f.inp.r:f.inp.l,back=f.face>0?f.inp.l:f.inp.r,tr=training&&f===fighters[0];
    if(pr('S')){if(f.meter>=100)doMove(f,f.ch.super);else if(PROJ_SP.has(f.ch.special)&&projs.some(p=>p.owner===f)){doMove(f,f.crouch?'cL':'L')}else doMove(f,f.ch.special)}
    else if(pr('H'))doMove(f,f.crouch?'cH':'H');
    else if(pr('L'))doMove(f,f.crouch?'cL':'L');
    else if(f.inp.u){f.ground=false;f.vy=-f.ch.jump;f.vx=(fwd?f.ch.spd*1.3:back?-f.ch.spd*1.3:0)*f.face;f.state='jump';snd('jump');if(tr)TS.jumps++}
    else if(f.crouch){f.vx=0;f.state=back&&o.move?'cblock':'crouch';if(tr)TS.crouchT++}
    else if(fwd){f.x+=f.ch.spd*f.face;f.state='walk';f.st++;if(tr)TS.fwd++}
    else if(back){f.x-=f.ch.spd*.8*f.face;f.state=(o.move||projs.some(p=>p.owner===o))&&Math.abs(o.x-f.x)<120?'block':'walk';f.st++;if(tr)TS.back++}
    else f.state='idle'}
  else if(!f.ground&&!f.move&&f.stun<=0){if(pr('L'))doMove(f,'jL');else if(pr('H'))doMove(f,'jH')}
  else if(f.move&&f.ground&&f.mhit>0&&(pr('S')||pr('H'))&&!f.move.sp&&!f.move.sup&&f.mt>f.mhit){
    if(pr('S'))doMove(f,f.meter>=100?f.ch.super:f.ch.special);else if(f.mname==='L'||f.mname==='cL')doMove(f,f.crouch?'cH':'H')}
}
function stepWorld(){const [a,b]=fighters;
  stepFighter(a);stepFighter(b);
  const minD=(a.ch.s+b.ch.s)*9;if(Math.abs(a.y-b.y)<40&&!(a.move&&a.move.teleport&&a.mt<a.move.teleport)&&!(b.move&&b.move.teleport&&b.mt<b.move.teleport)){const d=b.x-a.x;if(Math.abs(d)<minD){const p=(minD-Math.abs(d))/2*(d>=0?1:-1);a.x-=p;b.x+=p}}
  fighters.forEach(f=>{f.x=clamp(f.x,14,OW-14)});
  for(const p of projs){p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.life--;
    if((p.type==='lob'||p.type==='tomato')&&p.y>GY-4){p.dead=true;if(p.type==='tomato')spark(p.x,GY-3,'#d62828',0,8)}
    if(p.type==='rain'&&p.y>GY-4){p.dead=true;spark(p.x,GY-3,'#ffffff',0,4)}
    if(p.type==='fire'&&!p.rolling&&p.y>=GY-6){p.rolling=1;p.y=GY-6;p.vy=0;p.vx=Math.sign(p.vx)*3;p.lvl='low';spark(p.x,GY-4,'#ff7a1a',0,6)}
    if(p.x<-20||p.x>OW+20||p.life<=0)p.dead=true;
    const tgt=p.owner.opp,box={x:p.x-5,y:p.y-5,w:10,h:10};
    if(p.type==='wave'){box.h=p.big?14:10;box.y=GY-box.h}else if(p.type==='sound'){box.y=p.y-10;box.h=20;box.x=p.x-6;box.w=12}else if(p.rolling){box.y=GY-12;box.h=12}
    if(!p.dead&&ov(box,hurt(tgt))){p.dead=true;if(p.type==='tomato')spark(p.x,p.y,'#d62828',1);applyHit(p.owner,tgt,[0,0,0,p.dmg,p.stun||20,12,2.4,p.lvl,(p.big||p.kd)?1:0],true,p.src)}
    if(p.type!=='rain')for(const p2 of projs)if(p2!==p&&p2.type!=='rain'&&p2.owner!==p.owner&&!p.dead&&!p2.dead&&Math.abs(p.x-p2.x)<9&&Math.abs(p.y-p2.y)<12){p.dead=p2.dead=true;spark(p.x,p.y,'#ffe066');snd('hit')}}
  projs=projs.filter(p=>!p.dead);fighters.forEach(f=>{f.hasProj=projs.some(p=>p.owner===f&&p.type!=='rain');
    if(f.trailD>0)f.trailD--;else if(f.trail>f.hp)f.trail=Math.max(f.hp,f.trail-Math.max(.5,(f.trail-f.hp)*.07));if(f.trail<f.hp)f.trail=f.hp});
  if(training){fighters.forEach(f=>{if(f.hp<f.maxhp*.35&&f.state!=='air_hit'&&f.state!=='down'){f.hp=f.maxhp;f.trail=f.maxhp}});return}
  if(++timerF>=60){timerF=0;timer--;}
  const ko=fighters.find(f=>f.hp<=0);
  if(ko||timer<=0){const w=ko?ko.opp:(a.hp/a.maxhp>b.hp/b.maxhp?a:b.hp/b.maxhp>a.hp/a.maxhp?b:null);endRound(w,!!ko)}}
function endRound(w,ko){mode='ko';mt=0;result={w,ko};mus(null);snd(ko?'crash':'whistle');if(ko)snd('crowd');say(ko?'K.O.!':'TIME!','',1,90);if(w)w.wins++;flash=ko?6:0;
  fighters.forEach(f=>{if(f!==w&&f.hp<=0&&f.state!=='ko'&&f.state!=='air_hit'){f.state='air_hit';f.vy=-3.5;f.vx=(f.x<w.x?-1:1)*2;f.ground=false}})}

/* ---------- story flow ---------- */
function goSelect(){mode='select';selStep=0;sel=[S.last||0,1];cos=[0,0];if(!unlocked(sel[0]))sel[0]=0;snd('click')}
function buildLadder(me){const isBoss=CH[me].boss;let L;
  if(!isBoss){const rv=IDX[CH[me].rival],pool=shuffle([0,1,2,3,4,5,6].filter(i=>i!==me&&i!==rv));L=pool.slice(0,3).concat([rv,SNEER,TROLL])}
  else{const pool=shuffle([1,2,3,4,5,6]);L=pool.slice(0,4).concat([me===SNEER?TROLL:SNEER,0])}
  return L}
function startStory(){ladder=buildLadder(sel[0]);ladderI=0;S.last=sel[0];save();mode='story';mt=0;menuI=2;snd('point')}
function isRival(i){return ladder[i]===IDX[CH[sel[0]].rival]&&(i===3||i===ladder.length-1)}
function toVS(){mode='vs';mt=0;snd('whoosh')}
function nextFight(){const oi=ladder[ladderI],D=DIFFS[diffI];vs=false;training=false;
  const stg=oi===TROLL?3:oi===SNEER?2:ladderI===ladder.length-1?3:[0,1,2,0][ladderI]||0;
  const myPal=costumePal(CH[sel[0]],cos[0]);let opPal=CH[oi].pal;if(opPal.top===myPal.top&&CH[oi].style===CH[sel[0]].style)opPal=costumePal(CH[oi],1);
  startMatch(sel[0],oi,true,stg,myPal,opPal);const e=fighters[1],me=fighters[0];e.aiD=D.ai[Math.min(ladderI,D.ai.length-1)];
  if(CH[oi].boss||ladderI===ladder.length-1){e.maxhp=e.hp=e.trail=Math.round(e.ch.hp*D.bossHp)}me.guard=D.guard;fighters[0].wins=0;fighters[1].wins=0}
function startVsMatch(){vs=true;training=false;let p2=costumePal(CH[sel[1]],cos[1]);const p1=costumePal(CH[sel[0]],cos[0]);if(sel[0]===sel[1]&&cos[0]===cos[1])p2=costumePal(CH[sel[1]],cos[1]===1?0:1);startMatch(sel[0],sel[1],false,Math.floor(Math.random()*4),p1,p2)}
function matchEnd(w){mt=0;texts=[];calls=[];if(vs){mode='vsEnd';result={w,quote:pick(w.ch.wins)};menuI=1;return}
  if(w===fighters[0]){const op=fighters[1].ch,unl=[];
    if(op.id==='sneer'&&!S.un.sneer){S.un.sneer=1;unl.push('SNEER is now playable!')}
    if(op.id==='troll'&&!S.un.grumble){S.un.grumble=1;unl.push('GRUMBLE is now playable!')}
    story={beat:fighters[1].ch,quote:pick(w.ch.wins),unl};ladderI++;
    if(ladderI>=ladder.length){const id=w.ch.id;S.champ[id]=Math.max(S.champ[id]==null?-1:S.champ[id],diffI);if(diffI===2&&!S.gold[id]){S.gold[id]=1;unl.push('GOLD JERSEY unlocked for '+w.ch.name+'!')}S.wins++;save();
      mode='champion';menuI=2;snd('crowd');mus(null);window.Snd&&Snd.celebrate&&Snd.celebrate('fanfare');return}
    save();mode='next';menuI=2;snd('win')}else{mode='lost';menuI=1;snd('lose')}}
function toTitle(){mode='title';menuI=0;training=false;mus(null);snd('click')}

/* ---------- update by mode ---------- */
function camUpdate(){if(!fighters.length)return;const [a,b]=fighters;let tx=(a.x+b.x)/2,d=Math.abs(a.x-b.x),tz=clamp(1.5-(d-36)/170*.5,1,1.5);
  if(superFx){tx=superFx.f.x;tz=1.65}
  const top=Math.min(GY+a.y-62*a.ch.s,GY+b.y-62*b.ch.s);
  cam.x+=(tx-cam.x)*.12;cam.z+=(tz-cam.z)*.07;const ch=OH/cam.z;const ty=clamp(Math.min(OH-ch,top-8),0,OH-ch);cam.y+=(ty-cam.y)*.15;cam.y=clamp(cam.y,0,OH-ch)}
function update(){t++;mt++;
  sparks.forEach(s=>{s.x+=s.vx;s.y+=s.vy;if(!s.ng)s.vy+=.1;else{s.vx*=.95;s.vy*=.95}s.t--});sparks=sparks.filter(s=>s.t>0);texts.forEach(x=>x.t--);texts=texts.filter(x=>x.t>0);calls.forEach(x=>x.t--);calls=calls.filter(x=>x.t>0);if(shake>0)shake--;if(flash>0)flash--;
  fighters.forEach(f=>{if(f.comboShow&&--f.comboShow.t<=0)f.comboShow=null});
  if(mode==='champion'&&t%2===0)sparks.push({x:Math.random()*OW,y:-4,vx:Math.random()-.5,vy:1+Math.random(),t:200,c:pick([RED,GOLD,'#ffffff','#7fd0ff']),ng:1,sz:2});
  if(mode==='vs'){if(mt>=170){mode='intro';nextFight();}return}
  if(mode==='intro'){camUpdate();if(mt===1)say('ROUND '+round,round>=3?'FINAL ROUND':'',1,70);if(mt===75){say('FIGHT!','',1,40);snd('whistle');mus(fighters[1].ch.boss?'boss':'fight')}if(mt>=80)mode='fight';return}
  if(mode==='fight'){camUpdate();if(superFx){if(--superFx.t<=0)superFx=null;return}if(freeze>0){freeze--;return}stepWorld();
    if(training){const L=LESSONS[lesson];if(!lessonDone&&L.chk(TS)){lessonDone=1;call('NICE!','#7fe07f');snd('correct')}else if(lessonDone&&++lessonDone>80){if(lesson+1>=LESSONS.length){mode='trainDone';menuI=1;snd('win');S.trained=1;save()}else startLesson(lesson+1)}}
    return}
  if(mode==='ko'){camUpdate();if(mt<50&&mt%3)return;fighters.forEach(f=>{if(f.state==='air_hit'||f.state==='ko'){f.vy+=.3;f.y=Math.min(0,f.y+f.vy);f.x=clamp(f.x+f.vx,14,OW-14);if(f.y>=0){f.vx*=.8;f.state='ko';f.ground=true}}});
    if(mt===110){const w=result.w;if(w){w.state='win';const r=w.hp/w.maxhp;say(w.ch.name+' WINS!',r>=1?'PERFECT!':r<=.2?'CLUTCH!':'',0,120);snd(w.ai?'lose':'win');if(r>=1)snd('crowd')}else say('DRAW','',0,100)}
    if(mt>=220){const m=fighters.find(f=>f.wins>=2);if(m){matchEnd(m)}else{round++;startRound()}}return}
}

/* ---------- drawing ---------- */
function bg(){const th=stage;
  if(th===0){q.fillStyle='#1a1418';q.fillRect(0,0,OW,OH);for(let r=0;r<5;r++){qp(0,40+r*16,OW,14,r%2?'#2a2026':'#241b20');for(let x=4+(r%2)*6;x<OW;x+=12){const b=Math.sin(t*.15+x*.3+r)>.6?-1:0,cols=[RED,'#ffffff','#111','#e0ac80','#8d5a3b',GOLD];qcirc(x,40+r*16+5+b,3,cols[(x*7+r*3)%6]);qp(x-3,40+r*16+8+b,7,5,cols[(x*3+r)%6])}}
    qp(0,120,OW,24,'#111');qp(100,124,200,16,RED);for(let i=0;i<9;i++)qp(116+i*20,128,10,8,'#ffffff');qp(0,144,OW,56,'#2a2026');qp(60,92,3,108,'#888');qp(337,92,3,108,'#888');qp(63,96,274,2,'#fff');for(let x=63;x<337;x+=6)qp(x,98,1,22,'rgba(255,255,255,.35)');for(let y=100;y<120;y+=6)qp(63,y,274,1,'rgba(255,255,255,.35)');qp(63,120,274,2,'#fff');
    qp(0,GY,OW,OH-GY,'#c98a4b');for(let x=0;x<OW;x+=26)qp(x,GY,1,OH-GY,'#a8723b');qp(0,GY,OW,2,'#e8b070');qp(0,GY+12,OW,1,RED)}
  else if(th===1){const pal=['#05081a','#0a1230','#101c44','#18275a','#22346e'];for(let i=0;i<5;i++)qp(0,i*40,OW,41,pal[i]);qcirc(330,40,12,'#e9eef5');for(let i=0;i<50;i++)if((i*7+t>>5)%4)qp((i*61)%OW,(i*23)%120,1,1,'#fff');
    qp(0,110,OW,90,'#2a2a33');for(let i=0;i<20;i++)qp(i*20,102,12,10,'#2a2a33');for(let y=110;y<200;y+=8){qp(0,y,OW,1,'#1e1e26');for(let x=(y/8)%2?10:0;x<OW;x+=20)qp(x,y,1,8,'#1e1e26')}
    [80,320].forEach(x=>{qp(x-2,130,4,12,'#3a2a20');const fl=(t>>2)%3;qp(x-3,122-fl,6,8,'#ff7a1a');qp(x-1,124-fl,2,4,'#ffe066')});qp(170,120,60,80,'#111');qp(176,126,48,74,RED);qp(198,130,4,60,'#fff');qp(186,150,28,4,'#fff');
    qp(0,GY,OW,OH-GY,'#dfe7ef');qp(0,GY,OW,3,'#ffffff');for(let x=0;x<OW;x+=17)qp(x+(t%17),GY+10+(x%3)*4,3,1,'#bfd3e6');for(let i=0;i<30;i++)qp((i*53+t*.4)%OW,(i*37+t*.8)%GY,1,1,'rgba(255,255,255,.7)')}
  else if(th===2){const pal=['#03050f','#071027','#0c1a3c','#132552','#1c3368'];for(let i=0;i<5;i++)qp(0,i*40,OW,41,pal[i]);for(let i=0;i<14;i++){const x=i*30-5,h=50+(i*37%70);qp(x,170-h,26,h,'#070a16');let s=i*997;for(let y=170-h+4;y<166;y+=6)for(let wx=x+3;wx<x+23;wx+=5){s=(s*9301+49297)%233280;if(s%4===0)qp(wx,y,2,3,'#cfe3ff')}}
    qp(300,108,30,40,'#2c2c36');qp(304,148,4,22,'#2c2c36');qp(322,148,4,22,'#2c2c36');qp(300,112,30,6,RED);qp(0,170,OW,30,'#3a3a44');qp(0,170,OW,2,'#55555f');qp(0,GY,OW,OH-GY,'#4a4a54');qp(0,GY,OW,2,'#6a6a74');for(let x=0;x<OW;x+=40)qp(x,GY,1,OH-GY,'#3a3a44')}
  else{q.fillStyle='#0d0b10';q.fillRect(0,0,OW,OH);for(let y=0;y<GY;y+=10){qp(0,y,OW,1,'#18141c');for(let x=(y/10)%2?12:0;x<OW;x+=24)qp(x,y,1,10,'#18141c')}
    for(let i=0;i<24;i++){const x=(i*41+t*.3)%OW,y=60+((i*29)%120);q.fillStyle='rgba(120,160,90,.10)';q.fillRect(x,y,26,6)}
    [40,120,280,360].forEach(x=>{qp(x-2,96,4,14,'#3a2a20');const fl=(t>>2)%3;qp(x-3,88-fl,6,9,'#ff7a1a');qp(x-1,90-fl,2,5,'#ffe066')});
    qp(176,70,48,130,'#2a0a14');qp(170,64,60,10,'#3a0a1a');for(let i=0;i<5;i++)qp(172+i*12,56,6,10,GOLD);qp(180,120,40,60,'#5a0a22');qp(0,GY,OW,OH-GY,'#2a2026');qp(140,GY,120,OH-GY,'#7a0c30');qp(140,GY,120,2,'#a80d3a')}}
function txt(s,x,y,size,align='left',font='Anton, Impact, sans-serif',col='#fff'){ctx.font=size+'px '+font;ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function wrap(s,x,y,maxW,lh,size,align='center',col='#fff'){ctx.font=size+'px Anton, Impact, sans-serif';const words=s.split(' ');let line='',yy=y;for(const w of words){const tl=line?line+' '+w:w;if(ctx.measureText(tl).width>maxW&&line){txt(line,x,yy,size,align,undefined,col);line=w;yy+=lh}else line=tl}if(line)txt(line,x,yy,size,align,undefined,col);return yy+lh}
function poseFor(f){if(f.state==='ko'||f.state==='down')return P.down;if(f.state==='air_hit')return P.hit;if(f.state==='getup')return P.crouch;if(f.stun>0||f.state==='hit')return P.hit;
  if(f.state==='win')return P.win;if(f.move)return P[poseOf(f.move,f.mt)];if(f.bstun>0||f.state==='block'||f.state==='cblock')return (f.state==='cblock'||f.inp.d)?P.cblock:P.block;
  if(!f.ground)return P.jump;if(f.crouch)return P.crouch;if(f.state==='walk')return (Math.floor(f.st/8)%2)?P.walk1:P.walk2;return P.idle}
function drawProj(p){const x=Math.round(p.x),y=Math.round(p.y);
  if(p.type==='wave'){const h=p.big?14:10;for(let i=0;i<5;i++){const hh=h-Math.abs(i-2)*3+((t>>1)%2);qp(x-6+i*3,GY-hh,3,hh,i%2?'#ff7a1a':GOLD)}qp(x-7,GY-2,15,2,'#c4200f');return}
  if(p.type==='fire'){for(let i=1;i<5;i++)qcirc(x-Math.sign(p.vx)*i*4,y-(p.rolling?0:p.vy*i*1.2),Math.max(1,5-i),i%2?'#ff7a1a':GOLD);qcirc(x,y,5,'#c4200f');qcirc(x,y,4,'#ff7a1a');qcirc(x,y,2,'#ffe066');return}
  if(p.type==='sound'){const age=72-(p.life||0),dr=Math.sign(p.vx)||1,c0=dr>0?0:Math.PI;q.lineCap='round';for(let i=0;i<3;i++){const r=5+Math.min(5,age*.2)+i*5;q.globalAlpha=1-i*.25;q.strokeStyle='#111';q.lineWidth=4;q.beginPath();q.arc(x-dr*r,y,r,c0-.75,c0+.75);q.stroke();q.strokeStyle=i===1?GOLD:'#ffffff';q.lineWidth=2;q.beginPath();q.arc(x-dr*r,y,r,c0-.75,c0+.75);q.stroke()}q.globalAlpha=1;return}
  if(p.type==='tomato'){qcirc(x,y,5,'#111');qcirc(x,y,4,'#d62828');qp(x-1,y-5,3,2,'#2e8b2e');qp(x-2,y-2,2,2,'#ff8080');return}
  qcirc(x,y,5,'#111');qcirc(x,y,4,'#ffffff');qp(x-4,y,9,1,RED);qp(x,y-4,1,9,RED);if(p.type!=='rain')qp(x-p.vx*2-1,y-1,3,3,'rgba(255,255,255,.5)')}
function bar(f,x,dirR){const w=300,fr=Math.max(0,f.hp/f.maxhp),tr=Math.max(0,f.trail/f.maxhp);ctx.fillStyle='#000';ctx.fillRect(x-2,14,w+4,22);ctx.fillStyle='#444';ctx.fillRect(x,16,w,18);
  ctx.fillStyle='#ff5a5a';const tw2=w*tr;ctx.fillRect(dirR?x+w-tw2:x,16,tw2,18);ctx.fillStyle=fr>.3?GOLD:RED;const fw=w*fr;ctx.fillRect(dirR?x+w-fw:x,16,fw,18);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(dirR?x+w-fw:x,16,fw,4);
  txt(f.ch.name,dirR?x+w:x,56,18,dirR?'right':'left');for(let i=0;i<2;i++){ctx.fillStyle=i<f.wins?'#fff':'#333';ctx.beginPath();ctx.arc(dirR?x+w-130-i*18:x+130+i*18,50,6,0,7);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.stroke()}
  const mw=160,mf=f.meter/100;ctx.fillStyle='#000';ctx.fillRect(dirR?W-24-mw-2:22,H-30,mw+4,14);ctx.fillStyle=mf>=1?((t>>3)%2?RED:GOLD):'#7fd0ff';ctx.fillRect(dirR?W-24-mw*mf:24,H-28,mw*mf,10);
  txt(mf>=1?'SUPER READY!':'SUPER',dirR?W-24-mw-10:24+mw+10,H-17,16,dirR?'right':'left');if(f.comboShow&&f.comboShow.n>=2)txt(f.comboShow.n+' HITS!',dirR?W-40:40,120,26,dirR?'right':'left','Anton, Impact, sans-serif',GOLD)}
function hud(){const [a,b]=fighters;const gr=ctx.createLinearGradient(0,0,0,70);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,70);bar(a,30,false);bar(b,W-330,true);ctx.fillStyle='#000';ctx.fillRect(W/2-34,10,68,48);txt(training?'∞':String(Math.max(0,timer)),W/2,50,36,'center');
  if(training){const L=LESSONS[lesson];const ex=L.sp?fighters[0].ch.spName+'.':L.su?fighters[0].ch.suName+'!':'';ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(W/2-250,66,500,62);txt('LESSON '+(lesson+1)+' OF '+LESSONS.length+': '+L.n,W/2,88,20,'center','Anton, Impact, sans-serif',GOLD);wrap((TOUCH?L.kt:L.k)+ex,W/2,112,480,18,15)}
  else if(!vs)txt('FIGHT '+(ladderI+1)+' OF '+ladder.length+'  ·  '+DIFFS[diffI].name,W/2,78,14,'center')}
function big(ch,pal,x,feetY,face,sc,pose,fl){const f={ch:Object.assign({},ch,{s:ch.s*sc}),pal,x,y:feetY-GY,face};drawFighter(f,P[pose]||P.idle,fl)}
const BT=[0,1,2].map(i=>({x:W/2-170,y:206+i*60,w:340,h:50}));
function buttons(){switch(mode){
  case 'title':return [['STORY  ·  1 PLAYER',()=>{vs=false;training=false;mode='diff';menuI=diffI;snd('click')}],['VERSUS  ·  2 PLAYERS',()=>{vs=true;training=false;goSelect()}],['TRAINING ROOM',()=>{vs=false;training=true;goSelect()}]];
  case 'diff':return DIFFS.map((d,i)=>[d.name,()=>{diffI=i;S.diff=i;save();goSelect()}]);
  case 'story':return [null,null,['LET’S GO!',toVS]];
  case 'next':return [null,null,['NEXT FIGHT',toVS]];
  case 'lost':return [null,['TRY AGAIN',toVS],['MAIN MENU',toTitle]];
  case 'vsEnd':return [null,['REMATCH',startVsMatch],['MAIN MENU',toTitle]];
  case 'champion':return [null,null,['MAIN MENU',toTitle]];
  case 'paused':return [['KEEP FIGHTING',resume],['QUIT TO MENU',toTitle],training?['SKIP LESSON',()=>{resume();if(lesson+1>=LESSONS.length){mode='trainDone';menuI=1}else startLesson(lesson+1)}]:null];
  case 'trainDone':return [null,['STORY MODE',()=>{training=false;mode='diff';menuI=diffI}],['MAIN MENU',toTitle]];}return []}
function resume(){mode=prevMode||'fight';if(mode==='fight'&&!training)mus(fighters[1].ch.boss?'boss':'fight')}
function btn(r,label,on){ctx.fillStyle=on?RED:'#000';ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.font='22px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+8)}
const btR=i=>(mode==='story'||mode==='champion')?Object.assign({},BT[i],{x:BT[i].x+110}):BT[i];
function drawButtons(){buttons().forEach((b,i)=>{if(b)btn(btR(i),b[0],menuI===i)})}
function badge(cx,cy,r){ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=RED;ctx.fill();ctx.clip();if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,cx-r,cy-r,r*2,r*2);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke()}
const SLOT=i=>{const row=i<5?0:1,n=row?4:5,c=row?i-5:i,x0=W/2-(n*150-10)/2;return {x:x0+c*150,y:row?192:54,w:140,h:132}};
function blit(){ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H)}
function dim(a){q.fillStyle='rgba(0,0,0,'+a+')';q.fillRect(0,0,OW,OH)}
function render(){
  if(mode==='title'||mode==='diff'||mode==='select'||mode==='story'){stage=0;bg();dim(.55);
    if(mode==='select')for(let i=0;i<CH.length;i++){const r=SLOT(i),ch=CH[i],lk=!unlocked(i),on=sel[selStep]===i;const fx=(r.x+r.w/2)/PS,fy=(r.y+r.h-30)/PS;
      if(lk){const f={ch,pal:Object.assign({},ch.pal,{skin:'#222',top:'#222',trim:'#222',shorts:'#222',limb:'#222',hair:'#222',shoe:'#222'}),x:fx,y:fy-GY,face:1};drawFighter(f,P.idle,false)}
      else big(ch,on?costumePal(ch,cos[selStep]):ch.pal,fx,fy,1,1,on?((t>>4)%2?'ready':'idle'):'idle')}
    if(mode==='story'){const me=CH[sel[0]];big(me,costumePal(me,cos[0]),78,205,1,1.9,'win')}
    blit()}
  else if(mode==='vs'){const a=CH[sel[0]],o=CH[ladder[ladderI]];q.fillStyle='#111';q.fillRect(0,0,OW,OH);q.fillStyle=RED;q.beginPath();q.moveTo(0,0);q.lineTo(230,0);q.lineTo(170,OH);q.lineTo(0,OH);q.fill();
    for(let i=0;i<16;i++)qp(((i*37+mt*4)%460)-30,(i*29)%OH,40,2,'rgba(255,255,255,.12)');
    const sl=Math.min(1,mt/18);big(a,costumePal(a,cos[0]),-40+sl*130,200,1,1.9,'ready');let op=o.pal;if(op.top===costumePal(a,cos[0]).top&&o.style===a.style)op=costumePal(o,1);big(o,op,440-sl*130,200,-1,1.9,'ready');blit();
    txt('VS',W/2,250,110,'center','BPimperial, Impact, sans-serif',GOLD);txt(a.name,40,70,40,'left','BPimperial, Impact, sans-serif');txt(a.title,40,98,18,'left');txt(o.name,W-40,70,40,'right','BPimperial, Impact, sans-serif',o.boss?'#7fe07f':'#fff');txt(o.title,W-40,98,18,'right');
    txt(isRival(ladderI)?'RIVAL MATCH!':o.id==='troll'?'FINAL BOSS':o.boss?'BOSS FIGHT':'FIGHT '+(ladderI+1)+' OF '+ladder.length,W/2,40,24,'center','Anton, Impact, sans-serif',isRival(ladderI)||o.boss?'#ff7a5a':GOLD);
    if(mt>30){ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(W/2-300,380,600,56);wrap(o.name+': “'+o.fog+'”',W/2,404,580,22,18)}}
  else if(mode==='champion'){stage=0;bg();dim(.45);const w=fighters[0];big(w.ch,w.pal,78,208,1,1.9,'win');sparks.forEach(s=>qp(s.x,s.y,s.sz||2,s.sz||2,s.c));blit()}
  else{bg();projs.forEach(drawProj);
    const order=fighters.slice().sort((a,b)=>(a.move?1:0)-(b.move?1:0));
    order.forEach(f=>{if(f.move&&f.move.teleport&&f.mt<f.move.teleport&&f.mt>3)return;const fl=superFx&&superFx.f===f&&(t>>1)%2;drawFighter(f,poseFor(f),fl||(f.stun>0&&freeze>0&&(t>>1)%2))});
    sparks.forEach(s=>qp(s.x,s.y,s.sz||2,s.sz||2,s.c));
    if(window._fbox)fighters.forEach(f=>{const h=hurt(f);if(h){q.strokeStyle='#0f0';q.strokeRect(h.x,h.y,h.w,h.h)}});
    ctx.save();if(shake>0)ctx.translate(Math.random()*8-4,Math.random()*8-4);ctx.imageSmoothingEnabled=false;const cw=OW/cam.z,chh=OH/cam.z,sx=clamp(cam.x-cw/2,0,OW-cw),sy=clamp(cam.y,0,OH-chh);ctx.drawImage(off,sx,sy,cw,chh,0,0,W,H);ctx.restore();
    if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(flash/8)+')';ctx.fillRect(0,0,W,H)}
    if(superFx){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);txt(superFx.name+'!',W/2,200,40,'center','BPimperial, Impact, sans-serif',GOLD)}
    if(mode==='intro'||mode==='fight'||mode==='ko'||mode==='paused')hud()}
  texts.forEach(x=>{ctx.globalAlpha=Math.min(1,x.t/15);txt(x.txt,W/2,x.big?210:190,x.big?64:44,'center','BPimperial, Impact, sans-serif');if(x.sub)txt(x.sub,W/2,x.big?250:230,24,'center','Anton, Impact, sans-serif',GOLD);ctx.globalAlpha=1});
  calls.forEach(c=>{const k=c.t>45?1+(c.t-45)*.06:1;ctx.globalAlpha=Math.min(1,c.t/12);txt(c.txt,W/2,132,Math.round(30*k),'center','BPimperial, Impact, sans-serif',c.col);ctx.globalAlpha=1});
  if(mode==='title'){badge(W/2,68,46);txt('CRUSADER CLASH',W/2,166,54,'center','BPimperial, Impact, sans-serif');txt('Champions: '+champions()+'   ·   '+(S.un.grumble&&S.un.sneer?'All fighters unlocked!':'Beat Story mode to unlock secret fighters'),W/2,192,16,'center');drawButtons();
    txt(TOUCH?'Tap a button to start':'Move: arrows or WASD  ·  Bump: F or J  ·  Spike: G or K  ·  Serve: H or L  ·  Enter pauses',W/2,412,15,'center');if(!TOUCH)txt('2 players: P1 = WASD + F G H,  P2 = arrows + ,  .  /',W/2,434,15,'center')}
  if(mode==='diff'){txt('CHOOSE DIFFICULTY',W/2,120,46,'center','BPimperial, Impact, sans-serif');drawButtons();wrap(DIFFS[menuI]?DIFFS[menuI].desc:'',W/2,410,640,20,18,'center',GOLD)}
  if(mode==='select'){txt(vs&&selStep===1?'PLAYER 2: PICK YOUR FIGHTER':training?'TRAINING: PICK YOUR FIGHTER':'PICK YOUR FIGHTER',W/2,38,30,'center','BPimperial, Impact, sans-serif');
    for(let i=0;i<CH.length;i++){const r=SLOT(i),on=sel[selStep]===i,lk=!unlocked(i);ctx.strokeStyle=on?(selStep?'#7fd0ff':RED):'rgba(255,255,255,.25)';ctx.lineWidth=on?5:2;ctx.strokeRect(r.x,r.y,r.w,r.h);
      txt(lk?'???':CH[i].name,r.x+r.w/2,r.y+r.h-10,17,'center');if(lk)txt('?',r.x+r.w/2,r.y+62,40,'center','BPimperial, Impact, sans-serif','#888');if(S.champ[CH[i].id]!=null)txt('★',r.x+12,r.y+22,18,'left','Anton, Impact, sans-serif',S.champ[CH[i].id]>=2?GOLD:'#fff');
      if(vs&&selStep===1&&sel[0]===i)txt('P1',r.x+r.w-10,r.y+22,16,'right','Anton, Impact, sans-serif',RED)}
    const i=sel[selStep],c=CH[i];
    if(!unlocked(i)){txt(i===SNEER?'Beat SNEER in Story mode to unlock him.':'Beat GRUMBLE in Story mode to unlock him.',W/2,372,20,'center','Anton, Impact, sans-serif',GOLD)}
    else{txt(c.name+'  ·  '+c.title,W/2,350,22,'center','Anton, Impact, sans-serif',GOLD);['POWER','SPEED','TOUGH'].forEach((n,k)=>{const x0=W/2-300+k*210;txt(n,x0+60,378,14,'right');for(let j=0;j<5;j++){ctx.fillStyle=j<c.stats[k]?RED:'#333';ctx.fillRect(x0+68+j*22,367,18,10)}});
      txt('Special: '+c.spName+'   ·   Super: '+c.suName,W/2,404,15,'center');const nc=S.gold[c.id]?3:2;txt('Jersey: '+COSTUME[cos[selStep]]+(TOUCH?'  (tap SPIKE to change)':'  (SPIKE to change)')+(nc<3?'   ·   win on HARD for GOLD':''),W/2,428,14,'center')}
    txt(TOUCH?'◀ ▶ ▲ ▼ to choose, BUMP or tap twice to pick':'Arrows to choose, BUMP (F or J) or Enter to pick, Esc to go back',W/2,446,12,'center','Anton, Impact, sans-serif','#bbb')}
  if(mode==='story'){const me=CH[sel[0]];let s=me.boss?(me.id==='troll'?'The Crusaders kicked Grumble out of their gym. Now the Troll King wants revenge. Beat every Crusader, beat Sneer, and then face the Crusader captain himself.':'Sneer the Bandit wants to prove nobody can stop him. Not the Crusaders, not even his boss. Beat them all.')
      :'Grumble the Troll King blew his GRUMBLE FOG into the Crusaders gym. Everyone who breathes it gets grumpy and turns on their own team. Only '+me.name+' still sees clearly. Snap your teammates out of it, then chase the fog back to where it came from!';
    txt('STORY MODE  ·  '+DIFFS[diffI].name,W/2+110,54,20,'center','Anton, Impact, sans-serif',GOLD);wrap(s,W/2+110,92,460,26,20);drawButtons()}
  if(mode==='next'||mode==='lost'||mode==='vsEnd'||mode==='trainDone'){ctx.fillStyle='rgba(0,0,0,.68)';ctx.fillRect(0,0,W,H);
    if(mode==='next'){const st=story,nx=CH[ladder[ladderI]];txt(st.beat.name+' IS CLEARED!',W/2,96,38,'center','BPimperial, Impact, sans-serif','#7fe07f');let y=wrap(fighters[0].ch.name+': “'+st.quote+'”',W/2,140,640,22,18);y=wrap(st.beat.name+': “'+st.beat.clear+'”',W/2,y+4,640,22,18,'center',GOLD);
      st.unl.forEach((u,k)=>txt('NEW: '+u,W/2,y+8+k*22,18,'center','Anton, Impact, sans-serif','#7fd0ff'));txt('NEXT: '+nx.name+'  ·  '+nx.title,W/2,300,24,'center','Anton, Impact, sans-serif',nx.boss?'#7fe07f':'#fff');drawButtons()}
    else if(mode==='lost'){txt('DEFEATED!',W/2,150,48,'center','BPimperial, Impact, sans-serif');txt(fighters[1].ch.name+': “'+pick([fighters[1].ch.wins[0]])+'”',W/2,186,20,'center','Anton, Impact, sans-serif',GOLD);drawButtons()}
    else if(mode==='trainDone'){txt('TRAINING COMPLETE!',W/2,140,46,'center','BPimperial, Impact, sans-serif','#7fe07f');txt('You know every move. Time to clear the Grumble Fog!',W/2,180,20,'center');drawButtons()}
    else{txt((result.w===fighters[0]?'PLAYER 1':'PLAYER 2')+' WINS THE MATCH!',W/2,140,40,'center','BPimperial, Impact, sans-serif');txt(result.w.ch.name+': “'+result.quote+'”',W/2,180,20,'center','Anton, Impact, sans-serif',GOLD);drawButtons()}}
  if(mode==='champion'){const w=fighters[0].ch;badge(W/2+110,52,36);txt(w.boss?'STORY COMPLETE!':'CRUSADER CLASH CHAMPION!',W/2+110,122,34,'center','BPimperial, Impact, sans-serif');txt(DIFFS[diffI].name+' MODE',W/2+110,146,16,'center','Anton, Impact, sans-serif',GOLD);
    let y=wrap(w.ending,W/2+110,176,440,22,17);(story&&story.unl||[]).forEach((u,k)=>txt('NEW: '+u,W/2+110,y+4+k*22,17,'center','Anton, Impact, sans-serif','#7fd0ff'));drawButtons()}
  if(mode==='paused'){ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(0,0,W,H);txt('PAUSED',W/2,150,50,'center','BPimperial, Impact, sans-serif');drawButtons()}
}
/* ---------- menus and input ---------- */
function validBtns(){return buttons().map((b,i)=>b?i:-1).filter(i=>i>=0)}
function moveMenu(d){const v=validBtns();if(!v.length)return;let k=v.indexOf(menuI);if(k<0)k=0;else k=(k+d+v.length)%v.length;menuI=v[k];snd('key')}
function pressBtn(i){const b=buttons()[i];if(b){snd('click');b[1]()}}
function confirmSel(){const i=sel[selStep];if(!unlocked(i)){snd('wrong');return}snd('point');
  if(vs&&selStep===0){selStep=1;sel[1]=(sel[0]+1)%7;cos[1]=0;return}
  if(vs){startVsMatch();return}if(training){startTraining();return}startStory()}
function menuKey(k){
  if(mode==='select'){const c=sel[selStep];if(k==='l'){sel[selStep]=(c+CH.length-1)%CH.length;cos[selStep]=0;snd('key')}else if(k==='r'){sel[selStep]=(c+1)%CH.length;cos[selStep]=0;snd('key')}
    else if(k==='u'||k==='d'){sel[selStep]=c<5?Math.min(c+5,CH.length-1):c-5;cos[selStep]=0;snd('key')}
    else if(k==='alt'){const ch=CH[c];if(!unlocked(c))return;const n=S.gold[ch.id]?3:2;cos[selStep]=(cos[selStep]+1)%n;snd('key')}
    else if(k==='ok')confirmSel();else if(k==='back'){if(selStep===1)selStep=0;else toTitle()}return}
  if(mode==='vs'){if(k==='ok'&&mt>20){mode='intro';nextFight()}return}
  if(k==='u'||k==='l')moveMenu(-1);else if(k==='d'||k==='r')moveMenu(1);else if(k==='ok')pressBtn(menuI);else if(k==='back'){if(mode==='paused')resume();else if(mode==='diff')toTitle()}}
const MENUK={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'u',w:'u',W:'u',ArrowDown:'d',s:'d',S:'d',Enter:'ok',' ':'ok',f:'ok',F:'ok',j:'ok',J:'ok',z:'ok',Z:'ok',h:'ok',H:'ok',l:'ok',L:'ok',c:'ok',C:'ok',',':'ok','1':'ok','/':'ok',g:'alt',G:'alt',k:'alt',K:'alt',x:'alt',X:'alt','.':'alt','2':'alt',Escape:'back'};
const GAMEKEYS=new Set([...Object.keys(MAP1),...Object.keys(MAP1x),...Object.keys(MAP2),' ']);
window.addEventListener('keydown',e=>{if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('input,textarea,select'))return;
  const inFight=mode==='fight'||mode==='intro'||mode==='ko';
  if(inFight){if(GAMEKEYS.has(e.key)){keys[e.key]=true;if(!e.repeat)tapped[e.key]=1;e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur()}if((e.key==='Enter'||e.key==='p'||e.key==='P'||e.key==='Escape')&&mode==='fight'){prevMode=mode;mode='paused';menuI=0;mus(null)}return}
  const k=MENUK[e.key];if(k){e.preventDefault();if(tg&&tg!==document.body&&tg.blur)tg.blur();if(!e.repeat)menuKey(k)}});
window.addEventListener('keyup',e=>{keys[e.key]=false});window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in pad)pad[k]=false});
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,inR=b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h;
  if(mode==='fight'){if(x>W/2-50&&x<W/2+50&&y<64){prevMode='fight';mode='paused';menuI=0;mus(null)}return}
  if(mode==='select'){for(let i=0;i<CH.length;i++){if(inR(SLOT(i))){if(sel[selStep]===i)confirmSel();else{sel[selStep]=i;cos[selStep]=0;snd('key')}}}return}
  if(mode==='vs'){menuKey('ok');return}
  buttons().forEach((b,i)=>{if(b&&inR(btR(i))){menuI=i;pressBtn(i)}})});
document.querySelectorAll('#fpad [data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}pad[k]=1;tapped['pad'+k]=1;b.classList.add('on');
    if(mode!=='fight'&&mode!=='intro'&&mode!=='ko'){const mk={l:'l',r:'r',u:'u',d:'d',L:'ok',H:'alt',S:'ok'}[k];if(mk)menuKey(mk)}});
  const up=()=>{pad[k]=0;b.classList.remove('on')};['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,up));b.addEventListener('contextmenu',e=>e.preventDefault())});
/* ---------- loop ---------- */
let raf=0,last=0,acc=0;
function frame(ts){raf=0;if(!active||document.hidden){if(mode==='fight'){prevMode='fight';mode='paused';menuI=0;mus(null)}render();return}
  let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=0;if(dt>.1)dt=.1;acc+=dt;while(acc>=1/60){update();acc-=1/60}render();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active){last=performance.now();acc=0;raf=requestAnimationFrame(frame)}}
logo.onload=()=>{if(!active)return;render()};
window.FightGame={show(){active=true;render();loop()},pause(){active=false;for(const k in keys)keys[k]=false;if(mode==='fight'){prevMode='fight';mode='paused';menuI=0;mus(null)}render()},
  _s:()=>({mode,fighters,projs,sparks,texts,calls,timer,round,ladderI,ladder,sel,lesson,TS,S,cam}),
  _t:{update,render,startMatch,setDiff:d=>{fighters[1]&&(fighters[1].aiD=d)},setVs:v=>{vs=v},setTraining:v=>{training=v},ladderSet:l=>{ladder=l;ladderI=0},setLI:i=>{ladderI=i},setDiffI:i=>{diffI=i},setSel:(a,b)=>{sel=[a,b]},startStory,nextFight,startTraining,startLesson,get mode(){return mode},set mode(m){mode=m}}};
})();
