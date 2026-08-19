/* Local JunkMan — main.js (multi-page, iOS Safari safe) */
(function() {
  'use strict';

  // ── Burger / mobile nav ──
  var burger   = document.querySelector('.burger');
  var mobNav   = document.querySelector('.mobile-nav');
  var mobClose = document.querySelector('.mob-close-btn');

  function openNav() {
    if (!mobNav) return;
    mobNav.classList.add('is-open');
    if (burger) burger.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    if (!mobNav) return;
    mobNav.classList.remove('is-open');
    if (burger) burger.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (burger) {
    burger.addEventListener('click', function() {
      mobNav && mobNav.classList.contains('is-open') ? closeNav() : openNav();
    });
  }
  if (mobClose) mobClose.addEventListener('click', closeNav);
  if (mobNav) {
    mobNav.addEventListener('click', function(e) {
      if (e.target === mobNav) closeNav();
    });
  }

  // ── Mark active nav link based on current URL ──
  var path = window.location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('.main-nav a').forEach(function(a) {
    var href = (a.getAttribute('href') || '').replace(/\/$/, '') || '/';
    if (href === path || (href !== '' && href !== '/' && path.indexOf(href) === 0)) {
      a.classList.add('active');
    }
  });

  // ── FAQ accordion ──
  document.querySelectorAll('.faq-item').forEach(function(faq) {
    faq.addEventListener('toggle', function() {
      if (this.open) {
        document.querySelectorAll('.faq-item').forEach(function(other) {
          if (other !== faq) other.open = false;
        });
      }
    });
  });

  // ── Ticker pause on hover ──
  var ticker = document.querySelector('.ticker');
  if (ticker && ticker.parentElement) {
    ticker.parentElement.addEventListener('mouseenter', function() {
      ticker.style.animationPlayState = 'paused';
    });
    ticker.parentElement.addEventListener('mouseleave', function() {
      ticker.style.animationPlayState = 'running';
    });
  }

  // ── Hero video ──
  // The two <video> elements carry no autoplay attribute on purpose: autoplay
  // overrides preload="none" and makes the hidden orientation download too,
  // which cost every desktop visitor the mobile clip as well. JS owns playback
  // so exactly one asset is ever fetched.
  var heroWide = document.querySelector('.hero-video--wide');
  var heroTall = document.querySelector('.hero-video--tall');

  if (heroWide || heroTall) {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    var FADE = 0.7;              // seconds of dissolve at the loop point
    var heroInView = true;

    function motionOff() { return !!(reduceMotion && reduceMotion.matches); }
    function shown(v) { return v && v.offsetParent !== null; }
    function activeVideo() { return shown(heroWide) ? heroWide : (shown(heroTall) ? heroTall : null); }

    function safePlay(v) {
      var r = v.play();
      if (r && typeof r.catch === 'function') r.catch(function() {});
    }

    function unload(v) {
      if (!v) return;
      v.pause();
      v.style.opacity = '';
    }

    // Dissolve the tail into the head. The poster is the encoded clip's exact
    // first frame, so fading through it hides the restart entirely.
    function attachFade(v) {
      if (v.__fadeBound) return;
      v.__fadeBound = true;
      // Fade OUT only. The poster sitting behind the video is the encoded
      // clip's exact first frame, so dissolving into it and then snapping back
      // to full opacity at t=0 is invisible. Fading *in* as well would leave the
      // clip transparent at t=0, which looks like a stall if playback is blocked.
      v.addEventListener('timeupdate', function() {
        if (!v.duration || !isFinite(v.duration)) return;
        var remaining = v.duration - v.currentTime;
        v.style.opacity = remaining <= FADE
          ? Math.max(0, remaining / FADE).toFixed(3)
          : '1';
      });
    }

    function sync() {
      if (motionOff()) {                       // poster only, fetch nothing
        [heroWide, heroTall].forEach(function(v) {
          if (!v) return;
          v.pause();
          while (v.firstChild) v.removeChild(v.firstChild);
        });
        return;
      }
      var v = activeVideo();
      [heroWide, heroTall].forEach(function(o) { if (o && o !== v) unload(o); });
      if (!v || !heroInView) return;
      attachFade(v);
      if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
      safePlay(v);
    }

    sync();

    // Re-evaluate when the layout crosses the orientation breakpoint.
    var resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(sync, 200);
    });

    if (reduceMotion) {
      var onPref = sync;
      reduceMotion.addEventListener ? reduceMotion.addEventListener('change', onPref)
                                    : reduceMotion.addListener(onPref);
    }

    // Stop decoding once the hero scrolls away; resume when it returns.
    var heroSection = document.querySelector('.hero--video');
    if (heroSection && 'IntersectionObserver' in window) {
      new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          heroInView = entry.isIntersecting;
          if (!heroInView) { var a = activeVideo(); if (a) a.pause(); }
          else sync();
        });
      }, { threshold: 0.05 }).observe(heroSection);
    }
  }

  // ── Contact form ──
  // Real submissions are handled by the form action in contact/index.html.
  // Do not preventDefault here, or the email submission will not send.
  var form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', function() {
      var btn = this.querySelector('button[type="submit"]');
      if (!btn) return;
      btn.textContent = 'Sending request...';
      btn.disabled = true;
    });
  }

})();
