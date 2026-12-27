(function () {
  'use strict';

  var config = window.SHOP_CONFIG || {};
  var live = config.mode === 'live';

  var FORMATS = {
    digital: {
      price: '$12.99',
      cta: 'Buy the digital edition',
      url: config.digital && config.digital.checkoutUrl,
      hosts: ['payhip.com', 'buy.stripe.com']
    },
    paperback: {
      price: '$16.99',
      cta: 'Buy the paperback on Amazon',
      url: config.paperback && config.paperback.amazonUrl,
      hosts: ['amazon.com', 'www.amazon.com', 'a.co']
    }
  };

  function approvedUrl(format) {
    if (!live || !format.url) return null;
    try {
      var url = new URL(format.url);
      return url.protocol === 'https:' && format.hosts.indexOf(url.hostname) !== -1 ? url.href : null;
    } catch (e) {
      return null;
    }
  }

  var banner = document.getElementById('staging-banner');
  if (banner && live) banner.hidden = true;

  /* ── Format selector ─────────────────────────────────────── */
  var radios = document.querySelectorAll('input[name="format"]');
  var buy = document.getElementById('buy');

  function selectFormat(key) {
    var format = FORMATS[key];
    if (!format || !buy) return;
    document.body.setAttribute('data-selected', key);
    document.getElementById('price').textContent = format.price;

    var url = approvedUrl(format);
    var control;
    if (url) {
      control = document.createElement('a');
      control.href = url;
      control.rel = 'noopener';
      control.textContent = format.cta;
    } else {
      control = document.createElement('button');
      control.type = 'button';
      control.disabled = true;
      control.textContent = 'Purchasing opens soon';
    }
    control.className = 'btn btn--solid btn--block';
    buy.replaceChildren(control);
  }

  if (radios.length) {
    var requested = new URLSearchParams(location.search).get('format');
    radios.forEach(function (radio) {
      if (radio.value === requested) radio.checked = true;
      radio.addEventListener('change', function () {
        selectFormat(radio.value);
        history.replaceState(null, '', '?format=' + radio.value + location.hash);
      });
    });
    var checked = document.querySelector('input[name="format"]:checked');
    selectFormat(checked ? checked.value : 'digital');
  }

  /* ── Gallery and zoom ────────────────────────────────────── */
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('.thumb'));
  var dialog = document.getElementById('zoom');
  if (!thumbs.length || !dialog) return;

  var mainButton = document.getElementById('gallery-main');
  var mainImage = mainButton.querySelector('img');
  var zoomStage = dialog.querySelector('.zoom__stage');
  var zoomImage = zoomStage.querySelector('img');
  var zoomCaption = dialog.querySelector('.zoom__caption');
  var zoomToggle = dialog.querySelector('[data-zoom-toggle]');
  var current = 0;

  function show(index) {
    current = (index + thumbs.length) % thumbs.length;
    var thumb = thumbs[current];
    var full = thumb.getAttribute('data-full');
    var alt = thumb.getAttribute('data-alt');
    var interior = thumb.getAttribute('data-kind') === 'interior';

    mainImage.src = full;
    mainImage.alt = alt;
    mainButton.classList.toggle('is-interior', interior);
    zoomImage.src = full;
    zoomImage.alt = alt;
    zoomStage.classList.toggle('is-interior', interior);
    zoomCaption.textContent = alt + ' (' + (current + 1) + ' of ' + thumbs.length + ')';

    thumbs.forEach(function (t, i) { t.setAttribute('aria-current', i === current ? 'true' : 'false'); });
  }

  function setZoom(on) {
    zoomStage.classList.toggle('is-zoomed', on);
    zoomToggle.textContent = on ? 'Zoom out' : 'Zoom in';
    zoomToggle.setAttribute('aria-pressed', String(on));
    if (on) zoomStage.scrollLeft = (zoomStage.scrollWidth - zoomStage.clientWidth) / 2;
    else zoomStage.scrollTo(0, 0);
  }

  thumbs.forEach(function (thumb, i) {
    thumb.addEventListener('click', function () { show(i); });
  });
  mainButton.addEventListener('click', function () {
    show(current);
    setZoom(false);
    dialog.showModal();
  });
  zoomToggle.addEventListener('click', function () { setZoom(!zoomStage.classList.contains('is-zoomed')); });
  zoomImage.addEventListener('click', function () { setZoom(!zoomStage.classList.contains('is-zoomed')); });
  dialog.querySelector('[data-zoom-prev]').addEventListener('click', function () { show(current - 1); setZoom(false); });
  dialog.querySelector('[data-zoom-next]').addEventListener('click', function () { show(current + 1); setZoom(false); });
  dialog.querySelector('[data-zoom-close]').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('keydown', function (event) {
    if (zoomStage.classList.contains('is-zoomed')) return; // arrows pan while zoomed
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
