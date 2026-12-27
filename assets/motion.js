/* Movement shared by every page. Everything here is decoration: without it, or
   with "reduce motion" switched on, the content is all there and readable. */
(function () {
  var root = document.documentElement;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion');

  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  /* headline letters rise in, then thicken near the pointer */
  var letters = [];
  all('[data-letters]').forEach(function (el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    var i = 0;
    var lines = el.children.length ? Array.prototype.slice.call(el.children) : [el];
    lines.forEach(function (line) {
      var words = line.textContent.trim().split(/\s+/);
      line.textContent = '';
      line.setAttribute('aria-hidden', 'true');
      words.forEach(function (word, w) {
        var box = document.createElement('span');
        box.className = 'word';
        word.split('').forEach(function (ch) {
          var s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch;
          s.style.setProperty('--i', i++);
          box.appendChild(s);
          letters.push(s);
        });
        line.appendChild(box);
        if (w < words.length - 1) line.appendChild(document.createTextNode(' '));
      });
    });
  });
  if (window.matchMedia('(hover: hover)').matches) {
    var frame = 0;
    window.addEventListener('pointermove', function (e) {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        letters.forEach(function (s) {
          var r = s.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) return;
          var d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
          s.style.fontVariationSettings = '"wght" ' + Math.round(900 - clamp(d / 260) * 260) + ', "wdth" 112';
        });
      });
    }, { passive: true });
  }

  /* rows and blocks slide up the first time they are seen */
  var targets = all('h2, .section-title, .rows > li, .project-card, .pub-item, .eng-item, .topic-card, .g-item, .process-step, .fw-band, .st-part, .focus-card, .tl-item, .award-item, .bk-part, .bk-steps li');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.transitionDelay = (Math.min(n++, 5) * 60) + 'ms';
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('rise');
      io.observe(el);
    });
  }

  /* effects tied to the scroll position */
  var lit = all('[data-lit]').map(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.textContent = '';
    return { el: el, words: words.map(function (w) {
      var s = document.createElement('span');
      s.textContent = w;
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
      return s;
    }) };
  });
  var progress = all('[data-progress]');
  var rail = document.querySelector('.rail');
  var wide = window.matchMedia('(min-width: 900px)');

  function onScroll() {
    var vh = window.innerHeight;
    lit.forEach(function (b) {
      var r = b.el.getBoundingClientRect();
      var p = clamp((vh * .85 - r.top) / (r.height + vh * .35));
      var n = Math.round(p * b.words.length);
      b.words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    });
    progress.forEach(function (el) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--p', clamp((vh - r.top) / (vh + r.height * .25)).toFixed(3));
    });
    /* talks move sideways while the section is pinned */
    if (rail) {
      var track = rail.querySelector('.rail-track');
      if (!wide.matches) { rail.style.height = ''; track.style.transform = ''; return; }
      var travel = track.scrollWidth - track.parentNode.clientWidth;
      if (travel <= 0) return;
      rail.style.height = (vh + travel) + 'px';
      var q = clamp(-rail.getBoundingClientRect().top / travel);
      track.style.transform = 'translate3d(' + (-q * travel) + 'px,0,0)';
    }
  }
  if (rail) rail.classList.add('pinned');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (document.fonts) document.fonts.ready.then(onScroll);

  /* keyboard users: bring a focused talk into view */
  if (rail) {
    rail.addEventListener('focusin', function (e) {
      if (!wide.matches) return;
      var item = e.target.closest('.talk');
      if (item) window.scrollTo({ top: window.scrollY + rail.getBoundingClientRect().top + item.offsetLeft });
    });
  }

  /* the journal cover turns towards the pointer */
  all('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(900px) rotateY(' + (x * 16) + 'deg) rotateX(' + (-y * 12) + 'deg)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });
})();
