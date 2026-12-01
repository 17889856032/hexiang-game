/* =========================================================
   珠事香宜 · 经营层
   管家 / 订单 / 料价 / 库存 / 账本 / 季度 / 铺子
   ========================================================= */
(function (global) {
  'use strict';
  var D = global.ZXData, Z = global.ZX;
  var U = Z.utils;

  var ANCIENT_PRICE = {
    clovebark: 12, whitesandal: 14, hainanjiangzhen: 30, camphor: 16,
    fushen: 8, yejiaoteng: 7, yuanzhi: 7, hehuanpi: 6, zhanguo: 12, ruxiang: 18
  };

  function S() { return Z.state(); }
  function G() {
    var s = S();
    if (!s.guide) s.guide = { seen: false, accepted: false, delivered: false, closed: false, init: false };
    return s.guide;
  }
  function B() {
    var s = S();
    if (!s.business) init();
    return s.business;
  }

  function defaultBusiness() {
    var inv = {}, prices = {};
    D.HERBS.forEach(function (h) {
      prices[h.id] = D.PRICES[h.id] || 5;
      if (h.tier === '基础') inv[h.id] = 8;
    });
    D.ANCIENT_HERBS.forEach(function (h) { prices[h.id] = ANCIENT_PRICE[h.id] || 12; });
    return {
      day: 1,
      totalDays: 1,
      quarter: 1,
      year: 1,
      reputation: 20,
      loan: 0,
      inventory: inv,
      prices: prices,
      orders: [],
      history: [],
      active: null,
      served: 0,
      expired: 0,
      upgrades: { counter: 0, tools: 0, drying: 0, apprentice: 0, storefront: 0 },
      ledger: [],
      today: { revenue: 0, cost: 0, orders: 0 },
      q: { revenue: 0, cost: 0, expense: 0, tax: 0, orders: 0 },
      story: { seen: [], advanced: false, rare: false, honey: false, mentor: false, guests: [], formulas: [] },
      pending: [],
      lastSummary: null
    };
  }

  function init() {
    var s = S();
    if (!s.business) {
      s.business = defaultBusiness();
      if (s.coins < 300) s.coins = 500;
      B();
      rollPrices();
      generateOrders();
      checkStory();
      Z.save();
      Z.emit();
    }
  }

  function save() { Z.save(); Z.emit(); }
  function addMoney(n) { S().coins += n; }
  function rep(n) { var b = B(); b.reputation = U.clamp((b.reputation || 0) + n, 0, 100); }
  function priceOf(id) {
    var b = B();
    return b.prices[id] || D.PRICES[id] || ANCIENT_PRICE[id] || 8;
  }

  function rollPrices() {
    var b = B();
    D.HERBS.concat(D.ANCIENT_HERBS).forEach(function (h) {
      var base = D.PRICES[h.id] || ANCIENT_PRICE[h.id] || 8;
      var f = 0.88 + Math.random() * 0.26 + (b.quarter - 1) * 0.02;
      b.prices[h.id] = Math.max(1, Math.round(base * f));
    });
  }

  /* ---------------- 客人 / 订单 ---------------- */
  function guestAllowed(g) {
    if (!g || g.id === 'master') return false;
    var b = B();
    if (['tongmen', 'wenren', 'shusheng'].indexOf(g.id) >= 0) return true;
    if ((b.story.guests || []).indexOf(g.id) >= 0) return true;
    return S().level >= (g.lv || 1);
  }
  function guestPool() {
    var out = [];
    D.GUESTS.forEach(function (g) { if (guestAllowed(g)) out.push(g); });
    return out.length ? out : [D.guestById('tongmen')];
  }

  function makeOrder() {
    var b = B();
    var pool = guestPool();
    var g = U.pick(pool);
    var base = 80 + (g.lv || 1) * 9 + b.quarter * 10 + (b.reputation || 0) * 0.7 + U.randInt(0, 40);
    var budget = Math.max(100, Math.round(base * (1 + (b.upgrades.storefront || 0) * 0.08)));
    var count = U.pick([12, 15, 18]);
    var cord = U.pick(['soma', 'zhehong', 'qinglv']);
    return {
      id: 'o-' + b.totalDays + '-' + U.uid(),
      guestId: g.id,
      guestName: g.name,
      line: U.pick(g.lines),
      want: g.prefers,
      budget: budget,
      count: count,
      cord: cord,
      dueTotalDay: b.totalDays + U.randInt(1, 3),
      createdDay: b.totalDays,
      status: 'open'
    };
  }

  function generateOrders() {
    var b = B();
    var open = b.orders.filter(function (o) { return o.status === 'open'; }).length;
    var n = 2 + (b.upgrades.counter || 0);
    for (var i = 0; i < n && open < 8; i++) {
      b.orders.push(makeOrder());
      open++;
    }
  }

  function orderById(id) {
    var b = B();
    for (var i = 0; i < b.orders.length; i++) if (b.orders[i].id === id) return b.orders[i];
    for (var j = 0; j < b.history.length; j++) if (b.history[j].id === id) return b.history[j];
    return null;
  }
  function activeOrder() { var b = B(); return b.active ? orderById(b.active) : null; }
  function slots() { return 2 + (B().upgrades.counter || 0); }

  function setActive(id) {
    var b = B();
    var o = orderById(id);
    if (!o || o.status !== 'open') return false;
    if (b.served >= slots()) return false;
    b.active = id;
    G().accepted = true;
    save();
    return true;
  }
  function dropOrder(id) {
    var b = B();
    var o = orderById(id);
    if (!o) return;
    b.orders = b.orders.filter(function (x) { return x.id !== id; });
    if (b.active === id) b.active = null;
    rep(-1);
    save();
  }

  /* ---------------- 料 / 库存 ---------------- */
  function materialNeed(formula) {
    var need = {};
    ['君', '臣', '佐', '使'].forEach(function (r) {
      (formula.roles[r] || []).forEach(function (e) {
        var n = Math.max(1, Math.round(e.parts));
        need[e.herb] = (need[e.herb] || 0) + n;
      });
    });
    return need;
  }
  function formulaCost(formula) {
    var need = materialNeed(formula), cost = 0;
    Object.keys(need).forEach(function (id) { cost += need[id] * priceOf(id); });
    return cost;
  }
  function missingMaterials(formula) {
    var need = materialNeed(formula), b = B(), out = [];
    Object.keys(need).forEach(function (id) {
      var stock = b.inventory[id] || 0;
      if (stock < need[id]) out.push({ id: id, need: need[id], have: stock, lack: need[id] - stock, name: (D.herbById(id) || {}).name || id });
    });
    return out;
  }
  function consumeMaterials(formula) {
    var need = materialNeed(formula), b = B(), cost = 0;
    Object.keys(need).forEach(function (id) {
      b.inventory[id] = (b.inventory[id] || 0) - need[id];
      cost += need[id] * priceOf(id);
    });
    record('cost', -cost, '本串料钱 · ' + (formula.name || '自配方'));
    return cost;
  }

  function inventoryValue() {
    var b = B(), v = 0;
    Object.keys(b.inventory).forEach(function (id) { v += (b.inventory[id] || 0) * priceOf(id); });
    return v;
  }

  function marketList() {
    var b = B();
    return D.HERBS.concat(D.ANCIENT_HERBS).map(function (h) {
      var tier = h.tier;
      var unlocked = true;
      if (tier === '进阶') unlocked = b.story.advanced || S().level >= 10;
      if (tier === '稀有') unlocked = b.story.rare || S().level >= 15;
      if (tier === '古方') unlocked = b.story.rare || b.story.mentor;
      return { herb: h, price: priceOf(h.id), stock: b.inventory[h.id] || 0, unlocked: unlocked };
    });
  }

  function buyHerb(id, qty) {
    var b = B();
    var h = D.herbById(id);
    if (!h) return { error: '没有这味香。' };
    var tier = h.tier;
    if (tier === '进阶' && !(b.story.advanced || S().level >= 10)) return { error: '进阶香材还没入柜。' };
    if (tier === '稀有' && !(b.story.rare || S().level >= 15)) return { error: '稀有古香还没入柜。' };
    if (tier === '古方' && !(b.story.rare || b.story.mentor)) return { error: '古方香材还没入柜。' };
    var cost = priceOf(id) * qty;
    if (S().coins < cost) return { error: '文钱不够，先做一单再进料。' };
    addMoney(-cost);
    b.inventory[id] = (b.inventory[id] || 0) + qty;
    record('stock', -cost, '进料 · ' + h.name + ' ×' + qty);
    save(); Z.updateHUD();
    return { cost: cost, qty: qty };
  }

  /* ---------------- 账 ---------------- */
  function record(type, amount, note, at) {
    var b = B();
    var d = at && at.day ? at.day : b.day;
    var q = at && at.quarter ? at.quarter : b.quarter;
    b.ledger.unshift({ day: d, quarter: q, type: type, amount: amount, note: note });
    if (b.ledger.length > 300) b.ledger.length = 300;
    if (type === 'sale') { b.today.revenue += amount; b.q.revenue += amount; }
    if (type === 'cost') { b.today.cost += -amount; b.q.cost += -amount; }
    if (type === 'expense') { b.q.expense += -amount; }
    if (type === 'tax') { b.q.tax += -amount; }
  }

  function dailyExpense() {
    var b = B();
    return 10 + (b.upgrades.apprentice || 0) * 5 + (b.upgrades.counter || 0) * 2;
  }

  function closeDay() {
    var b = B();
    var before = { today: JSON.parse(JSON.stringify(b.today)), coins: S().coins };
    var expense = dailyExpense();
    addMoney(-expense);
    record('expense', -expense, '房租、灯油、工钱');

    // 到期未交的帖子
    var expired = [];
    b.orders.forEach(function (o) {
      if (o.status === 'open' && o.dueTotalDay <= b.totalDays) {
        o.status = 'expired';
        expired.push(o);
        rep(-2);
      }
    });
    b.orders = b.orders.filter(function (o) { return o.status !== 'expired'; });
    if (b.active && !orderById(b.active)) b.active = null;
    b.expired += expired.length;

    var summary = {
      day: b.day,
      quarter: b.quarter,
      revenue: before.today.revenue,
      cost: before.today.cost,
      expense: expense,
      profit: before.today.revenue - before.today.cost - expense,
      expired: expired.length,
      quarterEnded: false
    };

    b.totalDays++;
    b.day++;
    Z.nextDay(1);
    if (b.day > 30) {
      var tax = Math.round(b.q.revenue * 0.08);
      addMoney(-tax);
      record('tax', -tax, '季税', { day: 30, quarter: b.quarter });
      var profit = b.q.revenue - b.q.cost - b.q.expense - b.q.tax;
      rep(profit > 0 ? 2 : -3);
      summary.quarterEnded = true;
      summary.tax = tax;
      summary.qRevenue = b.q.revenue;
      summary.qProfit = profit;
      b.day = 1;
      b.quarter++;
      if (b.quarter > 4) { b.quarter = 1; b.year++; }
      b.q = { revenue: 0, cost: 0, expense: 0, tax: 0, orders: 0 };
    }

    b.served = 0;
    b.today = { revenue: 0, cost: 0, orders: 0 };
    G().closed = true;
    b.lastSummary = summary;
    if (S().coins < 0) {
      var relief = -S().coins;
      addMoney(relief);
      b.loan = (b.loan || 0) + relief;
      record('story', relief, '阁主垫支 · 先撑过这一日');
      summary.relief = relief;
    }
    rollPrices();
    generateOrders();
    checkStory();
    save(); Z.updateHUD();
    return summary;
  }

  /* ---------------- 成单 ---------------- */
  function settle(orderId, formula, quality, pendant) {
    var b = B();
    var o = orderById(orderId);
    if (!o) return null;
    var g = D.guestById(o.guestId);
    var match = Z.scoreFormulaForGuest(formula, g);
    var q = U.clamp(quality || 0, 0, 100);
    var factor = (0.55 + match / 100 * 0.55) * (0.72 + q / 100 * 0.33);
    var accessory = 0;
    if (pendant) {
      if (pendant.cord === o.cord) accessory += 0.03;
      if (Math.abs((pendant.count || 18) - o.count) === 0) accessory += 0.03;
    }
    var pay = Math.round(o.budget * U.clamp(factor + accessory, 0.5, 1.25));
    if (q >= 95) pay += Math.round(o.budget * 0.03);
    var repChange = 0;
    if (match >= 85 && q >= 85) repChange = 3;
    else if (match >= 70) repChange = 1;
    else if (match < 55) repChange = -2;
    if (q < 65) repChange -= 1;

    addMoney(pay);
    record('sale', pay, '成单 · ' + g.name + ' · ' + (formula.name || '香佩'));
    rep(repChange);
    b.served++;
    if (b.active === orderId) b.active = null;
    G().delivered = true;
    o.status = 'done';
    o.deliveredDay = b.totalDays;
    o.pay = pay;
    o.quality = q;
    o.match = match;
    o.cost = o.cost || 0;
    o.profit = pay - (o.cost || 0);
    b.orders = b.orders.filter(function (x) { return x.id !== orderId; });
    b.history.unshift(o);
    if (b.history.length > 60) b.history.length = 60;
    b.q.orders++;
    b.today.orders++;
    save(); Z.updateHUD();

    return { pay: pay, match: match, quality: q, repChange: repChange, guest: g, order: o, cost: o.cost || 0, net: pay - (o.cost || 0) };
  }

  function attachCost(orderId, cost) {
    var o = orderById(orderId);
    if (o) o.cost = cost;
  }

  function quickRequirements(formula) {
    if (!B().upgrades.apprentice) return { error: '还没收伙计，赶不了工。' };
    var miss = missingMaterials(formula);
    if (miss.length) return { error: '缺料', missing: miss };
    var b = B();
    if (b.served >= slots()) return { error: '今日做满了，先打烊。' };
    return {};
  }

  function quickFulfill(orderId, formula) {
    var req = quickRequirements(formula);
    if (req.error) return req;
    var b = B();
    var o = orderById(orderId);
    if (!o || o.status !== 'open') return { error: '这帖已经不在了。' };
    var cost = consumeMaterials(formula);
    o.cost = cost;
    var quality = U.clamp(58 + (b.upgrades.tools || 0) * 3 + (b.upgrades.apprentice || 0) * 8 + U.randInt(0, 8), 40, 100);
    var result = settle(orderId, formula, quality, { cord: o.cord, count: o.count });
    result.quick = true;
    return result;
  }

  /* ---------------- 剧情 ---------------- */
  function checkStory() {
    var b = B();
    D.STORY_EVENTS.forEach(function (e) {
      if (b.story.seen.indexOf(e.id) >= 0) return;
      if (e.quarter === b.quarter && e.day === b.day && b.pending.indexOf(e.id) < 0) b.pending.push(e.id);
    });
  }

  function effectText(eff) {
    if (!eff) return '';
    var out = [];
    if (eff.money) out.push('文钱 +' + eff.money);
    if (eff.rep) out.push('声望 +' + eff.rep);
    if (eff.advanced) out.push('进阶香材入柜');
    if (eff.rare) out.push('稀有古香入柜');
    if (eff.honey) out.push('学会蜜法');
    if (eff.mentor) out.push('拜师 · 手艺更进一层');
    if (eff.guests && eff.guests.length) out.push('新客：' + eff.guests.map(function (id) { var g = D.guestById(id); return g ? g.name : id; }).join('、'));
    if (eff.formulas && eff.formulas.length) out.push('新方：' + eff.formulas.map(function (id) { var f = D.formulaById(id); return f ? f.name : id; }).join('、'));
    if (eff.freeUpgrade) out.push('铺子添置：' + ((D.UPGRADES.filter(function (u) { return u.id === eff.freeUpgrade; })[0] || {}).name || eff.freeUpgrade));
    return out.join('　');
  }

  function applyEffect(eff) {
    if (!eff) return;
    var b = B();
    if (eff.money) { addMoney(eff.money); record('story', eff.money, '剧情进账'); }
    if (eff.rep) rep(eff.rep);
    if (eff.advanced) b.story.advanced = true;
    if (eff.rare) b.story.rare = true;
    if (eff.honey) b.story.honey = true;
    if (eff.mentor) b.story.mentor = true;
    (eff.guests || []).forEach(function (id) { if (b.story.guests.indexOf(id) < 0) b.story.guests.push(id); });
    (eff.formulas || []).forEach(function (id) { if (b.story.formulas.indexOf(id) < 0) b.story.formulas.push(id); });
    if (eff.freeUpgrade) {
      var u = b.upgrades[eff.freeUpgrade] || 0;
      var max = (D.UPGRADES.filter(function (x) { return x.id === eff.freeUpgrade; })[0] || {}).max || 1;
      b.upgrades[eff.freeUpgrade] = Math.min(max, u + 1);
    }
  }

  function showPendingStory() {
    var b = B();
    if (!b.pending.length) return false;
    var id = b.pending.shift();
    var ev = D.STORY_EVENTS.filter(function (e) { return e.id === id; })[0];
    if (!ev) { save(); return showPendingStory(); }
    if (b.story.seen.indexOf(id) < 0) {
      b.story.seen.push(id);
      applyEffect(ev.effect);
      save(); Z.updateHUD();
    }
    var effect = effectText(ev.effect);
    Z.UI.modal({
      cls: 'story-modal',
      title: ev.title,
      body:
        '<div class="story-who">' + U.esc(ev.who || '') + '</div>' +
        '<div class="story-lines">' + (ev.lines || []).map(function (l) { return '<p>「' + U.esc(l) + '」</p>'; }).join('') + '</div>' +
        (effect ? '<div class="story-effect">' + U.esc(effect) + '</div>' : ''),
      footer: '<button class="btn primary" data-close>记下了</button>',
      onClose: function () {
        if (Z.router.current()) Z.router.refresh();
        setTimeout(function () {
          if (B().pending.length) showPendingStory();
        }, 240);
      }
    });
    save();
    return true;
  }

  function closeDayFlow(onDone) {
    if (S().craft) {
      Z.UI.toast('手上还有一串，先做完或搁下再打烊。');
      return null;
    }
    var s = closeDay();
    var rows = [
      ['今日进账', '+' + s.revenue + ' 文'],
      ['料钱', '-' + s.cost + ' 文'],
      ['房租灯油', '-' + s.expense + ' 文'],
      ['今日净利', (s.profit >= 0 ? '+ ' : '- ') + Math.abs(s.profit) + ' 文']
    ];
    if (s.expired) rows.push(['跑单', s.expired + ' 张 · 声望有损']);
    if (s.relief) rows.push(['阁主垫支', '+' + s.relief + ' 文']);
    if (s.quarterEnded) {
      rows.push(['本季营收', s.qRevenue + ' 文']);
      rows.push(['季税', '-' + s.tax + ' 文']);
      rows.push(['本季净利', (s.qProfit >= 0 ? '+ ' : '- ') + Math.abs(s.qProfit) + ' 文']);
    }
    Z.UI.modal({
      cls: 'settle-modal',
      title: s.quarterEnded ? '季末 · 结账' : '打烊 · 今日账',
      body: '<div class="settle-rows">' + rows.map(function (r) {
        return '<div class="settle-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
      }).join('') + '</div>' +
        '<p class="settle-note">' + (s.quarterEnded ? '下一季的房租从明日起算。' : '明日的料价会变，客人也会换一批。') + '</p>',
      footer: '<button class="btn primary" data-close>明日再开</button>',
      onClose: function () {
        if (onDone) onDone();
        setTimeout(function () { if (B().pending.length) showPendingStory(); }, 260);
      }
    });
    return s;
  }

  /* ---------------- 铺子 ---------------- */
  function upgradeLevel(id) { return B().upgrades[id] || 0; }
  function upgradeNext(id) {
    var u = D.UPGRADES.filter(function (x) { return x.id === id; })[0];
    if (!u) return null;
    var lv = upgradeLevel(id);
    if (lv >= u.max) return null;
    return { level: lv + 1, cost: u.costs[lv] };
  }
  function upgradeBlocked(id) {
    var b = B();
    if (id === 'tools' && upgradeLevel('tools') >= 1 && !b.story.mentor) return '拜师之后才能添第二套工具。';
    if (id === 'apprentice' && !b.story.mentor && upgradeLevel('apprentice') === 0) return '拜师之后才有人肯来帮工。';
    return null;
  }
  function buyUpgrade(id) {
    var next = upgradeNext(id);
    if (!next) return { error: '已经到顶了。' };
    var blocked = upgradeBlocked(id);
    if (blocked) return { error: blocked };
    if (S().coins < next.cost) return { error: '文钱不够。' };
    addMoney(-next.cost);
    B().upgrades[id] = next.level;
    record('expense', -next.cost, '铺子添置 · ' + (D.UPGRADES.filter(function (u) { return u.id === id; })[0] || {}).name);
    save(); Z.updateHUD();
    return { level: next.level, cost: next.cost };
  }

  function toolBonus() { return (B().upgrades.tools || 0) * 2; }
  function dryingBonus() { return (B().upgrades.drying || 0) * 4; }

  /* ---------------- 文案 ---------------- */
  function quarterName() { return D.QUARTER_NAMES[(B().quarter - 1) % 4]; }
  function dayLabel() {
    var b = B();
    return '第' + b.year + '年 · ' + quarterName() + ' · 第' + b.day + '日';
  }
  function shortDay() { return quarterName() + ' · 第' + B().day + '日'; }
  function repStars() { return Math.min(5, Math.floor((B().reputation || 0) / 20)); }
  function dueLabel(o) {
    var left = o.dueTotalDay - B().totalDays;
    if (left <= 0) return '今日到期';
    if (left === 1) return '明日到期';
    return '还有' + left + '日';
  }
  function todayProfit() {
    var b = B();
    return b.today.revenue - b.today.cost - dailyExpense();
  }

  global.ZXBusiness = {
    init: init,
    data: B,
    save: save,
    dayLabel: dayLabel,
    shortDay: shortDay,
    quarterName: quarterName,
    repStars: repStars,
    slots: slots,
    served: function () { return B().served; },
    orders: function () { return B().orders; },
    history: function () { return B().history; },
    activeOrder: activeOrder,
    orderById: orderById,
    setActive: setActive,
    dropOrder: dropOrder,
    guestAllowed: guestAllowed,
    dueLabel: dueLabel,
    priceOf: priceOf,
    marketList: marketList,
    buyHerb: buyHerb,
    inventoryValue: inventoryValue,
    materialNeed: materialNeed,
    formulaCost: formulaCost,
    missingMaterials: missingMaterials,
    consumeMaterials: consumeMaterials,
    attachCost: attachCost,
    settle: settle,
    quickRequirements: quickRequirements,
    quickFulfill: quickFulfill,
    closeDay: closeDay,
    closeDayFlow: closeDayFlow,
    dailyExpense: dailyExpense,
    todayProfit: todayProfit,
    record: record,
    checkStory: checkStory,
    showPendingStory: showPendingStory,
    themeEffect: effectText,
    upgradeLevel: upgradeLevel,
    upgradeNext: upgradeNext,
    upgradeBlocked: upgradeBlocked,
    buyUpgrade: buyUpgrade,
    toolBonus: toolBonus,
    dryingBonus: dryingBonus,
    rollPrices: rollPrices,
    generateOrders: generateOrders,
    addMoney: addMoney,
    rep: rep
  };
})(window);
