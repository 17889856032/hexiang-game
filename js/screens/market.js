/* =========================================================
   进料 · 香市行情
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;
  var B = window.ZXBusiness;

  Z.router.register('market', {
    render: function (root) {
      var list = B.marketList();
      var b = B.data();
      var tiers = [
        { key: '基础', name: '基础香材' },
        { key: '进阶', name: '进阶香材' },
        { key: '稀有', name: '稀有古香' },
        { key: '古方', name: '古方香材' }
      ];
      root.innerHTML =
        '<div class="page market-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">进料<small>看行情，压本钱，别把料囤死</small></h1>' +
        '      <p class="page-sub">料价每日浮动；同一味香，便宜时多进些，贵时少动。做一单的料钱，要从客人的预算里挣回来。</p>' +
        '    </div>' +
        '    <div class="page-actions">' +
        '      <span class="market-money">文钱 <b>' + Z.state().coins + '</b></span>' +
        '      <span class="tag">料值 ' + B.inventoryValue() + ' 文</span>' +
        '      <button class="btn small ghost" data-go="finance">看账</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="market-legend"><span class="price-low">比平日便宜</span><span class="price-high">比平日贵</span><span>每次可进 1 / 5 / 10 份</span></div>' +
        tiers.map(function (t) {
          var rows = list.filter(function (x) { return x.herb.tier === t.key; });
          if (!rows.length) return '';
          return '<section class="market-tier"><h2>' + t.name + '<em>' + (rows[0].unlocked ? '可进' : '未开') + '</em></h2>' +
            '<div class="market-grid">' + rows.map(function (x) {
              var base = D.PRICES[x.herb.id] || 8;
              var cls = x.price <= base * 0.95 ? 'low' : x.price >= base * 1.08 ? 'high' : '';
              return '<article class="market-item' + (x.unlocked ? '' : ' locked') + '">' +
                '<div class="mi-art">' + A.herb(x.herb) + '</div>' +
                '<div class="mi-main"><b>' + U.esc(x.herb.name) + '</b>' +
                '<span class="mi-price ' + cls + '">' + x.price + ' 文 / 份</span>' +
                '<span class="mi-stock">库存 ' + x.stock + ' 份</span></div>' +
                '<div class="mi-buy">' +
                (x.unlocked ?
                  '<button data-buy="' + x.herb.id + '" data-qty="1">+1</button>' +
                  '<button data-buy="' + x.herb.id + '" data-qty="5">+5</button>' +
                  '<button data-buy="' + x.herb.id + '" data-qty="10">+10</button>' :
                  '<span class="mi-lock">' + (x.herb.tier === '进阶' ? '待剧情开柜' : x.herb.tier === '稀有' ? '待剧情开柜' : '待拜师开柜') + '</span>') +
                '</div></article>';
            }).join('') + '</div></section>';
        }).join('') +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-go]').forEach(function (el) {
        el.onclick = function () { Z.router.go(el.getAttribute('data-go')); };
      });
      root.querySelectorAll('[data-buy]').forEach(function (el) {
        el.onclick = function () {
          var id = el.getAttribute('data-buy');
          var qty = Number(el.getAttribute('data-qty'));
          var res = B.buyHerb(id, qty);
          if (res.error) { Z.UI.toast(res.error); return; }
          Z.updateHUD();
          Z.router.refresh();
        };
      });
    }
  });
})();
