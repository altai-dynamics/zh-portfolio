/* Портфолио zh.altaidynamics.kz — поведение.
   Без этого файла страница остаётся рабочей: английский текст, навигация
   и ссылки на месте. Всё ниже — прогрессивное улучшение (MASTER_DESIGN_SPEC §14.1). */
(function () {
  'use strict';

  var d = document;
  var root = d.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── Появление редакционных блоков ───────────────────── */
  function initReveal() {
    var items = d.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.remove('reveal-hidden');
      return;
    }
    root.classList.add('js-anim');
    for (var j = 0; j < items.length; j++) items[j].classList.add('reveal-hidden');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-hidden');
        entry.target.classList.add('reveal-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px 160px 0px', threshold: 0.12 });

    for (var k = 0; k < items.length; k++) io.observe(items[k]);

    /* Страховка: если наблюдатель почему-то не сработал (быстрый переход
       по якорю, отключённый observer, нестандартный скролл), через 6 секунд
       показываем всё. Текст не должен оставаться скрытым (§13.3). */
    setTimeout(function () {
      var left = d.querySelectorAll('.reveal-hidden');
      for (var n = 0; n < left.length; n++) {
        left[n].classList.remove('reveal-hidden');
        left[n].classList.add('reveal-in');
      }
      if (io.disconnect) io.disconnect();
    }, 6000);
  }

  /* ── Мобильное меню ──────────────────────────────────── */
  function initMenu() {
    var btn = d.querySelector('.site-menu-btn');
    var panel = d.getElementById('mobile-nav');
    if (!btn || !panel) return;

    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
      panel.classList.toggle('is-open', open);
    }

    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });
    var wide = window.matchMedia('(min-width: 921px)');
    var onChange = function (e) { if (e.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onChange);
    else wide.addListener(onChange);
  }

  /* ── Языки ───────────────────────────────────────────── */
  function initLang() {
    var dicts = window.PORTFOLIO_I18N;
    if (!dicts) return;

    var wrap = d.querySelector('[data-lang]');
    var toggle = d.querySelector('[data-lang-toggle]');
    var current = d.querySelector('[data-lang-current]');
    var menu = d.querySelector('.lang-menu');
    var options = d.querySelectorAll('[data-lang-choice]');
    var desc = d.querySelector('meta[name="description"]');
    var nav = d.querySelector('.site-nav');
    var labels = { en: 'EN', ru: 'RU', kk: 'ҚАЗ', zh: '中文' };

    function apply(code) {
      var dict = dicts[code] || dicts.en;
      d.body.classList.add('lang-swap');
      setTimeout(function () { d.body.classList.remove('lang-swap'); }, 160);
      d.querySelectorAll('[data-i18n]').forEach(function (el) {
        var value = dict.strings[el.getAttribute('data-i18n')];
        if (value) el.textContent = value;
      });
      root.setAttribute('lang', dict.lang);
      d.title = dict.title;
      if (desc) desc.setAttribute('content', dict.description);
      if (nav) nav.setAttribute('aria-label', dict.navLabel);
      if (toggle) toggle.setAttribute('aria-label', dict.langLabel);
      if (current) current.textContent = labels[code] || code.toUpperCase();
      options.forEach(function (opt) {
        var on = opt.getAttribute('data-lang-choice') === code;
        opt.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      try { localStorage.setItem('zh-portfolio-lang', code); } catch (err) {}
      var url = new URL(window.location.href);
      if (code === 'en') url.searchParams.delete('lang');
      else url.searchParams.set('lang', code);
      history.replaceState(null, '', url);
    }

    var stored = null;
    try { stored = localStorage.getItem('zh-portfolio-lang'); } catch (err) {}
    var fromUrl = new URL(window.location.href).searchParams.get('lang');
    var initial = [fromUrl, stored].filter(function (c) { return c && dicts[c]; })[0] || 'en';
    apply(initial);

    if (!wrap || !toggle || !menu) return;

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.hidden = !open;
    }

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    options.forEach(function (opt) {
      opt.addEventListener('click', function () {
        apply(opt.getAttribute('data-lang-choice'));
        setMenu(false);
        toggle.focus();
      });
      opt.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          apply(opt.getAttribute('data-lang-choice'));
          setMenu(false);
          toggle.focus();
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var list = Array.prototype.slice.call(options);
          var idx = list.indexOf(opt);
          var next = e.key === 'ArrowDown' ? list[(idx + 1) % list.length] : list[(idx - 1 + list.length) % list.length];
          next.focus();
        }
        if (e.key === 'Escape') { setMenu(false); toggle.focus(); }
      });
    });

    d.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) setMenu(false);
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ── Каскад: --i для соседей внутри секции ───────────── */
  function initStagger() {
    d.querySelectorAll('section').forEach(function (section) {
      var items = section.querySelectorAll('[data-reveal]');
      for (var i = 0; i < items.length; i++) {
        items[i].style.setProperty('--i', String(Math.min(i, 5)));
      }
    });
  }

  /* ── Шапка: состояние после прокрутки ────────────────── */
  function initHeaderState() {
    var update = function () {
      d.body.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ── Активный раздел в навигации ─────────────────────── */
  function initActiveNav() {
    var links = Array.prototype.slice.call(d.querySelectorAll('.site-nav a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    var sections = [];
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = d.getElementById(id);
      if (sec) { map[id] = a; sections.push(sec); }
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var active = map[entry.target.id];
        if (active) active.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    sections.forEach(function (sec) { io.observe(sec); });
  }

  /* ── Altai Field: параллакс по курсору ───────────────────
     Только тонкий указатель, широкий экран и разрешённое движение.
     Трансформация живёт в одном rAF, работа останавливается, когда
     герой вне вида или вкладка скрыта. */
  function initParallax() {
    var img = d.querySelector('.field-band img');
    var hero = d.querySelector('.hero');
    if (!img || !hero) return;
    if (reduceMotion.matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (!window.matchMedia('(min-width: 921px)').matches) return;

    var targetX = 0, targetY = 0, curX = 0, curY = 0;
    var raf = null, visible = true;

    function render() {
      raf = null;
      if (!visible) return;
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      img.style.transform = 'translate3d(' + curX.toFixed(2) + 'px,' + curY.toFixed(2) + 'px,0) scale(1.04)';
      if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) schedule();
    }

    function schedule() {
      if (raf === null) raf = requestAnimationFrame(render);
    }

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      targetX = ((e.clientX - r.left) / r.width - 0.5) * -24;
      targetY = ((e.clientY - r.top) / r.height - 0.5) * -16;
      schedule();
    }, { passive: true });

    hero.addEventListener('pointerleave', function () {
      targetX = 0; targetY = 0; schedule();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) schedule();
      }, { threshold: 0 }).observe(hero);
    }

    d.addEventListener('visibilitychange', function () {
      if (d.hidden && raf !== null) { cancelAnimationFrame(raf); raf = null; }
      else if (!d.hidden) schedule();
    });
  }

  function boot() {
    initReveal();
    initStagger();
    initHeaderState();
    initActiveNav();
    initParallax();
    initMenu();
    initLang();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
