/* =========================================================
   制珠 · 十一道工序的外壳与收束
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  var WEIGHTS = { select: 5, grind: 5, sieve: 10, knead: 18, rest: 8, roll: 8, mold: 14, pierce: 10, dry: 12, polish: 10, string: 0 };
  var TOTAL_WEIGHT = 100;

  var STEP_TIME = {
    select: '配比准确度', grind: '捣制均匀度', sieve: '粉质均匀度', knead: '含水率／可塑性',
    rest: '泥团致密度', roll: '丸形均匀度', mold: '圆度饱满、无裂', pierce: '孔道居中、珠面无裂',
    dry: '干燥完成度、无开裂', polish: '目数顺序、珠面光泽', string: '不评分，仅收录'
  };

  function weightedTotal(scores) {
    var sum = 0, w = 0;
    Object.keys(WEIGHTS).forEach(function (k) {
      if (scores[k] != null) { sum += scores[k] * WEIGHTS[k]; w += WEIGHTS[k]; }
    });
    return w ? Math.round(sum / w) : 0;
  }

  function masterLine(score, step) {
    if (score >= 90) return step.master;
    if (score >= 70) return step.hint + '，不妨再来一回。';
    return step.hint + '。慢些，下回便熟了。';
  }

  function startCraft(formula, method, opts) {
    opts = opts || {};
    var st = Z.state();
    var biz = window.ZXBusiness;
    var order = biz ? biz.activeOrder() : null;
    if (order && biz.served() >= biz.slots()) {
      Z.UI.modal({
        title: '今日做满了',
        body: '<p class="confirm-text">今日已交付 ' + biz.served() + ' 单。再做也交不出去，先打烊，明日再开。</p>',
        footer: '<button class="btn primary" data-close>知道了</button>'
      });
      return;
    }
    var begin = function () {
      var cost = 0;
      if (order) {
        var miss = biz.missingMaterials(formula);
        if (miss.length) {
          Z.UI.modal({
            title: '料不够',
            body: '<p class="confirm-text">这一方还缺：</p><ul class="miss-list">' +
              miss.map(function (m) { return '<li>' + U.esc(m.name) + ' · 缺 ' + m.lack + ' 份（现有 ' + m.have + '）</li>'; }).join('') +
              '</ul><p class="confirm-text">先去进料，再回来做这一单。</p>',
            footer: '<button class="btn ghost" data-close>再想想</button><button class="btn primary" id="goto-market">去进料</button>',
            onMount: function (r, c) {
              r.querySelector('#goto-market').onclick = function () { c(); Z.router.go('market'); };
            }
          });
          return;
        }
        cost = biz.consumeMaterials(formula);
        biz.attachCost(order.id, cost);
        order.cost = cost;
      }
      st.craft = {
        formula: JSON.parse(JSON.stringify(formula)),
        formulaId: formula.id || 'my',
        formulaName: formula.name || '未名方',
        method: method || formula.method || '水法',
        scores: {},
        notes: {},
        index: 0,
        data: {},
        startedDay: st.day,
        orderId: order ? order.id : null,
        orderCost: cost,
        practice: !order,
        rewarded: false
      };
      Z.save();
      Z.router.go('craft');
    };
    if (st.craft) {
      Z.UI.modal({
        title: '案上还搁着一串',
        body: '<p class="confirm-text">手上这串走到第' + Z.cnNum(D.STEPS[Math.min(st.craft.index, D.STEPS.length - 1)].no) + '道了。要先搁下，另起一串么？</p>',
        footer: '<button class="btn ghost" id="resume-craft">接着做那串</button><button class="btn primary" id="new-craft">另起一串</button>',
        onMount: function (r, c) {
          r.querySelector('#resume-craft').onclick = function () {
            Z.save(); c(); Z.router.go('craft');
          };
          r.querySelector('#new-craft').onclick = function () {
            st.craft = null; Z.save(); c(); begin();
          };
        }
      });
      return;
    }
    begin();
  }

  Z.router.register('craft', {
    render: function (root) {
      var st = Z.state();
      if (!st.craft) {
        root.innerHTML = '<div class="page"><div class="empty-state">' + A.icon('mortar', 42) +
          '<p>案上还没有泥。先去摆一张方。</p><button class="btn primary" data-go="formula">去配伍</button></div></div>';
        root.querySelector('[data-go]').onclick = function () { Z.router.go('formula'); };
        return;
      }
      var c = st.craft;
      if (c.index >= D.STEPS.length) c.index = D.STEPS.length - 1;
      var step = D.stepById(D.STEPS[c.index].id);
      var firstHint = !st.seenSteps[step.id] ? '<span class="step-first">头一回上手 · 点「香道小识」看这一道为什么</span>' : '';
      root.innerHTML =
        '<div class="craft">' +
        '  <div class="craft-bar">' +
        '    <button class="icon-btn" data-act="leave" aria-label="搁一搁">' + A.icon('arrow', 17) + '</button>' +
        '    <div class="craft-title">' +
        '      <span class="craft-formula">' + U.esc(c.formulaName) + '</span>' +
        '      <span class="craft-method">' + (c.method === '蜜法' ? '蜜法和泥' : '水法和泥') + '</span>' +
        '    </div>' +
        '    <div class="craft-combo" id="craft-combo"></div>' +
        '    <div class="craft-dots" id="craft-dots"></div>' +
        '    <div class="craft-count">第' + Z.cnNum(step.no) + '道 · 共十一道</div>' +
        '  </div>' +
        '  <div class="step-wrap" id="step-wrap">' +
        '    <div class="step-head">' +
        '      <div class="step-no">第 ' + Z.cnNum(step.no) + ' 道</div>' +
        '      <h1 class="step-title">' + U.esc(step.name) + '</h1>' +
        '      <p class="step-detail">' + U.esc(step.detail) + '</p>' +
        '      <div class="step-meta"><span class="step-dim">' + U.esc(STEP_TIME[step.id] || '') + '</span>' +
        '      <button class="step-know" data-act="know">' + A.icon('info', 12) + '香道小识</button>' +
        firstHint + '</div>' +
        '    </div>' +
        '    <div class="step-stage" id="step-stage"></div>' +
        '    <div class="step-hint"><b>师父</b><span id="step-hint">' + U.esc(step.tip) + '</span></div>' +
        '  </div>' +
        '</div>';
      root.querySelector('[data-act="leave"]').onclick = function () {
        Z.save();
        Z.router.go('hub');
        Z.UI.toast('这一道先搁着，回来接着做');
      };
      drawDots(root, c);
      updateCombo(root, c);
    },

    mount: function (root) {
      var st = Z.state();
      if (!st.craft) return;
      var c = st.craft;
      if (c.index >= D.STEPS.length) c.index = D.STEPS.length - 1;
      var step = D.stepById(D.STEPS[c.index].id);
      var stage = root.querySelector('#step-stage');
      var mod = Z.craftSteps[step.id];
      if (!mod) {
        stage.innerHTML = '<div class="empty-state"><p>这一道还在路上。</p></div>';
        return;
      }

      var done = false;
      var ctx = {
        step: step,
        formula: c.formula,
        method: c.method,
        craft: c,
        data: c.data || {},
        stage: stage,
        root: root,
        hint: function (text) { var h = root.querySelector('#step-hint'); if (h) h.textContent = text; },
        complete: function (score, note, extra) {
          if (done) return;
          done = true;
          finishStep(step, score, note, extra);
        }
      };

      stage.classList.add('step-enter');
      mod.mount(stage, ctx);
      requestAnimationFrame(function () { stage.classList.remove('step-enter'); });

      var know = root.querySelector('[data-act="know"]');
      var isNew = !Z.state().seenSteps[step.id];
      if (know) {
        if (isNew) know.classList.add('new');
        know.onclick = function () {
          Z.state().seenSteps[step.id] = true;
          Z.save();
          know.classList.remove('new');
          var fh = root.querySelector('.step-first');
          if (fh) fh.remove();
          Z.UI.science({
            title: '工序 · ' + step.name,
            body: step.body,
            master: step.master,
            picture: step.picture + ' · 手法特写'
          });
        };
      }
    },

    unmount: function () {
      if (Z.craftCleanup) { try { Z.craftCleanup(); } catch (e) { } Z.craftCleanup = null; }
    }
  });

  function comboInfo(scores) {
    var combo = 0, max = 0;
    for (var i = 0; i < D.STEPS.length; i++) {
      var s = scores[D.STEPS[i].id];
      if (s == null) break;
      if (s >= 90) { combo++; if (combo > max) max = combo; }
      else combo = 0;
    }
    return { combo: combo, max: max, bonus: max * 6 };
  }

  function updateCombo(root, c) {
    var host = root.querySelector('#craft-combo');
    if (!host) return;
    var info = comboInfo(c.scores);
    if (info.combo > 0) {
      host.className = 'craft-combo hot' + (info.combo >= 3 ? ' blazing' : '');
      host.innerHTML = '<span class="cc-spark">✦</span>连准 <b>' + info.combo + '</b><em>香韵 +' + (info.combo * 6) + '</em>';
    } else {
      host.className = 'craft-combo';
      host.innerHTML = '<span class="cc-dim">十一道皆温润，便是一气呵成</span>';
    }
  }

  function drawDots(root, c) {
    var host = root.querySelector('#craft-dots');
    if (!host) return;
    host.innerHTML = D.STEPS.map(function (s, i) {
      var cls = i < c.index ? 'done' : i === c.index ? 'now' : '';
      var g = c.scores[s.id] != null ? D.gradeOf(c.scores[s.id]) : null;
      return '<span class="cd ' + cls + (g ? ' g-' + g.key : '') + '" title="' + U.esc(s.name) + '">' + (i + 1) + '</span>';
    }).join('');
  }

  function finishStep(step, score, note, extra) {
    var st = Z.state();
    var c = st.craft;
    if (!c) return;
    score = U.clamp(Math.round(score), 0, 100);
    if (window.ZXBusiness) {
      var bonus = window.ZXBusiness.toolBonus();
      if (step.id === 'dry') bonus += window.ZXBusiness.dryingBonus();
      score = U.clamp(score + bonus, 0, 100);
    }
    c.scores[step.id] = score;
    if (note) c.notes[step.id] = note;
    if (extra) Object.assign(c.data, extra);

    var isNew = Z.addCodex('steps', { id: step.id, name: step.name, day: st.day });
    if (step.id !== 'string') {
      var ach = { sieve: 'a2', knead: 'a4', mold: 'a6', pierce: 'a7', dry: 'a8', polish: 'a9' }[step.id];
      if (ach) Z.unlockAch(ach);
    }
    if (step.id === 'sieve') Z.addStoryDiary('d3');
    if (step.id === 'knead') Z.addStoryDiary('d4');
    if (step.id === 'mold') Z.addStoryDiary('d5');
    if (step.id === 'dry') Z.addStoryDiary('d6');
    if (step.id === 'polish') Z.addStoryDiary('d8');

    Z.save();
    updateCombo(document, c);
    if (step.id === 'string') {
      showCraftResult(extra && extra.pendant);
      return;
    }
    showStepDone(step, score);
  }

  function showStepDone(step, score) {
    var g = D.gradeOf(score);
    var st = Z.state();
    var c = st.craft;
    var info = comboInfo(c.scores);
    var comboLine = '';
    if (info.combo >= 2) comboLine = '<div class="sd-combo hot">连准 <b>' + info.combo + '</b> · 香韵 +' + (info.combo * 6) + '</div>';
    else if (info.combo === 1) comboLine = '<div class="sd-combo">连准 <b>1</b></div>';
    var overlay = document.createElement('div');
    overlay.className = 'step-done-backdrop' + (score >= 90 ? ' perfect' : '');
    overlay.innerHTML =
      '<div class="step-done' + (score >= 90 ? ' is-perfect' : '') + '">' +
      '  <div class="sd-kicker">第' + Z.cnNum(step.no) + '道 · ' + U.esc(step.name) + '</div>' +
      '  <div class="sd-word grade-' + g.key + '">' + g.word + '</div>' +
      '  <div class="sd-stars">' + Z.UI.stars(g.stars) + '</div>' +
      '  <p class="sd-line">' + U.esc(g.line) + '</p>' +
      comboLine +
      '  <div class="sd-master">' + A.icon('spark', 15) + '<span>' + U.esc(masterLine(score, step)) + '</span></div>' +
      '  <div class="sd-actions">' +
      '    <button class="btn ghost" data-act="redo">再做一回</button>' +
      '    <button class="btn primary" data-act="next">' + (step.no === 10 ? '成佩' : '下一道') + ' ' + A.icon('arrow', 15) + '</button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add('in'); });
    if (score >= 90) {
      Z.sound.perfect(info.combo);
      var rect = overlay.querySelector('.step-done').getBoundingClientRect();
      if (rect.width) Z.UI.burst(rect.left + rect.width / 2, rect.top + 70, 18, '#c9a96a');
    } else {
      Z.sound.chime();
    }

    overlay.querySelector('[data-act="redo"]').onclick = function () {
      c.scores[step.id] = null;
      delete c.scores[step.id];
      c.index = D.STEPS.findIndex(function (s) { return s.id === step.id; });
      Z.save();
      overlay.remove();
      Z.router.refresh();
    };
    overlay.querySelector('[data-act="next"]').onclick = function () {
      overlay.remove();
      c.index++;
      Z.save();
      Z.updateHUD();
      Z.router.go('craft', {}, { instant: true });
    };
  }

  /* ---------------- 收束：评第、奖励、日记 ---------------- */
  function showCraftResult(pendant) {
    var st = Z.state();
    var c = st.craft;
    if (!c) return;
    if (c.rewarded) { Z.router.go('craft'); return; }
    c.rewarded = true;
    Z.suppressToast = true;

    var total = weightedTotal(c.scores);
    var g = D.gradeOf(total);
    var combo = comboInfo(c.scores);
    var learned = Z.learnedCount();
    var biz = window.ZXBusiness;
    var order = (c.orderId && biz) ? biz.orderById(c.orderId) : null;
    var guest = order ? D.guestById(order.guestId) : null;
    var matchScore = guest ? Z.scoreFormulaForGuest(c.formula, guest) : 0;

    // 香佩收录
    if (pendant) {
      pendant.id = 'p-' + U.uid();
      pendant.day = st.day;
      pendant.formulaName = c.formulaName;
      pendant.formulaId = c.formulaId;
      pendant.beadColor = pendant.beadColor || beadColorOf(c.formula);
      pendant.grade = g.key;
      st.codex.pendants.push(pendant);
      Z.unlockAch('a10');
    }

    // 经验：连准越高，手艺越熟
    var xp = 45 + Math.round(total * 0.7) + (learned >= 5 ? 6 : 0) + combo.max * 4;
    st.stats.crafts++;
    if (total >= 90) st.stats.perfect++;
    st.stats.maxCombo = Math.max(st.stats.maxCombo || 0, combo.max);
    st.stats.bestScore = Math.max(st.stats.bestScore || 0, total);

    // 香方收录
    if (c.formulaId && D.formulaById(c.formulaId)) {
      Z.addCodex('formulas', { id: c.formulaId, name: c.formulaName, day: st.day });
      if (c.formulaId === 'qingchuang') Z.unlockAch('a12');
    } else {
      Z.addCodex('formulas', { id: c.formulaId || ('my-' + U.uid()), name: c.formulaName, day: st.day, custom: true });
    }

    // 日记一页
    var diary = makeDiary(c, total, pendant);
    st.diary.push(diary);

    Z.addXP(xp);

    // 交单结账
    var settlement = null;
    if (order && biz) {
      settlement = biz.settle(order.id, c.formula, total, pendant);
      if (settlement) {
        st.stats.orders++;
        Z.addCodex('guests', { id: guest.id, name: guest.name, day: st.day, formula: c.formulaName });
        Z.unlockAch('a13');
        Z.addStoryDiary('d7');
        if (diary && diary.extras) {
          diary.extras.guest = guest.name + '：' + guest.receive;
          diary.extras.settle = '客人付 ' + settlement.pay + ' 文 · 料钱 ' + settlement.cost + ' 文';
        }
      }
    }
    Z.save();
    Z.updateHUD();

    // 结果页
    var root = document.getElementById('view');
    var toastLayer = document.getElementById('toast-layer');
    if (toastLayer) toastLayer.innerHTML = '';
    st.craft = null;
    Z.save();
    root.innerHTML =
      '<div class="result-page">' +
      '  <div class="result-bg"></div>' +
      '  <div class="result-inner">' +
      '    <div class="result-kicker">第 ' + Z.cnNum(st.stats.crafts) + ' 串 · ' + (biz ? biz.dayLabel() : Z.dayLabel()) + '</div>' +
      '    <h1 class="result-title">' + U.esc(c.formulaName) + '</h1>' +
      '    <p class="result-sub">' + (c.method === '蜜法' ? '蜜法和泥' : '水法和泥') + ' · ' + U.esc(Z.computeScent(Z.formulaEntries(c.formula)).label) + '</p>' +
      (guest ? '<p class="result-guest-line">「' + U.esc(guest.receive) + '」<em>—— ' + U.esc(guest.name) + '</em></p>' : '') +
      '    <div class="result-main">' +
      '      <div class="result-pendant" id="result-pendant">' + (pendant ? Z.UI.beadString(pendant, { size: 26 }) : '') + '</div>' +
      '      <div class="result-card">' +
      '        <div class="result-grade">' + Z.UI.sealGrade(total) + '</div>' +
      '        <div class="result-stars">' + Z.UI.stars(g.stars) + '</div>' +
      '        <p class="result-line">' + U.esc(g.line) + '</p>' +
      (combo.max >= 2 ? '<div class="result-combo"><span class="rc-spark">✦</span>最高连准 <b>' + combo.max + '</b> · 香韵加成 +' + combo.bonus + '</div>' : '') +
      (combo.max >= 10 ? '<div class="perfection-seal">一气呵成</div>' : '') +
      '        <div class="result-scores">' + stepScoreList(c.scores) + '</div>' +
      (settlement ? '<div class="result-settle">' +
        '<div><span>料钱</span><b>- ' + settlement.cost + '</b></div>' +
        '<div><span>客人付</span><b>+ ' + settlement.pay + '</b></div>' +
        '<div class="net"><span>净利</span><b>' + (settlement.net >= 0 ? '+ ' : '- ') + Math.abs(settlement.net) + '</b></div>' +
        '<div><span>声望</span><b class="' + (settlement.repChange >= 0 ? 'up' : 'down') + '">' + (settlement.repChange >= 0 ? '+' : '') + settlement.repChange + '</b></div>' +
        '</div>' : '<div class="result-practice">练习之作 · 不入账</div>') +
      (settlement ? '<div class="result-note">料钱按本串用料计；进料现付记在账房。</div>' : '') +
      '        <div class="result-rewards">' +
      '          <span>经验 +' + xp + '</span><span>手札添一页</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="result-actions">' +
      '      <button class="btn primary" data-act="hub">' + (settlement ? '收下银子' : '收下这串') + '</button>' +
      '      <button class="btn ghost" data-act="same">照方练手</button>' +
      '      <button class="btn ghost" data-act="again">' + (biz ? '再接一单' : '再做一串') + '</button>' +
      '      <button class="btn ghost" data-act="diary">翻手札</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    root.querySelector('[data-act="hub"]').onclick = function () {
      Z.state().craft = null;
      Z.save();
      Z.router.go('hub');
    };
    root.querySelector('[data-act="same"]').onclick = function () {
      var f = c.formula, m = c.method;
      Z.state().craft = null;
      Z.save();
      Z.startCraft(f, m);
    };
    root.querySelector('[data-act="again"]').onclick = function () {
      Z.state().craft = null;
      Z.state().draftFormula = null;
      Z.save();
      Z.router.go(window.ZXBusiness ? 'guests' : 'formula');
    };
    root.querySelector('[data-act="diary"]').onclick = function () {
      Z.state().craft = null;
      Z.save();
      Z.router.go('diary');
    };
    Z.sound.chime();
    setTimeout(function () { Z.suppressToast = false; }, 900);
  }

  function stepScoreList(scores) {
    return D.STEPS.filter(function (s) { return scores[s.id] != null; }).map(function (s) {
      var g = D.gradeOf(scores[s.id]);
      return '<span class="one-score"><i>' + U.esc(s.name) + '</i><b class="grade-' + g.key + '">' + g.word + '</b></span>';
    }).join('');
  }

  function beadColorOf(formula) {
    var ents = Z.formulaEntries(formula);
    if (!ents.length) return '#6b4a33';
    var h = D.herbById(ents[0].herb);
    return h ? A.mixHex(h.color, '#4f3524', 0.6) : '#6b4a33';
  }

  function makeDiary(c, total, pendant) {
    var st = Z.state();
    var g = D.gradeOf(total);
    var f = D.formulaById(c.formulaId);
    var firstOfFormula = !Z.state().diary.some(function (d) { return d.formulaId === c.formulaId; });
    var text = (f && firstOfFormula && f.diary) ? f.diary : autoDiary(c, total);
    var learned = D.STEPS.map(function (s) { return s.name; }).join('、');
    return {
      id: 'c-' + st.day + '-' + U.uid(),
      day: st.day,
      weather: st.weather,
      title: c.formulaName + ' · 第' + Z.cnNum(st.stats.crafts) + '串',
      text: text,
      learned: '走完十一道工序，' + (c.method === '蜜法' ? '蜜法' : '水法') + '和泥',
      master: g.key === 'wenrun' ? '这一手，稳了，收进谱里罢。' : g.key === 'shangke' ? '已成模样，还可再匀一匀。' : '慢些，下回便熟了。',
      formulaId: c.formulaId,
      extras: {
        ratio: ratioText(c.formula),
        grade: g.word,
        stars: g.stars,
        pendant: pendant ? (pendant.cord + '绳 · ' + pendant.count + '颗') : '未成佩',
        steps: learned
      }
    };
  }

  function ratioText(formula) {
    var parts = [];
    ['君', '臣', '佐', '使'].forEach(function (r) {
      (formula.roles[r] || []).forEach(function (e) {
        var h = D.herbById(e.herb);
        parts.push((h ? h.name : e.herb) + ' ' + e.parts);
      });
    });
    return parts.join(' · ');
  }

  function autoDiary(c, total) {
    var g = D.gradeOf(total);
    var lines = [
      '今日把' + c.formulaName + '走了一遍。' + (c.method === '蜜法' ? '蜜温过再揉，泥团比水法的润。' : '水半勺半勺地加，泥拢成团时掌心温温的。') +
      '入模时力道' + (total >= 85 ? '恰好' : '还差些准头') + '，穿孔时屏着气，针尖落在珠心上。' +
      '珠子上了插板，阴凉处搁了几日，指腹轻叩，声儿不闷了才算干透。' +
      '砂纸一级级换过，光从珠里头隐隐透出来，不刺眼。' +
      '这一串收进香佩谱，评第' + g.word + '。',
      '今日做得慢，倒也不觉得久。' + c.formulaName + '的君臣佐使排定，' +
      '色晕在碟里' + (total >= 80 ? '慢慢淡开' : '浓了一层') + '，烟形' + (total >= 80 ? '直直往上走' : '绕了绕') + '。' +
      '搓丸时手心稍热，丸子匀得比上回好些。' +
      '师父路过，没说什么，只把细砂纸往这边推了推。'
    ];
    return U.pick(lines);
  }

  Z.startCraft = startCraft;
  Z.weightedTotal = weightedTotal;
  Z.craftSteps = Z.craftSteps || {};
})();
