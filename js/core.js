/* =========================================================
   珠事香宜 · 核心引擎
   存档 / 路由 / 声息 / 香气可视化 / 评第 / 图鉴
   ========================================================= */
(function (global) {
  'use strict';

  var D = global.ZXData;
  var A = global.ZXArt;
  var SAVE_KEY = 'zhushixiangyi.save.v1';

  /* ---------------- 小工具 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function nowStr() {
    var d = new Date();
    return d.toLocaleString('zh-CN', { hour12: false });
  }
  function debounce(fn, ms) {
    var t;
    return function () {
      var self = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  }

  /* ---------------- 默认存档 ---------------- */
  function defaultState() {
    return {
      v: 1,
      started: false,
      day: 1,
      season: 0,
      weather: '晴',
      xp: 0,
      level: 1,
      coins: 500,
      study: {},
      seenHerbs: {},
      seenSteps: {},
      seenCulture: {},
      codex: {
        herbs: [],
        steps: [],
        formulas: [],
        pendants: [],
        culture: [],
        guests: []
      },
      formulas: [],
      extraFormulas: [],
      extraMethod: false,
      orders: { active: null, done: [], pool: [] },
      craft: null,
      achievements: [],
      diary: [],
      triggers: {},
      guide: { seen: false, accepted: false, delivered: false, closed: false, init: false },
      settings: { sound: true, motion: true },
      stats: { crafts: 0, orders: 0, perfect: 0, studyCount: 0 },
      lastSeen: Date.now(),
      ending: false
    };
  }

  var state = null;
  var listeners = [];

  function load() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        state = Object.assign(defaultState(), s);
        state.codex = Object.assign(defaultState().codex, s.codex || {});
        state.settings = Object.assign({ sound: true, motion: true }, s.settings || {});
        state.stats = Object.assign({ crafts: 0, orders: 0, perfect: 0, studyCount: 0 }, s.stats || {});
        state.study = s.study || {};
        state.seenHerbs = s.seenHerbs || {};
        state.seenSteps = s.seenSteps || {};
        state.seenCulture = s.seenCulture || {};
        state.triggers = s.triggers || {};
        state.formulas = s.formulas || [];
        state.diary = s.diary || [];
        state.achievements = s.achievements || [];
        return true;
      }
    } catch (e) { console.warn('存档读取失败', e); }
    state = defaultState();
    return false;
  }

  var saveNow = function () {
    try {
      state.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) { console.warn('存档写入失败', e); }
  };
  var save = debounce(saveNow, 250);

  function reset() {
    localStorage.removeItem(SAVE_KEY);
    state = defaultState();
    emit();
  }

  function emit() { listeners.forEach(function (fn) { try { fn(state); } catch (e) { console.warn(e); } }); }

  /* ---------------- 等级 / 经验 ---------------- */
  function levelFromXp(xp) {
    var lv = 1;
    while (lv < 20 && xp >= D.xpForLevel(lv + 1)) lv++;
    return lv;
  }
  function levelInfo(lv) {
    var info = D.LEVELS[0];
    D.LEVELS.forEach(function (l) { if (lv >= l.lv) info = l; });
    return info;
  }
  function xpProgress() {
    var lv = state.level;
    var cur = D.xpForLevel(lv);
    var next = lv >= 20 ? cur : D.xpForLevel(lv + 1);
    return { cur: state.xp, base: cur, next: next, pct: lv >= 20 ? 1 : clamp((state.xp - cur) / (next - cur), 0, 1) };
  }

  function addXP(n, opts) {
    var before = state.level;
    state.xp += n;
    state.level = levelFromXp(state.xp);
    if (state.level > before) {
      var info = levelInfo(state.level);
      save();
      if (state.level < 20) {
        setTimeout(function () {
          UI.levelUp(state.level, info);
        }, 350);
      }
      if (state.level >= 5) unlockAch('a5');
      if (state.level >= 20) finishGraduation();
    }
    save(); emit();
    return n;
  }
  function addCoins(n) { state.coins += n; save(); emit(); }

  /* ---------------- 日期 / 天气 ---------------- */
  var CN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function cnNum(n) {
    if (n <= 10) return CN_NUM[n];
    if (n < 20) return '十' + CN_NUM[n - 10];
    if (n === 20) return '二十';
    if (n < 30) return '二十' + CN_NUM[n - 20];
    if (n === 30) return '三十';
    return String(n);
  }
  function dayLabel() { return '入阁第' + cnNum(state.day) + '日'; }
  function seasonLabel() { return D.SEASONS[Math.min(7, Math.floor((state.day - 1) / 15))]; }

  function nextDay(n) {
    n = n || 1;
    state.day += n;
    state.season = Math.min(7, Math.floor((state.day - 1) / 15));
    state.weather = D.WEATHERS[randInt(0, D.WEATHERS.length - 1)];
    save(); emit();
  }

  function offlineCatchUp() {
    if (!state.started) return 0;
    var hours = (Date.now() - (state.lastSeen || Date.now())) / 3600000;
    if (hours >= 6) {
      var days = Math.min(3, Math.floor(hours / 6));
      state.day += days;
      state.weather = D.WEATHERS[randInt(0, 3)];
      state.lastSeen = Date.now();
      saveNow();
      return days;
    }
    return 0;
  }

  /* ---------------- 图鉴收录 ---------------- */
  function inCodex(cat, id) {
    var list = state.codex[cat] || [];
    return list.some(function (x) { return (typeof x === 'string' ? x : x.id) === id; });
  }
  function addCodex(cat, entry, silent) {
    if (!state.codex[cat]) state.codex[cat] = [];
    var id = typeof entry === 'string' ? entry : entry.id;
    if (inCodex(cat, id)) return false;
    state.codex[cat].push(entry);
    if (!state.triggers.codex) state.triggers.codex = true;
    save(); emit();
    if (!silent) unlockAch('a11');
    return true;
  }

  /* ---------------- 香材研习 ---------------- */
  function proficiency(id) { return state.study[id] || 0; }
  function addStudy(id, n) {
    state.study[id] = clamp((state.study[id] || 0) + n, 0, 100);
    state.stats.studyCount++;
    save(); emit();
    if (state.study[id] >= 100) learnedHerb(id);
    return state.study[id];
  }
  function learnedHerb(id) {
    if (!inCodex('herbs', id)) {
      addCodex('herbs', id, true);
      var h = D.herbById(id);
      UI.toast('「' + h.name + '」收进香料谱', 'codex');
      checkStudyAchievements();
    }
  }
  function learnedCount() { return D.HERBS.filter(function (h) { return proficiency(h.id) >= 100; }).length; }
  function checkStudyAchievements() {
    if (learnedCount() >= 10) unlockAch('a3');
  }
  function herbUnlocked(h) {
    var story = (state.business && state.business.story) || {};
    if (h.tier === '基础') return true;
    if (h.tier === '进阶') return !!story.advanced || state.level >= 10;
    if (h.tier === '稀有') return !!story.rare || state.level >= 15;
    if (h.tier === '古方') return !!story.rare || !!story.mentor;
    return state.level >= (h.lv || 1);
  }
  function formulaUnlocked(f) {
    var story = (state.business && state.business.story) || {};
    if ((story.formulas || []).indexOf(f.id) >= 0) return true;
    if ((state.extraFormulas || []).indexOf(f.id) >= 0) return true;
    return state.level >= (f.lv || 1);
  }
  function methodUnlocked(method) {
    var story = (state.business && state.business.story) || {};
    return method === '水法' || state.extraMethod || !!story.honey || state.level >= 5;
  }

  /* ---------------- 日记 ---------------- */
  function addStoryDiary(id) {
    var entry = null;
    for (var i = 0; i < D.STORY_DIARY.length; i++) if (D.STORY_DIARY[i].id === id) entry = D.STORY_DIARY[i];
    if (!entry) return null;
    if (state.diary.some(function (d) { return d.id === id; })) return null;
    state.diary.push(entry);
    save(); emit();
    UI.toast('手札添了一页 · ' + entry.title, 'codex');
    return entry;
  }

  /* ---------------- 成就 ---------------- */
  function unlockAch(id) {
    if (state.achievements.indexOf(id) >= 0) return;
    var a = D.ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    state.achievements.push(id);
    save(); emit();
    UI.achievement(a);
  }

  /* ---------------- 客人 ---------------- */
  function guestUnlocked(g) {
    var story = (state.business && state.business.story) || {};
    if ((story.guests || []).indexOf(g.id) >= 0) return true;
    return state.level >= (g.lv || 1);
  }

  /* ---------------- 香气可视化 ---------------- */
  function computeScent(entries) {
    var total = 0;
    var acc = { clear: 0, warm: 0, deep: 0, temp: 0, sweet: 0, spice: 0, wood: 0, herb: 0, floral: 0, resin: 0, cool: 0, bitter: 0, sour: 0 };
    entries.forEach(function (e) {
      var h = D.herbById(e.herb);
      if (!h) return;
      var p = e.parts == null ? 1 : Number(e.parts);
      var tones = h.tones || { clear: 0.4, warm: 0.4, deep: 0.3 };
      total += p;
      acc.clear += (tones.clear || 0) * p;
      acc.warm += (tones.warm || 0) * p;
      acc.deep += (tones.deep || 0) * p;
      acc.temp += (h.temp || 0) * p;
      Object.keys(h.notes || {}).forEach(function (k) {
        if (acc[k] != null) acc[k] += h.notes[k] * p;
      });
    });
    if (!total) total = 1;
    Object.keys(acc).forEach(function (k) { acc[k] /= total; });

    var tones = [
      { key: 'clear', name: '清润', v: acc.clear },
      { key: 'warm', name: '温沉', v: acc.warm },
      { key: 'deep', name: '幽远', v: acc.deep }
    ].sort(function (a, b) { return b.v - a.v; });
    var top = tones[0];
    var second = tones[1];

    var halo = clamp(0.28 + acc.warm * 0.55 + acc.sweet * 0.3 - acc.deep * 0.15, 0.15, 1);
    var rgb;
    if (top.key === 'clear') rgb = '126, 155, 140';
    else if (top.key === 'warm') rgb = '176, 92, 60';
    else rgb = '108, 110, 96';

    var smoke = top.key === 'clear' ? 'straight' : (top.key === 'warm' ? 'soft' : 'broken');
    var mountain = top.key === 'clear' ? 'clear' : (top.key === 'warm' ? 'misty' : 'faint');
    var label = top.name;
    if (top.v - second.v < 0.08) label = '清润温沉相和';

    return {
      clear: acc.clear, warm: acc.warm, deep: acc.deep, temp: acc.temp,
      notes: { sweet: acc.sweet, spice: acc.spice, wood: acc.wood, herb: acc.herb, floral: acc.floral, resin: acc.resin, cool: acc.cool },
      top: top.key, topName: top.name, label: label, halo: halo, rgb: rgb,
      smoke: smoke, mountain: mountain, total: total
    };
  }

  function formulaEntries(f) {
    var out = [];
    ['君', '臣', '佐', '使'].forEach(function (role) {
      (f.roles[role] || []).forEach(function (e) { out.push({ herb: e.herb, parts: e.parts, role: role }); });
    });
    return out;
  }

  function scoreFormulaForGuest(f, guest) {
    var s = computeScent(formulaEntries(f));
    var w = guest.want;
    var dist = Math.sqrt(
      Math.pow(s.clear - w.clear, 2) +
      Math.pow(s.warm - w.warm, 2) +
      Math.pow(s.deep - w.deep, 2)
    );
    var score = clamp(100 - dist * 62, 30, 98);
    if ((guest.accept || []).indexOf(f.id) >= 0) score = Math.max(score, 88);
    return Math.round(score);
  }

  /* ---------------- 声息 ---------------- */
  var audioCtx = null;
  var sound = {
    ready: false,
    init: function () {
      if (this.ready) return;
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        this.ready = true;
      } catch (e) { /* 静默 */ }
    },
    resume: function () {
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    },
    tone: function (freq, dur, type, vol, slide) {
      if (!state.settings.sound) return;
      this.init(); this.resume();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol == null ? 0.12 : vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    noise: function (dur, vol, filterFreq) {
      if (!state.settings.sound) return;
      this.init(); this.resume();
      if (!audioCtx) return;
      dur = dur || 0.2; vol = vol || 0.06;
      var len = Math.floor(audioCtx.sampleRate * dur);
      var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      var f = audioCtx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = filterFreq || 1200;
      f.Q.value = 0.8;
      var g = audioCtx.createGain();
      g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(audioCtx.destination);
      src.start();
    },
    pluck: function (freq, dur) {
      if (!state.settings.sound) return;
      this.init(); this.resume();
      if (!audioCtx) return;
      var t = audioCtx.currentTime;
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.value = freq || 440;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.1, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.9));
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + (dur || 0.9));
    },
    chime: function () {
      var self = this;
      [523.25, 659.25, 783.99].forEach(function (f, i) {
        setTimeout(function () { self.tone(f, 1.2, 'sine', 0.07); }, i * 110);
      });
    },
    perfect: function (level) {
      var self = this;
      var notes = level && level >= 3 ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      notes.forEach(function (f, i) {
        setTimeout(function () { self.tone(f, 0.5, 'triangle', 0.09); }, i * 70);
      });
    },
    tap: function () { this.tone(rand(420, 520), 0.06, 'sine', 0.05, 260); },
    step: function (name) {
      var self = this;
      if (name === 'sieve') this.noise(0.35, 0.05, 2400);
      else if (name === 'grind') this.tone(150, 0.12, 'sine', 0.1, 90);
      else if (name === 'knead') this.noise(0.22, 0.05, 600);
      else if (name === 'mold') this.tone(110, 0.18, 'triangle', 0.12, 70);
      else if (name === 'pierce') this.tone(1400, 0.05, 'sine', 0.05, 900);
      else if (name === 'polish') this.noise(0.18, 0.04, 1800);
      else if (name === 'string') this.tone(880, 0.08, 'triangle', 0.06);
      else this.tap();
    }
  };

  /* ---------------- UI 基础 ---------------- */
  var modalStack = [];

  var UI = {
    toast: function (text, kind) {
      if (window.ZX && window.ZX.suppressToast) return;
      var layer = $('#toast-layer');
      if (!layer) return;
      var live = layer.querySelectorAll('.toast');
      if (live.length >= 2) live[0].remove();
      var div = document.createElement('div');
      div.className = 'toast ' + (kind || '');
      div.innerHTML = (kind === 'ach' ? A.icon('star', 16) : '') + '<span>' + esc(text) + '</span>';
      layer.appendChild(div);
      requestAnimationFrame(function () { div.classList.add('in'); });
      setTimeout(function () {
        div.classList.remove('in');
        setTimeout(function () { div.remove(); }, 400);
      }, 2600);
    },

    modal: function (opts) {
      var layer = $('#modal-layer');
      var wrap = document.createElement('div');
      wrap.className = 'modal-backdrop';
      wrap.innerHTML =
        '<div class="modal ' + (opts.cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || '') + '">' +
        (opts.title ? '<div class="modal-head"><span class="modal-title">' + esc(opts.title) + '</span><button class="modal-x" aria-label="关闭">' + A.icon('close', 16) + '</button></div>' : '') +
        '<div class="modal-body">' + (opts.body || '') + '</div>' +
        (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') +
        '</div>';
      layer.appendChild(wrap);
      modalStack.push(wrap);
      requestAnimationFrame(function () { wrap.classList.add('in'); });

      function close() {
        wrap.classList.remove('in');
        setTimeout(function () { wrap.remove(); }, 260);
        modalStack = modalStack.filter(function (m) { return m !== wrap; });
        if (opts.onClose) opts.onClose();
      }
      if (opts.dismissible !== false) {
        wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
      }
      var x = wrap.querySelector('.modal-x');
      if (x) x.addEventListener('click', close);
      wrap.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
      if (opts.onMount) opts.onMount(wrap.querySelector('.modal'), close);
      return close;
    },

    science: function (entry) {
      if (!entry) return;
      var pic = entry.picture ? '<div class="sci-pic"><span class="sci-pic-label">' + esc(entry.picture) + '</span></div>' : '';
      UI.modal({
        cls: 'science-modal',
        body:
          '<div class="sci-paper">' +
          '<div class="sci-kicker">香道小识 · 随手记</div>' +
          '<h3 class="sci-title">' + esc(entry.title) + '</h3>' +
          '<p class="sci-body">' + esc(entry.body) + '</p>' +
          '<div class="sci-master">' + A.icon('spark', 15) + '<span>师父说：' + esc(entry.master) + '</span></div>' +
          pic +
          '</div>',
        footer: '<button class="btn primary" data-close>记下了</button>'
      });
    },

    /* 不打断手上的小笺：工序头一回上手时从侧边滑出 */
    slip: function (entry, host) {
      if (!entry) return function () { };
      var wrap = document.createElement('div');
      wrap.className = 'science-slip';
      wrap.innerHTML =
        '<button class="slip-x" aria-label="收起">' + A.icon('close', 14) + '</button>' +
        '<div class="slip-kicker">香道小识 · 随手记</div>' +
        '<h4>' + esc(entry.title) + '</h4>' +
        '<p>' + esc(entry.body) + '</p>' +
        '<div class="slip-master">' + A.icon('spark', 13) + '<span>' + esc(entry.master) + '</span></div>';
      (host || document.body).appendChild(wrap);
      requestAnimationFrame(function () { wrap.classList.add('in'); });
      var closed = false;
      function close() {
        if (closed) return;
        closed = true;
        wrap.classList.remove('in');
        setTimeout(function () { wrap.remove(); }, 350);
      }
      wrap.querySelector('.slip-x').onclick = close;
      var t = setTimeout(close, 9000);
      return function () { clearTimeout(t); close(); };
    },

    /* 指尖数字：准 +1、偏、香韵 +3 …… */
    floatAt: function (x, y, text, cls) {
      var d = document.createElement('div');
      d.className = 'fx-float ' + (cls || '');
      d.textContent = text;
      d.style.left = x + 'px';
      d.style.top = y + 'px';
      document.body.appendChild(d);
      requestAnimationFrame(function () { d.classList.add('in'); });
      setTimeout(function () {
        d.classList.remove('in');
        setTimeout(function () { d.remove(); }, 380);
      }, 620);
    },

    /* 一小把香粉似的碎光 */
    burst: function (x, y, n, color) {
      n = n || 14;
      for (var i = 0; i < n; i++) {
        var s = document.createElement('span');
        s.className = 'fx-particle';
        var ang = Math.random() * Math.PI * 2;
        var dist = 30 + Math.random() * 70;
        s.style.left = x + 'px';
        s.style.top = y + 'px';
        s.style.background = color || (Math.random() > 0.5 ? '#c9a96a' : '#a63a2e');
        s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
        s.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
        s.style.animationDelay = (Math.random() * 0.1) + 's';
        document.body.appendChild(s);
        (function (el) { setTimeout(function () { el.remove(); }, 900); })(s);
      }
    },

    achievement: function (a) {
      UI.toast('「' + a.name + '」' + a.text, 'ach');
      sound.chime();
    },

    levelUp: function (lv, info) {
      UI.modal({
        cls: 'level-modal',
        body:
          '<div class="level-seal">' + A.icon('seal', 42) + '</div>' +
          '<div class="level-kicker">入阁第' + cnNum(state.day) + '日 · 又熟一分</div>' +
          '<h3>晋为「' + esc(info.title) + '」</h3>' +
          '<p class="level-unlock">' + esc(info.unlock) + '</p>' +
          '<p class="level-line">师父没说什么，只把新开的柜格推到你面前。</p>',
        footer: '<button class="btn primary" data-close>接着做</button>'
      });
    },

    sealGrade: function (score) {
      var g = D.gradeOf(score);
      return '<span class="grade-seal grade-' + g.key + '">' + g.word + '</span>';
    },

    stars: function (n) {
      var out = '';
      for (var i = 0; i < 3; i++) {
        out += '<span class="star' + (i < n ? ' on' : '') + '">' + A.icon('star', 14) + '</span>';
      }
      return '<span class="stars">' + out + '</span>';
    },

    /* 香景：陶碟色晕、炉烟、远山 */
    scentScene: function (scent, opts) {
      opts = opts || {};
      var cls = 'scent-scene';
      if (opts.compact) cls += ' compact';
      return '<div class="' + cls + ' smoke-' + scent.smoke + ' mtn-' + scent.mountain + '" style="--halo:' + scent.halo.toFixed(2) + ';--rgb:' + scent.rgb + '">' +
        '<div class="ss-window"><div class="ss-window-bar"></div><div class="ss-mtn">' + A.mountains(1) + '</div><div class="ss-mtn ss-mtn-2">' + A.mountains(1) + '</div></div>' +
        '<div class="ss-table"></div>' +
        '<div class="ss-smoke"><i></i><i></i><i></i></div>' +
        '<div class="ss-burner">' + A.burner() + '</div>' +
        '<div class="ss-dish"><span class="ss-halo"></span><span class="ss-halo ss-halo-2"></span><span class="ss-halo-core"></span></div>' +
        '<div class="ss-caption">' + esc(scent.label || '') + '</div>' +
        '</div>';
    },

    beadString: function (p, opts) {
      opts = opts || {};
      var count = p.count || 18;
      var cord = (D.AUX.cords.filter(function (c) { return c.id === p.cord; })[0] || D.AUX.cords[0]);
      var spacer = (D.AUX.spacers.filter(function (c) { return c.id === p.spacer; })[0] || D.AUX.spacers[0]);
      var beadColor = p.beadColor || '#6b4a33';
      var size = opts.size || 26;
      var beads = '';
      for (var i = 0; i < count; i++) {
        var isSpacer = p.spacer && p.spacer !== 'none' && i > 0 && i % 6 === 0;
        var angle = -Math.PI / 2 + i * Math.PI * 2 / count;
        var x = 50 + 41 * Math.cos(angle);
        var y = 50 + 41 * Math.sin(angle);
        beads += '<span class="orb-bead' + (isSpacer ? ' spacer' : '') + '" style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;transform:translate(-50%,-50%)">' +
          A.bead(isSpacer ? spacer.color : beadColor, isSpacer ? Math.round(size * 0.78) : size) +
          '</span>';
      }
      var tassel = '';
      if (p.tassel === 'liusu') tassel = '<span class="strand-tassel liusu"><i></i><i></i><i></i><i></i><i></i></span>';
      else if (p.tassel === 'ling') tassel = '<span class="strand-tassel ling"><span class="bell"></span></span>';
      else if (p.tassel === 'flower') tassel = '<span class="strand-tassel flower"><i></i><i></i><i></i></span>';
      return '<div class="bracelet ' + (opts.cls || '') + '" style="--cord:' + cord.color + '">' +
        '<span class="bracelet-ring"></span>' +
        '<span class="bracelet-knot"></span>' +
        beads +
        (tassel ? '<span class="bracelet-tassel">' + tassel + '</span>' : '') +
        '</div>';
    }
  };

  /* ---------------- 路由 ---------------- */
  var screens = {};
  var current = null;
  var currentParams = null;
  var router = {
    register: function (name, screen) { screens[name] = screen; },
    go: function (name, params, opts) {
      opts = opts || {};
      if (!screens[name]) { console.warn('无此场景', name); return; }
      var view = $('#view');
      var run = function () {
        if (current && screens[current] && screens[current].unmount) {
          try { screens[current].unmount(); } catch (e) { console.warn(e); }
        }
        current = name;
        currentParams = params || {};
        document.body.setAttribute('data-screen', name);
        view.innerHTML = '';
        view.className = 'view view-' + name;
        if (!opts.instant) view.classList.add('entering');
        screens[name].render(view, currentParams);
        if (screens[name].mount) screens[name].mount(view, currentParams);
        if (!opts.instant) requestAnimationFrame(function () { view.classList.remove('entering'); });
        view.scrollTop = 0;
        updateHUD();
      };
      if (opts.instant) run();
      else {
        var trans = $('#scene-transition');
        if (trans) {
          trans.classList.add('on');
          setTimeout(function () { run(); trans.classList.remove('on'); }, 260);
        } else run();
      }
    },
    current: function () { return current; },
    params: function () { return currentParams; },
    refresh: function () {
      if (!current) return;
      var view = $('#view');
      var top = view ? view.scrollTop : 0;
      router.go(current, currentParams, { instant: true });
      if (view) view.scrollTop = top;
    }
  };

  /* ---------------- HUD ---------------- */
  function updateHUD() {
    var hud = $('#hud');
    if (!hud) return;
    var info = levelInfo(state.level);
    var pr = xpProgress();
    var biz = global.ZXBusiness;
    var leftLabel = biz ? biz.shortDay() : dayLabel();
    var reputation = biz ? (biz.data().reputation || 0) : 0;
    hud.innerHTML =
      '<div class="hud-left">' +
      '<span class="hud-day">' + leftLabel + '</span>' +
      '<span class="hud-weather">' + A.icon(state.weather === '晴' ? 'sun' : 'moon', 13) + state.weather + '</span>' +
      '</div>' +
      '<div class="hud-center">' +
      '<span class="hud-title">珠事香宜</span><span class="hud-sub">合香珠香铺经营</span>' +
      '</div>' +
      '<div class="hud-right">' +
      '<span class="hud-lv" title="' + esc(info.title) + '">Lv.' + state.level + ' · ' + esc(info.title) + '</span>' +
      '<span class="hud-xp"><i style="width:' + (pr.pct * 100).toFixed(1) + '%"></i></span>' +
      '<span class="hud-rep" title="声望">★ ' + reputation + '</span>' +
      '<button class="hud-coins" id="hud-coins" title="打开账房">' + A.icon('coin', 14) + state.coins + '</button>' +
      '<button class="hud-btn" id="hud-sound" aria-label="声息">' + A.icon(state.settings.sound ? 'sound' : 'mute', 16) + '</button>' +
      '<button class="hud-btn" id="hud-menu" aria-label="菜单">' + A.icon('info', 16) + '</button>' +
      '</div>';
    var sb = $('#hud-sound');
    if (sb) sb.onclick = function () {
      state.settings.sound = !state.settings.sound;
      save(); updateHUD();
      if (state.settings.sound) sound.pluck(523.25, 0.5);
    };
    var cb = $('#hud-coins');
    if (cb) cb.onclick = function () { router.go('finance'); };
    var mb = $('#hud-menu');
    if (mb) mb.onclick = openMenu;
  }

  function openShop() {
    var st = state;
    var lockedFormula = D.FORMULAS.filter(function (f) { return !formulaUnlocked(f); });
    var eligibleHerbs = D.HERBS.filter(function (h) { return herbUnlocked(h) && proficiency(h.id) < 100; });
    var hasMethod = methodUnlocked('蜜法');
    var items = [
      {
        id: 'notes', name: '研习札记', price: 25, icon: 'herb',
        desc: '任取一味还没认熟的香，熟练 +20。',
        tag: eligibleHerbs.length ? '可研习 ' + eligibleHerbs.length + ' 味' : '已认全',
        disabled: eligibleHerbs.length === 0
      },
      {
        id: 'method', name: '蜜法手帖', price: 50, icon: 'fire',
        desc: '提前学会蜜法和泥。蜜能锁香、柔化火气，泥团更润。',
        tag: hasMethod ? '已会' : '一册',
        disabled: hasMethod
      },
      {
        id: 'page', name: '香方残页', price: 80, icon: 'codex',
        desc: '随机开一张尚未解的香方，是旧谱里夹着的那一页。',
        tag: lockedFormula.length ? '尚有 ' + lockedFormula.length + ' 张未开' : '已全',
        disabled: lockedFormula.length === 0
      }
    ];
    UI.modal({
      cls: 'shop-modal',
      title: '香市 · 以铜钱换些手艺',
      body:
        '<div class="shop-wallet"><span>手头铜钱</span><b>' + st.coins + '</b></div>' +
        '<div class="shop-list">' + items.map(function (it) {
          return '<div class="shop-item' + (it.disabled ? ' owned' : '') + '">' +
            '<span class="si-icon">' + A.icon(it.icon, 20) + '</span>' +
            '<span class="si-main"><b>' + it.name + '</b><em>' + it.desc + '</em><small>' + it.tag + '</small></span>' +
            '<button class="si-buy" data-buy="' + it.id + '"' + (it.disabled || st.coins < it.price ? ' disabled' : '') + '>' +
            (it.disabled ? '已得' : it.price + ' 钱') + '</button>' +
            '</div>';
        }).join('') + '</div>' +
        '<p class="shop-note">铜钱来自研习、工序与成串。不够便再做一串，不急。</p>',
      footer: '<button class="btn ghost" data-close>合上</button>',
      onMount: function (root, close) {
        root.querySelectorAll('[data-buy]').forEach(function (b) {
          b.onclick = function () {
            var id = b.getAttribute('data-buy');
            var price = id === 'page' ? 80 : id === 'method' ? 50 : 25;
            if (st.coins < price) { UI.toast('铜钱还不够，再做一串罢。'); return; }
            if (id === 'notes') {
              var h = eligibleHerbs[Math.floor(Math.random() * eligibleHerbs.length)];
              st.coins -= price;
              var p = addStudy(h.id, 20);
              UI.toast('「' + h.name + '」熟练 +20 · 现 ' + p + ' / 100');
            } else if (id === 'method') {
              st.coins -= price;
              st.extraMethod = true;
              unlockAch('a5');
              UI.toast('蜜法手帖收好，往后和泥可走蜜法了');
            } else if (id === 'page') {
              var f = lockedFormula[Math.floor(Math.random() * lockedFormula.length)];
              st.coins -= price;
              if (!st.extraFormulas) st.extraFormulas = [];
              st.extraFormulas.push(f.id);
              UI.toast('残页上是「' + f.name + '」，能照着排了');
            }
            save(); emit(); updateHUD();
            close();
            setTimeout(openShop, 300);
          };
        });
      }
    });
  }

  function openMenu() {
    UI.modal({
      title: '香阁簿籍',
      body:
        '<div class="menu-list">' +
        '<button class="menu-row" data-act="save">' + A.icon('check', 18) + '<span>合上手札（存档）</span><em>收笔自重</em></button>' +
        '<button class="menu-row" data-act="home">' + A.icon('door', 18) + '<span>回到香阁</span><em>回廊</em></button>' +
        '<button class="menu-row" data-act="finance">' + A.icon('coin', 18) + '<span>今日账目</span><em>' + state.coins + ' 文钱</em></button>' +
        '<button class="menu-row" data-act="site">' + A.icon('arrow', 18) + '<span>回站点首页</span><em>别院</em></button>' +
        '<button class="menu-row" data-act="help">' + A.icon('info', 18) + '<span>玩法与雅词</span><em>慢功夫</em></button>' +
        '<button class="menu-row" data-act="reset">' + A.icon('close', 18) + '<span>重开一册</span><em>旧页尽去</em></button>' +
        '</div>' +
        '<p class="menu-note">存档只在你这台设备上，换设备不会带走。想重来，点「重开一册」，旧册便不再留。</p>',
      onMount: function (root, close) {
        root.querySelectorAll('.menu-row').forEach(function (b) {
          b.onclick = function () {
            var act = b.getAttribute('data-act');
            if (act === 'save') { saveNow(); UI.toast('手札已合上'); close(); }
            if (act === 'home') { close(); router.go('hub'); }
            if (act === 'finance') { close(); router.go('finance'); }
            if (act === 'shop') { close(); openShop(); }
            if (act === 'site') { close(); location.href = 'index.html'; }
            if (act === 'help') { close(); openHelp(); }
            if (act === 'reset') {
              close();
              UI.modal({
                title: '重开一册？',
                body: '<p class="confirm-text">旧册里的香方、香佩与日记都会散去，且不可寻回。</p>',
                footer: '<button class="btn ghost" data-close>再想想</button><button class="btn danger" id="do-reset">重开</button>',
                onMount: function (r, c) {
                  r.querySelector('#do-reset').onclick = function () { reset(); c(); router.go('splash', {}, { instant: true }); };
                }
              });
            }
          };
        });
      }
    });
  }

  function openHelp() {
    UI.modal({
      title: '香铺的规矩',
      body:
        '<div class="help-block"><h4>三十日一季</h4><p>每天接帖、进料、制珠，打烊才过一日；三十日一季，季末结账抽 8% 季税。第三、八、十五、三十日有剧情。</p></div>' +
        '<div class="help-block"><h4>接帖与交单</h4><p>客人带香性、颗数、绳色、预算与期限来。接单后料钱从柜上扣；交单按合意与品相付钱，误期跑单会损声望。</p></div>' +
        '<div class="help-block"><h4>料与账</h4><p>香市料价每日浮动，进料现付，柜上存货算料值。房租灯油每日从账上走；营收、料钱、季税都记在流水里。</p></div>' +
        '<div class="help-block"><h4>铺子添置</h4><p>柜台多接单，工具提品相，晾珠架稳阴干，伙计能赶工，铺面撑预算。进阶香材、稀有古香、蜜法与拜师，随剧情解锁。</p></div>' +
        '<div class="help-block"><h4>三个雅词</h4><p><b>温润</b> 九十分以上，<b>尚可</b> 七十至八十九，<b>待熟</b> 六十以下。评第影响这一单的工钱与声望，不再只是图鉴里的星。</p></div>' +
        '<div class="help-block"><h4>练习与接单</h4><p>不接单的「练习」不耗料、不入账；接了单，做坏了也要认料钱。案上搁下的串，料钱已下。</p></div>' +
        '<div class="help-block"><h4>键盘</h4><p><b>空格</b> / <b>回车</b> 推进对话，<b>Esc</b> 关窗。</p></div>',
      footer: '<button class="btn primary" data-close>知道了</button>'
    });
  }

  /* ---------------- 出师 ---------------- */
  function finishGraduation() {
    if (state.ending) return;
    state.ending = true;
    save();
    setTimeout(function () { router.go('ending'); }, 1200);
  }

  /* ---------------- 键盘 ---------------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var top = modalStack[modalStack.length - 1];
      if (top) {
        var x = top.querySelector('.modal-x');
        if (x) x.click();
      }
    }
  });

  /* ---------------- 对外 ---------------- */
  global.ZX = {
    state: function () { return state; },
    load: load,
    save: save,
    saveNow: saveNow,
    reset: reset,
    emit: emit,
    onChange: function (fn) { listeners.push(fn); },
    router: router,
    UI: UI,
    sound: sound,
    computeScent: computeScent,
    formulaEntries: formulaEntries,
    scoreFormulaForGuest: scoreFormulaForGuest,
    addXP: addXP,
    addCoins: addCoins,
    addCodex: addCodex,
    inCodex: inCodex,
    addStudy: addStudy,
    addStoryDiary: addStoryDiary,
    proficiency: proficiency,
    learnedHerb: learnedHerb,
    learnedCount: learnedCount,
    herbUnlocked: herbUnlocked,
    formulaUnlocked: formulaUnlocked,
    methodUnlocked: methodUnlocked,
    guestUnlocked: guestUnlocked,
    unlockAch: unlockAch,
    nextDay: nextDay,
    offlineCatchUp: offlineCatchUp,
    dayLabel: dayLabel,
    seasonLabel: seasonLabel,
    cnNum: cnNum,
    levelInfo: levelInfo,
    xpProgress: xpProgress,
    levelFromXp: levelFromXp,
    updateHUD: updateHUD,
    openMenu: openMenu,
    openShop: openShop,
    openHelp: openHelp,
    utils: { $: $, $$: $$, clamp: clamp, lerp: lerp, rand: rand, randInt: randInt, pick: pick, esc: esc, uid: uid, debounce: debounce }
  };
})(window);
