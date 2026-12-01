/* =========================================================
   封面
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  Z.router.register('splash', {
    render: function (root) {
      var st = Z.state();
      var hasSave = !!st.started;
      var learned = Z.learnedCount();
      var info = Z.levelInfo(st.level);
      root.innerHTML =
        '<div class="splash">' +
        '  <div class="splash-bg"></div>' +
        '  <div class="splash-seal">珠事香宜<br>百年香阁</div>' +
        '  <div class="splash-crane">' + A.crane() + '</div>' +
        '  <div class="splash-inner">' +
        '    <div class="splash-kicker">国风合香 · 香铺经营</div>' +
        '    <h1 class="splash-title">合香珠<br>学徒日记</h1>' +
        '    <div class="splash-rule"></div>' +
        '    <p class="splash-sub">一间香铺的三十日</p>' +
        '    <p class="splash-desc">接客人的定制帖，进料、配伍、亲手成佩、交单收钱。料要钱，房租要钱，做坏了也得认；三十日一季，剧情走到，才开进阶香材与拜师工艺。</p>' +
        '    <div class="splash-actions">' +
        (hasSave
          ? '<button class="btn primary big" id="btn-continue">接着前一日</button>' +
          '<button class="btn ghost big" id="btn-restart">重开一册</button>'
          : '<button class="btn primary big" id="btn-start">接手香铺</button>') +
        '    </div>' +
        (hasSave
          ? '<div class="splash-save">' + (window.ZXBusiness ? window.ZXBusiness.dayLabel() + ' · ' + Z.state().coins + ' 文钱' : Z.dayLabel()) + ' · ' + info.title + ' · 已认 ' + learned + ' 味香材</div>'
          : '') +
        '    <div class="splash-links">' +
        '      <a href="index.html">站点首页</a>' +
        '      <a href="codex.html">香道图鉴</a>' +
        '      <a href="index.html#about">关于此作</a>' +
        '    </div>' +
        '  </div>' +
        '  <div class="splash-master">' +
        '    <img src="assets/img/master.webp" alt="阁主画像" loading="lazy">' +
        '    <p>「你来得不早不晚，<br>正好赶上今春的头料。」<span>阁主</span></p>' +
        '  </div>' +
        '</div>';

      var go = function () {
        Z.sound.pluck(523.25, 1.4);
        Z.router.go('intro');
      };
      var b1 = root.querySelector('#btn-start') || root.querySelector('#btn-continue');
      if (b1) b1.onclick = function () {
        if (!hasSave) {
          Z.state().started = true;
          Z.state().diary.push(D.STORY_DIARY[0]);
          Z.state().triggers.start = true;
          Z.unlockAch('a1');
          Z.save();
        }
        go();
      };
      var br = root.querySelector('#btn-restart');
      if (br) br.onclick = function () {
        Z.UI.modal({
          title: '重开一册？',
          body: '<p class="confirm-text">旧册里的香方、香佩与日记都会散去，且不可寻回。</p>',
          footer: '<button class="btn ghost" data-close>再想想</button><button class="btn danger" id="splash-reset">重开</button>',
          onMount: function (r, c) {
            r.querySelector('#splash-reset').onclick = function () {
              Z.reset();
              c();
              Z.state().started = true;
              Z.state().diary.push(D.STORY_DIARY[0]);
              Z.state().triggers.start = true;
              Z.unlockAch('a1');
              Z.save();
              Z.router.go('intro');
            };
          }
        });
      };
    }
  });
})();
