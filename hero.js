/* Animated title background: polymer chains that join up as a neural network, with data moving along them. */
(function () {
  var c = document.getElementById('art'), btn = document.getElementById('motion');
  if (!c || !c.getContext) return;
  var g = c.getContext('2d'), W = 0, H = 0, narrow = false, clock = 0, last = 0, raf = 0, seen = true;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, paused = still, TAU = Math.PI * 2;

  function glowSprite(rgb) {
    var s = document.createElement('canvas'); s.width = s.height = 128;
    var x = s.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(' + rgb + ',.75)'); r.addColorStop(.25, 'rgba(' + rgb + ',.28)'); r.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = r; x.fillRect(0, 0, 128, 128); return s;
  }
  var PINK = glowSprite('255,93,143'), LILAC = glowSprite('190,168,250');
  function glow(s, x, y, r, a) { g.globalAlpha = a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
  function dot(x, y, r, col, a) { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }

  /* ---- Polymer chains that join up as a neural network ---- */
  // x, y (0-1 in the art area), depth (1 = front), pink?
  var N = [[.45,.25,1,1],[.52,.60,1,0],[.86,.63,1,1],[.80,.13,1,1],[.22,.46,.55,0],[.47,.87,1,1],[.72,.86,1,0],
    [.68,.40,.55,1],[.95,.36,1,0],[.30,-.06,1,0],[-.04,.33,1,0],[.02,.70,1,0],[.10,1.08,1,0],[1.08,.80,1,0],[.86,-.08,1,0],
    [1.08,.20,1,0],[.78,1.1,1,0],[-.02,.10,.55,0],[.06,.92,.55,0],[.62,-.08,.55,0],[1.08,.52,.55,0],[.90,.90,.55,0]];
  var E = [[9,0],[10,0],[0,3],[3,14],[0,1],[0,2],[11,1],[1,2],[2,8],[8,15],[1,5],[5,12],[2,6],[6,16],[2,13],
    [17,4],[4,18],[4,7],[7,19],[7,20],[7,21],[21,16]];
  var EP = E.map(function (e, i) { return { k: 1 + i % 2, a: .055 + (i * 37 % 10) / 200, p: i * 2.4, s: .20 + (i * 13 % 7) / 50, o: (i * .377) % 1 }; });
  function network(t) {
    var x0 = narrow ? -W * .1 : W * .40, w = narrow ? W * 1.15 : W * .62, y0 = narrow ? H * .47 : 0, h = narrow ? H * .52 : H, u = Math.min(w, h * 1.25);
    var P = N.map(function (n, i) {
      return [x0 + n[0] * w + Math.sin(t * .23 + i * 1.9) * u * .016, y0 + n[1] * h + Math.cos(t * .19 + i * 2.7) * u * .02];
    });
    function at(i, s) {
      var a = P[E[i][0]], b = P[E[i][1]], q = EP[i], dx = b[0] - a[0], dy = b[1] - a[1];
      var o = Math.sin(Math.PI * s) * (q.a * Math.sin(TAU * q.k * .75 * s + q.p + t * .22) +   .012 * Math.sin(TAU * 2 * s + q.p * 2 - t * .5));
      return [a[0] + dx * s - dy * o, a[1] + dy * s + dx * o];
    }
    [.55, 1].forEach(function (z) {
      E.forEach(function (e, i) {
        if ((N[e[0]][2] < 1 || N[e[1]][2] < 1 ? .55 : 1) !== z) return;
        g.beginPath(); for (var j = 0; j <= 48; j++) { var p = at(i, j / 48); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
        g.lineCap = 'round';
        if (z < 1) { [[11, .05], [7, .08], [3.5, .13]].forEach(function (l) { g.globalAlpha = l[1]; g.strokeStyle = '#b9a2f5'; g.lineWidth = l[0]; g.stroke(); }); }
        else {
          g.globalAlpha = .10; g.strokeStyle = '#b9a2f5'; g.lineWidth = 11; g.stroke();
          g.globalAlpha = .85; g.strokeStyle = '#a993ea'; g.lineWidth = 3.6; g.stroke();
          g.globalAlpha = 1; g.strokeStyle = '#49308a'; g.lineWidth = 1.5; g.stroke();
        }
        g.globalAlpha = 1;
        var s = (t * EP[i].s * .55 + EP[i].o) % 1, a = Math.min(1, Math.sin(Math.PI * s) * 2) * z;   // data moving along the chain
        for (var m = 0; m < 5; m++) { var v = s - m * .014; if (v < 0) break; var d = at(i, v); if (!m) glow(PINK, d[0], d[1], 16, a * .7); dot(d[0], d[1], 2.3 - m * .35, '#ffd3e0', a * (1 - m * .19)); }
      });
      N.forEach(function (n, i) {
        if (n[2] !== z) return; var b = .5 + .5 * Math.sin(t * .8 + i * 1.7), p = P[i], r = (n[3] ? 7 : 5.5) * (z < 1 ? .9 : 1);
        glow(n[3] ? PINK : LILAC, p[0], p[1], (n[3] ? 46 : 28) + b * 14, (z < 1 ? .45 : .7) + b * .25);
        dot(p[0], p[1], r, n[3] ? '#ff7ba4' : '#cfc0fa', z < 1 ? .55 : 1);
        if (z === 1) dot(p[0] - r * .28, p[1] - r * .28, r * .38, '#fff', .65);
      });
    });
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    network(clock + 20);
    g.globalCompositeOperation = 'destination-in';                       // keep the text side plain
    var m = narrow ? g.createLinearGradient(0, H * .50, 0, H * .66) : g.createLinearGradient(W * .45, 0, W * .68, 0);
    m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); g.fillStyle = m; g.fillRect(0, 0, W, H);
    var e = g.createLinearGradient(0, 0, 0, H), foot = narrow ? 150 : 90;   // and the menu and bottom line
    e.addColorStop(0, 'rgba(0,0,0,.12)'); e.addColorStop(60 / H, 'rgba(0,0,0,.12)'); e.addColorStop(130 / H, '#000');
    e.addColorStop(1 - (foot + 50) / H, '#000'); e.addColorStop(1 - foot / H, 'rgba(0,0,0,.12)'); e.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = e; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }
  function size() {
    var r = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; narrow = W < 900;
    c.width = Math.round(W * r); c.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); draw();
  }
  function tick(n) { raf = 0; clock += Math.min(.05, (n - last) / 1000); last = n; draw(); go(); }
  function go() { if (!raf && !paused && seen && !document.hidden) raf = requestAnimationFrame(tick); }
  function wake() { last = performance.now(); go(); }
  function label() { if (btn) btn.textContent = paused ? 'Play animation' : 'Pause animation'; }
  if (btn) { btn.hidden = false; btn.onclick = function () { paused = !paused; label(); wake(); }; }
  new ResizeObserver(size).observe(c);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; wake(); }).observe(c);
  document.addEventListener('visibilitychange', wake);
  label(); size(); wake();
})();
