(function () {
  'use strict';
  var WA = '918788949305';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Year + header scroll state
  var yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  var hdr = $('#hdr');
  function onScroll() {
    if (hdr) hdr.classList.toggle('solid', window.scrollY > 36);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile hamburger menu
  var nav = $('#nav'), burger = $('#burger');
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('on');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }
  if (nav && burger) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('on');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#nav a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });
  }

  // Hero Before / After Slider (Mouse, Touch, Keyboard & One-Time Auto Sweep)
  var ba = $('#ba'), handle = $('#baHandle'), pos = 50, drag = false;
  if (ba && handle) {
    function setPos(p) {
      pos = Math.max(0, Math.min(100, p));
      ba.style.setProperty('--p', pos + '%');
      handle.setAttribute('aria-valuenow', String(Math.round(pos)));
    }
    function fromClientX(x) {
      var r = ba.getBoundingClientRect();
      if (!r.width) return;
      setPos(((x - r.left) / r.width) * 100);
    }

    ba.addEventListener('pointerdown', function (e) {
      drag = true;
      if (ba.setPointerCapture) {
        try { ba.setPointerCapture(e.pointerId); } catch (_) {}
      }
      fromClientX(e.clientX);
    });
    ba.addEventListener('pointermove', function (e) {
      if (drag) fromClientX(e.clientX);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      ba.addEventListener(t, function () { drag = false; });
    });

    ba.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length) fromClientX(e.touches[0].clientX);
    }, { passive: true });
    ba.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches.length) fromClientX(e.touches[0].clientX);
    }, { passive: true });

    handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { setPos(pos - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setPos(pos + 5); e.preventDefault(); }
    });

    setPos(50);

    var autoTimer = null, autoDir = 1, autoVal = 50, userInteracted = false, sweepCount = 0, maxSweeps = 2;
    function stopAuto() {
      userInteracted = true;
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }
    function finishAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
      setPos(50);
    }

    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(function (ev) {
      ba.addEventListener(ev, stopAuto, { passive: true });
      handle.addEventListener(ev, stopAuto, { passive: true });
    });

    setTimeout(function () {
      if (userInteracted) return;
      autoTimer = setInterval(function () {
        if (userInteracted) { stopAuto(); return; }
        autoVal += autoDir * 1.1;
        if (autoVal >= 72) {
          autoVal = 72;
          autoDir = -1;
        } else if (autoVal <= 28) {
          autoVal = 28;
          autoDir = 1;
          sweepCount++;
          if (sweepCount >= maxSweeps) {
            finishAuto();
            return;
          }
        }
        setPos(autoVal);
      }, 25);
    }, 400);
  }

  // Subtle reveal on scroll
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  // One-time subtle settle motion on EVERY card when entering view or returning to page
  var allCards = $$('.card, .pin, .steps li, .stats div');
  function triggerOneSettle(el) {
    el.classList.remove('card-jiggle');
    void el.offsetWidth;
    el.classList.add('card-jiggle');
  }

  if ('IntersectionObserver' in window) {
    var cardIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (!entry.target.dataset.settledOnce) {
            entry.target.dataset.settledOnce = '1';
            triggerOneSettle(entry.target);
          }
        } else {
          delete entry.target.dataset.settledOnce;
          entry.target.classList.remove('card-jiggle');
        }
      });
    }, { threshold: 0.2 });
    allCards.forEach(function (c) { cardIo.observe(c); });
  } else {
    allCards.forEach(function (c) { triggerOneSettle(c); });
  }

  function settleVisibleCardsOnReturn() {
    allCards.forEach(function (c) {
      var rect = c.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        c.dataset.settledOnce = '1';
        triggerOneSettle(c);
      } else {
        delete c.dataset.settledOnce;
      }
    });
  }

  window.addEventListener('pageshow', settleVisibleCardsOnReturn);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) settleVisibleCardsOnReturn();
  });

  // Gallery: mark loaded photos, filter & horizontal slider
  var pins = $$('.pin');
  pins.forEach(function (p) {
    var img = $('img', p);
    if (!img) return;
    function ok() { p.classList.add('has'); img.style.display = ''; }
    function bad() { p.classList.remove('has'); img.style.display = 'none'; }
    if (img.complete) { img.naturalWidth ? ok() : bad(); }
    img.addEventListener('load', ok);
    img.addEventListener('error', bad);
  });

  var f = { room: 'all', style: 'all' };
  var filters = $('#filters');
  if (filters) {
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.fb');
      if (!b) return;
      f[b.dataset.group] = b.dataset.val;
      $$('.fb[data-group="' + b.dataset.group + '"]').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      var n = 0;
      pins.forEach(function (p) {
        var show = (f.room === 'all' || p.dataset.room === f.room) &&
                   (f.style === 'all' || p.dataset.style === f.style);
        p.hidden = !show;
        if (show) {
          n++;
          triggerOneSettle(p);
        }
      });
      var empty = $('#empty');
      if (empty) empty.style.display = n ? 'none' : 'block';
    });
  }

  var galPrev = $('#galPrev'), galNext = $('#galNext'), galTrack = $('#masonry');
  if (galPrev && galNext && galTrack) {
    galPrev.addEventListener('click', function () {
      var step = Math.max(280, Math.round(galTrack.clientWidth * 0.8));
      galTrack.scrollBy({ left: -step, behavior: 'smooth' });
    });
    galNext.addEventListener('click', function () {
      var step = Math.max(280, Math.round(galTrack.clientWidth * 0.8));
      galTrack.scrollBy({ left: step, behavior: 'smooth' });
    });
  }

  // Lightbox
  var lb = $('#lb'), lbImg = lb ? $('img', lb) : null, lbCap = lb ? $('p', lb) : null;
  var lbClose = lb ? $('button', lb) : null;
  function closeLb() {
    if (!lb) return;
    lb.classList.remove('on');
    if (lbImg) lbImg.removeAttribute('src');
  }
  if (galTrack && lb && lbImg && lbCap) {
    galTrack.addEventListener('click', function (e) {
      var p = e.target.closest('.pin');
      if (!p) return;
      var img = $('img', p);
      var titleEl = $('.cap', p);
      var subEl = titleEl ? $('small', titleEl) : null;
      var title = titleEl ? titleEl.childNodes[0].textContent.trim() : '';
      var sub = subEl ? subEl.textContent.trim() : '';
      var caption = sub ? (title + ' — ' + sub) : title;
      var fullSrc = p.dataset.full || (img ? img.getAttribute('src') : '');
      if (fullSrc) {
        lbImg.style.display = 'block';
        lbImg.src = fullSrc;
        lbImg.alt = img && img.alt ? img.alt : caption;
      } else {
        lbImg.removeAttribute('src');
        lbImg.style.display = 'none';
      }
      lbCap.textContent = caption;
      lb.classList.add('on');
    });
    if (lbClose) {
      lbClose.addEventListener('click', function (e) {
        e.stopPropagation();
        closeLb();
      });
    }
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
  }

  // Estimate modal
  var modal = $('#estModal');
  function openModal(bhk) {
    if (!modal) return;
    if (bhk) {
      var s = $('select[name=bhk]', modal);
      if (s) $$('option', s).forEach(function (o) {
        if (o.text === bhk || o.value === bhk) s.value = o.value;
      });
    }
    modal.classList.add('on');
    setTimeout(function () {
      var inp = $('input[name=name]', modal);
      if (inp) inp.focus();
    }, 50);
  }
  $$('[data-open-estimate]').forEach(function (b) {
    b.addEventListener('click', function () {
      closeNav();
      openModal(b.dataset.bhk);
    });
  });
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.hasAttribute('data-close')) {
        modal.classList.remove('on');
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modal) modal.classList.remove('on');
      closeLb();
      closeNav();
    }
  });

  // Forms -> WhatsApp message
  function validPhone(v) { return /^[0-9+ ]{10,15}$/.test(v.trim()); }
  function send(form, lines) {
    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.trim();
    if (!name || !validPhone(phone)) {
      alert('Please enter your name and a valid phone number.');
      return;
    }
    var text = encodeURIComponent('Hi Luxraum, ' + lines(name, phone));
    window.open('https://wa.me/' + WA + '?text=' + text, '_blank', 'noopener');
  }
  var estForm = $('#estForm');
  if (estForm) {
    estForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = e.target.elements;
      send(e.target, function (n, p) {
        return 'I want a free estimate.\nName: ' + n +
               '\nPhone: ' + p +
               '\nCity: ' + el.city.value +
               '\nRequirement: ' + el.req.value +
               '\nHome size: ' + el.bhk.value +
               '\nProperty: ' + el.status.value;
      });
    });
  }
  var contactForm = $('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = e.target.elements;
      send(e.target, function (n, p) {
        return 'please call me back.\nName: ' + n +
               '\nPhone: ' + p +
               (el.msg && el.msg.value.trim() ? '\nMessage: ' + el.msg.value.trim() : '');
      });
    });
  }
})();