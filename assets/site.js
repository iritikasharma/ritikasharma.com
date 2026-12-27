/* ritikasharma.com — shared behaviour: mobile menu and email forms. */
(function () {
  var nav = document.getElementById('navbar');
  var burger = nav && nav.querySelector('.nav-hamburger');

  function setOpen(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  if (burger) {
    burger.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', function (e) { if (e.matches) setOpen(false); });
  }

  /* The site has no server, so forms open the visitor's email app with the
     message filled in. Swap this for a form service to collect submissions. */
  var TO = 'contact@ritikasharma.com';

  function buildMailto(form) {
    var lines = [];
    var subject = form.getAttribute('data-subject') || 'Website enquiry';
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      var value = field.value.trim();
      if (!value) return;
      var label = field.getAttribute('aria-label') || field.name || 'Field';
      if (label === 'Subject') subject = value;
      else lines.push(label + ': ' + value);
    });
    return 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  window.buildMailto = buildMailto;

  document.querySelectorAll('form[data-mailto]').forEach(function (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      window.location.href = buildMailto(form);
      if (note) note.textContent = 'Your email app should open with this filled in. Press send there to reach me, or write to ' + TO + '.';
    });
  });
})();
