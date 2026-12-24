/* Volleyball IQ: read the play, make the call.
   Rules answers follow the USA Volleyball 2025-2027 indoor rules (rule numbers are in each answer).
   "Read the play" answers are common coaching principles; edit READS below to match how the team is coached. */
(()=>{
const cv=document.getElementById('iqcv'),ui=document.getElementById('iqui'),stage=document.getElementById('iqstage');if(!cv||!ui)return;
const ctx=cv.getContext('2d'),W=800,H=450,RED='#cd0b3f',GOLD='#f2c230';
const off=document.createElement('canvas');off.width=400;off.height=225;const q=off.getContext('2d');
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- MAKE THE CALL ----------
   v: 's' side view, 't' top view. l: level 1-3. o: options, a: index of the right one, r: rule.
   side actors  id:[team, x in metres (net is 9), pose, label]; a step is [ms, {id:[x, jump, pose]}, [ballx, ballheight, arc], flags] */
const PO='Play on, it\u2019s legal';
const CALLS=[
{id:'c1',l:1,v:'s',cam:[9,1.8],q:'The hitter swings, and his arm pulls the net down as he hits. What\u2019s the call?',o:[PO,'Net fault','Center line fault'],a:1,r:'11.3',w:'Touching the net between the antennas while you\u2019re playing the ball is a fault. That counts from takeoff through a safe landing.',
 A:{h:['u',6.6,'ready','HITTER'],b:['t',9.8,'ready']},B:[7.4,3.4],S:[[500,{h:[7.6,.2,'cock'],b:[9.6,.1,'ready']},[8.2,3.6,.2]],[350,{h:[8.35,.75,'cock'],b:[9.5,.6,'block']},[8.6,3.3,0]],[160,{h:[8.5,.7,'hit']},[10.5,2.7,0],{net:1}],[500,{h:[8.5,0,'land'],b:[9.6,0,'ready']},[14.5,.2,0],{net:1}]]},
{id:'c2',l:2,v:'s',cam:[9,1.8],q:'The spike slams into the net, and the ball pushes the net into the blocker\u2019s hands. Is that a net fault on the blocker?',o:['No, no fault on the blocker','Yes, net fault on the blocker','Replay the point'],a:0,r:'11.3.3',w:'When the ball drives the net into a player, that player did nothing wrong. No fault. The hitting team can still play the ball if it has hits left.',
 A:{h:['u',6.6,'ready','HITTER'],b:['t',9.7,'ready','BLOCKER']},B:[7.4,3.4],S:[[500,{h:[7.4,.2,'cock']},[8,3.5,.2]],[320,{h:[8,.7,'cock'],b:[9.45,.6,'block']},[8.3,3.2,0]],[160,{h:[8.1,.65,'hit']},[8.9,2.2,0]],[250,{},[8.9,2.1,0],{net:2}],[500,{h:[8,0,'land'],b:[9.6,0,'ready']},[8.3,.9,0]]]},
{id:'c3',l:3,v:'s',cam:[8.2,1.5],q:'The setter sends the ball outside and turns to cover. The ball is already far away when his elbow brushes the net. What\u2019s the call?',o:['No fault, play on','Net fault','Back-row fault'],a:0,r:'11.3 (casebook 11.13)',w:'He was done playing the ball and didn\u2019t get in anyone\u2019s way, so play continues. It\u2019s a fault during the action of playing the ball or if he interferes.',
 A:{s:['u',8.2,'ready','SETTER'],h:['u',4.2,'ready','HITTER'],b:['t',10,'ready']},B:[6.6,3.6],S:[[450,{s:[8.2,0,'set']},[8.35,2.15,.1]],[700,{s:[8.2,0,'stand']},[5.6,3.8,1]],[350,{s:[8.62,0,'turn'],h:[4.7,.3,'cock']},[5.2,3.5,0],{net:3}],[500,{s:[7.4,0,'pass'],h:[5,0,'land']},[5.1,3,0]]]},
{id:'c4',l:2,v:'s',cam:[9,1.8],q:'The ball is still on the red side and the hitter is about to swing. The blocker reaches over the net and hits it first. What\u2019s the call?',o:[PO,'Reaching over the net','Net fault'],a:1,r:'14.3',w:'Blockers may reach over the net, but they can\u2019t touch the ball on the other side until the opponent has made their attack hit.',
 A:{h:['u',6.8,'ready','HITTER'],s:['u',7.4,'set'],b:['t',9.8,'ready','BLOCKER']},B:[7.5,2.2],S:[[500,{s:[7.3,0,'stand'],h:[7.3,.2,'cock']},[8.1,3.3,.5]],[300,{h:[7.7,.6,'cock'],b:[9.3,.75,'over']},[8.45,3.05,0]],[350,{b:[9.35,.6,'over'],h:[7.8,.3,'cock']},[7,1.2,0]],[350,{b:[9.6,0,'ready'],h:[7.8,0,'land']},[6.4,.12,0]]]},
{id:'c5',l:2,v:'s',cam:[9,1.8],q:'The hitter spikes it. A split second later the blocker\u2019s hands, reaching over the net, stuff the ball straight down. What\u2019s the call?',o:['Legal block, great stuff','Reaching over the net','Net fault'],a:0,r:'14.3',w:'Once the attack hit is made, the blocker can touch the ball on the other side of the net. That\u2019s called penetrating, and great blockers do it.',
 A:{h:['u',6.6,'ready','HITTER'],b:['t',9.8,'ready','BLOCKER']},B:[7.4,3.4],S:[[450,{h:[7.3,.2,'cock']},[8,3.5,.2]],[320,{h:[7.7,.7,'cock'],b:[9.35,.72,'over']},[8.15,3.25,0]],[110,{h:[7.75,.68,'hit']},[8.55,3.05,0]],[260,{b:[9.35,.6,'over']},[7.9,.4,0]],[400,{h:[7.7,0,'land'],b:[9.6,0,'ready']},[7.3,.12,.3]]]},
{id:'c6',l:1,v:'s',cam:[7.6,1.7],q:'A back-row player jumps with his foot on the 3-meter line and spikes a high ball over. What\u2019s the call?',o:[PO,'Back-row attack fault','Foot fault'],a:1,r:'13.2',w:'The 3-meter (10-foot) line counts as part of the front zone. A back-row player has to take off completely behind it to attack a ball above the net.',
 A:{h:['u',3.6,'ready','BACK ROW'],s:['u',8.2,'set']},B:[8.2,2.2],S:[[600,{h:[5.3,0,'run'],s:[8.2,0,'stand']},[6.9,3.7,.7]],[250,{h:[5.95,0,'cock']},[6.7,3.5,0],{line:1}],[260,{h:[6.4,.7,'cock']},[6.75,3.25,0]],[450,{h:[6.7,.2,'hit']},[13.5,1.4,0]]]},
{id:'c7',l:1,v:'s',cam:[7.6,1.7],q:'A back-row player takes off behind the 3-meter line, crushes the ball, and lands in front of the line. What\u2019s the call?',o:[PO,'Back-row attack fault','Center line fault'],a:0,r:'13.2',w:'Only the takeoff matters. Jump from behind the line and you can land in front of it.',
 A:{h:['u',2.8,'ready','BACK ROW'],s:['u',8.2,'set']},B:[8.2,2.2],S:[[600,{h:[4.4,0,'run'],s:[8.2,0,'stand']},[6.5,3.7,.7]],[250,{h:[5.2,0,'cock']},[6.35,3.5,0],{line:1}],[260,{h:[5.9,.7,'cock']},[6.3,3.25,0]],[260,{h:[6.5,.4,'hit']},[10.5,2.6,0]],[350,{h:[6.9,0,'land']},[15,.4,0]]]},
{id:'c8',l:2,v:'s',cam:[9,1.8],q:'The setter is a back-row player this rotation. He jumps with his hands above the net and blocks the spike. What\u2019s the call?',o:[PO,'Back-row block fault','Net fault'],a:1,r:'14.6.2',w:'Back-row players can\u2019t complete a block or take part in one. Setters, know your rotation: front row or back row changes what you can do.',
 A:{s:['u',7.9,'ready','BACK-ROW SETTER'],h:['t',11.2,'ready']},B:[10.4,3.4],S:[[450,{h:[10.7,.2,'cock']},[10,3.5,.2]],[320,{h:[10.3,.7,'cock'],s:[8.55,.6,'block']},[9.8,3.2,0]],[130,{h:[10.25,.65,'hit']},[8.95,2.9,0]],[400,{s:[8.4,.2,'block'],h:[10.3,0,'land']},[10.8,.2,0]]]},
{id:'c9',l:3,v:'s',cam:[8.6,1.8],q:'The setter is back row. A high pass comes tight to the net, so he jumps and tips it over while the ball is completely above the net. What\u2019s the call?',o:['Legal setter dump','Back-row attack fault','Double contact'],a:1,r:'13.3',w:'A back-row player in the front zone can\u2019t send over a ball that\u2019s completely above the net. A front-row setter can dump it all day.',
 A:{s:['u',7.7,'ready','BACK-ROW SETTER'],p:['u',4.8,'pass']},B:[4.95,1.1],S:[[850,{p:[4.8,0,'ready'],s:[8.1,0,'ready']},[8.4,3.35,1.1]],[230,{s:[8.2,.6,'set']},[8.5,3.2,0]],[500,{s:[8.2,.1,'hit']},[10.6,1.2,.4]],[250,{s:[8.2,0,'land']},[11,.12,0]]]},
{id:'c10',l:2,v:'s',cam:[7.6,1.6],q:'The libero sets with his fingers while standing in front of the 3-meter line. The hitter spikes that ball from above the net. What\u2019s the call?',o:[PO,'Fault on the red side','Double contact'],a:1,r:'19.3.1.4',w:'If the libero uses an overhand finger set from the front zone, a teammate can\u2019t attack that ball while it\u2019s completely above the net.',
 A:{l:['l',6.7,'ready','LIBERO'],h:['u',7.2,'ready','HITTER']},B:[4.6,3],S:[[550,{l:[6.6,0,'set']},[6.75,2.1,.5],{line:1}],[650,{l:[6.5,0,'stand'],h:[7.8,.2,'cock']},[8.35,3.5,.7]],[260,{h:[8.1,.7,'cock']},[8.45,3.2,0]],[450,{h:[8.2,.2,'hit']},[13,.8,0]]]},
{id:'c11',l:2,v:'s',cam:[7.2,1.6],q:'The libero finger-sets from completely behind the 3-meter line. The hitter crushes it. What\u2019s the call?',o:[PO,'Fault on the red side','Back-row attack fault'],a:0,r:'19.3.1.4',w:'Behind the 3-meter line the libero can set with his hands all he wants. That\u2019s why smart liberos check their feet before they set.',
 A:{l:['l',4.4,'ready','LIBERO'],h:['u',7.2,'ready','HITTER']},B:[2.6,3],S:[[550,{l:[4.6,0,'set']},[4.75,2.1,.5],{line:1}],[800,{l:[4.6,0,'stand'],h:[7.8,.2,'cock']},[8.35,3.5,1]],[260,{h:[8.1,.7,'cock']},[8.45,3.2,0]],[450,{h:[8.2,.2,'hit']},[13,.8,0]]]},
{id:'c12',l:3,v:'s',cam:[7.6,1.6],q:'The libero is in front of the 3-meter line but bump-sets the ball with his forearms. The hitter spikes it. What\u2019s the call?',o:[PO,'Fault on the red side','Carry'],a:0,r:'19.3.1.4',w:'The limit is only on overhand finger sets from the front zone. A forearm set is fine, so in front of the line, liberos bump-set.',
 A:{l:['l',6.7,'ready','LIBERO'],h:['u',7.2,'ready','HITTER']},B:[4.6,3],S:[[600,{l:[6.6,0,'pass']},[7,1.1,.3],{line:1}],[800,{l:[6.5,0,'stand'],h:[7.8,.2,'cock']},[8.35,3.5,.8]],[260,{h:[8.1,.7,'cock']},[8.45,3.2,0]],[450,{h:[8.2,.2,'hit']},[13,.8,0]]]},
{id:'c13',l:1,v:'s',cam:[9,2.1],q:'The blocker lands with his foot on the center line. Part of the foot is over the line and part is still on it. No one is in the way. What\u2019s the call?',o:[PO,'Center line fault','Net fault'],a:0,r:'11.2.2.1',w:'As long as part of your foot is on or above the center line and you don\u2019t interfere with anyone, it\u2019s legal.',
 A:{b:['u',8.2,'ready','BLOCKER'],h:['t',10.6,'ready']},B:[10.4,3.2],S:[[400,{h:[10.3,.5,'cock'],b:[8.5,.5,'block']},[10,3.1,0]],[400,{h:[10.3,.1,'hit'],b:[8.6,.4,'block']},[6.6,2.6,0]],[400,{b:[8.92,0,'land'],h:[10.4,0,'ready']},[4.6,1.4,0],{center:1}],[500,{},[4,1,0],{center:1}]]},
{id:'c14',l:1,v:'s',cam:[9.3,1.9],q:'A player slides all the way under the net and knocks over an opponent who is trying to play the ball. What\u2019s the call?',o:[PO,'Fault for interfering under the net','Replay the point'],a:1,r:'11.2.1',w:'You can\u2019t interfere with an opponent under the net. It\u2019s also how ankles get hurt, so control your landing.',
 A:{b:['u',7.6,'run','RED'],h:['t',10.7,'ready']},B:[9.7,3],S:[[450,{b:[8.8,0,'land']},[10.1,2.6,.2]],[350,{b:[9.9,0,'slide'],h:[10.6,0,'set']},[10.4,2.2,0],{center:1}],[450,{b:[10.2,0,'slide'],h:[11.2,0,'fall']},[10.6,.3,0]]]},
{id:'c15',l:1,v:'s',cam:[5.4,1.8],q:'A hard spike is about to hit the floor. The defender saves it with his foot and it pops up to a teammate. What\u2019s the call?',o:[PO,'Illegal contact','Carry'],a:0,r:'9.2.1',w:'The ball may touch any part of the body, feet included. If you can\u2019t get your arms there, keep it alive any way you can.',
 A:{d:['u',5,'ready','DEFENDER'],m:['u',7.6,'ready']},B:[9,2.8],S:[[450,{d:[4.9,0,'ready']},[5.7,.45,0]],[200,{d:[5,0,'kick']},[5.6,.4,0]],[800,{d:[5,0,'stand'],m:[7.4,0,'set']},[7.5,2.2,1.4]]]},
{id:'c16',l:2,v:'s',cam:[7.8,1.8],q:'The setter\u2019s hands touch the ball one after the other: a clear double. The ball goes to his hitter, who swings. What\u2019s the call?',o:[PO,'Double contact','Carry'],a:0,r:'9.2.3.2',w:'New rule for 2025\u201327. A double on your team\u2019s second hit is legal if a teammate touches the ball next. Catching or throwing it is still a fault.',
 A:{s:['u',7.6,'ready','SETTER'],h:['u',6,'ready','HITTER']},B:[4.8,3.2],S:[[600,{s:[7.6,0,'set']},[7.75,2.1,.4]],[160,{},[7.6,2.3,0],{dbl:1}],[160,{},[7.8,2.25,0],{dbl:1}],[750,{s:[7.6,0,'stand'],h:[6.4,.3,'cock']},[6.9,3.5,.8]],[250,{h:[6.7,.65,'cock']},[7,3.2,0]],[400,{h:[6.8,.1,'hit']},[12,1.8,0]]]},
{id:'c17',l:3,v:'s',cam:[8.6,1.8],q:'On the second hit, the setter double-touches the ball and it drifts over the net to the other team. What\u2019s the call?',o:[PO,'Double contact','Net fault'],a:1,r:'9.3.4',w:'The new double rule only protects you if a teammate touches the ball next. When a doubled ball crosses the net, it\u2019s a fault.',
 A:{s:['u',7.9,'ready','SETTER'],h:['u',6,'ready'],b:['t',10.6,'ready']},B:[5,3.2],S:[[600,{s:[7.9,0,'set']},[8.05,2.1,.4]],[160,{},[7.9,2.3,0],{dbl:1}],[160,{},[8.1,2.25,0],{dbl:1}],[900,{s:[7.9,0,'stand'],b:[10.6,0,'set']},[10.4,2.4,1]]]},
{id:'c18',l:2,v:'s',cam:[5.2,1.8],q:'On serve receive, the ball hits the passer\u2019s arms and then his chest in one motion, and pops up. What\u2019s the call?',o:[PO,'Double contact','Carry'],a:0,r:'9.2.3.2',w:'On a team\u2019s first hit, the ball can touch several parts of the body in one action. Be aggressive on the first ball.',
 A:{p:['u',4.6,'ready','PASSER'],s:['u',7.8,'ready']},B:[9,3],S:[[550,{p:[4.6,0,'pass']},[5.05,1.05,.2]],[170,{},[4.78,1.35,0],{dbl:1}],[850,{s:[7.8,0,'set'],p:[4.6,0,'ready']},[7.9,2.2,1.1]]]},
{id:'c19',l:1,v:'s',cam:[8,1.5],q:'The red blocker gets a touch on the spike. Then red passes, sets and hits it over. Was that too many hits?',o:['No, it\u2019s legal','Yes, four hits','Yes, the blocker can\u2019t touch it'],a:0,r:'14.4.1',w:'A block touch doesn\u2019t count as one of your three hits. So when you hear \u201cTouch!\u201d you still have three.',
 A:{b:['u',8.5,'ready','BLOCKER'],p:['u',4.4,'ready'],s:['u',7.2,'ready'],h:['t',10.6,'ready']},B:[10,3.3],S:[[300,{b:[8.6,.6,'block'],h:[10.2,.6,'hit']},[8.9,3,0],{num:'TOUCH'}],[550,{b:[8.4,0,'ready'],h:[10.3,0,'land'],p:[4.4,0,'pass']},[4.85,1.1,.5],{num:'1'}],[700,{p:[4.4,0,'stand'],s:[7,0,'set']},[7.1,2.1,.9],{num:'2'}],[600,{s:[7,0,'stand'],b:[8.2,.5,'cock']},[8.4,3.2,.5],{num:'3'}],[400,{b:[8.3,.1,'hit']},[13,1,0],{num:'3'}]]},
{id:'c20',l:1,v:'s',cam:[7.4,1.5],q:'Count the red contacts. No one blocked. What\u2019s the call?',o:[PO,'Four hits','Double contact'],a:1,r:'9.3.1',w:'Three hits is the limit when there was no block. The third one has to go over.',
 A:{p:['u',4,'ready'],s:['u',6.8,'ready'],h:['u',8.1,'ready'],m:['u',5.6,'ready']},B:[9.4,3],S:[[550,{p:[4,0,'pass']},[4.45,1.1,.3]],[600,{p:[4,0,'stand'],s:[6.7,0,'set']},[6.8,2.1,.8]],[600,{s:[6.7,0,'stand'],h:[8,0,'pass']},[8.3,1.1,.8]],[650,{h:[8,0,'stand'],m:[6,0,'pass']},[6.4,1.1,1.3]],[600,{m:[6,0,'stand']},[11,2.4,1.2]]]},
{id:'c21',l:1,v:'s',cam:[9,1],q:'The serve clips the top of the net, rolls over and drops on the other side. What\u2019s the call?',o:['Play on, live ball','Service fault','Serve again'],a:0,r:'10.2',w:'A serve that touches the net and goes over is live. Never stop playing on a net serve.',
 A:{s:['u',-.2,'toss','SERVER'],p:['t',14.5,'ready'],m:['t',10.8,'ready']},B:[.1,2.6],S:[[250,{s:[-.1,0,'hit']},[.4,2.5,0]],[900,{s:[.4,0,'stand']},[9,2.56,.9]],[250,{},[9.2,2.75,0],{net:3}],[500,{p:[13.6,0,'ready'],m:[10.4,0,'pass']},[9.9,.15,0]]]},
{id:'c22',l:1,v:'s',cam:[1.8,2],q:'The server\u2019s foot is on the end line when he hits the ball. What\u2019s the call?',o:[PO,'Foot fault','Serve again'],a:1,r:'12.4.3',w:'You can\u2019t touch the court when you contact the serve, and the end line is part of the court. Start a step farther back.',
 A:{s:['u',-1.2,'toss','SERVER']},B:[-1,2],S:[[500,{s:[-.5,0,'toss']},[0,2.9,.4]],[250,{s:[-.12,0,'cock']},[.12,2.6,0],{end:1}],[600,{s:[-.1,0,'hit']},[6,3.4,.3],{end:1}]]},
{id:'c23',l:2,v:'s',cam:[2,1.9],q:'A jump server takes off behind the end line, hits the ball in the air and lands inside the court. What\u2019s the call?',o:[PO,'Foot fault','Service fault'],a:0,r:'12.4.3',w:'What counts is where you take off. After contact you can land inside the court.',
 A:{s:['u',-2.4,'toss','SERVER']},B:[-2.1,2],S:[[650,{s:[-1.4,0,'run']},[-.2,3.8,.6]],[250,{s:[-.6,0,'cock']},[.1,3.5,0],{end:1}],[250,{s:[.1,.6,'cock']},[.35,3.1,0]],[200,{s:[.5,.5,'hit']},[2.6,3,0]],[400,{s:[1,0,'land']},[7,2.8,.2]]]},
{id:'c24',l:2,v:'s',cam:[6,1.15],q:'A wild pass hits the high gym ceiling above red\u2019s own court and comes down on the red side. The setter plays it. What\u2019s the call?',o:[PO,'Ball out','Replay the point'],a:0,r:'8.4.2',w:'A ball that isn\u2019t a serve stays live when it hits a high ceiling (15 feet or more) over the playing area and your team still has hits left. Keep playing until you hear the whistle.',
 A:{p:['u',3.4,'ready'],s:['u',7.4,'ready','SETTER']},B:[9,3],ceil:1,S:[[500,{p:[3.4,0,'pass']},[3.85,1.1,.2]],[600,{p:[3.4,0,'stand']},[5.4,7,0]],[750,{s:[6.7,0,'set']},[6.8,2.2,0]],[500,{s:[6.7,0,'stand']},[8.2,3.4,.6]]]},
{id:'c25',l:1,v:'s',cam:[9,1.7],q:'A low serve comes over, and a front-row player jumps up at the net and blocks it back. What\u2019s the call?',o:[PO,'Illegal: you can\u2019t block a serve','Net fault'],a:1,r:'14.5',w:'Blocking the serve isn\u2019t allowed. You also can\u2019t attack a serve that\u2019s completely above the net when you\u2019re in the front zone.',
 A:{b:['t',9.9,'ready','BLOCKER'],x:['u',6,'ready']},B:[4,3],S:[[500,{b:[9.6,.2,'block']},[7.4,3.1,.2]],[300,{b:[9.5,.6,'block']},[9.3,2.9,0]],[450,{b:[9.5,.1,'block']},[7.2,.3,0]]]},
{id:'c26',l:2,v:'s',cam:[8.6,1.8],q:'The blocker touches the spike, it drops on his own side, and the same blocker digs it up. What\u2019s the call?',o:[PO,'Double contact','Four hits'],a:0,r:'14.4.2',w:'After a block touch, anyone can play the next ball, including the blocker. Land ready to play.',
 A:{b:['u',8.3,'ready','BLOCKER'],h:['t',10.6,'ready']},B:[10,3.3],S:[[320,{b:[8.5,.6,'block'],h:[10.2,.6,'hit']},[8.9,3,0]],[480,{b:[7.9,0,'land'],h:[10.3,0,'land']},[8.25,1.2,.3]],[180,{b:[7.8,0,'pass']},[8.2,1,0]],[600,{},[6.6,2.6,1]]]},
{id:'c27',l:1,v:'s',cam:[7.6,2],q:'The setter grabs the ball, holds it for a moment and throws it to the hitter. What\u2019s the call?',o:[PO,'Carry (catch)','Double contact'],a:1,r:'9.3.3',w:'The ball has to rebound off you. It can\u2019t be caught or thrown, on any contact.',
 A:{s:['u',7.4,'ready','SETTER'],h:['u',5.6,'ready']},B:[5,3],S:[[550,{s:[7.4,0,'set']},[7.55,2.05,.4]],[900,{s:[7.4,0,'hold']},[7.75,1.45,0]],[600,{s:[7.4,0,'set'],h:[6,.2,'cock']},[6.4,3.3,.4]]]},
{id:'c28',l:3,v:'s',cam:[6,1.25],q:'Red is serving. Two red front-row players stand with their hands above their heads as the serve flies over them. What\u2019s the call?',o:['Legal, they didn\u2019t move','Screening fault','Rotation fault'],a:1,r:'12.5.3',w:'Rule for 2025\u201327: players on the serving team can\u2019t raise their hands above their heads until the serve has crossed the net.',
 A:{s:['u',-.2,'toss','SERVER'],a:['u',7.2,'up'],b:['u',8,'up'],p:['t',13,'ready']},B:[.1,2.6],S:[[250,{s:[-.1,0,'hit']},[.4,2.6,0]],[700,{s:[.4,0,'stand']},[7.6,3.3,.4]],[450,{},[12.4,1.6,0]]]},
{id:'c29',l:1,v:'t',q:'Red\u2019s spike lands right here, with part of the ball on the line. What\u2019s the call?',o:['In, point for red','Out, point for the other team','Replay the point'],a:0,r:'8.3',w:'The lines are part of the court. If any part of the ball touches the line, it\u2019s in.',
 us:{},th:{},B:[8.2,1.4],S:[[250,{O:[8.2,1.4]},[8.3,1.4,0]],[600,{l:[15.6,7.8]},[14.6,8.96,.2]]],spot:[14.6,8.96]},
{id:'c30',l:1,v:'s',cam:[9,1.8],q:'The spike hits the antenna on its way over the net. What\u2019s the call?',o:[PO,'Ball out','Net fault'],a:1,r:'8.4.3',w:'The antennas mark the edge of legal space. A ball that touches one is out, even if it lands in the court.',
 A:{h:['u',6.6,'ready','HITTER'],b:['t',10,'ready']},B:[7.4,3.4],ant:1,S:[[450,{h:[7.3,.2,'cock']},[8,3.4,.2]],[320,{h:[7.8,.7,'cock']},[8.2,3.2,0]],[130,{h:[7.9,.65,'hit']},[8.95,2.95,0]],[200,{},[9.1,3,0],{antS:1}],[450,{h:[8,0,'land']},[10.6,.2,0]]]},
{id:'c31',l:2,v:'s',cam:[7,1.7],q:'The libero jumps from the back row, takes off behind the 3-meter line, and spikes a ball that\u2019s completely above the net. What\u2019s the call?',o:[PO,'Attack fault on the libero','Foot fault'],a:1,r:'19.3.1.2',w:'The libero can\u2019t attack a ball that\u2019s completely above the net from anywhere on the court. Other back-row players can from behind the line.',
 A:{l:['l',2.8,'ready','LIBERO'],s:['u',8.2,'set']},B:[8.2,2.2],S:[[600,{l:[4.4,0,'run'],s:[8.2,0,'stand']},[6.4,3.7,.7]],[250,{l:[5.1,0,'cock']},[6.2,3.5,0],{line:1}],[260,{l:[5.8,.75,'cock']},[6.1,3.3,0]],[450,{l:[6.4,.1,'hit']},[13,1.4,0]]]},
{id:'c32',l:3,v:'t',q:'The serve is being hit right now. Look at the two gold players: O is front left and L is back left. L is closer to the net than O. What\u2019s the call on red?',o:['Legal positions','Out of rotation (overlap)','Too many players at the net'],a:1,r:'7.4',w:'When the serve is hit, each front-row player needs part of a foot closer to the net than the back-row player behind him. After the serve, everyone can move anywhere.',
 us:{O:[3.6,1.3],L:[5.6,2],M:[8,4.3],R:[7.4,7.6],B:[2.4,4.6],S:[2.2,7.6]},th:{s:[18.4,1.8]},mark:['O','L'],B:[18.4,2],S:[[900,{},[18.3,2,.5]],[120,{},[17.7,2.1,0]]]},
{id:'c33',l:3,v:'t',q:'Red is serving. The server is standing way over behind the left side of the court. Is that legal?',o:['Yes, he can serve from anywhere behind the end line','No, he has to serve from the right side','No, that\u2019s a rotation fault'],a:0,r:'7.4 and 12.4.3',w:'The server is the one player who doesn\u2019t have to be in rotational position. The service zone is the full width of the court.',
 us:{S:[-.5,1.2],O:[7.6,2.4],M:[8.2,4.5],R:[7.6,6.8],L:[3,2.8],B:[2,5]},th:{},mark:['S'],B:[-.4,1.4],S:[[700,{},[-.3,1.4,.6]],[150,{},[.6,1.7,0]]]},
{id:'c34',l:3,v:'s',cam:[5.4,1.8],q:'Two teammates pass the serve at exactly the same time. How many hits does red have left?',o:['One','Two','Three'],a:1,r:'9.1.2.1',w:'When teammates touch the ball at the same moment it counts as one hit, so two are left. Either player can play the next ball. But call it next time!',
 A:{p:['u',4.5,'ready'],r:['u',5.9,'ready2'],s:['u',7.9,'ready']},B:[9.4,3.2],S:[[600,{p:[4.6,0,'pass'],r:[5.8,0,'passL']},[5.2,1.05,.2]],[700,{s:[7.9,0,'set']},[7.8,2.6,1]]]},
{id:'c35',l:3,v:'s',cam:[9,1.9],q:'Two opponents push the ball at the same time above the net (a joust). It falls on the red side, still in play. How many hits does red get?',o:['Two','Three','None, it\u2019s dead'],a:1,r:'9.1.2.2',w:'After opponents touch the ball at the same time above the net and it stays in play, the team that receives it gets three more hits.',
 A:{a:['u',8.2,'ready'],b:['t',9.8,'ready'],p:['u',6.6,'ready']},B:[9,4],S:[[450,{a:[8.5,.65,'block'],b:[9.5,.65,'block']},[9,3.05,0]],[600,{a:[8.5,.6,'block'],b:[9.5,.6,'block']},[8.98,3.05,0]],[500,{a:[8.4,0,'land'],b:[9.6,0,'land'],p:[6.8,0,'pass']},[7.3,1.1,.2]]]},
{id:'c36',l:1,v:'t',q:'It\u2019s 25\u201324 for red in the first set, and red just won the rally that made it 25. What happens now?',o:['Red wins the set','Keep playing, you must win by 2','Next point wins'],a:1,r:'6.2',w:'A set goes to 25, but you need a two-point lead. Smart players always know the score.',
 us:{},th:{},score:'25 \u2013 24',B:[13.5,6.5],S:[[500,{},[13.5,6.5,0]]]},
{id:'c37',l:1,v:'t',q:'Red just won the rally on the other team\u2019s serve. Who serves next for red?',o:['The front-right player','The player who served last time','The back-left player'],a:0,r:'7.6.2',w:'You rotate clockwise when you win the serve back. The front-right player moves to back right and serves.',
 us:{L:[1.5,4.5],B:[2.5,1.5]},th:{},mark:[],B:[12,5],S:[[600,{},[12,5,0]]],G:[[900,{R:[2.5,7.5],S:[1.5,4.5],L:[2.5,1.5],B:[7.5,1.5],O:[8.2,4.5],M:[7.5,7.5]},null]]}
];

/* ---------- READ THE PLAY ----------
   Top view, metres: red on the left (x 0-9), net at x 9, y 0 at the top. Red faces right.
   us: O outside, M middle, R right side, S setter, L libero, B back-row outside. th: same in lower case.
   o: options, right one first (they get shuffled). tap:[x,y,r] = the right area to tap. G: what the smart play looks like. */
const BLK={r:[9.6,1],m:[9.6,2]};
const READS=[
{id:'r1',c:'serve',l:1,you:'S',q:'You\u2019re serving. Their three passers are spread out. Tap the smartest place to aim.',tap:[15,6,1.25],w:'Serve the seam, the gap between two passers. They have to decide who takes it, and that half second of doubt causes bad passes.',
 us:{S:[-.5,7.4],O:[7.6,2],M:[8.2,4.5],R:[7.6,7]},th:{r:[14.8,1.6],b:[15,4],l:[15,8],o:[10.5,7.6],m:[10.2,4.6],s:[10.4,2.4]},B:[-.3,7.5],S:[[500,{},[-.3,7.5,.8]]],G:[[900,{l:[15,6.9],b:[15,5.2]},[15,6,1.6]]]},
{id:'r2',c:'serve',l:1,you:'L',q:'The serve is dropping between you and your teammate. What\u2019s the smart play?',o:['Call \u201cMine!\u201d early and go get it','Wait to see if he moves','Let it go, it\u2019s closer to him'],w:'Balls in the seam drop when nobody talks. Call it early and loud. Communicate is one of our 7 Keys for a reason.',
 us:{L:[3,3],B:[3,6],S:[7.8,6.2],O:[5,1],M:[7.6,3.6],R:[7,8]},th:{s:[18,3]},B:[18.2,3],S:[[1100,{},[7,4.1,1.6]]],G:[[450,{L:[3.6,4.3]},[4,4.5,.3]],[800,{},[8.2,5.6,1.6]]]},
{id:'r3',c:'serve',l:2,you:'S',q:'Their gold passer shanked your last two serves. Now you\u2019re serving again. What\u2019s the smart play?',o:['Serve him again until he proves he can pass it','Serve someone else to be unpredictable','Hit it as hard as you can anywhere'],w:'If a target is working, keep going. Make them fix it with a substitute, a time-out or a new formation.',
 us:{S:[-.5,7.4]},th:{l:[15,7.4],b:[15.2,4.5],r:[14.8,1.6],s:[10.3,2.6]},mark:['b'],B:[-.3,7.5],S:[[500,{},[-.3,7.5,.7]]],G:[[900,{},[15,4.6,1.5]],[600,{},[13,-.6,1]]]},
{id:'r4',c:'serve',l:2,you:'L',q:'Easy free ball coming to you. Your setter is running to his spot. Tap where a perfect pass should go.',tap:[8,5.7,1.35],w:'Pass it near the net, a little right of center. From there the setter can use every hitter. Keep it a step off the net so he isn\u2019t fighting the net.',
 us:{L:[3,3],B:[3,6.4],S:[5.4,6.6],O:[5.6,.8],M:[6,4],R:[5.8,8.2]},th:{},B:[13,5],S:[[1100,{S:[6.6,6.2]},[4.6,3.6,2]]],G:[[900,{S:[7.8,5.7]},[8,5.7,2]]]},
{id:'r5',c:'serve',l:2,you:'L',q:'Their server aced your teammate (gold) twice in a row with deep serves. What should your passers do before the next serve?',o:['Shift over to take some of his area and talk about who has what','Say nothing so he doesn\u2019t get upset','Tell him to stop missing'],w:'Help him by shrinking the area he has to cover, and settle the seams out loud. Good teams fix it together.',
 us:{L:[3,2],B:[3,5],S:[7.8,7],R:[3,8],O:[6.6,1]},th:{s:[18.3,3]},mark:['B'],B:[18.3,3.2],S:[[500,{},[18.3,3.2,.7]]],G:[[700,{L:[2.6,3.2],R:[2.6,6.9]},null]]},
{id:'r6',c:'serve',l:3,you:'L',q:'It\u2019s a hard, flat serve and it\u2019s still above your shoulders as it reaches you near the end line. What\u2019s the smart play?',o:['Let it go, it\u2019s sailing long','Reach up and play it overhead','Jump and hit it'],w:'If a hard, flat serve is still that high when it reaches you deep in the court, it\u2019s almost always going out. Don\u2019t save their mistakes.',
 us:{L:[1.7,2.4],B:[2.4,5]},th:{s:[18.3,3]},B:[18.4,3],S:[[800,{},[2.4,2.5,.6]]],G:[[250,{},[-.9,2.3,0]]]},

{id:'r7',c:'set',l:1,you:'S',q:'Perfect pass. Their middle blocker jumped with your middle hitter. Where do you set?',o:['Outside, your hitter has only one blocker','Middle, he\u2019s already in the air','Straight over the net'],w:'Set away from the blocker who already jumped. He can\u2019t get to the outside in time, so your hitter gets a one-on-one.',
 us:{S:[7.9,5.6],M:[8.3,4.4],O:[6.4,.8],R:[6.8,8.2],L:[3,2.4],B:[3,5]},th:{m:[9.6,4.4],r:[9.7,1.6],o:[9.7,7.4]},mark:['m'],B:[3.4,3],S:[[900,{M:[8.4,4.5]},[8,5.5,2]]],G:[[800,{O:[8.1,1]},[8.3,1,1.8]],[350,{},[14,3,.2]]]},
{id:'r8',c:'set',l:2,you:'S',q:'Perfect pass. Before you even touch it, their middle blocker is already cheating toward your outside hitter. Where do you set?',o:['Quick to your middle','High to your outside','Back over the net on two'],w:'When the middle blocker leaves early, the middle of the net is open. Punish the cheat.',
 us:{S:[7.9,5.6],M:[7.2,4.4],O:[6.2,.8],R:[6.8,8.2],L:[3,2.4],B:[3,5]},th:{m:[9.7,4.5],r:[9.7,1.2],o:[9.7,7.4]},mark:['m'],B:[3.4,3],S:[[900,{m:[9.7,2.4]},[8,5.5,2]]],G:[[350,{M:[8.4,4.6]},[8.4,4.7,.6]],[300,{},[13.5,5,0]]]},
{id:'r9',c:'set',l:1,you:'S',q:'Bad pass. The ball is way off the net and you\u2019re chasing it. What\u2019s the smart set?',o:['A high ball toward your outside hitter','A quick set to the middle','A fast back set behind you'],w:'When you\u2019re out of system, go high and simple. A high outside ball gives your hitter time and gives your team time to cover.',
 us:{S:[7.8,5.6],M:[7.4,4.2],O:[6.4,1],R:[6.8,8.2],L:[3,2.4],B:[2.6,6]},th:{},B:[2.8,6],S:[[950,{S:[4.7,5]},[4.5,4.6,1.8]]],G:[[1200,{O:[7.8,1.2]},[8,1.1,3]]]},
{id:'r10',c:'set',l:2,you:'S',q:'You\u2019re front row. The pass is tight to the net, and nobody is covering the short middle of their court. What\u2019s the smart surprise?',o:['Dump it into the open spot','Set the back row','Bump it high to the libero'],w:'A front-row setter can attack on two. If the short middle is empty, take it. That also makes their blockers watch you next time.',
 us:{S:[8.4,5],R:[2.6,7.6],M:[7.4,3.4],O:[6.4,.9]},th:{m:[9.8,2.6],r:[9.8,1.2],o:[9.8,8],s:[15.6,1.6],l:[15.4,7.4],b:[16.4,4.6]},B:[3.4,3],S:[[900,{},[8.7,4.9,2]]],G:[[600,{},[11.4,5.2,.5]]]},
{id:'r11',c:'set',l:2,you:'S',q:'Their shortest blocker (gold) is lined up against your right-side hitter. The pass is perfect. Who\u2019s the smart set?',o:['Your right-side hitter','Your outside hitter, he\u2019s always the best choice','Whoever you set last time'],w:'Attack the weak spot. Good setters check who is front row for the other team before every serve.',
 us:{S:[7.9,5.4],M:[7.2,4.2],O:[6.2,.8],R:[6.4,8],L:[3,2.4],B:[3,5]},th:{m:[9.7,4],r:[9.7,1.4],o:[9.7,7.8]},mark:['o'],B:[3.4,3],S:[[900,{},[8,5.4,2]]],G:[[750,{R:[8.1,7.9]},[8.3,7.9,1.4]],[300,{},[14.5,6.5,0]]]},
{id:'r12',c:'set',l:3,you:'L',q:'Your setter had to dig the first ball. You\u2019re the libero and it\u2019s coming your way. What\u2019s the smart play?',o:['Call it and put up a high, hittable ball','Yell for the setter to get up and set it','Send it over right away'],w:'The setter can\u2019t touch it twice in a row, so someone else has to step in. Many teams make that the libero. Set it high and off the net. If you\u2019re in front of the 3-meter line, use your forearms.',
 us:{S:[2.4,7.4],L:[4,3.6],M:[7.2,4.4],O:[6.4,1],R:[7,8]},th:{},B:[10,7.4],S:[[350,{},[2.7,7.3,.1]],[900,{},[4.9,4.6,2]]],G:[[250,{L:[4.6,4.4]},null],[1100,{O:[7.8,1.2]},[8,1.2,2.8]]]},

{id:'r13',c:'hit',l:1,you:'O',q:'You\u2019re about to swing. The block is taking away the crosscourt. Tap where you should hit.',tap:[15.5,1.1,1.9],w:'They gave you the line, so take it. Great hitters see the block and hit what\u2019s open.',
 us:{O:[6,1],S:[7.9,5.4],L:[5.6,2.4],M:[7,3.6]},th:{r:[9.65,2.3],m:[9.65,3.2],s:[14.4,4],b:[16,5.4],l:[13.8,7.4],o:[11.6,6.6]},B:[8,5.2],S:[[900,{O:[8,1.3]},[8.35,1.2,1.8]]],G:[[320,{},[15.8,1,0]]]},
{id:'r14',c:'hit',l:1,you:'O',q:'You\u2019re about to swing. The block is lined up on the line. Tap where you should hit.',tap:[13.6,6.4,2.1],w:'The block took the line, so swing crosscourt into the open floor.',
 us:{O:[6,1],S:[7.9,5.4],L:[5.6,2.4],M:[7,3.6]},th:{r:[9.65,.45],m:[9.65,1.35],s:[15,1.2],b:[16.6,3.2],l:[16.4,8.4],o:[11,3.6]},B:[8,5.2],S:[[900,{O:[8,1.7]},[8.35,1.6,1.8]]],G:[[320,{},[13.8,6.4,0]]]},
{id:'r15',c:'hit',l:2,you:'O',q:'The block is big, but every defender is sitting deep. Tap the open spot.',tap:[11.4,3.2,1.5],w:'Everyone is back, so a tip or roll shot right behind the block falls in. Sell the big swing first.',
 us:{O:[6,1],S:[7.9,5.4],L:[5.6,2.4],M:[7,3.6]},th:{r:[9.65,.9],m:[9.65,1.9],o:[14.6,8.2],s:[16.4,1.4],b:[17,4.6],l:[16,7]},B:[8,5.2],S:[[900,{O:[8,1.4]},[8.35,1.4,1.8]]],G:[[650,{},[11.4,2.9,.9]]]},
{id:'r16',c:'hit',l:2,you:'O',q:'The set is tight and there\u2019s a big double block right in front of you, with no open lane. What\u2019s the smart swing?',o:['Hit high off the outside hand so it goes out of bounds','Hit it as hard as you can straight down','Let it drop and hope for a net call'],w:'That\u2019s called tooling the block. If the ball goes off their hands and out, it\u2019s your point.',
 us:{O:[6,1],S:[7.9,5.4],L:[5.6,2.4],M:[7,3.6]},th:{...BLK,s:[13,.8],b:[16,4.4],l:[14.6,6.4],o:[11.4,5]},B:[8,5.2],S:[[900,{O:[8,1.4]},[8.7,1.3,1.6]]],G:[[120,{},[9.6,.95,0]],[450,{},[12.5,-.9,.4]]]},
{id:'r17',c:'hit',l:3,you:'O',q:'The two blockers didn\u2019t close, and there\u2019s a gap between them. What\u2019s the smart swing?',o:['Hard through the seam between them','Around them, wide of the antenna','A free ball to the back row'],w:'A gap in the block is a door. Swing hard through the seam before it closes.',
 us:{O:[6,1],S:[7.9,5.4],L:[5.6,2.4],M:[7,3.6]},th:{r:[9.65,.7],m:[9.65,2.9],s:[14.5,.9],b:[16.4,5.4],l:[14.6,7.4],o:[11.4,5.4]},B:[8,5.2],S:[[900,{O:[8,1.4]},[8.35,1.4,1.8]]],G:[[320,{},[15.6,3.3,0]]]},
{id:'r18',c:'hit',l:1,you:'O',q:'The set is behind you and off the net. You\u2019re off balance and there\u2019s a double block. What\u2019s the smart play?',o:['Keep it in, deep to a corner','Swing as hard as you can anyway','Tip it straight into the block'],w:'Bad set, smart shot. Make them play a tough ball and give your defense a chance. Don\u2019t hand over the point.',
 us:{O:[7,1.4],S:[5,5.4],L:[4,2.4],M:[7,4]},th:{...BLK},B:[5.2,5.2],S:[[1000,{O:[6.2,2]},[5.6,2,2.4]]],G:[[900,{},[17,8,1.4]]]},
{id:'r19',c:'hit',l:3,you:'O',q:'You\u2019re out of system and have to send an easy third ball. Their setter (gold) is playing defense in the back right. Tap the smartest target.',tap:[15.5,1.5,1.7],w:'Make their setter take the first ball. Now someone else has to set, and their offense gets simpler.',
 us:{O:[6,3],S:[4.4,5]},th:{s:[15.5,1.5]},mark:['s'],B:[4.6,4.8],S:[[800,{O:[6,3.2]},[6.3,3.2,1.8]]],G:[[1000,{},[15.5,1.5,2]]]},
{id:'r20',c:'hit',l:2,you:'O',q:'You just passed the ball and you\u2019re a front-row hitter. What do you do next?',o:['Get off the net and outside for a full approach','Watch the setter and stay where you are','Run straight to the net and wait'],w:'No approach, no power. Pass, then go right away. Being available makes the blockers worry about you even if you don\u2019t get the set.',
 us:{O:[4.4,2.6],S:[7.8,5.6],L:[3,4.4],B:[3,7]},th:{},B:[13,3],S:[[800,{},[4.8,2.8,1.4]],[500,{},[6.6,4.4,1.4]]],G:[[700,{O:[5.2,.6]},[7.9,5.5,.9]],[700,{O:[8,1.1]},[8.3,1.1,1.6]]]},

{id:'r21',c:'block',l:2,you:'M',q:'You\u2019re blocking and the ball has just left their setter\u2019s hands. Where should your eyes go next?',o:['A quick look at the set, then the hitter','Follow the ball all the way down','Stay on the setter'],w:'Ball, setter, ball, hitter. Once you know where the set is going, your eyes go to the hitter. His approach and arm tell you where to put your hands.',
 us:{M:[8.5,4.5],O:[8.5,1.6],R:[8.5,7.4]},th:{s:[10.2,3.6],o:[12,8],m:[11.4,4.4],r:[12,1]},B:[14.5,5],S:[[800,{},[10.1,3.7,1.8]],[350,{},[10.4,5.2,1]]],G:[[600,{M:[8.5,6.7],o:[10,7.8]},[9.8,7.8,1.2]]]},
{id:'r22',c:'block',l:1,you:'M',q:'You\u2019re the middle blocker. They put up a high ball to their outside hitter. What\u2019s your job?',o:['Get out there and close the block with your teammate','Stay in the middle in case of a quick set','Drop back and play defense'],w:'A high set gives you time. Get your feet there, close the gap to your teammate, then press over the net.',
 us:{M:[8.5,4.5],O:[8.5,1.6],R:[8.5,7.8]},th:{s:[11.4,4],o:[12,8],m:[11.4,5],r:[12,1]},B:[11.4,4.2],S:[[700,{},[10.6,6.4,2.2]]],G:[[600,{M:[8.55,6.9],o:[10,7.8]},[9.8,7.8,.8]]]},
{id:'r23',c:'block',l:1,you:'M',q:'Their pass is too long and it\u2019s floating over the net right above you. What\u2019s the smart play?',o:['Attack it right away','Let it come over and pass it to the setter','Wait for their setter to get it'],w:'An overpass is a gift. If the ball is breaking the net on your side and you\u2019re front row, put it away.',
 us:{M:[8.3,4.6]},th:{s:[10.4,3.4]},B:[15,5],S:[[950,{},[9,4.7,2.2]]],G:[[300,{M:[8.4,4.7]},[13,3,0]]]},
{id:'r24',c:'block',l:3,you:'R',q:'You\u2019re the outside blocker. The set to their hitter is pushed well inside, away from the antenna. What do you do?',o:['Move in and line up on the hitter\u2019s approach','Stay at the antenna no matter what','Jump early to scare him'],w:'You\u2019re blocking the hitter, not the antenna. If the set moves inside, move with it and line up on where he\u2019ll swing.',
 us:{R:[8.5,8.3],M:[8.5,5]},th:{s:[11,4],o:[12.2,7.6],m:[11.4,4.8]},B:[11,4.2],S:[[800,{o:[11.2,6.8]},[10,6.2,1.8]]],G:[[450,{R:[8.55,6.9],M:[8.55,5.9],o:[10.1,6.3]},[9.7,6.2,.2]]]},
{id:'r25',c:'block',l:2,you:'M',q:'Their pass is far off the net and their setter is running to chase it. What does that tell you?',o:['A high set to the pin is likely, so get ready to move outside','A quick middle attack is coming, so jump now','Nothing, just wait'],w:'Out of system usually means a high ball to the outside. Read it early and you\u2019ll be at the pin before the hitter.',
 us:{M:[8.5,4.5],O:[8.5,1.6],R:[8.5,7.8]},th:{s:[10.2,3.4],o:[12.4,8],m:[11.4,4.8],r:[12.4,1]},B:[15.4,5],S:[[950,{s:[13.4,4.4]},[13.6,4.6,1.8]]],G:[[900,{M:[8.55,6.8],o:[10.4,7.8]},[9.9,7.8,2.4]]]},

{id:'r26',c:'def',l:1,you:'L',q:'Their hitter was winding up to crush it, but his elbow drops and his hand opens. What\u2019s coming?',o:['A tip, so move forward','A hard spike deep, so back up','A set to someone else'],w:'A low elbow and an open hand mean something soft: a tip or roll shot. Read the arm and go.',
 us:{L:[3.6,3],M:[8.5,6.6],R:[8.5,7.6],S:[2.6,8],B:[1.4,5],O:[6,3]},th:{o:[12,7.8],s:[11,4]},B:[11,4.2],S:[[900,{o:[10,7.5]},[9.7,7.4,1.8]]],G:[[700,{L:[5.6,5.4]},[6,5.8,.9]]]},
{id:'r27',c:'def',l:2,you:'B',q:'You\u2019re playing defense, but the block is between you and the hitter. You can\u2019t see the ball. What do you do?',o:['Move until you can see the hitter around the block','Stay put, the block will handle it','Jump up and down to stay loose'],w:'Get out of the block\u2019s shadow. A hard ball can\u2019t come through there, and if you can\u2019t see the hitter you\u2019re guessing.',
 us:{B:[3.6,6.7],M:[8.5,6.7],R:[8.5,7.6],L:[4,2.6],S:[3,8.6],O:[6,3]},th:{o:[12,7.8],s:[11,4]},B:[11,4.2],S:[[900,{o:[10.1,7.3]},[9.8,7.2,1.8]]],G:[[600,{B:[2,4.8]},null],[300,{},[2.4,4.6,0]]]},
{id:'r28',c:'def',l:1,you:'L',q:'Their hitter is about to contact the ball. What should your feet be doing?',o:['Stopped, balanced and ready','Still running to your spot','Hopping up and down'],w:'Be stopped and balanced before contact. You can\u2019t change direction while you\u2019re moving or in the air.',
 us:{L:[3,2.4],M:[8.5,6.8],R:[8.5,7.7],S:[2.6,8],B:[1.4,5],O:[6,3]},th:{o:[12,7.8],s:[11,4]},B:[11,4.2],S:[[900,{o:[10,7.6]},[9.7,7.5,1.8]]],G:[[300,{},[3.4,2.6,0]],[800,{},[7.8,5.4,1.8]]]},
{id:'r29',c:'def',l:1,you:'M',q:'Their third contact is going to be a slow bump from deep in their court. What do you do?',o:['Call \u201cFree!\u201d and back off the net to hit','Jump and block it','Stay at the net and watch'],w:'It\u2019s a free ball, your best chance to score. Call it, get off the net, and give your setter every hitter.',
 us:{O:[8.3,1.6],M:[8.4,4.5],R:[8.3,7.4]},th:{b:[16,4.6]},B:[12,3],S:[[900,{},[15.6,4.6,1.6]]],G:[[900,{O:[5.4,.8],M:[5.8,4.2],R:[5.6,8.2],S:[7.4,5.8]},[3,3,2.4]]]},
{id:'r30',c:'def',l:2,you:'B',q:'Your outside hitter is about to swing into a big double block. You\u2019re a back-row player. Tap where you should be.',tap:[6.1,2.6,1.7],w:'Cover your hitter. Get in close and low behind him so a blocked ball has somewhere to go besides the floor.',
 us:{B:[2.4,4.8],O:[6,1],S:[7.9,5.4],L:[3.6,1],M:[7.2,5]},th:{...BLK},B:[8,5.2],S:[[900,{O:[8,1.4]},[8.4,1.4,1.8]]],G:[[450,{B:[6,2.6],L:[5.6,1],S:[7,3.4]},null],[200,{},[9.4,1.4,0]],[300,{},[6.5,2.4,.1]]]},
{id:'r31',c:'def',l:2,you:'S',q:'Your blocker yells \u201cTouch!\u201d and the ball is flying past you, way out of bounds. What do you do?',o:['Chase it, it\u2019s still our ball to save','Let it go, it\u2019s out','Raise your hand and call it out'],w:'If our block touched it last and it lands out, the other team gets the point. Run it down. Don\u2019t give up on the play.',
 us:{S:[2.4,7.6],M:[8.5,6.8],R:[8.5,7.7]},th:{o:[10,7.6]},B:[9.8,7.6],S:[[160,{},[8.7,7.6,0]],[500,{},[3.6,8.6,1]]],G:[[500,{S:[-.4,8.8]},[-.6,8.9,.2]],[900,{},[5,5,2.2]]]},
{id:'r32',c:'def',l:1,you:'B',q:'Nobody on your team touched it, and their spike is clearly sailing past the end line. What do you do?',o:['Pull your arms away and yell \u201cOut!\u201d','Dig it to be safe','Catch it to stop the play'],w:'Let their mistake be a mistake. Call it loudly so no teammate touches it.',
 us:{B:[1.4,4.8]},th:{o:[10,7]},B:[9.8,7],S:[[500,{},[1.8,5,.5]]],G:[[250,{},[-.9,4.4,0]]]},

{id:'r33',c:'smart',l:1,you:'S',q:'Your teammate just shanked a pass and he\u2019s staring at the floor. You have about ten seconds before the next serve. What does a smart teammate do?',o:['Go to him, tell him \u201cnext ball,\u201d and make a plan','Leave him alone, he knows he messed up','Show him what he did wrong in front of everyone'],w:'Build your teammates up. The next play is the only one you can change, and a player who feels supported passes better.',
 us:{B:[3,5],S:[6.8,6]},th:{},mark:['B'],B:[1,8.6],S:[[500,{},[-.4,9.2,.6]]],G:[[700,{S:[3.6,5.5],L:[2.7,4.2],O:[3.8,4.4]},null]]},
{id:'r34',c:'smart',l:2,you:'S',q:'You\u2019re the setter and you start this rotation in the back row. The other team is about to serve. When can you run to the net?',o:['As soon as the serve is contacted','Before the referee whistles','Only after your team passes the ball'],w:'Positions only matter at the moment the serve is hit. Leave on contact, not before, or you could be called for overlap (USAV Rule 7.4).',
 us:{S:[3,7],R:[5.4,7.8],L:[3,2.6],B:[3,4.8]},th:{s:[18.3,3]},B:[18.3,3.2],S:[[900,{},[18.2,3.2,.8]]],G:[[800,{S:[7.6,5.8]},[4,3.4,1.4]]]},
{id:'r35',c:'smart',l:1,you:'M',q:'You\u2019re between rallies, about to serve receive. What should you be thinking about?',o:['The score, who\u2019s front row for them, and your job','The point you just lost','What the crowd is saying'],w:'Do a quick check every rally: score, their front-row hitters, where their setter is, and what your job is. That\u2019s how you start seeing plays before they happen.',
 us:{},th:{s:[17.6,2]},B:[17.6,2.3],S:[[600,{},[17.6,2.3,.4]]]},
{id:'r36',c:'smart',l:3,you:'M',q:'Before their serve, you notice their setter (gold) is front row this rotation. Why does that matter?',o:['He can legally dump or attack on the second ball, so watch him','It doesn\u2019t matter where he is','He isn\u2019t allowed to set from the front row'],w:'A front-row setter is an attacker too, but it usually means they have only two other front-row hitters. Tell your blockers every time: \u201cSetter front!\u201d',
 us:{M:[8.4,4.5]},th:{s:[10.5,1.5],r:[15.5,1.5]},mark:['s'],B:[17.8,4],S:[[600,{},[17.8,4,.4]]]},
{id:'r37',c:'smart',l:2,you:'S',q:'Your team is about to serve at 24\u201323 in your favor. What matters most on this serve?',o:['Get a tough serve in play at the target you picked','Go for the hardest serve of your life','Just float it over so you don\u2019t miss'],w:'Make them earn it. A missed serve gives them the point for free, but a lollipop gives them an easy attack. Be aggressive and smart.',
 us:{S:[-.5,7.4]},th:{l:[15,7.6],b:[15,4.4],r:[14.8,1.6]},score:'24 \u2013 23',B:[-.3,7.5],S:[[500,{},[-.3,7.5,.7]]],G:[[900,{},[15,6,1.5]]]}
];
const KF={c1:3,c2:4,c3:3,c4:2,c5:3,c6:2,c7:2,c8:3,c9:2,c10:1,c11:1,c12:1,c13:3,c14:2,c15:2,c16:2,c17:4,c18:2,c19:5,c20:5,c21:3,c22:2,c23:2,c24:2,c25:2,c26:3,c27:2,c28:2,c30:3,c31:3,c34:1,c35:1}; // step to freeze on after the play
const CATS=[['rules','Make the call','Rules and referee calls'],['serve','Serve and pass','Serving targets and first contact'],['set','Setting','Who gets the ball and why'],['hit','Hitting','See the block, find the floor'],['block','Blocking','Eyes, feet and timing'],['def','Defense','Read it, dig it, cover it'],['smart','Game sense','Being a smart teammate']];
const ALL=CALLS.map(x=>Object.assign(x,{c:'rules',k:'call'})).concat(READS.map(x=>Object.assign(x,{v:'t',k:'read',a:0})));
const BY=Object.fromEntries(ALL.map(x=>[x.id,x]));

/* ---------- save ---------- */
const S=Object.assign({best:0,tests:0,ok:{},seen:{},day:'',dayRes:null,streak:0},store.get('cvc-iq',{}));
const save=()=>store.set('cvc-iq',S);
const RANKS=[[140,'Volleyball Genius'],[125,'Coach on the Floor'],[110,'Captain'],[95,'Starter'],[0,'Rookie']];
const rank=v=>RANKS.find(r=>v>=r[0])[1];
const mastered=c=>ALL.filter(x=>(!c||x.c===c)&&S.ok[x.id]===1).length,total=c=>ALL.filter(x=>!c||x.c===c).length;
const misses=()=>ALL.filter(x=>S.ok[x.id]===0);
const shuffle=(a,rnd)=>{a=a.slice();rnd=rnd||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function pickTest(){const need=[['call',1,2],['read',1,2],['call',2,2],['read',2,2],['call',3,1],['read',3,1]];let out=[];
  need.forEach(([k,l,n])=>{out=out.concat(shuffle(ALL.filter(x=>x.k===k&&x.l===l)).sort((a,b)=>(S.seen[a.id]||0)-(S.seen[b.id]||0)).slice(0,n))});return out}
function pickDaily(){let s=0;for(const c of today())s=(s*31+c.charCodeAt(0))%2147483647;s=s||7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
  const g=(k,l)=>shuffle(ALL.filter(x=>x.k===k&&x.l===l),rnd)[0];return [g('call',1),g('read',1),g('call',2),g('read',2),g(rnd()<.5?'call':'read',3)]}
function pickPractice(c){const w=x=>S.ok[x.id]===0?0:S.ok[x.id]==null?1:2;return shuffle(ALL.filter(x=>x.c===c)).sort((a,b)=>w(a)-w(b)).slice(0,8)}

/* ---------- scene engine ---------- */
const US={O:[7.5,1.5],M:[8.2,4.5],R:[7.5,7.5],S:[2.5,7.5],L:[2.5,1.5],B:[1.5,4.5]},TH={o:[10.5,7.5],m:[9.8,4.5],r:[10.5,1.5],s:[15.5,1.5],l:[15.5,7.5],b:[16.5,4.5]};
const LBL={O:'O',M:'M',R:'R',S:'S',L:'L',B:'O',o:'O',m:'M',r:'R',s:'S',l:'L',b:'O'};
let active=false,cur=null,fr=[],segT=0,done=true,raf=0,last=0,t=0,tapAt=null,cursor=null,revealed=false,onDone=null;
function build(x){fr=[];let P;if(x.v==='t'){P={};Object.assign(P,JSON.parse(JSON.stringify(US)),x.us||{},JSON.parse(JSON.stringify(TH)),x.th||{})}else{P={};for(const id in x.A){const a=x.A[id];P[id]=[a[1],0,a[2]]}}
  fr.push({d:0,P,b:x.B,f:{}});addSteps(x.S)}
function addSteps(st){(st||[]).forEach(s=>{const p=fr[fr.length-1],P=Object.assign({},p.P,s[1]);fr.push({d:s[0],P,b:s[2]||p.b,f:s[3]||{}})})}
function play(cb){segT=0;done=false;onDone=cb||null;loop()}
let from=0;
function at(){let T=segT,i=from+1;while(i<fr.length&&T>=fr[i].d){T-=fr[i].d;i++}if(i>=fr.length)return {i:fr.length-1,k:1};return {i,k:fr[i].d?T/fr[i].d:1}}
const ease=k=>k*k*(3-2*k);
function snap(){let {i,k}=at();if(done&&cur.v==='s'&&KF[cur.id]){i=KF[cur.id];k=1}const A=fr[Math.max(0,i-1)],B=fr[i],P={};if(i===0)return {P:A.P,b:A.b,bh:0,f:A.f,prev:A.b};
  for(const id in B.P){const a=A.P[id]||B.P[id],b=B.P[id];P[id]=cur.v==='t'?[lerp(a[0],b[0],ease(k)),lerp(a[1],b[1],ease(k))]:[lerp(a[0],b[0],k),lerp(a[1],b[1],k),k>.35?b[2]:a[2]]}
  const arc=(B.b[2]||0)*4*k*(1-k)*.5*(B.b!==A.b?1:0);
  return {P,b:[lerp(A.b[0],B.b[0],k),lerp(A.b[1],B.b[1],k)],bh:arc,f:B.f,prev:A.b}}

/* ---------- drawing: top view ---------- */
const X=m=>40+m*40,Y=m=>45+m*40;
function txt(s,x,y,size,col,align){ctx.font=size+'px Anton, Impact, sans-serif';ctx.textAlign=align||'center';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/5);ctx.strokeStyle='#000';ctx.strokeText(s,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y)}
function drawTop(s){
  ctx.fillStyle='#2b6b8a';ctx.fillRect(0,0,W,H);ctx.fillStyle='#d8995a';ctx.fillRect(X(0),Y(0),720,360);ctx.fillStyle='#c98645';ctx.fillRect(X(6),Y(0),240,360);
  ctx.strokeStyle='rgba(0,0,0,.07)';ctx.lineWidth=1;for(let y=1;y<18;y++){ctx.beginPath();ctx.moveTo(X(0),Y(y/2));ctx.lineTo(X(18),Y(y/2));ctx.stroke()}
  ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(X(0),Y(0),720,360);[6,12].forEach(m=>{ctx.beginPath();ctx.moveTo(X(m),Y(0));ctx.lineTo(X(m),Y(9));ctx.stroke()});
  ctx.fillStyle='#111';ctx.fillRect(X(9)-4,Y(0)-14,8,388);ctx.fillStyle='#fff';ctx.fillRect(X(9)-1.5,Y(0)-14,3,388);
  if(revealed&&cur.tap){const [x,y,r]=cur.tap,p=1+Math.sin(t/200)*.04;ctx.fillStyle='rgba(242,194,48,.45)';ctx.strokeStyle=GOLD;ctx.lineWidth=5;ctx.beginPath();ctx.arc(X(x),Y(y),r*40*p,0,7);ctx.fill();ctx.stroke()}
  if(cur.spot&&done){ctx.strokeStyle=GOLD;ctx.lineWidth=4;ctx.beginPath();ctx.arc(X(cur.spot[0]),Y(cur.spot[1]),24+Math.sin(t/150)*3,0,7);ctx.stroke()}
  const mark=cur.mark||[];
  for(const id in s.P){const [mx,my]=s.P[id],x=X(mx),y=Y(my),us=id===id.toUpperCase(),you=id===cur.you;
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+2,y+5,18,16,0,0,7);ctx.fill();
    if(you||mark.includes(id)){ctx.strokeStyle=GOLD;ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,y,22+(you?Math.sin(t/180)*2:0),0,7);ctx.stroke()}
    ctx.fillStyle=us?((id==='L')?'#fff':RED):(id==='l'?'#c9ccd2':'#1c1c22');ctx.strokeStyle=us&&id==='L'?RED:'#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=(id==='L')?RED:(id==='l'?'#111':'#fff');ctx.font='20px Anton, Impact, sans-serif';ctx.textAlign='center';ctx.fillText(LBL[id],x,y+8)}
  const pb=s.prev,bx=X(s.b[0]),by=Y(s.b[1]);
  if(Math.hypot(pb[0]-s.b[0],pb[1]-s.b[1])>.6){ctx.setLineDash([7,8]);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X(pb[0]),Y(pb[1]));ctx.lineTo(bx,by);ctx.stroke();ctx.setLineDash([])}
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(bx+3+s.bh*10,by+4+s.bh*12,9,0,7);ctx.fill();const br=10+s.bh*5;ball(bx,by,br);
  if(cur.you&&s.P[cur.you]){const p=s.P[cur.you],below=p[1]<1.2;txt('YOU',X(p[0]),Y(p[1])+(below?46:-28),20,GOLD)}
  txt('US',X(0)+6,Y(9)+34,22,'#fff','left');txt('THEM',X(18)-6,Y(9)+34,22,'#fff','right');if(cur.score)txt(cur.score,W/2,36,30,GOLD);
  if(tapAt){ctx.strokeStyle='#fff';ctx.lineWidth=5;const x=X(tapAt[0]),y=Y(tapAt[1]);ctx.beginPath();ctx.moveTo(x-11,y-11);ctx.lineTo(x+11,y+11);ctx.moveTo(x+11,y-11);ctx.lineTo(x-11,y+11);ctx.stroke()}
  if(cursor&&!revealed){ctx.strokeStyle=GOLD;ctx.lineWidth=4;ctx.beginPath();ctx.arc(X(cursor[0]),Y(cursor[1]),16,0,7);ctx.stroke()}
}
function ball(x,y,r){ctx.fillStyle='#fff';ctx.strokeStyle='#111';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle=RED;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x-r*.5,y,r*.8,-.9,.9);ctx.stroke()}

/* ---------- drawing: side view (pixel art) ---------- */
function qp(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function qcirc(cx,cy,r,c){r=Math.round(r);for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)+r*.4));qp(cx-w,cy+y,w*2+1,1,c)}}
function seg(x0,y0,x1,y1,w,c){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++)qp(x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)}
/* angles: 0 down, 90 forward, 180 up. aF/aB arms, lF/lB legs, [upper, bend] */
const PZ={stand:{n:2,aF:[12,14],aB:[-8,14],lF:[6,-4],lB:[-6,-4]},ready:{n:22,aF:[48,30],aB:[40,36],lF:[38,-52],lB:[-4,-44]},ready2:{n:22,aF:[48,30],aB:[40,36],lF:[38,-52],lB:[-4,-44],flip:1},
 run:{n:16,aF:[-40,40],aB:[50,50],lF:[48,-30],lB:[-36,-30]},cock:{n:-8,aF:[205,-70],aB:[130,10],lF:[-8,-50],lB:[-26,-50]},hit:{n:18,aF:[112,8],aB:[20,50],lF:[14,-20],lB:[-10,-24]},
 land:{n:20,aF:[60,30],aB:[40,40],lF:[44,-66],lB:[8,-60]},block:{n:2,aF:[172,4],aB:[168,8],lF:[6,-14],lB:[-6,-16]},over:{n:8,aF:[150,-6],aB:[146,-4],lF:[4,-20],lB:[-10,-20]},
 set:{n:0,aF:[140,34],aB:[134,42],lF:[14,-18],lB:[-12,-12]},hold:{n:4,aF:[70,50],aB:[64,56],lF:[10,-12],lB:[-10,-10]},pass:{n:26,aF:[62,0],aB:[58,4],lF:[46,-60],lB:[0,-50]},passL:{n:26,aF:[62,0],aB:[58,4],lF:[46,-60],lB:[0,-50],flip:1},
 toss:{n:-2,aF:[160,0],aB:[-60,-60],lF:[14,-6],lB:[-14,-6]},up:{n:0,aF:[178,2],aB:[172,4],lF:[6,-4],lB:[-6,-4]},kick:{n:-26,aF:[-30,20],aB:[-50,10],lF:[74,-6],lB:[-8,-10]},turn:{n:4,aF:[70,70],aB:[-86,-20],lF:[10,-8],lB:[-12,-8]},
 slide:{n:-58,aF:[-30,10],aB:[-60,0],lF:[86,0],lB:[70,-20],lie:1},fall:{n:-60,aF:[-40,0],aB:[60,0],lF:[86,0],lB:[80,-14],lie:1}};
const D2R=Math.PI/180;
function man(px,fy,U,pose,team){const p=PZ[pose]||PZ.stand,fc=(team==='t'?-1:1)*(p.flip?-1:1),d=(a,l)=>[Math.sin(a*D2R)*fc*l*U,Math.cos(a*D2R)*l*U],ad=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const leg=l=>{const k=d(l[0],.46);return [k,ad(k,d(l[0]+l[1],.46))]},LF=leg(p.lF),LB=leg(p.lB),hipY=p.lie?-.14*U:-Math.max(LF[1][1],LB[1][1],.1*U);
  const hip=[px,fy+hipY],up=180-p.n,neck=ad(hip,d(up,.58)),sh=ad(hip,d(up,.5)),head=ad(neck,d(up,.17));
  const arm=a=>{const e=ad(sh,d(a[0],.33));return [e,ad(e,d(a[0]+a[1],.33))]},AF=arm(p.aF),AB=arm(p.aB),w=Math.max(3,.13*U),tw=.27*U;
  const top=team==='l'?'#ffffff':team==='u'?RED:'#1c1c22',sk=team==='t'?'#c58d62':'#e0ac80',sho=team==='t'?'#55555f':'#111111',O='#111';
  const L=[[sh,AB[0],w,top],[AB[0],AB[1],w*.9,sk],[hip,ad(hip,LB[0]),w*1.15,sk],[ad(hip,LB[0]),ad(hip,LB[1]),w,sk],[hip,neck,tw,top],[hip,ad(hip,LF[0]),w*1.15,sk],[ad(hip,LF[0]),ad(hip,LF[1]),w,sk],[sh,AF[0],w,top],[AF[0],AF[1],w*.9,sk]];
  L.forEach(([a,b,ww])=>seg(a[0],a[1],b[0],b[1],ww+2,O));qcirc(head[0],head[1],.13*U+1,O);
  L.forEach(([a,b,ww,c],i)=>{seg(a[0],a[1],b[0],b[1],ww,c);if(i===4){qp(hip[0]-tw/2,hip[1]-.05*U,tw,.16*U,sho);if(team==='l')qp((hip[0]+neck[0])/2-tw/2,(hip[1]+neck[1])/2,tw,2,RED)}});
  [LB,LF].forEach(l=>{const f=ad(hip,l[1]);qp(f[0]-.1*U+(fc>0?0:-.06*U),f[1]-.05*U,.26*U,.08*U,'#fff');qp(f[0]-.1*U+(fc>0?0:-.06*U),f[1]+.02*U,.26*U,1,O)});
  qcirc(head[0],head[1],.13*U,sk);qp(head[0]-.13*U,head[1]-.14*U,.27*U,.09*U,team==='t'?'#111':'#4a2a16');qp(head[0]+fc*.07*U-1,head[1]-1,2,2,'#111');return [head[0],head[1]-.13*U]}
function drawSide(s){const [cx,z]=cur.cam||[9,1],U=22*z,FY=196,fx=m=>200+(m-cx)*U,fy=h=>FY-h*U;
  qp(0,0,400,225,'#241b20');for(let r=0;r<4;r++){qp(0,14+r*20,400,18,r%2?'#2e2329':'#281e24');for(let x=6+(r%2)*8;x<400;x+=16){const c=['#7a1a34','#8a8a92','#3a3a44','#8a6248','#6b4a36','#8a7430'][(x*7+r*3)%6];qcirc(x,20+r*20,3,c);qp(x-3,24+r*20,7,6,c)}}
  qp(0,96,400,100,'#332830');qp(0,96,400,3,RED);if(cur.ceil){qp(0,0,400,fy(7.15),'#55555f');qp(0,fy(7.15)-2,400,3,'#9a9aa6')}
  qp(0,FY,400,30,'#d8995a');for(let x=0;x<400;x+=24)qp(x,FY,1,30,'#c08040');qp(0,FY,400,1,'#f0c088');
  const ln=(m,c,w)=>{const x=fx(m);if(x>-9&&x<409){for(let i=0;i<29;i++)qp(x-w/2-i*.35,FY+i,w,1,c)}};const hot=(t%500)<250;
  ln(6,s.f.line&&hot?GOLD:'#fff',s.f.line?5:3);ln(12,'#fff',3);ln(0,s.f.end&&hot?GOLD:'#fff',s.f.end?5:3);ln(18,'#fff',3);ln(9,s.f.center&&hot?GOLD:'#fff',s.f.center?5:3);
  const nx=fx(9),sway=s.f.net===1?Math.sin(t/35)*4+3:s.f.net===2?5:s.f.net===3?Math.sin(t/40)*2:0,nt=fy(2.43),nb=fy(1.43);
  qp(nx-1,nt,2,FY-nt,'#8a8a92');for(let y=nt;y<nb;y+=4)qp(nx-2+sway*(1-Math.abs((y-nt)/(nb-nt)-.3)),y,4,1,'#ddd');qp(nx-2+sway,nt-1,5,4,'#fff');
  const ah=fy(3.23);for(let y=ah,i=0;y<nt-1;y+=Math.max(3,.1*U),i++)qp(nx-1+(s.f.antS?Math.sin(t/30)*4*(1-(y-ah)/(nt-ah)):0),y,cur.ant?3:2,Math.max(3,.1*U),i%2?'#fff':RED);
  const heads={};for(const id in s.P){const p=s.P[id];qp(fx(p[0])-.3*U,FY+3,.6*U,2,'rgba(0,0,0,.28)');heads[id]=man(fx(p[0]),fy(p[1]),U,p[2],cur.A[id][0])}
  const bx=fx(s.b[0]),by=fy(s.b[1]+s.bh),br=Math.max(3,.115*U);qcirc(bx,by,br+1,'#111');qcirc(bx,by,br,'#fff');qp(bx-br*.6,by-1,br*1.2,1,RED);qp(bx-1,by-br*.6,1,br*1.2,RED);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W,H);
  const lbs=[];for(const id in heads){const lb=cur.A[id][3];if(lb){ctx.font='22px Anton, Impact, sans-serif';const w=ctx.measureText(lb).width/2+8,h=heads[id];
    const x=clamp(h[0]*2,w,W-w);let y=Math.max(28,Math.min(h[1]*2-14,by*2-br*2-14<h[1]*2&&Math.abs(bx-h[0])<26?by*2-br*2-14:9e9));
    for(const o of lbs)if(Math.abs(o.x-x)<o.w+w&&Math.abs(o.y-y)<26)y=o.y>56?o.y-27:o.y+27;lbs.push({x,y,w});txt(lb,x,y,22,GOLD)}}
  if(done&&KF[cur.id])txt('KEY MOMENT',W-16,36,20,'#fff','right');
  if(s.f.dbl)txt('TAP TAP!',bx*2+70,by*2-6,26,'#fff');if(s.f.num)txt(s.f.num==='TOUCH'?'TOUCH':'HIT '+s.f.num,W/2,46,34,GOLD);
  const lab=(m,n)=>{const x=fx(m)*2-10;if(x>40&&x<W-40)txt(n,x,H-8,18,'#fff')};lab(6,'3-METER LINE');lab(9,'CENTER LINE');lab(0,'END LINE');
}
function draw(){if(!cur)return;const s=snap();cur.v==='t'?drawTop(s):drawSide(s)}
function frame(ts){raf=0;if(!active||!cur||document.hidden)return;const dt=Math.min(50,ts-(last||ts));last=ts;t+=dt;
  if(!done){segT+=dt*(cur.v==='s'?.8:1);let tot=0;for(let i=from+1;i<fr.length;i++)tot+=fr[i].d;if(segT>=tot){segT=tot;done=true;const f=onDone;onDone=null;draw();f&&f()}}
  draw();if(!raf)raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&active&&cur){last=0;raf=requestAnimationFrame(frame)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loop()});

/* ---------- quiz flow ---------- */
let mode='',list=[],qi=0,res=[],answered=false,opts=[],openT=0,fast=0,timer=0;
function start(m,qs){if(!qs.length)return;mode=m;list=qs;qi=0;res=[];fast=0;stage.hidden=false;ask();stage.scrollIntoView&&stage.getBoundingClientRect().top<0&&stage.scrollIntoView({block:'start'})}
const TITLE={test:'IQ Test',daily:'Daily 5',practice:'Practice',miss:'Fix my misses'};
function ask(){cur=list[qi];answered=false;revealed=false;tapAt=null;cursor=null;from=0;openT=0;build(cur);
  if(cur.o){opts=cur.o.map((x,i)=>({x,ok:i===cur.a}));if(cur.k==='read')opts=shuffle(opts)}else opts=[];
  ui.innerHTML=`<div class="qhead"><span>${TITLE[mode]} \u00b7 ${qi+1} of ${list.length}</span><span>${cur.k==='call'?'MAKE THE CALL':'READ THE PLAY'}</span></div><div class="bar"><i style="width:${qi/list.length*100}%"></i></div>
  <p class="q" id="iqq" tabindex="-1">${esc(cur.q)}</p>${cur.o?`<div class="opts">${opts.map((o,i)=>`<button class="opt" type="button" data-i="${i}" disabled>${esc(o.x)}</button>`).join('')}</div>`:'<p class="iqtap" id="iqtap">Watch the play\u2026</p>'}
  <div id="iqafter"></div><div class="row"><button class="btn ghost" type="button" data-act="replay">Replay</button><button class="btn ghost" type="button" data-act="quit">Quit</button></div>`;
  if(cur.k==='call')snd('whistle');play(open)}
function open(){if(answered)return;openT=performance.now();ui.querySelectorAll('.opt').forEach(b=>b.disabled=false);const tp=document.getElementById('iqtap');if(tp)tp.textContent='Tap the court. (Keyboard: arrow keys to aim, Enter to choose.)'}
function finish(ok){answered=true;revealed=true;S.ok[cur.id]=ok?1:0;S.seen[cur.id]=(S.seen[cur.id]||0)+1;save();res.push({id:cur.id,ok});
  const quick=ok&&openT&&performance.now()-openT<6000;if(quick)fast++;snd(ok?'correct':'wrong');
  const tp=document.getElementById('iqtap');if(tp)tp.textContent=ok?'You found it.':'The gold area was the spot.';
  document.getElementById('iqafter').innerHTML=`<p class="explain" role="status"><b>${ok?(quick&&mode==='test'?'Right, and fast!':'Right!'):'Not this time.'}</b> ${esc(cur.w)}${cur.r?` <span class="iqrule">USAV Rule ${esc(cur.r)}</span>`:''}</p><div class="row"><button class="btn" type="button" data-act="next" id="iqnext">${qi<list.length-1?'Next play':'See my results'}</button></div>`;
  document.getElementById('iqnext').focus({preventScroll:true});
  if(cur.G){from=fr.length-1;addSteps(cur.G);clearTimeout(timer);segT=0;const c=cur;timer=setTimeout(()=>{if(cur===c&&answered)play()},350)}else loop()}
function chooseOpt(i){if(answered||!done||!opts[i])return;const bs=[...ui.querySelectorAll('.opt')];bs.forEach((b,j)=>{b.disabled=true;if(opts[j].ok)b.classList.add('right')});if(!opts[i].ok)bs[i].classList.add('wrong');finish(opts[i].ok)}
function chooseTap(x,y){if(answered||!done||!cur||!cur.tap)return;tapAt=[x,y];const [a,b,r]=cur.tap;finish(Math.hypot(x-a,y-b)<=r+.15)}
function next(){clearTimeout(timer);if(qi<list.length-1){qi++;ask()}else results()}
function results(){stage.hidden=true;cur=null;const right=res.filter(r=>r.ok).length,n=res.length;let h='';
  if(mode==='test'){const wt=[0,5,8,12],tot=res.reduce((s,r)=>s+wt[BY[r.id].l],0),got=res.reduce((s,r)=>s+(r.ok?wt[BY[r.id].l]:0),0),iq=70+Math.round(80*got/tot)+Math.min(10,fast),nb=iq>S.best;S.tests++;if(nb)S.best=iq;save();
    h=`<div class="end"><p class="iqlab">Your Volleyball IQ</p><div class="big">${iq}</div><p class="q">${rank(iq)}${nb&&S.tests>1?' \u00b7 New best!':''}</p><p>${right} of ${n} right${fast?` \u00b7 ${fast} fast answer${fast>1?'s':''}`:''}. Your best: ${S.best}.</p></div>`;snd(iq>=110?'crowd':'win')}
  else if(mode==='daily'){const first=S.day!==today();if(first){S.streak=S.day===yday()?S.streak+1:1;S.day=today();S.dayRes=res.map(r=>r.ok?1:0);save()}
    h=`<div class="end"><p class="iqlab">Daily 5</p><div class="big">${right}/5</div><p class="q">${right===5?'Perfect! Everyone gets the same five plays, so go brag.':right>=3?'Nice work. Come back tomorrow for five more.':'Every miss is something you know now. Come back tomorrow.'}</p>${first?'':'<p>Your first try today is the one that counts.</p>'}<p>${dayMarks()} \u00b7 Streak: ${S.streak} day${S.streak===1?'':'s'}</p><button class="btn" type="button" data-act="share">Copy my result</button></div>`;snd(right>=3?'win':'click')}
  else{h=`<div class="end"><p class="iqlab">${TITLE[mode]}</p><div class="big">${right}/${n}</div><p class="q">${right===n?'Clean sweep.':'Missed plays come back first next time.'}</p></div>`;snd('win')}
  const miss=res.filter(r=>!r.ok).map(r=>BY[r.id]);
  if(miss.length)h+=`<h3 class="iqh">Learn from these</h3>${miss.map(key).join('')}`;
  ui.innerHTML=h+`<div class="row"><button class="btn" type="button" data-act="${mode==='test'?'test':'menu'}">${mode==='test'?'Take it again':'Back to menu'}</button>${mode==='test'?'<button class="btn ghost" type="button" data-act="menu">Back to menu</button>':''}</div>`}
const dayMarks=()=>(S.dayRes||[]).map(x=>x?'\ud83c\udfd0':'\u274c').join('');
const key=x=>`<div class="iqkey"><b>${esc(x.q)}</b><p>${x.o?`<span class="iqans">${esc(x.o[x.a])}.</span> `:''}${esc(x.w)}${x.r?` <span class="iqrule">USAV Rule ${esc(x.r)}</span>`:''}</p></div>`;
function menu(){stage.hidden=true;cur=null;clearTimeout(timer);const mi=misses().length,did=S.day===today();
  ui.innerHTML=`<div class="iqtop"><div class="iqscore"><span class="iqlab">Best Volleyball IQ</span><span class="big">${S.best||'?'}</span><span class="iqrank">${S.best?rank(S.best):'Take the test to find out'}</span></div>
   <div class="iqgo"><button class="btn" type="button" data-act="test">Take the IQ test</button><span>10 plays. Harder plays are worth more, and quick reads earn a bonus.</span>
   <button class="btn" type="button" data-act="daily">${did?'Replay today\u2019s 5':'Play the Daily 5'}</button><span>${did?`Today: ${dayMarks()}. Streak: ${S.streak}.`:'The same five plays for the whole team, new every day.'}</span>
   ${mi?`<button class="btn ghost" type="button" data-act="miss">Fix my misses (${mi})</button>`:''}</div></div>
   <h3 class="iqh">Practice by skill</h3><p class="iqsub">You know ${mastered()} of ${total()} plays.</p><div class="iqcats">${CATS.map(c=>{const m=mastered(c[0]),n=total(c[0]);return `<button class="iqcat" type="button" data-cat="${c[0]}"><span class="iqcn">${c[1]}</span><span>${c[2]}</span><span class="bar"><i style="width:${m/n*100}%"></i></span><span class="iqn">${m} of ${n}</span></button>`}).join('')}</div>
   <div class="row"><button class="btn ghost" type="button" data-act="guide">Study guide</button></div>`}
function guide(){ui.innerHTML=`<h3 class="iqh">Study guide</h3><p class="iqsub">Every play and the reason behind it. Rules follow the USA Volleyball 2025\u20132027 indoor rule book. Strategy answers are general principles, so if your coach teaches something different, go with your coach.</p>${CATS.map(c=>`<details class="iqd"><summary>${c[1]} (${total(c[0])})</summary>${ALL.filter(x=>x.c===c[0]).map(key).join('')}</details>`).join('')}<div class="row"><button class="btn" type="button" data-act="menu">Back to menu</button></div>`}
ui.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!=null){chooseOpt(+b.dataset.i);return}if(b.dataset.cat){snd('click');start('practice',pickPractice(b.dataset.cat));return}
  const a=b.dataset.act;if(!a)return;if(a!=='replay')snd('click');
  if(a==='test')start('test',pickTest());else if(a==='daily')start('daily',pickDaily());else if(a==='miss')start('miss',shuffle(misses()).slice(0,8));
  else if(a==='next')next();else if(a==='menu'||a==='quit')menu();else if(a==='guide')guide();
  else if(a==='replay'){clearTimeout(timer);from=0;play(answered?null:open);if(!answered)ui.querySelectorAll('.opt').forEach(x=>x.disabled=true)}
  else if(a==='share'){const s='Crusaders Volleyball IQ, Daily 5\n'+today()+'  '+(S.dayRes||[]).filter(Boolean).length+'/5\n'+dayMarks();try{navigator.clipboard.writeText(s).then(()=>{b.textContent='Copied!'},()=>{b.textContent='Copy failed'})}catch(err){b.textContent='Copy failed'}}});
cv.addEventListener('pointerdown',e=>{if(!cur||!cur.tap||answered||!done)return;e.preventDefault();const r=cv.getBoundingClientRect();chooseTap(((e.clientX-r.left)/r.width*W-40)/40,((e.clientY-r.top)/r.height*H-45)/40)});
window.addEventListener('keydown',e=>{if(!active||!cur||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
  if(!answered&&/^[1-4]$/.test(k)&&opts.length){chooseOpt(+k-1);return}
  if(cur.tap&&!answered&&done){const m={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[k];if(m){e.preventDefault();cursor=cursor||[9,4.5];cursor=[clamp(cursor[0]+m[0],0,18),clamp(cursor[1]+m[1],0,9)]}else if(k==='Enter'&&cursor&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();chooseTap(cursor[0],cursor[1])}}});
menu();
window.IQGame={show(){active=true;loop()},pause(){active=false},_t:{ALL,CATS,start,ask:id=>start('practice',[BY[id]]),skip(){segT=1e9},draw,end(){segT=1e9;done=true;draw()},get s(){return {cur,done,answered,mode,qi,list,S,opts,revealed}},chooseOpt,chooseTap,pickTest,pickDaily,next}};
})();
