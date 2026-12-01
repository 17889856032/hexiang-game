/* =========================================================
   香阁 · 管家的一天
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;
  var B = window.ZXBusiness;

  var MASTER_LINES = [
    '客人要什么，先听清，再动手。',
    '料钱压在柜上，做一单要算一单。',
    '做淡了不打紧，手熟了，香自然就沉下来。',
    '柜子不必急着填满，一格有一格的来路。',
    '不是把好去处堆齐，是替每一味留够地方。',
    '记得就好，不必背，手会替你记住。',
    '等，也是手上的活。',
    '赚来的钱，花在能多赚钱的地方。'
  ];

  function statsLine() {
    var st = Z.state();
    return '香料谱 ' + Z.learnedCount() + '/' + D.HERBS.length +
      ' · 工序谱 ' + st.codex.steps.length + '/' + D.STEPS.length +
      ' · 香方 ' + (st.codex.formulas.length + st.formulas.length) + '/' + D.FORMULAS.length +
      ' · 香佩 ' + st.codex.pendants.length;
  }

  function goCraft() {
    var st = Z.state();
    if (st.craft) { Z.router.go('craft'); return; }
    if (B.activeOrder()) { Z.router.go('formula'); return; }
    Z.router.go('formula');
  }

  function ensureGuide(st) {
    if (!st.guide) st.guide = { seen: false, accepted: false, delivered: false, closed: false };
    return st.guide;
  }

  function markGuideSeen() {
    var st = Z.state();
    ensureGuide(st).seen = true;
    Z.save();
  }

  function guideTrack(st, gd) {
    var done = [
      st.stats.crafts > 0 || gd.accepted || gd.delivered || gd.closed,
      gd.accepted || gd.delivered || gd.closed,
      gd.delivered || gd.closed,
      gd.closed
    ];
    if (done[0] && done[1] && done[2] && done[3]) return '';
    var current = done.indexOf(false) + 1;
    var labels = ['做一串', '接一单', '交一单', '打烊'];
    return '<div class="guide-track" aria-label="上手四步">' +
      labels.map(function (label, i) {
        var cls = done[i] ? 'done' : (i + 1 === current ? 'on' : '');
        return '<span class="' + cls + '"><b>' + (done[i] ? '✓' : (i + 1)) + '</b>' + label + '</span>';
      }).join('') +
      '</div>';
  }

  function showGuide() {
    var st = Z.state();
    var gd = ensureGuide(st);
    Z.suppressToast = true;
    var toastLayer = document.getElementById('toast-layer');
    if (toastLayer) toastLayer.innerHTML = '';
    setTimeout(function () { Z.suppressToast = false; }, 1600);
    var active = B.activeOrder();
    var practiced = st.stats.crafts > 0;
    var mode = st.craft ? 'craft' : active ? 'active' : practiced ? 'orders' : 'practice';
    var title = mode === 'craft' ? '手上的串还没做完' : mode === 'active' ? '这单已经接下，接着做' : mode === 'orders' ? '今天从接单开始' : '先做三件事，铺子就转起来';
    var primaryText = mode === 'craft' ? '继续制珠' : mode === 'active' ? '去配伍制珠' : mode === 'orders' ? '看今日订单' : '先跟师父做一串';
    Z.UI.modal({
      cls: 'guide-modal',
      title: title,
      body:
        '<p class="guide-lead">你接手的是香铺，不是一本说明书。按三步走一遍，就知道每天该干什么。</p>' +
        '<div class="guide-steps">' +
        '<div class="guide-step"><b>1</b><div><h4>做一串 · 先练手</h4><p>不接单、不耗料。跟着师父走完十一道工序，先熟悉手上的活。</p></div></div>' +
        '<div class="guide-step"><b>2</b><div><h4>接一张帖</h4><p>客人写了香性、颗数、绳色、预算和期限。接单后料钱从柜上扣，按帖选方。</p></div></div>' +
        '<div class="guide-step"><b>3</b><div><h4>交单 · 打烊</h4><p>做成后交单收钱，声望跟着涨。打烊时付房租灯油，三十日一季再结季税。</p></div></div>' +
        '</div>' +
        '<p class="guide-note">做完这三步，往后的日子就是：看帖 → 进料 → 制珠 → 交单 → 打烊。</p>',
      footer:
        '<button class="btn primary big" id="guide-start">' + primaryText + '</button>' +
        '<button class="btn ghost" id="guide-skip">' + (mode === 'practice' ? '先看看订单' : '知道了') + '</button>',
      onMount: function (r, close) {
        r.querySelector('#guide-start').onclick = function () {
          markGuideSeen();
          close();
          if (mode === 'craft') { Z.router.go('craft'); return; }
          if (mode === 'active') { Z.router.go('formula'); return; }
          if (mode === 'orders') { Z.router.go('guests'); return; }
          Z.startCraft(D.formulaById('qingchuang'), '水法');
        };
        r.querySelector('#guide-skip').onclick = function () {
          markGuideSeen();
          close();
          if (mode === 'practice') Z.router.go('guests');
        };
      },
      onClose: markGuideSeen
    });
  }

  Z.router.register('hub', {
    render: function (root) {
      var st = Z.state();
      var gd = ensureGuide(st);
      var b = B.data();
      var open = B.orders().filter(function (o) { return o.status === 'open'; });
      var active = B.activeOrder();
      if (!gd.init) {
        gd.accepted = !!active || gd.accepted;
        gd.delivered = gd.delivered || st.stats.orders > 0;
        gd.closed = gd.closed || b.totalDays > 1;
        gd.init = true;
        Z.save();
      }
      var task = null;

      if (st.craft) {
        var stepDef = D.STEPS[st.craft.index] || D.STEPS[0];
        var step = D.stepById(stepDef.id);
        task = {
          kicker: '手上这串',
          title: st.craft.formulaName + ' · 第' + Z.cnNum(step.no) + '道',
          text: '还差 ' + (D.STEPS.length - st.craft.index) + ' 道。料已经下了，接着做便是。',
          actions: '<button class="btn primary" data-go="craft">继续制珠</button><button class="btn ghost" data-act="abandon">先搁一搁</button>'
        };
      } else if (!st.stats.crafts) {
        task = {
          kicker: '入阁头一日',
          title: '跟师父做头一串',
          text: '不必先接单。晴窗四方，师父在旁看着，你只管把十一道走一遍。做完了，再开张做生意。',
          actions: '<button class="btn primary" data-act="first-craft">跟师父做头一串</button><button class="btn ghost" data-go="guests">先看看帖</button>'
        };
      } else if (active) {
        var g = D.guestById(active.guestId);
        task = {
          kicker: '手上的帖',
          title: g.name + ' · 预算 ' + active.budget + ' 文',
          text: '「' + active.line + '」 要「' + g.prefers + '」，' + B.dueLabel(active) + '。',
          actions: '<button class="btn primary" data-act="craft-order">去制珠</button><button class="btn ghost" data-go="guests">看看别的帖</button>'
        };
      } else if (open.length) {
        var first = open[0];
        var fg = D.guestById(first.guestId);
        task = {
          kicker: '门帘外有人',
          title: '今日有 ' + open.length + ' 张帖',
          text: fg.name + '在门外候着：「' + first.line + '」 预算 ' + first.budget + ' 文，' + B.dueLabel(first) + '。',
          actions: '<button class="btn primary" data-go="guests">看订单</button><button class="btn ghost" data-act="practice">自己练手</button><button class="btn ghost" data-act="close-day">打烊</button>'
        };
      } else {
        task = {
          kicker: '今日无客',
          title: '案上还空着',
          text: '想练手便练手，想理账便理账。打烊之后，明日会有新帖。',
          actions: '<button class="btn primary" data-act="practice">自己练手</button><button class="btn ghost" data-act="close-day">打烊</button>'
        };
      }

      root.innerHTML =
        '<div class="hub">' +
        '  <div class="hub-bg"></div>' +
        '  <div class="hub-vignette"></div>' +
        '  <div class="hub-top">' +
        '    <div class="hub-date">' +
        '      <span class="hub-day">' + B.dayLabel() + '</span>' +
        '      <span class="hub-day-sub">' + B.quarterName() + '季 · ' + st.weather + '</span>' +
        '      <span class="hub-stats">' + statsLine() + '</span>' +
        (st.stats.bestScore ? '<span class="hub-best">最高评第 ' + st.stats.bestScore + ' · 连准 ' + (st.stats.maxCombo || 0) + '</span>' : '') +
        '    </div>' +
        '    <div class="hub-biz">' +
        '      <div class="hb-main"><span>文钱</span><b>' + st.coins + '</b><em>声望 ★ ' + b.reputation + '</em></div>' +
        '      <div class="hb-sub"><span>今日已交 <b>' + B.served() + '</b> / ' + B.slots() + ' 单</span><span>帖 <b>' + open.length + '</b> 张</span></div>' +
        '      <div class="hb-actions">' +
        '        <button data-go="guests">订单</button>' +
        '        <button data-go="market">进料</button>' +
        '        <button data-go="finance">账房</button>' +
        '        <button data-go="upgrades">铺子</button>' +
        '        <button class="hb-close" data-act="close-day">打烊</button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="hub-main">' +
        '    <div class="hub-task">' +
        '      <div class="hub-task-head">' +
        '        <span class="hub-task-kicker">' + U.esc(task.kicker) + '</span>' +
        '        <span class="hub-task-tags"><button class="guide-btn" data-act="guide">怎么玩</button><span class="tag gold">' + Z.levelInfo(st.level).title + '</span></span>' +
        '      </div>' +
        guideTrack(st, gd) +
        '      <div class="hub-task-title">' + U.esc(task.title) + '</div>' +
        '      <p class="hub-task-text">' + U.esc(task.text) + '</p>' +
        '      <div class="hub-task-actions">' + task.actions + '</div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="hub-dock">' +
        '    <button class="dock-btn' + (open.length ? ' hot' : '') + '" data-go="guests">' + A.icon('guest', 22) + '<span>订单</span><small>接帖</small></button>' +
        '    <button class="dock-btn" data-go="study">' + A.icon('herb', 22) + '<span>识香</span><small>认草木</small></button>' +
        '    <button class="dock-btn" data-go="formula">' + A.icon('bowl', 22) + '<span>配伍</span><small>排君臣</small></button>' +
        '    <button class="dock-btn' + (st.craft ? ' hot' : '') + '" data-act="dock-craft">' + A.icon('mortar', 22) + '<span>制珠</span><small>十一道</small></button>' +
        '    <button class="dock-btn" data-go="codex">' + A.icon('codex', 22) + '<span>图鉴</span><small>七类谱</small></button>' +
        '    <button class="dock-btn" data-go="diary">' + A.icon('diary', 22) + '<span>手札</span><small>灯下记</small></button>' +
        '  </div>' +
        '</div>';

      root.querySelectorAll('[data-go]').forEach(function (el) {
        el.onclick = function () {
          Z.sound.pluck(U.rand(320, 420), 0.4);
          Z.router.go(el.getAttribute('data-go'));
        };
      });
      var dc = root.querySelector('[data-act="dock-craft"]');
      if (dc) dc.onclick = goCraft;
      var gb = root.querySelector('[data-act="guide"]');
      if (gb) gb.onclick = showGuide;
      var fc = root.querySelector('[data-act="first-craft"]');
      if (fc) fc.onclick = function () { Z.startCraft(D.formulaById('qingchuang'), '水法'); };
      var pr = root.querySelector('[data-act="practice"]');
      if (pr) pr.onclick = function () { Z.router.go('formula'); };
      var co = root.querySelector('[data-act="craft-order"]');
      if (co) co.onclick = function () { Z.router.go('formula'); };
      root.querySelectorAll('[data-act="close-day"]').forEach(function (el) {
        el.onclick = function () {
          B.closeDayFlow(function () { Z.router.refresh(); });
        };
      });
      var ab = root.querySelector('[data-act="abandon"]');
      if (ab) ab.onclick = function () {
        Z.UI.modal({
          title: '先搁一搁？',
          body: '<p class="confirm-text">料钱已经下了，搁下便算损耗。案上的泥会替你留着，下次回来接着这一步。</p>',
          footer: '<button class="btn ghost" data-close>再想想</button><button class="btn primary" id="do-abandon">搁下</button>',
          onMount: function (r, c) {
            r.querySelector('#do-abandon').onclick = function () {
              Z.state().craft = null;
              Z.save();
              c();
              Z.router.refresh();
            };
          }
        });
      };

      // 剧情：回到香阁时补看
      if (b.pending && b.pending.length) {
        setTimeout(function () {
          if (Z.router.current() === 'hub' && !document.querySelector('.modal')) B.showPendingStory();
        }, 650);
      } else if (!gd.seen && !st.craft && !active) {
        setTimeout(function () {
          if (Z.router.current() === 'hub' && !document.querySelector('.modal')) showGuide();
        }, 600);
      }
    }
  });
})();
