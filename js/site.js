/* =========================================================
   站点脚本
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  /* ---------- 白鹤 ---------- */
  var crane = $('#heroCrane');
  if (crane) crane.innerHTML = A.crane();

  /* ---------- 导航 ---------- */
  var nav = $('#nav');
  var onScroll = function () {
    if (window.scrollY > 40) nav.classList.add('solid');
    else nav.classList.remove('solid');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var toggle = $('#navToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- 工序 ---------- */
  var processEl = $('#process');
  if (processEl) {
    processEl.innerHTML = D.STEPS.map(function (s, i) {
      var pct = s.weight ? Math.max(8, Math.round(s.weight / 18 * 100)) : 0;
      return '<article class="process-item reveal">' +
        '<div class="process-no">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</div>' +
        '<div class="process-main"><h3>' + esc(s.name) + '</h3><p>' + esc(s.detail) + '</p></div>' +
        '<div class="process-weight">' + (s.weight ? '权重 ' + s.weight : '仅收录') + '<i><b style="width:' + pct + '%"></b></i></div>' +
        '</article>';
    }).join('');
  }

  /* ---------- 香材 ---------- */
  var herbGrid = $('#herbGrid');
  var tier = 'all';
  function renderHerbs() {
    if (!herbGrid) return;
    herbGrid.innerHTML = D.HERBS.filter(function (h) {
      return tier === 'all' || h.tier === tier;
    }).map(function (h) {
      return '<button class="herb-card reveal" data-herb="' + h.id + '">' +
        A.herb(h) +
        '<span class="herb-card-body">' +
        '<span class="herb-card-name">' + esc(h.name) + '<em class="tier ' + (h.tier === '基础' ? '' : h.tier === '进阶' ? 'mid' : 'rare') + '">' + h.tier + '</em></span>' +
        '<span class="herb-card-look">' + esc(h.look) + '</span>' +
        '</span></button>';
    }).join('');
    bindHerbs();
    observeReveals();
  }
  function bindHerbs() {
    $$('[data-herb]', herbGrid).forEach(function (b) {
      b.addEventListener('click', function () {
        var h = D.herbById(b.getAttribute('data-herb'));
        openHerb(h);
      });
    });
  }
  var filterEl = $('#herbFilter');
  if (filterEl) {
    filterEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tier]');
      if (!b) return;
      tier = b.getAttribute('data-tier');
      $$('button', filterEl).forEach(function (x) { x.classList.toggle('on', x === b); });
      renderHerbs();
    });
  }
  renderHerbs();

  /* ---------- 香方 ---------- */
  var formulaGrid = $('#formulaGrid');
  if (formulaGrid) {
    formulaGrid.innerHTML = D.FORMULAS.map(function (f) {
      return '<article class="formula-card reveal">' +
        '<div class="formula-top"><span class="formula-name">' + esc(f.name) + '</span><span class="formula-method">' + esc(f.method) + '</span></div>' +
        '<div class="formula-scent">' + esc(f.scent) + '</div>' +
        '<div class="formula-roles">' + ['君', '臣', '佐', '使'].map(function (r) {
          var names = (f.roles[r] || []).map(function (e) { var h = D.herbById(e.herb); return h ? h.name : e.herb; }).join('、');
          return names ? '<div class="formula-role"><b>' + r + '</b><span>' + esc(names) + '　' + (f.roles[r].length === 1 ? f.roles[r][0].parts + ' 份' : '') + '</span></div>' : '';
        }).join('') + '</div>' +
        '<div class="formula-foot"><span>适配 · ' + esc((f.guests || []).join('、')) + '</span><span>Lv.' + f.lv + '</span></div>' +
        '</article>';
    }).join('');
  }

  /* ---------- 手札 ---------- */
  var pagesEl = $('#diaryPages');
  if (pagesEl) {
    var cn = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    var cnNum = function (n) {
      if (n <= 10) return cn[n];
      if (n < 20) return '十' + cn[n - 10];
      if (n === 20) return '二十';
      if (n < 30) return '二十' + cn[n - 20];
      return String(n);
    };
    [D.STORY_DIARY[0], D.STORY_DIARY[2], D.STORY_DIARY[8]].forEach(function (p) {
      pagesEl.innerHTML += '<article class="diary-page reveal">' +
        '<div class="diary-page-date">入阁第' + cnNum(p.day) + '日 · ' + esc(p.weather) + '</div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p>' + esc(p.text.slice(0, 118)) + '……</p>' +
        '<span class="diary-page-seal">香</span>' +
        '</article>';
    });
  }

  /* ---------- 来客 ---------- */
  var quotesEl = $('#guestQuotes');
  if (quotesEl) {
    quotesEl.innerHTML = D.GUESTS.slice(1).map(function (g) {
      return '<div class="guest-quote reveal"><p>「' + esc(g.lines[0]) + '」</p><span>' + esc(g.name) + ' · ' + esc(g.role) + '</span></div>';
    }).join('');
  }

  /* ---------- 弹窗 ---------- */
  var layer = $('#modalLayer');
  function openHerb(h) {
    var tags = '<span>' + esc(h.tier) + '</span><span>' + esc(h.nature) + '</span><span>' + esc(h.smell) + '</span><span>' + esc(h.origin) + '</span>';
    layer.innerHTML = '<div class="modal-backdrop">' +
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(h.name) + '">' +
      '<button class="modal-close" aria-label="关闭">×</button>' +
      '<div class="modal-art">' + A.herb(h) + '</div>' +
      '<h3>' + esc(h.name) + '</h3>' +
      '<div class="modal-tags">' + tags + '</div>' +
      '<p>' + esc(h.body) + '</p>' +
      '<dl><div><dt>外观</dt><dd>' + esc(h.look) + '</dd></div>' +
      '<div><dt>常见配伍</dt><dd>' + h.pair.map(esc).join('、') + '</dd></div>' +
      '<div><dt>辨识要点</dt><dd>' + esc(h.look) + '；' + esc(h.smell) + '。</dd></div></dl>' +
      '<div class="master">师父一句 · ' + esc(h.master) + '</div>' +
      (h.photo ? '<img class="modal-img" src="' + h.photo + '" alt="' + esc(h.name) + '干料原貌">' : '') +
      '</div></div>';
    var wrap = layer.firstChild;
    requestAnimationFrame(function () { wrap.classList.add('in'); });
    var close = function () {
      wrap.classList.remove('in');
      setTimeout(function () { layer.innerHTML = ''; }, 280);
    };
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    $('.modal-close', wrap).addEventListener('click', close);
    document.addEventListener('keydown', function escClose(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escClose); }
    });
  }

  /* ---------- 入场 ---------- */
  var observer = null;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            observer.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    $$('.reveal:not(.in)').forEach(function (el) { observer.observe(el); });
  }
  observeReveals();
})();
