/* =========================================================
   入阁第一日 · 对话
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;

  var LINES = [
    { who: '', text: '深巷走到尽头，木格窗里透出一点暖光。门楣上挂着素幌，三个字：珠事香宜。' },
    { who: '阁主', text: '你来了。铺子从今日起交到你手上。' },
    { who: '阁主', text: '柜上五百文本钱，料要自己进，房租灯油自己付，季末还有一道税。' },
    { who: '', text: '他把一叠没写尽的帖推过来。帖上有香性、颗数、绳色，也有客人的预算和期限。' },
    { who: '阁主', text: '客人不是来听故事的，是来取一串合意的珠。读得懂帖，才报得准价。' },
    { who: '阁主', text: '开张之前，先跟师父做头一串。手稳了，再谈挣钱。' },
    { who: '', text: '灯芯爆了一下。你翻开册子，头一页还空着。' }
  ];

  var cleanup = null;

  Z.router.register('intro', {
    render: function (root) {
      var st = Z.state();
      if (st.triggers.intro) {
        // 已经看过，直接入阁
        setTimeout(function () { Z.router.go('hub', {}, { instant: true }); }, 0);
        return;
      }
      root.innerHTML =
        '<div class="intro">' +
        '  <img class="intro-bg" src="assets/img/room.webp" alt="">' +
        '  <div class="intro-shade"></div>' +
        '  <div class="intro-char"><img src="assets/img/master.webp" alt="阁主"></div>' +
        '  <button class="intro-skip" id="intro-skip">跳过 · 直接入阁</button>' +
        '  <div class="intro-box">' +
        '    <div class="intro-name" id="intro-name">阁主</div>' +
        '    <p class="intro-text" id="intro-text"></p>' +
        '    <div class="intro-foot">' +
        '      <div class="intro-dots" id="intro-dots"></div>' +
        '      <span class="intro-hint">点击任意处继续</span>' +
        '      <button class="intro-next" id="intro-next">继续</button>' +
        '    </div>' +
        '  </div>' +
        '</div>';
    },

    mount: function (root) {
      if (Z.state().triggers.intro) return;
      var idx = 0, typing = false, timer = null, full = '';
      var textEl = root.querySelector('#intro-text');
      var nameEl = root.querySelector('#intro-name');
      var dots = root.querySelector('#intro-dots');
      var nextBtn = root.querySelector('#intro-next');

      dots.innerHTML = LINES.map(function () { return '<i></i>'; }).join('');

      function type(str, done) {
        typing = true;
        full = str;
        textEl.classList.remove('done');
        textEl.textContent = '';
        var i = 0;
        clearInterval(timer);
        timer = setInterval(function () {
          i++;
          textEl.textContent = str.slice(0, i);
          if (i % 3 === 0) Z.sound.tap();
          if (i >= str.length) {
            clearInterval(timer);
            typing = false;
            textEl.classList.add('done');
            if (done) done();
          }
        }, 34);
      }

      function show(i) {
        var line = LINES[i];
        nameEl.textContent = line.who || '旁白';
        nameEl.style.opacity = line.who ? 1 : 0.55;
        Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k <= i); });
        nextBtn.textContent = i === LINES.length - 1 ? '入阁' : '继续';
        type(line.text);
      }

      function advance() {
        if (typing) {
          clearInterval(timer);
          typing = false;
          textEl.textContent = full;
          textEl.classList.add('done');
          return;
        }
        if (idx >= LINES.length - 1) return finish();
        idx++;
        show(idx);
      }

      function finish() {
        Z.state().triggers.intro = true;
        Z.state().started = true;
        Z.save();
        Z.router.go('hub');
      }

      nextBtn.onclick = function (e) { e.stopPropagation(); advance(); };
      root.querySelector('.intro').addEventListener('click', advance);
      root.querySelector('#intro-skip').onclick = function (e) { e.stopPropagation(); finish(); };

      document.addEventListener('keydown', onKey);
      function onKey(e) {
        if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); advance(); }
      }
      cleanup = function () {
        document.removeEventListener('keydown', onKey);
        clearInterval(timer);
        cleanup = null;
      };

      show(0);
    },

    unmount: function () {
      if (cleanup) cleanup();
    }
  });
})();
