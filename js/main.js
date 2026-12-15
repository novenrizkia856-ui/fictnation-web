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
    if (!title.dataset.idT) { title.dataset.idT = title.textContent; desc.dataset.idT = desc.getAttribute('content'); }
    title.textContent = lang === 'en' ? EN['meta.title'] : title.dataset.idT;
    desc.setAttribute('content', lang === 'en' ? EN['meta.desc'] : desc.dataset.idT);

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

  /* ---------- Screenshot viewer (tabs) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t, false); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Hero: the camera pulls back from one province ---------- */
  var hero = document.getElementById('beranda');
  var img = document.getElementById('heroMap');
  var ping = document.getElementById('heroPing');
  var SRC_W = 1600, SRC_H = 900;
  var PX = 787, PY = 560;      // the green province in the source image
  var ANCHOR_X = 0.68;         // where the province should sit across the hero
  var ANCHOR_Y = 0.42;
  var ZOOM = 1.18;             // a little extra size gives the image room to shift

  function layoutMap() {
    var w = hero.clientWidth, h = hero.clientHeight;
    var s = Math.max(w / SRC_W, h / SRC_H) * ZOOM;
    var iw = SRC_W * s, ih = SRC_H * s;
    var left = Math.min(0, Math.max(w - iw, w * ANCHOR_X - PX * s));
    var top = Math.min(0, Math.max(h - ih, h * ANCHOR_Y - PY * s));
    img.style.width = iw + 'px';
    img.style.height = ih + 'px';
    img.style.left = left + 'px';
    img.style.top = top + 'px';
    img.style.setProperty('--ox', (PX * s) + 'px');
    img.style.setProperty('--oy', (PY * s) + 'px');
    ping.style.left = (left + PX * s) + 'px';
    ping.style.top = (top + PY * s) + 'px';
  }

  layoutMap();
  window.addEventListener('resize', layoutMap);

  var started = false;
  function start() {
    if (started) return;
    started = true;
    layoutMap();
    hero.classList.add('go');
  }
  if (reduceMotion) {
    hero.classList.add('go', 'still');
  } else if (img.complete && img.naturalWidth) {
    start();
  } else {
    img.addEventListener('load', start);
    img.addEventListener('error', start);
    setTimeout(start, 1800);
  }

  /* ---------- Boot ---------- */
  var saved = null;
  try { saved = localStorage.getItem('fn_site_lang'); } catch (e) { /* ignore */ }
  renderChain(activeChain, false);
  if (saved === 'en') applyLang('en', false);
})();
