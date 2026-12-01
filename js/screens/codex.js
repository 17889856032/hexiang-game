/* =========================================================
   香道图鉴 · 七类
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  var CATS = [
    { key: 'herbs', name: '香料谱', sub: '香材的辨识与性味' },
    { key: 'steps', name: '工序谱', sub: '十一道工的手法' },
    { key: 'formulas', name: '香方谱', sub: '君臣佐使的排布' },
    { key: 'pendants', name: '香佩谱', sub: '自搭的绳色与坠饰' },
    { key: 'culture', name: '文化札记', sub: '时令、香性与典故' },
    { key: 'guests', name: '客人手札', sub: '来客的帖与回话' },
    { key: 'diary', name: '合香手札', sub: '灯下记下的每一页' }
  ];
  var cat = 'herbs';

  function countOf(key) {
    var st = Z.state();
    if (key === 'herbs') return st.codex.herbs.length;
    if (key === 'steps') return st.codex.steps.length;
    if (key === 'formulas') return st.codex.formulas.length + st.formulas.filter(function (f) { return !st.codex.formulas.some(function (c) { return (c.id || c) === f.id; }); }).length;
    if (key === 'pendants') return st.codex.pendants.length;
    if (key === 'culture') return st.codex.culture.length;
    if (key === 'guests') return st.codex.guests.length;
    if (key === 'diary') return st.diary.length;
    return 0;
  }
  function totalOf(key) {
    if (key === 'herbs') return D.HERBS.length;
    if (key === 'steps') return D.STEPS.length;
    if (key === 'formulas') return D.FORMULAS.length + 99;
    if (key === 'pendants') return 99;
    if (key === 'culture') return D.CULTURE.length;
    if (key === 'guests') return D.GUESTS.length;
    if (key === 'diary') return 99;
    return 0;
  }

  function herbCard(h) {
    var got = Z.inCodex('herbs', h.id);
    return '<button class="codex-card herb-mini' + (got ? '' : ' unknown') + '" data-herb="' + h.id + '">' +
      '<span class="cm-art">' + A.herb(h) + '</span>' +
      '<span class="cm-name">' + (got ? U.esc(h.name) : '未识') + '</span>' +
      '<span class="cm-sub">' + (got ? U.esc(h.nature) : '收进香料谱后可见') + '</span>' +
      '</button>';
  }

  function stepCard(s) {
    var got = Z.inCodex('steps', s.id);
    return '<button class="codex-card step-mini' + (got ? '' : ' unknown') + '" data-step="' + s.id + '">' +
      '<span class="cm-no">' + Z.cnNum(s.no) + '</span>' +
      '<span class="cm-name">' + (got ? U.esc(s.name) : '待走') + '</span>' +
      '<span class="cm-sub">' + (got ? U.esc(s.dim) : '走一遍便收录') + '</span>' +
      '</button>';
  }

  function formulaCard(f) {
    var st = Z.state();
    var got = Z.inCodex('formulas', f.id);
    var scent = Z.computeScent(Z.formulaEntries(f));
    var open = Z.formulaUnlocked(f);
    return '<button class="formula-card' + (got ? '' : ' unknown') + '" data-formula="' + f.id + '">' +
      '<div class="fc-top"><span class="fc-name">' + U.esc(f.name) + '</span><span class="tag ' + (open ? 'green' : 'locked') + '">' + (open ? f.method : 'Lv.' + f.lv) + '</span></div>' +
      '<div class="fc-scent">' + U.esc(scent.label) + ' · ' + U.esc(f.scent) + '</div>' +
      '<div class="fc-roles">' + ['君', '臣', '佐', '使'].map(function (r) {
        var names = (f.roles[r] || []).map(function (e) { var h = D.herbById(e.herb); return h ? h.name : e.herb; }).join('、');
        return names ? '<span><i>' + r + '</i>' + U.esc(names) + '</span>' : '';
      }).join('') + '</div>' +
      '<div class="fc-foot">' + (got ? '已收进香方谱' : '尚未试制') + '</div>' +
      '</button>';
  }

  function pendantCard(p) {
    return '<button class="pendant-card" data-pendant="' + p.id + '">' +
      Z.UI.beadString(p, { size: 20 }) +
      '<div class="pc-meta"><b>' + U.esc(p.formulaName || '香佩') + '</b><span>入阁第' + Z.cnNum(p.day || 1) + '日 · ' + (p.count || 18) + '颗</span></div>' +
      '</button>';
  }

  function cultureCard(c) {
    var got = Z.inCodex('culture', c.id);
    return '<button class="culture-card' + (got ? '' : ' unknown') + '" data-culture="' + c.id + '">' +
      '<span class="cc-kicker">文化札记</span>' +
      '<span class="cc-name">' + (got ? U.esc(c.name) : '未记') + '</span>' +
      '<span class="cc-sub">' + (got ? U.esc(c.body.slice(0, 26)) + '…' : '遇着时便记下') + '</span>' +
      '</button>';
  }

  function guestCard(g) {
    var got = Z.inCodex('guests', g.id);
    return '<button class="guest-mini' + (got ? '' : ' unknown') + '" data-guest="' + g.id + '">' +
      '<span class="gm-name">' + U.esc(g.name) + '</span>' +
      '<span class="gm-role">' + U.esc(g.role) + '</span>' +
      '<span class="gm-sub">' + (got ? '已交付 · ' + U.esc(g.prefers) : '尚未接他的帖') + '</span>' +
      '</button>';
  }

  function diaryRow(d) {
    return '<button class="diary-row" data-diary="' + d.id + '">' +
      '<span class="dr-day">' + Z.cnNum(d.day) + '日</span>' +
      '<span class="dr-title">' + U.esc(d.title) + '</span>' +
      '<span class="dr-sub">' + U.esc((d.text || '').slice(0, 22)) + '…</span>' +
      '</button>';
  }

  function renderCat() {
    var st = Z.state();
    if (cat === 'herbs') {
      return '<div class="codex-grid herbs">' + D.HERBS.map(herbCard).join('') + '</div>';
    }
    if (cat === 'steps') {
      return '<div class="codex-grid steps">' + D.STEPS.map(stepCard).join('') + '</div>';
    }
    if (cat === 'formulas') {
      var custom = st.formulas.map(function (f) {
        return formulaCard(Object.assign({}, f, { method: f.method || '水法', lv: 1, scent: f.scent || '', roles: f.roles }));
      });
      return '<div class="codex-grid formulas">' + D.FORMULAS.map(formulaCard).join('') + custom.join('') + '</div>';
    }
    if (cat === 'pendants') {
      if (!st.codex.pendants.length) return empty('香佩谱还空着', '走完十一道工序，串一串，便添一页。');
      return '<div class="codex-grid pendants">' + st.codex.pendants.map(pendantCard).join('') + '</div>';
    }
    if (cat === 'culture') {
      return '<div class="codex-grid culture">' + D.CULTURE.map(cultureCard).join('') + '</div>';
    }
    if (cat === 'guests') {
      return '<div class="codex-grid guests">' + D.GUESTS.map(guestCard).join('') + '</div>';
    }
    if (cat === 'diary') {
      if (!st.diary.length) return empty('手札还空着', '入阁头一日的那页，已在灯下等你。');
      var sorted = st.diary.slice().sort(function (a, b) { return (a.day || 0) - (b.day || 0); });
      return '<div class="diary-rows">' + sorted.map(diaryRow).join('') + '</div>';
    }
    return '';
  }

  function empty(title, text) {
    return '<div class="empty-state">' + A.icon('codex', 42) + '<p><b>' + U.esc(title) + '</b></p><p>' + U.esc(text) + '</p></div>';
  }

  Z.router.register('codex', {
    render: function (root) {
      root.innerHTML =
        '<div class="page codex-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">香道图鉴<small>一格格添满，日子便厚了</small></h1>' +
        '      <p class="page-sub">香料、工序、香方、香佩、札记、来客、手札，七类各归其位。随做随收，不必专程去填。</p>' +
        '    </div>' +
        '    <div class="page-actions"><span class="codex-total">已收 <b>' + CATS.reduce(function (a, c) { return a + countOf(c.key); }, 0) + '</b> 则</span></div>' +
        '  </div>' +
        '  <div class="codex-layout">' +
        '    <nav class="codex-nav">' + CATS.map(function (c) {
          return '<button class="codex-tab' + (cat === c.key ? ' on' : '') + '" data-cat="' + c.key + '">' +
            '<span class="ct-name">' + c.name + '</span>' +
            '<span class="ct-sub">' + c.sub + '</span>' +
            '<em>' + countOf(c.key) + (c.key === 'formulas' || c.key === 'diary' || c.key === 'pendants' ? '' : ' / ' + totalOf(c.key)) + '</em>' +
            '</button>';
        }).join('') + '</nav>' +
        '    <section class="codex-content" id="codex-content">' + renderCat() + '</section>' +
        '  </div>' +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-cat]').forEach(function (b) {
        b.onclick = function () {
          cat = b.getAttribute('data-cat');
          Z.router.refresh();
        };
      });
      bindEntries(root);
    }
  });

  function bindEntries(root) {
    root.querySelectorAll('[data-herb]').forEach(function (b) {
      b.onclick = function () {
        var h = D.herbById(b.getAttribute('data-herb'));
        if (!Z.inCodex('herbs', h.id)) { Z.UI.toast('这一味还没认熟。先去识香里认一认。'); return; }
        Z.UI.modal({
          title: '香料谱 · ' + h.name,
          body:
            '<div class="codex-detail herb">' +
            '<div class="cd-art">' + A.herb(h) + '</div>' +
            '<div class="cd-main">' +
            '<div class="cd-tags"><span class="tag">' + h.tier + '</span><span class="tag green">' + U.esc(h.smell) + '</span><span class="tag">' + U.esc(h.nature) + '</span></div>' +
            '<p class="cd-text">' + U.esc(h.body) + '</p>' +
            '<dl class="cd-dl"><div><dt>外观</dt><dd>' + U.esc(h.look) + '</dd></div><div><dt>产地时令</dt><dd>' + U.esc(h.origin) + '</dd></div><div><dt>常见配伍</dt><dd>' + h.pair.map(U.esc).join('、') + '</dd></div></dl>' +
            '<div class="cd-master">师父一句 · ' + U.esc(h.master) + '</div>' +
            '</div></div>',
          footer: '<button class="btn primary" data-close>合上</button>'
        });
      };
    });
    root.querySelectorAll('[data-step]').forEach(function (b) {
      b.onclick = function () {
        var s = D.stepById(b.getAttribute('data-step'));
        if (!Z.inCodex('steps', s.id)) { Z.UI.toast('这一道还没上过手。'); return; }
        Z.UI.modal({
          title: '工序谱 · ' + s.name,
          body: '<p class="cd-text">' + U.esc(s.body) + '</p>' +
            '<dl class="cd-dl"><div><dt>关键细节</dt><dd>' + U.esc(s.detail) + '</dd></div><div><dt>操作</dt><dd>' + U.esc(s.action) + '</dd></div><div><dt>评第维度</dt><dd>' + U.esc(s.dim) + '</dd></div><div><dt>回缓提示</dt><dd>' + U.esc(s.hint) + '</dd></div></dl>' +
            '<div class="cd-master">师父一句 · ' + U.esc(s.master) + '</div>' +
            '<div class="cd-pic">' + U.esc(s.picture) + '</div>',
          footer: '<button class="btn primary" data-close>合上</button>'
        });
      };
    });
    root.querySelectorAll('[data-formula]').forEach(function (b) {
      b.onclick = function () {
        var f = D.formulaById(b.getAttribute('data-formula')) || Z.state().formulas.filter(function (x) { return x.id === b.getAttribute('data-formula'); })[0];
        if (!f) return;
        var scent = Z.computeScent(Z.formulaEntries(f));
        Z.UI.modal({
          title: '香方谱 · ' + f.name,
          body: '<div class="formula-detail">' +
            '<div class="fd-scent">' + Z.UI.scentScene(scent, { compact: true }) + '</div>' +
            '<div class="fd-main">' +
            '<div class="cd-tags"><span class="tag red">' + U.esc(scent.label) + '</span><span class="tag">' + U.esc(f.scent || '') + '</span><span class="tag">' + U.esc(f.method || '水法') + '</span></div>' +
            '<p class="cd-text">' + U.esc(f.intro || '自家排下的一张方，份数随心意。') + '</p>' +
            '<div class="fd-roles">' + ['君', '臣', '佐', '使'].map(function (r) {
              return '<div class="fd-role"><b>' + r + '</b><span>' + (f.roles[r] || []).map(function (e) {
                var h = D.herbById(e.herb);
                return (h ? h.name : e.herb) + ' ' + e.parts + '份';
              }).join('、') + '</span></div>';
            }).join('') + '</div>' +
            '</div></div>',
          footer: '<button class="btn ghost" data-close>合上</button><button class="btn primary" id="use-formula">照方制珠</button>',
          onMount: function (r, close) {
            r.querySelector('#use-formula').onclick = function () {
              close();
              Z.startCraft(f, f.method || '水法');
            };
          }
        });
      };
    });
    root.querySelectorAll('[data-pendant]').forEach(function (b) {
      b.onclick = function () {
        var p = Z.state().codex.pendants.filter(function (x) { return x.id === b.getAttribute('data-pendant'); })[0];
        if (!p) return;
        Z.UI.modal({
          title: '香佩谱 · ' + (p.formulaName || '香佩'),
          body: '<div class="pendant-detail">' + Z.UI.beadString(p, { size: 28 }) + '</div>' +
            '<dl class="cd-dl"><div><dt>方名</dt><dd>' + U.esc(p.formulaName || '—') + '</dd></div>' +
            '<div><dt>串绳</dt><dd>' + cordName(p.cord) + '</dd></div>' +
            '<div><dt>隔片</dt><dd>' + spacerName(p.spacer) + '</dd></div>' +
            '<div><dt>坠饰</dt><dd>' + tasselName(p.tassel) + '</dd></div>' +
            '<div><dt>珠数</dt><dd>' + (p.count || 18) + ' 颗</dd></div>' +
            '<div><dt>收录</dt><dd>入阁第' + Z.cnNum(p.day || 1) + '日</dd></div></dl>',
          footer: '<button class="btn primary" data-close>合上</button>'
        });
      };
    });
    root.querySelectorAll('[data-culture]').forEach(function (b) {
      b.onclick = function () {
        var c = D.CULTURE.filter(function (x) { return x.id === b.getAttribute('data-culture'); })[0];
        if (!Z.inCodex('culture', c.id)) { Z.UI.toast('这条札记还没遇上。'); return; }
        Z.UI.modal({
          title: '文化札记 · ' + c.name,
          body: '<p class="cd-text">' + U.esc(c.body) + '</p><div class="cd-master">师父一句 · ' + U.esc(c.master) + '</div><div class="cd-pic">' + U.esc(c.picture) + '</div>',
          footer: '<button class="btn primary" data-close>合上</button>'
        });
      };
    });
    root.querySelectorAll('[data-guest]').forEach(function (b) {
      b.onclick = function () {
        var g = D.guestById(b.getAttribute('data-guest'));
        if (!Z.inCodex('guests', g.id)) { Z.UI.toast('这位客人还没来过。'); return; }
        Z.UI.modal({
          title: '客人手札 · ' + g.name,
          body: '<p class="cd-text">' + U.esc(g.lines[0]) + '</p><dl class="cd-dl"><div><dt>身份</dt><dd>' + U.esc(g.role) + '</dd></div><div><dt>来意</dt><dd>' + U.esc(g.wish) + '</dd></div><div><dt>偏好</dt><dd>' + U.esc(g.prefers) + '</dd></div></dl><div class="cd-master">' + U.esc(g.receive) + '</div>',
          footer: '<button class="btn primary" data-close>合上</button>'
        });
      };
    });
    root.querySelectorAll('[data-diary]').forEach(function (b) {
      b.onclick = function () { Z.router.go('diary', { id: b.getAttribute('data-diary') }); };
    });
  }

  function cordName(id) { var c = D.AUX.cords.filter(function (x) { return x.id === id; })[0]; return c ? c.name : '素麻'; }
  function spacerName(id) { var c = D.AUX.spacers.filter(function (x) { return x.id === id; })[0]; return c ? c.name : '玉珠'; }
  function tasselName(id) { var c = D.AUX.tassels.filter(function (x) { return x.id === id; })[0]; return c ? c.name : '无坠'; }
})();
