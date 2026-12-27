/* The home page scene: light → quantum dot → electron → nitrogenase → NH3 and H2.
   A schematic of light-driven nitrogen fixation. Eight electrons reduce one N2
   to two NH3, with one H2 released when N2 binds after the fourth electron.
   Before N2 binds, stored electrons can also leave as H2 (two at a time), so
   much of the light ends up as hydrogen. The losses follow a fixed, illustrative
   script (LOSSES), not measured yields. */
(function () {
  var canvas = document.getElementById('reaction');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var button = document.getElementById('send-light');
  var statusEl = document.getElementById('reaction-status');
  var pips = document.querySelectorAll('.pips i');
  var madeEl = document.getElementById('ammonia-count');
  var h2El = document.getElementById('hydrogen-count');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CREAM = '243,240,234', RED = '236,111,106', CRIMSON = '163,28,27', LEAF = '122,170,140';
  var LOSSES = [2, 3, 2];   /* stored-electron counts at which H2 escapes, per cycle */
  var W = 0, H = 0, U = 0, h2 = 0, lost = 0;
  var photons = [], sparks = [], leaving = [];
  var electrons = 0, pending = 0, made = 0, excite = 0, flash = 0, bind = 0, last = 0, idle = 0, t = 0, visible = true;

  function resize() {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; U = Math.min(W, H);
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }

  var dot = function () { return { x: W * .27, y: H * .40 }; };
  var site = function () { return { x: W * .68, y: H * .58 }; };

  function say(n) {
    return n === 0 ? 'Send light to the quantum dot.'
      : n < 4 ? 'Each photon frees one electron. The enzyme stores it.'
      : n === 4 ? 'N\u2082 binds, and one H\u2082 is released.'
      : n < 8 ? 'The nitrogen\u2013nitrogen bond is breaking.'
      : 'Two ammonia made. Much of the light went to hydrogen.';
  }

  function refresh(n) {
    for (var i = 0; i < pips.length; i++) pips[i].className = i < n ? 'on' : '';
    statusEl.textContent = say(n);
    madeEl.textContent = made;
    h2El.textContent = h2;
  }

  function hydrogen() {
    var s = site();
    h2++;
    leaving.push({ kind: 'h2', x: s.x - U * .08, y: s.y - U * .10, vx: -U * .03, vy: -U * .09, life: 3 });
  }

  function deliver() {
    pending--;
    electrons++;
    flash = 1;
    var s = site();
    if (still) leaving.length = 0;
    if (lost < LOSSES.length && electrons === LOSSES[lost]) {
      lost++;
      electrons -= 2;
      hydrogen();
      refresh(electrons);
      statusEl.textContent = 'Two electrons escape as H\u2082 instead of making ammonia.';
      return;
    }
    if (electrons === 4) hydrogen();
    if (electrons === 8) {
      made += 2;
      leaving.push({ kind: 'nh3', x: s.x - U * .03, y: s.y, vx: -U * .06, vy: U * .08, life: 3.2 });
      leaving.push({ kind: 'nh3', x: s.x + U * .03, y: s.y, vx: U * .08, vy: U * .05, life: 3.2 });
      refresh(8);
      electrons = 0; bind = 0; lost = 0;
      return;
    }
    refresh(electrons);
  }

  function fire() {
    if (electrons + pending >= 8 || pending > 2) return;
    pending++;
    if (still) { deliver(); draw(); return; }
    photons.push({ p: 0 });
  }

  /* ── drawing ── */
  function disc(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = fill; ctx.fill(); }
  function line(a, b, c, d, stroke, w) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
  function label(text, x, y, size, color, align) {
    ctx.font = '500 ' + size + 'px Archivo, system-ui, sans-serif';
    ctx.fillStyle = color; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }
  function atom(x, y, r, text) {
    disc(x, y, r, 'rgb(' + CREAM + ')');
    label(text, x, y + 1, r * 1.15, '#06110C');
  }

  function quantumDot() {
    var c = dot(), R = U * .155;
    var g = ctx.createRadialGradient(c.x, c.y, R * .2, c.x, c.y, R * 2.1);
    g.addColorStop(0, 'rgba(' + CRIMSON + ',' + (.55 + excite * .4) + ')');
    g.addColorStop(1, 'rgba(' + CRIMSON + ',0)');
    disc(c.x, c.y, R * 2.1, g);
    var step = R / 3.6, spin = t * .12, cos = Math.cos(spin), sin = Math.sin(spin);
    for (var row = -5; row <= 5; row++) {
      for (var col = -5; col <= 5; col++) {
        var x = (col + (row & 1) * .5) * step, y = row * step * .866, d = Math.sqrt(x * x + y * y);
        if (d > R) continue;
        var depth = 1 - (d / R) * .55;
        disc(c.x + x * cos - y * sin, c.y + x * sin + y * cos, step * .3 * depth + 1,
          (row + col) % 2 ? 'rgba(' + RED + ',' + (depth * .95) + ')' : 'rgba(' + CREAM + ',' + (depth * (.5 + excite * .5)) + ')');
      }
    }
    label('quantum dot', c.x, c.y + R + U * .07, U * .034, 'rgba(' + CREAM + ',.75)');
  }

  function enzyme() {
    var s = site(), R = U * .27;
    ctx.beginPath();
    for (var i = 0; i <= 80; i++) {
      var a = i / 80 * 6.2832;
      var k = 1 + .10 * Math.sin(a * 3 + t * .5) + .06 * Math.sin(a * 5 - t * .7);
      var x = s.x + Math.cos(a) * R * k * 1.08, y = s.y + Math.sin(a) * R * k * .94;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.fillStyle = 'rgba(' + LEAF + ',' + (.10 + flash * .08) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(' + LEAF + ',.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    label('nitrogenase', s.x, s.y + R + U * .07, U * .034, 'rgba(' + CREAM + ',.75)');
  }

  /* FeMo-cofactor, flattened: the metal cage that holds the nitrogen */
  function cofactor() {
    var s = site(), k = U * .058;
    var fe = [[0, -1.55], [-1, -.65], [0, -.5], [1, -.65], [-1, .65], [0, .8], [1, .65]];
    var mo = [0, 1.7], edge = 'rgba(' + CREAM + ',.32)';
    var bonds = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [3, 6], [1, 2], [2, 3], [4, 5], [5, 6]];
    bonds.forEach(function (b) { line(s.x + fe[b[0]][0] * k, s.y + fe[b[0]][1] * k, s.x + fe[b[1]][0] * k, s.y + fe[b[1]][1] * k, edge, 1.5); });
    [4, 5, 6].forEach(function (i) { line(s.x + fe[i][0] * k, s.y + fe[i][1] * k, s.x, s.y + mo[1] * k, edge, 1.5); });
    disc(s.x, s.y + .1 * k, k * .2, 'rgba(' + CREAM + ',.7)');
    fe.forEach(function (p) { disc(s.x + p[0] * k, s.y + p[1] * k, k * .27, flash > .05 ? 'rgb(' + RED + ')' : 'rgb(' + CRIMSON + ')'); });
    disc(s.x, s.y + mo[1] * k, k * .36, 'rgb(' + LEAF + ')');
    for (var i = 0; i < electrons; i++) {
      var a = t * 1.4 + i / 8 * 6.2832;
      disc(s.x + Math.cos(a) * k * 2.7, s.y + Math.sin(a) * k * 2.7, U * .009, 'rgb(' + CREAM + ')');
    }
  }

  function nitrogen() {
    var s = site(), k = U * .058, r = U * .030;
    var freeX = s.x + U * .20 + Math.sin(t * .8) * U * .012, freeY = s.y - U * .28 + Math.cos(t * .6) * U * .012;
    var x = freeX + (s.x + k * .5 - freeX) * bind, y = freeY + (s.y - k * .05 - freeY) * bind;
    var bonds = electrons < 5 ? 3 : electrons < 6 ? 2 : electrons < 8 ? 1 : 0;
    var gap = r * (1.55 + Math.max(0, electrons - 4) * .22);
    for (var i = 0; i < bonds; i++) {
      var o = (i - (bonds - 1) / 2) * r * .5;
      line(x - gap, y + o, x + gap, y + o, 'rgba(' + CREAM + ',.9)', 2);
    }
    atom(x - gap, y, r, 'N'); atom(x + gap, y, r, 'N');
    if (bind < .5) label('N\u2082 from air', x, y - r * 2.4, U * .032, 'rgba(' + CREAM + ',.75)');
  }

  function products() {
    leaving.forEach(function (m) {
      var alpha = Math.min(1, m.life);
      ctx.globalAlpha = alpha;
      var r = U * .026;
      if (m.kind === 'h2') {
        line(m.x - r, m.y, m.x + r, m.y, 'rgb(' + CREAM + ')', 2);
        atom(m.x - r, m.y, r * .72, 'H'); atom(m.x + r, m.y, r * .72, 'H');
        label('H\u2082', m.x + r * 3, m.y, U * .034, 'rgb(' + CREAM + ')');
      } else {
        [[-1.5, .7], [1.5, .7], [0, -1.7]].forEach(function (h) {
          line(m.x, m.y, m.x + h[0] * r, m.y + h[1] * r, 'rgb(' + CREAM + ')', 2);
          disc(m.x + h[0] * r, m.y + h[1] * r, r * .55, 'rgb(' + RED + ')');
        });
        atom(m.x, m.y, r, 'N');
        label('NH\u2083', m.x, m.y + r * 2.7, U * .036, 'rgb(' + CREAM + ')');
      }
      ctx.globalAlpha = 1;
    });
  }

  function light() {
    var c = dot();
    photons.forEach(function (ph) {
      var sx = W * .03, sy = H * .03, dx = c.x - sx, dy = c.y - sy, len = Math.sqrt(dx * dx + dy * dy);
      var ux = dx / len, uy = dy / len;
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) {
        var f = Math.max(0, ph.p - i * .006), wave = Math.sin(i * .75) * U * .016 * Math.sin(i / 40 * 3.1416);
        var x = sx + dx * f - uy * wave, y = sy + dy * f + ux * wave;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = 'rgb(' + RED + ')'; ctx.lineWidth = 2.5; ctx.stroke();
    });
    sparks.forEach(function (e) {
      var c2 = dot(), s = site(), mx = (c2.x + s.x) / 2, my = Math.min(c2.y, s.y) - U * .2;
      for (var i = 6; i >= 0; i--) {
        var p = Math.max(0, e.p - i * .025), q = 1 - p;
        var x = q * q * c2.x + 2 * q * p * mx + p * p * s.x, y = q * q * c2.y + 2 * q * p * my + p * p * s.y;
        disc(x, y, U * .016 * (1 - i / 9), 'rgba(' + CREAM + ',' + (1 - i / 7) + ')');
        if (!i) label('e\u207B', x, y - U * .04, U * .036, 'rgb(' + CREAM + ')');
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    enzyme(); quantumDot(); cofactor(); nitrogen(); light(); products();
  }

  function step(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (visible) {
      t += dt; idle += dt;
      excite = Math.max(0, excite - dt * 2.2);
      flash = Math.max(0, flash - dt * 2);
      bind += ((electrons >= 4 ? 1 : 0) - bind) * Math.min(1, dt * 4);
      if (idle > 1.5) { idle = 0; fire(); }
      for (var i = photons.length - 1; i >= 0; i--) {
        photons[i].p += dt * 1.9;
        if (photons[i].p >= 1) { photons.splice(i, 1); excite = 1; sparks.push({ p: 0 }); }
      }
      for (var j = sparks.length - 1; j >= 0; j--) {
        sparks[j].p += dt * 1.6;
        if (sparks[j].p >= 1) { sparks.splice(j, 1); deliver(); }
      }
      for (var k = leaving.length - 1; k >= 0; k--) {
        var m = leaving[k];
        m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt;
        if (m.life <= 0) leaving.splice(k, 1);
      }
      draw();
    }
    requestAnimationFrame(step);
  }

  function press() { idle = -2; fire(); }
  button.addEventListener('click', press);
  canvas.addEventListener('pointerdown', press);
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  }
  resize();
  refresh(0);
  if (!still) requestAnimationFrame(step);
  if (document.fonts) document.fonts.ready.then(draw);
})();
