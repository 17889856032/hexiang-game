/* =========================================================
   识香研习
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  var filter = 'all';
  var TABS = [
    { key: 'all', name: '全部' },
    { key: '基础', name: '基础' },
    { key: '进阶', name: '进阶' },
    { key: '稀有', name: '稀有' },
    { key: 'learned', name: '已收' }
  ];

  function tierOf(h) { return h.tier; }

  function card(h) {
    var st = Z.state();
    var locked = !Z.herbUnlocked(h);
    var prof = Z.proficiency(h.id);
    var learned = prof >= 100;
    return '<button class="herb-card' + (locked ? ' locked' : '') + (learned ? ' learned' : '') + '" data-herb="' + h.id + '"' + (locked ? ' aria-disabled="true"' : '') + '>' +
      '<span class="hc-art">' + A.herb(h) + '</span>' +
      '<span class="hc-body">' +
      '<span class="hc-name">' + U.esc(h.name) + '<em class="tier tier-' + (h.tier === '基础' ? 'base' : h.tier === '进阶' ? 'mid' : h.tier === '稀有' ? 'rare' : 'old') + '">' + h.tier + '</em></span>' +
      '<span class="hc-look">' + U.esc(h.look) + '</span>' +
      '<span class="hc-bar"><i style="width:' + prof + '%"></i></span>' +
      '<span class="hc-meta">' + (locked ? 'Lv.' + h.lv + ' 方开' : learned ? '已收进香料谱' : '熟练 ' + prof + ' / 100') + '</span>' +
      '</span>' +
      (learned ? '<span class="hc-seal">收</span>' : '') +
      (locked ? '<span class="hc-lock">' + A.icon('lock', 16) + '</span>' : '') +
      '</button>';
  }

  function list() {
    var st = Z.state();
    return D.HERBS.filter(function (h) {
      if (filter === 'learned') return Z.proficiency(h.id) >= 100;
      if (filter !== 'all') return h.tier === filter;
      return true;
    });
  }

  Z.router.register('study', {
    render: function (root) {
      var st = Z.state();
      var learned = Z.learnedCount();
      root.innerHTML =
        '<div class="page study-page">' +
        '  <div class="page-head">' +
        '    <div>' +
        '      <a class="back-link" href="#" data-back>' + A.icon('arrow', 15) + '回香阁</a>' +
        '      <h1 class="page-title">识香研习<small>草木认熟了，配伍才不必凭猜</small></h1>' +
        '      <p class="page-sub">已收 <b>' + learned + '</b> / ' + D.HERBS.length + ' 味 · 反复研习可长熟练度，熟到一处，这味香的适宜用量自己就清楚了。</p>' +
        '    </div>' +
        '    <div class="page-actions">' +
        '      <div class="study-tabs">' + TABS.map(function (t) {
          return '<button class="tab' + (filter === t.key ? ' on' : '') + '" data-filter="' + t.key + '">' + t.name + '</button>';
        }).join('') + '</div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="herb-grid" id="herb-grid">' + list().map(card).join('') + '</div>' +
        '  <div class="study-foot">' +
        '    <p>二十二味香分三阶，随等级渐开，不一次堆到眼前。基础十味在 Lv.1，进阶七味在 Lv.10，稀有五味在 Lv.15。</p>' +
        '    <button class="btn small" data-focus="quiz">闭眼认香 · 随手考一考</button>' +
        '  </div>' +
        '</div>';

      root.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); Z.router.go('hub'); };
      root.querySelectorAll('[data-filter]').forEach(function (b) {
        b.onclick = function () {
          filter = b.getAttribute('data-filter');
          Z.router.refresh();
        };
      });
      root.querySelectorAll('[data-herb]').forEach(function (b) {
        b.onclick = function () {
          var h = D.herbById(b.getAttribute('data-herb'));
          if (!Z.herbUnlocked(h)) {
            Z.UI.toast('这味香要到 Lv.' + h.lv + ' 才开。先把手上的认熟，不急。');
            return;
          }
          openHerb(root, h);
        };
      });
      var q = root.querySelector('[data-focus="quiz"]');
      if (q) q.onclick = function () {
        var pool = D.HERBS.filter(function (h) { return Z.herbUnlocked(h); });
        if (pool.length < 4) { Z.UI.toast('先多认几味，才考得起来。'); return; }
        quiz(U.pick(pool));
      };
    }
  });

  /* ---------- 香材详页 ---------- */
  function openHerb(root, h) {
    var st = Z.state();
    var prof = Z.proficiency(h.id);
    var learned = prof >= 100;
    var first = !st.seenHerbs[h.id];

    var backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    backdrop.innerHTML =
      '<aside class="drawer herb-drawer" role="dialog" aria-label="' + U.esc(h.name) + '">' +
      '  <button class="drawer-close" aria-label="合上">' + A.icon('close', 18) + '</button>' +
      '  <div class="hd-scroll">' +
      '    <div class="hd-top">' +
      '      <div class="hd-art">' + A.herb(h) + '</div>' +
      '      <div class="hd-head">' +
      '        <div class="hd-kicker">' + h.tier + ' · ' + (h.tier === '基础' ? '第一阶' : h.tier === '进阶' ? '第二阶' : '第三阶') + '</div>' +
      '        <h2>' + U.esc(h.name) + '</h2>' +
      '        <div class="hd-tags">' +
      '          <span class="tag">' + U.esc(h.nature) + '</span>' +
      '          <span class="tag green">' + U.esc(h.smell) + '</span>' +
      '          <span class="tag">' + U.esc(h.origin) + '</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="hd-props">' +
      '      <div class="hd-prop"><span>外观辨识</span><p>' + U.esc(h.look) + '</p></div>' +
      '      <div class="hd-prop"><span>常见配伍</span><p>' + h.pair.map(U.esc).join('、') + '</p></div>' +
      '    </div>' +
      '    <p class="hd-text">' + U.esc(h.body) + '</p>' +
      '    <div class="hd-master">' + A.icon('spark', 15) + '<span>师父说：' + U.esc(h.master) + '</span></div>' +
      '    <div class="hd-scent">' +
      '      <div class="hd-scent-head"><span>这一味的香性</span><em>色晕 · 烟形 · 山色</em></div>' +
      Z.UI.scentScene(Z.computeScent([{ herb: h.id, parts: 1 }]), { compact: true }) +
      '    </div>' +
      (h.photo ? '<figure class="hd-photo"><img src="' + h.photo + '" alt="' + U.esc(h.name) + '干料"><figcaption>干料原貌</figcaption></figure>' : '') +
      '    <div class="hd-study">' +
      '      <div class="hd-study-head"><span>熟练度</span><b id="hd-prof">' + prof + '</b><span class="hd-study-max">/ 100</span></div>' +
      '      <div class="bar green"><i id="hd-bar" style="width:' + prof + '%"></i></div>' +
      '      <p class="hd-study-note" id="hd-note">' + (learned ? '已收进香料谱，往后配伍时自会用到。' : '细看干料原貌，或闭眼闻一闻，都长熟练度。') + '</p>' +
      '    </div>' +
      '    <div class="hd-actions">' +
      '      <button class="btn" data-act="look">' + A.icon('herb', 16) + '细看干料</button>' +
      '      <button class="btn" data-act="smell">' + A.icon('fire', 16) + '闻一闻</button>' +
      '      <button class="btn ghost" data-act="quiz">闭眼认香</button>' +
      '    </div>' +
      '    <div class="hd-ref">香道图鉴 · 香料谱 · 收录日期以中式纪日，配图' + (h.photo ? '见干料原貌' : '为手绘') + '。</div>' +
      '  </div>' +
      '</aside>';

    root.appendChild(backdrop);
    requestAnimationFrame(function () { backdrop.classList.add('in'); });
    function close() {
      backdrop.classList.remove('in');
      setTimeout(function () { backdrop.remove(); }, 280);
    }
    backdrop.querySelector('.drawer-close').onclick = close;
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });

    var profEl = backdrop.querySelector('#hd-prof');
    var barEl = backdrop.querySelector('#hd-bar');
    var noteEl = backdrop.querySelector('#hd-note');

    function refresh() {
      var p = Z.proficiency(h.id);
      if (profEl) profEl.textContent = p;
      if (barEl) barEl.style.width = p + '%';
      if (noteEl) noteEl.textContent = p >= 100 ? '已收进香料谱，往后配伍时自会用到。' : '细看干料原貌，或闭眼闻一闻，都长熟练度。';
      if (p >= 100 && !learned) {
        learned = true;
        close();
        Z.router.refresh();
      }
    }

    function doStudy(n, soundName) {
      var before = Z.proficiency(h.id);
      var after = Z.addStudy(h.id, n);
      Z.addXP(2);
      if (after >= 100 && before < 100) {
        Z.UI.toast('「' + h.name + '」已认熟，收进香料谱', 'codex');
        refresh();
        setTimeout(close, 700);
      } else {
        refresh();
        Z.UI.toast('熟练 +' + Math.min(n, after - before) + ' · ' + h.name);
      }
      Z.save();
      Z.sound.step(soundName || 'tap');
      var art = backdrop.querySelector('.hd-art');
      art.classList.remove('pulse');
      void art.offsetWidth;
      art.classList.add('pulse');

      if (Z.state().stats.studyCount >= 3) Z.addStoryDiary('d2');
    }

    backdrop.querySelectorAll('[data-act]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-act');
        if (act === 'look') doStudy(15, 'sieve');
        if (act === 'smell') doStudy(15, 'tap');
        if (act === 'quiz') quiz(h, refresh);
      };
    });

    if (first) {
      Z.state().seenHerbs[h.id] = true;
      Z.save();
      setTimeout(function () {
        Z.UI.science({ title: '香料 · ' + h.name, body: h.body, master: h.master, picture: '图三 · 香料标本静物' });
      }, 460);
    }
  }

  /* ---------- 闭眼认香 ---------- */
  function quiz(target, after) {
    var st = Z.state();
    var pool = D.HERBS.filter(function (h) { return Z.herbUnlocked(h) && h.id !== target.id; });
    var opts = [target].concat(pool.sort(function () { return Math.random() - 0.5; }).slice(0, 3));
    opts.sort(function () { return Math.random() - 0.5; });
    var answered = false;

    Z.UI.modal({
      title: '闭眼认香',
      cls: 'quiz-modal',
      body:
        '<p class="quiz-lead">师父把十只小碟搅乱了。你闻到的这一味，是哪个？</p>' +
        '<div class="quiz-clue">' +
        '  <span><i>气味</i>' + U.esc(target.smell) + '</span>' +
        '  <span><i>性味</i>' + U.esc(target.nature) + '</span>' +
        '  <span><i>产地</i>' + U.esc(target.origin) + '</span>' +
        '  <span><i>外观</i>' + U.esc(target.look) + '</span>' +
        '</div>' +
        '<div class="quiz-options">' + opts.map(function (h) {
          return '<button class="quiz-opt" data-id="' + h.id + '">' + A.herb(h) + '<span>' + U.esc(h.name) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="quiz-feedback" id="quiz-feedback"></div>',
      footer: '<button class="btn ghost" data-close>先不考了</button>',
      onMount: function (root, close) {
        root.querySelectorAll('.quiz-opt').forEach(function (b) {
          b.onclick = function () {
            if (answered) return;
            answered = true;
            var ok = b.getAttribute('data-id') === target.id;
            root.querySelectorAll('.quiz-opt').forEach(function (x) {
              if (x.getAttribute('data-id') === target.id) x.classList.add('right');
              else if (x === b) x.classList.add('wrong');
            });
            var after2 = Z.addStudy(target.id, ok ? 18 : 6);
            Z.addXP(ok ? 5 : 2);
            Z.sound.tone(ok ? 660 : 330, 0.2, 'sine', 0.08);
            var fb = root.querySelector('#quiz-feedback');
            fb.className = 'quiz-feedback show ' + (ok ? 'ok' : 'soft');
            fb.innerHTML = (ok ? '<b>认对了。</b>' : '<b>是' + U.esc(target.name) + '。</b>') +
              '「' + U.esc(target.master) + '」' +
              '<span>熟练 +' + (ok ? 18 : 6) + ' · 当前 ' + after2 + ' / 100</span>';
            Z.save();
            if (after) after();
            if (Z.state().stats.studyCount >= 3) Z.addStoryDiary('d2');
            setTimeout(function () {
              if (Z.router.current() === 'study') {
                close();
                Z.router.refresh();
              }
            }, 1200);
          };
        });
      }
    });
  }
})();
