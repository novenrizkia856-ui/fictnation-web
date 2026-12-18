(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Language (ID is the source text in the HTML) ---------- */
  var EN = window.FN_EN || {};
  var CHAINS = {
    id: {
      tax: {
        steps: ['Pajak naik', 'Rakyat tidak puas', 'Protes muncul', 'Mogok menyebar', 'Kerusuhan, atau kudeta'],
        note: 'Di dalam game, setiap tahap bisa ditelusuri sampai penyebabnya. Kamu bisa bernegosiasi, berkompromi, atau bertindak tegas, dan setiap pilihan ada harganya.'
      },
      port: {
        steps: ['Pelabuhan tersumbat', 'Barang antre', 'Pabrik kehabisan bahan', 'Produksi berhenti', 'Pendapatan turun'],
        note: 'Jalan, gudang, dan pelabuhan punya kapasitas nyata. Barang benar-benar dikirim, dan satu simpul yang macet memperlambat semua yang ada di belakangnya.'
      },
      war: {
        steps: ['Perang dimulai', 'Pangan dan kas terkuras', 'Rumah tangga kekurangan', 'Kebahagiaan turun', 'Krisis dalam negeri'],
        note: 'Pasukan dibangun dari ekonomimu. Perang yang menelan lebih banyak daripada yang sanggup ditanggung ekonomi akan berbalik melukai negaramu sendiri.'
      }
    },
    en: EN.chains
  };

  var lang = 'id';
  var activeChain = 'tax';

  function remember(el, attr, key) {
    var store = 'id' + key;
    if (el.dataset[store] === undefined) {
      el.dataset[store] = attr ? (el.getAttribute(attr) || '') : el.textContent;
    }
    return el.dataset[store];
  }

  function applyLang(next, animate) {
    lang = next === 'en' ? 'en' : 'id';
    doc.lang = lang;

    document.querySelectorAll('[data-i]').forEach(function (el) {
      var src = remember(el, null, 'T');
      var key = el.getAttribute('data-i');
      el.textContent = lang === 'en' && EN[key] ? EN[key] : src;
    });
    document.querySelectorAll('[data-i-alt]').forEach(function (el) {
      var src = remember(el, 'alt', 'A');
      var key = el.getAttribute('data-i-alt');
      el.setAttribute('alt', lang === 'en' && EN[key] ? EN[key] : src);
    });
    document.querySelectorAll('[data-i-label]').forEach(function (el) {
      var src = remember(el, 'aria-label', 'L');
      var key = el.getAttribute('data-i-label');
      el.setAttribute('aria-label', lang === 'en' && EN[key] ? EN[key] : src);
    });

    var title = document.querySelector('title');
    var desc = document.querySelector('meta[name="description"]');
    var mk = doc.getAttribute('data-meta') || 'meta';
    if (!title.dataset.idT) { title.dataset.idT = title.textContent; desc.dataset.idT = desc.getAttribute('content'); }
    title.textContent = lang === 'en' ? EN[mk + '.title'] : title.dataset.idT;
    desc.setAttribute('content', lang === 'en' ? EN[mk + '.desc'] : desc.dataset.idT);

    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });

    renderChain(activeChain, animate);
    try { localStorage.setItem('fn_site_lang', lang); } catch (e) { /* private mode */ }
  }

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.dataset.lang, false); });
  });

  /* ---------- Chain of consequences ---------- */
  var list = document.getElementById('chainList');
  var note = document.getElementById('chainNote');

  function renderChain(key, animate) {
    if (!list || !note) return;
    var data = (CHAINS[lang] || CHAINS.id)[key];
    if (!data) return;
    list.innerHTML = '';
    data.steps.forEach(function (text, i) {
      var li = document.createElement('li');
      li.textContent = text;
      if (animate && !reduceMotion) {
        li.className = 'drop';
        li.style.setProperty('--d', (i * 170) + 'ms');
      }
      list.appendChild(li);
    });
    note.textContent = data.note;
    document.querySelectorAll('.decisions button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.chain === key));
    });
  }

  document.querySelectorAll('.decisions button').forEach(function (b) {
    b.addEventListener('click', function () {
      activeChain = b.dataset.chain;
      renderChain(activeChain, true);
    });
  });

  /* ---------- Screenshot carousel ---------- */
  var rail = document.getElementById('rail');
  var prev = document.getElementById('prev');
  var next = document.getElementById('next');

  function step(dir) {
    if (!rail) return;
    var card = rail.querySelector('.card');
    var gap = parseFloat(getComputedStyle(rail).columnGap) || 16;
    var by = (card ? card.getBoundingClientRect().width + gap : rail.clientWidth * 0.8) * dir;
    rail.scrollBy({ left: by, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  if (rail && prev && next) {
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });

    var updateArrows = function () {
      prev.disabled = rail.scrollLeft < 4;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    };
    rail.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();

    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
  }

  /* ---------- Navigation: hides while scrolling down, returns on the way up ---------- */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var lastY = window.scrollY;

  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    doc.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.querySelectorAll('#menu a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    var down = y > lastY + 4;
    var up = y < lastY - 4;
    if (nav.classList.contains('open')) { lastY = y; return; }
    if (y < 80 || up) nav.classList.remove('hide');
    else if (down) nav.classList.add('hide');
    nav.classList.toggle('solid', y > 8);
    lastY = y;
  }, { passive: true });
  nav.classList.toggle('solid', window.scrollY > 8);

  // Keep a focused link visible even when the bar is tucked away
  nav.addEventListener('focusin', function () { nav.classList.remove('hide'); });

  /* ---------- Guide page: contents list follows the reader ---------- */
  var tocLinks = [].slice.call(document.querySelectorAll('.toc a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
      var current = null;
      Object.keys(byId).forEach(function (id) { if (!current && seen[id]) current = id; });
      if (!current) return;
      tocLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
      byId[current].setAttribute('aria-current', 'true');
    }, { rootMargin: '-15% 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) io.observe(sec);
    });
  }
  // On narrow screens the contents list starts folded so the page opens on the text
  var tocBox = document.getElementById('tocBox');
  if (tocBox && window.matchMedia('(max-width: 999px)').matches) tocBox.open = false;

  /* ---------- Boot ---------- */
  var saved = null;
  try { saved = localStorage.getItem('fn_site_lang'); } catch (e) { /* ignore */ }
  renderChain(activeChain, false);
  if (saved === 'en') applyLang('en', false);

  requestAnimationFrame(function () { doc.classList.add('ready'); });
})();
