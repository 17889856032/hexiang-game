/* =========================================================
   合香手札
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  Z.router.register('diary', {
    render: function (root, params) {
      var st = Z.state();
      var pages = st.diary.slice().sort(function (a, b) { return (a.day || 0) - (b.day || 0); });
      if (!pages.length) {
        root.innerHTML = '<div class="page"><div class="empty-state">' + A.icon('diary', 42) +
          '<p>手札还空着。入阁头一日，师父把册子推到你面前。</p><button class="btn primary" data-go="hub">回香阁</button></div></div>';
        root.querySelector('[data-go]').onclick = function () { Z.router.go('hub'); };
        return;
      }
      var selId = params && params.id;
      var sel = pages.filter(function (p) { return p.id === selId; })[0] || pages[pages.length - 1];
      var idx = pages.indexOf(sel);

      root.innerHTML =
        '<div class="page diary-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">合香手札<small>每夜灯下记一页，日子久了自成一册</small></h1>' +
        '      <p class="page-sub">共 <b>' + pages.length + '</b> 页 · 今日所习、师父一句、自我记述，与当日的配比评语都收在同一页里。</p>' +
        '    </div>' +
        '    <div class="page-actions">' +
        '      <button class="btn small ghost" data-nav="prev" ' + (idx === 0 ? 'disabled' : '') + '>前一页</button>' +
        '      <button class="btn small ghost" data-nav="next" ' + (idx === pages.length - 1 ? 'disabled' : '') + '>后一页</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="diary-book">' +
        '    <aside class="diary-index">' +
        '      <div class="di-index-title">册页</div>' +
        pages.map(function (p, i) {
          return '<button class="di-item' + (p === sel ? ' on' : '') + '" data-page="' + p.id + '">' +
            '<span class="di-no">' + Z.cnNum(p.day || i + 1) + '</span>' +
            '<span class="di-title">' + U.esc(p.title) + '</span>' +
            '<span class="di-w">' + U.esc(p.weather || '') + '</span>' +
            '</button>';
        }).join('') +
        '    </aside>' +
        '    <article class="diary-sheet">' +
        '      <div class="ds-rule"></div>' +
        '      <header class="ds-head">' +
        '        <div class="ds-date">' + Z.cnNum(sel.day || 1) + '日 · ' + U.esc(sel.weather || '晴') + '</div>' +
        '        <h2 class="ds-title">' + U.esc(sel.title) + '</h2>' +
        '        <div class="ds-line"></div>' +
        '      </header>' +
        '      <div class="ds-block">' +
        '        <span class="ds-label">今日所习</span>' +
        '        <p class="ds-learned">' + U.esc(sel.learned || '—') + '</p>' +
        '      </div>' +
        '      <div class="ds-block main">' +
        '        <span class="ds-label">自我记述</span>' +
        '        <p class="ds-text">' + U.esc(sel.text) + '</p>' +
        '      </div>' +
        '      <div class="ds-block master">' +
        '        <span class="ds-label">师父一句</span>' +
        '        <p class="ds-master">「' + U.esc(sel.master || '慢慢来。') + '」</p>' +
        '      </div>' +
        (sel.extras ? '<div class="ds-extra">' +
          '<span class="ds-label">随页附记</span>' +
          '<div class="ds-extra-grid">' +
          (sel.extras.ratio ? '<div><i>配比</i>' + U.esc(sel.extras.ratio) + '</div>' : '') +
          (sel.extras.grade ? '<div><i>工序评第</i>' + U.esc(sel.extras.grade) + ' · ' + (sel.extras.stars || 0) + ' 星</div>' : '') +
          (sel.extras.pendant ? '<div><i>香佩</i>' + U.esc(sel.extras.pendant) + '</div>' : '') +
          (sel.extras.guest ? '<div class="span2"><i>来客回话</i>' + U.esc(sel.extras.guest) + '</div>' : '') +
          (sel.extras.settle ? '<div><i>账目</i>' + U.esc(sel.extras.settle) + '</div>' : '') +
          (sel.extras.steps ? '<div><i>所走工序</i>' + U.esc(sel.extras.steps) + '</div>' : '') +
          '</div></div>' : '') +
        '      <div class="ds-foot"><span>珠事香宜 · 合香手札</span><span class="ds-seal">香</span></div>' +
        '    </article>' +
        '  </div>' +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-page]').forEach(function (b) {
        b.onclick = function () { Z.router.go('diary', { id: b.getAttribute('data-page') }); };
      });
      var prev = root.querySelector('[data-nav="prev"]');
      var next = root.querySelector('[data-nav="next"]');
      if (prev) prev.onclick = function () { if (idx > 0) Z.router.go('diary', { id: pages[idx - 1].id }); };
      if (next) next.onclick = function () { if (idx < pages.length - 1) Z.router.go('diary', { id: pages[idx + 1].id }); };
    }
  });
})();
