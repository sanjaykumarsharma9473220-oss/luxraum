(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Mobile nav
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

  // Gallery filter & one-time subtle settle motion on cards
  var pins = $$('.pin');
  var filters = $('#filters');
  var empty = $('#empty');
  var f = { room: 'all', style: 'all' };

  function triggerOneSettle(el) {
    el.classList.remove('card-jiggle');
    void el.offsetWidth;
    el.classList.add('card-jiggle');
  }

  if ('IntersectionObserver' in window && pins.length) {
    var pIo = new IntersectionObserver(function (entries) {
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
    pins.forEach(function (p) { pIo.observe(p); });
  } else {
    pins.forEach(function (p) { triggerOneSettle(p); });
  }

  function settleVisibleOnReturn() {
    pins.forEach(function (p) {
      if (p.hidden) return;
      var r = p.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        p.dataset.settledOnce = '1';
        triggerOneSettle(p);
      } else {
        delete p.dataset.settledOnce;
      }
    });
  }

  window.addEventListener('pageshow', settleVisibleOnReturn);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) settleVisibleOnReturn();
  });

  pins.forEach(function (p) {
    var img = $('img', p);
    if (!img) return;
    function ok() { p.classList.add('has'); img.style.display = ''; img.style.visibility = ''; }
    function bad() { p.classList.remove('has'); img.style.display = 'none'; img.style.visibility = 'hidden'; }
    if (img.complete) { img.naturalWidth ? ok() : bad(); }
    img.addEventListener('load', ok);
    img.addEventListener('error', bad);
  });

  if (filters && pins.length) {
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
      if (empty) empty.style.display = n ? 'none' : 'block';
    });
  }

  // Lightbox (click/tap any card to open zoom overlay)
  var masonry = $('#masonry');
  if (masonry) {
    var st = document.createElement('style');
    st.textContent = '.lb{position:fixed;inset:0;z-index:999;background:rgba(7,24,39,.95);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;flex-direction:column;padding:24px;gap:14px}.lb.on{display:flex}.lb img{max-width:90vw;max-height:74vh;border-radius:14px;border:1px solid rgba(214,164,95,.35);object-fit:contain;background:#142D40;box-shadow:0 24px 60px rgba(0,0,0,.65)}.lb img[src=""]{display:none}.lb-note{color:#D6A45F;font-size:.95rem}.lb p{color:#F5F1E8;margin:0;text-align:center;font-size:1.05rem}.lb-close{position:fixed;top:16px;right:20px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(20,45,64,.85);border:1px solid rgba(214,164,95,.35);color:#F5F1E8;font-size:28px;line-height:1;cursor:pointer}.lb-close:hover{border-color:#D6A45F;color:#D6A45F}';
    document.head.appendChild(st);

    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.id = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close photo">&times;</button><img src="" alt=""><div class="lb-note"></div><p></p>';
    document.body.appendChild(lb);

    var lbImg = $('img', lb);
    var lbNote = $('.lb-note', lb);
    var lbCap = $('p', lb);
    var lbClose = $('.lb-close', lb);

    function closeLb() {
      lb.classList.remove('on');
      lbImg.removeAttribute('src');
    }

    masonry.addEventListener('click', function (e) {
      var p = e.target.closest('.pin');
      if (!p) return;
      var img = $('img', p);
      var capText = $('.cap', p) ? $('.cap', p).textContent.trim() : '';
      if (img && img.naturalWidth) {
        lbImg.src = p.dataset.full || img.src;
        lbImg.alt = img.alt || capText;
        lbNote.textContent = '';
      } else {
        lbImg.removeAttribute('src');
        lbImg.alt = '';
        lbNote.textContent = 'Photo slot ready (' + (p.dataset.full || 'images/projects/...') + ')';
      }
      lbCap.textContent = capText;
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

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLb();
        closeNav();
      }
    });
  }
})();