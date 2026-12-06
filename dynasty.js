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
const RIVALS=[['Prairie Storm','PRS','#3a6fd8'],['Red River Rapids','RRR','#e8742a'],['Badlands Bison','BAD','#8b5a2b'],['Northern Lights','NLT','#2fb37a'],['Dakota Dust Devils','DDD','#c9a227'],['Missouri Monarchs','MON','#7b4fd0'],['Agassiz Lakers','AGL','#1aa3c4']];
const UPG={train:['Training Facility','Players improve more every offseason and can pick up skill during the season.'],coach:['Coaching Staff','Bigger sweet spots on serves, spikes and blocks, and a small edge in simmed matches.'],recruit:['Recruiting Network','More prospects to choose from, and better ones.'],fans:['Fan Section','Earn extra coins for every win.']};
const UPCOST=[0,4,8,14,22]; // cost to go from level i to i+1
const STARCOST=[0,0,2,4,7,10];
const ovr=p=>Math.round(STATS.reduce((s,k)=>s+p.r[k]*(WEIGHT[p.pos][k]||0),0));
const mf=p=>0.9+0.15*p.morale/100;
const eff=(p,k)=>p.r[k]*mf(p);

let S=null, view='home', active=false, confirmReset=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{const v=localStorage.getItem(KEY);return v?JSON.parse(v):null}catch(e){return null}};

function usedNums(){return new Set(S.roster.map(p=>p.num))}
function makePlayer(pos,grade,base,pot){
  const r={};STATS.forEach(k=>{const w=WEIGHT[pos][k]||0;r[k]=clamp(Math.round(base-12+w*40+ri(-8,8)+(grade-6)*2),15,99)});
  let num;const used=S?usedNums():new Set();do{num=ri(1,30)}while(used.has(num));
  return {id:uid(),first:pick(FIRST),last:pick(LAST),pos,grade,r,pot:pot||ri(1,5),morale:70+ri(-8,8),starter:false,num,xt:0,games:0};
}
function seasonLabel(){return S.year+'–'+String(S.year+1).slice(2)}
function newDynasty(){
  S={v:1,year:2026,season:1,coins:5,upg:{train:1,coach:1,recruit:1,fans:1},roster:[],teams:[],week:0,phase:'season',sched:[],playoff:null,history:[],settings:{len:15},results:[],pros:[],off:null,dinnerWeek:-1,titles:0};
  const plan=[['S',10],['S',7],['OH',11],['OH',9],['OH',7],['MB',10],['MB',8],['OPP',9],['L',10],['L',6]];
  plan.forEach(([pos,g])=>S.roster.push(makePlayer(pos,g,40+ri(0,8))));
  const rs=[49,52,54,56,58,60,63].sort(()=>R()-.5);
  S.teams=[{name:'Crusaders',short:'CRU',color:RED,rating:0}].concat(RIVALS.map((t,i)=>({name:t[0],short:t[1],color:t[2],rating:rs[i]})));
  startSeason(true);
}
function startSeason(first){
  if(!first){S.year++;S.season++;S.teams.forEach((t,i)=>{if(i>0)t.rating=clamp(t.rating+ri(0,3),40,92)})}
  S.teams.forEach(t=>{t.w=0;t.l=0;t.sw=0;t.sl=0});
  S.sched=roundRobin(8);S.week=0;S.phase='season';S.playoff=null;S.results=[];S.dinnerWeek=-1;
  S.roster.forEach(p=>{p.xt=0;p.morale=clamp(Math.round(p.morale*0.5+35),40,90)});
  ensureRoster();autoLineup();save();
}
function roundRobin(n){const a=[...Array(n).keys()],rounds=[];for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++)pr.push([a[i],a[n-1-i]]);rounds.push(pr);a.splice(1,0,a.pop())}return rounds.sort(()=>R()-.5)}
function ensureRoster(){for(const pos in NEED){let have=S.roster.filter(p=>p.pos===pos).length;while(have<NEED[pos]){S.roster.push(Object.assign(makePlayer(pos,9,32,ri(1,2)),{walkon:true}));have++}}}
function autoLineup(){S.roster.forEach(p=>p.starter=false);for(const pos in NEED){S.roster.filter(p=>p.pos===pos).sort((a,b)=>ovr(b)*mf(b)-ovr(a)*mf(a)).slice(0,NEED[pos]).forEach(p=>p.starter=true)}}
function starters(){const st=S.roster.filter(p=>p.starter),g=pos=>st.filter(p=>p.pos===pos).sort((a,b)=>ovr(b)-ovr(a));
  const oh=g('OH'),mb=g('MB');return {S:g('S')[0],OH1:oh[0],OH2:oh[1],MB1:mb[0],MB2:mb[1],OPP:g('OPP')[0],L:g('L')[0]}}
function teamOvr(){const st=S.roster.filter(p=>p.starter);return Math.round(st.reduce((s,p)=>s+ovr(p),0)/st.length)}
function chem(){const st=S.roster.filter(p=>p.starter);return Math.round(st.reduce((s,p)=>s+p.morale,0)/st.length)}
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
function applyOurResult(opp,s,played){
  const win=s[0]>s[1];
  if(S.phase==='season')record(0,opp,s);
  const bonus=win?3+(S.upg.fans-1)+(S.phase==='playoffs'?3:0):1;S.coins+=bonus;
  S.roster.forEach(p=>{if(p.starter){p.morale=clamp(p.morale+(win?6:-4),20,100);p.games++}else p.morale=clamp(p.morale+(win?-1:-4),20,100);
    if(p.starter&&R()<0.06*S.upg.train){const k=pick(STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.1));p.r[k]=clamp(p.r[k]+1,15,99)}});
  S.results.unshift({opp:S.teams[opp].short,s,win,stage:S.phase==='playoffs'?S.playoff.stage:'wk'+(S.week+1),played});
  return bonus;
}
function advanceAfterOurMatch(opp,s){
  if(S.phase==='season'){
    S.sched[S.week].forEach(([a,b])=>{if(a!==0&&b!==0)record(a,b,simMatch(a,b))});
    S.week++;
    if(S.week>=7)startPlayoffs();
  }else if(S.phase==='playoffs')playoffResult(opp,s);
  save();
}
function startPlayoffs(){const st=standings();const seeds=st.slice(0,4).map(t=>t.i);S.playoff={seeds,semis:[[seeds[0],seeds[3]],[seeds[1],seeds[2]]],winners:[],final:null,champ:null,stage:'semi',finalScore:null};S.phase='playoffs';
  if(!seeds.includes(0))simRestOfPlayoffs()}
function playoffResult(opp,s){const po=S.playoff;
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
  S.history.unshift({year:seasonLabel(),w:us.w,l:us.l,result,champ:S.teams[po.champ].name});
  // offseason: graduate, progress, prospects
  const grads=S.roster.filter(p=>p.grade>=12);
  S.roster=S.roster.filter(p=>p.grade<12);
  const gains=[];
  S.roster.forEach(p=>{p.grade++;const g=ri(1,3)+p.pot+(S.upg.train-1);const keys=STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.1);
    for(let i=0;i<g;i++){const k=pick(keys);p.r[k]=clamp(p.r[k]+1,15,99)}gains.push({name:p.first+' '+p.last,g})});
  S.pros=makeProspects();S.phase='offseason';S.off={result,grads:grads.map(p=>p.first+' '+p.last+' ('+POSNAME[p.pos]+')'),gains,champ:S.teams[po.champ].name};
  view='offseason';save();
}
function makeProspects(){const n=4+S.upg.recruit;const out=[];for(let i=0;i<n;i++){const stars=clamp(ri(1,3)+Math.floor(R()*S.upg.recruit/2),1,5);const pos=pick(['S','OH','OH','MB','MB','OPP','L']);
  out.push(Object.assign(makePlayer(pos,ri(6,9),30+stars*6+ri(0,4),clamp(stars+ri(-1,1),1,5)),{stars,cost:STARCOST[stars]}))}return out.sort((a,b)=>b.stars-a.stars)}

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
  if(view==='home')h+=homeView();else if(view==='roster')h+=rosterView();else if(view==='standings')h+=standingsView();else if(view==='upgrades')h+=upgradesView();else if(view==='history')h+=historyView();else if(view==='offseason')h+=offseasonView();else if(view==='result')h=header()+resultView();
  root.innerHTML=h;paintFaces();
}
function homeView(){
  const g=nextGame();if(!g){view=S.phase==='offseason'?'offseason':'home';return S.phase==='offseason'?offseasonView():''}
  const o=S.teams[g.opp];const dinner=S.dinnerWeek===S.week+(S.phase==='playoffs'?100:0);
  let recent=S.results.slice(0,4).map(r=>`<li>${r.win?'<b>W</b>':'L'} ${r.s[0]}–${r.s[1]} vs ${esc(r.opp)}${r.played?'':' <span class="dsmall">(simmed)</span>'}</li>`).join('');
  return `<div class="dcard"><h4 style="margin-top:0">${g.label}</h4>
  <div class="dvs"><div><div class="tm">Crusaders</div><div class="dsmall">Team ${teamOvr()} · Chemistry ${chem()}</div></div><div class="v">VS</div><div><div class="tm">${esc(o.name)}</div><div class="dsmall">Team ${o.rating} · ${o.w}–${o.l}</div></div></div>
  <div class="drow" style="justify-content:center"><button class="dbtn" data-act="play">Play match</button><button class="dbtn alt" data-act="sim">Sim match</button></div></div>
  <div class="dcard"><h4 style="margin-top:0">Team chemistry: ${chem()}</h4><p class="dsmall">Happy players play better. Starters get happier when you win. Bench players get restless.</p>
  <button class="dbtn sm" data-act="dinner" ${dinner||S.coins<2?'disabled':''}>Team dinner (2 coins): +8 morale for everyone</button></div>
  <div class="dcard"><h4 style="margin-top:0">Settings</h4><div class="drow"><span>Points per set:</span><button class="dbtn sm ${S.settings.len===11?'on':'alt'}" data-act="len11">11 (quick)</button><button class="dbtn sm ${S.settings.len===15?'on':'alt'}" data-act="len15">15</button><button class="dbtn sm ${S.settings.len===25?'on':'alt'}" data-act="len25">25 (real)</button></div></div>
  ${recent?`<div class="dcard"><h4 style="margin-top:0">Recent results</h4><ul style="margin:0;padding-left:20px">${recent}</ul></div>`:''}`;
}
function rosterView(){
  const order={S:0,OH:1,MB:2,OPP:3,L:4};const list=S.roster.slice().sort((a,b)=>(b.starter-a.starter)||(order[a.pos]-order[b.pos])||(ovr(b)-ovr(a)));
  const rows=list.map(p=>`<tr><td>#${p.num}</td><td>${faceTag(p)}<b>${esc(p.first+' '+p.last)}</b>${p.starter?' <span class="tag">Starter</span>':''}<div class="dsmall">${STATS.map(k=>SLAB[k]+' '+p.r[k]).join(' · ')}</div></td><td>${p.pos}</td><td>${p.grade}</td><td><b>${ovr(p)}</b></td><td>${stars(p.pot)}</td><td>${mbar(p.morale)}</td>
    <td><div class="drow">${p.starter?'':`<button class="dbtn sm" data-act="start" data-id="${p.id}">Start</button>`}<button class="dbtn sm alt" data-act="train" data-id="${p.id}" ${S.coins<3||p.xt>=2?'disabled':''}>Train (3)</button></div></td></tr>`).join('');
  return `<div class="dcard"><p class="dsmall">Your lineup: 1 setter, 2 outsides, 2 middles, 1 opposite and 1 libero. Tap <b>Start</b> to put a bench player in for the weakest starter at his position. Training costs 3 coins and adds +2 to a player's main skills (twice per season). Stars show potential: how much a player can grow.</p>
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
  return `<div class="dcard"><h4 style="margin-top:0">Club history</h4><p>Championships: <b>${S.titles}</b></p>${S.history.length?'<div class="dwrap"><table class="dtbl"><thead><tr><th>Season</th><th>Record</th><th>Finish</th><th>Champion</th></tr></thead><tbody>'+S.history.map(h=>`<tr><td>${h.year}</td><td>${h.w}–${h.l}</td><td>${h.result}</td><td>${esc(h.champ)}</td></tr>`).join('')+'</tbody></table></div>':'<p>No finished seasons yet.</p>'}</div>
  <div class="dcard"><h4 style="margin-top:0">Start over</h4><p class="dsmall">This erases your dynasty on this device.</p><button class="dbtn sm alt" data-act="reset">${confirmReset?'Tap again to erase everything':'New dynasty'}</button></div>`;
}
function offseasonView(){
  const o=S.off||{grads:[],gains:[],result:'',champ:''};
  const pros=S.pros.map(p=>`<tr><td>${faceTag(p)}<b>${esc(p.first+' '+p.last)}</b><div class="dsmall">${STATS.map(k=>SLAB[k]+' '+p.r[k]).join(' · ')}</div></td><td>${p.pos}</td><td>${p.grade}</td><td><b>${ovr(p)}</b></td><td>${stars(p.stars)}</td><td>${p.signed?'<span class="tag">Signed</span>':`<button class="dbtn sm" data-act="sign" data-id="${p.id}" ${S.coins<p.cost||S.roster.length>=12?'disabled':''}>Sign (${p.cost?p.cost+' coins':'free'})</button>`}</td></tr>`).join('');
  return `<div class="dcard"><h3>${seasonLabel()} is in the books</h3><p>Your finish: <b>${o.result}</b>. Champion: <b>${esc(o.champ)}</b>.</p>
  ${o.grads.length?`<h4>Graduating seniors</h4><p>${o.grads.map(esc).join(', ')}</p>`:''}
  <h4>Offseason growth</h4><p class="dsmall">${o.gains.map(g=>esc(g.name)+' +'+g.g).join(' · ')||'—'}</p></div>
  <div class="dcard"><h4 style="margin-top:0">Recruiting</h4><p class="dsmall">Roster: ${S.roster.length} of 12. You need at least 1 setter, 2 outsides, 2 middles, 1 opposite and 1 libero (walk-ons fill any gaps).</p>
  <div class="dwrap"><table class="dtbl"><thead><tr><th>Prospect</th><th>Pos</th><th>Gr</th><th>OVR</th><th>Stars</th><th></th></tr></thead><tbody>${pros}</tbody></table></div></div>
  <div class="drow"><button class="dbtn" data-act="nextseason">Start ${S.year+1}–${String(S.year+2).slice(2)} season</button></div>`;
}
let lastResult=null;
function resultView(){const r=lastResult;const o=S.teams[r.opp];
  return `<div class="dcard" style="text-align:center"><h3>${r.win?'Victory!':'Tough loss'}</h3><p class="dvs" style="display:block"><span class="tm">Crusaders ${r.s[0]} – ${r.s[1]} ${esc(o.name)}</span></p>
  ${r.stats?`<p class="dsmall">Kills ${r.stats.kills} · Aces ${r.stats.aces} · Blocks ${r.stats.blocks} · Errors ${r.stats.errors}</p>`:''}
  <p>+${r.bonus} coins</p><button class="dbtn" data-act="continue">Continue</button></div>`}

/* ---------- actions ---------- */
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;window.Snd&&Snd.play('click');
  const act=b.dataset.act, v=b.dataset.view;
  if(v){view=v;confirmReset=false;render();return}
  if(act==='new'){newDynasty();view='home';render()}
  else if(act==='play'){const g=nextGame();if(g)startMatch(g.opp,g.label)}
  else if(act==='sim'){const g=nextGame();if(!g)return;const s=simMatch(0,g.opp);const bonus=applyOurResult(g.opp,s,false);lastResult={opp:g.opp,s,win:s[0]>s[1],bonus};advanceAfterOurMatch(g.opp,s);view='result';render()}
  else if(act==='continue'){view=S.phase==='offseason'?'offseason':'home';render()}
  else if(act==='dinner'){if(S.coins>=2){S.coins-=2;S.dinnerWeek=S.week+(S.phase==='playoffs'?100:0);S.roster.forEach(p=>p.morale=clamp(p.morale+8,20,100));save();render()}}
  else if(act&&act.startsWith('len')){S.settings.len=+act.slice(3);save();render()}
  else if(act==='start'){const p=S.roster.find(x=>x.id===b.dataset.id);const out=S.roster.filter(x=>x.starter&&x.pos===p.pos).sort((a,c)=>ovr(a)-ovr(c))[0];if(out)out.starter=false;p.starter=true;save();render()}
  else if(act==='best'){autoLineup();save();render()}
  else if(act==='train'){const p=S.roster.find(x=>x.id===b.dataset.id);if(S.coins>=3&&p.xt<2){S.coins-=3;p.xt++;STATS.filter(k=>(WEIGHT[p.pos][k]||0)>=.25).forEach(k=>p.r[k]=clamp(p.r[k]+2,15,99));save();render()}}
  else if(act==='upg'){const k=b.dataset.k,c=UPCOST[S.upg[k]];if(S.coins>=c&&S.upg[k]<5){S.coins-=c;S.upg[k]++;if(k==='recruit'&&S.phase==='offseason')S.pros=S.pros.concat(makeProspects().slice(0,1));save();render()}}
  else if(act==='sign'){const p=S.pros.find(x=>x.id===b.dataset.id);if(p&&!p.signed&&S.coins>=p.cost&&S.roster.length<12){S.coins-=p.cost;p.signed=true;const np=Object.assign({},p);delete np.stars;delete np.cost;delete np.signed;np.morale=80;const used=usedNums();while(used.has(np.num))np.num=ri(1,30);S.roster.push(np);save();render()}}
  else if(act==='nextseason'){startSeason(false);view='home';render()}
  else if(act==='reset'){if(!confirmReset){confirmReset=true;render()}else{confirmReset=false;try{localStorage.removeItem(KEY)}catch(_){}S=null;view='home';render()}}
});

/* ---------- match engine ---------- */
const W=800,H=450,LANES=[100,200,300];
let cv=null,ctx=null,M=null,raf=0;
function renderMatch(){
  root.innerHTML=`<div class="dstage"><canvas id="dcv" width="800" height="450" aria-label="Volleyball match. Tap or press space for timing, 1 2 3 to choose a side."></canvas></div>
  <div class="drow" style="margin-top:10px"><button class="dbtn sm ${M&&M.auto?'on':'alt'}" data-mact="auto">Auto-play: ${M&&M.auto?'on':'off'}</button><button class="dbtn sm alt" data-mact="simset">Sim rest of set</button><button class="dbtn sm alt" data-mact="simmatch">Sim rest of match</button></div>
  <p class="dsmall" style="margin-top:8px"><b>How to play:</b> <b>Serve:</b> drag toward where you want the ball to land and let go. A longer drag is a harder serve, but it can sail out. <b>Attack:</b> pick a hitter (buttons or keys 1, 2, 3), then drag to aim your spike and let go when the shrinking ring hits the white circle. Aim for open floor away from their diggers. A short drag is a soft tip over the block. <b>Defense:</b> block the side where their hitter is glowing. <b>Keyboard:</b> arrow keys aim, Space serves, and for spikes press Space to start the ring and again to hit.</p>`;
  cv=root.querySelector('#dcv');ctx=cv.getContext('2d');
  const cpos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const pt=cpos(e);const pr=M&&M.prompt;
    if(pr&&(pr.type==='serve'||pr.type==='spike')&&!M.over){try{cv.setPointerCapture(e.pointerId)}catch(_){}pr.drag={sx:pt.x,sy:pt.y};if(pr.type==='spike')pr.started=true;return}
    input(pt)});
  cv.addEventListener('pointermove',e=>{const pr=M&&M.prompt;if(!pr||!pr.drag)return;const pt=cpos(e),vx=pt.x-pr.drag.sx,vy=pt.y-pr.drag.sy;if(Math.hypot(vx,vy)>12)pr.aim={dx:vx,dy:vy}});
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
    stats:{kills:0,aces:0,blocks:0,errors:0},hb:-1,oz:-1,decoy:-1,hit:null};
  M.firstServe=M.serve;jitterDef();view='match';render();
  banner('TAP TO START',0);M.prompt={type:'start'};
}
const oppR=()=>S.teams[M.opp].rating;
const ourPass=()=>(eff(M.st.L,'pass')*1.2+eff(M.st.OH1,'pass')+eff(M.st.OH2,'pass'))/3.2;
const ourBlock=()=>(eff(M.st.MB1,'block')+eff(M.st.MB2,'block')+eff(M.st.OPP,'block'))/3;
const coach=()=>S.upg.coach-1;
const hitterFor=z=>[M.st.OH1,M.st.MB1,M.st.OPP][z];
/* pure outcome functions (shared by played and simmed rallies) */
function serveOut(m){const sv=eff(M.servers[M.srv%6],'serve');if(m<0.12)return {t:'err'};const ace=clamp(0.02+m*0.13+(sv-oppR())/350,0.01,0.3);if(R()<ace)return {t:'ace'};return {t:'rally',q:clamp(0.7-m*0.35+(oppR()-sv)/120+R()*0.25,0.15,1)}}
function recvOut(){const os=oppR()+ri(-8,8),r=R(),ace=clamp(0.05+(os-ourPass())/250,0.02,0.2);if(r<0.07)return {t:'err'};if(r<0.07+ace)return {t:'ace'};return {t:'rally',q:clamp(0.55+(ourPass()-os)/90+R()*0.3-0.15,0.15,1)}}
function spikeOut(z,tm,p,hb){
  if(tm<0.15&&R()<0.7)return {t:'err'};
  const h=hitterFor(z),atk=eff(h,'attack'),setQ=eff(M.st.S,'set')/100*(0.55+0.45*p),stack=z===hb?1:0.35;
  const power=atk*(0.55+0.45*tm)*(0.75+0.35*setQ)+coach()*1.5, def=(oppR()+ri(-6,6))*(0.75+0.45*stack);
  const kill=clamp(0.42+(power-def)/90,0.08,0.88),blk=clamp(0.05+0.14*stack-0.06*tm,0.02,0.25),r=R();
  if(r<kill)return {t:'kill'};if(r<kill+blk)return {t:'blocked'};return {t:'dug',q:0.3+R()*0.5};
}
function oppAtkOut(oz,bz,op){
  const correct=bz===oz, stuff=correct?clamp(0.18+(ourBlock()-oppR())/140+coach()*0.02,0.06,0.45):0.03;
  const kill=clamp(0.38+((oppR()+ri(-6,6))*(0.7+0.3*op)-ourPass()*0.95)/100-(correct?0.12:0)+(bz<0?0.05:0),0.08,0.75),r=R();
  if(r<stuff)return {t:'stuff'};if(r<stuff+0.08)return {t:'oerr'};if(r<stuff+0.08+kill)return {t:'okill'};return {t:'dug',q:0.3+R()*0.45};
}
function oppZone(op){const w=op<0.4?[.55,0,.45]:[.4,.25,.35];const r=R();return r<w[0]?0:r<w[0]+w[1]?1:2}
function jitterDef(){M.def=[0,1,2].map(i=>({x:600+ri(0,80),y:LANES[i]+ri(-38,38)}))}
const openness=L=>{let d=1e9;for(const q of M.def.concat([{x:470,y:LANES[1]}]))d=Math.min(d,Math.hypot(L.x-q.x,L.y-q.y));return clamp(d/110,0,1)};
function origin(pr){return pr.type==='serve'?{x:P.srv.x,y:P.srv.y}:{x:330,y:LANES[pr.z]}}
function landing(pr){const O=origin(pr),K=pr.type==='serve'?2.6:2.0;return {x:O.x+pr.aim.dx*K,y:O.y+pr.aim.dy*K}}
function power(pr){const K=pr.type==='serve'?2.6:2.0;return clamp(Math.hypot(pr.aim.dx,pr.aim.dy)*K/(pr.type==='serve'?640:400),0,1.3)}
function zoneOf(L,pr){if(L.x<404)return 'net';if(L.x>780||L.y<50||L.y>350)return 'out';if(pr.type==='spike'&&L.x<480)return 'tip';return 'in'}
function serveOutAim(L,pw,pr){const zn=zoneOf(L,pr);if(zn==='net'||zn==='out')return {t:'err',why:zn};if(R()<0.02+Math.max(0,pw-0.85)*0.5)return {t:'err',why:'out'};
  const sv=eff(M.servers[M.srv%6],'serve'),op=openness(L);const ace=clamp(0.02+0.12*op+0.10*pw+(sv-oppR())/350,0.01,0.35);if(R()<ace)return {t:'ace'};
  return {t:'rally',q:clamp(0.75-0.25*op-0.2*pw+(oppR()-sv)/120+R()*0.2,0.15,1)}}
function spikeOutAim(z,tm,p,hb,L,pw,pr){const zn=zoneOf(L,pr);if(zn==='net'||zn==='out')return {t:'err',why:zn};if(tm<0.15&&R()<0.6)return {t:'err',why:R()<.5?'net':'out'};
  const h=hitterFor(z),atk=eff(h,'attack'),setQ=eff(M.st.S,'set')/100*(0.55+0.45*p);
  const skill=(atk*(0.55+0.45*tm)*(0.75+0.35*setQ)+coach()*1.5-(oppR()+ri(-6,6)))/110,op=openness(L);let kill,blk;
  if(zn==='tip'){blk=0.02;kill=clamp(0.22+0.4*op+skill*0.5,0.05,0.7)}
  else{const away=clamp(Math.abs(L.y-LANES[z])/160,0,1),stack=z===hb?1:0.35;blk=clamp((0.05+0.16*stack)*(1-0.6*away)-0.05*tm,0.02,0.3);kill=clamp(0.2+0.35*op+0.22*Math.min(pw,1)+skill,0.06,0.9)}
  const r=R();if(r<kill)return {t:'kill',tip:zn==='tip'};if(r<kill+blk)return {t:'blocked'};return {t:'dug',q:0.3+R()*0.5}}
/* animation helpers */
function fly(to,h,n,then){M.anim={from:{x:M.ball.x,y:M.ball.y},to,h,n,f:0,then}}
function wait(n,then){M.wait={n,then}}
function banner(text,n,sub){M.banner={text,n:n||60,sub}}
const P={srv:{x:30,y:300},oSrv:{x:770,y:100},set:{x:372,y:150},oSet:{x:428,y:250}};
/* rally flow */
function nextRally(){
  window.Snd&&Snd.play('whistle');M.rally=0;M.hb=-1;M.oz=-1;M.decoy=-1;M.hit=null;
  if(M.serve===0){const s=M.servers[M.srv%6];M.ball={x:P.srv.x,y:P.srv.y,z:30};M.server=s;
    jitterDef();M.prompt={type:'serve',aim:{dx:(600-P.srv.x)/2.6,dy:(200-P.srv.y)/2.6},drag:null};M.phase='serve';banner('#'+s.num+' '+s.last+' TO SERVE',70);if(M.auto)autoPrompt()}
  else{M.ball={x:P.oSrv.x,y:P.oSrv.y,z:30};M.phase='oserve';wait(26,()=>{const lane=ri(0,2);(window.Snd&&Snd.play('serve'),0);fly({x:165,y:LANES[lane]},120,60,()=>{const o=recvOut();
    if(o.t==='err'){banner('THEIR SERVE IS OUT');point(0)}else if(o.t==='ace'){banner('ACE AGAINST US');point(1)}else ourAttack(o.q)})})}
}
function ourAttack(p){
  M.rally++;if(M.rally>10){banner(R()<.5?'LONG RALLY WON':'LONG RALLY LOST');point(R()<.5?0:1);return}
  M.phase='pass';window.Snd&&Snd.play('bump');fly(P.set,140,40,()=>{M.hb=ri(0,2);M.pass=p;M.prompt={type:'choose',n:240,max:240,p};M.phase='choose';if(M.auto)autoPrompt()});
}
function choose(z){
  const pr=M.prompt;if(z===1&&pr.p<0.45)return; M.prompt=null;M.hit=z;
  const h=hitterFor(z);window.Snd&&Snd.play('bump');fly({x:330,y:LANES[z]},150,34,()=>{jitterDef();M.prompt={type:'spike',ring:86,speed:1.15+R()*0.35,tol:9+2*coach(),z,aim:{dx:120,dy:(200-LANES[z])/2.4},drag:null,started:false};M.phase='spike';if(M.auto)autoPrompt()});
  banner(h.last.toUpperCase()+' ON THE ATTACK',40);
}
function doSpike(tmOver){
  const pr=M.prompt;if(!pr||pr.type!=='spike')return;const z=pr.z;
  const tm=tmOver!=null?tmOver:clamp(1-Math.max(0,Math.abs(pr.ring-22)-pr.tol)/40,0,1);
  const L=landing(pr),pw=power(pr);M.prompt=null;window.Snd&&Snd.play(zoneOf(L,pr)==='tip'?'bump':'spike');const o=spikeOutAim(z,tm,M.pass,M.hb,L,pw,pr);
  const to=o.t==='err'&&o.why==='net'?{x:398,y:clamp(L.y,60,340)}:o.t==='blocked'?{x:410,y:LANES[z]}:{x:clamp(L.x,0,800),y:clamp(L.y,10,440)};
  fly(to,o.t==='err'?16:(zoneOf(L,{type:'spike'})==='tip'?40:10),Math.round(o.t==='kill'&&!o.tip?16+10*(1-Math.min(pw,1)):22),()=>{
    if(o.t==='err'){M.stats.errors++;banner(o.why==='net'?'INTO THE NET':'HIT OUT');point(1)}
    else if(o.t==='kill'){M.stats.kills++;banner(o.tip?'TIP KILL!':'KILL!',60,tm>0.85?'Perfect timing':openness(L)>0.8?'Found the open floor':'');point(0)}
    else if(o.t==='blocked'){banner('BLOCKED!',60,z===M.hb?'Hit into the double block':'They got a hand on it');point(1)}
    else{banner('DUG!',40);jitterDef();oppAttack(o.q)}
  });
}
function doServe(){
  const pr=M.prompt;if(!pr||pr.type!=='serve')return;const L=landing(pr),pw=power(pr);M.prompt=null;window.Snd&&Snd.play('serve');const o=serveOutAim(L,pw,pr);
  const to=o.t==='err'&&L.x<404?{x:398,y:clamp(L.y,60,340)}:{x:clamp(L.x,0,800),y:clamp(L.y,10,440)};
  fly(to,120,Math.round(60-18*Math.min(pw,1)),()=>{
    if(o.t==='err'){M.stats.errors++;banner(L.x<404?'SERVE IN THE NET':'SERVE IS OUT');point(1)}
    else if(o.t==='ace'){M.stats.aces++;banner('ACE!',60,openness(L)>0.8?'Right in the seam':'');point(0)}
    else oppAttack(o.q)});
}
function oppAttack(op){
  M.rally++;if(M.rally>10){banner(R()<.5?'LONG RALLY WON':'LONG RALLY LOST');point(R()<.5?0:1);return}
  M.phase='opass';window.Snd&&Snd.play('bump');fly(P.oSet,140,40,()=>{M.oz=oppZone(op);M.decoy=op>0.5&&R()<0.4?(M.oz+ri(1,2))%3:-1;M.op=op;
    M.prompt={type:'block',n:Math.round(120+12*coach()),max:Math.round(120+12*coach())};M.phase='block';if(M.auto)autoPrompt()});
}
function block(bz){
  M.prompt=null;const oz=M.oz,o=oppAtkOut(oz,bz,M.op);M.bz=bz;window.Snd&&Snd.play('click');setTimeout(()=>window.Snd&&Snd.play('spike'),300);
  fly({x:470,y:LANES[oz]},150,24,()=>{
    const tx=o.t==='stuff'?520+R()*120:o.t==='oerr'?(R()<.5?400:12):60+R()*260, ty=o.t==='stuff'?LANES[oz]:60+R()*280;
    fly({x:tx,y:ty},10,21,()=>{
      if(o.t==='stuff'){M.stats.blocks++;banner('STUFF BLOCK!',60,'Great read');point(0)}
      else if(o.t==='oerr'){banner('THEIR HIT IS OUT');point(0)}
      else if(o.t==='okill'){banner('THEY SCORE',50,bz===oz?'Got a hand on it':bz<0?'Too slow on the block':'Wrong side');point(1)}
      else{banner('GREAT DIG!',40);ourAttack(o.q)}
    });
  });
}
function point(w){
  M.pts[w]++;M.prompt=null;window.Snd&&Snd.play(w===0?'point':'lose');
  if(w!==M.serve){M.serve=w;if(w===0)M.srv++}
  const tgt=S.settings.len;
  if(M.pts[w]>=tgt&&M.pts[w]-M.pts[1-w]>=2){
    M.sets[w]++;
    if(M.sets[w]===2){window.Snd&&Snd.music(null);window.Snd&&Snd.play(w===0?'win':'gameover');wait(70,()=>finishMatch());banner(w===0?'MATCH WON!':'MATCH LOST',120,'Crusaders '+M.sets[0]+' – '+M.sets[1]);M.over=true;return}
    wait(90,()=>{M.pts=[0,0];M.setNo++;M.serve=M.setNo%2===1?M.firstServe:1-M.firstServe;nextRally()});banner(w===0?'SET CRUSADERS':'SET '+S.teams[M.opp].short,90,'Sets '+M.sets[0]+' – '+M.sets[1]);return;
  }
  wait(50,nextRally);
}
function finishMatch(){
  const s=M.sets.slice();const bonus=applyOurResult(M.opp,s,true);lastResult={opp:M.opp,s,win:s[0]>s[1],bonus,stats:M.stats};
  const opp=M.opp;M=null;advanceAfterOurMatch(opp,s);view='result';render();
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
function serveResolve(m){const o=serveOut(m);
  if(o.t==='err'){M.stats.errors++;banner('SERVICE ERROR');point(1)}
  else if(o.t==='ace'){M.stats.aces++;banner('ACE!',60);point(0)}
  else oppAttack(o.q)}
function fastRally(){
  let st;
  if(M.serve===0){const o=serveOut(0.35+R()*0.5);if(o.t==='err')return 1;if(o.t==='ace'){M.stats.aces++;return 0}st={side:1,q:o.q}}
  else{const o=recvOut();if(o.t==='err')return 0;if(o.t==='ace')return 1;st={side:0,q:o.q}}
  for(let i=0;i<20;i++){
    if(st.side===0){const hb=ri(0,2),ok=[0,1,2].filter(z=>z!==hb&&!(z===1&&st.q<0.45)),z=ok.length?pick(ok):0,o=spikeOut(z,0.35+R()*0.5,st.q,hb);
      if(o.t==='err'){M.stats.errors++;return 1}if(o.t==='kill'){M.stats.kills++;return 0}if(o.t==='blocked')return 1;st={side:1,q:o.q}}
    else{const oz=oppZone(st.q),o=oppAtkOut(oz,R()<0.5?oz:ri(0,2),st.q);if(o.t==='stuff'){M.stats.blocks++;return 0}if(o.t==='oerr')return 0;if(o.t==='okill')return 1;st={side:0,q:o.q}}
  }
  return R()<.5?0:1;
}
function fastSim(all){
  if(!M||M.over)return;M.anim=null;M.wait=null;M.prompt=null;
  const startSet=M.setNo;let guard=0;
  while(!M.over&&guard++<500){
    const w=fastRally();M.pts[w]++;if(w!==M.serve){M.serve=w;if(w===0)M.srv++}
    const tgt=S.settings.len;
    if(M.pts[w]>=tgt&&M.pts[w]-M.pts[1-w]>=2){M.sets[w]++;
      if(M.sets[w]===2){M.over=true;window.Snd&&Snd.music(null);window.Snd&&Snd.play(w===0?'win':'gameover');banner(w===0?'MATCH WON!':'MATCH LOST',120,'Crusaders '+M.sets[0]+' – '+M.sets[1]);wait(80,()=>finishMatch());return}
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
/* update + draw */
function step(){
  M.t++;
  if(M.banner&&M.banner.n>0)M.banner.n--;
  if(M.anim){const a=M.anim;a.f++;const k=Math.min(1,a.f/a.n);M.ball.x=a.from.x+(a.to.x-a.from.x)*k;M.ball.y=a.from.y+(a.to.y-a.from.y)*k;M.ball.z=Math.sin(k*Math.PI)*a.h+(1-k)*8;
    if(k>=1){M.anim=null;M.ball.z=0;a.then&&a.then()}}
  else if(M.wait){M.wait.n--;if(M.wait.n<=0){const th=M.wait.then;M.wait=null;th&&th()}}
  if(!M)return;
  const pr=M.prompt;if(!pr)return;
  if(pr.type==='spike'&&pr.started){pr.ring-=pr.speed;if(pr.ring<=2&&!M.auto)doSpike()}
  else if(pr.type==='choose'){pr.n--;if(pr.n<=0&&!M.auto){const ok=[0,1,2].filter(z=>!(z===1&&pr.p<0.45));choose(ok.sort((a,b)=>eff(hitterFor(b),'attack')-eff(hitterFor(a),'attack'))[0])}}
  else if(pr.type==='block'){pr.n--;if(pr.n<=0&&!M.auto)block(-1)}
}
function txt(s,x,y,size,align,font,color){ctx.font=size+'px '+(font||'Anton, Impact, sans-serif');ctx.textAlign=align||'center';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=color||'#fff';ctx.fillText(s,x,y)}
function dot(x,y,col,label,glow,p){
  if(glow){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.globalAlpha=glow;ctx.beginPath();ctx.arc(x,y,25+Math.sin(M.t*.3)*3,0,7);ctx.stroke();ctx.globalAlpha=1}
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+3,y+8,17,7,0,0,7);ctx.fill();
  ctx.fillStyle='#1b1b20';ctx.beginPath();ctx.arc(x,y,19,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke();
  if(p){ctx.save();ctx.beginPath();ctx.arc(x,y,17.5,0,7);ctx.clip();drawFace(ctx,Math.round(x-16),Math.round(y-15),2,p,col);ctx.restore()}
  if(label){ctx.font='12px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(label,x,y+31);ctx.fillStyle='#fff';ctx.fillText(label,x,y+31)}
}
function oppPlayer(i){if(!M.oppP)M.oppP=[];if(!M.oppP[i])M.oppP[i]={id:'opp-'+M.opp+'-'+S.year+'-'+i,morale:62+ri(0,20)};return M.oppP[i]}

function draw(){
  if(!ctx||!M)return;const oc=S.teams[M.opp].color;
  ctx.fillStyle='#14141a';ctx.fillRect(0,0,W,H);
  // court
  ctx.fillStyle='#c98b4a';ctx.fillRect(20,50,760,300);
  ctx.fillStyle='rgba(205,11,63,.18)';ctx.fillRect(20,50,380,300);
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(20,50,760,300);
  ctx.beginPath();ctx.moveTo(280,50);ctx.lineTo(280,350);ctx.moveTo(520,50);ctx.lineTo(520,350);ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(405,50,14,300);                       // net shadow on the floor
  ctx.fillStyle='rgba(20,20,24,.55)';ctx.fillRect(392,46,16,308);                     // mesh band
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.beginPath();
  for(let y=46;y<=354;y+=6){ctx.moveTo(392,y+.5);ctx.lineTo(408,y+.5)}
  for(let x=392;x<=408;x+=4){ctx.moveTo(x+.5,46);ctx.lineTo(x+.5,354)}ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillRect(391,46,4,308);ctx.fillStyle='#d9d9d9';ctx.fillRect(395,46,1,308);   // white top tape
  for(const ay of [50,350]){for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#fff':RED;ctx.fillRect(396,ay-8+k*4,8,4)}}   // antennas
  for(const py of [38,362]){ctx.fillStyle='#9aa3ad';ctx.beginPath();ctx.arc(400,py,7,0,7);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#5f6670';ctx.beginPath();ctx.arc(400,py,3,0,7);ctx.fill()}   // posts
  // players
  const st=M.st,us=[[st.OH1,330,LANES[0]],[st.MB1,330,LANES[1]],[st.OPP,330,LANES[2]],[st.OH2,165,LANES[0]],[st.L,165,LANES[1]],[st.S,P.set.x,P.set.y]];
  us.forEach(([p,x,y],i)=>{let gx=x,gy=y;if(M.phase==='serve'&&p===M.server){gx=P.srv.x;gy=P.srv.y}
    const glow=M.prompt&&M.prompt.type==='choose'&&i<3&&!(i===1&&M.prompt.p<0.45)?0.8:0;dot(gx,gy,RED,'#'+p.num,glow,p)});
  for(let i=0;i<3;i++){let y=LANES[i];const blockers=M.hb>=0&&M.prompt&&M.prompt.type==='choose'?(i===M.hb?2:1):1;
    if(blockers===2){dot(470,y-20,oc,'',0,oppPlayer(i));dot(470,y+20,oc,'',0,oppPlayer(6));txt('BLOCK',470,y-46,14)}else dot(470,y,oc,'',M.prompt&&M.prompt.type==='block'?(i===M.oz?0.95:i===M.decoy&&M.prompt.n>M.prompt.max*0.5?0.5:0):0,oppPlayer(i));
    const dp=M.def?M.def[i]:{x:635,y};dot(dp.x,dp.y,oc,'',0,oppPlayer(3+i))}
  // ball
  const b=M.ball;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(b.x,b.y+4,9,4,0,0,7);ctx.fill();
  const by=b.y-b.z;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x,by,9+b.z/40,0,7);ctx.fill();ctx.strokeStyle=RED;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,by,6+b.z/50,-.6,1.6);ctx.stroke();ctx.strokeStyle='#000';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.x,by,9+b.z/40,0,7);ctx.stroke();
  // scoreboard
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,40);
  txt('CRUSADERS',150,29,22);txt(String(M.pts[0]),300,30,28,'center','Anton, Impact, sans-serif',RED);
  txt(String(M.pts[1]),500,30,28,'center','Anton, Impact, sans-serif',RED);txt(S.teams[M.opp].name.toUpperCase(),650,29,20);
  txt('SET '+M.setNo+'  ·  '+M.sets[0]+'–'+M.sets[1],400,28,16);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(M.serve===0?272:528,20,5,0,7);ctx.fill();
  // prompts
  const pr=M.prompt;
  if(pr&&pr.type==='start'){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,40,W,H-40);txt(M.label.toUpperCase(),400,170,22);txt('CRUSADERS VS '+S.teams[M.opp].name.toUpperCase(),400,215,30,'center','BPimperial, Impact, sans-serif');txt('TAP TO START',400,280,26,'center','Anton, Impact, sans-serif',RED)}
  if(pr&&(pr.type==='serve'||pr.type==='spike')){
    const O=origin(pr),L=landing(pr),pw=power(pr),zn=zoneOf(L,pr),bad=zn==='net'||zn==='out';
    ctx.setLineDash([8,7]);ctx.strokeStyle=bad?RED:'#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(O.x,O.y);ctx.lineTo(L.x,L.y);ctx.stroke();ctx.setLineDash([]);
    const r=8+Math.min(pw,1.2)*8;ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.beginPath();ctx.moveTo(L.x-r,L.y-r);ctx.lineTo(L.x+r,L.y+r);ctx.moveTo(L.x+r,L.y-r);ctx.lineTo(L.x-r,L.y+r);ctx.stroke();
    ctx.lineWidth=2.5;ctx.strokeStyle=bad?RED:'#fff';ctx.stroke();
    if(zn!=='in')txt(zn==='net'?'NET':zn==='out'?'OUT':'TIP',clamp(L.x,40,760),clamp(L.y-r-8,60,440),16,'center','Anton, Impact, sans-serif',bad?RED:'#fff');
    const bx=250,bw=300,by=412;ctx.fillStyle='#000';ctx.fillRect(bx-4,by-4,bw+8,22);ctx.fillStyle='#333';ctx.fillRect(bx,by,bw,14);ctx.fillStyle=pw>0.95?RED:'#fff';ctx.fillRect(bx,by,bw*Math.min(pw,1.2)/1.2,14);
    txt('POWER',bx-36,by+13,14);
    if(pr.type==='serve'){txt('DRAG TO AIM YOUR SERVE · LET GO TO SERVE',400,402,18);if(M.server){ctx.fillStyle='#2a2a30';ctx.fillRect(40,384,48,48);drawFace(ctx,40,384,3,M.server);txt('#'+M.server.num,64,446,14)}}
    else{const x=248,y=LANES[pr.z];ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=pr.tol*2;ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.stroke();
      if(pr.started){ctx.strokeStyle=RED;ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,Math.max(1,pr.ring),0,7);ctx.stroke()}
      txt(pr.started?'LET GO WHEN THE RING HITS THE CIRCLE':'DRAG TO AIM YOUR SPIKE',400,402,18)}
  }
  if(pr&&(pr.type==='choose'||pr.type==='block')){
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,356,W,94);
    const names=['LEFT','MIDDLE','RIGHT'];
    for(let i=0;i<3;i++){const bt=BTN[i],dis=pr.type==='choose'&&i===1&&pr.p<0.45;ctx.fillStyle=dis?'#333':pr.type==='choose'?RED:'#000';ctx.beginPath();ctx.roundRect(bt.x,bt.y,bt.w,bt.h,12);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
      const h=hitterFor(i);
      const off=pr.type==='choose'?22:0;if(pr.type==='choose'){ctx.fillStyle='#2a2a30';ctx.fillRect(bt.x+8,bt.y+9,48,48);drawFace(ctx,bt.x+8,bt.y+9,3,h)}
      txt((i+1)+'  '+(pr.type==='choose'?names[i]:'BLOCK '+names[i]),bt.x+bt.w/2+off,bt.y+28,20);
      txt(pr.type==='choose'?(dis?'PASS TOO LOW':'#'+h.num+' '+h.last.toUpperCase()+' · '+h.r.attack):'',bt.x+bt.w/2+off,bt.y+52,14)}
    ctx.fillStyle=RED;ctx.fillRect(0,350,W*(pr.n/pr.max),6);
    txt(pr.type==='choose'?'PICK YOUR HITTER: AVOID THE DOUBLE BLOCK':'BLOCK THE GLOWING HITTER',400,354,17);
  }
  if(M.banner&&M.banner.n>0){ctx.globalAlpha=Math.min(1,M.banner.n/15);txt(M.banner.text,400,pr&&pr.type!=='start'?92:150,34,'center','BPimperial, Impact, sans-serif');if(M.banner.sub)txt(M.banner.sub,400,(pr&&pr.type!=='start'?92:150)+30,18);ctx.globalAlpha=1}
}
function frame(){raf=0;if(!active||view!=='match'||!M||document.hidden)return;step();if(M)draw();raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active&&view==='match'&&M)raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loop()});

S=load();
if(S&&S.phase==='offseason')view='offseason';
render();
window.Dynasty={show(){active=true;if(view==='match'){if(!cv||!root.contains(cv))render();loop();if(M&&!M.over&&!(M.prompt&&M.prompt.type==='start'))window.Snd&&Snd.music('dynasty')}},pause(){active=false},_dbg:()=>({S,M,view})};
})();
