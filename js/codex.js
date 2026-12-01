/* =========================================================
   香道图鉴页脚本
   ========================================================= */
(function () {
  'use strict';
  var D = window.ZXData, A = window.ZXArt;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  var cat = 'herbs';
  var query = '';
  var content = $('#content');
  var countEl = $('#searchCount');

  var nav = $('#nav');
  var toggle = $('#navToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  var META = {
    herbs: { title: '香料谱', desc: '每味香材的干料原貌、气味、性味、产地时令与常见配伍。', total: 22 },
    steps: { title: '工序谱', desc: '十一道工序的手法、关键细节与评第维度。', total: 11 },
    formulas: { title: '香方谱', desc: '七张香方，君臣佐使各守其位，份数随方而定。', total: 7 },
    culture: { title: '文化札记', desc: '四时采香、君臣佐使、净器净材、阴干存香……', total: 8 }
  };

  function matches(text) {
    if (!query) return true;
    return String(text || '').toLowerCase().indexOf(query.toLowerCase()) >= 0;
  }

  function render() {
    $('#catTitle').textContent = META[cat].title;
    $('#catDesc').textContent = META[cat].desc;
    $$('#codexNav button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cat') === cat); });
    var html = '';
    var n = 0;
    if (cat === 'herbs') {
      D.HERBS.forEach(function (h) {
        if (!matches(h.name + h.look + h.smell + h.body + h.nature)) return;
        n++;
        html += '<button class="cx-herb" data-herb="' + h.id + '">' +
          A.herb(h) +
          '<h3>' + esc(h.name) + '<span class="cx-tag ' + (h.tier === '基础' ? '' : h.tier === '进阶' ? 'mid' : 'rare') + '">' + h.tier + '</span></h3>' +
          '<span class="look">' + esc(h.look) + '</span>' +
          '<span class="nature">' + esc(h.nature) + ' · ' + esc(h.smell) + '</span>' +
          '</button>';
      });
    } else if (cat === 'steps') {
      D.STEPS.forEach(function (s) {
        if (!matches(s.name + s.detail + s.body)) return;
        n++;
        html += '<button class="cx-step" data-step="' + s.id + '">' +
          '<span class="no">' + s.no + '</span>' +
          '<span><h3>' + esc(s.name) + '</h3><p>' + esc(s.detail) + '</p></span>' +
          '<span class="dim">' + (s.weight ? '权重 ' + s.weight : '不评分') + '<b>' + esc(s.dim) + '</b></span>' +
          '</button>';
      });
    } else if (cat === 'formulas') {
      D.FORMULAS.forEach(function (f) {
        if (!matches(f.name + f.scent + f.intro + f.guests.join(''))) return;
        n++;
        html += '<button class="cx-formula" data-formula="' + f.id + '">' +
          '<h3>' + esc(f.name) + '</h3>' +
          '<div class="scent">' + esc(f.scent) + '</div>' +
          '<div class="roles">' + ['君', '臣', '佐', '使'].map(function (r) {
            var names = (f.roles[r] || []).map(function (e) { var h = D.herbById(e.herb); return h ? h.name : e.herb; }).join('、');
            return names ? '<span><b>' + r + '</b>' + esc(names) + '</span>' : '';
          }).join('') + '</div>' +
          '<div class="foot">' + esc(f.method) + ' · Lv.' + f.lv + ' · 适配 ' + esc(f.guests.join('、')) + '</div>' +
          '</button>';
      });
    } else if (cat === 'culture') {
      D.CULTURE.forEach(function (c) {
        if (!matches(c.name + c.body)) return;
        n++;
        html += '<button class="cx-culture" data-culture="' + c.id + '">' +
          '<span class="kicker">文化札记</span>' +
          '<h3>' + esc(c.name) + '</h3>' +
          '<p>' + esc(c.body) + '</p>' +
          '</button>';
      });
    }
    content.className = 'codex-grid ' + cat;
    content.innerHTML = html || '<div class="cx-empty">没有寻到。换个词试试。</div>';
    if (countEl) countEl.textContent = query ? '寻到 ' + n + ' 则' : '共 ' + n + ' 则';
    bind();
  }

  function bind() {
    $$('[data-herb]', content).forEach(function (b) {
      b.onclick = function () {
        var h = D.herbById(b.getAttribute('data-herb'));
        open({
          art: A.herb(h), title: h.name,
          tags: [h.tier, h.nature, h.smell, h.origin],
          body: h.body,
          dl: [['外观', h.look], ['常见配伍', h.pair.join('、')], ['产地时令', h.origin]],
          master: h.master, img: h.photo
        });
      };
    });
    $$('[data-step]', content).forEach(function (b) {
      b.onclick = function () {
        var s = D.stepById(b.getAttribute('data-step'));
        open({
          title: s.name, kicker: '第' + s.no + '道 · 工序谱',
          tags: [s.dim, s.weight ? '权重 ' + s.weight : '仅收录', s.tip],
          body: s.body,
          dl: [['关键细节', s.detail], ['操作', s.action], ['回缓提示', s.hint]],
          master: s.master
        });
      };
    });
    $$('[data-formula]', content).forEach(function (b) {
      b.onclick = function () {
        var f = D.formulaById(b.getAttribute('data-formula'));
        open({
          title: f.name, kicker: '香方谱 · ' + f.method,
          tags: [f.scent, 'Lv.' + f.lv, '适配 ' + f.guests.join('、')],
          body: f.intro,
          dl: ['君', '臣', '佐', '使'].map(function (r) {
            return [r, (f.roles[r] || []).map(function (e) { var h = D.herbById(e.herb); return (h ? h.name : e.herb) + ' ' + e.parts + '份'; }).join('、')];
          }),
          master: '一方香不是把好去处堆齐，是替每一味留够它该待的地方。'
        });
      };
    });
    $$('[data-culture]', content).forEach(function (b) {
      b.onclick = function () {
        var c = D.CULTURE.filter(function (x) { return x.id === b.getAttribute('data-culture'); })[0];
        open({ title: c.name, kicker: '文化札记', tags: [c.picture], body: c.body, master: c.master });
      };
    });
  }

  var layer = $('#modalLayer');
  function open(o) {
    layer.innerHTML = '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' +
      '<button class="modal-close" aria-label="关闭">×</button>' +
      (o.kicker ? '<div style="font-size:.6rem;letter-spacing:.24em;color:#a0917f">' + esc(o.kicker) + '</div>' : '') +
      (o.art ? '<div class="modal-art">' + o.art + '</div>' : '') +
      '<h3>' + esc(o.title) + '</h3>' +
      (o.tags ? '<div class="modal-tags">' + o.tags.filter(Boolean).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '<p>' + esc(o.body) + '</p>' +
      (o.dl ? '<dl>' + o.dl.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (o.master ? '<div class="master">师父一句 · ' + esc(o.master) + '</div>' : '') +
      (o.img ? '<img class="modal-img" src="' + o.img + '" alt="">' : '') +
      '</div></div>';
    var wrap = layer.firstChild;
    requestAnimationFrame(function () { wrap.classList.add('in'); });
    var close = function () {
      wrap.classList.remove('in');
      setTimeout(function () { layer.innerHTML = ''; }, 280);
    };
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    $('.modal-close', wrap).onclick = close;
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
    });
  }

  $('#codexNav').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    cat = b.getAttribute('data-cat');
    query = '';
    $('#search').value = '';
    render();
    window.scrollTo({ top: $('.codex-wrap').offsetTop - 80, behavior: 'smooth' });
  });

  var timer;
  $('#search').addEventListener('input', function (e) {
    clearTimeout(timer);
    var v = e.target.value;
    timer = setTimeout(function () { query = v.trim(); render(); }, 160);
  });

  render();
})();
