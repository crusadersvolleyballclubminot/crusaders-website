/* Crusaders Color by Number: original volleyball pixel pictures, progress saved on this device */
(()=>{
const root=document.getElementById('cbn');if(!root)return;
let N=20; const RED='#cd0b3f';
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
function build(inside,colorAt,outline,n){ // returns n*n array of palette indices
  n=n||20;const uv=(x,y)=>[(x+.5)/n*2-1,(y+.5)/n*2-1];
  const g=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const [u,v]=uv(x,y);g.push(colorAt(u,v,x,y))}
  if(outline!=null&&inside){const ins=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&inside(...uv(x,y));
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(ins(x,y)&&(!ins(x-1,y)||!ins(x+1,y)||!ins(x,y-1)||!ins(x,y+1)))g[y*n+x]=outline}
  return g;
}
const PICS=[
 {id:'logo',name:'Crusaders Logo',n:40,pal:['#cd0b3f','#6e0620','#ffffff','#b2b8c0','#141416'],make(){return [...'1111111111111111111111111114111111111111111111111111444444411111111441111115111111111111114224425555441111145411111511111111111145433411112555241114251111221111111111145334111111115555241122411122111111111145431111111111125525242451115111111111114544111111111111125442525411511111111114432411121111111221124334241251111111112434211111552111244211111442152111111111444111111112221143252111112515111111111115111121211111112422211111224511111111111421125222522111244511111112551111111111114222415545221244552111111152111111111111145411522512224255442111115111111111111112411445242151255211221111511111111111114431452443522525542222111251111111111111441252224345123434345225555111111111111424111243434522333444422554221111111111144111244543355233335544555244111111111145444255553335553334454454424411111111114433455555444555443455434345211111111111233545555523455554245543245511111111111124342555523355554524555425541111111111111425255553345554234245555521111111111111111145554334555443342455554111111111111111114554333555424344124554111111111111111111455333455221131111245111111111111111111114543345542114111114211111111111111111111145433254111111111241111111111111111111111454325411111112541111111111111111115555555555555555555555555555551111111112433433434343343343344344334335111111111544544343444454434344325343445511111111153254434344345343443432534444521111111115355334443433433444343423344342111111112235534444355343343434454432532211111111243243443432434434344342443243511111111122442442444442424244544242424451111111111222222522422242242422522222221111111111111111124444445444444421111111111111'].map(Number)}},
 {id:'santa',name:'Crusaders Santa',n:24,pal:['#1f4d3a','#cd0b3f','#ffffff','#f2c6a0','#f28fa0','#111111'],make(){
   const hat=(u,v)=>v<-0.3&&v>-0.92&&u>-0.62+(v+0.3)*-1.6*-1*0+((-0.3-v)/0.62)*1.0-0.0&&u<0.62-((-0.3-v)/0.62)*0.1;
   const pom=(u,v)=>(u-0.6)*(u-0.6)+(v+0.84)*(v+0.84)<0.15*0.15, brim=(u,v)=>v>-0.44&&v<-0.26&&Math.abs(u)<0.66;
   const face=(u,v)=>u*u/0.17+(v+0.1)*(v+0.1)/0.045<1;
   const beard=(u,v)=>u*u/0.33+(v-0.22)*(v-0.22)/0.2<1&&v>-0.08;
   const ball=(u,v)=>(u-0.6)*(u-0.6)+(v-0.66)*(v-0.66)<0.27*0.27;
   const body=(u,v)=>v>0.38&&Math.abs(u)<0.55+(v-0.38)*0.5;
   return build(null,(u,v,x,y)=>{
     if(ball(u,v)){const d=Math.hypot(u-0.6,v-0.66);if(d>0.21)return 6;return Math.abs(v-0.66+0.2*(u-0.6))<0.06?2:3}
     if(pom(u,v)||brim(u,v))return 3;
     if(face(u,v)){if((Math.abs(u+0.17)<0.06||Math.abs(u-0.17)<0.06)&&Math.abs(v+0.15)<0.05)return 6;if(Math.abs(Math.abs(u)-0.3)<0.07&&Math.abs(v+0.03)<0.06)return 5;return 4}
     if(beard(u,v))return 3;
     if(hat(u,v))return 2;
     if(body(u,v)){if(Math.abs(Math.abs(u)-(0.55+(v-0.38)*0.5))<0.1)return 6;if(Math.abs(u)<0.1&&v<0.62)return 3;return 2}
     if(((x*7+y*13)%17===0)&&v<0.3)return 3;return 1},null,24)}},
 {id:'ball',name:'Volleyball',pal:['#7ec8f0','#ffffff',RED,'#111111'],make(){const inside=(u,v)=>u*u+v*v<0.82*0.82;
   return build(inside,(u,v)=>{if(!inside(u,v))return 1;if(Math.abs(v+0.28*u*u-0.05)<0.1)return 3;if(Math.abs(v-0.5+0.25*u*u)<0.09)return 3;if(Math.abs(u+0.1+0.35*v*v-0.25)<0.09&&v<0)return 3;return 2},4)}},
 {id:'shield',name:'Crusader Shield',pal:['#3c4654','#ffffff',RED,'#111111'],make(){const inside=(u,v)=>v>-0.78&&(v<0.1?Math.abs(u)<0.7:Math.abs(u)<0.7*(0.88-v)/0.78);
   return build(inside,(u,v)=>{if(!inside(u,v))return 1;if(Math.abs(u)<0.15||Math.abs(v+0.28)<0.15)return 3;return 2},4)}},
 {id:'helmet',name:'Knight Helmet',pal:['#f3d9a8','#c9d0d6','#8c969f',RED,'#111111'],make(){
   const inside=(u,v)=>(v>-0.2&&v<0.78&&Math.abs(u)<0.55)||(v<=-0.2&&u*u+(v+0.2)*(v+0.2)<0.55*0.55);
   const plume=(u,v)=>((u-0.05)*(u-0.05)/0.09+(v+0.8)*(v+0.8)/0.03<1)||((u-0.45)*(u-0.45)/0.05+(v+0.62)*(v+0.62)/0.04<1);
   return build(inside,(u,v)=>{if(plume(u,v)&&!inside(u,v))return 4;if(!inside(u,v))return 1;if(v>-0.08&&v<0.1&&Math.abs(u)<0.42)return 5;
     if(v>0.3&&v<0.42&&(Math.abs(u+0.25)<0.06||Math.abs(u)<0.06||Math.abs(u-0.25)<0.06))return 5;return u>0.22?3:2},5)}},
 {id:'trophy',name:'Championship Trophy',pal:['#1b2340','#f2c230','#ffe58a','#7a4a22','#111111'],make(){
   const cup=(u,v)=>v>-0.72&&v<0.12&&Math.abs(u)<0.55*(1-(v+0.72)*0.5);
   const handle=(u,v)=>Math.abs(Math.hypot(Math.abs(u)-0.58,v+0.42)-0.2)<0.07&&Math.abs(u)>0.5;
   const stem=(u,v)=>Math.abs(u)<0.1&&v>=0.1&&v<0.48;const base=(u,v)=>Math.abs(u)<0.45&&v>=0.46&&v<0.74;
   const inside=(u,v)=>cup(u,v)||stem(u,v)||base(u,v);
   return build(inside,(u,v)=>{if(base(u,v))return 4;if(cup(u,v))return u<-0.18&&v<-0.15?3:2;if(stem(u,v)||handle(u,v))return 2;return 1},5)}},
 {id:'jersey',name:'Crusaders #1 Jersey',pal:['#e6e6e6',RED,'#ffffff','#111111'],make(){
   const body=(u,v)=>Math.abs(u)<0.52&&v>-0.55&&v<0.86, sleeve=(u,v)=>Math.abs(u)<0.88&&v>-0.6&&v<-0.12&&Math.abs(u)>=0.52;
   const neck=(u,v)=>u*u+(v+0.62)*(v+0.62)<0.22*0.22;const inside=(u,v)=>(body(u,v)||sleeve(u,v))&&!neck(u,v);
   return build(inside,(u,v)=>{if(!inside(u,v))return 1;if(Math.abs(u)>0.74)return 4;
     if((Math.abs(u-0.02)<0.1&&v>-0.2&&v<0.52)||(v>0.42&&v<0.54&&Math.abs(u)<0.22)||(v>-0.22&&v<-0.08&&u>-0.22&&u<0.05&&(u+v)>-0.32))return 3;return 2},4)}},
 {id:'heart',name:'Volleyball Love',pal:['#ffd6e0',RED,'#7a0a26','#ffffff'],make(){
   const inside=(u,v)=>{const x=u*1.25,y=-v*1.25+0.25;return Math.pow(x*x+y*y-1,3)-x*x*y*y*y<0};
   return build(inside,(u,v)=>{if(!inside(u,v))return 1;if((u+0.35)*(u+0.35)+(v+0.25)*(v+0.25)<0.022)return 4;return 2},3)}},
 {id:'castle',name:'Minot Sunset Castle',pal:['#3a1446','#cd0b3f','#ef7b45','#ffd23f','#111111','#ffffff'],make(){
   return build(null,(u,v,x,y)=>{if(v>0.62)return 6;
     const wall=Math.abs(u+0.05)<0.48&&v>0.12, crenel=v>0.02&&v<=0.12&&Math.abs(u+0.05)<0.48&&x%2===0;
     const tower=Math.abs(u+0.45)<0.14&&v>-0.32, tcren=v>-0.42&&v<=-0.32&&Math.abs(u+0.45)<0.14&&x%2===1;
     const pole=Math.abs(u+0.45)<0.05&&v>-0.7&&v<=-0.42, flag=v>-0.7&&v<-0.56&&u>-0.42&&u<-0.2;
     if(flag)return 2;if(wall||crenel||tower||tcren||pole)return 5;
     if((u-0.45)*(u-0.45)+(v-0.2)*(v-0.2)<0.3*0.3)return 4;
     return v<-0.4?1:v<-0.02?2:3})}},
 {id:'net',name:'Game Point',pal:['#7ec8f0','#ffffff','#9aa3ad',RED,'#c98b4a','#111111'],make(){
   return build(null,(u,v,x,y)=>{if(v>0.72)return 5;if(x===1||x===18)return v>-0.35?3:1;
     const bx=0.35,by=-0.55,rr=Math.hypot(u-bx,v-by);if(rr<0.28){if(rr>0.21)return 6;return Math.abs(v-by+0.15*(u-bx))<0.06?4:2}
     if(v>-0.32&&v<-0.2&&x>1&&x<18)return 2;if(v>=-0.2&&v<0.38&&x>1&&x<18)return(x%3===0||y%3===0)?2:6;return 1})}}
];
PICS.forEach(p=>{p.n=p.n||20;p.grid=p.make();p.used=[...new Set(p.grid)].sort((a,b)=>a-b)});
const progKey=id=>'cvc-cbn-'+id;
function getProg(p){const s=store.get(progKey(p.id),''),T=p.n*p.n;const a=new Array(T).fill(false);for(let i=0;i<s.length&&i<T;i++)a[i]=s[i]==='1';return a}
function saveProg(p,a){store.set(progKey(p.id),a.map(b=>b?'1':'0').join(''))}
const pct=(p,a)=>Math.round(a.filter(Boolean).length/(p.n*p.n)*100);

const css=document.createElement('style');css.textContent=`
.cbn-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.cbn-pic{border:3px solid #000;border-radius:14px;padding:10px;background:#fff;cursor:pointer;text-align:center;font:400 16px Anton,Impact,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#000}
.cbn-pic:focus-visible{outline:3px solid ${RED};outline-offset:3px}
.cbn-pic canvas{width:100%;height:auto;image-rendering:pixelated;border-radius:8px;display:block;margin-bottom:8px;background:#eee}
.cbn-play{display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:18px;align-items:start}
@media(max-width:760px){.cbn-play{grid-template-columns:minmax(0,1fr)}}
.cbn-board{border:4px solid #000;border-radius:14px;overflow:hidden;background:#000;touch-action:none}
.cbn-board canvas{display:block;width:100%;height:auto;aspect-ratio:1/1;cursor:crosshair}
.cbn-board.zoom{overflow:auto;max-height:78vh;touch-action:pan-x pan-y}
.cbn-board.zoom canvas{width:220%;max-width:none;touch-action:pan-x pan-y}
.cbn-pal{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}
.cbn-sw{width:64px;height:64px;border-radius:14px;border:3px solid #000;cursor:pointer;display:grid;place-items:center;font:400 24px Anton,Impact,sans-serif;color:#000;position:relative}
.cbn-sw span{background:#fff;border-radius:8px;padding:0 6px;line-height:1.3}
.cbn-sw.on{outline:4px solid ${RED};outline-offset:3px}
.cbn-sw.done span{background:#000;color:#fff}
.cbn-sw:focus-visible{outline:4px solid #000;outline-offset:3px}
.cbn-tools{display:flex;flex-wrap:wrap;gap:8px}
`;document.head.appendChild(css);

let view='gallery',cur=null,prog=null,sel=0,cv=null,ctx=null,painting=false,done=false,celebrate=0,raf=0,active=false;
let CS=28,zoom=false;
function gallery(){
  view='gallery';cur=null;
  root.innerHTML='<div class="cbn-gal">'+PICS.map((p,i)=>`<button class="cbn-pic" type="button" data-i="${i}"><canvas width="${p.n}" height="${p.n}" data-th="${i}"></canvas>${p.name}<br><span style="font-size:13px">${pct(p,getProg(p))}% done</span></button>`).join('')+'</div>';
  root.querySelectorAll('canvas[data-th]').forEach(c=>{const p=PICS[+c.dataset.th],a=getProg(p),x=c.getContext('2d'),n=p.n;
    for(let i=0;i<n*n;i++){x.fillStyle=a[i]?p.pal[p.grid[i]-1]:((i%n+Math.floor(i/n))%2?'#e9e9e9':'#f6f6f6');x.fillRect(i%n,Math.floor(i/n),1,1)}});
}
function open(i){
  cur=PICS[i];N=cur.n;CS=Math.max(18,Math.round(560/N));zoom=false;prog=getProg(cur);done=prog.every(Boolean);sel=cur.used.find(n=>!isNumDone(n))||cur.used[0];view='play';
  root.innerHTML=`<div class="cbn-play"><div class="cbn-board"><canvas width="${N*CS}" height="${N*CS}" aria-label="Color by number picture. Pick a number, then tap or drag over the squares with that number."></canvas></div>
  <div><h3 style="font:400 30px BPimperial,Impact,sans-serif;margin:0 0 8px">${cur.name}</h3><p style="margin:0 0 10px">Pick a color, then tap or drag over every square with that number. Squares with the chosen number are highlighted.</p>
  <div class="cbn-pal">${cur.used.map(n=>`<button class="cbn-sw" type="button" data-n="${n}" style="background:${cur.pal[n-1]}" aria-label="Color ${n}"><span>${n}</span></button>`).join('')}</div>
  <p id="cbn-pct" style="font:400 20px Anton,Impact,sans-serif;letter-spacing:.04em"></p>
  <div class="cbn-tools">${N>24?'<button class="btn ghost" type="button" data-act="zoom">Zoom in</button>':''}<button class="btn ghost" type="button" data-act="back">All pictures</button><button class="btn ghost" type="button" data-act="reset">Start over</button></div></div></div>`;
  cv=root.querySelector('canvas');ctx=cv.getContext('2d');
  const cell=e=>{const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);return x>=0&&y>=0&&x<N&&y<N?y*N+x:-1};
  cv.addEventListener('pointerdown',e=>{if(zoom&&e.pointerType!=='mouse'){paint(cell(e));return}e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}painting=true;paint(cell(e))});
  cv.addEventListener('pointermove',e=>{if(painting&&(!zoom||e.pointerType==='mouse'))paint(cell(e))});
  ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{if(painting){painting=false;saveProg(cur,prog)}}));
  palette();draw();
}
function isNumDone(n){return cur.grid.every((g,i)=>g!==n||prog[i])}
function palette(){root.querySelectorAll('.cbn-sw').forEach(b=>{const n=+b.dataset.n;b.classList.toggle('on',n===sel);b.classList.toggle('done',isNumDone(n))});
  const el=root.querySelector('#cbn-pct');if(el)el.textContent=done?'Finished! 100%':pct(cur,prog)+'% colored'}
function paint(i){
  if(i<0||done||prog[i])return;
  if(cur.grid[i]!==sel)return;
  prog[i]=true;snd('key');
  if(isNumDone(sel)){snd('correct');const next=cur.used.find(n=>!isNumDone(n));if(next)sel=next}
  if(prog.every(Boolean)){done=true;celebrate=150;saveProg(cur,prog);snd('win');loop()}
  palette();draw();
}
const conf=[...Array(60)].map(()=>({x:Math.random(),y:Math.random(),s:.4+Math.random()*.8,c:[RED,'#fff','#000','#f2c230'][Math.floor(Math.random()*4)]}));
function draw(){
  if(!ctx||!cur)return;const S=CS;
  for(let i=0;i<N*N;i++){const x=(i%N)*S,y=Math.floor(i/N)*S,n=cur.grid[i];
    if(prog[i]){ctx.fillStyle=cur.pal[n-1];ctx.fillRect(x,y,S,S)}
    else{ctx.fillStyle=n===sel?'#ffe9a8':((i%N+Math.floor(i/N))%2?'#efefef':'#f8f8f8');ctx.fillRect(x,y,S,S);
      ctx.fillStyle='#000';ctx.font=(n===sel?'bold ':'')+Math.round(S*0.46)+'px Montserrat, system-ui, sans-serif';ctx.textAlign='center';ctx.fillText(n,x+S/2,y+S/2+S*0.17)}
    if(!done){ctx.strokeStyle='rgba(0,0,0,.12)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,S-1,S-1)}}
  if(done&&celebrate>0){const k=celebrate/150;conf.forEach(p=>{ctx.fillStyle=p.c;ctx.fillRect(p.x*N*S,((p.y+(1-k)*1.4)%1)*N*S,8*p.s,12*p.s)});
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,N*S/2-48,N*S,96);ctx.font='44px BPimperial, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#000';ctx.strokeText('MASTERPIECE!',N*S/2,N*S/2+14);ctx.fillStyle='#fff';ctx.fillText('MASTERPIECE!',N*S/2,N*S/2+14)}
}
function loop(){if(raf)return;const f=()=>{raf=0;if(!active||celebrate<=0){draw();return}celebrate--;draw();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!=null){snd('click');open(+b.dataset.i)}
  else if(b.dataset.n!=null){sel=+b.dataset.n;snd('click');palette();draw()}
  else if(b.dataset.act==='back'){snd('click');gallery()}
  else if(b.dataset.act==='zoom'){zoom=!zoom;const bd=root.querySelector('.cbn-board');bd.classList.toggle('zoom',zoom);b.textContent=zoom?'Zoom out':'Zoom in';saveProg(cur,prog)}
  else if(b.dataset.act==='reset'){if(b.dataset.sure){prog=new Array(N*N).fill(false);done=false;saveProg(cur,prog);sel=cur.used[0];delete b.dataset.sure;b.textContent='Start over';palette();draw()}else{b.dataset.sure='1';b.textContent='Tap again to erase'}}
});
window.ColorGame={show(){active=true;if(view==='play'&&celebrate>0)loop()},pause(){active=false},_s:()=>({view,cur:cur&&cur.id,sel,done,prog,pics:PICS.map(p=>({id:p.id,used:p.used,grid:p.grid}))})};
gallery();
})();
