/* =========================================================
   十一道工序 · 手上的活
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt, Z = window.ZX;
  var U = Z.utils;
  var STEPS = Z.craftSteps = Z.craftSteps || {};

  function register(id, mod) { STEPS[id] = mod; }

  function cleanups() {
    var list = [];
    Z.craftCleanup = function () {
      list.forEach(function (fn) { try { fn(); } catch (e) { } });
      list = [];
    };
    return {
      on: function (el, type, fn, opts) {
        if (!el) return;
        el.addEventListener(type, fn, opts);
        list.push(function () { el.removeEventListener(type, fn, opts); });
      },
      timer: function (fn, ms) {
        var t = setInterval(fn, ms);
        list.push(function () { clearInterval(t); });
        return t;
      },
      raf: function (fn) {
        var id = requestAnimationFrame(fn);
        list.push(function () { cancelAnimationFrame(id); });
        return id;
      },
      add: function (fn) { list.push(fn); }
    };
  }

  function gradeWord(score) { return D.gradeOf(score).word; }

  /* =========================================================
     一 · 选料净材
     ========================================================= */
  register('select', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var formula = ctx.formula;
      var roles = ['君', '臣', '佐', '使'];
      var slots = [];
      roles.forEach(function (r) {
        (formula.roles[r] || []).forEach(function (e) {
          slots.push({ role: r, herb: e.herb, parts: e.parts, filled: false });
        });
      });
      var inFormula = {};
      slots.forEach(function (s) { inFormula[s.herb] = true; });
      var extras = D.HERBS.filter(function (h) {
        return !inFormula[h.id] && Z.herbUnlocked(h);
      }).sort(function () { return Math.random() - 0.5; }).slice(0, Math.min(3, slots.length));
      var chips = slots.map(function (s) { return s.herb; }).concat(extras.map(function (h) { return h.id; }));
      chips.sort(function () { return Math.random() - 0.5; });

      var wrong = 0, selected = null, showNames = true;

      stage.innerHTML =
        '<div class="mg mg-select">' +
        '  <div class="mg-topbar">' +
        '    <span class="mg-label">' + A.icon('herb', 15) + '分格木盒</span>' +
        '    <span class="mg-progress">已入 <b id="sel-count">0</b> / ' + slots.length + ' 格</span>' +
        '    <button class="mg-mini" data-act="reveal">' + (showNames ? '藏起方名' : '看一看方名') + '</button>' +
        '  </div>' +
        '  <div class="select-board">' +
        '    <div class="comp-grid">' + slots.map(function (s, i) {
          var h = D.herbById(s.herb);
          var roleName = { '君': '君', '臣': '臣', '佐': '佐', '使': '使' }[s.role];
          return '<button class="comp comp-' + s.role + '" data-slot="' + i + '">' +
            '<span class="comp-role">' + roleName + '<i>' + s.parts + '份</i></span>' +
            '<span class="comp-hint" data-name="' + U.esc(h.name) + '">' + (showNames ? U.esc(h.name) : U.esc(h.smell)) + '</span>' +
            '<span class="comp-drop">' + A.icon('herb', 22) + '</span>' +
            '</button>';
        }).join('') + '</div>' +
        '    <div class="tray" id="sel-tray">' + chips.map(function (id) {
          var h = D.herbById(id);
          return '<button class="chip" data-chip="' + id + '">' + A.herb(h, { plate: false }) +
            '<span class="chip-name">' + U.esc(h.name) + '</span></button>';
        }).join('') + '</div>' +
        '  </div>' +
        '  <p class="mg-tip" id="sel-tip">点选一味香，再点对应的木格。放错了不要紧，取出来重放便是。</p>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done" disabled>净器封盒</button></div>' +
        '</div>';

      var tray = stage.querySelector('#sel-tray');
      var countEl = stage.querySelector('#sel-count');
      var tip = stage.querySelector('#sel-tip');
      var doneBtn = stage.querySelector('[data-act="done"]');

      function checkDone() {
        var filled = stage.querySelectorAll('.comp.filled').length;
        countEl.textContent = filled;
        doneBtn.disabled = filled < slots.length;
        if (filled >= slots.length) {
          tip.textContent = '一格一位，都取齐了。秤上读数只作参照，手上分量才是准头。';
          doneBtn.disabled = false;
        }
      }

      C.on(tray, 'click', function (e) {
        var chip = e.target.closest('[data-chip]');
        if (!chip) return;
        if (chip.classList.contains('placed')) return;
        stage.querySelectorAll('.chip.sel').forEach(function (c) { c.classList.remove('sel'); });
        chip.classList.add('sel');
        selected = chip.getAttribute('data-chip');
        Z.sound.step('tap');
      });

      C.on(stage.querySelector('.comp-grid'), 'click', function (e) {
        var comp = e.target.closest('[data-slot]');
        if (!comp || comp.classList.contains('filled')) return;
        if (!selected) { tip.textContent = '先在下头托盘中点一味香。'; return; }
        var slot = slots[Number(comp.getAttribute('data-slot'))];
        if (slot.herb !== selected) {
          wrong++;
          comp.classList.remove('shake'); void comp.offsetWidth; comp.classList.add('shake');
          tip.textContent = '这味不是这一格。再闻一闻，不急。';
          Z.sound.tone(300, 0.12, 'sine', 0.05, 220);
          return;
        }
        var h = D.herbById(selected);
        var chip = tray.querySelector('[data-chip="' + selected + '"]');
        if (chip) chip.classList.add('placed');
        slot.filled = true;
        comp.classList.add('filled');
        comp.innerHTML = '<span class="comp-role">' + slot.role + '<i>' + slot.parts + '份</i></span>' +
          '<span class="comp-filled">' + A.herb(h) + '<b>' + U.esc(h.name) + '</b></span>';
        selected = null;
        Z.sound.step('tap');
        tip.textContent = '「' + h.name + '」入格。' + h.master;
        checkDone();
      });

      C.on(doneBtn, 'click', function () {
        var score = U.clamp(100 - wrong * 4, 60, 100);
        ctx.complete(score, '配比准确，' + gradeWord(score));
      });

      C.on(stage.querySelector('[data-act="reveal"]'), 'click', function () {
        showNames = !showNames;
        stage.querySelectorAll('.comp-hint').forEach(function (el) {
          el.textContent = showNames ? el.getAttribute('data-name') : D.herbById(slots[Number(el.closest('.comp').getAttribute('data-slot'))].herb).smell;
        });
        this.textContent = showNames ? '藏起方名' : '看一看方名';
      });

      checkDone();
    }
  });

  /* =========================================================
     二 · 精细打粉
     ========================================================= */
  register('grind', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var fine = 0, pos = 18, dir = 1, speed = 0.75;
      var combo = 0, bestCombo = 0, perfects = 0, misses = 0, running = true;
      stage.innerHTML =
        '<div class="mg mg-grind2">' +
        '  <div class="grind-left">' +
        '    <div class="grind-mortar" id="grind-zone">' +
        '      <div class="mortar-bowl">' +
        '        <div class="mortar-powder" id="powder"></div>' +
        '      </div>' +
        '      <div class="pestle" id="pestle">' +
        '        <span class="pestle-head"></span><span class="pestle-handle"></span>' +
        '      </div>' +
        '      <div class="grind-dust" id="dust"></div>' +
        '    </div>' +
        '    <p class="grind-hint">点石臼落杵 · 空格也行</p>' +
        '  </div>' +
        '  <div class="grind-right">' +
        '    <div class="rhythm-head"><span>捣粉节拍</span><em>连准 <b id="g-combo">0</b></em></div>' +
        '    <div class="rhythm-track2" id="rhythm-track">' +
        '      <div class="rhythm-zone"></div>' +
        '      <div class="rhythm-perfect"></div>' +
        '      <div class="rhythm-marker" id="marker"></div>' +
        '    </div>' +
        '    <div class="rhythm-legend"><span>粗</span><span>合度</span><span>细</span></div>' +
        '    <div class="grind-meter">' +
        '      <div class="meter-label"><span>细腻度</span><em>绿区落杵，粉才匀</em></div>' +
        '      <div class="meter-track"><div class="meter-band"></div><div class="meter-fill" id="fine-fill"></div></div>' +
        '      <div class="meter-words"><span>粗</span><span>合度</span><span>细</span></div>' +
        '    </div>' +
        '    <div class="hit-word" id="hit-word"></div>' +
        '    <button class="btn primary grind-done" data-act="done" disabled>去筛</button>' +
        '  </div>' +
        '</div>';

      var fill = stage.querySelector('#fine-fill');
      var powder = stage.querySelector('#powder');
      var pestle = stage.querySelector('#pestle');
      var zone = stage.querySelector('#grind-zone');
      var track = stage.querySelector('#rhythm-track');
      var marker = stage.querySelector('#marker');
      var tip = stage.querySelector('#hit-word');
      var comboEl = stage.querySelector('#g-combo');
      var doneBtn = stage.querySelector('[data-act="done"]');

      function render() {
        fill.style.width = Math.min(100, fine) + '%';
        powder.style.height = Math.min(92, 16 + fine * 0.75).toFixed(1) + '%';
        powder.style.background = fine < 45 ? '#b49a78' : fine < 82 ? '#d8c7a8' : '#e7dcc6';
        doneBtn.disabled = fine < 30;
        comboEl.textContent = combo;
        marker.style.left = pos + '%';
        if (fine >= 82) marker.classList.add('too-fine');
        else marker.classList.remove('too-fine');
      }

      function loop() {
        if (!running) return;
        pos += dir * speed;
        if (pos >= 100) { pos = 100; dir = -1; }
        if (pos <= 0) { pos = 0; dir = 1; }
        marker.style.left = pos + '%';
        marker.classList.toggle('in-perfect', pos >= 42 && pos <= 58);
      }
      var tick = C.timer(loop, 16);

      function spawnDust() {
        var dust = stage.querySelector('#dust');
        for (var i = 0; i < 3; i++) {
          var s = document.createElement('span');
          s.className = 'dust';
          s.style.left = (35 + Math.random() * 30) + '%';
          s.style.animationDelay = (Math.random() * 0.12) + 's';
          dust.appendChild(s);
          setTimeout(function () { s.remove(); }, 700);
        }
      }

      function hit(e) {
        if (fine >= 100) return;
        var d = Math.abs(pos - 50);
        var quality = d <= 8 ? 'perfect' : d <= 24 ? 'good' : 'miss';
        var x = e && e.clientX ? e.clientX : 0;
        var y = e && e.clientY ? e.clientY : 0;

        if (quality === 'perfect') {
          fine = Math.min(100, fine + 9);
          combo++; perfects++;
          if (combo > bestCombo) bestCombo = combo;
          speed = Math.min(1.45, speed + 0.03);
          Z.sound.perfect(combo);
          if (x) Z.UI.floatAt(x, y - 10, '准 +' + (combo >= 3 ? combo : ''), 'perfect');
        } else if (quality === 'good') {
          fine = Math.min(100, fine + 6);
          combo = 0;
          Z.sound.tone(420, 0.07, 'sine', 0.06, 320);
          if (x) Z.UI.floatAt(x, y - 10, '合', 'good');
        } else {
          fine = Math.min(100, fine + 0.4);
          combo = 0; misses++;
          Z.sound.tone(180, 0.1, 'sawtooth', 0.05, 130);
          if (x) Z.UI.floatAt(x, y - 10, '偏', 'miss');
        }

        pestle.classList.remove('hit'); void pestle.offsetWidth; pestle.classList.add('hit');
        spawnDust();
        tip.className = 'hit-word show ' + quality;
        tip.textContent = quality === 'perfect' ? '准' : quality === 'good' ? '合度' : '偏了';
        setTimeout(function () { tip.className = 'hit-word'; }, 420);
        render();
      }

      C.on(zone, 'pointerdown', function (e) {
        e.preventDefault();
        hit(e);
      });
      C.on(track, 'pointerdown', function (e) {
        e.preventDefault();
        hit(e);
      });
      var key = function (e) {
        if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); hit({ clientX: 0, clientY: 0 }); }
      };
      document.addEventListener('keydown', key);
      C.add(function () { document.removeEventListener('keydown', key); });

      C.on(doneBtn, 'click', function () {
        running = false;
        var score;
        if (fine < 55) score = 62 + fine * 0.5;
        else if (fine <= 85) score = 100 - Math.abs(fine - 70) * 1.0 + perfects * 0.6;
        else score = 94 - (fine - 85) * 1.5;
        score = U.clamp(Math.round(score - misses * 0.8), 55, 100);
        ctx.complete(score, '细腻度' + (fine >= 55 && fine <= 85 ? '正合度' : fine < 55 ? '略粗' : '略细'));
      });

      render();
    }
  });

  /* =========================================================
     三 · 香粉过筛
     ========================================================= */
  register('sieve', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var fine = 0, down = false, last = null, moved = 0;
      stage.innerHTML =
        '<div class="mg mg-sieve">' +
        '  <div class="sieve-stage" id="sieve-stage">' +
        '    <div class="sieve-paper"><div class="sieve-pile" id="pile"></div></div>' +
        '    <div class="sieve-tool" id="sieve-tool">' +
        '      <svg viewBox="0 0 160 90" aria-hidden="true">' +
        '        <ellipse cx="80" cy="52" rx="58" ry="24" fill="#d9c39a" stroke="#8a6a45" stroke-width="2"/>' +
        '        <ellipse cx="80" cy="47" rx="58" ry="24" fill="#efdfbf" stroke="#8a6a45" stroke-width="2"/>' +
        '        <path d="M30 47h100M38 38h84M42 57h76" stroke="#b99a6c" stroke-width="1" opacity=".7"/>' +
        '        <path d="M22 40h-14M138 40h14" stroke="#8a6a45" stroke-width="3" stroke-linecap="round"/>' +
        '      </svg>' +
        '    </div>' +
        '    <div class="sieve-particles" id="particles"></div>' +
        '  </div>' +
        '  <div class="grind-meter">' +
        '    <div class="meter-label"><span>粉质</span><em>轻晃竹筛，粉落如霜便好</em></div>' +
        '    <div class="meter-track"><div class="meter-band" style="left:72%;width:28%"></div><div class="meter-fill" id="sieve-fill"></div></div>' +
        '    <div class="meter-words"><span>尚粗</span><span>匀</span></div>' +
        '  </div>' +
        '  <p class="mg-tip" id="sieve-tip">按住竹筛，在纸上轻轻画圈。</p>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done" disabled>筛好了</button></div>' +
        '</div>';

      var area = stage.querySelector('#sieve-stage');
      var tool = stage.querySelector('#sieve-tool');
      var fill = stage.querySelector('#sieve-fill');
      var pile = stage.querySelector('#pile');
      var tip = stage.querySelector('#sieve-tip');
      var done = stage.querySelector('[data-act="done"]');
      var particles = stage.querySelector('#particles');

      function setTool(x, y) {
        var r = area.getBoundingClientRect();
        var px = U.clamp((x - r.left) / r.width, 0.12, 0.88);
        var py = U.clamp((y - r.top) / r.height, 0.2, 0.82);
        tool.style.left = (px * 100) + '%';
        tool.style.top = (py * 100) + '%';
      }

      function addParticles(n) {
        for (var i = 0; i < n; i++) {
          var p = document.createElement('span');
          p.className = 'sieve-dust';
          p.style.left = (28 + Math.random() * 44) + '%';
          p.style.top = (38 + Math.random() * 20) + '%';
          p.style.animationDelay = (Math.random() * 0.3) + 's';
          particles.appendChild(p);
          setTimeout(function () { p.remove(); }, 900);
        }
      }

      function render() {
        fill.style.width = fine + '%';
        pile.style.width = (18 + fine * 0.55) + '%';
        pile.style.height = (10 + fine * 0.28) + '%';
        pile.style.opacity = 0.3 + fine / 140;
        done.disabled = fine < 55;
        if (fine < 30) tip.textContent = '按住竹筛，在纸上轻轻画圈。';
        else if (fine < 70) tip.textContent = '粉里还夹着几粒粗的，指腹一抹便知道。';
        else if (fine < 96) tip.textContent = '粉落如霜，再晃两圈就更匀了。';
        else tip.textContent = '匀了。指尖一抹，什么颗粒也摸不着。';
      }

      C.on(area, 'pointerdown', function (e) {
        down = true;
        last = { x: e.clientX, y: e.clientY };
        setTool(e.clientX, e.clientY);
        area.setPointerCapture && area.setPointerCapture(e.pointerId);
      });
      C.on(area, 'pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - last.x, dy = e.clientY - last.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        moved += d;
        fine = U.clamp(fine + d * 0.055, 0, 100);
        last = { x: e.clientX, y: e.clientY };
        setTool(e.clientX, e.clientY);
        if (fine > 3 && Math.random() < 0.5) addParticles(1);
        Z.sound.noise(0.08, 0.02, 2600);
        render();
      });
      C.on(window, 'pointerup', function () { down = false; });

      C.on(done, 'click', function () {
        var score = fine >= 96 ? 100 : 55 + fine * 0.45;
        if (fine < 75) score = Math.min(score, 88);
        ctx.complete(U.clamp(Math.round(score), 55, 100), '过筛' + (fine >= 96 ? '匀净' : '尚可'));
      });

      render();
    }
  });

  /* =========================================================
     四 · 和泥
     ========================================================= */
  register('knead', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var honey = ctx.method === '蜜法';
      var wet = honey ? 18 : 12;
      var mix = 0;
      var target = honey ? { min: 42, max: 62 } : { min: 55, max: 75 };
      var perfect = honey ? { min: 46, max: 56 } : { min: 62, max: 70 };
      var kneading = false, pouring = false, pourTimer = null;

      stage.innerHTML =
        '<div class="mg mg-knead">' +
        '  <div class="knead-top">' +
        '    <div class="knead-bowl" id="knead-bowl">' +
        '      <div class="dough-ball" id="dough"></div>' +
        '      <div class="pour-stream" id="pour-stream"><i></i><i></i><i></i></div>' +
        '      <div class="bowl-rim"></div>' +
        '      <div class="hand-hint">在此打圈揉</div>' +
        '    </div>' +
        '    <div class="knead-panel">' +
        '      <div class="kp-title">' + (honey ? '蜜法和泥' : '水法和泥') + '<span>' + (honey ? '按住温蜜，到温处松手' : '按住注水，到湿处松手') + '</span></div>' +
        '      <div class="kp-gauge">' +
        '        <div class="kp-row"><span>' + (honey ? '蜜温' : '湿度') + '</span><div class="bar"><i id="wet-fill"></i></div><em id="wet-word">散</em></div>' +
        '        <div class="kp-band" style="left:' + target.min + '%;width:' + (target.max - target.min) + '%"></div>' +
        '        <div class="kp-perfect" style="left:' + perfect.min + '%;width:' + (perfect.max - perfect.min) + '%"></div>' +
        '        <div class="kp-row"><span>融合</span><div class="bar green"><i id="mix-fill"></i></div><em id="mix-word">0</em></div>' +
        '      </div>' +
        '      <button class="pour-btn" data-act="pour"><span>' + (honey ? '按住温蜜' : '按住注水') + '</span><small>松手即停 · 落进淡青区最合度</small></button>' +
        '      <div class="kp-actions"><button class="btn small ghost" data-act="powder">添些香粉</button></div>' +
        '      <p class="kp-tip" id="knead-tip">' + (honey ? '蜜还稠着，按住温一温。' : '泥还散着，按住注水。') + '</p>' +
        '    </div>' +
        '  </div>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done" disabled>泥性成了</button></div>' +
        '</div>';

      var bowl = stage.querySelector('#knead-bowl');
      var dough = stage.querySelector('#dough');
      var wetFill = stage.querySelector('#wet-fill');
      var mixFill = stage.querySelector('#mix-fill');
      var wetWord = stage.querySelector('#wet-word');
      var mixWord = stage.querySelector('#mix-word');
      var tip = stage.querySelector('#knead-tip');
      var done = stage.querySelector('[data-act="done"]');
      var pourBtn = stage.querySelector('[data-act="pour"]');
      var stream = stage.querySelector('#pour-stream');

      function render() {
        wetFill.style.width = wet + '%';
        mixFill.style.width = mix + '%';
        mixWord.textContent = Math.round(mix);
        wetWord.textContent = honey
          ? (wet < 35 ? '凉' : wet > 70 ? '烫' : '温')
          : (wet < 40 ? '散' : wet > 80 ? '稀' : '润');
        var size = 42 + Math.min(34, wet * 0.4) + mix * 0.12;
        dough.style.width = size + '%';
        dough.style.height = (size * 1.06) + '%';
        dough.style.top = (48 - size * 0.28) + '%';
        dough.style.opacity = 0.45 + Math.min(0.5, mix / 180);
        done.disabled = !(mix >= 55 && wet >= target.min - 8 && wet <= target.max + 8);
        if (wet > target.max + 6) tip.textContent = '水急了些，添些香粉回揉便是。';
        else if (wet < target.min - 6) tip.textContent = honey ? '蜜还稠着，再按住温一温。' : '泥还散着，再按住添些水。';
        else if (mix < 55) tip.textContent = '湿度差不多了，在碗里画圈揉匀。';
        else tip.textContent = '泥拢成团，不粘不裂，便是到了。';
      }

      function startPour(e) {
        if (pouring) return;
        if (e) e.preventDefault();
        pouring = true;
        pourBtn.classList.add('on');
        bowl.classList.add('pouring');
        stream.classList.add('on');
        pourTimer = setInterval(function () {
          wet = U.clamp(wet + (honey ? 0.9 : 1.25), 0, 100);
          render();
          if (Math.random() < 0.5) Z.sound.noise(0.08, 0.015, 900);
        }, 50);
      }
      function stopPour() {
        if (!pouring) return;
        pouring = false;
        clearInterval(pourTimer);
        pourBtn.classList.remove('on');
        bowl.classList.remove('pouring');
        stream.classList.remove('on');
        if (wet >= perfect.min && wet <= perfect.max) Z.sound.perfect(1);
      }
      C.add(function () { clearInterval(pourTimer); });
      C.on(pourBtn, 'pointerdown', startPour);
      C.on(window, 'pointerup', stopPour);
      C.on(window, 'pointercancel', stopPour);
      C.on(pourBtn, 'pointerleave', function () { if (pouring) stopPour(); });

      C.on(stage.querySelector('[data-act="powder"]'), 'click', function () {
        wet = U.clamp(wet - U.rand(6, 10), 0, 100);
        mix = U.clamp(mix + 2, 0, 100);
        render();
        Z.sound.noise(0.2, 0.04, 900);
        tip.textContent = '添了粉，再揉一揉便回去了。';
      });

      var lastAngle = null;
      C.on(bowl, 'pointerdown', function (e) {
        kneading = true;
        var r = bowl.getBoundingClientRect();
        lastAngle = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
        bowl.setPointerCapture && bowl.setPointerCapture(e.pointerId);
        addMix(2);
      });
      C.on(bowl, 'pointermove', function (e) {
        if (!kneading) return;
        var r = bowl.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var ang = Math.atan2(e.clientY - cy, e.clientX - cx);
        var d = Math.abs(ang - lastAngle);
        if (d > Math.PI) d = Math.PI * 2 - d;
        addMix(d * 2.6);
        lastAngle = ang;
        dough.style.transform = 'translate(-50%, 0) rotate(' + (ang * 180 / Math.PI) + 'deg) scale(1.02)';
      });
      C.on(window, 'pointerup', function () {
        kneading = false;
        dough.style.transform = 'translate(-50%, 0)';
      });

      function addMix(n) {
        if (wet < 25) { tip.textContent = honey ? '蜜太凉，揉不开。' : '泥太干，揉不动。'; return; }
        mix = U.clamp(mix + n, 0, 100);
        render();
        Z.sound.noise(0.12, 0.03, 500);
      }

      C.on(done, 'click', function () {
        var mid = (perfect.min + perfect.max) / 2;
        var score = 100 - Math.abs(wet - mid) * 1.25 - (100 - mix) * 0.4;
        if (wet >= perfect.min && wet <= perfect.max) score += 5;
        ctx.complete(U.clamp(Math.round(score), 55, 100), (honey ? '蜜温' : '含水') + '合度，泥性' + (score >= 85 ? '柔顺' : '尚可'));
      });

      render();
    }
  });

  /* =========================================================
     五 · 醒泥静置
     ========================================================= */
  register('rest', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var throws = 0, sealed = false, waited = false, density = 15;
      stage.innerHTML =
        '<div class="mg mg-rest">' +
        '  <div class="rest-stage">' +
        '    <div class="rest-jar" id="jar">' +
        '      <div class="jar-body"><div class="jar-dough" id="jar-dough"></div></div>' +
        '      <div class="jar-lid" id="jar-lid"></div>' +
        '      <div class="jar-cloth" id="jar-cloth"></div>' +
        '    </div>' +
        '    <div class="rest-readout">' +
        '      <div class="rr-row"><span>泥团致密度</span><div class="bar"><i id="density-fill"></i></div></div>' +
        '      <div class="rr-status" id="rest-status">泥性还躁。先反复擀制、摔打几下。</div>' +
        '      <div class="rr-count"><b id="throw-count">0</b> / 5 摔</div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="mg-actions">' +
        '    <button class="btn" data-act="throw">摔打一下</button>' +
        '    <button class="btn ghost" data-act="seal" disabled>裹布封存</button>' +
        '    <button class="btn ghost" data-act="wait" hidden>等一日</button>' +
        '    <button class="btn primary" data-act="done" hidden>醒好了</button>' +
        '  </div>' +
        '</div>';

      var fill = stage.querySelector('#density-fill');
      var status = stage.querySelector('#rest-status');
      var count = stage.querySelector('#throw-count');
      var jar = stage.querySelector('#jar');
      var sealBtn = stage.querySelector('[data-act="seal"]');
      var waitBtn = stage.querySelector('[data-act="wait"]');
      var doneBtn = stage.querySelector('[data-act="done"]');
      var throwBtn = stage.querySelector('[data-act="throw"]');

      function render() {
        fill.style.width = Math.min(100, density) + '%';
        count.textContent = throws;
        sealBtn.disabled = throws < 4 || sealed;
        if (sealed) {
          status.textContent = waited ? '泥性稍定。再静置一日，或就这样醒着罢。' : '裹好封进瓷罐，静置片刻。生料的躁气正慢慢退去。';
          sealBtn.hidden = true;
          waitBtn.hidden = waited;
          doneBtn.hidden = false;
        }
      }

      C.on(throwBtn, 'click', function () {
        if (sealed) return;
        throws = Math.min(6, throws + 1);
        density = Math.min(100, density + 15);
        jar.classList.remove('toss'); void jar.offsetWidth; jar.classList.add('toss');
        Z.sound.tone(110, 0.12, 'sine', 0.09, 70);
        status.textContent = throws >= 5 ? '摔足了。裹进布里，封存静置。' : '再摔一摔，让粉与水彻底相识。';
        render();
      });

      C.on(sealBtn, 'click', function () {
        sealed = true;
        jar.classList.add('sealed');
        Z.sound.noise(0.3, 0.05, 800);
        render();
      });

      C.on(waitBtn, 'click', function () {
        waited = true;
        density = Math.min(100, density + 18);
        Z.nextDay(1);
        Z.updateHUD();
        Z.sound.chime();
        jar.classList.remove('waiting'); void jar.offsetWidth; jar.classList.add('waiting');
        render();
        doneBtn.hidden = false;
      });

      C.on(doneBtn, 'click', function () {
        var score = U.clamp(60 + density * 0.35 + throws * 2, 55, 100);
        ctx.complete(Math.round(score), '泥团' + (density > 70 ? '致密' : '尚松'));
      });

      render();
    }
  });

  /* =========================================================
     六 · 搓丸塑形
     ========================================================= */
  register('roll', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var NEED = 9;
      var angles = 0, lastAngle = null, rolling = false, beads = [];
      stage.innerHTML =
        '<div class="mg mg-roll">' +
        '  <div class="roll-stage" id="roll-stage">' +
        '    <div class="roll-target"></div>' +
        '    <div class="roll-lump" id="lump"><span class="rl-text">按住打圈</span></div>' +
        '  </div>' +
        '  <div class="roll-tray"><div class="tray-label">掌心里的丸子</div><div class="roll-beads" id="roll-beads"></div></div>' +
        '  <div class="roll-count">已搓 <b id="roll-count">0</b> / ' + NEED + ' 颗 · <span id="roll-tip">丸子匀，压出来的珠才颗颗一般规格</span></div>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done" disabled>丸子匀了</button></div>' +
        '</div>';

      var area = stage.querySelector('#roll-stage');
      var lump = stage.querySelector('#lump');
      var beadBox = stage.querySelector('#roll-beads');
      var countEl = stage.querySelector('#roll-count');
      var done = stage.querySelector('[data-act="done"]');

      function center() {
        var r = area.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width, rect: r };
      }

      function addBead(size) {
        beads.push(size);
        var b = document.createElement('span');
        b.className = 'roll-bead';
        b.innerHTML = A.bead('#6b4a33', Math.round(18 + size * 10));
        beadBox.appendChild(b);
        countEl.textContent = beads.length;
        lump.style.transform = 'translate(-50%, -50%) scale(' + Math.max(0.5, 1 - beads.length * 0.055) + ')';
        Z.sound.step('tap');
        if (beads.length >= NEED) {
          done.disabled = false;
          stage.querySelector('#roll-tip').textContent = '大小相仿，可以入模了。';
        }
      }

      C.on(area, 'pointerdown', function (e) {
        rolling = true;
        var c = center();
        lastAngle = Math.atan2(e.clientY - c.y, e.clientX - c.x);
        area.setPointerCapture && area.setPointerCapture(e.pointerId);
        lump.classList.add('rolling');
      });
      C.on(area, 'pointermove', function (e) {
        if (!rolling) return;
        var c = center();
        var dx = e.clientX - c.x, dy = e.clientY - c.y;
        var radius = Math.sqrt(dx * dx + dy * dy);
        var ang = Math.atan2(dy, dx);
        if (lastAngle == null) { lastAngle = ang; return; }
        var d = ang - lastAngle;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        angles += Math.abs(d);
        lastAngle = ang;
        var norm = U.clamp(radius / (c.r * 0.3), 0.6, 1.35);
        lump.style.transform = 'translate(-50%, -50%) scale(' + Math.max(0.5, 1 - beads.length * 0.055) + ') rotate(' + (ang * 30 / Math.PI) + 'deg)';
        if (angles >= Math.PI * 1.7 && beads.length < NEED) {
          angles = 0;
          addBead(norm);
        }
      });
      C.on(window, 'pointerup', function () {
        rolling = false;
        lastAngle = null;
        lump.classList.remove('rolling');
        lump.style.transform = 'translate(-50%, -50%) scale(' + Math.max(0.5, 1 - beads.length * 0.055) + ')';
      });

      C.on(done, 'click', function () {
        var avg = beads.reduce(function (a, b) { return a + b; }, 0) / beads.length;
        var dev = Math.sqrt(beads.reduce(function (a, b) { return a + Math.pow(b - avg, 2); }, 0) / beads.length);
        var score = 100 - dev * 85 - Math.abs(avg - 1) * 18;
        ctx.complete(U.clamp(Math.round(score), 55, 100), '丸形' + (dev < 0.12 ? '匀称' : '略差'));
      });
    }
  });

  /* =========================================================
     七 · 入模压制
     ========================================================= */
  register('mold', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var offset = 70, pressing = false, force = 0, forceVal = null, align = 0, phase = 'align';
      stage.innerHTML =
        '<div class="mg mg-mold">' +
        '  <div class="mold-stage" id="mold-stage">' +
        '    <div class="mold-bead" id="mold-bead"></div>' +
        '    <div class="mold-center"></div>' +
        '    <div class="mold-form" id="mold-form">' +
        '      <svg viewBox="0 0 120 90" aria-hidden="true">' +
        '        <rect x="14" y="14" width="92" height="62" rx="8" fill="rgba(160,130,90,.28)" stroke="#8a6a45" stroke-width="2"/>' +
        '        <rect x="34" y="30" width="52" height="30" rx="14" fill="rgba(251,247,238,.5)" stroke="#b99a6c" stroke-width="1.4"/>' +
        '        <path d="M46 22v-8h28v8" stroke="#8a6a45" stroke-width="2" fill="none"/>' +
        '      </svg>' +
        '    </div>' +
        '  </div>' +
        '  <div class="force-panel">' +
        '    <div class="force-label"><span>按压力度</span><em id="force-word">轻些才好</em></div>' +
        '    <div class="force-track"><div class="force-band"></div><i id="force-fill"></i></div>' +
        '  </div>' +
        '  <p class="mg-tip" id="mold-tip">拖动木模，与珠子对齐，轻些压。</p>' +
        '  <div class="mg-actions">' +
        '    <button class="btn" data-act="press">按住压下去</button>' +
        '    <button class="btn primary" data-act="done" disabled>开模</button>' +
        '  </div>' +
        '</div>';

      var moldStage = stage.querySelector('#mold-stage');
      var form = stage.querySelector('#mold-form');
      var fill = stage.querySelector('#force-fill');
      var tip = stage.querySelector('#mold-tip');
      var word = stage.querySelector('#force-word');
      var done = stage.querySelector('[data-act="done"]');
      var bead = stage.querySelector('#mold-bead');

      function render() {
        form.style.transform = 'translateX(' + offset + 'px)';
        align = U.clamp(100 - Math.abs(offset) * 1.6, 0, 100);
        fill.style.width = force + '%';
        if (forceVal != null) {
          if (forceVal < 40) word.textContent = '力道轻了，珠型不满';
          else if (forceVal <= 80) word.textContent = '正好，稳稳地压住';
          else word.textContent = '力道重了，珠面要裂';
        }
      }

      var dragging = false, startX = 0, startOffset = 0;
      C.on(form, 'pointerdown', function (e) {
        dragging = true; startX = e.clientX; startOffset = offset;
        form.setPointerCapture && form.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      C.on(window, 'pointermove', function (e) {
        if (!dragging) return;
        offset = startOffset + (e.clientX - startX);
        offset = U.clamp(offset, -120, 120);
        render();
      });
      C.on(window, 'pointerup', function (e) {
        if (dragging) {
          dragging = false;
          if (Math.abs(offset) < 12) tip.textContent = '对齐了。按住「压下去」，到轻处松手。';
        }
      });

      C.on(stage.querySelector('[data-act="press"]'), 'pointerdown', function (e) {
        e.preventDefault();
        pressing = true;
        force = 0;
        forceVal = null;
        done.disabled = true;
        bead.classList.remove('pressed');
        var tick = function () {
          if (!pressing) return;
          force = Math.min(100, force + 1.6);
          fill.style.width = force + '%';
          if (force >= 100) { pressing = false; forceVal = 100; render(); }
          else requestAnimationFrame(tick);
        };
        tick();
      });
      C.on(window, 'pointerup', function () {
        if (pressing) {
          pressing = false;
          forceVal = Math.round(force);
          render();
          bead.classList.add('pressed');
          Z.sound.step('mold');
          tip.textContent = forceVal < 40 ? '轻了些，珠型还欠一分。不妨再压一回。' : forceVal > 80 ? '重了些，珠面有道细痕。下回轻些。' : '这一压正好，圆度与规格都定了。';
          done.disabled = false;
        }
      });

      C.on(done, 'click', function () {
        var fScore = forceVal == null ? 50 : forceVal < 40 ? 55 + forceVal : forceVal <= 80 ? 100 - Math.abs(forceVal - 62) * 0.5 : 92 - (forceVal - 80) * 1.4;
        var score = align * 0.45 + fScore * 0.55;
        ctx.complete(U.clamp(Math.round(score), 55, 100), '圆度' + (score >= 85 ? '饱满' : '尚可'));
      });

      render();
    }
  });

  /* =========================================================
     八 · 穿孔夹紧
     ========================================================= */
  register('pierce', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var best = null, attempts = 0;
      stage.innerHTML =
        '<div class="mg mg-pierce">' +
        '  <div class="pierce-stage" id="pierce-stage">' +
        '    <div class="pierce-bead" id="pierce-bead"><span class="pierce-hole"></span></div>' +
        '    <div class="pierce-guide"></div>' +
        '    <div class="pierce-needle" id="pierce-needle">' +
        '      <svg viewBox="0 0 20 180" aria-hidden="true"><path d="M10 4v150" stroke="#8b8b86" stroke-width="2"/><path d="M10 154l-3 10 3 10 3-10z" fill="#b9b9b2" stroke="#77776f"/><circle cx="10" cy="6" r="5" fill="#c9a96a"/></svg>' +
        '    </div>' +
        '    <div class="pierce-rings" id="pierce-rings"></div>' +
        '  </div>' +
        '  <p class="mg-tip" id="pierce-tip">拖动钢针，让针尖对准珠心。松手便穿。</p>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done" disabled>夹紧脱模</button></div>' +
        '</div>';

      var area = stage.querySelector('#pierce-stage');
      var needle = stage.querySelector('#pierce-needle');
      var bead = stage.querySelector('#pierce-bead');
      var tip = stage.querySelector('#pierce-tip');
      var done = stage.querySelector('[data-act="done"]');
      var rings = stage.querySelector('#pierce-rings');

      function center() {
        var r = bead.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width };
      }

      function moveNeedle(clientX) {
        var c = center();
        var dx = clientX - c.x;
        needle.style.transform = 'translateX(' + U.clamp(dx, -90, 90) + 'px) translateY(' + U.clamp(-c.r * 0.4, -60, 0) + 'px)';
      }

      C.on(area, 'pointermove', function (e) { moveNeedle(e.clientX); });
      C.on(area, 'pointerdown', function (e) {
        moveNeedle(e.clientX);
        e.preventDefault();
      });
      C.on(area, 'pointerup', function (e) {
        var c = center();
        var dx = Math.abs(e.clientX - c.x);
        attempts++;
        var acc = U.clamp(100 - dx * 2.6, 40, 100);
        if (best == null || acc > best) best = acc;
        var ring = document.createElement('div');
        ring.className = 'pierce-ring ' + (dx < 10 ? 'good' : dx < 24 ? 'ok' : 'off');
        rings.appendChild(ring);
        setTimeout(function () { ring.remove(); }, 900);
        Z.sound.step('pierce');
        needle.classList.add('stuck');
        setTimeout(function () { needle.classList.remove('stuck'); }, 400);
        if (dx < 10) tip.textContent = '正中珠心。孔道笔直，串起来才不歪。';
        else if (dx < 24) tip.textContent = '略偏了些，补一次即可。';
        else tip.textContent = '偏得多了些。再对一对，眼力是练出来的。';
        done.disabled = false;
      });

      C.on(done, 'click', function () {
        var score = best == null ? 60 : best;
        ctx.complete(Math.round(score), '孔道' + (score >= 85 ? '居中' : '略偏'));
      });
    }
  });

  /* =========================================================
     九 · 阴干定型
     ========================================================= */
  register('dry', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var WEATHER = {
        sun: { name: '晴', desc: '日头正盛，窗纸都亮透了', need: 'shade', icon: 'sun' },
        rain: { name: '微雨', desc: '檐下水声不断，潮气往阁里钻', need: 'cover', icon: 'rain' },
        wind: { name: '起风', desc: '风从巷口直灌进来，竹帘拍着窗', need: 'wind', icon: 'wind' },
        cloud: { name: '微阴', desc: '天光淡着，风也不急', need: 'air', icon: 'moon' }
      };
      var state = { days: 0, dryness: 0, aroma: 100, correct: 0, wrong: 0, weather: 'sun', busy: false };
      var logs = [];

      stage.innerHTML =
        '<div class="mg mg-dry2" id="dry-scene">' +
        '  <div class="dry-top">' +
        '    <div class="dw-card" id="dw-card">' +
        '      <div class="dw-icon" id="dw-icon">' + A.icon('sun', 26) + '</div>' +
        '      <div class="dw-text"><b id="dw-title">晴</b><span id="dw-desc">日头正盛，窗纸都亮透了</span></div>' +
        '    </div>' +
        '    <div class="dry-days"><span>已晾</span><b id="dry-days">〇</b><span>日</span><em id="dry-days-sub">还有三日</em></div>' +
        '    <button class="btn primary dry-done" data-act="done" disabled>收珠</button>' +
        '  </div>' +
        '  <div class="dry-stage2">' +
        '    <div class="dry-window2"><div class="dry-sun2" id="dry-sun"></div></div>' +
        '    <div class="dry-rack2"><div class="dry-board2" id="dry-board">' +
        Array.apply(null, Array(9)).map(function () {
          return '<div class="dry-bead2"><span class="dry-needle2"></span><i>' + A.bead('#6b4a33', 18) + '</i></div>';
        }).join('') +
        '    </div></div>' +
        '    <div class="dry-gauges2">' +
        '      <div class="kp-row"><span>干燥</span><div class="bar green"><i id="dry-fill"></i></div><em id="dry-pct">0</em></div>' +
        '      <div class="kp-row"><span>香气</span><div class="bar"><i id="aroma-fill"></i></div><em id="aroma-pct">100</em></div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="dry-actions2" id="dry-actions">' +
        '    <button data-act="shade"><b>挪去阴凉</b><small>避日头</small></button>' +
        '    <button data-act="cover"><b>盖上素布</b><small>挡潮气</small></button>' +
        '    <button data-act="air"><b>开帘通风</b><small>透一透</small></button>' +
        '    <button data-act="wind"><b>关窗挡风</b><small>避直风</small></button>' +
        '  </div>' +
        '  <div class="dry-log" id="dry-log">看天行事。选对了，珠子干得匀；选错了，香气会散。</div>' +
        '</div>';

      var fill = stage.querySelector('#dry-fill');
      var aromaFill = stage.querySelector('#aroma-fill');
      var pct = stage.querySelector('#dry-pct');
      var aromaPct = stage.querySelector('#aroma-pct');
      var icon = stage.querySelector('#dw-icon');
      var title = stage.querySelector('#dw-title');
      var desc = stage.querySelector('#dw-desc');
      var daysEl = stage.querySelector('#dry-days');
      var daysSub = stage.querySelector('#dry-days-sub');
      var sun = stage.querySelector('#dry-sun');
      var board = stage.querySelector('#dry-board');
      var log = stage.querySelector('#dry-log');
      var done = stage.querySelector('[data-act="done"]');
      var scene = stage.querySelector('#dry-scene');

      function setWeather() {
        var keys = Object.keys(WEATHER);
        var next = U.pick(keys);
        if (keys.length > 1 && next === state.weather) next = keys[(keys.indexOf(next) + 1) % keys.length];
        state.weather = next;
        var w = WEATHER[next];
        icon.innerHTML = A.icon(w.icon, 26);
        title.textContent = w.name;
        desc.textContent = w.desc;
        scene.setAttribute('data-weather', next);
        sun.className = 'dry-sun2 ' + (next === 'sun' ? 'on' : next === 'rain' ? 'rain' : next === 'wind' ? 'wind' : 'cloud');
        board.className = 'dry-board2 ' + next;
      }

      function render() {
        fill.style.width = Math.min(100, state.dryness) + '%';
        aromaFill.style.width = state.aroma + '%';
        pct.textContent = Math.min(100, Math.round(state.dryness));
        aromaPct.textContent = Math.round(state.aroma);
        daysEl.textContent = Z.cnNum(Math.max(0, state.days));
        daysSub.textContent = state.days >= 3 ? '可以收珠了' : '还有' + Z.cnNum(3 - state.days) + '日';
        done.disabled = state.days < 3;
        done.style.display = state.days >= 3 ? 'inline-flex' : 'none';
        stage.querySelectorAll('.dry-bead2').forEach(function (b) { b.classList.toggle('dry', state.dryness > 70); });
        log.innerHTML = logs.slice(-3).map(function (l) { return '<p class="' + l.kind + '">' + U.esc(l.text) + '</p>'; }).join('') || '看天行事。选对了，珠子干得匀；选错了，香气会散。';
      }

      C.on(stage.querySelector('#dry-actions'), 'click', function (e) {
        var b = e.target.closest('[data-act]');
        if (!b || state.busy || state.days >= 3) return;
        state.busy = true;
        var act = b.getAttribute('data-act');
        var w = WEATHER[state.weather];
        var ok = act === w.need;
        var label = { shade: '挪去阴凉', cover: '盖上素布', air: '开帘通风', wind: '关窗挡风' }[act];
        if (ok) {
          state.correct++;
          state.dryness += 34;
          state.aroma = Math.min(100, state.aroma + 1);
          logs.push({ kind: 'ok', text: '第' + Z.cnNum(state.days + 1) + '日 · ' + w.name + ' · ' + label + ' · 干得匀' });
          Z.sound.perfect(1);
          Z.UI.floatAt(window.innerWidth / 2, window.innerHeight / 2 - 40, '稳', 'perfect');
        } else {
          state.wrong++;
          state.dryness += 20;
          state.aroma = Math.max(30, state.aroma - (w.name === '晴' ? 14 : 8));
          logs.push({ kind: 'bad', text: '第' + Z.cnNum(state.days + 1) + '日 · ' + w.name + ' · ' + label + ' · 香气散了些' });
          Z.sound.tone(240, 0.18, 'sawtooth', 0.06, 160);
        }
        state.days++;
        Z.nextDay(1);
        Z.updateHUD();
        if (state.days < 3) setWeather();
        else done.disabled = false;
        render();
        setTimeout(function () { state.busy = false; }, 380);
      });

      C.on(done, 'click', function () {
        var score = Math.min(100, state.dryness) * 0.6 + state.aroma * 0.4 + state.correct * 2 - state.wrong * 2;
        ctx.complete(U.clamp(Math.round(score), 55, 100), '干燥' + (state.dryness >= 90 ? '透彻' : '尚可'));
      });

      setWeather();
      render();
    }
  });

  /* =========================================================
     十 · 打磨修香
     ========================================================= */
  register('polish', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var GRITS = [
        { p: 800, need: 6, gain: 1.2, name: '粗' },
        { p: 1000, need: 7, gain: 1.6, name: '中' },
        { p: 1200, need: 8, gain: 2.1, name: '细' },
        { p: 1500, need: 9, gain: 2.6, name: '极细' }
      ];
      var idx = 0, passes = 0, gloss = 0, doneGrits = 0, lastPt = null, swiping = false;
      stage.innerHTML =
        '<div class="mg mg-polish">' +
        '  <div class="grit-bar" id="grit-bar">' + GRITS.map(function (g, i) {
          return '<button class="grit' + (i === 0 ? ' on' : '') + (i > 0 ? ' locked' : '') + '" data-grit="' + i + '">P' + g.p + '<small>' + g.name + '</small></button>';
        }).join('') + '</div>' +
        '  <div class="polish-stage" id="polish-stage">' +
        '    <div class="polish-bead" id="polish-bead">' + A.bead('#6b4a33', 150) + '<span class="gloss-ring"></span></div>' +
        '    <div class="polish-dust" id="polish-dust"></div>' +
        '  </div>' +
        '  <div class="polish-meter">' +
        '    <div class="kp-row"><span>珠面光泽</span><div class="bar"><i id="gloss-fill"></i></div><em id="gloss-pct">0</em></div>' +
        '    <div class="polish-note" id="polish-note">先粗后细，一级一级换，急不得。</div>' +
        '  </div>' +
        '  <p class="mg-tip">按住珠子来回擦，磨到这一级该有的数，再换下一叠砂纸。</p>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done">收进香佩</button></div>' +
        '</div>';

      var bead = stage.querySelector('#polish-bead');
      var fill = stage.querySelector('#gloss-fill');
      var pct = stage.querySelector('#gloss-pct');
      var note = stage.querySelector('#polish-note');
      var area = stage.querySelector('#polish-stage');

      function render() {
        fill.style.width = Math.min(100, gloss) + '%';
        pct.textContent = Math.round(Math.min(100, gloss));
        bead.style.filter = 'brightness(' + (0.92 + gloss * 0.0018) + ') saturate(' + (0.9 + gloss * 0.002) + ')';
        stage.querySelectorAll('.grit').forEach(function (b, i) {
          b.classList.toggle('on', i === idx);
          b.classList.toggle('done', i < idx || (i === idx && passes >= GRITS[i].need));
          b.classList.toggle('locked', i > idx);
        });
        var g = GRITS[idx];
        if (passes >= g.need) note.textContent = 'P' + g.p + ' 磨足了' + (idx < 3 ? '，换下一叠细砂纸。' : '。光从珠里头透出来了。');
        else if (gloss >= 95) note.textContent = '珠子温润了，不必再磨。';
        else note.textContent = 'P' + g.p + ' 还差几遍 · ' + passes + ' / ' + g.need;
      }

      C.on(area, 'pointerdown', function (e) {
        swiping = true;
        lastPt = { x: e.clientX, y: e.clientY };
        area.setPointerCapture && area.setPointerCapture(e.pointerId);
      });
      C.on(area, 'pointermove', function (e) {
        if (!swiping) return;
        var d = Math.abs(e.clientX - lastPt.x) + Math.abs(e.clientY - lastPt.y);
        if (d > 26) {
          lastPt = { x: e.clientX, y: e.clientY };
          polishOnce();
        }
      });
      C.on(window, 'pointerup', function () { swiping = false; });

      function polishOnce() {
        var g = GRITS[idx];
        passes++;
        gloss = Math.min(100, gloss + g.gain);
        Z.sound.step('polish');
        var dust = stage.querySelector('#polish-dust');
        var s = document.createElement('span');
        s.className = 'polish-particle';
        s.style.left = (30 + Math.random() * 40) + '%';
        s.style.top = (30 + Math.random() * 40) + '%';
        dust.appendChild(s);
        setTimeout(function () { s.remove(); }, 600);
        if (passes >= GRITS[idx].need && idx < GRITS.length - 1) {
          idx++;
          passes = 0;
          doneGrits++;
          Z.UI.toast('换到 P' + GRITS[idx].p + '，粗的去掉浮粉，细的把光请出来');
        }
        render();
      }

      C.on(stage.querySelector('#grit-bar'), 'click', function (e) {
        var b = e.target.closest('[data-grit]');
        if (!b) return;
        var i = Number(b.getAttribute('data-grit'));
        if (i > idx) { Z.UI.toast('先粗后细，P' + GRITS[idx].p + ' 还没磨足。'); return; }
        idx = i;
        passes = 0;
        render();
      });

      C.on(stage.querySelector('[data-act="done"]'), 'click', function () {
        var finishedAll = doneGrits >= 3;
        var score = gloss * 0.82 + (finishedAll ? 16 : 4) + Math.min(4, doneGrits * 1.5);
        ctx.complete(U.clamp(Math.round(score), 55, 100), '珠面' + (gloss > 80 ? '温润' : '尚糙'));
      });

      render();
    }
  });

  /* =========================================================
     十一 · 串珠成佩
     ========================================================= */
  register('string', {
    mount: function (stage, ctx) {
      var C = cleanups();
      var chosen = { cord: 'soma', spacer: 'jade', tassel: 'none', count: 18, name: '' };
      var order = ctx.craft.orderId && window.ZXBusiness ? window.ZXBusiness.orderById(ctx.craft.orderId) : null;
      var wantCord = order ? (D.AUX.cords.filter(function (c) { return c.id === order.cord; })[0] || {}).name : '';
      var stringTip = order
        ? '这单要 ' + order.count + ' 颗 · ' + (wantCord || '素麻') + '绳。配错了也收，只是工钱少些。'
        : '随心意配便是。没有该配成什么样，只有想配成什么样。';
      var beadColor = '#6b4a33';
      var ents = Z.formulaEntries(ctx.formula);
      if (ents.length) {
        var h = D.herbById(ents[0].herb);
        if (h) beadColor = A.mixHex(h.color, '#4f3524', 0.6);
      }

      stage.innerHTML =
        '<div class="mg mg-string">' +
        '  <div class="string-preview" id="string-preview"></div>' +
        '  <div class="string-panel">' +
        '    <div class="so-row"><span class="so-label">串绳</span><div class="so-opts" data-opt="cord">' +
        D.AUX.cords.map(function (c) {
          return '<button class="opt' + (c.id === chosen.cord ? ' on' : '') + '" data-id="' + c.id + '"><i style="background:' + c.color + '"></i>' + c.name + '</button>';
        }).join('') + '</div></div>' +
        '    <div class="so-row"><span class="so-label">隔片</span><div class="so-opts" data-opt="spacer">' +
        D.AUX.spacers.map(function (c) {
          return '<button class="opt' + (c.id === chosen.spacer ? ' on' : '') + '" data-id="' + c.id + '"><i style="background:' + c.color + '"></i>' + c.name + '</button>';
        }).join('') + '</div></div>' +
        '    <div class="so-row"><span class="so-label">坠饰</span><div class="so-opts" data-opt="tassel">' +
        D.AUX.tassels.map(function (c) {
          return '<button class="opt' + (c.id === chosen.tassel ? ' on' : '') + '" data-id="' + c.id + '">' + c.name + '</button>';
        }).join('') + '</div></div>' +
        '    <div class="so-row"><span class="so-label">珠数</span><div class="so-opts" data-opt="count">' +
        [12, 15, 18].map(function (n) {
          return '<button class="opt' + (n === chosen.count ? ' on' : '') + '" data-id="' + n + '">' + n + ' 颗</button>';
        }).join('') + '</div></div>' +
        '    <p class="string-tip">' + stringTip + '</p>' +
        '  </div>' +
        '  <div class="mg-actions"><button class="btn primary" data-act="done">收进香佩谱</button></div>' +
        '</div>';

      var preview = stage.querySelector('#string-preview');
      function render() {
        preview.innerHTML = Z.UI.beadString({
          cord: chosen.cord, spacer: chosen.spacer, tassel: chosen.tassel, count: chosen.count, beadColor: beadColor
        }, { size: 24 });
      }

      C.on(stage.querySelector('.string-panel'), 'click', function (e) {
        var b = e.target.closest('.opt');
        if (!b) return;
        var group = b.closest('[data-opt]').getAttribute('data-opt');
        chosen[group] = group === 'count' ? Number(b.getAttribute('data-id')) : b.getAttribute('data-id');
        b.parentNode.querySelectorAll('.opt').forEach(function (x) { x.classList.toggle('on', x === b); });
        Z.sound.step('string');
        render();
      });

      C.on(stage.querySelector('[data-act="done"]'), 'click', function () {
        var pendant = {
          cord: chosen.cord, spacer: chosen.spacer, tassel: chosen.tassel, count: chosen.count,
          beadColor: beadColor, formulaName: ctx.craft.formulaName
        };
        ctx.complete(100, '香佩已成', { pendant: pendant });
      });

      render();
    }
  });
})();
