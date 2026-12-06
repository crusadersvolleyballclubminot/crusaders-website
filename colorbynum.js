/* Crusaders Color by Number: original volleyball pixel pictures, progress saved on this device */
(()=>{
const root=document.getElementById('cbn');if(!root)return;
const N=20, RED='#cd0b3f';
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const snd=n=>window.Snd&&Snd.play(n);
const uv=(x,y)=>[(x+.5)/N*2-1,(y+.5)/N*2-1];
function build(inside,colorAt,outline){ // returns N*N array of palette indices
  const g=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const [u,v]=uv(x,y);g.push(colorAt(u,v,x,y))}
  if(outline!=null&&inside){const ins=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&inside(...uv(x,y));
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(ins(x,y)&&(!ins(x-1,y)||!ins(x+1,y)||!ins(x,y-1)||!ins(x,y+1)))g[y*N+x]=outline}
  return g;
}
const PICS=[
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
PICS.forEach(p=>{p.grid=p.make();p.used=[...new Set(p.grid)].sort((a,b)=>a-b)});
const progKey=id=>'cvc-cbn-'+id;
function getProg(p){const s=store.get(progKey(p.id),'');const a=new Array(N*N).fill(false);for(let i=0;i<s.length&&i<N*N;i++)a[i]=s[i]==='1';return a}
function saveProg(p,a){store.set(progKey(p.id),a.map(b=>b?'1':'0').join(''))}
const pct=(p,a)=>Math.round(a.filter(Boolean).length/(N*N)*100);

const css=document.createElement('style');css.textContent=`
.cbn-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.cbn-pic{border:3px solid #000;border-radius:14px;padding:10px;background:#fff;cursor:pointer;text-align:center;font:400 16px Anton,Impact,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#000}
.cbn-pic:focus-visible{outline:3px solid ${RED};outline-offset:3px}
.cbn-pic canvas{width:100%;height:auto;image-rendering:pixelated;border-radius:8px;display:block;margin-bottom:8px;background:#eee}
.cbn-play{display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:18px;align-items:start}
@media(max-width:760px){.cbn-play{grid-template-columns:minmax(0,1fr)}}
.cbn-board{border:4px solid #000;border-radius:14px;overflow:hidden;background:#000;touch-action:none}
.cbn-board canvas{display:block;width:100%;height:auto;aspect-ratio:1/1;cursor:crosshair}
.cbn-pal{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}
.cbn-sw{width:64px;height:64px;border-radius:14px;border:3px solid #000;cursor:pointer;display:grid;place-items:center;font:400 24px Anton,Impact,sans-serif;color:#000;position:relative}
.cbn-sw span{background:#fff;border-radius:8px;padding:0 6px;line-height:1.3}
.cbn-sw.on{outline:4px solid ${RED};outline-offset:3px}
.cbn-sw.done span{background:#000;color:#fff}
.cbn-sw:focus-visible{outline:4px solid #000;outline-offset:3px}
.cbn-tools{display:flex;flex-wrap:wrap;gap:8px}
`;document.head.appendChild(css);

let view='gallery',cur=null,prog=null,sel=0,cv=null,ctx=null,painting=false,done=false,celebrate=0,raf=0,active=false;
const CS=28;
function gallery(){
  view='gallery';cur=null;
  root.innerHTML='<div class="cbn-gal">'+PICS.map((p,i)=>`<button class="cbn-pic" type="button" data-i="${i}"><canvas width="${N}" height="${N}" data-th="${i}"></canvas>${p.name}<br><span style="font-size:13px">${pct(p,getProg(p))}% done</span></button>`).join('')+'</div>';
  root.querySelectorAll('canvas[data-th]').forEach(c=>{const p=PICS[+c.dataset.th],a=getProg(p),x=c.getContext('2d');
    for(let i=0;i<N*N;i++){x.fillStyle=a[i]?p.pal[p.grid[i]-1]:((i%N+Math.floor(i/N))%2?'#e9e9e9':'#f6f6f6');x.fillRect(i%N,Math.floor(i/N),1,1)}});
}
function open(i){
  cur=PICS[i];prog=getProg(cur);done=prog.every(Boolean);sel=cur.used.find(n=>!isNumDone(n))||cur.used[0];view='play';
  root.innerHTML=`<div class="cbn-play"><div class="cbn-board"><canvas width="${N*CS}" height="${N*CS}" aria-label="Color by number picture. Pick a number, then tap or drag over the squares with that number."></canvas></div>
  <div><h3 style="font:400 30px BPimperial,Impact,sans-serif;margin:0 0 8px">${cur.name}</h3><p style="margin:0 0 10px">Pick a color, then tap or drag over every square with that number. Squares with the chosen number are highlighted.</p>
  <div class="cbn-pal">${cur.used.map(n=>`<button class="cbn-sw" type="button" data-n="${n}" style="background:${cur.pal[n-1]}" aria-label="Color ${n}"><span>${n}</span></button>`).join('')}</div>
  <p id="cbn-pct" style="font:400 20px Anton,Impact,sans-serif;letter-spacing:.04em"></p>
  <div class="cbn-tools"><button class="btn ghost" type="button" data-act="back">All pictures</button><button class="btn ghost" type="button" data-act="reset">Start over</button></div></div></div>`;
  cv=root.querySelector('canvas');ctx=cv.getContext('2d');
  const cell=e=>{const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);return x>=0&&y>=0&&x<N&&y<N?y*N+x:-1};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}painting=true;paint(cell(e))});
  cv.addEventListener('pointermove',e=>{if(painting)paint(cell(e))});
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
      ctx.fillStyle='#000';ctx.font=(n===sel?'bold ':'')+'13px Montserrat, system-ui, sans-serif';ctx.textAlign='center';ctx.fillText(n,x+S/2,y+S/2+5)}
    if(!done){ctx.strokeStyle='rgba(0,0,0,.12)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,S-1,S-1)}}
  if(done&&celebrate>0){const k=celebrate/150;conf.forEach(p=>{ctx.fillStyle=p.c;ctx.fillRect(p.x*N*S,((p.y+(1-k)*1.4)%1)*N*S,8*p.s,12*p.s)});
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,N*S/2-48,N*S,96);ctx.font='44px BPimperial, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#000';ctx.strokeText('MASTERPIECE!',N*S/2,N*S/2+14);ctx.fillStyle='#fff';ctx.fillText('MASTERPIECE!',N*S/2,N*S/2+14)}
}
function loop(){if(raf)return;const f=()=>{raf=0;if(!active||celebrate<=0){draw();return}celebrate--;draw();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!=null){snd('click');open(+b.dataset.i)}
  else if(b.dataset.n!=null){sel=+b.dataset.n;snd('click');palette();draw()}
  else if(b.dataset.act==='back'){snd('click');gallery()}
  else if(b.dataset.act==='reset'){if(b.dataset.sure){prog=new Array(N*N).fill(false);done=false;saveProg(cur,prog);sel=cur.used[0];delete b.dataset.sure;b.textContent='Start over';palette();draw()}else{b.dataset.sure='1';b.textContent='Tap again to erase'}}
});
window.ColorGame={show(){active=true;if(view==='play'&&celebrate>0)loop()},pause(){active=false},_s:()=>({view,cur:cur&&cur.id,sel,done,prog,pics:PICS.map(p=>({id:p.id,used:p.used,grid:p.grid}))})};
gallery();
})();
