/* =========================================================
   出师
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  Z.router.register('ending', {
    render: function (root) {
      var st = Z.state();
      if (st.level < 20) {
        setTimeout(function () { Z.router.go('hub', {}, { instant: true }); }, 0);
        return;
      }
      Z.addStoryDiary('d9');
      Z.unlockAch('a14');
      var biz = window.ZXBusiness;
      var delivered = biz ? biz.history().length : st.orders.done.length;
      var info = Z.levelInfo(20);
      root.innerHTML =
        '<div class="ending">' +
        '  <div class="ending-bg"></div>' +
        '  <div class="ending-crane">' + A.crane() + '</div>' +
        '  <div class="ending-inner">' +
        '    <div class="ending-kicker">入阁第' + Z.cnNum(st.day) + '日 · 孟冬</div>' +
        '    <h1 class="ending-title">出师</h1>' +
        '    <div class="ending-seal">调香师</div>' +
        '    <p class="ending-text">出师那日没什么仪式。师父把那串头一回做的旧珠还我，颗颗仍留着当年不圆的地方，摸着却比新的还温。七类图鉴翻到底，香料谱满了，香佩谱添了许多页，客人手札里收着各色没说尽的话。</p>' +
        '    <p class="ending-text dim">窗外白鹤掠过远山，一缕细烟直上。册子合上时我想，往后要记的日子还长，不急，一串一串慢慢来就是。</p>' +
        '    <div class="ending-stats">' +
        '      <div><b>' + st.stats.crafts + '</b><span>串珠成佩</span></div>' +
        '      <div><b>' + st.codex.herbs.length + '</b><span>香料谱</span></div>' +
        '      <div><b>' + delivered + '</b><span>客人交付</span></div>' +
        '      <div><b>' + st.diary.length + '</b><span>手札页数</span></div>' +
        '    </div>' +
        '    <div class="ending-actions">' +
        '      <button class="btn primary big" data-act="stay">留在香阁</button>' +
        '      <button class="btn ghost big" data-act="site">回到站点</button>' +
        '    </div>' +
        '    <p class="ending-note">' + U.esc(info.unlock) + '</p>' +
        '  </div>' +
        '</div>';
      root.querySelector('[data-act="stay"]').onclick = function () { Z.router.go('hub'); };
      root.querySelector('[data-act="site"]').onclick = function () { location.href = 'index.html'; };
      Z.sound.chime();
    }
  });
})();
