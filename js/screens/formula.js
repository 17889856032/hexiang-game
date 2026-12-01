/* =========================================================
   香方配伍 · 君臣佐使
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  var ROLES = [
    { key: '君', desc: '定主气，一张方的主心骨' },
    { key: '臣', desc: '相帮衬，替君开一层转折' },
    { key: '佐', desc: '补其偏，把棱角抹圆' },
    { key: '使', desc: '引其行、和其余，份量最轻' }
  ];
  var DEFAULT_PARTS = { '君': 4, '臣': 2, '佐': 2, '使': 0.5 };

  var draft = null;

  function emptyComp() { return { '君': [], '臣': [], '佐': [], '使': [] }; }

  function ensureDraft(params) {
    if (params && params.formulaId) {
      var f = D.formulaById(params.formulaId);
      if (f) {
        draft = { name: f.name, method: f.method, roles: JSON.parse(JSON.stringify(f.roles)), from: f.id };
        return;
      }
    }
    if (params && params.customId) {
      var c = Z.state().formulas.filter(function (x) { return x.id === params.customId; })[0];
      if (c) {
        draft = { name: c.name, method: c.method, roles: JSON.parse(JSON.stringify(c.roles)), from: c.id };
        return;
      }
    }
    if (draft) return;
    var saved = Z.state().draftFormula;
    if (saved) { draft = JSON.parse(JSON.stringify(saved)); return; }
    // 新方：默认晴窗
    var qc = D.formulaById('qingchuang');
    draft = { name: '未名方', method: '水法', roles: JSON.parse(JSON.stringify(qc.roles)), from: null };
    draft.name = '';
    draft.roles = emptyComp();
  }

  function entries() {
    var out = [];
    ROLES.forEach(function (r) {
      (draft.roles[r.key] || []).forEach(function (e) { out.push({ herb: e.herb, parts: e.parts, role: r.key }); });
    });
    return out;
  }

  function compFormula() {
    return { id: draft.from || 'draft', name: draft.name || '未名方', method: draft.method, roles: JSON.parse(JSON.stringify(draft.roles)), lv: 1, scent: '' };
  }

  function partLabel(p) {
    if (p <= 0.3) return '极轻';
    if (p < 1) return p.toFixed(1);
    return String(Math.round(p * 10) / 10);
  }

  function roleSlotHTML(role) {
    var list = draft.roles[role.key] || [];
    var chips = list.map(function (e, i) {
      var h = D.herbById(e.herb);
      if (!h) return '';
      return '<div class="role-chip" data-role="' + role.key + '" data-idx="' + i + '">' +
        '<span class="rc-art">' + A.herb(h, { plate: false }) + '</span>' +
        '<span class="rc-main"><b>' + U.esc(h.name) + '</b><em>' + U.esc(h.smell) + '</em></span>' +
        '<span class="rc-parts">' +
        '<button class="rc-step" data-dir="-1" aria-label="减份">−</button>' +
        '<span class="rc-num">' + partLabel(e.parts) + '</span>' +
        '<button class="rc-step" data-dir="1" aria-label="加份">+</button>' +
        '</span>' +
        '<button class="rc-del" aria-label="取出">' + A.icon('close', 12) + '</button>' +
        '</div>';
    }).join('');
    return '<div class="role-slot role-' + role.key + '" data-role="' + role.key + '">' +
      '<div class="role-head"><span class="role-word">' + role.key + '</span><span class="role-desc">' + role.desc + '</span>' +
      (list.length < 3 ? '<button class="role-add" data-add="' + role.key + '">' + A.icon('info', 12) + '添一味</button>' : '') +
      '</div>' +
      '<div class="role-list">' + (chips || '<button class="role-empty" data-add="' + role.key + '">＋ 择一味香</button>') + '</div>' +
      '</div>';
  }

  function recipeList() {
    var st = Z.state();
    var old = D.FORMULAS.map(function (f) {
      var lock = !Z.formulaUnlocked(f);
      return '<button class="recipe-row' + (draft.from === f.id ? ' on' : '') + (lock ? ' locked' : '') + '" data-formula="' + f.id + '">' +
        '<span class="rr-name">' + U.esc(f.name) + '</span>' +
        '<span class="rr-meta">' + U.esc(f.scent) + '</span>' +
        '<span class="rr-lv">' + (lock ? 'Lv.' + f.lv : f.method) + '</span>' +
        '</button>';
    }).join('');
    var custom = st.formulas.map(function (f) {
      return '<button class="recipe-row' + (draft.from === f.id ? ' on' : '') + '" data-custom="' + f.id + '">' +
        '<span class="rr-name">' + U.esc(f.name) + '</span>' +
        '<span class="rr-meta">自家排方</span>' +
        '<span class="rr-lv">' + (f.method || '水法') + '</span>' +
        '</button>';
    }).join('');
    return '<div class="recipe-group"><div class="recipe-title">传世旧方</div>' + old + '</div>' +
      (custom ? '<div class="recipe-group"><div class="recipe-title">自排之方</div>' + custom + '</div>' : '') +
      '<button class="recipe-new" data-new="1">' + A.icon('spark', 14) + '另排一张</button>';
  }

  Z.router.register('formula', {
    render: function (root, params) {
      ensureDraft(params);
      var st = Z.state();
      var methodLocked = !Z.methodUnlocked('蜜法');
      var biz = window.ZXBusiness;
      var activeOrder = biz ? biz.activeOrder() : null;
      var activeGuest = activeOrder ? D.guestById(activeOrder.guestId) : null;
      var activeCord = activeOrder ? (D.AUX.cords.filter(function (c) { return c.id === activeOrder.cord; })[0] || {}).name : '';

      root.innerHTML =
        '<div class="page formula-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">香方配伍<small>君定主气，臣佐各守其位</small></h1>' +
        '      <p class="page-sub">同一味檀香，臣药换作陈皮便清润，换作艾草便温沉。份数没有定式，看色晕与烟形一点点挪，挪到合意处。</p>' +
        '    </div>' +
        '    <div class="page-actions">' +
        (activeGuest ? '<span class="tag red">正替「' + U.esc(activeGuest.name) + '」排方</span>' : '<span class="tag">练习 · 不入账</span>') +
        '      <button class="btn small ghost" data-help="1">君臣佐使是什么</button>' +
        '    </div>' +
        '  </div>' +
        (activeOrder ? '<div class="order-banner">' +
          '<span class="ob-kicker">今日的帖</span>' +
          '<b>' + U.esc(activeGuest.name) + '</b>' +
          '<span>要「' + U.esc(activeGuest.prefers) + '」 · ' + activeOrder.count + ' 颗 · ' + (activeCord || '素麻') + '绳 · 预算 ' + activeOrder.budget + ' 文 · ' + biz.dueLabel(activeOrder) + '</span>' +
          '<span class="ob-mat" id="order-mat">先排方，再算料钱</span>' +
          '</div>' : '') +
        '  <div class="formula-layout">' +
        '    <aside class="recipe-list panel">' +
        '      <div class="panel-title">香方谱</div>' +
        '      <div class="recipe-scroll">' + recipeList() + '</div>' +
        '    </aside>' +
        '    <section class="mixer panel">' +
        '      <div class="mixer-head">' +
        '        <div class="mixer-namewrap">' +
        '          <input class="mixer-name" id="mixer-name" maxlength="8" placeholder="替这张方取个名" value="' + U.esc(draft.name) + '" aria-label="香方名">' +
        '          <span class="mixer-hint">方名随心意，收进香方谱时便用这个</span>' +
        '        </div>' +
        '        <div class="method-switch">' +
        '          <button class="method' + (draft.method === '水法' ? ' on' : '') + '" data-method="水法">' + A.icon('bowl', 15) + '水法<small>少量多次</small></button>' +
        '          <button class="method' + (draft.method === '蜜法' ? ' on' : '') + (methodLocked ? ' locked' : '') + '" data-method="蜜法">' + A.icon('fire', 15) + '蜜法<small>' + (methodLocked ? 'Lv.5 开' : '控蜜温') + '</small></button>' +
        '        </div>' +
        '      </div>' +
        '      <div class="role-grid" id="role-grid">' +
        ROLES.map(roleSlotHTML).join('') +
        '      </div>' +
        '      <div class="mixer-foot">' +
        '        <button class="btn ghost small" data-act="clear">倒空重排</button>' +
        '        <span class="mixer-total" id="mixer-total"></span>' +
        '      </div>' +
        '    </section>' +
        '    <aside class="scent-panel">' +
        '      <div id="scent-holder"></div>' +
        '      <div class="panel scent-read">' +
        '        <div class="scent-name" id="scent-name">—</div>' +
        '        <div class="scent-gauges" id="scent-gauges"></div>' +
        '        <div class="scent-match" id="scent-match"></div>' +
        '        <div class="scent-actions">' +
        '          <button class="btn primary block" data-act="craft">照方制珠</button>' +
        '          <button class="btn ghost block" data-act="saveformula">收进香方谱</button>' +
        '        </div>' +
        '        <p class="scent-note">色晕、烟形、山色三处景，替看不见的香说话。</p>' +
        '      </div>' +
        '    </aside>' +
        '  </div>' +
        '  <div class="mobile-formula-bar">' +
        '    <button class="btn ghost" data-act="save-m">收进香方谱</button>' +
        '    <button class="btn primary" data-act="craft-m">照方制珠</button>' +
        '  </div>' +
        '</div>';

      function bind() {
        root.querySelectorAll('[data-formula]').forEach(function (b) {
          b.onclick = function () {
            var f = D.formulaById(b.getAttribute('data-formula'));
            if (!Z.formulaUnlocked(f)) { Z.UI.toast('这张方要到 Lv.' + f.lv + ' 才开'); return; }
            draft = { name: f.name, method: f.method, roles: JSON.parse(JSON.stringify(f.roles)), from: f.id };
            Z.state().draftFormula = draft;
            Z.router.refresh();
          };
        });
        root.querySelectorAll('[data-custom]').forEach(function (b) {
          b.onclick = function () {
            var f = Z.state().formulas.filter(function (x) { return x.id === b.getAttribute('data-custom'); })[0];
            if (!f) return;
            draft = { name: f.name, method: f.method, roles: JSON.parse(JSON.stringify(f.roles)), from: f.id };
            Z.state().draftFormula = draft;
            Z.router.refresh();
          };
        });
        var nb = root.querySelector('[data-new]');
        if (nb) nb.onclick = function () {
          draft = { name: '', method: '水法', roles: emptyComp(), from: null };
          Z.state().draftFormula = draft;
          Z.router.refresh();
        };
        var nameInput = root.querySelector('#mixer-name');
        if (nameInput) nameInput.oninput = function () { draft.name = nameInput.value; Z.save(); };
        root.querySelectorAll('[data-method]').forEach(function (b) {
          b.onclick = function () {
            var m = b.getAttribute('data-method');
            if (m === '蜜法' && methodLocked) { Z.UI.toast('蜜法要到 Lv.5 制香学徒才开，先用水法。'); return; }
            draft.method = m;
            Z.state().draftFormula = draft;
            bind(); update();
          };
        });
        root.querySelectorAll('[data-add]').forEach(function (b) {
          b.onclick = function () { picker(b.getAttribute('data-add')); };
        });
        root.querySelectorAll('.role-chip').forEach(function (chip) {
          var role = chip.getAttribute('data-role');
          var idx = Number(chip.getAttribute('data-idx'));
          chip.querySelectorAll('.rc-step').forEach(function (b) {
            b.onclick = function (e) {
              e.stopPropagation();
              var dir = Number(b.getAttribute('data-dir'));
              var item = draft.roles[role][idx];
              var p = item.parts + dir * (item.parts < 1 ? 0.1 : 0.5);
              p = Math.round(p * 10) / 10;
              item.parts = U.clamp(p, 0.2, 30);
              Z.state().draftFormula = draft;
              Z.save(); bind(); update();
            };
          });
          chip.querySelector('.rc-del').onclick = function (e) {
            e.stopPropagation();
            draft.roles[role].splice(idx, 1);
            Z.state().draftFormula = draft;
            Z.save(); bind(); update();
          };
        });
        var clear = root.querySelector('[data-act="clear"]');
        if (clear) clear.onclick = function () {
          draft.roles = emptyComp();
          Z.state().draftFormula = draft;
          Z.save(); bind(); update();
        };
        root.querySelector('[data-act="craft"]').onclick = craftNow;
        root.querySelector('[data-act="saveformula"]').onclick = saveFormula;
        var cm = root.querySelector('[data-act="craft-m"]');
        if (cm) cm.onclick = craftNow;
        var sm = root.querySelector('[data-act="save-m"]');
        if (sm) sm.onclick = saveFormula;
        var help = root.querySelector('[data-help]');
        if (help) help.onclick = function () {
          var c = D.CULTURE.filter(function (x) { return x.id === 'roles'; })[0];
          Z.UI.science({ title: '香道小识 · 君臣佐使', body: c.body, master: c.master, picture: '图四 · 工序流程信息图' });
          if (!Z.state().seenCulture.roles) {
            Z.state().seenCulture.roles = true;
            Z.addCodex('culture', 'roles');
            Z.save();
          }
        };
        update();
      }

      function update() {
        var host = root.querySelector('#scent-holder');
        if (!host) return;
        var list = entries();
        var scent = Z.computeScent(list);
        host.innerHTML = Z.UI.scentScene(scent, { compact: true });
        root.querySelector('#scent-name').textContent = list.length ? scent.label : '尚无香方';
        var gauges = '';
        [['clear', '清润'], ['warm', '温沉'], ['deep', '幽远']].forEach(function (g) {
          gauges += '<div class="gauge"><span>' + g[1] + '</span><div class="bar"><i style="width:' + Math.round(scent[g[0]] * 100) + '%"></i></div></div>';
        });
        gauges += '<div class="gauge-temp">' + (scent.temp > 0.35 ? '偏温' : scent.temp < -0.25 ? '偏凉' : '温凉相和') + ' · ' + (scent.smoke === 'straight' ? '烟直' : scent.smoke === 'soft' ? '烟缓' : '烟断') + ' · ' + (scent.mountain === 'clear' ? '山色明' : scent.mountain === 'misty' ? '山含雾' : '山影淡') + '</div>';
        root.querySelector('#scent-gauges').innerHTML = gauges;

        var total = 0;
        list.forEach(function (e) { total += e.parts; });
        root.querySelector('#mixer-total').textContent = list.length ? '共 ' + list.length + ' 味 · 份数 ' + U.clamp(total, 0, 99).toFixed(1) : '四格还空着';

        var matchEl = root.querySelector('#scent-match');
        var order = biz ? biz.activeOrder() : null;
        var guest = order ? D.guestById(order.guestId) : null;
        if (guest && list.length) {
          var score = Z.scoreFormulaForGuest(compFormula(), guest);
          var band = score >= 85 ? '正合' : score >= 70 ? '大致对路' : '差着一点';
          var bandCls = score >= 85 ? 'good' : score >= 70 ? 'mid' : 'low';
          matchEl.innerHTML = '<div class="match-head"><span>读帖 · 「' + U.esc(guest.name) + '」</span><b class="match-band ' + bandCls + '">' + band + '</b></div>' +
            '<p>' + (score >= 85 ? '正合他帖里没说尽的那句。' : score >= 70 ? '大致对路，再挪一挪份数。' : '差着一点，读一读帖再排。') + '</p>';
        } else {
          matchEl.innerHTML = '';
        }
        var costEl = root.querySelector('#order-mat');
        if (costEl && order) {
          if (!list.length) {
            costEl.textContent = '先排方，再算料钱';
            costEl.classList.remove('bad');
          } else {
            var cost = biz.formulaCost(compFormula());
            var miss = biz.missingMaterials(compFormula());
            costEl.textContent = '料钱约 ' + cost + ' 文' + (miss.length ? ' · 缺 ' + miss.length + ' 味' : ' · 料齐') + (cost > order.budget ? ' · 高于预算' : '');
            costEl.classList.toggle('bad', miss.length > 0 || cost > order.budget);
          }
        }
        var craftBtn = root.querySelector('[data-act="craft"]');
        if (craftBtn) craftBtn.disabled = !hasLord();
        var cm = root.querySelector('[data-act="craft-m"]');
        if (cm) cm.disabled = !hasLord();
        var sm = root.querySelector('[data-act="save-m"]');
        if (sm) sm.disabled = !hasLord();
      }

      function hasLord() {
        return (draft.roles['君'] || []).length > 0 && entries().length >= 2;
      }

      function picker(role) {
        var st = Z.state();
        var herbs = D.HERBS.slice();
        Z.UI.modal({
          title: '为「' + role + '」择一味香',
          cls: 'picker-modal',
          body:
            '<p class="picker-lead">' + ROLES.filter(function (r) { return r.key === role; })[0].desc + '。已认过的香，认起来更顺手。</p>' +
            '<div class="picker-grid">' + herbs.map(function (h) {
              var lock = !Z.herbUnlocked(h);
              var used = (draft.roles[role] || []).some(function (e) { return e.herb === h.id; });
              return '<button class="picker-item' + (lock ? ' locked' : '') + (used ? ' used' : '') + '" data-pick="' + h.id + '">' +
                A.herb(h, { plate: false }) +
                '<span class="pi-name">' + U.esc(h.name) + '</span>' +
                '<span class="pi-meta">' + U.esc(h.smell) + '</span>' +
                (lock ? '<span class="pi-lock">Lv.' + h.lv + '</span>' : used ? '<span class="pi-lock">已在方中</span>' : '<span class="pi-prof">' + (Z.proficiency(h.id) >= 100 ? '已识' : '未熟') + '</span>') +
                '</button>';
            }).join('') + '</div>',
          footer: '<button class="btn ghost" data-close>合上</button>',
          onMount: function (r, close) {
            r.querySelectorAll('[data-pick]').forEach(function (b) {
              b.onclick = function () {
                var h = D.herbById(b.getAttribute('data-pick'));
                if (!Z.herbUnlocked(h)) { Z.UI.toast('这味香还没开。'); return; }
                if ((draft.roles[role] || []).some(function (e) { return e.herb === h.id; })) return;
                if ((draft.roles[role] || []).length >= 3) { Z.UI.toast('一格至多三味，再多便乱了。'); return; }
                draft.roles[role].push({ herb: h.id, parts: DEFAULT_PARTS[role] });
                if (!draft.name) draft.name = suggestName();
                Z.state().draftFormula = draft;
                Z.save(); close(); bind(); update();
                Z.sound.step('herb');
              };
            });
          }
        });
      }

      function suggestName() {
        var list = entries();
        if (!list.length) return '';
        var scent = Z.computeScent(list);
        var lord = D.herbById(list[0].herb);
        return lord.name.slice(0, 1) + '香';
      }

      function saveFormula() {
        if (!hasLord()) { Z.UI.toast('至少要有君药与一味帮衬，才算成方。'); return; }
        var name = (draft.name || '').trim();
        if (!name) { Z.UI.toast('先替这张方取个名。'); return; }
        Z.UI.modal({
          title: '收进香方谱',
          body: '<p class="confirm-text">方名：<b>' + U.esc(name) + '</b><br>香性：<b>' + U.esc(Z.computeScent(entries()).label) + '</b><br>君臣佐使：' + U.esc(ROLES.map(function (r) {
            return r.key + ' ' + (draft.roles[r.key] || []).map(function (e) { return D.herbById(e.herb).name; }).join('、');
          }).filter(function (s) { return s.length > 2; }).join('　')) + '</p>',
          footer: '<button class="btn ghost" data-close>再改改</button><button class="btn primary" id="do-saveformula">收进谱里</button>',
          onMount: function (r, close) {
            r.querySelector('#do-saveformula').onclick = function () {
              var st = Z.state();
              var id = 'my-' + U.uid();
              var f = {
                id: id, name: name, method: draft.method, lv: 1,
                roles: JSON.parse(JSON.stringify(draft.roles)),
                scent: Z.computeScent(entries()).label,
                custom: true, day: st.day
              };
              st.formulas.push(f);
              draft.from = id;
              Z.addCodex('formulas', { id: id, name: name, day: st.day, custom: true });
              Z.addXP(6);
              Z.save(); close();
              Z.UI.toast('「' + name + '」收进香方谱');
              Z.router.refresh();
            };
          }
        });
      }

      function craftNow() {
        if (!hasLord()) { Z.UI.toast('君药还空着，先排一味。'); return; }
        var f = {
          id: draft.from || ('my-' + U.uid()),
          name: (draft.name || '未名方').trim() || '未名方',
          method: draft.method,
          roles: JSON.parse(JSON.stringify(draft.roles)),
          scent: Z.computeScent(entries()).label,
          custom: !draft.from || !D.formulaById(draft.from)
        };
        Z.state().draftFormula = draft;
        Z.startCraft(f, draft.method);
      }

      bind();
    }
  });
})();
