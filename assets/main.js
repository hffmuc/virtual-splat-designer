/* Virtual Splat Designer, project page. Small progressive enhancements only:
   the page works fully without this script. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Demo video: no autoplay with reduced motion, pause while off screen ---- */
  var video = document.querySelector('.demo-video');
  if (video) {
    if (reduceMotion) {
      video.removeAttribute('autoplay');
      video.pause();
    } else if ('IntersectionObserver' in window) {
      var pausedByUser = false;
      var pausedByScroll = false;
      video.addEventListener('pause', function () { if (!pausedByScroll) { pausedByUser = true; } });
      video.addEventListener('play', function () { pausedByUser = false; pausedByScroll = false; });
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && pausedByScroll && !pausedByUser) {
          var p = video.play();
          if (p && p.catch) { p.catch(function () {}); }
        } else if (!visible && !video.paused) {
          pausedByScroll = true;
          video.pause();
        }
      }, { threshold: 0.2 }).observe(video);
    }
  }

  /* ---- Section navigation: highlight the section in view ----
     Two steps share a row on wide screens, so both are highlighted together. */
  var nav = document.querySelector('.sitenav-inner');
  if (nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var currentKey = '';
    var ticking = false;

    var update = function () {
      ticking = false;
      var line = nav.getBoundingClientRect().bottom + 40;
      var tops = targets.map(function (t) { return t ? t.getBoundingClientRect().top : Infinity; });
      var last = -1;
      for (var i = 0; i < tops.length; i++) { if (tops[i] <= line) { last = i; } }
      var active = [];
      if (last > -1) {
        for (var j = 0; j < tops.length; j++) { if (Math.abs(tops[j] - tops[last]) < 4) { active.push(j); } }
      }
      var key = active.join(',');
      if (key === currentKey) { return; }
      currentKey = key;
      links.forEach(function (link, index) {
        var on = active.indexOf(index) > -1;
        link.classList.toggle('is-current', on);
        if (on && index === active[0]) { link.setAttribute('aria-current', 'true'); } else { link.removeAttribute('aria-current'); }
      });
      if (active.length && nav.scrollWidth > nav.clientWidth) {
        var first = links[active[0]];
        var left = first.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft - (nav.clientWidth - first.offsetWidth) / 2;
        nav.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };

    var onScroll = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ---- Copy BibTeX ---- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (button) {
    var label = button.querySelector('span');
    var source = document.querySelector(button.getAttribute('data-copy'));
    if (!source) { return; }

    var done = function (ok) {
      if (label) { label.textContent = ok ? 'Copied' : 'Press Ctrl+C'; }
      button.classList.toggle('is-done', ok);
      window.setTimeout(function () {
        if (label) { label.textContent = 'Copy'; }
        button.classList.remove('is-done');
      }, 2000);
    };

    button.addEventListener('click', function () {
      var text = source.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { selectText(source); done(false); });
      } else {
        selectText(source);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        done(ok);
      }
    });
  });

  function selectText(node) {
    var range = document.createRange();
    range.selectNodeContents(node);
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
})();
