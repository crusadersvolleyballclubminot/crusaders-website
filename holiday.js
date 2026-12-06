/* Crusaders holiday mode: runs only in December (or with #holiday in the address for a preview).
   Snowfall, a greeting strip, and an opt-in holiday music button playing the club's licensed track. */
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

  /* ---------- holiday music (club-supplied track, plays only when tapped) ---------- */
  var tracks = ['audio/jingle-bells.mp3', 'audio/jingle-bells-2.mp3'], ti = 0;
  var audio = new Audio(tracks[0]);
  audio.preload = 'none'; audio.volume = 0.6;
  audio.addEventListener('ended', function () { ti = (ti + 1) % tracks.length; audio.src = tracks[ti]; audio.play(); });
  var btn = strip.querySelector('.xmas-btn');
  var setBtn = function (on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '\u266A Music on (tap to stop)' : '\u266A Holiday music';
  };
  window.HolidayMusic = { stop: function () { if (!audio.paused) { audio.pause(); setBtn(false); } } };
  btn.addEventListener('click', function () {
    if (audio.paused) {
      if (window.Snd) window.Snd.stopMusic();
      var pr = audio.play();
      if (pr && pr.then) pr.then(function () { setBtn(true); }, function () { btn.textContent = 'Tap again to play'; });
      else setBtn(true);
    } else { audio.pause(); setBtn(false); }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && !audio.paused) { audio.pause(); setBtn(false); }
  });
})();
