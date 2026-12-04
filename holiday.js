/* Crusaders holiday mode: runs only in December (or with #holiday in the address for a preview).
   Snowfall, a greeting strip, and an opt-in Jingle Bells chime player built with Web Audio
   (the 1857 melody is public domain; the sound is generated here, no recording is used). */
(function () {
  var now = new Date();
  var preview = /holiday/.test(location.search + location.hash);
  if (now.getMonth() !== 11 && !preview) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.xmas-strip{background:repeating-linear-gradient(135deg,#cd0b3f 0 14px,#fff 14px 28px);padding:4px 0}' +
    '.xmas-strip .inner{background:#000;color:#fff;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;padding:8px 16px;font:400 16px Anton,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:center}' +
    '.xmas-btn{font:400 15px Anton,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;background:#cd0b3f;color:#fff;border:2px solid #fff;border-radius:999px;padding:0 16px;min-height:40px;cursor:pointer}' +
    '.xmas-btn[aria-pressed="true"]{background:#fff;color:#000}' +
    '.xmas-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '#xmas-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}';
  document.head.appendChild(css);

  /* ---------- greeting strip with music button ---------- */
  var strip = document.createElement('div');
  strip.className = 'xmas-strip';
  strip.innerHTML = '<div class="inner"><span>Merry Christmas from the Crusaders!</span>' +
    '<button class="xmas-btn" type="button" aria-pressed="false">♪ Holiday music</button></div>';
  var nav = document.querySelector('nav');
  if (nav && nav.parentNode) nav.parentNode.insertBefore(strip, nav.nextSibling);
  else document.body.insertBefore(strip, document.body.firstChild);

  /* ---------- snow ---------- */
  if (!reduce) {
    var cv = document.createElement('canvas');
    cv.id = 'xmas-snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), flakes = [], W = 0, H = 0, dpr = 1, raf = 0, last = 0;
    var resize = function () {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    var count = Math.min(90, Math.round(W * H / 16000));
    for (var i = 0; i < count; i++) {
      flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 3, s: 0.4 + Math.random() * 1.1, w: Math.random() * Math.PI * 2 });
    }
    var tick = function (t) {
      var dt = Math.min(3, (t - last) / 16.67 || 1); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 3;
      for (var k = 0; k < flakes.length; k++) {
        var f = flakes[k];
        f.y += f.s * dt; f.w += 0.02 * dt; f.x += Math.sin(f.w) * 0.4 * dt;
        if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
  }

  /* ---------- Jingle Bells chimes ---------- */
  var N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, C4: 261.63, G3: 196.0, F3: 174.61 };
  var tune = [
    ['E',1],['E',1],['E',2], ['E',1],['E',1],['E',2], ['E',1],['G',1],['C',1.5],['D',.5], ['E',4],
    ['F',1],['F',1],['F',1.5],['F',.5], ['F',1],['E',1],['E',1],['E',.5],['E',.5], ['E',1],['D',1],['D',1],['E',1], ['D',2],['G',2],
    ['E',1],['E',1],['E',2], ['E',1],['E',1],['E',2], ['E',1],['G',1],['C',1.5],['D',.5], ['E',4],
    ['F',1],['F',1],['F',1.5],['F',.5], ['F',1],['E',1],['E',1],['E',.5],['E',.5], ['G',1],['G',1],['F',1],['D',1], ['C',4]
  ];
  var bass = ['C4','C4','C4','C4','F3','C4','G3','G3','C4','C4','C4','C4','F3','C4','G3','C4'];
  var beat = 60 / 150, actx = null, master = null, playing = false, timer = 0;
  var bell = function (freq, at, dur, vol) {
    [1, 2.01, 3.03].forEach(function (m, idx) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      var v = vol * [1, .35, .12][idx];
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.35, dur * 1.6));
      o.connect(g); g.connect(master); o.start(at); o.stop(at + Math.max(0.4, dur * 1.7));
    });
  };
  var playLoop = function () {
    if (!playing) return;
    var t = actx.currentTime + 0.08, start = t;
    tune.forEach(function (n) { bell(N[n[0]], t, n[1] * beat, 0.22); t += n[1] * beat; });
    bass.forEach(function (b, i) { bell(N[b], start + i * 4 * beat, 2 * beat, 0.12); });
    timer = setTimeout(playLoop, (t - actx.currentTime) * 1000 + 600);
  };
  var btn = strip.querySelector('.xmas-btn');
  btn.addEventListener('click', function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { btn.textContent = 'Music not supported'; return; }
    if (!actx) { actx = new AC(); master = actx.createGain(); master.gain.value = 0.5; master.connect(actx.destination); }
    playing = !playing;
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.textContent = playing ? '♪ Music on (tap to stop)' : '♪ Holiday music';
    if (playing) { if (actx.state === 'suspended') actx.resume(); playLoop(); }
    else { clearTimeout(timer); master.gain.setTargetAtTime(0, actx.currentTime, 0.05);
      setTimeout(function () { if (!playing) { master.disconnect(); master = actx.createGain(); master.gain.value = 0.5; master.connect(actx.destination); } }, 300); }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && playing) btn.click();
  });
})();
