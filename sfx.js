/* Crusaders Games sound: original chiptune music and sound effects, made live with the Web Audio API.
   No audio files are used. Settings are saved on the player's device. */
(()=>{
let ac=null, master=null, musicBus=null, sfxBus=null, noiseBuf=null;
const st=(()=>{try{return Object.assign({sfx:true,music:true},JSON.parse(localStorage.getItem('cvc-sound')||'{}'))}catch(e){return {sfx:true,music:true}}})();
const saveSt=()=>{try{localStorage.setItem('cvc-sound',JSON.stringify(st))}catch(e){}};
function ctx(){
  if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ac=new AC();
    master=ac.createGain();master.gain.value=0.9;master.connect(ac.destination);
    musicBus=ac.createGain();musicBus.gain.value=0.13;musicBus.connect(master);
    sfxBus=ac.createGain();sfxBus.gain.value=0.32;sfxBus.connect(master);
    noiseBuf=ac.createBuffer(1,ac.sampleRate*0.6,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state==='suspended')ac.resume();
  if(!samplesAsked){samplesAsked=true;loadSamples()}
  return ac;
}
/* ---- recorded sounds: real horse neighs (the synthesized version is the backup if they can't load) ---- */
const SAMPLES={neigh:['audio/neigh1.mp3','audio/neigh2.mp3'],roar:['audio/roar.mp3'],crowd:['audio/crowd1.mp3','audio/crowd2.mp3','audio/crowd3.mp3']},SBUF={};let samplesAsked=false,lastSample={};
function loadSamples(){for(const k in SAMPLES)SAMPLES[k].forEach(u=>{try{fetch(u).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).then(buf=>{(SBUF[k]||(SBUF[k]=[])).push(buf)}).catch(()=>{})}catch(e){}})}
function playSample(k,t){const L=SBUF[k];if(!L||!L.length)return false;let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===lastSample[k])i=(i+1)%L.length;lastSample[k]=i;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=L[i];s.playbackRate.value=0.95+Math.random()*0.1;g.gain.value=1.5;s.connect(g);g.connect(sfxBus);s.start(t);return true}
/* big celebration music (an orchestral fanfare): loaded only when needed, follows the Music on/off setting */
const LAZY={fanfare:'audio/fanfare.mp3',gallop:'audio/gallop.mp3'},lazyP={},playing={};let lazyWant=null;
function preload(k){if(!LAZY[k]||SBUF[k]||lazyP[k])return lazyP[k];if(!ctx())return null;lazyP[k]=fetch(LAZY[k]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).then(buf=>{SBUF[k]=[buf]}).catch(()=>{lazyP[k]=null});return lazyP[k]}
function stopSample(k){lazyWant=null;const p=playing[k];if(p){try{p.g.gain.setTargetAtTime(0.0001,ac.currentTime,0.15);p.s.stop(ac.currentTime+0.6)}catch(e){}playing[k]=null}}
function celebrate(k){if(!st.music||!LAZY[k])return;if(!ctx())return;lazyWant=k;const go=()=>{if(lazyWant!==k||!SBUF[k])return;stopSample(k);lazyWant=k;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=SBUF[k][0];g.gain.value=0.42;s.connect(g);g.connect(master);s.start(ac.currentTime+0.05);playing[k]={s,g};s.onended=()=>{if(playing[k]&&playing[k].s===s)playing[k]=null}};
  if(SBUF[k])go();else{const p=preload(k);if(p)p.then(go)}}
/* looping recordings whose volume and speed follow the game (the chariot's hooves and wheels) */
const loops={};
function loopSet(k,vol,rate){if(!ctx())return false;if(!SBUF[k]){preload(k);return false}let L=loops[k];
  if(!L){if(vol<=0.001)return true;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=SBUF[k][0];s.loop=true;s.loopStart=0.06;s.loopEnd=s.buffer.duration-0.06;g.gain.value=0.0001;s.connect(g);g.connect(sfxBus);s.start(ac.currentTime,0.06+Math.random()*10);L=loops[k]={s,g}}
  L.g.gain.setTargetAtTime(st.sfx?Math.max(0.0001,vol):0.0001,ac.currentTime,0.1);L.s.playbackRate.setTargetAtTime(rate||1,ac.currentTime,0.1);return true}
function loopStop(k){const L=loops[k];if(!L)return;try{L.g.gain.setTargetAtTime(0.0001,ac.currentTime,0.05);L.s.stop(ac.currentTime+0.3)}catch(e){}loops[k]=null}
const NOTE={C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2};
function hz(n){if(typeof n==='number')return n;const m=/^([A-G])(#|b)?(\d)$/.exec(n);if(!m)return 0;let s=NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]-4)*12;return 440*Math.pow(2,s/12)}
function tone(bus,type,f0,f1,t,dur,vol,attack){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(attack||0.006));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+0.02);
}
function noise(bus,t,dur,vol,freq,q){
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=freq||2000;f.Q.value=q||0.8;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(bus);s.start(t);s.stop(t+dur+0.02);
}
/* ---- sound effects ---- */
const FX={
  jump:t=>tone(sfxBus,'square',320,760,t,0.13,0.35),
  coin:t=>{tone(sfxBus,'square',hz('B5'),0,t,0.07,0.3);tone(sfxBus,'square',hz('E6'),0,t+0.07,0.18,0.3)},
  bump:t=>{tone(sfxBus,'triangle',220,140,t,0.12,0.6);noise(sfxBus,t,0.05,0.3,900)},
  stomp:t=>{noise(sfxBus,t,0.12,0.5,500);tone(sfxBus,'square',400,90,t,0.16,0.3)},
  hurt:t=>tone(sfxBus,'sawtooth',520,90,t,0.35,0.3),
  hit:t=>{noise(sfxBus,t,0.06,0.55,2500,1.2);tone(sfxBus,'triangle',180,90,t,0.1,0.6)},
  spike:t=>{noise(sfxBus,t,0.12,0.7,1800,0.9);tone(sfxBus,'square',300,70,t,0.16,0.35)},
  serve:t=>{noise(sfxBus,t,0.05,0.4,1400);tone(sfxBus,'triangle',260,180,t,0.09,0.5)},
  whistle:t=>{const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sine';o.frequency.value=2700;l.frequency.value=28;lg.gain.value=90;l.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.22,t+0.02);g.gain.setValueAtTime(0.22,t+0.28);g.gain.exponentialRampToValueAtTime(0.0001,t+0.36);o.connect(g);g.connect(sfxBus);o.start(t);l.start(t);o.stop(t+0.4);l.stop(t+0.4)},
  point:t=>['C5','E5','G5'].forEach((n,i)=>tone(sfxBus,'square',hz(n),0,t+i*0.07,0.12,0.25)),
  lose:t=>['G4','Eb4','C4'].forEach((n,i)=>tone(sfxBus,'square',hz(n),0,t+i*0.09,0.15,0.22)),
  win:t=>['C5','E5','G5','C6','G5','C6'].forEach((n,i)=>tone(sfxBus,'square',hz(n),0,t+i*0.09,i===5?0.4:0.12,0.25)),
  clear:t=>['G4','C5','E5','G5','E5','G5','C6'].forEach((n,i)=>tone(sfxBus,'square',hz(n),0,t+i*0.08,i===6?0.45:0.1,0.25)),
  gameover:t=>['E4','D#4','D4','C#4'].forEach((n,i)=>tone(sfxBus,'triangle',hz(n),0,t+i*0.18,i===3?0.5:0.17,0.4)),
  crash:t=>{noise(sfxBus,t,0.35,0.6,700,0.6);tone(sfxBus,'sawtooth',300,60,t,0.4,0.3)},
  boom:t=>{noise(sfxBus,t,0.4,0.7,300,0.7);tone(sfxBus,'sine',140,40,t,0.45,0.7)},
  check:t=>['E5','A5'].forEach((n,i)=>tone(sfxBus,'triangle',hz(n),0,t+i*0.08,0.14,0.45)),
  click:t=>tone(sfxBus,'square',1200,0,t,0.03,0.15),
  key:t=>tone(sfxBus,'triangle',900,700,t,0.04,0.35),
  correct:t=>{tone(sfxBus,'square',hz('E5'),0,t,0.09,0.25);tone(sfxBus,'square',hz('A5'),0,t+0.09,0.2,0.25)},
  wrong:t=>tone(sfxBus,'square',150,110,t,0.25,0.22),
  neigh:t=>{/* a horse whinny: a buzzy voice that jumps up, wobbles fast and slides down */
    const o2=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),am=ac.createOscillator(),ag=ac.createGain(),bp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),g=ac.createGain(),tr=ac.createGain(),k=0.92+Math.random()*0.16;
    o2.type='sawtooth';o2.frequency.setValueAtTime(330*k,t);o2.frequency.exponentialRampToValueAtTime(640*k,t+0.12);o2.frequency.setValueAtTime(640*k,t+0.3);o2.frequency.exponentialRampToValueAtTime(430*k,t+0.75);o2.frequency.exponentialRampToValueAtTime(230*k,t+1.15);
    v.frequency.setValueAtTime(14,t);v.frequency.linearRampToValueAtTime(24,t+1.1);vg.gain.setValueAtTime(14,t);vg.gain.linearRampToValueAtTime(60,t+1.1);v.connect(vg);vg.connect(o2.frequency);
    am.frequency.setValueAtTime(11,t);am.frequency.linearRampToValueAtTime(19,t+1.1);ag.gain.value=0.45;am.connect(ag);ag.connect(tr.gain);tr.gain.value=0.55;
    bp.type='bandpass';bp.frequency.value=1000;bp.Q.value=1.2;lp.type='lowpass';lp.frequency.value=2000;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.5,t+0.05);g.gain.setValueAtTime(0.5,t+0.8);g.gain.exponentialRampToValueAtTime(0.0001,t+1.2);
    o2.connect(bp);bp.connect(lp);lp.connect(tr);tr.connect(g);g.connect(sfxBus);[o2,v,am].forEach(x=>{x.start(t);x.stop(t+1.25)});
    noise(sfxBus,t+1.12,0.22,0.25,700,0.8)},
  roar:t=>{noise(sfxBus,t,1.2,0.6,260,0.6);tone(sfxBus,'sawtooth',120,55,t,1.2,0.3,0.15);tone(sfxBus,'sawtooth',181,70,t,1.1,0.18,0.15)},
  swish:t=>{const s2=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s2.buffer=noiseBuf;f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(3500,t);f.frequency.exponentialRampToValueAtTime(600,t+0.35);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.6,t+0.15);g.gain.exponentialRampToValueAtTime(0.0001,t+0.4);s2.connect(f);f.connect(g);g.connect(sfxBus);s2.start(t);s2.stop(t+0.42)},
  rumble:t=>{noise(sfxBus,t,0.9,0.7,140,0.7);tone(sfxBus,'sine',60,40,t,0.9,0.5,0.2)},
  grunt:t=>{tone(sfxBus,'sawtooth',120,80,t,0.28,0.35);tone(sfxBus,'square',95,70,t,0.25,0.15);noise(sfxBus,t,0.12,0.25,400)},
  squelch:t=>{tone(sfxBus,'sine',300,90,t,0.18,0.5);tone(sfxBus,'sine',500,140,t+0.08,0.14,0.35);noise(sfxBus,t,0.15,0.3,600,2)},
  fwoosh:t=>{noise(sfxBus,t,0.6,0.6,900,0.5);noise(sfxBus,t+0.05,0.5,0.4,2500,0.7)},
  clank:t=>{tone(sfxBus,'square',220,200,t,0.08,0.3);tone(sfxBus,'triangle',660,600,t,0.25,0.35);noise(sfxBus,t,0.06,0.4,3000,2)},
  squeak:t=>{for(let i=0;i<4;i++)tone(sfxBus,'sine',2400+Math.random()*900,3200,t+i*0.07,0.05,0.12)},
  twang:t=>{tone(sfxBus,'triangle',420,180,t,0.3,0.4);noise(sfxBus,t+0.05,0.25,0.25,4000,3)},
  hoof:t=>{noise(sfxBus,t,0.05,0.32,280,1.4);tone(sfxBus,'sine',105,55,t,0.06,0.38)},
  whip:t=>{noise(sfxBus,t,0.05,0.7,4200,2);noise(sfxBus,t+0.05,0.35,0.35,900,0.5);tone(sfxBus,'sawtooth',180,420,t+0.04,0.3,0.12)},
  whoosh:t=>{const s2=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s2.buffer=noiseBuf;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(3000,t+0.25);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.5,t+0.08);g.gain.exponentialRampToValueAtTime(0.0001,t+0.3);s2.connect(f);f.connect(g);g.connect(sfxBus);s2.start(t);s2.stop(t+0.32)},
  crowd:t=>{for(let i=0;i<4;i++){const s2=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s2.buffer=noiseBuf;s2.loop=true;f.type='bandpass';f.frequency.value=700+i*450;f.Q.value=0.7;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.35);g.gain.setValueAtTime(0.16,t+0.9);g.gain.exponentialRampToValueAtTime(0.0001,t+1.8);s2.connect(f);f.connect(g);g.connect(sfxBus);s2.start(t,Math.random()*0.5);s2.stop(t+1.85)}
    for(let i=0;i<5;i++)tone(sfxBus,'sine',1800+Math.random()*900,1500,t+0.2+Math.random()*0.8,0.18,0.05)}
};
function play(name){if(!st.sfx||!FX[name])return;if(!ctx())return;try{if(!playSample(name,ac.currentTime+0.005))FX[name](ac.currentTime+0.005)}catch(e){}}
/* ---- music: original loops (16th-note steps; '.' = rest, '-' = hold) ---- */
const TR={
  quest:{bpm:140,key:'C',minor:0,A:['C5 . E5 G5 . E5 C5 . D5 . F5 A5 . F5 D5 . E5 . G5 C6 . G5 E5 . F5 E5 D5 . C5 - . .','C3 . C3 . G2 . G2 . D3 . D3 . A2 . A2 . E3 . E3 . C3 . C3 . F2 . G2 . C3 . . .'],B:['A4 . C5 F5 . A5 . F5 G5 . B4 D5 . G5 . F5 E5 . G5 C6 . G5 E5 . F5 . D5 B4 C5 - . .','F2 . F2 . F2 . C3 . G2 . G2 . G2 . D3 . C3 . C3 . A2 . A2 . F2 . G2 . C3 . . .'],drum:'k.h.s.h.k.h.s.hk'},
  boss:{bpm:156,key:'A',minor:1,A:['A4 A4 . C5 . A4 E5 . D5 C5 . A4 . G4 A4 . A4 A4 . C5 . A4 F5 . E5 D5 . C5 . B4 C5 .','A2 . A2 A2 . A2 . . F2 . F2 F2 . F2 . . A2 . A2 A2 . A2 . . E2 . E2 E2 . G2 . .'],B:['E5 E5 . F5 . E5 D5 . C5 B4 . A4 . B4 C5 . D5 D5 . E5 . D5 C5 . B4 A4 . G#4 . A4 B4 .','D2 . D2 D2 . D2 . . F2 . F2 F2 . F2 . . E2 . E2 E2 . E2 . . E2 . E2 E2 . G#2 . .'],drum:'k.hsk.hsk.hsk.ss'},
  charge:{bpm:168,key:'A',minor:1,A:['E5 . E5 G5 . E5 D5 . C5 . D5 E5 . . B4 . C5 . C5 E5 . C5 B4 . A4 . B4 C5 . . E5 .','A2 A2 . A2 E3 . A2 . F2 F2 . F2 C3 . F2 . C3 C3 . C3 G3 . C3 . G2 G2 . G2 D3 . G2 .'],B:['A5 . G5 E5 . G5 A5 . C6 . B5 A5 . . G5 . E5 . D5 E5 . G5 E5 . D5 . C5 B4 . . E5 .','F2 F2 . F2 C3 . F2 . G2 G2 . G2 D3 . G2 . A2 A2 . A2 E3 . A2 . E2 E2 . E2 B2 . E2 .'],drum:'k.hkk.hsk.hkk.hs'},
  spike:{bpm:132,key:'G',minor:0,A:['G4 . B4 D5 . B4 G4 . A4 . C5 E5 . C5 A4 . B4 . D5 G5 . D5 B4 . C5 . B4 A4 G4 - . .','G2 . . G2 D3 . . . A2 . . A2 E3 . . . B2 . . B2 D3 . . . C3 . D3 . G2 . . .'],B:['E5 . G5 B5 . G5 E5 . C5 . E5 G5 . E5 C5 . D5 . F#5 A5 . F#5 D5 . G5 . F#5 E5 D5 - . .','E2 . . E2 B2 . . . C3 . . C3 G2 . . . D3 . . D3 A2 . . . G2 . D3 . G2 . . .'],drum:'k.h.s.hhk.h.s.h.'},
  beach:{bpm:112,key:'C',minor:0,A:['E5 . G5 . A5 . G5 E5 . D5 . C5 D5 . E5 . G5 . A5 . C6 A5 . G5 . E5 D5 C5 - . . .','C3 . . C3 . . G2 . A2 . . A2 . . E2 . F2 . . F2 . . C3 . G2 . . G2 . . G2 .'],B:['A5 . G5 . E5 . D5 C5 . D5 . E5 G5 . A5 . F5 . E5 . D5 . C5 D5 . E5 . G5 E5 D5 - .','A2 . . A2 . . E2 . F2 . . F2 . . C3 . D3 . . D3 . . A2 . G2 . . G2 . . G2 .'],drum:'k..hs.h.k.khs.h.'},
  sky:{bpm:144,key:'A',minor:1,A:['A4 . C5 E5 . A5 . G5 E5 . C5 . D5 E5 . . F5 . E5 D5 . C5 . D5 E5 . G5 . A5 - . .','A2 . A2 . E3 . A2 . C3 . C3 . G2 . C3 . F2 . F2 . C3 . F2 . G2 . G2 . E2 . E2 .'],B:['F5 . E5 C5 . A4 . C5 E5 . D5 . C5 B4 . . G4 . B4 D5 . G5 . F5 E5 . D5 . E5 - . .','F2 . F2 . C3 . F2 . D3 . D3 . A2 . D3 . G2 . G2 . D3 . G2 . E2 . E2 . B2 . E2 .'],drum:'k.h.s.hkk.h.s.hs'},
  fight:{bpm:150,key:'D',minor:1,A:['D5 . D5 F5 . D5 A5 . G5 F5 . D5 . C5 D5 . D5 . F5 A5 . C6 A5 . G5 . F5 E5 D5 - . .','D3 . D3 . D3 A2 . D3 . Bb2 . Bb2 Bb2 F2 . Bb2 . C3 . C3 C3 G2 . C3 . A2 . A2 E3 . A2 .'],B:['Bb4 . D5 F5 . D5 Bb5 . A5 G5 . F5 . E5 F5 . G5 . F5 E5 . D5 C5 . D5 . E5 F5 E5 - . .','Bb2 . Bb2 . Bb2 F2 . Bb2 . G2 . G2 G2 D3 . G2 . A2 . A2 A2 E3 . A2 . A2 . A2 C#3 . A2 .'],drum:'k.hsk.hsk.hskkhs'},
  maze:{bpm:132,key:'C',minor:0,A:['E5 . G5 E5 . C5 D5 . E5 . G5 A5 . G5 E5 . F5 . A5 F5 . D5 E5 . F5 . E5 D5 C5 - . .','C3 . G2 . C3 . G2 . C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 . G2 . D3 . G2 . G2 .'],B:['A5 . G5 E5 . C5 E5 . G5 . F5 E5 . D5 C5 . D5 . F5 A5 . G5 F5 . E5 . D5 C5 D5 - . .','A2 . E3 . A2 . E3 . F2 . C3 . F2 . C3 . D3 . A2 . G2 . D3 . G2 . G2 . G2 . . .'],drum:'k.h.skh.k.h.s.hh'},
  race:{bpm:160,key:'A',minor:1,A:['E5 . G5 A5 . G5 E5 . D5 E5 . G5 . A5 B5 . C6 . B5 A5 . G5 E5 . D5 . E5 G5 A5 - . .','A2 . A2 E3 A2 . A2 E3 F2 . F2 C3 F2 . F2 C3 C3 . C3 G3 C3 . C3 G3 G2 . G2 D3 E3 . E3 B2'],B:['C6 . B5 A5 . G5 E5 . G5 A5 . B5 . C6 D6 . E6 . D6 C6 . B5 G5 . A5 . G5 E5 D5 - . .','F2 . F2 C3 F2 . F2 C3 G2 . G2 D3 G2 . G2 D3 A2 . A2 E3 A2 . A2 E3 E2 . E2 B2 E2 . E2 B2'],drum:'k.hsk.hsk.hsk.hs'},
  lair:{bpm:104,key:'D',minor:1,A:['D5 . . F5 . . E5 . D5 . C5 . A4 . . . D5 . . F5 . . A5 . G5 . F5 . E5 . . .','D2 . . . D2 . . . Bb2 . . . Bb2 . . . G2 . . . G2 . . . A2 . . . A2 . . .'],B:['F5 . . A5 . . G5 . F5 . E5 . C5 . . . D5 . . F5 . . E5 . C#5 . E5 . D5 . . .','Bb2 . . . Bb2 . . . F2 . . . F2 . . . G2 . . . G2 . . . A2 . . . A2 . . .'],drum:'k...s...k.k.s..h'},
  dynasty:{bpm:120,key:'C',minor:0,A:['C5 - . G4 C5 . E5 . D5 - . C5 D5 . G5 . E5 - . C5 E5 . A5 . G5 . F5 E5 D5 - . .','C3 . C3 . C3 . G2 . G2 . G2 . G2 . A2 . A2 . A2 . E2 . F2 . F2 . G2 . G2 . G2 .'],B:['A4 - . C5 F5 . A5 . G5 - . E5 G5 . C6 . A5 - . F5 A5 . D6 . C6 . B5 A5 G5 - . .','F2 . F2 . F2 . C3 . C3 . C3 . G2 . F2 . F2 . F2 . D3 . G2 . G2 . G2 . G2 . . .'],drum:'k...s..kk...s...'}
};
let cur=null,timer=null,stepI=0,nextT=0,curName=null;
const parse=s=>s.trim().split(/\s+/);
/* song form: A A B A, then a second pass with a soft arpeggio added, so a loop lasts about 25-35 seconds instead of 3 */
const FORM=['A','A','B','A','A','A','B','A'],PC={C:0,'C#':1,Db:1,D:2,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,Bb:10,B:11};
let pulse=null;
function leadVoice(f,t,dur,vol){if(!pulse){const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)im[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*0.25);pulse=ac.createPeriodicWave(re,im)}
  const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();o.setPeriodicWave(pulse);o.frequency.setValueAtTime(f,t);lp.type='lowpass';lp.frequency.value=2600;
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.012);g.gain.setValueAtTime(vol*0.8,t+Math.min(dur*0.5,0.12));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(lp);lp.connect(g);g.connect(musicBus);o.start(t);o.stop(t+dur+0.02)}
function triad(root,cur){const sc=cur.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],key=PC[cur.key]||0,r=((root-key)%12+12)%12;let d=sc.indexOf(r);if(d<0)return [root,root+4,root+7];
  const up=i=>{const di=d+i;return root+((sc[di%7]+12*Math.floor(di/7))-sc[d])};return [root,up(2),up(4)]}
function schedule(){
  if(!cur)return;const spb=60/cur.bpm/4;
  while(nextT<ac.currentTime+0.12){
    const i=stepI,sec=Math.floor(i/32)%FORM.length,j=i%32,part=cur[FORM[sec]],L=part[0],B=part[1],D=cur.drum,pass2=sec>=4;
    const ln=L[j];if(ln&&ln!=='.'&&ln!=='-'){let len=1;while(j+len<32&&L[j+len]==='-'&&len<8)len++;leadVoice(hz(ln),nextT,spb*len*0.92,0.42)}
    const bn=B[j];if(bn&&bn!=='.'&&bn!=='-'){tone(musicBus,'triangle',hz(bn),0,nextT,spb*1.8,0.85);cur.root=hz(bn)}
    if(pass2&&cur.root){const midi=Math.round(12*Math.log2(cur.root/440)+69),tri=triad(midi,cur),n=[0,1,2,1][j%4],m=tri[n]+24;tone(musicBus,'triangle',440*Math.pow(2,(m-69)/12),0,nextT,spb*0.9,0.16)}
    const fill=(sec===3||sec===7)&&j>=28,dn=fill?'s':D[j%D.length];
    if(dn==='k')tone(musicBus,'sine',150,45,nextT,0.12,0.9);else if(dn==='s')noise(musicBus,nextT,0.09,fill?0.38:0.5,1800);else if(dn==='h')noise(musicBus,nextT,0.03,0.22,7000,1.5);
    nextT+=spb;stepI++;
  }
}
/* recorded music loops for some games; the chiptune version plays until the recording has loaded */
const REC={race:['audio/m_race.mp3',28],fight:['audio/m_fight.mp3',21.3333],quest:['audio/m_quest.mp3',28]},recBuf={},recP={};let recNow=null;
function recStop(){if(!recNow)return;const r=recNow;recNow=null;try{r.g.gain.setTargetAtTime(0.0001,ac.currentTime,0.12);r.s.stop(ac.currentTime+0.7)}catch(e){}}
function recStart(name){if(!recBuf[name]||!st.music)return;recStop();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=recBuf[name];s.loop=true;s.loopStart=0.5;s.loopEnd=0.5+REC[name][1];
  g.gain.setValueAtTime(0.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.5,ac.currentTime+0.6);s.connect(g);g.connect(master);s.start(ac.currentTime+0.02,0.5);recNow={s,g,name}}
function recLoad(name){if(recBuf[name]||recP[name])return;recP[name]=fetch(REC[name][0]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).then(buf=>{recBuf[name]=buf;
  if(curName===name&&st.music){if(timer){clearInterval(timer);timer=null}cur=null;recStart(name)}}).catch(()=>{recP[name]=null})}
function music(name){
  for(const k in playing)if(playing[k])stopSample(k);lazyWant=null;
  if(name&&name===curName&&recNow&&recNow.name===name)return;
  if(name===curName&&timer)return;
  recStop();
  if(name&&REC[name]&&st.music&&ctx()){if(timer){clearInterval(timer);timer=null}cur=null;curName=name;if(window.HolidayMusic)window.HolidayMusic.stop();if(recBuf[name]){recStart(name);return}recLoad(name)}
  if(timer){clearInterval(timer);timer=null}cur=null;curName=name||null;
  if(!name||!st.music||!TR[name])return;if(!ctx())return;
  if(window.HolidayMusic)window.HolidayMusic.stop();
  const t=TR[name];cur={bpm:t.bpm,key:t.key,minor:t.minor,A:[parse(t.A[0]),parse(t.A[1])],B:[parse(t.B[0]),parse(t.B[1])],drum:t.drum,root:0};stepI=0;nextT=ac.currentTime+0.06;schedule();timer=setInterval(schedule,25);
}
function stopMusic(){const n=curName;music(null);return n}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){const n=curName;music(null);curName=null;Snd._resume=n}});
/* ---- toggle buttons ---- */
function renderBtns(){document.querySelectorAll('[data-snd]').forEach(b=>{const k=b.dataset.snd;b.textContent=(k==='sfx'?'Sound effects: ':'Music: ')+(st[k]?'on':'off');b.setAttribute('aria-pressed',st[k]?'true':'false')})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(!b)return;const k=b.dataset.snd;st[k]=!st[k];saveSt();renderBtns();
  if(k==='music'){if(!st.music){const n=curName;music(null);curName=n}else if(curName){const n=curName;curName=null;music(n)}}
  if(k==='sfx'&&st.sfx)play('click')});
/* a steady, adjustable rumble (wheels on the road) */
let humS=null,humF=null,humG=null;
function hum(v,f){if(!ac&&!v)return;if(!ctx())return;if(!humS){humS=ac.createBufferSource();humS.buffer=noiseBuf;humS.loop=true;humF=ac.createBiquadFilter();humF.type='lowpass';humF.Q.value=2;humG=ac.createGain();humG.gain.value=0;humS.connect(humF);humF.connect(humG);humG.connect(sfxBus);humS.start()}
  const vol=st.sfx?Math.max(0,v):0;humG.gain.setTargetAtTime(vol,ac.currentTime,0.08);humF.frequency.setTargetAtTime(f||300,ac.currentTime,0.08)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k in playing)if(playing[k])stopSample(k);for(const k in loops)loopStop(k)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&humG)humG.gain.setTargetAtTime(0,ac.currentTime,0.02)});
const Snd={play,music,stopMusic,hum,celebrate,preload,stopSample,loopSet,loopStop,get on(){return st},_resume:null};
window.Snd=Snd;
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',renderBtns):renderBtns();
})();
