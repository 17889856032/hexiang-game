/* =========================================================
   今日订单 · 客人定制
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;
  var B = window.ZXBusiness;

  function formulas() { return D.FORMULAS.concat(Z.state().formulas || []); }
  function guestOf(o) { return D.guestById(o.guestId); }
  function cordName(id) { var c = D.AUX.cords.filter(function (x) { return x.id === id; })[0]; return c ? c.name : '素麻'; }

  function estimate(o) {
    var g = guestOf(o);
    var pool = formulas().filter(function (f) { return Z.formulaUnlocked(f); });
    var want = pool.filter(function (f) { return (g.accept || []).indexOf(f.id) >= 0; });
    var f = (want.length ? want : pool)[0];
    if (!f) return { cost: 0, missing: 0, formula: null };
    var miss = B.missingMaterials(f);
    return { cost: B.formulaCost(f), missing: miss.length, formula: f };
  }

  function orderCard(o) {
    var g = guestOf(o);
    var est = estimate(o);
    var slotsFull = B.served() >= B.slots();
    var due = B.dueLabel(o);
    var urgent = o.dueTotalDay - B.data().totalDays <= 1;
    return '<article class="order-card' + (urgent ? ' urgent' : '') + '">' +
      '<div class="oc-top"><span class="oc-name">' + U.esc(g.name) + '</span>' +
      '<span class="oc-due">' + due + '</span></div>' +
      '<p class="oc-line">「' + U.esc(o.line) + '」</p>' +
      '<div class="oc-req">' +
      '<span>要 ' + U.esc(g.prefers) + '</span>' +
      '<span>' + o.count + ' 颗</span>' +
      '<span>' + cordName(o.cord) + '绳</span>' +
      '</div>' +
      '<div class="oc-money">' +
      '<span class="oc-budget">预算 <b>' + o.budget + '</b> 文</span>' +
      '<span class="oc-cost">料钱约 ' + est.cost + ' 文' + (est.missing ? ' · 缺料' : '') + '</span>' +
      '</div>' +
      '<div class="oc-actions">' +
      '<button class="btn primary small" data-accept="' + o.id + '"' + (slotsFull ? ' disabled' : '') + '>接单</button>' +
      '<button class="btn ghost small" data-quick="' + o.id + '">' + (B.upgradeLevel('apprentice') ? '让伙计赶工' : '收伙计后可赶工') + '</button>' +
      '<button class="btn ghost small" data-drop="' + o.id + '">推掉</button>' +
      '</div>' +
      '</article>';
  }

  function activeCard() {
    var o = B.activeOrder();
    if (!o) return '';
    var g = guestOf(o);
    var est = estimate(o);
    return '<div class="active-order">' +
      '<div class="ao-head"><span class="ao-kicker">手上的帖</span><span class="tag gold">' + B.dueLabel(o) + '</span></div>' +
      '<div class="ao-body">' +
      '<h3>' + U.esc(g.name) + ' · ' + U.esc(g.prefers) + '</h3>' +
      '<p class="ao-wish">「' + U.esc(o.line) + '」 · 预算 ' + o.budget + ' 文 · ' + o.count + ' 颗 · ' + cordName(o.cord) + '绳</p>' +
      '<p class="ao-line">料钱约 ' + est.cost + ' 文' + (est.missing ? ' · 还缺 ' + est.missing + ' 味料' : ' · 料齐') + '</p>' +
      '</div>' +
      '<div class="ao-actions">' +
      '<button class="btn primary" data-act="craft-order">去制珠</button>' +
      '<button class="btn ghost" data-quick="' + o.id + '">赶工交付</button>' +
      '<button class="btn ghost" data-drop="' + o.id + '">推了这帖</button>' +
      '</div></div>';
  }

  Z.router.register('guests', {
    render: function (root) {
      var st = Z.state();
      var b = B.data();
      var open = B.orders();
      var hist = B.history().slice(0, 6);
      root.innerHTML =
        '<div class="page orders-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">今日订单<small>读帖，配料，成佩，收钱</small></h1>' +
        '      <p class="page-sub">客人的要求写在帖里：香性、颗数、绳色、预算与期限。做得好，钱多、声望涨；误了期，帖子就跑了。</p>' +
        '    </div>' +
        '    <div class="page-actions">' +
        '      <span class="order-slots">已交付 <b>' + B.served() + '</b> / ' + B.slots() + ' 单</span>' +
        '      <button class="btn small ghost" data-go="market">去进料</button>' +
        '      <button class="btn small primary" data-close-day>打烊</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="order-strip">' +
        '    <span>文钱 <b>' + Z.state().coins + '</b></span>' +
        '    <span>声望 <b>★ ' + b.reputation + '</b></span>' +
        '    <span>料值 <b>' + B.inventoryValue() + '</b> 文</span>' +
        '    <button data-go="finance">今日账目 →</button>' +
        '  </div>' +
        (st.stats.orders < 2 ? '<p class="orders-tip"><b>第一次接单：</b>先挑一张「预算」高于「料钱」的帖；接单后按帖里的香性选方，做成后交单。料钱在开工时从柜上扣。</p>' : '') +
        activeCard() +
        (open.length ? '<div class="order-board">' + open.map(orderCard).join('') + '</div>' :
          '<div class="empty-state">' + A.icon('guest', 42) + '<p>今日没有新帖。去进料、理账，或打烊歇一日。</p></div>') +
        (hist.length ? '<div class="order-history"><h2>最近的单</h2>' + hist.map(function (o) {
          return '<div class="oh-row"><span>' + U.esc(o.guestName) + '</span><span>' + (o.pay || 0) + ' 文</span><span>合意 ' + (o.match || 0) + '</span><span>品相 ' + (o.quality || 0) + '</span></div>';
        }).join('') + '</div>' : '') +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-go]').forEach(function (el) {
        el.onclick = function () { Z.router.go(el.getAttribute('data-go')); };
      });
      root.querySelector('[data-close-day]').onclick = function () {
        B.closeDayFlow(function () { Z.router.refresh(); });
      };
      root.querySelectorAll('[data-accept]').forEach(function (el) {
        el.onclick = function () {
          if (B.activeOrder()) { Z.UI.toast('手上还有一单，先交付了再接。'); return; }
          var ok = B.setActive(el.getAttribute('data-accept'));
          if (!ok) { Z.UI.toast('今日做满了，先打烊。'); return; }
          Z.router.go('formula');
        };
      });
      root.querySelectorAll('[data-quick]').forEach(function (el) {
        el.onclick = function () { pickFormula(el.getAttribute('data-quick')); };
      });
      root.querySelectorAll('[data-drop]').forEach(function (el) {
        el.onclick = function () {
          var id = el.getAttribute('data-drop');
          Z.UI.modal({
            title: '推掉这帖？',
            body: '<p class="confirm-text">推掉会损一分声望；客人隔些日子还会来。</p>',
            footer: '<button class="btn ghost" data-close>还是接下</button><button class="btn primary" id="do-drop">推了</button>',
            onMount: function (r, c) {
              r.querySelector('#do-drop').onclick = function () { B.dropOrder(id); c(); Z.router.refresh(); };
            }
          });
        };
      });
      var craft = root.querySelector('[data-act="craft-order"]');
      if (craft) craft.onclick = function () { Z.router.go('formula'); };
    }
  });

  function pickFormula(orderId) {
    if (!B.upgradeLevel('apprentice')) { Z.UI.toast('先收个伙计，才有人替你赶工。'); return; }
    var o = B.orderById(orderId);
    var list = formulas().filter(function (f) { return Z.formulaUnlocked(f); });
    Z.UI.modal({
      title: '让伙计照哪张方赶工？',
      cls: 'quick-modal',
      body: '<p class="picker-lead">赶工不走上手十一道，品相靠工具与伙计，比亲手做低些；但省时，也能把今日的单交掉。</p>' +
        '<div class="quick-list">' + list.map(function (f) {
          var cost = B.formulaCost(f);
          var miss = B.missingMaterials(f);
          var g = D.guestById(o.guestId);
          var match = Z.scoreFormulaForGuest(f, g);
          return '<button class="quick-row" data-f="' + f.id + '">' +
            '<span class="qr-main"><b>' + U.esc(f.name) + '</b><em>' + U.esc(f.scent) + ' · 预算 ' + o.budget + ' 文</em></span>' +
            '<span class="qr-meta">料 ' + cost + ' 文' + (miss.length ? ' · 缺' + miss.length + '味' : '') + ' · ' + (match >= 85 ? '对路' : match >= 70 ? '勉强' : '不对路') + '</span>' +
            '</button>';
        }).join('') + '</div>',
      footer: '<button class="btn ghost" data-close>合上</button>',
      onMount: function (r, close) {
        r.querySelectorAll('[data-f]').forEach(function (el) {
          el.onclick = function () {
            var f = D.formulaById(el.getAttribute('data-f')) || (Z.state().formulas || []).filter(function (x) { return x.id === el.getAttribute('data-f'); })[0];
            var res = B.quickFulfill(orderId, f);
            close();
            if (res.error) {
              if (res.missing) showMissing(res.missing);
              else Z.UI.toast(res.error);
              return;
            }
            showQuickResult(res, f);
            Z.router.refresh();
          };
        });
      }
    });
  }

  function showMissing(miss) {
    Z.UI.modal({
      title: '料不够',
      body: '<p class="confirm-text">这一方还缺：</p><ul class="miss-list">' +
        miss.map(function (m) { return '<li>' + U.esc(m.name) + ' · 缺 ' + m.lack + ' 份（现有 ' + m.have + '）</li>'; }).join('') +
        '</ul>',
      footer: '<button class="btn ghost" data-close>再想想</button><button class="btn primary" id="go-market2">去进料</button>',
      onMount: function (r, c) { r.querySelector('#go-market2').onclick = function () { c(); Z.router.go('market'); }; }
    });
  }

  function showQuickResult(res, formula) {
    Z.UI.modal({
      title: '伙计交付了',
      cls: 'quick-result',
      body: '<div class="qr-big">' + res.pay + '<span>文</span></div>' +
        '<p class="confirm-text">「' + U.esc(res.guest.name) + '」收下' + U.esc(formula.name) + '，合意 ' + res.match + '，品相 ' + res.quality + '。</p>' +
        '<div class="settle-rows">' +
        '<div class="settle-row"><span>料钱</span><b>- ' + res.cost + ' 文</b></div>' +
        '<div class="settle-row"><span>净利</span><b>' + (res.net >= 0 ? '+ ' : '- ') + Math.abs(res.net) + ' 文</b></div>' +
        '<div class="settle-row"><span>声望</span><b>' + (res.repChange >= 0 ? '+' : '') + res.repChange + '</b></div>' +
        '</div>',
      footer: '<button class="btn primary" data-close>收到</button>'
    });
  }
})();
