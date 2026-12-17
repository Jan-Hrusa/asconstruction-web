(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ── navigation: solid bar after the hero top, mobile menu, current section ── */
  var nav = $('#nav');
  var toggle = $('.nav__toggle');
  var menu = $('#menu');

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
    menu.hidden = !open;
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && !menu.hidden) setMenu(false); });

  if ('IntersectionObserver' in window) {
    var links = $$('.nav__links a');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ── hero background video (YouTube, muted loop); poster stays until it really plays ── */
  var heroVideo = $('.hero__video');
  var videoToggle = $('.video-toggle');
  var heroFrame = null;
  var saveData = navigator.connection && navigator.connection.saveData;

  function ytCommand(frame, func) {
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: [] }), '*');
    }
  }

  if (heroVideo && !reduceMotion && !saveData) {
    var id = heroVideo.getAttribute('data-yt');
    var params = 'autoplay=1&mute=1&loop=1&playlist=' + id +
      '&controls=0&disablekb=1&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&fs=0&enablejsapi=1';
    if (location.protocol.indexOf('http') === 0) params += '&origin=' + encodeURIComponent(location.origin);
    heroFrame = document.createElement('iframe');
    heroFrame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?' + params;
    heroFrame.title = 'Video na pozadí: FVE Sedlice';
    heroFrame.setAttribute('allow', 'autoplay; encrypted-media');
    heroFrame.setAttribute('tabindex', '-1');
    heroFrame.setAttribute('aria-hidden', 'true');

    var listenTimer = null;
    heroFrame.addEventListener('load', function () {
      var tries = 0;
      listenTimer = setInterval(function () {
        if (++tries > 40) return clearInterval(listenTimer);
        heroFrame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'hero' }), '*');
      }, 250);
    });
    window.addEventListener('message', function (e) {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      var data;
      try { data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
      if (!data || !data.info) return;
      if (listenTimer) { clearInterval(listenTimer); listenTimer = null; }
      if (data.info.playerState === 1 && !heroVideo.classList.contains('is-ready')) {
        heroVideo.classList.add('is-ready');
        videoToggle.hidden = false;
      }
    });
    heroVideo.appendChild(heroFrame);

    videoToggle.addEventListener('click', function () {
      setHeroPaused(videoToggle.getAttribute('aria-pressed') !== 'true');
    });
  }

  function setHeroPaused(paused) {
    if (!heroFrame) return;
    ytCommand(heroFrame, paused ? 'pauseVideo' : 'playVideo');
    videoToggle.setAttribute('aria-pressed', String(paused));
    $('.video-toggle__label', videoToggle).textContent = paused ? 'Přehrát video' : 'Pozastavit video';
  }

  /* ── click-to-load YouTube player ── */
  $$('button.yt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-yt');
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      frame.title = btn.getAttribute('aria-label').replace('Přehrát video: ', '');
      frame.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
      frame.setAttribute('allowfullscreen', '');
      var box = document.createElement('div');
      box.className = 'yt';
      box.appendChild(frame);
      btn.replaceWith(box);
      setHeroPaused(true);
    });
  });

  /* ── reveal on scroll + number counters ── */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduceMotion || isNaN(target)) return;
    var from = 0;
    var start = null;
    var dur = 1400;
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (target - from) * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
        var idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 90, 360) + 'ms';
        el.classList.add('is-in');
        $$('[data-count]', el).forEach(countUp);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── reference filters ── */
  var chips = $$('.chip');
  var refs = $$('.ref:not(.ref--cta)');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      refs.forEach(function (r) {
        var show = f === 'all' || r.getAttribute('data-tags').split(' ').indexOf(f) !== -1;
        r.classList.remove('is-entering');
        r.hidden = !show;
        if (show && !reduceMotion) { void r.offsetWidth; r.classList.add('is-entering'); }
      });
    });
  });

  /* ── lightbox ── */
  var lb = $('#lightbox');
  var lbImg = $('.lightbox__img', lb);
  var lbCaption = $('.lightbox__caption', lb);
  var lbCounter = $('.lightbox__counter', lb);
  var lbPrev = $('.lightbox__nav--prev', lb);
  var lbNext = $('.lightbox__nav--next', lb);
  var gallery = { photos: [], captions: [], title: '', i: 0 };

  function show(i) {
    var n = gallery.photos.length;
    gallery.i = (i + n) % n;
    var src = 'img/ref/' + gallery.photos[gallery.i] + '-lg.webp';
    var cap = gallery.captions[gallery.i];
    lbImg.classList.add('is-loading');
    lbImg.onload = function () { lbImg.classList.remove('is-loading'); };
    lbImg.src = src;
    lbImg.alt = gallery.title + (cap ? ' – ' + cap : '') + ', fotografie ' + (gallery.i + 1);
    lbCaption.textContent = gallery.title + (cap ? ' · ' + cap : '');
    lbCounter.textContent = (gallery.i + 1) + ' / ' + n;
    lbPrev.hidden = lbNext.hidden = n < 2;
    // warm the cache for the next photo
    if (n > 1) { (new Image()).src = 'img/ref/' + gallery.photos[(gallery.i + 1) % n] + '-lg.webp'; }
  }

  refs.forEach(function (ref) {
    $('.ref__btn', ref).addEventListener('click', function () {
      gallery.photos = ref.getAttribute('data-photos').split(',');
      gallery.captions = (ref.getAttribute('data-captions') || '').split('|');
      gallery.title = $('.ref__title', ref).textContent;
      show(0);
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    });
  });
  function closeLb() { if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); }
  lbPrev.addEventListener('click', function () { show(gallery.i - 1); });
  lbNext.addEventListener('click', function () { show(gallery.i + 1); });
  $('.lightbox__close', lb).addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__frame')) closeLb(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(gallery.i - 1);
    if (e.key === 'ArrowRight') show(gallery.i + 1);
  });
  var touchX = null;
  lb.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null || gallery.photos.length < 2) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(gallery.i + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ── enquiry form → prefilled e-mail ── */
  var form = $('#poptavka');
  var formError = $('.form__error', form);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name;
    var email = form.elements.email;
    var msg = form.elements.message;
    var bad = [];
    if (!name.value.trim()) bad.push(name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad.push(email);
    if (!msg.value.trim()) bad.push(msg);
    [name, email, msg].forEach(function (f) { f.classList.toggle('is-invalid', bad.indexOf(f) !== -1); });
    formError.hidden = bad.length === 0;
    if (bad.length) { bad[0].focus(); return; }

    var type = form.querySelector('input[name="type"]:checked').value;
    var body = msg.value.trim() + '\n\n—\n' +
      'Typ instalace: ' + type + '\n' +
      'Jméno: ' + name.value.trim() + '\n' +
      'E-mail: ' + email.value.trim() + '\n' +
      (form.elements.phone.value.trim() ? 'Telefon: ' + form.elements.phone.value.trim() + '\n' : '');
    var subject = 'Poptávka FVE (' + type + ') – ' + name.value.trim();
    window.location.href = 'mailto:' + form.getAttribute('data-to') +
      '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

  /* ── footer year ── */
  var year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
