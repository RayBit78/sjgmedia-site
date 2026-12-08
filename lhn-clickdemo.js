/* LHN click-through demo – vanilla JS, no dependencies.
   Steps come from the <img> elements in the stage and the point <button>s in the list (same order). */
(function () {
  'use strict';
  function init(root) {
    var stage = root.querySelector('.lhn-cd-stage');
    var imgs = Array.prototype.slice.call(stage.querySelectorAll('img'));
    var points = Array.prototype.slice.call(root.querySelectorAll('.lhn-cd-point'));
    var back = root.querySelector('[data-cd-back]');
    var next = root.querySelector('[data-cd-next]');
    var count = root.querySelector('.lhn-cd-count');
    var now = root.querySelector('.lhn-cd-now');
    var total = imgs.length;
    if (!total || points.length !== total) { return; }
    var phone = root.querySelector('.lhn-cd-phone');
    var cur = -1;

    function preload(i) {
      if (i < 0 || i >= total) { return; }
      var im = imgs[i];
      if (im.loading === 'lazy') { im.loading = 'eager'; }
    }

    function show(i, opts) {
      opts = opts || {};
      i = Math.max(0, Math.min(total - 1, i));
      if (i === cur) { reveal(opts); return; }
      cur = i;
      imgs.forEach(function (im, k) {
        im.classList.toggle('is-on', k === i);
        if (k === i) { im.removeAttribute('aria-hidden'); } else { im.setAttribute('aria-hidden', 'true'); }
      });
      points.forEach(function (b, k) {
        if (k === i) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); }
      });
      count.textContent = (i + 1) + ' of ' + total;
      var grp = points[i].getAttribute('data-group') || '';
      var cap = points[i].getAttribute('data-caption') || '';
      now.innerHTML = '';
      var b = document.createElement('b');
      b.textContent = grp;
      now.appendChild(b);
      now.appendChild(document.createTextNode(grp ? ' – ' + cap : cap));
      phone.classList.toggle('is-land-step', imgs[i].classList.contains('is-land'));
      back.disabled = (i === 0);
      next.disabled = (i === total - 1);
      preload(i + 1); preload(i - 1);
      // Keep the glowing point visible in the list when stepping with Next / Back / keys / swipe
      if (!opts.fromPoint) {
        var pr = points[i].getBoundingClientRect();
        if (pr.top < 0 || pr.bottom > window.innerHeight) {
          points[i].scrollIntoView({ block: 'center', behavior: 'auto' });
        }
      }
      reveal(opts);
    }

    function reveal(opts) {
      if (!opts.revealPhone) { return; }
      // On a phone-sized screen, bring the app screen and its buttons back into view after a point is tapped.
      // Deferred so it runs after the browser's own "scroll the focused button into view".
      setTimeout(function () {
        var r = stage.getBoundingClientRect();
        var c = root.querySelector('.lhn-cd-controls').getBoundingClientRect();
        if (r.top < 0 || c.bottom > window.innerHeight) {
          stage.scrollIntoView({ block: 'start', behavior: 'auto' });
        }
      }, 0);
    }

    back.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { show(cur + 1); });
    points.forEach(function (btn, k) {
      btn.addEventListener('click', function () {
        var small = window.matchMedia('(max-width: 859px)').matches;
        show(k, { revealPhone: small, fromPoint: true });
      });
    });

    // Arrow keys (only while focus is inside the demo, so page scrolling with arrows still works elsewhere)
    root.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) { return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
      else if (e.key === 'Home' && e.target === stage) { e.preventDefault(); show(0); }
      else if (e.key === 'End' && e.target === stage) { e.preventDefault(); show(total - 1); }
    });

    // Swipe on the phone (touch or pen); horizontal swipes only, vertical scrolls the page
    var sx = 0, sy = 0, st = 0, tracking = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') { return; }
      tracking = true; sx = e.clientX; sy = e.clientY; st = Date.now();
    });
    stage.addEventListener('pointerup', function (e) {
      if (!tracking) { return; }
      tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Date.now() - st > 1200) { return; }
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) { show(cur + 1); } else { show(cur - 1); }
      }
    });
    stage.addEventListener('pointercancel', function () { tracking = false; });

    show(0);
  }
  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-lhn-clickdemo]'), init);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); } else { boot(); }
})();
