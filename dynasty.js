/* Crusaders Dynasty: a Retro Bowl-style volleyball club manager.
   Everything is saved on the player's own device (localStorage). */
(()=>{
const root=document.getElementById('dyn'); if(!root) return;
const RED='#cd0b3f', KEY='cvc-dynasty-v1';
const R=Math.random, ri=(a,b)=>a+Math.floor(R()*(b-a+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), pick=a=>a[Math.floor(R()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.floor(R()*1e6).toString(36);
const FIRST=['Aiden','Ben','Caleb','Daniel','Eli','Gabe','Isaac','Jack','Josh','Kai','Leo','Liam','Luke','Mason','Micah','Noah','Owen','Ryan','Sam','Seth','Tyler','Wyatt','Zach','Cole','Drew','Evan','Grant','Henry','Jonah','Levi','Nate','Reid','Theo','Ty','Asher','Brody','Carter','Dylan','Ethan','Finn','Jalen','Mateo','Omar','Kofi','Andre','Malik','Hugo','Rafael','Simon','Tobias'];
const LAST=['Anderson','Berg','Carlson','Dahl','Erickson','Fischer','Gunderson','Hanson','Iverson','Johnson','Kraft','Larson','Miller','Nelson','Olson','Peterson','Quinn','Rasmussen','Schmidt','Thompson','Ulrich','Vang','Walsh','Young','Zimmer','Brooks','Hayes','Lund','Moen','Sorensen','Tran','Okafor','Garcia','Nguyen','Ali','Mensah','Lopez','Reyes','Patel','Kim','Haugen','Strand','Bakke','Solberg'];
const STATS=['serve','pass','set','attack','block'], SLAB={serve:'SRV',pass:'PAS',set:'SET',attack:'ATK',block:'BLK'};
const POSNAME={S:'Setter',OH:'Outside',MB:'Middle',OPP:'Opposite',L:'Libero'}, NEED={S:1,OH:2,MB:2,OPP:1,L:1};
const WEIGHT={S:{set:.5,serve:.15,pass:.15,block:.1,attack:.1},OH:{attack:.35,pass:.3,serve:.15,block:.1,set:.1},MB:{block:.45,attack:.35,serve:.1,pass:.05,set:.05},OPP:{attack:.45,block:.25,serve:.15,pass:.1,set:.05},L:{pass:.7,serve:.2,set:.1,attack:0,block:0}};
const RIVALS=[["Prairie Storm","PRS","#3a6fd8","serve","Coach Halvorsen","We will serve you right off the court."],["Red River Rapids","RRR","#e8742a","speed","Coach Delacroix","Try to keep up."],["Badlands Bison","BAD","#8b5a2b","power","Coach Brekke","We hit hard. That is the whole plan."],["Northern Lights","NLT","#2fb37a","defense","Coach Aurdal","Nothing hits our floor."],["Dakota Dust Devils","DDD","#c9a227","block","Coach Ramirez","Welcome to the wall."],["Missouri Monarchs","MON","#7b4fd0","balanced","Coach Whitmore","Kings do not lose."],["Agassiz Lakers","AGL","#1aa3c4","scrappy","Coach Tollefson","Underdogs bite."]];
const STYLES={serve:["Big servers","Their serves are hard to pass, so expect a few aces against you."],speed:["Fast offense","Quick sets and fake-outs make their hitters hard to block."],power:["Heavy hitters","They swing hard: more kills, but more errors too."],defense:["Diggers","Nothing hits their floor easily, so your kills are harder to get."],block:["Big block","A tall front row. Hit away from the block or tip it."],balanced:["Balanced","No big weakness and no big strength."],scrappy:["Scrappy","Long rallies. They chase down every ball."]};
const SK=['k','a','b','d','as'],SKL={k:'Kills',a:'Aces',b:'Blocks',d:'Digs',as:'Assists'},REC_MIN={k:8,a:3,b:3,d:8,as:14};
const blank=()=>({k:0,a:0,b:0,d:0,as:0,mp:0});
const UPG={train:['Training Facility','Players improve more every offseason and can pick up skill during the season.'],coach:['Coaching Staff','Bigger sweet spots on serves, spikes and blocks, and a small edge in simmed matches.'],recruit:['Recruiting Network','More prospects to choose from, and better ones.'],fans:['Fan Section','Earn extra coins for every win.']};
const UPCOST=[0,4,8,14,22]; // cost to go from level i to i+1
const STARCOST=[0,0,2,4,7,10];
const ovr=p=>Math.round(STATS.reduce((s,k)=>s+p.r[k]*(WEIGHT[p.pos][k]||0),0));
const mf=p=>0.9+0.15*p.morale/100;
const eff=(p,k)=>p.r[k]*mf(p);

let S=null, view='home', active=false, confirmReset=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{const v=localStorage.getItem(KEY);return v?migrate(JSON.parse(v)):null}catch(e){return null}};
/* older saves get the new pieces filled in, so nobody loses their dynasty */
function migrate(d){if(!d||!d.teams)return d;
  d.teams.forEach((t,i)=>{if(i>0&&!t.style){const r=RIVALS.find(x=>x[0]===t.name)||RIVALS[(i-1)%RIVALS.length];t.style=r[3];t.coach=r[4];t.quote=r[5]}});
  const fill=p=>{p.ss=p.ss||blank();p.cs=p.cs||blank();p.awards=p.awards||[]};(d.roster||[]).forEach(fill);
  d.h2h=d.h2h||{};d.rec=d.rec||{match:{},season:{}};d.alumni=d.alumni||[];d.news=d.news||[];if(d.nemesis==null)d.nemesis=-1;if(d.event===undefined)d.event=null;d.eventMsg=d.eventMsg||'';if(d.boost===undefined)d.boost=null;d.trophy=!!d.trophy;d.v=2;return d}
function news(m){S.news.unshift({w:S.phase==='offseason'?'Offseason':S.phase==='playoffs'?'Playoffs':'Week '+(S.week+1),m});S.news=S.news.slice(0,8)}
const pname=p=>p.first+' '+p.last;

function usedNums(){return new Set(S.roster.map(p=>p.num))}
function makePlayer(pos,grade,base,pot){
  const r={};STATS.forEach(k=>{const w=WEIGHT[pos][k]||0;r[k]=clamp(Math.round(base-12+w*40+ri(-8,8)+(grade-6)*2),15,99)});
  let num;const used=S?usedNums():new Set();do{num=ri(1,30)}while(used.has(num));
  return {id:uid(),first:pick(FIRST),last:pick(LAST),pos,grade,r,pot:pot||ri(1,5),morale:70+ri(-8,8),starter:false,num,xt:0,games:0,ss:blank(),cs:blank(),awards:[],inj:0};
}
function seasonLabel(){return S.year+'–'+String(S.year+1).slice(2)}
function newDynasty(){
  S={v:2,year:2026,season:1,coins:5,upg:{train:1,coach:1,recruit:1,fans:1},roster:[],teams:[],week:0,phase:'season',sched:[],playoff:null,history:[],settings:{len:15},results:[],pros:[],off:null,dinnerWeek:-1,titles:0,h2h:{},rec:{match:{},season:{}},alumni:[],news:[],nemesis:-1,event:null,eventMsg:'',boost:null,trophy:false};
  const plan=[['S',10],['S',7],['OH',11],['OH',9],['OH',7],['MB',10],['MB',8],['OPP',9],['L',10],['L',6]];
  plan.forEach(([pos,g])=>S.roster.push(makePlayer(pos,g,40+ri(0,8))));
  const rs=[49,52,54,56,58,60,63].sort(()=>R()-.5);
  S.teams=[{name:'Crusaders',short:'CRU',color:RED,rating:0}].concat(RIVALS.map((t,i)=>({name:t[0],short:t[1],color:t[2],rating:rs[i],style:t[3],coach:t[4],quote:t[5]})));
  S.roster.forEach(p=>{p.ss=blank();p.cs=blank();p.awards=[]});news('A new era begins. Welcome to the Crusaders, Coach!');
  startSeason(true);
}
function startSeason(first){
  if(!first){S.year++;S.season++;const lastChamp=S.history[0]&&S.history[0].champ;
    S.teams.forEach((t,i)=>{if(i>0){let d=ri(-2,3);if(t.name===lastChamp)d+=2;if(t.rating<50)d+=2;t.rating=clamp(t.rating+d,40,92)}});
    S.roster.forEach(p=>{p.ss=blank()});news('The '+seasonLabel()+' season is here. '+S.teams.slice(1).sort((a,b)=>b.rating-a.rating)[0].name+' are the favorites.')}
  S.teams.forEach(t=>{t.w=0;t.l=0;t.sw=0;t.sl=0});
  S.sched=roundRobin(8);S.week=0;S.phase='season';S.playoff=null;S.results=[];S.dinnerWeek=-1;
  S.roster.forEach(p=>{p.xt=0;p.morale=clamp(Math.round(p.morale*0.5+35),40,90)});
  ensureRoster();autoLineup();save();
}
function roundRobin(n){const a=[...Array(n).keys()],rounds=[];for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++)pr.push([a[i],a[n-1-i]]);rounds.push(pr);a.splice(1,0,a.pop())}return rounds.sort(()=>R()-.5)}
function ensureRoster(){for(const pos in NEED){let have=S.roster.filter(p=>p.pos===pos).length;while(have<NEED[pos]){S.roster.push(Object.assign(makePlayer(pos,9,32,ri(1,2)),{walkon:true}));have++}}}
function autoLineup(){S.roster.forEach(p=>p.starter=false);for(const pos in NEED){S.roster.filter(p=>p.pos===pos&&!p.inj).sort((a,b)=>ovr(b)*mf(b)-ovr(a)*mf(a)).slice(0,NEED[pos]).forEach(p=>p.starter=true)}}
function starters(){const st=S.roster.filter(p=>p.starter),g=pos=>st.filter(p=>p.pos===pos).sort((a,b)=>ovr(b)-ovr(a));
  const oh=g('OH'),mb=g('MB');return {S:g('S')[0],OH1:oh[0],OH2:oh[1],MB1:mb[0],MB2:mb[1],OPP:g('OPP')[0],L:g('L')[0]}}
function teamOvr(){const st=S.roster.filter(p=>p.starter);return Math.round(st.reduce((s,p)=>s+ovr(p),0)/st.length)}
function chem(){const st=S.roster.filter(p=>p.starter);return Math.min(100,Math.round(st.reduce((s,p)=>s+p.morale,0)/st.length)+(st.some(p=>p.captain)?3:0))}
function ourStrength(){return teamOvr()*(0.9+0.15*chem()/100)+(S.upg.coach-1)*1.2}
function strength(i){return i===0?ourStrength():S.teams[i].rating}
function simMatch(a,b){const pa=1/(1+Math.exp(-(strength(a)-strength(b))/7));const s=[0,0];while(s[0]<2&&s[1]<2){if(R()<pa)s[0]++;else s[1]++}return s}
function record(a,b,s){const A=S.teams[a],B=S.teams[b];A.sw+=s[0];A.sl+=s[1];B.sw+=s[1];B.sl+=s[0];if(s[0]>s[1]){A.w++;B.l++}else{B.w++;A.l++}}
function standings(){return S.teams.map((t,i)=>({...t,i})).sort((x,y)=>(y.w-x.w)||((y.sw-y.sl)-(x.sw-x.sl))||(y.rating-x.rating))}

/* what is our next match? */
function nextGame(){
  if(S.phase==='season'){const pr=S.sched[S.week].find(p=>p.includes(0));return {opp:pr[0]===0?pr[1]:pr[0],label:'Week '+(S.week+1)+' of 7'}}
  if(S.phase==='playoffs'){const po=S.playoff;const m=po.stage==='semi'?po.semis.find(p=>p.includes(0)):po.final;if(m&&m.includes(0))return {opp:m[0]===0?m[1]:m[0],label:po.stage==='semi'?'Playoff semifinal':'Championship final'}}
  return null;
}
function synthStats(s){const ps={},st=S.roster.filter(p=>p.starter),len=S.settings.len;let P=0;for(let i=0;i<s[0];i++)P+=len;for(let i=0;i<s[1];i++)P+=Math.round(len*0.72);
  const give=(n,pool,key)=>{const w=pool.map(([p,x])=>x),tot=w.reduce((a,b)=>a+b,0);if(!tot)return;for(let i=0;i<n;i++){let r=R()*tot;for(let j=0;j<pool.length;j++){r-=w[j];if(r<=0){const id=pool[j][0].id;(ps[id]||(ps[id]={k:0,a:0,b:0,d:0,as:0}))[key]++;break}}}};
  const kills=Math.round(P*0.5);give(kills,st.filter(p=>p.pos!=='L'&&p.pos!=='S').map(p=>[p,Math.pow(p.r.attack,2)*(p.pos==='MB'?0.7:1.15)]),'k');
  give(Math.round(P*0.08),st.filter(p=>p.pos!=='L').map(p=>[p,Math.pow(p.r.serve,2)]),'a');
  give(Math.round(P*0.1),st.filter(p=>p.pos==='MB'||p.pos==='OPP'||p.pos==='OH').map(p=>[p,Math.pow(p.r.block,2)*(p.pos==='MB'?1.6:1)]),'b');
  give(Math.round(P*0.85),st.filter(p=>p.pos!=='MB').map(p=>[p,Math.pow(p.r.pass,2)*(p.pos==='L'?2.2:1)]),'d');
  const se=st.find(p=>p.pos==='S');if(se)(ps[se.id]||(ps[se.id]={k:0,a:0,b:0,d:0,as:0})).as+=Math.round(kills*0.88);return ps}
function commitStats(ps,played,oppName){S.roster.forEach(p=>{if(p.starter){p.ss.mp++;p.cs.mp++}});
  const top={};
  for(const id in ps){const p=S.roster.find(x=>x.id===id);if(!p)continue;const o=ps[id];
    SK.forEach(k=>{p.ss[k]+=o[k];p.cs[k]+=o[k];if(!top[k]||o[k]>top[k].v)top[k]={v:o[k],p}})}
  if(played)SK.forEach(k=>{const t=top[k];if(t&&t.v>=REC_MIN[k]&&t.v>((S.rec.match[k]||{}).v||0)){S.rec.match[k]={v:t.v,n:pname(t.p),y:seasonLabel(),o:oppName};news('CLUB RECORD! '+pname(t.p)+' had '+t.v+' '+SKL[k].toLowerCase()+' against '+oppName+'.')}})}
function applyOurResult(opp,s,played,ps){
  const win=s[0]>s[1];const oN=S.teams[opp].name;commitStats(ps||synthStats(s),played,oN);
  const h=S.h2h[opp]||(S.h2h[opp]={w:0,l:0});if(win)h.w++;else h.l++;
  let nb=0;if(win&&S.nemesis===opp){nb=2;news('You beat your nemesis, '+oN+'! The gym went wild.')}
  if(!win&&S.nemesis!==opp&&h.l-h.w>=2){S.nemesis=opp;news(oN+' have beaten you '+h.l+' times. They are your NEMESIS now.')}
  if(S.boost&&S.boost.opp===opp)S.boost=null;
  S.roster.forEach(p=>{if(p.inj>0){p.inj--;if(p.inj===0)news(pname(p)+' is healthy and back at practice.')}});
  if(S.phase==='season')record(0,opp,s);
  const bonus=(win?3+(S.upg.fans-1)+(S.phase==='playoffs'?3:0):1)+nb;S.coins+=bonus;
  S.roster.forEach(p=>{if(p.starter){p.morale=clamp(p.morale+(win?6:-4),20,100);p.games++}else p.morale=clamp(p.morale+(win?-1:-4),20,100);
    if(p.starter&&R()<0.06*S.upg.train){const k=pick(STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.1));p.r[k]=clamp(p.r[k]+1,15,99)}});
  S.results.unshift({opp:S.teams[opp].short,s,win,stage:S.phase==='playoffs'?S.playoff.stage:'wk'+(S.week+1),played});
  return bonus;
}
function advanceAfterOurMatch(opp,s){
  if(S.phase==='season'){
    S.sched[S.week].forEach(([a,b])=>{if(a!==0&&b!==0){const r=simMatch(a,b);record(a,b,r);const w=r[0]>r[1]?a:b,l=w===a?b:a;if(S.teams[l].rating-S.teams[w].rating>=7)news('Upset! '+S.teams[w].name+' knocked off '+S.teams[l].name+'.')}});
    S.week++;
    if(S.week>=7)startPlayoffs();
  }else if(S.phase==='playoffs')playoffResult(opp,s);
  if(S.phase!=='offseason'&&!S.event&&R()<0.45)makeEvent();
  save();
}
function startPlayoffs(){window.Snd&&Snd.preload&&Snd.preload('fanfare');const st=standings();const seeds=st.slice(0,4).map(t=>t.i);S.playoff={seeds,semis:[[seeds[0],seeds[3]],[seeds[1],seeds[2]]],winners:[],final:null,champ:null,stage:'semi',finalScore:null};S.phase='playoffs';
  if(!seeds.includes(0))simRestOfPlayoffs()}
function playoffResult(opp,s){const po=S.playoff;if(s[0]<s[1]&&S.nemesis!==opp){S.nemesis=opp;news(S.teams[opp].name+' ended your season. They are your NEMESIS now.')}else if(s[0]>s[1]&&S.nemesis===opp&&po.stage==='final'){S.nemesis=-1}
  if(po.stage==='semi'){po.semis.forEach(m=>{if(m.includes(0))po.winners.push(s[0]>s[1]?0:opp);else{const r=simMatch(m[0],m[1]);po.winners.push(r[0]>r[1]?m[0]:m[1])}});po.final=po.winners.slice(0,2);po.stage='final';
    if(!po.final.includes(0))simRestOfPlayoffs()}
  else if(po.stage==='final'){po.champ=s[0]>s[1]?0:opp;po.finalScore=s;endSeason()}
}
function simRestOfPlayoffs(){const po=S.playoff;
  if(po.stage==='semi'){po.winners=po.semis.map(m=>{const r=simMatch(m[0],m[1]);return r[0]>r[1]?m[0]:m[1]});po.final=po.winners;po.stage='final'}
  if(po.stage==='final'){const r=simMatch(po.final[0],po.final[1]);po.champ=r[0]>r[1]?po.final[0]:po.final[1];po.finalScore=r}
  endSeason();
}
function endSeason(){
  const us=S.teams[0],po=S.playoff;const champ=po.champ===0;const made=po.seeds.includes(0);
  const result=champ?'Champions':po.final&&po.final.includes(0)?'Runner-up':made?'Semifinal':'Missed playoffs';
  if(champ){S.coins+=10;S.titles++}
  const aw=[],best=(fn,t)=>{const c=S.roster.slice().sort((a,b)=>fn(b)-fn(a))[0];if(c&&fn(c)>0){aw.push({t,n:pname(c),pos:c.pos,v:Math.round(fn(c))});c.awards.push(t+' '+seasonLabel())}};
  best(p=>p.ss.k+1.4*p.ss.a+1.4*p.ss.b+0.35*p.ss.d+0.3*p.ss.as,'MVP');best(p=>p.ss.a,'Ace of the Year');best(p=>p.ss.b,'The Wall');best(p=>p.ss.d,'Iron Floor');best(p=>p.ss.as,'Floor General');
  SK.forEach(k=>{const p=S.roster.slice().sort((a,b)=>b.ss[k]-a.ss[k])[0];if(p&&p.ss[k]>((S.rec.season[k]||{}).v||0)&&p.ss[k]>=REC_MIN[k]*3){S.rec.season[k]={v:p.ss[k],n:pname(p),y:seasonLabel()};news('Season record! '+pname(p)+' finished with '+p.ss[k]+' '+SKL[k].toLowerCase()+'.')}});
  S.history.unshift({year:seasonLabel(),w:us.w,l:us.l,result,champ:S.teams[po.champ].name,awards:aw,score:po.finalScore,vs:po.final?S.teams[po.final[0]===po.champ?po.final[1]:po.final[0]].name:''});
  news(champ?'CHAMPIONS! The Crusaders win the '+seasonLabel()+' title!':S.teams[po.champ].name+' won the title. Your finish: '+result+'.');
  // offseason: graduate, progress, prospects
  const grads=S.roster.filter(p=>p.grade>=12);grads.forEach(p=>S.alumni.unshift({n:pname(p),pos:p.pos,cs:p.cs,awards:p.awards,y:seasonLabel()}));S.alumni=S.alumni.slice(0,60);
  S.roster=S.roster.filter(p=>p.grade<12);
  const gains=[];
  S.roster.forEach(p=>{p.grade++;const g=ri(1,3)+p.pot+(S.upg.train-1);const keys=STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.1);
    for(let i=0;i<g;i++){const k=pick(keys);p.r[k]=clamp(p.r[k]+1,15,99)}gains.push({name:p.first+' '+p.last,g})});
  S.pros=makeProspects();S.phase='offseason';S.off={result,grads:grads.map(p=>p.first+' '+p.last+' ('+POSNAME[p.pos]+')'),gains,champ:S.teams[po.champ].name,awards:aw};
  S.roster.forEach(p=>{p.captain=false});S.event=null;S.boost=null;S.trophy=champ;view=champ?'trophy':'offseason';save();
}
function makeProspects(){const n=4+S.upg.recruit;const out=[];for(let i=0;i<n;i++){const stars=clamp(ri(1,3)+Math.floor(R()*S.upg.recruit/2),1,5);const pos=pick(['S','OH','OH','MB','MB','OPP','L']);
  out.push(Object.assign(makePlayer(pos,ri(6,9),30+stars*6+ri(0,4),clamp(stars+ri(-1,1),1,5)),{stars,cost:STARCOST[stars]}))}return out.sort((a,b)=>b.stars-a.stars)}


/* ---------- things that happen between matches ---------- */
const nextOpp=()=>{const g=nextGame();return g?g.opp:-1};
const mor=(p,n)=>{p.morale=clamp(p.morale+n,20,100)},allMor=n=>S.roster.forEach(p=>mor(p,n)),mainUp=(p,n)=>STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.25).forEach(k=>p.r[k]=clamp(p.r[k]+n,15,99));
const EVENTS={
 minutes:{make(){const c=S.roster.filter(p=>!p.starter&&!p.inj&&!p.walkon).sort((a,b)=>ovr(b)-ovr(a))[0];if(!c)return null;return {pid:c.id,title:'Asking for more minutes',text:'#'+c.num+' '+pname(c)+' stops by your office. He wants to start.',opts:['Start him next match','Tell him to earn it in practice']}},
   go(e,i,p){if(i===0){const out=S.roster.filter(x=>x.starter&&x.pos===p.pos).sort((a,b)=>ovr(a)-ovr(b))[0];if(out){out.starter=false;mor(out,-8)}p.starter=true;mor(p,15);return pname(p)+' is in the starting lineup.'+(out?' '+pname(out)+' is not thrilled about sitting.':'')}
     mor(p,-6);mainUp(p,2);return pname(p)+' was frustrated, but he worked harder in practice (+2 to his main skills).'}},
 interview:{make(){return {title:'The local paper calls',text:'A reporter wants a quote about your team.',opts:['Give credit to your players','Promise a win next match']}},
   go(e,i){if(i===0){allMor(5);return 'Your players read it and loved it (+5 morale for everyone).'}const o=nextOpp();S.coins+=2;if(o>0)S.boost={opp:o,v:4};return 'Ticket sales jumped (+2 coins), but '+(o>0?S.teams[o].name:'your next opponent')+' pinned the article up in their locker room.'}},
 ankle:{make(){const c=S.roster.filter(p=>p.starter&&!p.inj&&S.roster.filter(x=>x.pos===p.pos&&!x.inj).length>NEED[p.pos]);if(!c.length)return null;const p=pick(c);return {pid:p.id,title:'Rolled ankle',text:pname(p)+' rolled his ankle at practice.',opts:['Rest him for 2 matches','Tape it up and play']}},
   go(e,i,p){if(i===0){p.inj=2;fixLineup();return pname(p)+' will rest for 2 matches. Smart and safe.'}if(R()<0.5)return 'Lucky break. '+pname(p)+' feels fine.';p.inj=4;fixLineup();return 'Ouch, it got worse. '+pname(p)+' is out for 4 matches.'}},
 trash:{make(){const o=nextOpp();if(o<1)return null;return {opp:o,title:'Trash talk',text:'A '+S.teams[o].name+' player posted that the Crusaders are soft.',opts:['Stay classy and let your play talk','Fire back online']}},
   go(e,i){if(i===0){allMor(4);return 'Your team ignored it and focused on practice (+4 morale).'}allMor(7);S.boost={opp:e.opp,v:5};return 'Your guys are fired up (+7 morale), but now '+S.teams[e.opp].name+' are fired up too.'}},
 grumble:{make(){return {title:'Grumbling in the locker room',text:'A few players are complaining about practice and playing time.',opts:['Call a team meeting','Ignore it']}},
   go(e,i){if(i===0){S.roster.forEach(p=>{p.morale=clamp(Math.max(p.morale,62)+3,20,100)});return 'Everyone said their piece, and the team came out closer.'}allMor(-6);return 'The grumbling spread (-6 morale for everyone).'}},
 extra:{make(){if(S.coins<2)return null;const p=S.roster.filter(p=>p.starter).sort((a,b)=>ovr(b)-ovr(a))[ri(0,2)];if(!p)return null;return {pid:p.id,title:'Extra reps',text:pname(p)+' asks if the gym can stay open late so he can get extra reps.',opts:['Open the gym (2 coins)','Not tonight']}},
   go(e,i,p){if(i===0){if(S.coins<2)return 'You did not have the coins.';S.coins-=2;mainUp(p,3);mor(p,5);return pname(p)+' put in the work (+3 to his main skills).'}mor(p,-3);return pname(p)+' went home a little disappointed.'}},
 storm:{make(){return {title:'Blizzard!',text:'A North Dakota blizzard cancels practice.',opts:['Hold a film session online','Enjoy a snow day']}},
   go(e,i){if(i===0){const se=S.roster.find(p=>p.starter&&p.pos==='S');if(se)se.r.set=clamp(se.r.set+2,15,99);S.roster.filter(p=>p.starter&&p.pos!=='L').forEach(p=>{p.r.attack=clamp(p.r.attack+1,15,99)});return 'Film made everyone smarter (+1 attack for your starters, +2 setting for your setter).'}allMor(7);return 'Sledding and hot chocolate (+7 morale for everyone).'}},
 alumni:{make(){return {title:'Alumni donation',text:'Former Crusaders chipped in to support the club.',opts:['Thank them at the next match']}},go(){S.coins+=4;allMor(2);return '+4 coins. The alumni got a standing ovation.'}},
 scout:{make(){const c=S.roster.filter(p=>p.starter&&p.grade>=11);if(!c.length)return null;const p=pick(c);return {pid:p.id,title:'College scout',text:'A college coach is coming to watch '+pname(p)+'.',opts:['Tell him','Keep it quiet']}},
   go(e,i,p){if(i===1){mor(p,4);return pname(p)+' played relaxed and found out afterward.'}if(R()<0.6){mor(p,15);return pname(p)+' is pumped (+15 morale).'}mor(p,-8);return 'The pressure got to '+pname(p)+' (-8 morale).'}},
 captain:{make(){if(S.roster.some(p=>p.captain))return null;const c=S.roster.filter(p=>p.starter).sort((a,b)=>(b.grade-a.grade)||(b.morale-a.morale)).slice(0,2);if(c.length<2)return null;return {pids:c.map(p=>p.id),title:'Name a captain',text:'The team wants a captain for the season. Who will you choose?',opts:c.map(p=>'#'+p.num+' '+pname(p))}},
   go(e,i){const p=S.roster.find(x=>x.id===e.pids[i]);if(!p)return '';p.captain=true;mor(p,10);return pname(p)+' is your captain. A good leader lifts the whole team (+3 chemistry).'}},
 camp:{make(){return {title:'Youth camp',text:'Local kids want the Crusaders to run a Saturday camp.',opts:['Run the camp','Skip it this time']}},go(e,i){if(i===1)return 'Maybe next time.';S.coins+=3;allMor(3);return 'The kids loved it, and the club earned 3 coins (+3 morale).'}}
};
function makeEvent(){const ids=Object.keys(EVENTS).sort(()=>R()-.5);for(const id of ids){if(id===S.lastEvent)continue;const e=EVENTS[id].make();if(e){S.event=Object.assign({id},e);S.lastEvent=id;return}}}
function fixLineup(){S.roster.forEach(p=>{if(p.starter&&p.inj){p.starter=false;const sub=S.roster.filter(x=>!x.starter&&!x.inj&&x.pos===p.pos).sort((a,b)=>ovr(b)-ovr(a))[0];if(sub)sub.starter=true}})}

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
.dyn{background:#0d0d10;color:#fff;border:4px solid #000;border-radius:18px;padding:clamp(12px,2.5vw,20px);font-family:Montserrat,system-ui,sans-serif}
.dyn h3{font:400 clamp(26px,4vw,36px)/1.05 BPimperial,Impact,sans-serif;margin:0 0 8px;color:#fff}
.dyn h4{font:400 20px Anton,Impact,sans-serif;letter-spacing:.05em;text-transform:uppercase;margin:16px 0 8px;color:#fff}
.dyn p{margin:0 0 10px}
.dhead{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;border-bottom:2px solid #333;padding-bottom:10px;margin-bottom:12px}
.dhead .ttl{font:italic 400 24px BPimperial,Impact,sans-serif}
.dhead .meta{font:400 17px Anton,Impact,sans-serif;letter-spacing:.04em}
.dnav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.dbtn{font:400 16px Anton,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;background:${RED};color:#fff;border:2px solid ${RED};border-radius:10px;min-height:44px;padding:0 16px;cursor:pointer}
.dbtn.alt{background:#000;border-color:#fff}
.dbtn.sm{min-height:36px;font-size:14px;padding:0 10px}
.dbtn.on{background:#fff;color:#000;border-color:#fff}
.dbtn[disabled]{opacity:.4;cursor:default}
.dbtn:focus-visible{outline:3px solid #fff;outline-offset:2px}
.dcard{background:#18181d;border-radius:14px;padding:16px;margin-bottom:12px}
.dvs{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center;text-align:center;margin:10px 0 14px}
.dvs .tm{font:400 22px Anton,Impact,sans-serif;letter-spacing:.03em}
.dvs .v{font:400 28px BPimperial,Impact,sans-serif;color:${RED}}
.drow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.dtbl{width:100%;border-collapse:collapse;font-size:14px}
.dtbl th{font:400 14px Anton,Impact,sans-serif;letter-spacing:.05em;text-align:left;padding:6px;border-bottom:2px solid #333}
.dtbl td{padding:7px 6px;border-bottom:1px solid #2a2a30;vertical-align:middle}
.dtbl tr.me td{background:#2a0a14}
.dwrap{overflow-x:auto}
.mb{display:inline-block;width:60px;height:8px;background:#333;border-radius:4px;overflow:hidden;vertical-align:middle}.mb i{display:block;height:100%;background:${RED}}
.tag{display:inline-block;font:400 12px Anton,Impact,sans-serif;letter-spacing:.06em;padding:2px 6px;border-radius:6px;background:${RED};color:#fff}
.tag.b{background:#000;border:1px solid #fff}
.stars{color:${RED};letter-spacing:1px}
.face{width:48px;height:48px;image-rendering:pixelated;border-radius:8px;background:#2a2a30;float:left;margin-right:10px}
.dgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.dstage{position:relative;border-radius:14px;overflow:hidden;border:3px solid #000;background:#000;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.dstage canvas{display:block;width:100%;height:auto;aspect-ratio:16/9}
.dsmall{font-size:13px}
.devent{border:2px solid #f2c230}
.dnews{margin:0;padding-left:18px}.dnews li{margin:3px 0}
.dtro{display:flex;flex-wrap:wrap;gap:12px}.tro{text-align:center}
`;document.head.appendChild(css);

/* ---------- DOM views ---------- */
/* ---------- pixel faces (generated from each player's id, so they never change) ---------- */
const SKIN=['#f6d7c3','#ecc3a3','#dcaa84','#c58d62','#a06c47','#7d5135','#5c3b26'];
const HAIR=['#161616','#2e2118','#4a2e1b','#6e4423','#a0682f','#d1ac6b','#e8d39c','#8b2f1c'];
function seeded(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
function faceOf(p){if(!p._f){const r=seeded(String(p.id));const skin=Math.floor(r()*SKIN.length);let hair=Math.floor(r()*HAIR.length);if(skin>=4&&r()<0.7)hair=Math.floor(r()*3);
  Object.defineProperty(p,'_f',{value:{skin,hair,style:Math.floor(r()*7),band:r()<0.22,brow:r()<0.6},enumerable:false})}return p._f}
function shade(hex,k){const n=parseInt(hex.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
function drawFace(c,x,y,s,p,jersey){
  const f=faceOf(p),sk=SKIN[f.skin],hr=HAIR[f.hair],px=(cx,cy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+cx*s,y+cy*s,w*s,h*s)};
  px(2,13,12,3,jersey||RED);px(6,13,4,1,'#fff');px(6,12,4,1,shade(sk,.85));            // jersey, collar, neck
  px(4,3,8,9,sk);px(3,6,1,3,sk);px(12,6,1,3,sk);px(5,12,6,0,sk);                 // head + ears
  px(4,11,8,1,shade(sk,.92));
  const st=f.style;                                                              // hair
  if(st===0){px(4,2,8,2,hr);px(4,4,1,2,hr);px(11,4,1,2,hr)}
  else if(st===1){px(4,2,8,1,hr);px(4,3,8,1,shade(hr,1.15))}
  else if(st===2){px(4,1,8,3,hr);px(3,2,1,3,hr);px(12,2,1,3,hr);px(5,0,2,1,hr);px(9,0,2,1,hr)}
  else if(st===3){px(4,2,8,2,hr);px(3,3,1,5,hr);px(12,3,1,5,hr);px(4,4,2,1,hr)}
  else if(st===4){px(5,2,6,1,shade(sk,.8))}
  else if(st===5){px(4,0,8,4,hr)}
  else{px(4,2,8,2,hr);px(8,4,4,1,hr);px(11,4,1,2,hr)}
  if(f.band){px(4,4,8,1,RED);px(3,4,1,1,RED);px(12,4,1,1,RED)}
  if(f.brow)px(5,6,2,1,shade(hr,.8)),px(9,6,2,1,shade(hr,.8));
  px(5,7,2,1,'#fff');px(9,7,2,1,'#fff');px(6,7,1,1,'#111');px(10,7,1,1,'#111');   // eyes
  px(7,8,2,2,shade(sk,.85));                                                     // nose
  const m=p.morale;                                                              // mouth shows mood
  if(m>=70){px(5,10,1,1,'#3a1010');px(10,10,1,1,'#3a1010');px(6,11,4,1,'#3a1010')}
  else if(m>=45){px(6,10,4,1,'#3a1010')}
  else{px(6,10,4,1,'#3a1010');px(5,11,1,1,'#3a1010');px(10,11,1,1,'#3a1010')}
}
function paintFaces(){root.querySelectorAll('canvas[data-fid]').forEach(cv=>{const id=cv.dataset.fid;const p=S.roster.find(x=>x.id===id)||S.pros.find(x=>x.id===id);if(!p)return;const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);drawFace(c,0,0,cv.width/16,p)})}
const faceTag=p=>`<canvas class="face" width="48" height="48" data-fid="${p.id}" aria-hidden="true"></canvas>`;
function stars(n){return '<span class="stars" aria-label="'+n+' stars">'+'★'.repeat(n)+'</span><span style="opacity:.35">'+'★'.repeat(5-n)+'</span>'}
function mbar(v){return '<span class="mb" title="'+v+'"><i style="width:'+v+'%"></i></span>'}
function header(){const us=S.teams[0];return `<div class="dhead"><span class="ttl">Crusaders Dynasty</span><span class="meta">${seasonLabel()} · ${us.w}–${us.l} · ${S.coins} coins</span></div>`}
function nav(){const items=S.phase==='offseason'?[['offseason','Offseason'],['roster','Roster'],['upgrades','Upgrades'],['history','History']]:[['home','Next match'],['roster','Roster'],['standings','Standings'],['upgrades','Upgrades'],['history','History']];
  return '<div class="dnav">'+items.map(([v,l])=>`<button class="dbtn sm ${view===v?'on':'alt'}" data-view="${v}">${l}</button>`).join('')+'</div>'}
function render(){
  if(!S){root.innerHTML=`<div class="dcard" style="text-align:center"><h3>Crusaders Dynasty</h3><p>Build North Dakota's boys volleyball powerhouse. Win matches, recruit players, upgrade your club and chase championships, season after season.</p><button class="dbtn" data-act="new">Start a new dynasty</button></div>`;return}
  if(view==='match'){renderMatch();return}
  let h=header()+nav();
  if(view==='home')h+=homeView();else if(view==='roster')h+=rosterView();else if(view==='standings')h+=standingsView();else if(view==='upgrades')h+=upgradesView();else if(view==='history')h+=historyView();else if(view==='offseason')h+=offseasonView();else if(view==='result')h=header()+resultView();else if(view==='trophy')h=header()+trophyView();
  root.innerHTML=h;paintFaces();if(view==='trophy')startTrophy();
}
function homeView(){
  const g=nextGame();if(!g){view=S.phase==='offseason'?'offseason':'home';return S.phase==='offseason'?offseasonView():''}
  const o=S.teams[g.opp];const dinner=S.dinnerWeek===S.week+(S.phase==='playoffs'?100:0);
  const h2=S.h2h[g.opp]||{w:0,l:0},sty=STYLES[o.style]||STYLES.balanced,nem=S.nemesis===g.opp,boost=S.boost&&S.boost.opp===g.opp;
  let ev='';if(S.event){const e=S.event;ev=`<div class="dcard devent"><h4 style="margin-top:0">${esc(e.title)}</h4><p>${esc(e.text)}</p><div class="drow">${e.opts.map((l,i)=>`<button class="dbtn sm ${i?'alt':''}" data-act="ev" data-i="${i}">${esc(l)}</button>`).join('')}</div></div>`}
  else if(S.eventMsg)ev=`<div class="dcard devent"><p style="margin:0">${esc(S.eventMsg)}</p></div>`;
  const nw=S.news.length?`<div class="dcard"><h4 style="margin-top:0">Club news</h4><ul class="dnews">${S.news.slice(0,5).map(n=>`<li><span class="dsmall" style="opacity:.7">${esc(n.w)}:</span> ${esc(n.m)}</li>`).join('')}</ul></div>`:'';
  let recent=S.results.slice(0,4).map(r=>`<li>${r.win?'<b>W</b>':'L'} ${r.s[0]}–${r.s[1]} vs ${esc(r.opp)}${r.played?'':' <span class="dsmall">(simmed)</span>'}</li>`).join('');
  return ev+`<div class="dcard"><h4 style="margin-top:0">${g.label}${nem?' <span class="tag">NEMESIS</span>':''}</h4>
  <div class="dvs"><div><div class="tm">Crusaders</div><div class="dsmall">Team ${teamOvr()} · Chemistry ${chem()}</div></div><div class="v">VS</div><div><div class="tm">${esc(o.name)}</div><div class="dsmall">Team ${o.rating} · ${o.w}–${o.l}</div></div></div>
  <p class="dsmall" style="text-align:center"><b>Scouting report: ${sty[0]}.</b> ${sty[1]}<br>${esc(o.coach)}: “${esc(o.quote)}”<br>All-time vs ${esc(o.short)}: ${h2.w}–${h2.l}${boost?' · <b>They are fired up for this one.</b>':''}</p>
  <div class="drow" style="justify-content:center"><button class="dbtn" data-act="play" ${S.event?'disabled':''}>Play match</button><button class="dbtn alt" data-act="sim" ${S.event?'disabled':''}>Sim match</button></div>${S.event?'<p class="dsmall" style="text-align:center;margin:8px 0 0">Make your decision above first.</p>':''}</div>
  <div class="dcard"><h4 style="margin-top:0">Team chemistry: ${chem()}</h4><p class="dsmall">Happy players play better. Starters get happier when you win. Bench players get restless.</p>
  <button class="dbtn sm" data-act="dinner" ${dinner||S.coins<2?'disabled':''}>Team dinner (2 coins): +8 morale for everyone</button></div>
  <div class="dcard"><h4 style="margin-top:0">Settings</h4><div class="drow"><span>Points per set:</span><button class="dbtn sm ${S.settings.len===11?'on':'alt'}" data-act="len11">11 (quick)</button><button class="dbtn sm ${S.settings.len===15?'on':'alt'}" data-act="len15">15</button><button class="dbtn sm ${S.settings.len===25?'on':'alt'}" data-act="len25">25 (real)</button></div></div>
  ${nw}${recent?`<div class="dcard"><h4 style="margin-top:0">Recent results</h4><ul style="margin:0;padding-left:20px">${recent}</ul></div>`:''}`;
}
function rosterView(){
  const order={S:0,OH:1,MB:2,OPP:3,L:4};const list=S.roster.slice().sort((a,b)=>(b.starter-a.starter)||(order[a.pos]-order[b.pos])||(ovr(b)-ovr(a)));
  const rows=list.map(p=>`<tr><td>#${p.num}</td><td>${faceTag(p)}<b>${esc(p.first+' '+p.last)}</b>${p.starter?' <span class="tag">Starter</span>':''}${p.captain?' <span class="tag b">CAPTAIN</span>':''}${p.inj?' <span class="tag b">INJURED · '+p.inj+'</span>':''}<div class="dsmall">${STATS.map(k=>SLAB[k]+' '+p.r[k]).join(' · ')}</div><div class="dsmall" style="opacity:.75">This season: ${p.ss.k} K · ${p.ss.a} A · ${p.ss.b} B · ${p.ss.d} D${p.pos==='S'?' · '+p.ss.as+' AST':''}${p.awards.length?' · ★ '+esc(p.awards.join(', ')):''}</div></td><td>${p.pos}</td><td>${p.grade}</td><td><b>${ovr(p)}</b></td><td>${stars(p.pot)}</td><td>${mbar(p.morale)}</td>
    <td><div class="drow">${p.starter||p.inj?'':`<button class="dbtn sm" data-act="start" data-id="${p.id}">Start</button>`}<button class="dbtn sm alt" data-act="train" data-id="${p.id}" ${S.coins<3||p.xt>=2?'disabled':''}>Train (3)</button></div></td></tr>`).join('');
  return `<div class="dcard"><p class="dsmall">Your lineup: 1 setter, 2 outsides, 2 middles, 1 opposite and 1 libero. Tap <b>Start</b> to put a bench player in for the weakest starter at his position. Training costs 3 coins and adds +2 to a player's main skills (twice per season). Stars show potential: how much a player can grow. Season stats: K kills, A aces, B blocks, D digs, AST assists.</p>
  <div class="drow" style="margin-bottom:8px"><button class="dbtn sm alt" data-act="best">Best lineup</button><span class="dsmall">${S.roster.length} players</span></div>
  <div class="dwrap"><table class="dtbl"><thead><tr><th>#</th><th>Player</th><th>Pos</th><th>Gr</th><th>OVR</th><th>Potential</th><th>Morale</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
function standingsView(){
  const st=standings();let h=`<div class="dcard"><h4 style="margin-top:0">${seasonLabel()} standings</h4><div class="dwrap"><table class="dtbl"><thead><tr><th></th><th>Team</th><th>W</th><th>L</th><th>Sets +/-</th><th>Team rating</th></tr></thead><tbody>`+
    st.map((t,i)=>`<tr class="${t.i===0?'me':''}"><td>${i+1}</td><td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${t.color};margin-right:6px"></span>${esc(t.name)}</td><td>${t.w}</td><td>${t.l}</td><td>${t.sw-t.sl>0?'+':''}${t.sw-t.sl}</td><td>${t.i===0?teamOvr():t.rating}</td></tr>`).join('')+`</tbody></table></div><p class="dsmall" style="margin-top:8px">Top 4 after 7 weeks make the playoffs.</p></div>`;
  if(S.phase==='playoffs'){const po=S.playoff,n=i=>esc(S.teams[i].name);h+=`<div class="dcard"><h4 style="margin-top:0">Playoffs</h4><p>Semifinals: ${n(po.semis[0][0])} vs ${n(po.semis[0][1])} · ${n(po.semis[1][0])} vs ${n(po.semis[1][1])}</p>${po.final?`<p>Final: ${n(po.final[0])} vs ${n(po.final[1])}</p>`:''}</div>`}
  return h;
}
function upgradesView(){
  return `<div class="dcard"><p>You have <b>${S.coins} coins</b>. Earn coins by winning: 3 per win (plus Fan Section bonus), 1 per loss, 3 extra for playoff wins and 10 for a championship.</p></div><div class="dgrid">`+
  Object.keys(UPG).map(k=>{const lv=S.upg[k],cost=UPCOST[lv];return `<div class="dcard"><h4 style="margin-top:0">${UPG[k][0]}</h4><p>Level <b>${lv}</b> of 5</p><p class="dsmall">${UPG[k][1]}</p>${lv>=5?'<span class="tag b">Maxed</span>':`<button class="dbtn sm" data-act="upg" data-k="${k}" ${S.coins<cost?'disabled':''}>Upgrade (${cost} coins)</button>`}</div>`}).join('')+'</div>';
}
function historyView(){
  const tro=S.history.filter(h=>h.result==='Champions');
  const cup='<svg viewBox="0 0 40 48" width="56" height="67" aria-hidden="true"><path d="M8 7H2c0 8 4 11 7 11M32 7h6c0 8-4 11-7 11" fill="none" stroke="#f2c230" stroke-width="3"/><path d="M8 4h24v8c0 9-5 15-12 16C13 27 8 21 8 12z" fill="#f2c230" stroke="#000" stroke-width="2"/><rect x="17" y="28" width="6" height="8" fill="#d4a017" stroke="#000" stroke-width="2"/><rect x="10" y="36" width="20" height="8" fill="#cd0b3f" stroke="#000" stroke-width="2"/></svg>';
  const caseH=tro.length?'<div class="dtro">'+tro.map(h=>`<div class="tro">${cup}<div class="dsmall">${h.year}</div></div>`).join('')+'</div>':'<p class="dsmall">Empty for now. Win a championship to put the first trophy here.</p>';
  const career={};S.alumni.forEach(a=>{career[a.n]={n:a.n,cs:a.cs}});S.roster.forEach(p=>{career[pname(p)]={n:pname(p),cs:p.cs,cur:1}});const cl=Object.values(career);
  const cell=r=>r?`<b>${r.v}</b> ${esc(r.n)} <span class="dsmall">(${r.y})</span>`:'—';
  const rows=SK.map(k=>{const c=cl.slice().sort((a,b)=>b.cs[k]-a.cs[k])[0];return `<tr><td>${SKL[k]}</td><td>${cell(S.rec.match[k])}</td><td>${cell(S.rec.season[k])}</td><td>${c&&c.cs[k]?`<b>${c.cs[k]}</b> ${esc(c.n)}${c.cur?' <span class="tag">active</span>':''}`:'—'}</td></tr>`}).join('');
  return `<div class="dcard"><h4 style="margin-top:0">Trophy case · ${S.titles} championship${S.titles===1?'':'s'}</h4>${caseH}</div>
  <div class="dcard"><h4 style="margin-top:0">Club record book</h4><div class="dwrap"><table class="dtbl"><thead><tr><th></th><th>One match</th><th>One season</th><th>Career</th></tr></thead><tbody>${rows}</tbody></table></div><p class="dsmall" style="margin:8px 0 0">One-match records only count matches you play yourself.</p></div>
  <div class="dcard"><h4 style="margin-top:0">Seasons</h4>${S.history.length?'<div class="dwrap"><table class="dtbl"><thead><tr><th>Season</th><th>Record</th><th>Finish</th><th>Champion</th><th>Awards</th></tr></thead><tbody>'+S.history.map(h=>`<tr><td>${h.year}</td><td>${h.w}–${h.l}</td><td>${h.result}</td><td>${esc(h.champ)}</td><td class="dsmall">${(h.awards||[]).map(a=>'<b>'+esc(a.t)+'</b> '+esc(a.n)).join('<br>')}</td></tr>`).join('')+'</tbody></table></div>':'<p class="dsmall">Your first season is underway.</p>'}</div>
  <div class="dcard"><h4 style="margin-top:0">Start over</h4><p class="dsmall">This erases your dynasty on this device.</p><button class="dbtn sm alt" data-act="reset">${confirmReset?'Tap again to erase everything':'New dynasty'}</button></div>`;
}
function offseasonView(){
  const o=S.off||{grads:[],gains:[],result:'',champ:''};
  const pros=S.pros.map(p=>`<tr><td>${faceTag(p)}<b>${esc(p.first+' '+p.last)}</b><div class="dsmall">${STATS.map(k=>SLAB[k]+' '+p.r[k]).join(' · ')}</div></td><td>${p.pos}</td><td>${p.grade}</td><td><b>${ovr(p)}</b></td><td>${stars(p.stars)}</td><td>${p.signed?'<span class="tag">Signed</span>':`<button class="dbtn sm" data-act="sign" data-id="${p.id}" ${S.coins<p.cost||S.roster.length>=12?'disabled':''}>Sign (${p.cost?p.cost+' coins':'free'})</button>`}</td></tr>`).join('');
  return `<div class="dcard"><h3>${seasonLabel()} is in the books</h3><p>Your finish: <b>${o.result}</b>. Champion: <b>${esc(o.champ)}</b>.</p>
  ${o.awards&&o.awards.length?`<h4>Season awards</h4><p>${o.awards.map(a=>'<b>'+esc(a.t)+'</b>: '+esc(a.n)).join(' · ')}</p>`:''}
  ${o.grads.length?`<h4>Graduating seniors</h4><p>${o.grads.map(esc).join(', ')}</p>`:''}
  <h4>Offseason growth</h4><p class="dsmall">${o.gains.map(g=>esc(g.name)+' +'+g.g).join(' · ')||'—'}</p></div>
  <div class="dcard"><h4 style="margin-top:0">Recruiting</h4><p class="dsmall">Roster: ${S.roster.length} of 12. You need at least 1 setter, 2 outsides, 2 middles, 1 opposite and 1 libero (walk-ons fill any gaps).</p>
  <div class="dwrap"><table class="dtbl"><thead><tr><th>Prospect</th><th>Pos</th><th>Gr</th><th>OVR</th><th>Stars</th><th></th></tr></thead><tbody>${pros}</tbody></table></div></div>
  <div class="drow"><button class="dbtn" data-act="nextseason">Start ${S.year+1}–${String(S.year+2).slice(2)} season</button></div>`;
}
let lastResult=null;
/* ---------- championship celebration ---------- */
let tro=null,troRaf=0,troSound='';
function trophyView(){return `<div class="dstage"><canvas id="dtro" width="800" height="450" aria-label="The Crusaders win the championship"></canvas></div><div class="drow" style="justify-content:center;margin-top:12px"><button class="dbtn" data-act="trophydone">On to the offseason</button></div>`}
function startTrophy(){const c=root.querySelector('#dtro');if(!c)return;const cols=[RED,'#ffffff','#f2c230','#111111'];
  tro={c,x:c.getContext('2d'),t:0,conf:Array.from({length:140},()=>({x:R()*800,y:-R()*450,v:1+R()*2.5,w:(R()-.5)*2,c:pick(cols),s:3+R()*4,r:R()*6}))};
  const yr=(S.history[0]||{}).year;if(troSound!==yr){troSound=yr;window.Snd&&Snd.play('crowd');window.Snd&&Snd.celebrate&&Snd.celebrate('fanfare')}if(!troRaf)troRaf=requestAnimationFrame(troFrame)}
function troFrame(){troRaf=0;if(!tro||view!=='trophy'||!active||!root.contains(tro.c))return;tro.t++;drawTrophy();troRaf=requestAnimationFrame(troFrame)}
function drawTrophy(){const g=tro.x,t=tro.t,h=S.history[0]||{};g.imageSmoothingEnabled=false;
  g.fillStyle='#120a0e';g.fillRect(0,0,800,450);
  for(let i=0;i<2;i++){const sx=i?620:180;g.fillStyle='rgba(255,240,200,.07)';g.beginPath();g.moveTo(sx,0);g.lineTo(400+(i?60:-60)+Math.sin(t*.02+i)*40,450);g.lineTo(400+(i?-60:60)+Math.sin(t*.02+i)*40,450);g.closePath();g.fill()}
  // pixel trophy
  const U=6,ox0=400-8*U,oy0=70+Math.round(Math.sin(t*.05)*3),px=(x,y,w,hh,c)=>{g.fillStyle=c;g.fillRect(ox0+x*U,oy0+y*U,w*U,hh*U)};
  px(1,0,14,1,'#000');px(1,1,14,7,'#f2c230');px(2,8,12,1,'#f2c230');px(3,9,10,1,'#f2c230');px(5,10,6,1,'#d4a017');px(-2,1,3,1,'#f2c230');px(-2,2,1,4,'#f2c230');px(-1,6,2,1,'#f2c230');px(15,1,3,1,'#f2c230');px(17,2,1,4,'#f2c230');px(15,6,2,1,'#f2c230');
  px(3,2,2,5,'#fff6b0');px(7,11,2,3,'#d4a017');px(4,14,8,1,'#d4a017');px(3,15,10,3,RED);px(3,15,10,1,'#000');px(6,16,4,1,'#f2c230');
  if(t%40<20){g.fillStyle='#fff';g.fillRect(ox0+4*U-2,oy0+2*U,4,4)}
  const tx=(s,x,y,size,c,font)=>{g.font=size+'px '+(font||'Anton, Impact, sans-serif');g.textAlign='center';g.lineJoin='round';g.lineWidth=Math.max(3,size/6);g.strokeStyle='#000';g.strokeText(s,x,y);g.fillStyle=c||'#fff';g.fillText(s,x,y)};
  tx('CHAMPIONS',400,236,58,'#ffffff','BPimperial, Impact, sans-serif');
  tx(h.year+' · TITLE #'+S.titles+(h.score?' · FINAL '+h.score[0]+'–'+h.score[1]+' OVER '+String(h.vs||'').toUpperCase():''),400,270,18,'#f2c230');
  const mvp=(h.awards||[]).find(a=>a.t==='MVP');if(mvp)tx('SEASON MVP: '+mvp.n.toUpperCase(),400,296,16);
  // the starting lineup
  const st=S.roster.filter(p=>p.starter).slice(0,7),gap=96,x0=400-(st.length-1)*gap/2;
  st.forEach((p,i)=>{const x=x0+i*gap,y=330+(Math.sin(t*.15+i)>.6?-6:0);g.fillStyle='#2a2a30';g.fillRect(x-24,y,48,48);drawFace(g,x-24,y,3,p);tx(p.last.toUpperCase(),x,y+62,12);tx('#'+p.num,x,y+76,11,'#f2c230')});
  tro.conf.forEach(c=>{c.y+=c.v;c.x+=c.w+Math.sin((t+c.r*20)*.05);if(c.y>460){c.y=-10;c.x=R()*800}g.fillStyle=c.c;g.fillRect(c.x,c.y,c.s,c.s*0.6)});
}
function resultView(){const r=lastResult;const o=S.teams[r.opp];
  return `<div class="dcard" style="text-align:center"><h3>${r.win?'Victory!':'Tough loss'}</h3><p class="dvs" style="display:block"><span class="tm">Crusaders ${r.s[0]} – ${r.s[1]} ${esc(o.name)}</span></p>
  ${r.stats?`<p class="dsmall">Kills ${r.stats.kills} · Aces ${r.stats.aces} · Blocks ${r.stats.blocks} · Errors ${r.stats.errors}</p>`:''}
  ${(()=>{if(!r.ps)return '';let bp=null,bv=0;for(const id in r.ps){const o=r.ps[id],v=o.k+1.5*o.a+1.5*o.b+0.4*o.d+0.3*o.as;if(v>bv){bv=v;bp=id}}const p=bp&&S.roster.find(x=>x.id===bp);if(!p)return '';const o=r.ps[bp];return `<p>Player of the match: <b>#${p.num} ${esc(pname(p))}</b><br><span class="dsmall">${SK.filter(k=>o[k]).map(k=>o[k]+' '+SKL[k].toLowerCase()).join(' · ')}</span></p>`})()}
  <p>+${r.bonus} coins</p><button class="dbtn" data-act="continue">Continue</button></div>`}

/* ---------- actions ---------- */
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;window.Snd&&Snd.play('click');
  const act=b.dataset.act, v=b.dataset.view;
  if(v){view=v;confirmReset=false;render();return}
  if(act==='new'){newDynasty();view='home';render()}
  else if(act==='play'){if(S.event)return;S.eventMsg='';const g=nextGame();if(g)startMatch(g.opp,g.label)}
  else if(act==='ev'){const e=S.event;if(!e)return;const i=+b.dataset.i,p=e.pid?S.roster.find(x=>x.id===e.pid):null;S.event=null;S.eventMsg=(e.pid&&!p)?'':(EVENTS[e.id].go(e,i,p)||'');save();render()}
  else if(act==='trophydone'){window.Snd&&Snd.stopSample&&Snd.stopSample('fanfare');S.trophy=false;view='offseason';save();render()}
  else if(act==='sim'){if(S.event)return;S.eventMsg='';const g=nextGame();if(!g)return;const s=simMatch(0,g.opp);const ps=synthStats(s);const bonus=applyOurResult(g.opp,s,false,ps);lastResult={opp:g.opp,s,win:s[0]>s[1],bonus,ps};advanceAfterOurMatch(g.opp,s);view=S.trophy?'trophy':'result';render()}
  else if(act==='continue'){view=S.phase==='offseason'?'offseason':'home';render()}
  else if(act==='dinner'){if(S.coins>=2){S.coins-=2;S.dinnerWeek=S.week+(S.phase==='playoffs'?100:0);S.roster.forEach(p=>p.morale=clamp(p.morale+8,20,100));save();render()}}
  else if(act&&act.startsWith('len')){S.settings.len=+act.slice(3);save();render()}
  else if(act==='start'){const p=S.roster.find(x=>x.id===b.dataset.id);if(!p||p.inj)return;const out=S.roster.filter(x=>x.starter&&x.pos===p.pos).sort((a,c)=>ovr(a)-ovr(c))[0];if(out)out.starter=false;p.starter=true;save();render()}
  else if(act==='best'){autoLineup();save();render()}
  else if(act==='train'){const p=S.roster.find(x=>x.id===b.dataset.id);if(S.coins>=3&&p.xt<2){S.coins-=3;p.xt++;STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.25).forEach(k=>p.r[k]=clamp(p.r[k]+2,15,99));save();render()}}
  else if(act==='upg'){const k=b.dataset.k,c=UPCOST[S.upg[k]];if(S.coins>=c&&S.upg[k]<5){S.coins-=c;S.upg[k]++;if(k==='recruit'&&S.phase==='offseason')S.pros=S.pros.concat(makeProspects().slice(0,1));save();render()}}
  else if(act==='sign'){const p=S.pros.find(x=>x.id===b.dataset.id);if(p&&!p.signed&&S.coins>=p.cost&&S.roster.length<12){S.coins-=p.cost;p.signed=true;const np=Object.assign({},p);delete np.stars;delete np.cost;delete np.signed;np.morale=80;const used=usedNums();while(used.has(np.num))np.num=ri(1,30);S.roster.push(np);save();render()}}
  else if(act==='nextseason'){startSeason(false);view='home';render()}
  else if(act==='reset'){if(!confirmReset){confirmReset=true;render()}else{confirmReset=false;try{localStorage.removeItem(KEY)}catch(_){}S=null;view='home';render()}}
});

/* ---------- match engine ---------- */
const W=800,H=450,LANES=[100,200,300],OW=400,OH=225;
let cv=null,ctx=null,M=null,raf=0;
const oc=document.createElement('canvas');oc.width=OW;oc.height=OH;const ox=oc.getContext('2d');
/* broadcast camera: logical court (x 20..780 along the court, y 50..350 across it, z = height) -> pixel-art canvas */
function pj(x,y,z){const d=(y-50)/300,s=0.78+0.22*d;return {x:200+(x-400)/2*s,y:80+d*96-(z||0)*0.5*s,s}}
const pm=(x,y,z)=>{const q=pj(x,y,z);return {x:q.x*2,y:q.y*2}};
function renderMatch(){
  root.innerHTML=`<div class="dstage"><canvas id="dcv" width="800" height="450" aria-label="Volleyball match. Tap or press space for timing, 1 2 3 to choose a side."></canvas></div>
  <div class="drow" style="margin-top:10px"><button class="dbtn sm ${M&&M.auto?'on':'alt'}" data-mact="auto">Auto-play: ${M&&M.auto?'on':'off'}</button><button class="dbtn sm alt" data-mact="simset">Sim rest of set</button><button class="dbtn sm alt" data-mact="simmatch">Sim rest of match</button></div>
  <p class="dsmall" style="margin-top:8px"><b>How to play:</b> <b>Serve:</b> drag toward where you want the ball to land and let go. A longer drag is a harder serve, but it can sail out. <b>Attack:</b> pick a hitter (buttons or keys 1, 2, 3; the numbers float over your hitters), then drag to aim your spike and let go when the shrinking ring hits the white circle. Aim for open floor away from their diggers. A short drag is a soft tip over the block. <b>Defense:</b> block the side where their hitter is glowing. <b>Keyboard:</b> arrow keys aim, Space serves, and for spikes press Space to start the ring and again to hit.</p>`;
  cv=root.querySelector('#dcv');ctx=cv.getContext('2d');
  const cpos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const pt=cpos(e);const pr=M&&M.prompt;
    if(pr&&(pr.type==='serve'||pr.type==='spike')&&!M.over){try{cv.setPointerCapture(e.pointerId)}catch(_){}pr.drag={sx:pt.x,sy:pt.y};if(pr.type==='spike')pr.started=true;return}
    input(pt)});
  // the camera squashes the court's width, so a drag across the screen is stretched back to court distance
  cv.addEventListener('pointermove',e=>{const pr=M&&M.prompt;if(!pr||!pr.drag)return;const pt=cpos(e),vx=pt.x-pr.drag.sx,vy=pt.y-pr.drag.sy;if(Math.hypot(vx,vy)>12)pr.aim={dx:vx,dy:vy*1.55}});
  const up=()=>{const pr=M&&M.prompt;if(!pr||!pr.drag)return;pr.drag=null;if(pr.type==='serve')doServe();else if(pr.type==='spike')doSpike()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  root.querySelectorAll('[data-mact]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.mact;if(!M||M.over)return;
    if(a==='auto'){M.auto=!M.auto;b.textContent='Auto-play: '+(M.auto?'on':'off');b.classList.toggle('on',M.auto);b.classList.toggle('alt',!M.auto);if(M.auto&&M.prompt)autoPrompt()}
    else if(a==='simset')fastSim(false);else if(a==='simmatch')fastSim(true)}));
  loop();
}
function startMatch(opp,label){
  const st=starters();
  M={opp,label,sets:[0,0],pts:[0,0],setNo:1,serve:R()<.5?0:1,firstServe:0,srv:0,st,servers:[st.OH1,st.MB1,st.OPP,st.OH2,st.MB2,st.S],
    ball:{x:400,y:225,z:0},anim:null,wait:null,prompt:null,banner:null,phase:'intro',rally:0,auto:false,over:false,t:0,
    stats:{kills:0,aces:0,blocks:0,errors:0},ps:{},act:{},cheer:{side:-1,n:0},hb:-1,oz:-1,decoy:-1,hit:null,boost:(S.boost&&S.boost.opp===opp)?S.boost.v:0};
  M.firstServe=M.serve;jitterDef();view='match';render();
  M.prompt={type:'start'};
}
const oppR=()=>S.teams[M.opp].rating+(M.boost||0);
const sty=()=>S.teams[M.opp].style||'balanced';
const ourPass=()=>(eff(M.st.L,'pass')*1.2+eff(M.st.OH1,'pass')+eff(M.st.OH2,'pass'))/3.2;
const ourBlock=()=>(eff(M.st.MB1,'block')+eff(M.st.MB2,'block')+eff(M.st.OPP,'block'))/3;
const coach=()=>S.upg.coach-1;
/* simple rotation: the outsides and middles take turns in the front row every time we win the serve back */
const front=()=>M.srv%2?[M.st.OH2,M.st.MB2,M.st.OPP]:[M.st.OH1,M.st.MB1,M.st.OPP];
const backOH=()=>M.srv%2?M.st.OH1:M.st.OH2;
const hitterFor=z=>front()[z];
/* stat keeping */
const stat=(p,k,n)=>{if(!p)return;const o=M.ps[p.id]||(M.ps[p.id]={k:0,a:0,b:0,d:0,as:0});o[k]+=n||1};
const digger=()=>R()<0.55?M.st.L:pick([backOH(),M.st.S,M.st.L]);
/* pure outcome functions (shared by played and simmed rallies); each rival's style bends them a little */
function serveOut(m){const sv=eff(M.servers[M.srv%6],'serve');if(m<0.12)return {t:'err'};const ace=clamp(0.02+m*0.13+(sv-oppR())/350-(sty()==='defense'?0.02:0),0.01,0.3);if(R()<ace)return {t:'ace'};return {t:'rally',q:clamp(0.7-m*0.35+(oppR()-sv)/120+R()*0.25,0.15,1)}}
function recvOut(){const os=oppR()+ri(-8,8),r=R(),big=sty()==='serve',ace=clamp(0.05+(os-ourPass())/250+(big?0.05:0),0.02,0.25),err=big?0.09:0.07;if(r<err)return {t:'err'};if(r<err+ace)return {t:'ace'};return {t:'rally',q:clamp(0.55+(ourPass()-os)/90+R()*0.3-0.15,0.15,1)}}
function styK(){const s=sty();return s==='defense'?-0.07:s==='scrappy'?-0.03:0}
function styB(){return sty()==='block'?0.07:0}
function spikeOut(z,tm,p,hb){
  if(tm<0.15&&R()<0.7)return {t:'err'};
  const h=hitterFor(z),atk=eff(h,'attack'),setQ=eff(M.st.S,'set')/100*(0.55+0.45*p),stack=z===hb?1:0.35;
  const power=atk*(0.55+0.45*tm)*(0.75+0.35*setQ)+coach()*1.5, def=(oppR()+ri(-6,6))*(0.75+0.45*stack);
  const kill=clamp(0.42+(power-def)/90+styK(),0.08,0.88),blk=clamp(0.05+0.14*stack-0.06*tm+styB(),0.02,0.3),r=R();
  if(r<kill)return {t:'kill'};if(r<kill+blk)return {t:'blocked'};return {t:'dug',q:0.3+R()*0.5};
}
function oppAtkOut(oz,bz,op){
  const s=sty(),correct=bz===oz, stuff=(correct?clamp(0.18+(ourBlock()-oppR())/140+coach()*0.02,0.06,0.45):0.03)*(s==='speed'?0.55:1);
  const kill=clamp(0.38+((oppR()+ri(-6,6))*(0.7+0.3*op)-ourPass()*0.95)/100-(correct?0.12:0)+(bz<0?0.05:0)+(s==='power'?0.06:s==='scrappy'?-0.02:0),0.08,0.78),oe=s==='power'?0.11:0.08,r=R();
  if(r<stuff)return {t:'stuff'};if(r<stuff+oe)return {t:'oerr'};if(r<stuff+oe+kill)return {t:'okill'};return {t:'dug',q:0.3+R()*0.45};
}
function oppZone(op){const w=op<0.4?[.55,0,.45]:[.4,.25,.35];const r=R();return r<w[0]?0:r<w[0]+w[1]?1:2}
function jitterDef(){M.def=[0,1,2].map(i=>({x:600+ri(0,80),y:LANES[i]+ri(-38,38)}))}
const openness=L=>{let d=1e9;for(const q of M.def.concat([{x:470,y:LANES[1]}]))d=Math.min(d,Math.hypot(L.x-q.x,L.y-q.y));return clamp(d/110,0,1)};
function origin(pr){return pr.type==='serve'?{x:P.srv.x,y:P.srv.y}:{x:330,y:LANES[pr.z]}}
function landing(pr){const O=origin(pr),K=pr.type==='serve'?2.6:2.0;return {x:O.x+pr.aim.dx*K,y:O.y+pr.aim.dy*K}}
function power(pr){const K=pr.type==='serve'?2.6:2.0;return clamp(Math.hypot(pr.aim.dx,pr.aim.dy)*K/(pr.type==='serve'?640:400),0,1.3)}
function zoneOf(L,pr){if(L.x<404)return 'net';if(L.x>780||L.y<50||L.y>350)return 'out';if(pr.type==='spike'&&L.x<480)return 'tip';return 'in'}
function serveOutAim(L,pw,pr){const zn=zoneOf(L,pr);if(zn==='net'||zn==='out')return {t:'err',why:zn};if(R()<0.02+Math.max(0,pw-0.85)*0.5)return {t:'err',why:'out'};
  const sv=eff(M.servers[M.srv%6],'serve'),op=openness(L);const ace=clamp(0.02+0.12*op+0.10*pw+(sv-oppR())/350-(sty()==='defense'?0.02:0),0.01,0.35);if(R()<ace)return {t:'ace'};
  return {t:'rally',q:clamp(0.75-0.25*op-0.2*pw+(oppR()-sv)/120+R()*0.2,0.15,1)}}
function spikeOutAim(z,tm,p,hb,L,pw,pr){const zn=zoneOf(L,pr);if(zn==='net'||zn==='out')return {t:'err',why:zn};if(tm<0.15&&R()<0.6)return {t:'err',why:R()<.5?'net':'out'};
  const h=hitterFor(z),atk=eff(h,'attack'),setQ=eff(M.st.S,'set')/100*(0.55+0.45*p);
  const skill=(atk*(0.55+0.45*tm)*(0.75+0.35*setQ)+coach()*1.5-(oppR()+ri(-6,6)))/110,op=openness(L);let kill,blk;
  if(zn==='tip'){blk=0.02;kill=clamp(0.22+0.4*op+skill*0.5+styK(),0.05,0.7)}
  else{const away=clamp(Math.abs(L.y-LANES[z])/160,0,1),stack=z===hb?1:0.35;blk=clamp((0.05+0.16*stack)*(1-0.6*away)-0.05*tm+styB(),0.02,0.35);kill=clamp(0.2+0.35*op+0.22*Math.min(pw,1)+skill+styK(),0.06,0.9)}
  const r=R();if(r<kill)return {t:'kill',tip:zn==='tip'};if(r<kill+blk)return {t:'blocked'};return {t:'dug',q:0.3+R()*0.5}}

/* ---------- players on the court (actors) ---------- */
const P={srv:{x:30,y:300},oSrv:{x:770,y:100},set:{x:372,y:150},oSet:{x:428,y:250}};
function actor(key,p,side,x,y){let a=M.act[key];if(!a){a=M.act[key]={key,p,side,x,y,pose:'idle',pt:0,pn:1,jh:0,ov:null}}return a}
function pose(a,name,n,jh){if(!a)return;a.pose=name;a.pt=n;a.pn=n;a.jh=jh||0}
function go(a,x,y,n){if(a)a.ov={x,y,n:n||40}}
/* who is on the floor right now, and where do they belong? */
function layout(){
  const L=[],fr=front(),choosing=M.phase==='choose'||M.phase==='spike';
  fr.forEach((p,i)=>L.push([actor(p.id,p,0,330,LANES[i]),330,LANES[i]]));
  L.push([actor(backOH().id,backOH(),0,170,112),170,112]);L.push([actor(M.st.L.id,M.st.L,0,150,282),150,282]);L.push([actor(M.st.S.id,M.st.S,0,P.set.x,P.set.y),P.set.x,P.set.y]);
  if(M.phase==='serve'&&M.server){const row=L.find(r=>r[0].p===M.server);if(row){row[1]=P.srv.x;row[2]=P.srv.y}else L.push([actor(M.server.id,M.server,0,P.srv.x,P.srv.y),P.srv.x,P.srv.y])}
  for(let i=0;i<3;i++){let hy=LANES[i];
    if(choosing&&M.hb>=0){const partner=M.hb===1?0:1;if(i===M.hb)hy=LANES[i]+(M.hb===2?14:-14);else if(i===partner)hy=LANES[M.hb]+(M.hb===2?-14:14)}
    L.push([actor('of'+i,oppPlayer(i),1,470,LANES[i]),470,hy])}
  for(let i=0;i<3;i++){const d=M.def[i];L.push([actor('od'+i,oppPlayer(3+i),1,d.x,d.y),d.x,d.y])}
  L.push([actor('os',oppPlayer(6),1,446,262),446,262]);
  if(M.phase==='oserve')L.push([actor('osv',oppPlayer(7),1,P.oSrv.x,P.oSrv.y),P.oSrv.x,P.oSrv.y]);
  return L;
}
const visible=side=>(M.lay||[]).filter(r=>r[0].side===side).map(r=>r[0]);
function nearest(side,x,y,skipFront){let best=null,bd=1e9;for(const a of visible(side)){if(skipFront&&Math.abs(a.x-400)<90)continue;if(a.key==='os'||(side===0&&a.p===M.st.S&&skipFront))continue;const d=Math.hypot(a.x-x,a.y-y);if(d<bd){bd=d;best=a}}return best}
const frontA=(side,z)=>side===0?M.act[hitterFor(z).id]:M.act['of'+z];
function cheer(side){M.cheer={side,n:60};visible(side).forEach((a,i)=>setTimeout(()=>{if(M&&a)pose(a,'cheer',26,7)},i*60))}

/* animation helpers: the ball flies from where it is to a spot, with an arc */
function fly(to,h,n,then,z1){M.anim={from:{x:M.ball.x,y:M.ball.y,z:M.ball.z||0},to,h,n,f:0,then,z1:z1||0}}
function wait(n,then){M.wait={n,then}}
/* when a ball is called out, it has to look out: long past the end line or wide of a sideline */
function outPt(L,oppSide){const inside=L.x>=20&&L.x<=780&&L.y>=50&&L.y<=350;if(!inside&&(oppSide?L.x>404:L.x<396))return {x:clamp(L.x,0,800),y:clamp(L.y,10,440)};
  if(R()<0.5)return {x:oppSide?795:5,y:clamp(L.y,60,340)};return {x:clamp(L.x,oppSide?470:30,oppSide?770:330),y:L.y<200?22:378}}
function banner(text,n,sub){M.banner={text,n:n||60,sub}}
/* rally flow */
function nextRally(){
  window.Snd&&Snd.play('whistle');M.rally=0;M.hb=-1;M.oz=-1;M.decoy=-1;M.hit=null;
  Object.values(M.act).forEach(a=>{a.ov=null;a.pose='idle';a.pt=0});
  if(M.serve===0){const s=M.servers[M.srv%6];M.ball={x:P.srv.x+8,y:P.srv.y,z:34};M.server=s;
    jitterDef();M.phase='serve';const a=actor(s.id,s,0,P.srv.x,P.srv.y);a.x=P.srv.x;a.y=P.srv.y;
    M.prompt={type:'serve',aim:{dx:(600-P.srv.x)/2.6,dy:(200-P.srv.y)/2.6},drag:null};banner('#'+s.num+' '+s.last.toUpperCase()+' TO SERVE',70);if(M.auto)autoPrompt()}
  else{M.ball={x:P.oSrv.x-8,y:P.oSrv.y,z:34};M.phase='oserve';const sv=actor('osv',oppPlayer(7),1,P.oSrv.x,P.oSrv.y);sv.x=P.oSrv.x;sv.y=P.oSrv.y;
    wait(30,()=>{pose(sv,'serve',18,9);window.Snd&&Snd.play('serve');const o=recvOut(),lane=ri(0,2),land={x:165,y:LANES[lane]+ri(-20,20)},to=o.t==='err'?outPt({x:ri(60,300),y:land.y},false):land;const rc=o.t==='err'?null:nearest(0,to.x,to.y,true);go(rc,to.x-6,to.y,70);
      wait(6,()=>fly(to,120,60,()=>{M.phase='rally';
        if(o.t==='err'){banner('THEIR SERVE IS OUT');point(0)}else if(o.t==='ace'){pose(rc,'dive',34);banner('ACE AGAINST US');point(1)}else{pose(rc,'dig',18);ourAttack(o.q)}}))})}
}
function ourAttack(p){
  M.rally++;if(M.rally>10){banner(R()<.5?'LONG RALLY WON':'LONG RALLY LOST');point(R()<.5?0:1);return}
  M.phase='pass';window.Snd&&Snd.play('bump');fly(P.set,140,40,()=>{M.hb=ri(0,2);M.pass=p;pose(M.act[M.st.S.id],'set',400);M.prompt={type:'choose',n:240,max:240,p};M.phase='choose';if(M.auto)autoPrompt()},60);
}
function choose(z){
  const pr=M.prompt;if(z===1&&pr.p<0.45)return; M.prompt=null;M.hit=z;
  const h=hitterFor(z),ha=M.act[h.id];pose(M.act[M.st.S.id],'set',14);go(ha,300,LANES[z],60);
  window.Snd&&Snd.play('bump');fly({x:330,y:LANES[z]},70,34,()=>{jitterDef();pose(ha,'load',999);M.prompt={type:'spike',ring:86,speed:1.15+R()*0.35,tol:9+2*coach(),z,aim:{dx:120,dy:(200-LANES[z])/2.4},drag:null,started:false};M.phase='spike';if(M.auto)autoPrompt()},74);
  banner(h.last.toUpperCase()+' ON THE ATTACK',40);
}
function doSpike(tmOver){
  const pr=M.prompt;if(!pr||pr.type!=='spike')return;const z=pr.z;
  const tm=tmOver!=null?tmOver:clamp(1-Math.max(0,Math.abs(pr.ring-22)-pr.tol)/40,0,1);
  const L=landing(pr),pw=power(pr);M.prompt=null;const tip=zoneOf(L,pr)==='tip';const o=spikeOutAim(z,tm,M.pass,M.hb,L,pw,pr);
  const h=hitterFor(z),ha=M.act[h.id];go(ha,330,LANES[z],30);pose(ha,'spike',28,17);
  const blockers=[M.act['of'+z]];if(z===M.hb)blockers.push(M.act['of'+(M.hb===1?0:1)]);blockers.forEach(b=>pose(b,'block',28,12));
  const to=o.t==='err'&&o.why==='net'?{x:398,y:clamp(L.y,60,340)}:o.t==='err'?outPt(L,true):o.t==='blocked'?{x:300,y:clamp(LANES[z]+ri(-40,40),60,340)}:{x:clamp(L.x,0,800),y:clamp(L.y,10,440)};
  const df=(o.t==='kill'||o.t==='dug')?nearest(1,to.x,to.y,true):null;
  wait(9,()=>{window.Snd&&Snd.play(tip?'bump':'spike');M.ball={x:340,y:LANES[z],z:80};if(df)go(df,to.x+8,to.y,30);
    fly(to,o.t==='err'?16:(tip?40:o.t==='blocked'?30:8),Math.round(o.t==='kill'&&!o.tip?16+10*(1-Math.min(pw,1)):22),()=>{
    if(o.t==='err'){M.stats.errors++;banner(o.why==='net'?'INTO THE NET':'HIT OUT');point(1)}
    else if(o.t==='kill'){M.stats.kills++;stat(h,'k');stat(M.st.S,'as');if(df)pose(df,'dive',34);banner(o.tip?'TIP KILL!':'KILL!',60,tm>0.85?'Perfect timing':openness(L)>0.8?'Found the open floor':'');point(0)}
    else if(o.t==='blocked'){banner('BLOCKED!',60,z===M.hb?'Hit into the double block':'They got a hand on it');point(1)}
    else{if(df)pose(df,'dig',18);banner('DUG!',40);jitterDef();oppAttack(o.q)}
  })});
}
function doServe(){
  const pr=M.prompt;if(!pr||pr.type!=='serve')return;const L=landing(pr),pw=power(pr);M.prompt=null;const o=serveOutAim(L,pw,pr);
  pose(M.act[M.server.id],'serve',20,10);
  const to=o.t==='err'&&L.x<404?{x:398,y:clamp(L.y,60,340)}:o.t==='err'?outPt(L,true):{x:clamp(L.x,0,800),y:clamp(L.y,10,440)};
  const rc=o.t!=='err'?nearest(1,to.x,to.y,true):null;
  wait(8,()=>{window.Snd&&Snd.play('serve');M.ball.z=60;if(rc)go(rc,to.x+6,to.y,60);
    fly(to,120,Math.round(60-18*Math.min(pw,1)),()=>{M.phase='rally';
    if(o.t==='err'){M.stats.errors++;banner(L.x<404?'SERVE IN THE NET':'SERVE IS OUT');point(1)}
    else if(o.t==='ace'){M.stats.aces++;stat(M.server,'a');window.Snd&&Snd.play('crowd');if(rc)pose(rc,'dive',34);banner('ACE!',60,openness(L)>0.8?'Right in the seam':'');point(0)}
    else{if(rc)pose(rc,'dig',18);oppAttack(o.q)}})});
}
function oppAttack(op){
  M.rally++;if(M.rally>10){banner(R()<.5?'LONG RALLY WON':'LONG RALLY LOST');point(R()<.5?0:1);return}
  M.phase='opass';window.Snd&&Snd.play('bump');fly(P.oSet,140,40,()=>{M.oz=oppZone(op);M.decoy=op>0.5&&R()<(sty()==='speed'?0.7:0.4)?(M.oz+ri(1,2))%3:-1;M.op=op;
    pose(M.act.os,'set',400);pose(M.act['of'+M.oz],'load',999);if(M.decoy>=0)pose(M.act['of'+M.decoy],'load',999);
    M.prompt={type:'block',n:Math.round(120+12*coach()),max:Math.round(120+12*coach())};M.phase='block';if(M.auto)autoPrompt()},60);
}
function block(bz){
  M.prompt=null;const oz=M.oz,o=oppAtkOut(oz,bz,M.op);M.bz=bz;window.Snd&&Snd.play('click');M.phase='oatk';
  pose(M.act.os,'set',14);const hit=M.act['of'+oz];if(M.decoy>=0)pose(M.act['of'+M.decoy],'spike',26,13);
  fly({x:470,y:LANES[oz]},60,24,()=>{
    pose(hit,'spike',28,17);if(bz>=0)pose(frontA(0,bz),'block',28,12);
    let tx=o.t==='stuff'?520+R()*120:60+R()*260, ty=o.t==='stuff'?LANES[oz]+ri(-30,30):60+R()*280;let oNet=false;if(o.t==='oerr'){if(R()<.35){tx=402;ty=LANES[oz];oNet=true}else{const q=outPt({x:tx,y:ty},false);tx=q.x;ty=q.y}}
    const df=(o.t==='okill'||o.t==='dug')?nearest(0,tx,ty,true):null;
    wait(9,()=>{window.Snd&&Snd.play('spike');M.ball={x:462,y:LANES[oz],z:80};if(df)go(df,tx-8,ty,30);
      fly({x:tx,y:ty},o.t==='stuff'?30:10,21,()=>{
      if(o.t==='stuff'){M.stats.blocks++;stat(hitterFor(bz),'b');window.Snd&&Snd.play('crowd');banner('STUFF BLOCK!',60,'Great read');point(0)}
      else if(o.t==='oerr'){banner(oNet?'THEY HIT THE NET':'THEIR HIT IS OUT');point(0)}
      else if(o.t==='okill'){if(df)pose(df,'dive',34);banner('THEY SCORE',50,bz===oz?'Got a hand on it':bz<0?'Too slow on the block':'Wrong side');point(1)}
      else{if(df)pose(df,'dig',18);stat(df?df.p:digger(),'d');banner('GREAT DIG!',40);ourAttack(o.q)}
    })});
  },80);
}
function point(w){
  M.pts[w]++;M.prompt=null;M.phase='dead';window.Snd&&Snd.play(w===0?'point':'lose');cheer(w);
  if(w!==M.serve){M.serve=w;if(w===0)M.srv++}
  const tgt=S.settings.len;
  if(M.pts[w]>=tgt&&M.pts[w]-M.pts[1-w]>=2){
    M.sets[w]++;
    if(M.sets[w]===2){window.Snd&&Snd.music(null);window.Snd&&Snd.play(w===0?'win':'gameover');if(w===0)window.Snd&&Snd.play('crowd');wait(90,()=>finishMatch());banner(w===0?'MATCH WON!':'MATCH LOST',120,'Crusaders '+M.sets[0]+' – '+M.sets[1]);M.over=true;return}
    wait(90,()=>{M.pts=[0,0];M.setNo++;M.serve=M.setNo%2===1?M.firstServe:1-M.firstServe;nextRally()});banner(w===0?'SET CRUSADERS':'SET '+S.teams[M.opp].short,90,'Sets '+M.sets[0]+' – '+M.sets[1]);if(w===0)window.Snd&&Snd.play('crowd');return;
  }
  wait(60,nextRally);
}
function finishMatch(){
  const s=M.sets.slice();const ps=M.ps,opp=M.opp;const bonus=applyOurResult(opp,s,true,ps);lastResult={opp,s,win:s[0]>s[1],bonus,stats:M.stats,ps};
  M=null;advanceAfterOurMatch(opp,s);view=S.trophy?'trophy':'result';render();
}
/* auto play and fast sim */
function autoPrompt(){
  const pr=M.prompt;if(!pr)return;
  wait(18,()=>{if(M.prompt!==pr)return;
    if(pr.type==='start'){M.prompt=null;window.Snd&&Snd.music('dynasty');nextRally()}
    else if(pr.type==='serve'){pr.aim={dx:(470+R()*290-P.srv.x)/2.6,dy:(70+R()*260-P.srv.y)/2.6};doServe()}
    else if(pr.type==='choose'){const ok=[0,1,2].filter(z=>z!==M.hb&&!(z===1&&pr.p<0.45));choose(ok.length?pick(ok):0)}
    else if(pr.type==='spike'){pr.aim={dx:(500+R()*260-330)/2,dy:(70+R()*260-LANES[pr.z])/2};doSpike(0.35+R()*0.5)}
    else if(pr.type==='block')block(R()<0.5?M.oz:ri(0,2));
  });
}
function fastRally(){
  let st;
  if(M.serve===0){const o=serveOut(0.35+R()*0.5);if(o.t==='err')return 1;if(o.t==='ace'){M.stats.aces++;stat(M.servers[M.srv%6],'a');return 0}st={side:1,q:o.q}}
  else{const o=recvOut();if(o.t==='err')return 0;if(o.t==='ace')return 1;st={side:0,q:o.q}}
  for(let i=0;i<20;i++){
    if(st.side===0){const hb=ri(0,2),ok=[0,1,2].filter(z=>z!==hb&&!(z===1&&st.q<0.45)),z=ok.length?pick(ok):0,o=spikeOut(z,0.35+R()*0.5,st.q,hb);
      if(o.t==='err'){M.stats.errors++;return 1}if(o.t==='kill'){M.stats.kills++;stat(hitterFor(z),'k');stat(M.st.S,'as');return 0}if(o.t==='blocked')return 1;st={side:1,q:o.q}}
    else{const oz=oppZone(st.q),bz=R()<0.5?oz:ri(0,2),o=oppAtkOut(oz,bz,st.q);if(o.t==='stuff'){M.stats.blocks++;stat(hitterFor(bz),'b');return 0}if(o.t==='oerr')return 0;if(o.t==='okill')return 1;stat(digger(),'d');st={side:0,q:o.q}}
  }
  return R()<.5?0:1;
}
function fastSim(all){
  if(!M||M.over)return;M.anim=null;M.wait=null;M.prompt=null;M.phase='dead';
  let guard=0;
  while(!M.over&&guard++<500){
    const w=fastRally();M.pts[w]++;if(w!==M.serve){M.serve=w;if(w===0)M.srv++}
    const tgt=S.settings.len;
    if(M.pts[w]>=tgt&&M.pts[w]-M.pts[1-w]>=2){M.sets[w]++;
      if(M.sets[w]===2){M.over=true;window.Snd&&Snd.music(null);window.Snd&&Snd.play(w===0?'win':'gameover');if(w===0)window.Snd&&Snd.play('crowd');banner(w===0?'MATCH WON!':'MATCH LOST',120,'Crusaders '+M.sets[0]+' – '+M.sets[1]);cheer(w);wait(80,()=>finishMatch());return}
      M.pts=[0,0];M.setNo++;M.serve=M.setNo%2===1?M.firstServe:1-M.firstServe;
      if(!all){banner('SET '+(w===0?'CRUSADERS':S.teams[M.opp].short),80,'Sets '+M.sets[0]+' – '+M.sets[1]);wait(80,nextRally);return}
    }
  }
}
/* input */
function input(pt){
  if(!M||!M.prompt||M.over)return;const pr=M.prompt;
  if(pr.type==='start'){M.prompt=null;M.banner=null;window.Snd&&Snd.music('dynasty');nextRally();return}
  if(pr.type==='serve'){doServe();return}
  if(pr.type==='spike'){if(!pr.started){pr.started=true;return}doSpike();return}
  if(pr.type==='choose'||pr.type==='block'){if(!pt)return;const z=btnAt(pt);if(z<0)return;pr.type==='choose'?choose(z):block(z)}
}
const BTN=[{x:30,y:368,w:236,h:66},{x:282,y:368,w:236,h:66},{x:534,y:368,w:236,h:66}];
function btnAt(pt){for(let i=0;i<3;i++){const b=BTN[i];if(pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h)return i}return -1}
window.addEventListener('keydown',e=>{
  if(!active||view!=='match'||!M||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;const pr=M.prompt;
  if(pr&&(pr.type==='serve'||pr.type==='spike')){const d={ArrowUp:[0,-6],ArrowDown:[0,6],ArrowLeft:[-6,0],ArrowRight:[6,0],w:[0,-6],s:[0,6],a:[-6,0],d:[6,0]}[k];if(d){e.preventDefault();pr.aim={dx:pr.aim.dx+d[0],dy:pr.aim.dy+d[1]};return}}
  const zone={'1':0,'2':1,'3':2,ArrowLeft:0,ArrowUp:1,ArrowRight:2}[k];
  if(k===' '||k==='Enter'){e.preventDefault();const ae=document.activeElement;if(ae&&ae!==document.body&&ae.blur)ae.blur();if(e.repeat)return;if(pr&&(pr.type==='start'||pr.type==='serve'||pr.type==='spike'))input(null)}
  else if(zone!==undefined&&pr&&(pr.type==='choose'||pr.type==='block')){e.preventDefault();pr.type==='choose'?choose(zone):block(zone)}
});
/* update */
function step(){
  M.t++;
  if(M.banner&&M.banner.n>0)M.banner.n--;
  if(M.cheer.n>0)M.cheer.n--;
  M.lay=layout();
  for(const [a,hx,hy] of M.lay){let tx=hx,ty=hy;if(a.ov){tx=a.ov.x;ty=a.ov.y;if(--a.ov.n<=0)a.ov=null}
    const sp=a.pose==='dive'?7:5.5,dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d>0.5){const k=Math.min(1,sp/d);a.x+=dx*k;a.y+=dy*k;a.run=(a.run||0)+1}else a.run=0;
    if(a.pt>0&&a.pt<900){a.pt--;if(a.pt===0){a.pose='idle';a.jh=0}}}
  if(M.anim){const a=M.anim;a.f++;const k=Math.min(1,a.f/a.n);M.ball.x=a.from.x+(a.to.x-a.from.x)*k;M.ball.y=a.from.y+(a.to.y-a.from.y)*k;M.ball.z=a.from.z+(a.z1-a.from.z)*k+Math.sin(k*Math.PI)*a.h;
    if(k>=1){M.anim=null;M.ball.z=a.z1;a.then&&a.then()}}
  else if(M.wait){M.wait.n--;if(M.wait.n<=0){const th=M.wait.then;M.wait=null;th&&th()}}
  if(!M)return;
  const pr=M.prompt;if(!pr)return;
  if(pr.type==='spike'&&pr.started){pr.ring-=pr.speed;if(pr.ring<=2&&!M.auto)doSpike()}
  else if(pr.type==='choose'){pr.n--;if(pr.n<=0&&!M.auto){const ok=[0,1,2].filter(z=>!(z===1&&pr.p<0.45));choose(ok.sort((a,b)=>eff(hitterFor(b),'attack')-eff(hitterFor(a),'attack'))[0])}}
  else if(pr.type==='block'){pr.n--;if(pr.n<=0&&!M.auto)block(-1)}
}
function txt(s,x,y,size,align,font,color){ctx.font=size+'px '+(font||'Anton, Impact, sans-serif');ctx.textAlign=align||'center';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=color||'#fff';ctx.fillText(s,x,y)}
function oppPlayer(i){if(!M.oppP)M.oppP=[];if(!M.oppP[i])M.oppP[i]={id:'opp-'+M.opp+'-'+S.year+'-'+i,morale:62+ri(0,20),num:ri(1,30)};return M.oppP[i]}

/* ---------- pixel art: gym, crowd, net and players ---------- */
const CROWD=(()=>{const r=seeded('crowd'),out=[];for(let row=0;row<5;row++)for(let x=4+(row%2)*3;x<396;x+=6+Math.floor(r()*2))out.push({x,row,skin:SKIN[Math.floor(r()*SKIN.length)],shirt:r(),ph:r()*6});return out})();
function sprite(a){
  const q=pj(a.x,a.y,0),f=a.side===0?1:-1,FX=Math.round(q.x),FY=Math.round(q.y);
  let jz=0;if(a.jh&&a.pn){jz=Math.round(Math.sin(Math.PI*(1-a.pt/a.pn))*a.jh)}
  const fc=faceOf(a.p),sk=SKIN[fc.skin],hr=HAIR[fc.hair],lib=a.side===0&&a.p===M.st.L;
  const jer=a.side===1?S.teams[M.opp].color:lib?'#f2f2f2':RED,trim=a.side===1?shade(S.teams[M.opp].color,.6):lib?RED:'#ffffff',shorts=a.side===1?shade(S.teams[M.opp].color,.45):'#111111';
  // shadow
  ox.fillStyle='rgba(0,0,0,.28)';ox.fillRect(FX-5+Math.min(3,jz>>3),FY-1,10-Math.min(4,jz>>2),2);
  const Y=FY-jz,r=(dx,dy,w,h,c)=>{ox.fillStyle=c;ox.fillRect(f>0?FX+dx:FX-dx-w,Y+dy,w,h)};
  const ps=a.pose;
  if(ps==='dive'){const k=a.pn?1-a.pt/a.pn:1;const lift=k<.4?Math.round(Math.sin(k/.4*Math.PI)*4):0,Yd=Y-lift;const rd=(dx,dy,w,h,c)=>{ox.fillStyle=c;ox.fillRect(f>0?FX+dx:FX-dx-w,Yd+dy,w,h)};
    rd(-12,-4,3,3,'#111');rd(-10,-5,6,3,sk);rd(-5,-6,4,4,shorts);rd(-2,-7,9,5,jer);rd(0,-6,5,1,trim);rd(7,-8,5,5,sk);rd(7,-9,5,2,hr);rd(10,-7,1,1,'#111');rd(12,-5,6,2,sk);return}
  const crouch=ps==='dig'||ps==='load'?3:0,u=crouch,step=a.run&&ps==='idle'?((a.run>>2)%2):0;
  // legs and shoes
  r(-4,-1,3,1,'#111');r(1,-1,3,1,'#111');
  r(-4,-7+u+step,2,6-u-step,sk);r(2,-7+u+(1-step),2,6-u-(1-step),sk);r(-4,-3,2,1,'#fff');r(2,-3,2,1,'#fff');
  r(-4,-6+u,2,2,'#2a2a2a');r(2,-6+u,2,2,'#2a2a2a');
  // shorts and jersey
  r(-4,-11+u,8,4,shorts);r(-4,-19+u,8,8,jer);r(-4,-19+u,8,1,trim);r(-1,-17+u,2,4,trim);
  // head
  r(-3,-25+u,6,6,sk);r(-3,-26+u,6,2,hr);r(-3,-25+u,1,3,hr);r(1,-23+u,1,1,'#111');if(fc.band)r(-3,-24+u,6,1,a.side===0?RED:'#fff');
  // arms by pose
  if(ps==='set'){r(1,-31+u,2,12,sk);r(-2,-30+u,2,11,sk)}
  else if(ps==='block'){r(-4,-34,2,15,sk);r(2,-34,2,15,sk)}
  else if(ps==='spike'||ps==='serve'){const k=a.pn?1-a.pt/a.pn:0;if(k<0.5){r(-4,-31+u,2,12,sk);r(3,-21+u,4,2,sk)}else{r(3,-20+u,6,2,sk);r(-5,-19+u,2,5,sk)}}
  else if(ps==='cheer'){r(-6,-31,2,12,sk);r(4,-31,2,12,sk)}
  else if(ps==='dig'){r(3,-13+u,6,3,sk)}
  else if(ps==='load'){r(-7,-15+u,4,2,sk);r(-5,-18+u,2,4,sk)}
  else{r(-5,-18,2,6,sk);r(3,-18,2,4,sk);r(4,-15,3,2,sk)}
}
function drawScene(){
  const o=ox,oppC=S.teams[M.opp].color;
  o.fillStyle='#23232b';o.fillRect(0,0,OW,OH);
  // championship banners hang on the wall, one per title
  for(let i=0;i<Math.min(S.titles,8);i++){const bx=30+i*16;o.fillStyle=RED;o.fillRect(bx,20,10,12);o.fillRect(bx,32,4,2);o.fillRect(bx+6,32,4,2);o.fillStyle='#f2c230';o.fillRect(bx+4,24,2,2)}
  // bleachers and crowd (our fans on the left, theirs on the right)
  for(let row=0;row<5;row++){o.fillStyle=row%2?'#3a3a44':'#33333c';o.fillRect(0,36+row*6,OW,6)}
  for(const c of CROWD){const ours=c.x<200,hype=M.cheer.n>0&&M.cheer.side===(ours?0:1),by=36+c.row*6+(hype?-Math.abs(Math.round(Math.sin(M.t*.4+c.ph)*2)):0);
    o.fillStyle=c.shirt<.65?(ours?RED:oppC):c.shirt<.85?'#e8e8e8':'#111';o.fillRect(c.x,by+2,3,3);o.fillStyle=c.skin;o.fillRect(c.x,by,3,2);
    if(hype&&c.shirt<.5){o.fillStyle=c.skin;o.fillRect(c.x-1,by-2,1,2);o.fillRect(c.x+3,by-2,1,2)}}
  // floor
  o.fillStyle='#9c6a3c';o.fillRect(0,66,OW,OH-66);o.fillStyle='rgba(0,0,0,.08)';for(let y=70;y<OH;y+=7)o.fillRect(0,y,OW,1);
  const C=[pj(20,50),pj(780,50),pj(780,350),pj(20,350)],quad=(pts,fill)=>{o.beginPath();pts.forEach((p,i)=>i?o.lineTo(p.x,p.y):o.moveTo(p.x,p.y));o.closePath();o.fillStyle=fill;o.fill()};
  quad(C,'#d39252');quad([pj(20,50),pj(400,50),pj(400,350),pj(20,350)],'rgba(205,11,63,.16)');
  const line=(x1,y1,x2,y2)=>{const a=pj(x1,y1),b=pj(x2,y2);o.beginPath();o.moveTo(a.x,a.y);o.lineTo(b.x,b.y);o.stroke()};
  o.strokeStyle='#ffffff';o.lineWidth=1.4;line(20,50,780,50);line(780,50,780,350);line(780,350,20,350);line(20,350,20,50);line(280,50,280,350);line(520,50,520,350);line(400,50,400,350);
  // ball shadow
  const bq=pj(M.ball.x,M.ball.y,0);o.fillStyle='rgba(0,0,0,.3)';o.beginPath();o.ellipse(bq.x,bq.y,3.5,1.5,0,0,7);o.fill();
  const L=(M.lay||layout()).map(r=>r[0]).sort((a,b)=>a.y-b.y);
  // net: posts, mesh band and white tape
  const nt=pj(400,40,72),nb=pj(400,40,0),ft=pj(400,360,72),fb=pj(400,360,0);o.fillStyle='#8a929c';o.fillRect(Math.round(nb.x)-1,Math.round(nt.y)-2,2,Math.round(nb.y-nt.y)+2);
  const mt=[pj(400,46,72),pj(400,354,72),pj(400,354,56),pj(400,46,56)];quad(mt,'rgba(15,15,20,.55)');
  o.strokeStyle='rgba(255,255,255,.45)';o.lineWidth=.6;for(let y=50;y<=350;y+=12){const a=pj(400,y,72),b=pj(400,y,56);o.beginPath();o.moveTo(a.x,a.y);o.lineTo(b.x,b.y);o.stroke()}
  o.strokeStyle='#ffffff';o.lineWidth=1.6;{const a=pj(400,46,72),b=pj(400,354,72);o.beginPath();o.moveTo(a.x,a.y);o.lineTo(b.x,b.y);o.stroke()}
  o.fillStyle='#8a929c';o.fillRect(Math.round(fb.x)-1,Math.round(ft.y)-2,2,Math.round(fb.y-ft.y)+2);
  L.forEach(sprite);
}
function draw(){
  if(!ctx||!M)return;
  if(!M.lay)M.lay=layout();
  drawScene();ctx.imageSmoothingEnabled=false;ctx.drawImage(oc,0,0,W,H);
  // ball (drawn sharp on top)
  const b=M.ball,bp=pm(b.x,b.y,b.z),br=6+Math.min(3,b.z/50);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bp.x,bp.y,br,0,7);ctx.fill();ctx.strokeStyle=RED;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bp.x,bp.y,br-3,-.6+M.t*.2,1.6+M.t*.2);ctx.stroke();ctx.strokeStyle='#000';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(bp.x,bp.y,br,0,7);ctx.stroke();
  // scoreboard
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,40);
  txt('CRUSADERS',150,29,22);txt(String(M.pts[0]),300,30,28,'center','Anton, Impact, sans-serif',RED);
  txt(String(M.pts[1]),500,30,28,'center','Anton, Impact, sans-serif',RED);txt(S.teams[M.opp].name.toUpperCase(),650,29,20);
  txt('SET '+M.setNo+'  ·  '+M.sets[0]+'–'+M.sets[1],400,28,16);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(M.serve===0?272:528,20,5,0,7);ctx.fill();
  const pr=M.prompt;
  // hitter numbers and glowing attackers
  const head=a=>pm(a.x,a.y,64);
  if(pr&&pr.type==='choose')for(let i=0;i<3;i++){const a=M.act[hitterFor(i).id];if(!a)continue;const h=head(a),dis=i===1&&pr.p<0.45;txt(String(i+1),h.x,h.y-4+Math.sin(M.t*.2+i)*3,22,'center','Anton, Impact, sans-serif',dis?'#777':'#f2c230')}
  if(pr&&pr.type==='block')for(let i=0;i<3;i++){const a=M.act['of'+i];if(!a)continue;const h=head(a),g=i===M.oz?1:i===M.decoy&&pr.n>pr.max*0.5?0.6:0;
    if(g){ctx.globalAlpha=g;ctx.strokeStyle='#fff';ctx.lineWidth=3;const fq=pm(a.x,a.y,0);ctx.beginPath();ctx.ellipse(fq.x,fq.y,22+Math.sin(M.t*.3)*3,9,0,0,7);ctx.stroke();ctx.globalAlpha=1}
    txt(String(i+1),h.x,h.y-4,20,'center','Anton, Impact, sans-serif',g?'#fff':'#999')}
  if((M.phase==='choose'||M.phase==='spike')&&M.hb>=0){const a=M.act['of'+M.hb];if(a){const h=head(a);txt('DOUBLE BLOCK',h.x+10,h.y-24,13)}}
  if(pr&&pr.type==='start'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,40,W,H-40);const T=S.teams[M.opp];
    txt(M.label.toUpperCase()+(S.nemesis===M.opp?'  ·  NEMESIS MATCH':''),400,130,22,'center','Anton, Impact, sans-serif',S.nemesis===M.opp?'#f2c230':'#fff');txt('CRUSADERS VS '+T.name.toUpperCase(),400,178,30,'center','BPimperial, Impact, sans-serif');
    txt('THEIR STYLE: '+(STYLES[T.style]||STYLES.balanced)[0].toUpperCase(),400,222,18);txt('“'+T.quote+'” — '+T.coach,400,252,15,'center','Montserrat, sans-serif','#dddddd');
    if(M.boost)txt('They are fired up for this one (+'+M.boost+')',400,280,15,'center','Montserrat, sans-serif','#ff9aa8');
    txt('TAP TO START',400,330,26,'center','Anton, Impact, sans-serif',RED)}
  if(pr&&(pr.type==='serve'||pr.type==='spike')){
    const O=origin(pr),L=landing(pr),pw=power(pr),zn=zoneOf(L,pr),bad=zn==='net'||zn==='out',Op=pm(O.x,O.y,pr.type==='serve'?30:60),Lp=pm(L.x,L.y,0);
    ctx.setLineDash([8,7]);ctx.strokeStyle=bad?RED:'#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(Op.x,Op.y);ctx.quadraticCurveTo((Op.x+Lp.x)/2,Math.min(Op.y,Lp.y)-(pr.type==='serve'?70:10),Lp.x,Lp.y);ctx.stroke();ctx.setLineDash([]);
    const r=8+Math.min(pw,1.2)*8;ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.beginPath();ctx.moveTo(Lp.x-r,Lp.y-r*.5);ctx.lineTo(Lp.x+r,Lp.y+r*.5);ctx.moveTo(Lp.x+r,Lp.y-r*.5);ctx.lineTo(Lp.x-r,Lp.y+r*.5);ctx.stroke();
    ctx.lineWidth=2.5;ctx.strokeStyle=bad?RED:'#fff';ctx.stroke();
    if(zn!=='in')txt(zn==='net'?'NET':zn==='out'?'OUT':'TIP',clamp(Lp.x,40,760),clamp(Lp.y-r-8,60,440),16,'center','Anton, Impact, sans-serif',bad?RED:'#fff');
    const bx=250,bw=300,by=412;ctx.fillStyle='#000';ctx.fillRect(bx-4,by-4,bw+8,22);ctx.fillStyle='#333';ctx.fillRect(bx,by,bw,14);ctx.fillStyle=pw>0.95?RED:'#fff';ctx.fillRect(bx,by,bw*Math.min(pw,1.2)/1.2,14);
    txt('POWER',bx-36,by+13,14);
    if(pr.type==='serve'){txt('DRAG TO AIM YOUR SERVE · LET GO TO SERVE',400,400,18);if(M.server){ctx.fillStyle='#2a2a30';ctx.fillRect(40,384,48,48);drawFace(ctx,40,384,3,M.server);txt('#'+M.server.num,64,446,14)}}
    else{const a=M.act[hitterFor(pr.z).id],c=a?pm(a.x,a.y,90):{x:248,y:200};ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(c.x,c.y,22,0,7);ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=pr.tol*2;ctx.beginPath();ctx.arc(c.x,c.y,22,0,7);ctx.stroke();
      if(pr.started){ctx.strokeStyle=RED;ctx.lineWidth=5;ctx.beginPath();ctx.arc(c.x,c.y,Math.max(1,pr.ring),0,7);ctx.stroke()}
      txt(pr.started?'LET GO WHEN THE RING HITS THE CIRCLE':'DRAG TO AIM YOUR SPIKE',400,400,18)}
  }
  if(pr&&(pr.type==='choose'||pr.type==='block')){
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,356,W,94);
    const names=['LEFT','MIDDLE','RIGHT'];
    for(let i=0;i<3;i++){const bt=BTN[i],dis=pr.type==='choose'&&i===1&&pr.p<0.45;ctx.fillStyle=dis?'#333':pr.type==='choose'?RED:'#000';ctx.beginPath();ctx.roundRect(bt.x,bt.y,bt.w,bt.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
      const h=hitterFor(i);
      const off=pr.type==='choose'?22:0;if(pr.type==='choose'){ctx.fillStyle='#2a2a30';ctx.fillRect(bt.x+8,bt.y+9,48,48);drawFace(ctx,bt.x+8,bt.y+9,3,h)}
      txt((i+1)+'  '+(pr.type==='choose'?names[i]:'BLOCK '+names[i]),bt.x+bt.w/2+off,bt.y+28,20);
      txt(pr.type==='choose'?(dis?'PASS TOO LOW':'#'+h.num+' '+h.last.toUpperCase()+' · '+h.r.attack):'',bt.x+bt.w/2+off,bt.y+52,14)}
    ctx.fillStyle=RED;ctx.fillRect(0,350,W*(pr.n/pr.max),6);
    txt(pr.type==='choose'?'PICK YOUR HITTER: AVOID THE DOUBLE BLOCK':'BLOCK THE GLOWING HITTER',400,346,17);
  }
  if(M.banner&&M.banner.n>0){ctx.globalAlpha=Math.min(1,M.banner.n/15);const by=pr&&pr.type!=='start'?92:150;txt(M.banner.text,400,by,34,'center','BPimperial, Impact, sans-serif');if(M.banner.sub)txt(M.banner.sub,400,by+30,18);ctx.globalAlpha=1}
}
function frame(){raf=0;if(!active||!M||document.hidden||view!=='match')return;step();if(M)draw();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active&&view==='match'&&M)raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loop()});

S=load();
if(S&&S.phase==='offseason')view=S.trophy?'trophy':'offseason';
render();
window.Dynasty={show(){active=true;if(view==='trophy'){render();return}if(view==='match'){if(!cv||!root.contains(cv))render();loop();if(M&&!M.over&&!(M.prompt&&M.prompt.type==='start'))window.Snd&&Snd.music('dynasty')}},pause(){active=false},_dbg:()=>({S,M,view})};
})();
