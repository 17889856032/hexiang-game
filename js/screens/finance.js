/* =========================================================
   账房 · 收支与季末
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;
  var B = window.ZXBusiness;

  var TYPE = { sale: '进账', cost: '料钱', stock: '进料', expense: '开销', tax: '季税', story: '剧情' };
  function signed(n) { return n > 0 ? '+' + n : n < 0 ? '-' + Math.abs(n) : '0'; }

  Z.router.register('finance', {
    render: function (root) {
      var b = B.data();
      var q = b.q;
      var todayExpense = B.dailyExpense();
      var todayProfit = b.today.revenue - b.today.cost - todayExpense;
      var qProfit = q.revenue - q.cost - q.expense - q.tax;
      root.innerHTML =
        '<div class="page finance-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">账房<small>一本一利，都记在册上</small></h1>' +
        '      <p class="page-sub">' + B.dayLabel() + ' · 本季已过 ' + b.day + ' / 30 日。房租灯油每日 ' + todayExpense + ' 文，季末再抽 8% 季税。</p>' +
        '    </div>' +
        '    <div class="page-actions">' +
        '      <span class="market-money">文钱 <b>' + Z.state().coins + '</b></span>' +
        '      <button class="btn small ghost" data-go="market">去进料</button>' +
        '      <button class="btn small primary" data-close-day>打烊结算</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="ledger-cards">' +
        '    <div class="ledger-card"><span>今日进账</span><b class="up">' + (b.today.revenue ? '+' + b.today.revenue : '0') + '</b><em>已交 ' + B.served() + ' / ' + B.slots() + ' 单</em></div>' +
        '    <div class="ledger-card"><span>今日料钱</span><b class="down">' + (b.today.cost ? '-' + b.today.cost : '0') + '</b><em>按本日用料计</em></div>' +
        '    <div class="ledger-card"><span>今日净利</span><b class="' + (todayProfit >= 0 ? 'up' : 'down') + '">' + signed(todayProfit) + '</b><em>含今日房租</em></div>' +
        '    <div class="ledger-card"><span>本季净利</span><b class="' + (qProfit >= 0 ? 'up' : 'down') + '">' + signed(qProfit) + '</b><em>营收 ' + q.revenue + ' · 税 ' + q.tax + '</em></div>' +
        '  </div>' +
        '  <p class="ledger-hint">料钱按本单用料计；进料现付另记在流水「进料」里，柜上存货算料值。</p>' +
        '  <div class="finance-grid">' +
        '    <section class="panel ledger-panel">' +
        '      <div class="panel-title">流水</div>' +
        '      <div class="ledger-list">' +
        (b.ledger.length ? b.ledger.slice(0, 40).map(function (l) {
          return '<div class="ledger-row"><span class="lr-day">' + l.quarter + '季·' + l.day + '日</span>' +
            '<span class="lr-note">' + U.esc(l.note) + '</span>' +
            '<span class="lr-type">' + (TYPE[l.type] || '') + '</span>' +
            '<b class="' + (l.amount >= 0 ? 'up' : 'down') + '">' + (l.amount >= 0 ? '+' : '-') + Math.abs(l.amount) + '</b></div>';
        }).join('') : '<div class="empty-state"><p>还没有流水。接一单，账上就有了。</p></div>') +
        '      </div>' +
        '    </section>' +
        '    <aside class="finance-side">' +
        '      <div class="panel stash-panel">' +
        '        <div class="panel-title">柜上</div>' +
        '        <div class="stash-row"><span>库存料值</span><b>' + B.inventoryValue() + ' 文</b></div>' +
        '        <div class="stash-row"><span>声望</span><b>★ ' + b.reputation + '</b></div>' +
        '        <div class="stash-row"><span>今日可接</span><b>' + Math.max(0, B.slots() - B.served()) + ' 单</b></div>' +
        '        <div class="stash-row"><span>库存香材</span><b>' + Object.keys(b.inventory).filter(function (k) { return b.inventory[k] > 0; }).length + ' 味</b></div>' +
        (b.loan ? '<div class="stash-row"><span>欠阁主</span><b class="down">' + b.loan + ' 文</b></div>' : '') +
        '      </div>' +
        '      <div class="panel quarter-panel">' +
        '        <div class="panel-title">本季</div>' +
        '        <div class="quarter-bar"><i style="width:' + (b.day / 30 * 100).toFixed(0) + '%"></i></div>' +
        '        <p>第 ' + b.day + ' 日 / 30 日 · ' + B.quarterName() + '季</p>' +
        '        <div class="stash-row"><span>营收</span><b>' + q.revenue + ' 文</b></div>' +
        '        <div class="stash-row"><span>料钱</span><b>' + q.cost + ' 文</b></div>' +
        '        <div class="stash-row"><span>开销</span><b>' + q.expense + ' 文</b></div>' +
        '        <div class="stash-row"><span>季税</span><b>' + q.tax + ' 文</b></div>' +
        '      </div>' +
        '      <button class="btn ghost block" data-go="upgrades">看看铺子还能添什么</button>' +
        '    </aside>' +
        '  </div>' +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-go]').forEach(function (el) {
        el.onclick = function () { Z.router.go(el.getAttribute('data-go')); };
      });
      root.querySelector('[data-close-day]').onclick = function () {
        B.closeDayFlow(function () { Z.router.refresh(); });
      };
    }
  });
})();
