/* =========================================================
   铺子 · 添置与手艺
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;
  var B = window.ZXBusiness;

  Z.router.register('upgrades', {
    render: function (root) {
      var b = B.data();
      var s = b.story;
      root.innerHTML =
        '<div class="page upgrades-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">铺子<small>赚来的钱，换成手上的准头</small></h1>' +
        '      <p class="page-sub">柜台多接单，工具提品相，晾珠架省心，伙计能赶工，铺面撑预算。钱要花在能多赚钱的地方。</p>' +
        '    </div>' +
        '    <div class="page-actions"><span class="market-money">文钱 <b>' + Z.state().coins + '</b></span></div>' +
        '  </div>' +
        '  <div class="upgrade-grid">' + D.UPGRADES.map(function (u) {
          var lv = B.upgradeLevel(u.id);
          var next = B.upgradeNext(u.id);
          var blocked = B.upgradeBlocked(u.id);
          return '<article class="upgrade-card' + (next ? '' : ' maxed') + '">' +
            '<div class="uc-top"><span class="uc-name">' + u.name + '</span><span class="uc-lv">' + lv + ' / ' + u.max + '</span></div>' +
            '<p class="uc-desc">' + u.desc + '</p>' +
            '<div class="uc-effect">' + u.effect + (lv ? ' · 现 ' + (u.id === 'counter' ? '每日 ' + B.slots() + ' 单' : u.id === 'tools' ? '+' + B.toolBonus() : u.id === 'drying' ? '+' + B.dryingBonus() : u.id === 'apprentice' ? '品质 +' + (lv * 10) : '+' + (lv * 8) + '%') : '') + '</div>' +
            (next ?
              (blocked ?
                '<span class="uc-reason">' + blocked + '</span><button class="btn small" disabled>未开放</button>' :
                '<button class="btn primary small" data-up="' + u.id + '"' + (Z.state().coins < next.cost ? ' disabled' : '') + '>' + next.cost + ' 文 · 添置</button>') :
              '<span class="uc-max">已到顶</span>') +
            '</article>';
        }).join('') + '</div>' +
        '  <section class="technique-panel">' +
        '    <div class="panel-title">手艺与门路</div>' +
        '    <div class="tech-grid">' +
        tech('蜜法和泥', s.honey || Z.methodUnlocked('蜜法'), s.honey ? '已学' : '待剧情 · 阁主传授') +
        tech('进阶香材', s.advanced, s.advanced ? '老周已送料' : '待剧情 · 老周送料') +
        tech('稀有古香', s.rare, s.rare ? '柜上有货' : '待剧情 · 山外古香') +
        tech('拜师修香', s.mentor, s.mentor ? '已拜师' : '待季末 · 拜师') +
        '    </div>' +
        '  </section>' +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-up]').forEach(function (el) {
        el.onclick = function () {
          var res = B.buyUpgrade(el.getAttribute('data-up'));
          if (res.error) { Z.UI.toast(res.error); return; }
          Z.UI.toast('添置妥当');
          Z.updateHUD();
          Z.router.refresh();
        };
      });
    }
  });

  function tech(name, on, note) {
    return '<div class="tech' + (on ? ' on' : '') + '"><span class="tech-dot"></span><b>' + name + '</b><em>' + note + '</em></div>';
  }
})();
