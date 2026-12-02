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

  function boot() {
    initReveal();
    initMenu();
    initLang();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
